import React, { useEffect, useState } from 'react';
import { createPageUrl } from '@/utils';
import { LogIn } from 'lucide-react';
import useAccount from '@/hooks/useAccount';
import { findByEmail, studentAccessError } from '@/lib/portalAccount';
import EntryShell, { EntrySpinner } from '@/components/auth/EntryShell';
import LoginPrompt from '@/components/auth/LoginPrompt';
import AccountNotice from '@/components/auth/AccountNotice';
import StudentProfileForm from '@/components/auth/StudentProfileForm';
import { getActiveDepartment, getDepartmentById, recordAssociation } from '@/lib/activeDepartment';

export default function SignIn() {
  const dept = getActiveDepartment();
  const { loading, user } = useAccount();
  const [status, setStatus] = useState('checking'); // checking | new | blocked
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    findByEmail('Student', user.email).then((student) => {
      if (!student) return setStatus('new');
      // Each department has its own student database
      if (recordAssociation(student) !== dept.id) {
        setError(`This email is registered with the ${getDepartmentById(recordAssociation(student)).shortCode} portal. Switch department from the home screen to sign in.`);
        return setStatus('blocked');
      }
      const problem = studentAccessError(student);
      if (problem) { setError(problem); return setStatus('blocked'); }
      localStorage.setItem('nesa_student_id', student.id);
      window.location.href = createPageUrl('StudentDashboard');
    });
  }, [user]);

  return (
    <EntryShell accent="emerald" icon={LogIn} title="Student Portal" subtitle={dept.associationName}>
      {loading ? <EntrySpinner /> : !user ? (
        <LoginPrompt returnTo="/SignIn" message={`Log in with the email on your ${dept.shortCode} record. First time here? Create an account with that same email and your existing profile will be linked automatically.`} />
      ) : status === 'new' ? (
        <StudentProfileForm email={user.email} />
      ) : status === 'blocked' ? (
        <AccountNotice email={user.email}>{error}</AccountNotice>
      ) : <EntrySpinner />}
    </EntryShell>
  );
}