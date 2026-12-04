import React from 'react';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function NesaLogo({ size = 'md' }) {
  const sizes = {
    sm: { img: 'w-9 h-9', text: 'text-base', sub: 'text-[9px]', gap: 'gap-2', badge: 'text-[9px]' },
    md: { img: 'w-12 h-12', text: 'text-xl', sub: 'text-[10px]', gap: 'gap-2', badge: 'text-[11px]' },
    lg: { img: 'w-16 h-16', text: 'text-3xl', sub: 'text-xs', gap: 'gap-3', badge: 'text-sm' },
  };
  const s = sizes[size] || sizes.md;
  const dept = getActiveDepartment();

  return (
    <div className={`flex items-center ${s.gap}`}>
      <div className={`${s.img} flex-shrink-0`}>
        {dept.logoUrl ? (
          <img src={dept.logoUrl} alt={`${dept.shortCode} Logo`} className="w-full h-full object-contain" />
        ) : (
          <div className={`w-full h-full rounded-xl bg-emerald-700 text-white font-extrabold flex items-center justify-center ${s.badge}`}>
            {dept.shortCode}
          </div>
        )}
      </div>
      <div className="flex flex-col leading-tight">
        <span className={`${s.text} font-bold tracking-tight text-emerald-800`}>STUVIA</span>
        <span className={`${s.sub} font-medium tracking-wider uppercase text-emerald-600`}>{dept.hubTagline}</span>
      </div>
    </div>
  );
}