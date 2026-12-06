import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { BookOpen } from 'lucide-react';
import useAccount from '@/hooks/useAccount';
import { findByEmail } from '@/lib/portalAccount';
import EntryShell, { EntrySpinner } from '@/components/auth/EntryShell';
import LoginPrompt from '@/components/auth/LoginPrompt';
import AccountNotice from '@/components/auth/AccountNotice';
import { getActiveDepartment, getDepartmentById, recordAssociation } from '@/lib/activeDepartment';

export default function StaffSignIn() {
  const dept = getActiveDepartment();
  const { loading, user } = useAccount();
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    findByEmail('Staff', user.email).then((staff) => {
      if (!staff) return setMissing(true);
      if (recordAssociation(staff) !== dept.id) {
        return setError(`This staff account belongs to the ${getDepartmentById(recordAssociation(staff)).shortCode} portal. Switch department from the home screen to sign in.`);
      }
      localStorage.setItem('nesa_staff_id', staff.id);
      window.location.href = createPageUrl('StaffDashboard');
    });
  }, [user]);

  return (
    <EntryShell accent="blue" icon={BookOpen} title="Staff Sign In" subtitle={`For CU ${dept.courseName} staff only`}>
      {loading ? <EntrySpinner /> : !user ? (
        <LoginPrompt returnTo="/StaffSignIn" message="Log in with your staff email." />
      ) : missing ? (
        <AccountNotice email={user.email}>
          No staff account is linked to this email.{' '}
          <Link to={createPageUrl('RegisterStaff')} className="text-blue-700 font-medium">Register as staff</Link>
        </AccountNotice>
      ) : error ? (
        <AccountNotice email={user.email}>{error}</AccountNotice>
      ) : <EntrySpinner />}
    </EntryShell>
  );
}