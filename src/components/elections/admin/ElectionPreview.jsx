import React from 'react';
import { formatWAT, VISIBILITY } from '@/lib/electionApi';
import CandidateCard from '../CandidateCard';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function ElectionPreview({ election: e }) {
  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 text-white rounded-2xl p-5">
        <p className="text-[11px] uppercase tracking-wide text-emerald-200">Preview as students will see it</p>
        <h2 className="text-xl font-bold mt-1">{e.title || 'Untitled election'}</h2>
        <p className="text-emerald-100 text-xs mt-1">{e.department || getActiveDepartment().shortCode} · {e.academic_session}</p>
        {e.description && <p className="text-sm text-emerald-50 mt-3 whitespace-pre-line">{e.description}</p>}
        <p className="text-xs text-emerald-200 mt-3">Voting: {formatWAT(e.opens_at) || 'not set'} to {formatWAT(e.closes_at) || 'not set'}</p>
        <p className="text-xs text-emerald-200">{VISIBILITY[e.result_visibility]?.label}</p>
      </div>
      {(e.categories || []).map(c => (
        <div key={c.id} className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.name || 'Unnamed category'}</h3>
          {c.positions.map(p => (
            <div key={p.id}>
              <p className="font-bold text-gray-900 dark:text-gray-100 text-sm mb-2">{p.title || 'Untitled position'}</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {p.candidates.map(k => <CandidateCard key={k.id} candidate={k} positionTitle={p.title} />)}
                {!p.candidates.length && <p className="text-xs text-red-500">No candidates yet</p>}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}