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
import { getActiveDepartment, isMatricAllowed, matricRuleText, associationScope } from '@/lib/activeDepartment';

export default function ExecutiveSignIn() {
  const dept = getActiveDepartment();
  const { loading, user } = useAccount();
  const [error, setError] = useState(null); // null while checking, 'none' when no record

  useEffect(() => {
    if (!user) return;
    (async () => {
      // Only this department's executives can enter this department's portal
      const exec = await findByEmail('Executive', user.email, { is_active: true, ...associationScope(dept.id) });
      if (!exec) return setError('none');
      if (exec.matric_no && !isMatricAllowed(dept, exec.matric_no)) {
        return setError(`Not authorized. ${matricRuleText(dept) || 'Your matric number does not match this department.'}`);
      }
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
    <EntryShell accent="purple" icon={Shield} title="Executive Sign In" subtitle={`For approved ${dept.shortCode} executives only`}>
      {loading ? <EntrySpinner /> : !user ? (
        <LoginPrompt returnTo="/ExecutiveSignIn" message="Log in with the email on your executive record." />
      ) : error === 'none' ? (
        <AccountNotice email={user.email}>
          No {dept.shortCode} executive account is linked to this email.{' '}
          <Link to={createPageUrl('RegisterExecutive')} className="text-purple-700 font-medium">Register as an executive</Link>
        </AccountNotice>
      ) : error ? (
        <AccountNotice email={user.email}>{error}</AccountNotice>
      ) : <EntrySpinner />}
    </EntryShell>
  );
}