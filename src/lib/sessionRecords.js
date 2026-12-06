import { base44 } from '@/api/base44Client';
import { academicSession } from '@/lib/duesCycle';
import { associationScope } from '@/lib/activeDepartment';

// Keeps payment queries inside one department. association: undefined = the active
// department, a department id = that department, 'all' = every department (owner only).
function withAssociation({ association, ...rest }) {
  return association === 'all' ? rest : { ...rest, ...associationScope(association) };
}

export function sessionPaymentQuery(session, extra = {}) {
  const start = Number(session.split('/')[0]);
  return { $and: [withAssociation(extra), { $or: [
    { academic_session: session },
    { $and: [
      { $or: [{ academic_session: { $exists: false } }, { academic_session: '' }, { academic_session: null }] },
      { created_date: { $gte: `${start}-08-31T23:00:00Z`, $lt: `${start + 1}-08-31T23:00:00Z` } },
    ] },
  ] }] };
}

// A student's payments: matched by record id, or by reg number so receipts survive
// a deleted and re-created student record.
export function studentScope(studentId, regNo) {
  if (!studentId) return {};
  const reg = regNo?.trim();
  return reg ? { $or: [{ student_id: studentId }, { student_reg_no: reg }] } : { student_id: studentId };
}

export function paymentFilters({ status, type, level, search, studentId, regNo, association } = {}) {
  const query = {};
  if (association) query.association = association;
  if (status && status !== 'all') query.status = status;
  if (type && type !== 'all') query.type = type;
  if (level && level !== 'all') query.student_level = level;
  if (studentId) query.$and = [studentScope(studentId, regNo)];
  if (search?.trim()) {
    const pattern = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = ['student_name', 'student_reg_no', 'student_matric_no', 'receipt_number'].map(field => ({ [field]: { $regex: `(?i)${pattern}` } }));
  }
  return query;
}

export async function allPaymentPages(query, options = {}) {
  const items = [];
  let cursor;
  do {
    const page = await base44.entities.Payment.filter(query, { limit: 1000, ...options, ...(cursor ? { cursor } : {}) });
    items.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return items;
}

export async function availableSessions() {
  const [values, dates] = await Promise.all([
    allPaymentPages({}, { distinct: 'academic_session' }),
    base44.entities.Payment.aggregate({ min: ['created_date'] }),
  ]);
  const current = Number(academicSession().split('/')[0]);
  const earliest = dates.rows[0]?.min_created_date;
  const first = earliest ? Number(academicSession(earliest).split('/')[0]) : current;
  const sessions = new Set([academicSession(), ...values.filter(value => /^\d{4}\/\d{4}$/.test(value || ''))]);
  for (let year = first; year <= current; year++) sessions.add(`${year}/${year + 1}`);
  return [...sessions].sort().reverse();
}