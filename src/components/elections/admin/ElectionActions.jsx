import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { adminCall } from '@/lib/electionApi';

const CONFIRM = {
  publish: 'Publish this election? Students will be notified, and voting opens automatically at the scheduled time.',
  unpublish: 'Move this election back to draft so it can be edited? Only possible before voting opens.',
  publish_results: 'Officially publish results to all students? This cannot be undone.',
  archive: 'Archive this election? It will be hidden from students.',
};

export default function ElectionActions({ election: e, onChanged, onBeforePublish }) {
  const [busy, setBusy] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const s = e.effective_status;

  const run = async (action) => {
    if (CONFIRM[action] && !window.confirm(CONFIRM[action])) return;
    setBusy(action);
    if (action === 'publish' && onBeforePublish && !(await onBeforePublish())) { setBusy(''); return; }
    try {
      const res = await adminCall(action, { election_id: e.id, reason });
      qc.invalidateQueries({ queryKey: ['admin-elections'] });
      qc.invalidateQueries({ queryKey: ['admin-election', e.id] });
      setCancelling(false);
      toast({ title: 'Done' });
      if (action === 'unpublish') navigate(`/ElectionAdmin?id=${e.id}&mode=edit`);
      else if (action === 'publish') navigate(`/ElectionAdmin?id=${e.id}`);
      else onChanged?.(res.election);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Action failed', description: err.message });
    } finally { setBusy(''); }
  };

  const btn = (action, label, cls = 'bg-purple-700 hover:bg-purple-800') => (
    <Button key={action} disabled={!!busy} onClick={() => run(action)} className={`rounded-xl font-bold ${cls}`}>
      {busy === action ? <Loader2 className="w-4 h-4 animate-spin" /> : label}
    </Button>
  );

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        {s === 'draft' && btn('publish', 'Publish election', 'bg-emerald-700 hover:bg-emerald-800')}
        {s === 'scheduled' && btn('unpublish', 'Unpublish to edit', 'bg-blue-700 hover:bg-blue-800')}
        {s === 'closed' && e.result_visibility !== 'confidential' && btn('publish_results', 'Publish official results', 'bg-emerald-700 hover:bg-emerald-800')}
        {['draft', 'closed', 'results_published', 'cancelled'].includes(s) && btn('archive', 'Archive', 'bg-gray-600 hover:bg-gray-700')}
        {!['cancelled', 'archived', 'results_published'].includes(s) && (
          <Button variant="outline" className="rounded-xl text-red-600 border-red-200" onClick={() => setCancelling(c => !c)}>Cancel election</Button>
        )}
      </div>
      {s === 'closed' && e.result_visibility === 'confidential' && <p className="text-xs text-gray-500">Results are confidential: only election administrators can see them.</p>}
      {s === 'open' && <p className="text-xs text-gray-500">Voting is in progress. Candidates and rules are locked. Cancelling is recorded in the audit trail.</p>}
      {cancelling && (
        <div className="space-y-2">
          <Textarea rows={2} value={reason} onChange={ev => setReason(ev.target.value)} placeholder="Reason for cancelling (required, recorded in the audit trail)" className="rounded-xl dark:text-gray-100" />
          {btn('cancel', 'Confirm cancellation', 'bg-red-600 hover:bg-red-700')}
        </div>
      )}
    </div>
  );
}