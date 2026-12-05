import { base44 } from '@/api/base44Client';

// Every portal (student, executive, staff) is now entered through the platform login.
// A person's records are linked to their account by the verified login email.

const PORTAL_KEYS = ['nesa_student_id', 'nesa_executive_id', 'nesa_staff_id', 'nesa_is_admin'];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function getAccount() {
  if (!(await base44.auth.isAuthenticated())) return null;
  return base44.auth.me();
}

export async function findByEmail(entity, email, extra = {}) {
  const rows = await base44.entities[entity].filter({
    email: { $regex: `^\\s*${escapeRegex(email.trim())}\\s*$`, $options: 'i' },
    ...extra,
  });
  return rows[0] || null;
}

export function studentAccessError(student) {
  if (!student.graduation_year) return null;
  const gradYear = parseInt(student.graduation_year, 10);
  if (new Date() >= new Date(gradYear, 10, 1)) {
    return `Your access expired in November ${gradYear} upon graduation. Please contact NESA if you believe this is an error.`;
  }
  return null;
}

export function executiveAccessError(exec) {
  if (!exec.is_approved) return 'Your executive registration is pending admin approval.';
  if (new Date(exec.term_end_date) < new Date()) return 'Your executive term has ended. You can still use the student portal.';
  if (exec.level === '400' && exec.graduation_year && new Date() >= new Date(`January 1, ${parseInt(exec.graduation_year, 10) + 1}`)) {
    return 'Your executive access has expired (graduated). You can still use the student portal.';
  }
  return null;
}

const setKey = (key, value) => (value ? localStorage.setItem(key, value) : localStorage.removeItem(key));

export function clearPortalKeys() {
  PORTAL_KEYS.forEach((k) => localStorage.removeItem(k));
}

// Re-derive the portal record IDs from the signed-in account, once per page load.
let syncPromise = null;
export function syncPortalAccess() {
  if (!syncPromise) syncPromise = runSync();
  return syncPromise;
}

async function runSync() {
  const user = await getAccount();
  if (!user) { clearPortalKeys(); return null; }
  const [student, exec, staff] = await Promise.all([
    findByEmail('Student', user.email),
    findByEmail('Executive', user.email, { is_active: true }),
    findByEmail('Staff', user.email),
  ]);
  const okExec = exec && !executiveAccessError(exec) ? exec : null;
  const okStudent = student && !studentAccessError(student) ? student.id : null;
  setKey('nesa_student_id', okStudent || okExec?.student_id || null);
  setKey('nesa_executive_id', okExec?.id || null);
  setKey('nesa_staff_id', staff?.id || null);
  return user;
}

export function signOut() {
  clearPortalKeys();
  base44.auth.logout(`${window.location.origin}/Home`);
}