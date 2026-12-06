import React, { useState } from 'react';
import { CheckCircle2, User } from 'lucide-react';

export default function CandidateCard({ candidate, positionTitle, selected, onSelect, disabled }) {
  const [showManifesto, setShowManifesto] = useState(false);
  const clickable = !!onSelect && !disabled;
  return (
    <div
      onClick={clickable ? onSelect : undefined}
      className={`relative rounded-2xl border p-3 flex gap-3 bg-white dark:bg-gray-800 transition-all
        ${selected ? 'border-emerald-600 ring-2 ring-emerald-500/40' : 'border-gray-200 dark:border-gray-700'}
        ${clickable ? 'cursor-pointer hover:shadow-md' : ''}`}
    >
      {candidate.photo_url ? (
        <img src={candidate.photo_url} alt={candidate.full_name} className="w-16 h-20 rounded-xl object-cover bg-gray-100 shrink-0" />
      ) : (
        <div className="w-16 h-20 rounded-xl bg-emerald-50 dark:bg-gray-700 flex items-center justify-center shrink-0">
          <User className="w-7 h-7 text-emerald-300" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-bold text-gray-900 dark:text-gray-100 text-sm leading-tight">{candidate.full_name || 'Unnamed candidate'}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{candidate.level ? `${candidate.level} Level` : ''}{positionTitle ? ` · ${positionTitle}` : ''}</p>
        {candidate.manifesto && (
          <button type="button" onClick={(e) => { e.stopPropagation(); setShowManifesto(v => !v); }} className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 hover:underline">
            {showManifesto ? 'Hide manifesto' : 'Read manifesto'}
          </button>
        )}
        {showManifesto && <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 whitespace-pre-line select-text">{candidate.manifesto}</p>}
      </div>
      {selected && <CheckCircle2 className="absolute top-2 right-2 w-5 h-5 text-emerald-600" />}
    </div>
  );
}