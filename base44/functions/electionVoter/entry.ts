import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import {
  departmentOf, effectiveStatus, allPositions, getSession, getStudent, getElection, studentEligible, computeResults,
} from '../../shared/elections.ts';

const HIDDEN = ['draft', 'archived'];

function canSeeResults(e, status) {
  if (status === 'results_published') return true;
  return e.result_visibility === 'live' && (status === 'open' || status === 'closed');
}

function publicElection(e, status) {
  return {
    id: e.id, title: e.title, department: e.department, description: e.description,
    academic_session: e.academic_session, opens_at: e.opens_at, closes_at: e.closes_at,
    status, result_visibility: e.result_visibility, categories: e.categories || [], cancel_reason: e.cancel_reason,
  };
}

// Exactly one participation record per student per election, even if two devices race to create it
async function participationRecord(sr, electionId, studentId) {
  let rows = await sr.VoterParticipation.filter({ election_id: electionId, student_id: studentId }, { sort: 'created_date', limit: 10 });
  if (rows.items.length === 0) {
    await sr.VoterParticipation.create({ election_id: electionId, student_id: studentId, positions_voted: [] });
    rows = await sr.VoterParticipation.filter({ election_id: electionId, student_id: studentId }, { sort: 'created_date', limit: 10 });
  }
  const sorted = [...rows.items].sort((a, b) => (a.created_date === b.created_date ? a.id.localeCompare(b.id) : a.created_date.localeCompare(b.created_date)));
  return sorted[0];
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const session = await getSession(base44, body.token, 'student');
    if (!session) return Response.json({ error: 'Please verify your identity to continue.', code: 'auth' }, { status: 401 });
    const student = await getStudent(base44, session.subject_id);
    if (!studentEligible(student)) return Response.json({ error: 'Only current students of the association can take part in elections.' }, { status: 403 });
    const sr = base44.asServiceRole.entities;
    // Students only see and vote in their own department's elections
    const DEPARTMENT = departmentOf(student);

    if (body.action === 'list') {
      const page = await sr.Election.filter({ department: DEPARTMENT, kind: 'election', status: { $nin: HIDDEN } }, { sort: '-opens_at', limit: 50 });
      const ids = page.items.map(e => e.id);
      const mine = ids.length ? (await sr.VoterParticipation.filter({ student_id: student.id, election_id: { $in: ids } }, { limit: 200 })).items : [];
      const elections = page.items.map(e => {
        const voted = new Set(mine.filter(m => m.election_id === e.id).flatMap(m => m.positions_voted || []));
        return { ...publicElection(e, effectiveStatus(e)), positions_total: allPositions(e).length, positions_voted: voted.size, categories: undefined };
      });
      return Response.json({ elections });
    }

    const e = await getElection(base44, body.election_id);
    if (!e || e.department !== DEPARTMENT || HIDDEN.includes(e.status)) return Response.json({ error: 'Election not found' }, { status: 404 });
    const status = effectiveStatus(e);

    if (body.action === 'get') {
      const mine = await sr.VoterParticipation.filter({ election_id: e.id, student_id: student.id }, { limit: 10 });
      const voted = [...new Set(mine.items.flatMap(m => m.positions_voted || []))];
      const results = canSeeResults(e, status) ? await computeResults(base44, e, false) : null;
      return Response.json({ election: publicElection(e, status), voted_positions: voted, results });
    }

    if (body.action === 'vote') {
      if (status !== 'open') {
        const msg = status === 'scheduled' ? 'Voting has not opened yet.' : 'Voting for this election is closed.';
        return Response.json({ error: msg }, { status: 409 });
      }
      if (Date.parse(student.created_date) >= Date.parse(e.closes_at)) return Response.json({ error: 'You are not on the voter register for this election.' }, { status: 403 });

      const positions = new Map(allPositions(e).map(p => [p.id, p]));
      const selections = Array.isArray(body.selections) ? body.selections : [];
      const seen = new Set();
      for (const s of selections) {
        const p = positions.get(s?.position_id);
        if (!p || seen.has(p.id) || !(p.candidates || []).some(c => c.id === s.candidate_id)) {
          return Response.json({ error: 'Your ballot contains an invalid selection. Please reload and try again.' }, { status: 400 });
        }
        seen.add(p.id);
      }
      if (selections.length === 0) return Response.json({ error: 'Select at least one candidate.' }, { status: 400 });

      const rec = await participationRecord(sr, e.id, student.id);
      const accepted = [];
      const rejected = [];
      for (const s of selections) {
        // Atomic claim: only succeeds if this position is not yet recorded for this voter
        const claim = await sr.VoterParticipation.updateMany(
          { id: rec.id, positions_voted: { $nin: [s.position_id] } },
          { $addToSet: { positions_voted: s.position_id } },
        );
        if (claim.updated !== 1) { rejected.push(s.position_id); continue; }
        await sr.VoteTally.updateMany(
          { election_id: e.id, position_id: s.position_id, candidate_id: s.candidate_id },
          { $inc: { votes: 1 } },
        );
        accepted.push(s.position_id);
      }
      return Response.json({ accepted, already_voted: rejected });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}