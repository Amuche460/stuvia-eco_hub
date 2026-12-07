import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import * as XLSX from 'npm:xlsx@0.18.5';
import {
  departmentOf, effectiveStatus, allPositions, getSession, getExecutive, getElection, isElectionAdmin, computeResults, logAudit,
} from '../../shared/elections.ts';

const VISIBILITY = ['confidential', 'public_after_close', 'live'];
const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);

function cleanCategories(input) {
  const ids = new Set();
  const id = (v) => {
    const s = str(v, 64);
    if (!s || ids.has(s)) throw new Error('Duplicate or missing item id');
    ids.add(s);
    return s;
  };
  return (Array.isArray(input) ? input : []).map(c => ({
    id: id(c.id), name: str(c.name, 120),
    positions: (Array.isArray(c.positions) ? c.positions : []).map(p => ({
      id: id(p.id), title: str(p.title, 120),
      candidates: (Array.isArray(p.candidates) ? p.candidates : []).map(k => ({
        id: id(k.id), full_name: str(k.full_name, 120), level: str(k.level, 10),
        photo_url: str(k.photo_url, 1000), manifesto: str(k.manifesto, 3000),
      })),
    })),
  }));
}

function cleanElection(input) {
  const opens = Date.parse(input.opens_at);
  const closes = Date.parse(input.closes_at);
  if (!str(input.title)) throw new Error('Election title is required.');
  if (!opens || !closes) throw new Error('Opening and closing date/time are required.');
  if (closes <= opens) throw new Error('Closing time must be after the opening time.');
  return {
    title: str(input.title, 200), description: str(input.description, 5000), academic_session: str(input.academic_session, 20),
    opens_at: new Date(opens).toISOString(), closes_at: new Date(closes).toISOString(),
    result_visibility: VISIBILITY.includes(input.result_visibility) ? input.result_visibility : 'confidential',
    categories: cleanCategories(input.categories),
  };
}

function publishProblems(e) {
  const problems = [];
  const positions = allPositions(e);
  if (positions.length === 0) problems.push('Add at least one position.');
  (e.categories || []).forEach(c => { if (!c.name) problems.push('Every category needs a name.'); });
  positions.forEach(p => {
    if (!p.title) problems.push('Every position needs a title.');
    if ((p.candidates || []).length === 0) problems.push(`"${p.title || 'Untitled'}" has no candidates.`);
    (p.candidates || []).forEach(k => { if (!k.full_name || !k.level) problems.push(`A candidate for "${p.title}" is missing a name or level.`); });
  });
  if (Date.parse(e.closes_at) <= Date.now()) problems.push('Closing time must be in the future.');
  return problems;
}

const bad = (error, status = 400) => Response.json({ error }, { status });

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const session = await getSession(base44, body.token, 'executive');
    if (!session) return Response.json({ error: 'Please verify your identity to continue.', code: 'auth' }, { status: 401 });
    const ex = await getExecutive(base44, session.subject_id);
    if (!isElectionAdmin(ex)) return bad('Only the Senate President, President and Vice Presidents can manage elections.', 403);
    const sr = base44.asServiceRole.entities;
    // Executives only manage their own department's elections
    const DEPARTMENT = departmentOf(ex);
    const association = DEPARTMENT.toLowerCase();
    const withStatus = (e) => ({ ...e, effective_status: effectiveStatus(e) });

    if (body.action === 'list') {
      const page = await sr.Election.filter({ department: DEPARTMENT, kind: 'election' }, { sort: '-created_date', limit: 100 });
      return Response.json({ elections: page.items.map(withStatus) });
    }

    if (body.action === 'save' && !body.election_id) {
      let data;
      try { data = cleanElection(body.election || {}); } catch (err) { return bad(err.message); }
      const e = await sr.Election.create({ ...data, kind: 'election', department: DEPARTMENT, status: 'draft', created_by_exec: ex.id });
      await logAudit(base44, e.id, ex, 'created', e.title);
      return Response.json({ election: withStatus(e) });
    }

    const e = await getElection(base44, body.election_id);
    if (!e || e.department !== DEPARTMENT) return bad('Election not found', 404);
    const status = effectiveStatus(e);

    switch (body.action) {
      case 'get':
        return Response.json({ election: withStatus(e) });

      case 'save': {
        if (e.status !== 'draft') return bad('Only draft elections can be edited. Unpublish it first (possible only before voting opens).', 409);
        let data;
        try { data = cleanElection(body.election || {}); } catch (err) { return bad(err.message); }
        const updated = await sr.Election.update(e.id, data);
        await logAudit(base44, e.id, ex, 'updated', data.title);
        return Response.json({ election: withStatus(updated) });
      }

      case 'publish': {
        if (e.status !== 'draft') return bad('Only draft elections can be published.', 409);
        const problems = publishProblems(e);
        if (problems.length) return bad(problems.join(' '));
        await sr.VoteTally.deleteMany({ election_id: e.id });
        await sr.VoteTally.bulkCreate(allPositions(e).flatMap(p => p.candidates.map(k => ({ election_id: e.id, position_id: p.id, candidate_id: k.id, votes: 0 }))));
        const updated = await sr.Election.update(e.id, { status: 'scheduled', published_at: new Date().toISOString() });
        const opens = new Date(e.opens_at).toLocaleString('en-NG', { timeZone: 'Africa/Lagos', dateStyle: 'medium', timeStyle: 'short' });
        await sr.NesaNotification.create({
          title: `New election: ${e.title}`,
          message: `Voting opens ${opens} (WAT). Open Elections & Polls from your dashboard to view the candidates.`,
          type: 'announcement',
          association,
        });
        await logAudit(base44, e.id, ex, 'published');
        return Response.json({ election: withStatus(updated) });
      }

      case 'unpublish': {
        if (status !== 'scheduled') return bad('An election can only be unpublished before voting opens.', 409);
        await sr.VoteTally.deleteMany({ election_id: e.id });
        const updated = await sr.Election.update(e.id, { status: 'draft' });
        await logAudit(base44, e.id, ex, 'unpublished', str(body.reason, 500));
        return Response.json({ election: withStatus(updated) });
      }

      case 'cancel': {
        const reason = str(body.reason, 500);
        if (!reason) return bad('Give a reason for cancelling.');
        if (['cancelled', 'archived', 'results_published'].includes(e.status)) return bad('This election cannot be cancelled.', 409);
        const updated = await sr.Election.update(e.id, { status: 'cancelled', cancel_reason: reason });
        await logAudit(base44, e.id, ex, 'cancelled', `${reason} (status was ${status})`);
        return Response.json({ election: withStatus(updated) });
      }

      case 'archive': {
        if (!['closed', 'results_published', 'cancelled', 'draft'].includes(status)) return bad('Only finished, cancelled or draft elections can be archived.', 409);
        const updated = await sr.Election.update(e.id, { status: 'archived' });
        await logAudit(base44, e.id, ex, 'archived');
        return Response.json({ election: withStatus(updated) });
      }

      case 'publish_results': {
        if (status !== 'closed') return bad('Results can only be published after voting closes.', 409);
        if (e.result_visibility === 'confidential') return bad('This election is set to Confidential results, so results stay with administrators.', 409);
        const updated = await sr.Election.update(e.id, { status: 'results_published', results_published_at: new Date().toISOString() });
        await sr.NesaNotification.create({ title: `Results published: ${e.title}`, message: 'Official results are now available in Elections & Polls.', type: 'announcement', association });
        await logAudit(base44, e.id, ex, 'results_published');
        return Response.json({ election: withStatus(updated) });
      }

      case 'results': {
        if (['draft'].includes(e.status)) return bad('No results for a draft election.', 409);
        return Response.json(await computeResults(base44, e, true));
      }

      case 'report_xlsx': {
        if (!['closed', 'results_published'].includes(status)) return bad('The report is available once voting closes.', 409);
        const r = await computeResults(base44, e, true);
        const fmt = (iso) => new Date(iso).toLocaleString('en-NG', { timeZone: 'Africa/Lagos' });
        const rows = [
          ['Election', e.title], ['Department', e.department], ['Academic Session', e.academic_session || ''],
          ['Voting Period (WAT)', `${fmt(e.opens_at)} to ${fmt(e.closes_at)}`],
          ['Eligible Voters', r.stats.eligible_voters], ['Participating Voters', r.stats.participants],
          ['Turnout (%)', r.stats.turnout], ['Valid Votes', r.stats.valid_votes], [],
          ['Category', 'Position', 'Rank', 'Candidate', 'Level', 'Votes', 'Percentage (%)', 'Outcome'],
        ];
        r.positions.forEach(p => p.candidates.forEach(c => rows.push([
          p.category, p.title, c.rank, c.full_name, `${c.level}L`, c.votes, c.percentage,
          p.winner_id === c.id ? 'Winner' : p.tie && c.rank === 1 ? 'Tie: needs resolution' : '',
        ])));
        const sheet = XLSX.utils.aoa_to_sheet(rows);
        sheet['!cols'] = [{ wch: 22 }, { wch: 26 }, { wch: 6 }, { wch: 28 }, { wch: 7 }, { wch: 8 }, { wch: 14 }, { wch: 22 }];
        const book = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(book, sheet, 'Results');
        return Response.json({ file: XLSX.write(book, { type: 'base64', bookType: 'xlsx' }), filename: `${e.title.replace(/[^\w]+/g, '_')}_Results.xlsx` });
      }

      case 'audit': {
        const page = await sr.ElectionAudit.filter({ election_id: e.id }, { sort: '-created_date', limit: 100 });
        return Response.json({ audit: page.items.map(a => ({ id: a.id, action: a.action, actor_name: a.actor_name, actor_post: a.actor_post, details: a.details, at: a.created_date })) });
      }

      default:
        return bad('Unknown action');
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}