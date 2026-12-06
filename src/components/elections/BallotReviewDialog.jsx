import React from 'react';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function BallotReviewDialog({ open, onOpenChange, positions, choices, submitting, onConfirm }) {
  return (
    <Dialog open={open} onOpenChange={submitting ? undefined : onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>Confirm your ballot</DialogTitle>
          <DialogDescription>Votes cannot be changed after you submit. Positions you skip stay open for you to vote later, until voting closes.</DialogDescription>
        </DialogHeader>
        <div className="space-y-2 max-h-[50vh] overflow-y-auto">
          {positions.map(p => {
            const c = p.candidates.find(k => k.id === choices[p.id]);
            return (
              <div key={p.id} className="flex justify-between gap-3 text-sm border-b border-gray-100 dark:border-gray-700 pb-2">
                <span className="text-gray-500 dark:text-gray-400">{p.title}</span>
                <span className={`font-semibold text-right ${c ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400 italic'}`}>{c ? c.full_name : 'Skipped'}</span>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1 rounded-xl" disabled={submitting} onClick={() => onOpenChange(false)}>Go back</Button>
          <Button className="flex-1 rounded-xl bg-emerald-700 hover:bg-emerald-800 font-bold" disabled={submitting} onClick={onConfirm}>
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit ballot'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}