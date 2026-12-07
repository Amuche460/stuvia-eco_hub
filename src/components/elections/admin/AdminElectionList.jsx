import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Plus, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminCall, formatWAT } from '@/lib/electionApi';
import StatusBadge from '../StatusBadge';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function AdminElectionList() {
  const { data, isLoading, error } = useQuery({ queryKey: ['admin-elections'], queryFn: () => adminCall('list') });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">Create, publish and manage {getActiveDepartment().shortCode} elections.</p>
        <Link to="/ElectionAdmin?mode=new"><Button className="rounded-xl bg-purple-700 hover:bg-purple-800 font-bold"><Plus className="w-4 h-4 mr-1" />New election</Button></Link>
      </div>
      {isLoading && <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-purple-600" /></div>}
      {error && <p className="text-sm text-red-600 text-center py-8">{error.message}</p>}
      {data && !data.elections.length && <p className="text-center text-sm text-gray-500 py-16">No elections yet. Create the first one.</p>}
      <div className="space-y-2">
        {data?.elections.map(e => (
          <Link key={e.id} to={e.effective_status === 'draft' ? `/ElectionAdmin?id=${e.id}&mode=edit` : `/ElectionAdmin?id=${e.id}`}
            className="flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 hover:shadow-md transition-all">
            <div className="flex-1 min-w-0">
              <StatusBadge status={e.effective_status} />
              <p className="font-bold text-gray-900 dark:text-gray-100 mt-1">{e.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{e.academic_session} · {formatWAT(e.opens_at)} to {formatWAT(e.closes_at)}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-300" />
          </Link>
        ))}
      </div>
    </div>
  );
}