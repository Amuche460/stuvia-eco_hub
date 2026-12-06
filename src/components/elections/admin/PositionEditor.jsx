import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { newId } from '@/lib/electionApi';
import CandidateEditor from './CandidateEditor';

export default function PositionEditor({ position, onChange, onMove, onDelete }) {
  const setCandidate = (i, patch) => onChange({ candidates: position.candidates.map((c, k) => (k === i ? { ...c, ...patch } : c)) });
  return (
    <div className="border border-gray-100 dark:border-gray-700 rounded-xl p-3 space-y-3 bg-gray-50/60 dark:bg-gray-900/40">
      <div className="flex gap-2 items-center">
        <Input className="rounded-xl dark:text-gray-100" value={position.title} onChange={e => onChange({ title: e.target.value })} placeholder="Position, e.g. President" />
        <Button size="icon" variant="ghost" onClick={() => onMove(-1)}><ArrowUp /></Button>
        <Button size="icon" variant="ghost" onClick={() => onMove(1)}><ArrowDown /></Button>
        <Button size="icon" variant="ghost" className="text-red-500" onClick={onDelete}><Trash2 /></Button>
      </div>
      <div className="grid sm:grid-cols-2 gap-2">
        {position.candidates.map((c, i) => (
          <CandidateEditor key={c.id} candidate={c} onChange={patch => setCandidate(i, patch)}
            onDelete={() => onChange({ candidates: position.candidates.filter((_, k) => k !== i) })} />
        ))}
      </div>
      <Button variant="ghost" size="sm" className="text-purple-700" onClick={() => onChange({ candidates: [...position.candidates, { id: newId(), full_name: '', level: '', photo_url: '', manifesto: '' }] })}>
        <Plus className="w-4 h-4 mr-1" />Add candidate
      </Button>
    </div>
  );
}