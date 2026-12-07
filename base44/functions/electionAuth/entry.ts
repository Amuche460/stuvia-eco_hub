import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getSession, getStudent, getExecutive, studentEligible, isElectionAdmin, departmentOf } from '../../shared/elections.ts';

const CODE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const RESEND_WAIT_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function maskEmail(email) {
  const [user, domain] = String(email).split('@');
  return `${user.slice(0, 2)}${'*'.repeat(Math.max(user.length - 2, 1))}@${domain}`;
}

async function loadSubject(base44, type, id) {
  if (type === 'student') {
    const st = await getStudent(base44, id);
    if (!st) return { error: 'Student record not found. Please sign in again.', status: 404 };
    if (!studentEligible(st)) return { error: 'Only current students of the association can take part in elections.', status: 403 };
    return { record: st };
  }
  const ex = await getExecutive(base44, id);
  if (!isElectionAdmin(ex)) return { error: 'Only the Senate President, President and Vice Presidents can manage elections.', status: 403 };
  return { record: ex };
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { action, subject_type: type, subject_id: id } = body;
    const sr = base44.asServiceRole.entities;

    if (action === 'check') {
      const s = await getSession(base44, body.token, type);
      if (!s) return Response.json({ valid: false });
      const sub = await loadSubject(base44, type, s.subject_id);
      return Response.json({ valid: !sub.error, subject_id: s.subject_id });
    }

    if (!['student', 'executive'].includes(type) || !id || typeof id !== 'string') {
      return Response.json({ error: 'subject_type and subject_id are required' }, { status: 400 });
    }

    const sub = await loadSubject(base44, type, id);
    if (sub.error) return Response.json({ error: sub.error }, { status: sub.status });
    if (!sub.record.email) return Response.json({ error: 'No email address on your record. Please update your profile first.' }, { status: 400 });

    const existing = await sr.VoterCode.filter({ subject_type: type, subject_id: id }, { sort: '-created_date', limit: 5 });

    if (action === 'request_code') {
      const last = existing.items[0];
      if (last && Date.now() - Date.parse(last.created_date) < RESEND_WAIT_MS) {
        return Response.json({ error: 'Please wait a minute before requesting another code.' }, { status: 429 });
      }
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
      await sr.VoterCode.deleteMany({ subject_type: type, subject_id: id });
      await sr.VoterCode.create({
        subject_type: type, subject_id: id, attempts: 0,
        code_hash: await sha256(`${id}:${code}`),
        expires_at: new Date(Date.now() + CODE_TTL_MS).toISOString(),
      });
      const dept = departmentOf(sub.record);
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: sub.record.email,
        from_name: `${dept} Elections`,
        category: 'transactional',
        subject: `Your ${dept} Elections code: ${code}`,
        body: `<p>Hello ${sub.record.full_name || ''},</p><p>Your verification code for ${dept} Elections & Polls is:</p><h2 style="letter-spacing:4px">${code}</h2><p>It expires in 10 minutes. If you did not request this, you can ignore this email.</p>`,
      });
      return Response.json({ sent: true, email: maskEmail(sub.record.email) });
    }

    if (action === 'verify_code') {
      const rec = existing.items[0];
      const code = String(body.code || '').trim();
      if (!rec || Date.parse(rec.expires_at) < Date.now()) return Response.json({ error: 'This code has expired. Request a new one.' }, { status: 400 });
      if ((rec.attempts || 0) >= MAX_ATTEMPTS) return Response.json({ error: 'Too many wrong attempts. Request a new code.' }, { status: 429 });
      if ((await sha256(`${id}:${code}`)) !== rec.code_hash) {
        await sr.VoterCode.update(rec.id, { attempts: (rec.attempts || 0) + 1 });
        return Response.json({ error: 'Incorrect code. Please try again.' }, { status: 400 });
      }
      await sr.VoterCode.delete(rec.id);
      const token = crypto.randomUUID() + crypto.randomUUID();
      const expires_at = new Date(Date.now() + SESSION_TTL_MS).toISOString();
      await sr.VoterSession.create({ token, subject_type: type, subject_id: id, expires_at });
      return Response.json({ token, expires_at });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}