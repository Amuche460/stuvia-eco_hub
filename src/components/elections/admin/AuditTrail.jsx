import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { adminCall, formatWAT } from '@/lib/electionApi';

const LABELS = { created: 'Created', updated: 'Edited', published: 'Published', unpublished: 'Moved back to draft', cancelled: 'Cancelled', archived: 'Archived', results_published: 'Results published' };

export default function AuditTrail({ electionId }) {
  const { data, isLoading } = useQuery({ queryKey: ['admin-audit', electionId], queryFn: () => adminCall('audit', { election_id: electionId }) });
  if (isLoading) return <Loader2 className="w-5 h-5 animate-spin text-purple-600 mx-auto" />;
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl divide-y divide-gray-100 dark:divide-gray-700">
      {data.audit.map(a => (
        <div key={a.id} className="p-3 text-sm">
          <div className="flex justify-between gap-2">
            <span className="font-semibold text-gray-900 dark:text-gray-100">{LABELS[a.action] || a.action}</span>
            <span className="text-xs text-gray-400">{formatWAT(a.at)}</span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{a.actor_name} ({a.actor_post}){a.details ? ` · ${a.details}` : ''}</p>
        </div>
      ))}
    </div>
  );
}