import React, { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { voterCall } from '@/lib/electionApi';
import { useToast } from '@/components/ui/use-toast';
import CandidateCard from './CandidateCard';
import BallotReviewDialog from './BallotReviewDialog';

export default function VotingBallot({ election, votedPositions, onSubmitted }) {
  const [choices, setChoices] = useState({});
  const [reviewing, setReviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const { toast } = useToast();

  const positions = election.categories.flatMap(c => c.positions.map(p => ({ ...p, category: c.name })));
  const voted = new Set(votedPositions);
  const pending = positions.filter(p => !voted.has(p.id));
  const picked = pending.filter(p => choices[p.id]);

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await voterCall('vote', { election_id: election.id, selections: picked.map(p => ({ position_id: p.id, candidate_id: choices[p.id] })) });
      setReceipt(res); setChoices({}); setReviewing(false);
      await onSubmitted();
    } catch (e) {
      toast({ variant: 'destructive', title: 'Ballot not submitted', description: e.message });
      setReviewing(false);
    } finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-semibold text-gray-900 dark:text-gray-100">Your ballot</span>
          <span className="text-gray-500 dark:text-gray-400">{voted.size} of {positions.length} positions voted</span>
        </div>
        <Progress value={positions.length ? (voted.size / positions.length) * 100 : 0} className="h-2" />
      </div>

      {receipt && receipt.accepted.length > 0 && (
        <div className="flex gap-2 text-sm text-emerald-800 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-300 rounded-xl p-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" /> Your ballot has been received. Your choices are secret and cannot be changed.
        </div>
      )}

      {positions.map(p => (
        <div key={p.id}>
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-gray-400">{p.category}</p>
              <h3 className="font-bold text-gray-900 dark:text-gray-100">{p.title}</h3>
            </div>
            {voted.has(p.id)
              ? <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 dark:bg-emerald-900/40 dark:text-emerald-300 px-2 py-1 rounded-full">Voted</span>
              : <span className="text-xs text-gray-400">Not yet voted</span>}
          </div>
          {!voted.has(p.id) && (
            <div className="grid sm:grid-cols-2 gap-2">
              {p.candidates.map(k => (
                <CandidateCard key={k.id} candidate={k} selected={choices[p.id] === k.id}
                  onSelect={() => setChoices(c => ({ ...c, [p.id]: c[p.id] === k.id ? undefined : k.id }))} />
              ))}
            </div>
          )}
        </div>
      ))}

      {pending.length > 0 && (
        <div className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10">
          <Button disabled={!picked.length} onClick={() => setReviewing(true)} className="w-full h-12 rounded-xl bg-emerald-700 hover:bg-emerald-800 font-bold shadow-lg">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : `Review ballot (${picked.length} of ${pending.length} selected)`}
          </Button>
        </div>
      )}

      <BallotReviewDialog open={reviewing} onOpenChange={setReviewing} positions={pending} choices={choices} submitting={submitting} onConfirm={submit} />
    </div>
  );
}