import React, { useState } from 'react';
import { Camera, Loader2, Trash2, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import MobileSelect from '@/components/MobileSelect';

const LEVELS = ['100', '200', '300', '400'].map(l => ({ value: l, label: `${l} Level` }));

export default function CandidateEditor({ candidate, onChange, onDelete }) {
  const [uploading, setUploading] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadPublicFile({ file }).finally(() => setUploading(false));
    onChange({ photo_url: file_url });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 space-y-2">
      <div className="flex gap-3">
        <label className="relative w-16 h-20 rounded-lg bg-emerald-50 dark:bg-gray-700 flex items-center justify-center overflow-hidden cursor-pointer shrink-0">
          {candidate.photo_url ? <img src={candidate.photo_url} alt="" className="w-full h-full object-cover" /> : <User className="w-6 h-6 text-emerald-300" />}
          <span className="absolute bottom-0 inset-x-0 bg-black/50 text-white flex justify-center py-0.5">
            {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Camera className="w-3 h-3" />}
          </span>
          <input type="file" accept="image/*" className="hidden" onChange={upload} />
        </label>
        <div className="flex-1 space-y-2 min-w-0">
          <Input className="rounded-lg h-9 dark:text-gray-100" value={candidate.full_name} onChange={e => onChange({ full_name: e.target.value })} placeholder="Full name" />
          <MobileSelect value={candidate.level} onValueChange={level => onChange({ level })} options={LEVELS} placeholder="Level" />
        </div>
        <button type="button" onClick={onDelete} className="text-red-500 self-start"><Trash2 className="w-4 h-4" /></button>
      </div>
      <Textarea rows={2} className="rounded-lg text-xs dark:text-gray-100" value={candidate.manifesto} onChange={e => onChange({ manifesto: e.target.value })} placeholder="Manifesto or campaign statement (optional)" />
    </div>
  );
}