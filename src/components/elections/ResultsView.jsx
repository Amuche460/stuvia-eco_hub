import React from 'react';
import { Trophy, AlertTriangle, User } from 'lucide-react';

export default function ResultsView({ positions }) {
  return (
    <div className="space-y-4">
      {positions.map(p => (
        <div key={p.id} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <p className="text-[11px] uppercase tracking-wide text-gray-400">{p.category}</p>
              <h3 className="font-bold text-gray-900 dark:text-gray-100">{p.title}</h3>
            </div>
            <span className="text-xs text-gray-500 dark:text-gray-400">{p.total_votes} vote{p.total_votes === 1 ? '' : 's'}</span>
          </div>
          {p.tie && (
            <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-300 rounded-xl p-2 mb-3">
              <AlertTriangle className="w-4 h-4 shrink-0" /> Tie at the top. No winner is declared until the official tie-resolution process.
            </div>
          )}
          <div className="space-y-3">
            {p.candidates.map(c => (
              <div key={c.id} className="flex items-center gap-3">
                <span className="w-5 text-xs font-bold text-gray-400 text-center">{c.rank}</span>
                {c.photo_url
                  ? <img src={c.photo_url} alt={c.full_name} className="w-9 h-9 rounded-full object-cover" />
                  : <div className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-gray-700 flex items-center justify-center"><User className="w-4 h-4 text-emerald-300" /></div>}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-900 dark:text-gray-100 truncate flex items-center gap-1">
                      {c.full_name} {p.winner_id === c.id && <Trophy className="w-3.5 h-3.5 text-amber-500" />}
                    </span>
                    <span className="text-xs text-gray-600 dark:text-gray-300 shrink-0 ml-2">{c.votes} · {c.percentage}%</span>
                  </div>
                  <p className="text-[11px] text-gray-400">{c.level} Level</p>
                  <div className="h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full mt-1 overflow-hidden">
                    <div className={`h-full rounded-full ${p.winner_id === c.id ? 'bg-emerald-600' : 'bg-emerald-300'}`} style={{ width: `${c.percentage}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}