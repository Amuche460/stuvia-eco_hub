import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Lock } from 'lucide-react';
import { voterCall, formatWAT, VISIBILITY } from '@/lib/electionApi';
import StatusBadge from './StatusBadge';
import VotingBallot from './VotingBallot';
import ResultsView from './ResultsView';
import CandidateCard from './CandidateCard';

export default function ElectionDetail({ electionId }) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['voter-election', electionId],
    queryFn: () => voterCall('get', { election_id: electionId }),
  });

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-emerald-600" /></div>;
  if (error) return <p className="text-center text-sm text-red-600 py-10">{error.message}</p>;
  const { election: e, voted_positions, results } = data;

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 text-white rounded-2xl p-5">
        <StatusBadge status={e.status} />
        <h2 className="text-xl font-bold mt-2">{e.title}</h2>
        <p className="text-emerald-100 text-xs mt-1">{e.department} · {e.academic_session}</p>
        {e.description && <p className="text-sm text-emerald-50 mt-3 whitespace-pre-line select-text">{e.description}</p>}
        <p className="text-xs text-emerald-200 mt-3">Voting: {formatWAT(e.opens_at)} to {formatWAT(e.closes_at)}</p>
      </div>

      {e.status === 'cancelled' && <p className="text-sm text-red-700 bg-red-50 rounded-xl p-3">This election was cancelled. {e.cancel_reason}</p>}

      {e.status === 'open' && <VotingBallot election={e} votedPositions={voted_positions} onSubmitted={refetch} />}

      {e.status === 'scheduled' && (
        <div className="space-y-4">
          <p className="text-sm text-blue-700 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-300 rounded-xl p-3">Voting has not opened yet. Meet the candidates below.</p>
          {e.categories.flatMap(c => c.positions).map(p => (
            <div key={p.id}>
              <h3 className="font-bold text-gray-900 dark:text-gray-100 text-sm mb-2">{p.title}</h3>
              <div className="grid sm:grid-cols-2 gap-2">{p.candidates.map(k => <CandidateCard key={k.id} candidate={k} positionTitle={p.title} />)}</div>
            </div>
          ))}
        </div>
      )}

      {results ? (
        <div>
          <h3 className="font-bold text-gray-900 dark:text-gray-100 mb-2">{e.status === 'results_published' ? 'Official results' : 'Live results'}</h3>
          <ResultsView positions={results.positions} />
        </div>
      ) : ['open', 'closed'].includes(e.status) && (
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
          <Lock className="w-4 h-4 shrink-0" /> {VISIBILITY[e.result_visibility]?.hint}
        </div>
      )}
    </div>
  );
}