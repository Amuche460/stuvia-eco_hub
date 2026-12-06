import React from 'react';

export default function ElectionStats({ stats }) {
  const items = [
    ['Eligible voters', stats.eligible_voters],
    ['Students who voted', stats.participants],
    ['Turnout', `${stats.turnout}%`],
    ['Valid votes cast', stats.valid_votes],
    ['Incomplete ballots', stats.incomplete_ballots],
    ['Did not vote', stats.not_voted],
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {items.map(([label, value]) => (
        <div key={label} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-3">
          <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
          <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
        </div>
      ))}
    </div>
  );
}