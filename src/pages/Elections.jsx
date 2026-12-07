import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Vote } from 'lucide-react';
import { createPageUrl } from '@/utils';
import IdentityGate from '@/components/elections/IdentityGate';
import ElectionList from '@/components/elections/ElectionList';
import ElectionDetail from '@/components/elections/ElectionDetail';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function Elections() {
  const [params] = useSearchParams();
  const dept = getActiveDepartment();
  const studentId = localStorage.getItem('nesa_student_id');
  const electionId = params.get('id');

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      <header className="sticky top-0 z-40 pt-safe bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-emerald-100 dark:border-gray-800">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to={electionId ? createPageUrl('Elections') : createPageUrl('StudentDashboard')} className="text-emerald-700 dark:text-emerald-400">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <Vote className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          <h1 className="font-bold text-gray-900 dark:text-gray-100">{dept.shortCode} Elections & Polls</h1>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-5">
        {!studentId ? (
          <div className="text-center py-16 space-y-3">
            <p className="text-gray-600 dark:text-gray-300">Sign in to your {dept.shortCode} student account to take part in elections.</p>
            <Link to={createPageUrl('SignIn')} className="text-emerald-700 font-semibold hover:underline">Sign in</Link>
          </div>
        ) : (
          <IdentityGate subjectType="student" subjectId={studentId}>
            {electionId ? <ElectionDetail electionId={electionId} /> : <ElectionList />}
          </IdentityGate>
        )}
      </main>
    </div>
  );
}