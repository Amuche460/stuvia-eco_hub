import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Shield } from 'lucide-react';
import useAccount from '@/hooks/useAccount';
import { findByEmail, executiveAccessError } from '@/lib/portalAccount';
import EntryShell, { EntrySpinner } from '@/components/auth/EntryShell';
import LoginPrompt from '@/components/auth/LoginPrompt';
import AccountNotice from '@/components/auth/AccountNotice';

export default function ExecutiveSignIn() {
  const { loading, user } = useAccount();
  const [error, setError] = useState(null); // null while checking, 'none' when no record

  useEffect(() => {
    if (!user) return;
    (async () => {
      const exec = await findByEmail('Executive', user.email, { is_active: true });
      if (!exec) return setError('none');
      const problem = executiveAccessError(exec);
      if (problem) {
        if (new Date(exec.term_end_date) < new Date()) await base44.entities.Executive.delete(exec.id);
        return setError(problem);
      }
      localStorage.setItem('nesa_executive_id', exec.id);
      window.location.href = createPageUrl('ExecutiveDashboard');
    })();
  }, [user]);

  return (
    <EntryShell accent="purple" icon={Shield} title="Executive Sign In" subtitle="For approved NESA executives only">
      {loading ? <EntrySpinner /> : !user ? (
        <LoginPrompt returnTo="/ExecutiveSignIn" message="Log in with the email on your executive record." />
      ) : error === 'none' ? (
        <AccountNotice email={user.email}>
          No executive account is linked to this email.{' '}
          <Link to={createPageUrl('RegisterExecutive')} className="text-purple-700 font-medium">Register as an executive</Link>
        </AccountNotice>
      ) : error ? (
        <AccountNotice email={user.email}>{error}</AccountNotice>
      ) : <EntrySpinner />}
    </EntryShell>
  );
}