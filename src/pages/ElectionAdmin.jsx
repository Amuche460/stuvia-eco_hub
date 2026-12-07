import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Vote } from 'lucide-react';
import { createPageUrl } from '@/utils';
import IdentityGate from '@/components/elections/IdentityGate';
import AdminElectionList from '@/components/elections/admin/AdminElectionList';
import ElectionEditor from '@/components/elections/admin/ElectionEditor';
import AdminElectionDetail from '@/components/elections/admin/AdminElectionDetail';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function ElectionAdmin() {
  const [params] = useSearchParams();
  const execId = localStorage.getItem('nesa_executive_id');
  const id = params.get('id');
  const mode = params.get('mode');

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-white dark:from-gray-900 dark:via-gray-900 dark:to-gray-900">
      <header className="sticky top-0 z-40 pt-safe bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border-b border-purple-100 dark:border-gray-800">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to={id || mode ? '/ElectionAdmin' : createPageUrl('ExecutiveDashboard')} className="text-purple-700 dark:text-purple-300">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <Vote className="w-5 h-5 text-purple-700 dark:text-purple-300" />
          <h1 className="font-bold text-gray-900 dark:text-gray-100">{getActiveDepartment().shortCode} Election Administration</h1>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-5">
        {!execId ? (
          <div className="text-center py-16">
            <Link to={createPageUrl('ExecutiveSignIn')} className="text-purple-700 font-semibold hover:underline">Sign in as an executive</Link>
          </div>
        ) : (
          <IdentityGate subjectType="executive" subjectId={execId}>
            {mode === 'new' ? <ElectionEditor key="new" />
              : id && mode === 'edit' ? <ElectionEditor key={id} electionId={id} />
              : id ? <AdminElectionDetail electionId={id} />
              : <AdminElectionList />}
          </IdentityGate>
        )}
      </main>
    </div>
  );
}