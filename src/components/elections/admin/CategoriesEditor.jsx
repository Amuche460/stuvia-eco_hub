import React from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { newId } from '@/lib/electionApi';
import PositionEditor from './PositionEditor';

export const move = (list, i, dir) => {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

export default function CategoriesEditor({ categories, onChange }) {
  const update = (i, patch) => onChange(categories.map((c, k) => (k === i ? { ...c, ...patch } : c)));
  const addPosition = (i) => update(i, { positions: [...categories[i].positions, { id: newId(), title: '', candidates: [] }] });

  return (
    <div className="space-y-4">
      <h2 className="font-bold text-gray-900 dark:text-gray-100">Categories & positions</h2>
      {categories.map((c, i) => (
        <div key={c.id} className="bg-white dark:bg-gray-800 border border-purple-100 dark:border-gray-700 rounded-2xl p-4 space-y-3">
          <div className="flex gap-2 items-center">
            <Input className="rounded-xl font-semibold dark:text-gray-100" value={c.name} onChange={e => update(i, { name: e.target.value })} placeholder="Category name, e.g. Presidential" />
            <Button size="icon" variant="ghost" onClick={() => onChange(move(categories, i, -1))}><ArrowUp /></Button>
            <Button size="icon" variant="ghost" onClick={() => onChange(move(categories, i, 1))}><ArrowDown /></Button>
            <Button size="icon" variant="ghost" className="text-red-500" onClick={() => onChange(categories.filter((_, k) => k !== i))}><Trash2 /></Button>
          </div>
          {c.positions.map((p, pi) => (
            <PositionEditor key={p.id} position={p}
              onChange={patch => update(i, { positions: c.positions.map((x, k) => (k === pi ? { ...x, ...patch } : x)) })}
              onMove={dir => update(i, { positions: move(c.positions, pi, dir) })}
              onDelete={() => update(i, { positions: c.positions.filter((_, k) => k !== pi) })} />
          ))}
          <Button variant="outline" size="sm" className="rounded-xl" onClick={() => addPosition(i)}><Plus className="w-4 h-4 mr-1" />Add position</Button>
        </div>
      ))}
      <Button variant="outline" className="w-full rounded-xl border-dashed border-purple-300 text-purple-700" onClick={() => onChange([...categories, { id: newId(), name: '', positions: [] }])}>
        <Plus className="w-4 h-4 mr-1" />Add category
      </Button>
    </div>
  );
}