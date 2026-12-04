import { jsPDF } from 'jspdf';
import { adminCall, formatWAT } from '@/lib/electionApi';

const safeName = (t) => t.replace(/[^\w]+/g, '_');

export function downloadElectionPdf(e, results) {
  const doc = new jsPDF();
  const s = results.stats;
  let y = 18;
  const line = (text, size = 10, bold = false) => {
    if (y > 280) { doc.addPage(); y = 18; }
    doc.setFontSize(size); doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.text(String(text), 14, y); y += size * 0.55 + 2;
  };
  line('NESA Official Election Report', 16, true);
  line(e.title, 12, true);
  line(`Department: ${e.department}   Academic session: ${e.academic_session || '-'}`);
  line(`Voting: ${formatWAT(e.opens_at)} to ${formatWAT(e.closes_at)}`);
  line(`Eligible voters: ${s.eligible_voters}   Participating voters: ${s.participants}   Turnout: ${s.turnout}%   Valid votes: ${s.valid_votes}`);
  y += 4;
  results.positions.forEach(p => {
    line(`${p.category}: ${p.title}`, 11, true);
    p.candidates.forEach(c => {
      const tag = p.winner_id === c.id ? '  WINNER' : p.tie && c.rank === 1 ? '  TIE (needs resolution)' : '';
      line(`${c.rank}. ${c.full_name} (${c.level}L) - ${c.votes} votes (${c.percentage}%)${tag}`);
    });
    y += 3;
  });
  line(`Generated ${formatWAT(new Date().toISOString())}. Individual ballot choices are never recorded.`, 8);
  doc.save(`${safeName(e.title)}_Report.pdf`);
}

export async function downloadElectionExcel(e) {
  const res = await adminCall('report_xlsx', { election_id: e.id });
  const bytes = Uint8Array.from(atob(res.file), c => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = document.createElement('a');
  a.href = url; a.download = res.filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}