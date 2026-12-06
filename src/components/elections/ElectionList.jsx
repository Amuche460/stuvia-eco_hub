import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2, ChevronRight } from 'lucide-react';
import { voterCall, formatWAT } from '@/lib/electionApi';
import StatusBadge from './StatusBadge';

const GROUPS = [
  { title: 'Ongoing', match: ['open'] },
  { title: 'Upcoming', match: ['scheduled'] },
  { title: 'Completed', match: ['closed', 'results_published', 'cancelled'] },
];

export default function ElectionList() {
  const { data, isLoading, error } = useQuery({ queryKey: ['voter-elections'], queryFn: () => voterCall('list') });

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>;
  if (error) return <p className="text-center text-sm text-red-600 py-10">{error.message}</p>;
  if (!data.elections.length) return <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-16">No elections yet. You'll get a notification when one is published.</p>;

  return (
    <div className="space-y-6">
      {GROUPS.map(g => {
        const items = data.elections.filter(e => g.match.includes(e.status));
        if (!items.length) return null;
        return (
          <section key={g.title}>
            <h2 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">{g.title}</h2>
            <div className="space-y-2">
              {items.map(e => (
                <Link key={e.id} to={`/Elections?id=${e.id}`} className="flex items-center gap-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 hover:shadow-md transition-all">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-400">Formal election</span>
                      <StatusBadge status={e.status} />
                    </div>
                    <p className="font-bold text-gray-900 dark:text-gray-100 mt-1">{e.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {e.status === 'scheduled' ? `Opens ${formatWAT(e.opens_at)}` : e.status === 'open' ? `Closes ${formatWAT(e.closes_at)}` : `Closed ${formatWAT(e.closes_at)}`}
                    </p>
                    {e.status === 'open' && (
                      <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 mt-1">You've voted in {e.positions_voted} of {e.positions_total} positions</p>
                    )}
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}