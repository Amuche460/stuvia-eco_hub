import React from 'react';
import { STATUS } from '@/lib/electionApi';

export default function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.draft;
  return <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${s.className}`}>{s.label}</span>;
}