import { base44 } from '@/api/base44Client';

const TOKEN_KEYS = { student: 'nesa_vote_token', executive: 'nesa_election_admin_token' };

export const getToken = (type) => localStorage.getItem(TOKEN_KEYS[type]);
export const setToken = (type, token) => localStorage.setItem(TOKEN_KEYS[type], token);
export const clearToken = (type) => localStorage.removeItem(TOKEN_KEYS[type]);

export const ELECTION_ADMIN_POSTS = ['Senate President', 'President', 'Vice President Male', 'Vice President Female'];

async function call(fn, payload) {
  try {
    const res = await base44.functions.invoke(fn, payload);
    return res.data;
  } catch (e) {
    const data = e.response?.data || {};
    const err = new Error(data.error || 'Something went wrong. Please try again.');
    err.code = data.code;
    throw err;
  }
}

export const authCall = (payload) => call('electionAuth', payload);
export const voterCall = (action, payload = {}) => call('electionVoter', { token: getToken('student'), action, ...payload });
export const adminCall = (action, payload = {}) => call('electionAdmin', { token: getToken('executive'), action, ...payload });

export const STATUS = {
  draft: { label: 'Draft', className: 'bg-gray-100 text-gray-700' },
  scheduled: { label: 'Upcoming', className: 'bg-blue-100 text-blue-700' },
  open: { label: 'Voting open', className: 'bg-emerald-100 text-emerald-700' },
  closed: { label: 'Closed', className: 'bg-amber-100 text-amber-700' },
  results_published: { label: 'Results published', className: 'bg-purple-100 text-purple-700' },
  cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-700' },
  archived: { label: 'Archived', className: 'bg-gray-100 text-gray-500' },
};

export const VISIBILITY = {
  confidential: { label: 'Confidential results', hint: 'Only election administrators see results after voting closes.' },
  public_after_close: { label: 'Public after closure', hint: 'Hidden during voting. Administrators publish them to students after closure.' },
  live: { label: 'Live aggregate results', hint: 'Students see running vote totals while voting is open.' },
};

// All times are entered and shown in West Africa Time (UTC+1, no daylight saving)
export const formatWAT = (iso) => iso
  ? new Date(iso).toLocaleString('en-NG', { timeZone: 'Africa/Lagos', dateStyle: 'medium', timeStyle: 'short' }) + ' WAT'
  : '';
export const watInputToIso = (v) => (v ? new Date(`${v}:00+01:00`).toISOString() : '');
export const isoToWatInput = (iso) => (iso ? new Date(Date.parse(iso) + 3600000).toISOString().slice(0, 16) : '');

export const newId = () => crypto.randomUUID();