import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { VISIBILITY } from '@/lib/electionApi';
import { getActiveDepartment } from '@/lib/activeDepartment';

export default function ElectionInfoFields({ form, onChange }) {
  const field = 'mt-1 rounded-xl dark:text-gray-100';
  const dept = getActiveDepartment();
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 space-y-3">
      <h2 className="font-bold text-gray-900 dark:text-gray-100">Election details</h2>
      <div>
        <Label>Election title</Label>
        <Input className={field} value={form.title} onChange={e => onChange({ title: e.target.value })} placeholder={`${dept.shortCode} General Elections 2027`} />
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <div><Label>Department</Label><Input className={field} value={`${dept.shortCode} (${dept.courseName})`} disabled /></div>
        <div><Label>Academic session</Label><Input className={field} value={form.academic_session} onChange={e => onChange({ academic_session: e.target.value })} placeholder="2026/2027" /></div>
        <div><Label>Voting opens (WAT)</Label><Input type="datetime-local" className={field} value={form.opens} onChange={e => onChange({ opens: e.target.value })} /></div>
        <div><Label>Voting closes (WAT)</Label><Input type="datetime-local" className={field} value={form.closes} onChange={e => onChange({ closes: e.target.value })} /></div>
      </div>
      <div>
        <Label>Description</Label>
        <Textarea className={field} rows={3} value={form.description} onChange={e => onChange({ description: e.target.value })} placeholder="Rules, eligibility and anything voters should know" />
      </div>
      <div>
        <Label>Result visibility</Label>
        <div className="grid gap-2 mt-1">
          {Object.entries(VISIBILITY).map(([key, v]) => (
            <label key={key} className={`flex gap-3 items-start border rounded-xl p-3 cursor-pointer ${form.result_visibility === key ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20' : 'border-gray-200 dark:border-gray-700'}`}>
              <input type="radio" className="mt-1" checked={form.result_visibility === key} onChange={() => onChange({ result_visibility: key })} />
              <span><span className="block text-sm font-semibold text-gray-900 dark:text-gray-100">{v.label}{key === 'confidential' ? ' (default)' : ''}</span><span className="text-xs text-gray-500 dark:text-gray-400">{v.hint}</span></span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}