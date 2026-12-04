import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2, FileDown, FileSpreadsheet } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { adminCall } from '@/lib/electionApi';
import { downloadElectionPdf, downloadElectionExcel } from '@/lib/electionReport';
import StatusBadge from '../StatusBadge';
import ResultsView from '../ResultsView';
import ElectionPreview from './ElectionPreview';
import ElectionActions from './ElectionActions';
import ElectionStats from './ElectionStats';
import AuditTrail from './AuditTrail';

export default function AdminElectionDetail({ electionId }) {
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ['admin-election', electionId], queryFn: () => adminCall('get', { election_id: electionId }) });
  const e = data?.election;
  const hasResults = e && !['draft', 'scheduled'].includes(e.effective_status);
  const results = useQuery({ queryKey: ['admin-results', electionId], queryFn: () => adminCall('results', { election_id: electionId }), enabled: !!hasResults, refetchInterval: e?.effective_status === 'open' ? 30000 : false });

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-purple-600" /></div>;
  if (error) return <p className="text-center text-sm text-red-600 py-10">{error.message}</p>;
  const finished = ['closed', 'results_published'].includes(e.effective_status);

  const excel = async () => {
    setExporting(true);
    try { await downloadElectionExcel(e); } catch (err) { toast({ variant: 'destructive', title: 'Export failed', description: err.message }); } finally { setExporting(false); }
  };

  return (
    <div className="space-y-4 pb-10">
      <div>
        <StatusBadge status={e.effective_status} />
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-1">{e.title}</h2>
      </div>
      <ElectionActions election={e} onChanged={() => refetch()} />
      <Tabs defaultValue={hasResults ? 'results' : 'preview'}>
        <TabsList className="rounded-xl">
          {hasResults && <TabsTrigger value="results" className="rounded-lg text-xs">Results</TabsTrigger>}
          <TabsTrigger value="preview" className="rounded-lg text-xs">Ballot</TabsTrigger>
          <TabsTrigger value="audit" className="rounded-lg text-xs">Audit trail</TabsTrigger>
        </TabsList>
        {hasResults && (
          <TabsContent value="results" className="mt-4 space-y-4">
            {results.isLoading && <Loader2 className="w-5 h-5 animate-spin text-purple-600 mx-auto" />}
            {results.error && <p className="text-sm text-red-600">{results.error.message}</p>}
            {results.data && (
              <>
                {e.effective_status === 'open' && <p className="text-xs text-gray-500">Voting is still open. Totals refresh every 30 seconds.</p>}
                <ElectionStats stats={results.data.stats} />
                {finished && (
                  <div className="flex gap-2">
                    <Button variant="outline" className="rounded-xl" onClick={() => downloadElectionPdf(e, results.data)}><FileDown className="w-4 h-4 mr-1" />PDF report</Button>
                    <Button variant="outline" className="rounded-xl" disabled={exporting} onClick={excel}>
                      {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><FileSpreadsheet className="w-4 h-4 mr-1" />Excel report</>}
                    </Button>
                  </div>
                )}
                <ResultsView positions={results.data.positions} />
              </>
            )}
          </TabsContent>
        )}
        <TabsContent value="preview" className="mt-4"><ElectionPreview election={e} /></TabsContent>
        <TabsContent value="audit" className="mt-4"><AuditTrail electionId={e.id} /></TabsContent>
      </Tabs>
    </div>
  );
}