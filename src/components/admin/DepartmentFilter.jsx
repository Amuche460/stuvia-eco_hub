import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { COVENANT_DEPARTMENTS } from '@/lib/stuviaInstitutions';

// Owner-only switch between each department's database, or all of them together
export default function DepartmentFilter({ value, onChange }) {
  return (
    <div>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Department database</p>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-56 rounded-xl"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All departments</SelectItem>
          {COVENANT_DEPARTMENTS.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}