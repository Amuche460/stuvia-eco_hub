import React, { useEffect, useState } from 'react';
import { ShieldCheck, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authCall, getToken, setToken, clearToken } from '@/lib/electionApi';
import { getActiveDepartment } from '@/lib/activeDepartment';

// Confirms the person on this device owns the record's email before any election access.
export default function IdentityGate({ subjectType, subjectId, children }) {
  const [state, setState] = useState('checking');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken(subjectType);
    if (!token) { setState('start'); return; }
    authCall({ action: 'check', token, subject_type: subjectType })
      .then(r => {
        if (r.valid && r.subject_id === subjectId) setState('ok');
        else { clearToken(subjectType); setState('start'); }
      })
      .catch(() => setState('start'));
  }, [subjectType, subjectId]);

  const run = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const requestCode = () => run(async () => {
    const r = await authCall({ action: 'request_code', subject_type: subjectType, subject_id: subjectId });
    setEmail(r.email); setState('code');
  });

  const verify = (e) => { e.preventDefault(); run(async () => {
    const r = await authCall({ action: 'verify_code', subject_type: subjectType, subject_id: subjectId, code });
    setToken(subjectType, r.token); setState('ok');
  }); };

  if (state === 'ok') return children;
  if (state === 'checking') return <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>;

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 border border-emerald-100 dark:border-gray-700 rounded-2xl p-6 text-center space-y-4 shadow-sm">
      <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-900/40 flex items-center justify-center">
        <ShieldCheck className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
      </div>
      <div>
        <h2 className="font-bold text-gray-900 dark:text-gray-100">Verify it's you</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {state === 'code' ? `Enter the 6-digit code sent to ${email}.` : `To protect every vote, we send a one-time code to the email on your ${getActiveDepartment().shortCode} record.`}
        </p>
      </div>
      {error && <p className="text-sm text-red-600 bg-red-50 dark:bg-red-900/30 rounded-xl p-2">{error}</p>}
      {state === 'start' ? (
        <Button onClick={requestCode} disabled={busy} className="w-full bg-emerald-700 hover:bg-emerald-800 rounded-xl h-11 font-bold">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Mail className="w-4 h-4 mr-2" />Send my code</>}
        </Button>
      ) : (
        <form onSubmit={verify} className="space-y-3">
          <Input value={code} onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="123456" className="text-center tracking-[0.5em] text-lg h-12 rounded-xl dark:text-gray-100" />
          <Button type="submit" disabled={busy || code.length !== 6} className="w-full bg-emerald-700 hover:bg-emerald-800 rounded-xl h-11 font-bold">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
          </Button>
          <button type="button" onClick={requestCode} disabled={busy} className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline">Resend code</button>
        </form>
      )}
    </div>
  );
}