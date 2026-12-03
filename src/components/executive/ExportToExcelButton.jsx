import React, { useState } from 'react';
import { FileSpreadsheet, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { base44 } from '@/api/base44Client';

export default function ExportToExcelButton({ session, executiveId }) {
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await base44.functions.invoke('exportPaymentsToExcel', { session, executiveId });
      const bytes = Uint8Array.from(atob(res.data.file), c => c.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = res.data.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({ title: `Exported ${res.data.count} record(s) for ${session}`, description: `Saved as ${res.data.filename}` });
    } catch (e) {
      toast({ variant: 'destructive', title: 'Export failed', description: e.response?.data?.error || 'Please try again.' });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button type="button" onClick={handleExport} disabled={exporting} className="bg-green-700 hover:bg-green-800 text-white rounded-xl text-sm">
      {exporting ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <FileSpreadsheet className="w-4 h-4 mr-1" />}
      {exporting ? 'Exporting...' : `Export ${session} to Excel`}
    </Button>
  );
}