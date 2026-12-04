import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2, Save, Eye, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { adminCall, watInputToIso, isoToWatInput } from '@/lib/electionApi';
import { academicSession } from '@/lib/duesCycle';
import ElectionInfoFields from './ElectionInfoFields';
import CategoriesEditor from './CategoriesEditor';
import ElectionPreview from './ElectionPreview';
import ElectionActions from './ElectionActions';

const blank = () => ({ title: '', description: '', academic_session: academicSession(), opens: '', closes: '', result_visibility: 'confidential', categories: [] });

export default function ElectionEditor({ electionId }) {
  const [form, setForm] = useState(electionId ? null : blank());
  const [election, setElection] = useState(null);
  const [preview, setPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();

  useEffect(() => {
    if (!electionId) return;
    adminCall('get', { election_id: electionId }).then(({ election: e }) => {
      setElection(e);
      setForm({ ...e, opens: isoToWatInput(e.opens_at), closes: isoToWatInput(e.closes_at), categories: e.categories || [] });
    }).catch(e => setError(e.message));
  }, [electionId]);

  // Returns false when saving failed so publishing can stop
  const save = async (quiet) => {
    setSaving(true);
    try {
      const payload = { ...form, opens_at: watInputToIso(form.opens), closes_at: watInputToIso(form.closes) };
      const res = await adminCall('save', { election_id: electionId, election: payload });
      setElection(res.election);
      qc.invalidateQueries({ queryKey: ['admin-elections'] });
      if (!quiet) toast({ title: 'Draft saved' });
      if (!electionId) navigate(`/ElectionAdmin?id=${res.election.id}&mode=edit`, { replace: true });
      return true;
    } catch (e) {
      toast({ variant: 'destructive', title: 'Could not save', description: e.message });
      return false;
    } finally { setSaving(false); }
  };

  const locked = election && election.status !== 'draft';
  useEffect(() => {
    if (locked) navigate(`/ElectionAdmin?id=${election.id}`, { replace: true });
  }, [locked]);

  if (error) return <p className="text-center text-sm text-red-600 py-10">{error}</p>;
  if (!form || locked) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-purple-600" /></div>;

  return (
    <div className="space-y-5 pb-10">
      <div className="flex gap-2 justify-end">
        <Button variant="outline" className="rounded-xl" onClick={() => setPreview(p => !p)}>
          {preview ? <><Pencil className="w-4 h-4 mr-1" />Edit</> : <><Eye className="w-4 h-4 mr-1" />Preview</>}
        </Button>
        <Button onClick={() => save()} disabled={saving} className="rounded-xl bg-purple-700 hover:bg-purple-800 font-bold">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4 mr-1" />Save draft</>}
        </Button>
      </div>
      {preview ? (
        <ElectionPreview election={{ ...form, opens_at: watInputToIso(form.opens), closes_at: watInputToIso(form.closes) }} />
      ) : (
        <>
          <ElectionInfoFields form={form} onChange={patch => setForm(f => ({ ...f, ...patch }))} />
          <CategoriesEditor categories={form.categories} onChange={categories => setForm(f => ({ ...f, categories }))} />
        </>
      )}
      {election && <ElectionActions election={{ ...election, effective_status: 'draft' }} onChanged={setElection} onBeforePublish={() => save(true)} />}
    </div>
  );
}