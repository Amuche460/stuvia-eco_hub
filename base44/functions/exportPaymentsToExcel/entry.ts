import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import * as XLSX from 'npm:xlsx@0.18.5';

const FINSEC_POSTS = ['Financial Secretary', 'Assistant Financial Secretary'];

function sessionQuery(session) {
  const start = Number(session.split('/')[0]);
  return { $or: [
    { academic_session: session },
    { $and: [
      { $or: [{ academic_session: { $exists: false } }, { academic_session: '' }, { academic_session: null }] },
      { created_date: { $gte: `${start}-08-31T23:00:00Z`, $lt: `${start + 1}-08-31T23:00:00Z` } },
    ] },
  ] };
}

const day = (v) => (v ? new Date(v).toISOString().split('T')[0] : '');

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { session, executiveId } = await req.json().catch(() => ({}));
    if (!session || !/^\d{4}\/\d{4}$/.test(session) || !executiveId) {
      return Response.json({ error: 'session and executiveId are required' }, { status: 400 });
    }

    // Executives sign in with the app's own portal, so verify the caller is an active, approved FinSec
    const execs = await base44.asServiceRole.entities.Executive.filter({ id: executiveId });
    const exec = execs[0];
    if (!exec || !exec.is_active || !exec.is_approved || !FINSEC_POSTS.includes(exec.post) || new Date(exec.term_end_date) < new Date()) {
      return Response.json({ error: 'Only the Financial Secretary can export payment records.' }, { status: 403 });
    }

    const payments = [];
    let cursor = null;
    do {
      const page = await base44.asServiceRole.entities.Payment.filter(sessionQuery(session), { sort: 'student_name', limit: 1000, ...(cursor ? { cursor } : {}) });
      payments.push(...page.items);
      cursor = page.has_more ? page.next_cursor : null;
    } while (cursor);

    const headers = ['Student Name', 'Reg No', 'Matric No', 'Level', 'Type', 'Amount (NGN)', 'Payment Method', 'Status', 'Receipt No', 'Verified By', 'Verified Date', 'Academic Session', 'Payment Date'];
    const rows = payments.map(p => [
      p.student_name || '', p.student_reg_no || '', p.student_matric_no || '',
      p.student_level ? `${p.student_level}L` : '',
      p.type === 'dues' ? 'Dues' : p.type === 'donation' ? 'Donation' : p.type || '',
      p.amount ?? 0, p.payment_method || '', p.status || '', p.receipt_number || '',
      p.verified_by || '', day(p.verified_at), p.academic_session || session, day(p.created_date),
    ]);

    const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    sheet['!cols'] = headers.map((h, i) => ({ wch: Math.max(h.length, ...rows.map(r => String(r[i]).length)) + 2 }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, 'Payments');
    const file = XLSX.write(book, { type: 'base64', bookType: 'xlsx' });

    return Response.json({ file, count: payments.length, filename: `NESA_Payments_${session.replace('/', '-')}.xlsx` });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}