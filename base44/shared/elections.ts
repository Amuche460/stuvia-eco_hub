// Shared election rules used by the auth, voter and admin functions.

export const ADMIN_POSTS = ['Senate President', 'President', 'Vice President Male', 'Vice President Female'];
// Each departmental association runs its own elections. Records without an association are NESA (legacy).
export const departmentOf = (record) => String(record?.association || 'nesa').toUpperCase();
const associationQuery = (code) => {
  const id = code.toLowerCase();
  return id === 'nesa' ? { $in: [null, '', 'nesa'] } : id;
};

const notFoundToNull = (e) => (e?.status === 404 ? null : Promise.reject(e));

export function effectiveStatus(e, now = Date.now()) {
  if (e.status !== 'scheduled') return e.status;
  if (now < Date.parse(e.opens_at)) return 'scheduled';
  if (now < Date.parse(e.closes_at)) return 'open';
  return 'closed';
}

export function allPositions(e) {
  return (e.categories || []).flatMap(c => (c.positions || []).map(p => ({ ...p, category: c.name })));
}

// Students lose portal access from November of their graduation year (same rule as sign-in)
export function minGradYear(at) {
  const d = new Date(at);
  return d.getUTCMonth() >= 10 ? d.getUTCFullYear() + 1 : d.getUTCFullYear();
}

export function studentEligible(st, at = Date.now()) {
  return !!st && (!st.graduation_year || Number(st.graduation_year) >= minGradYear(at));
}

export function isElectionAdmin(ex) {
  return !!ex && ex.is_active === true && ex.is_approved === true && ADMIN_POSTS.includes(ex.post) && Date.parse(ex.term_end_date) > Date.now();
}

export async function getSession(base44, token, type) {
  if (!token || typeof token !== 'string' || token.length < 40) return null;
  const rows = await base44.asServiceRole.entities.VoterSession.filter({ token, subject_type: type });
  const s = rows[0];
  if (!s || Date.parse(s.expires_at) < Date.now()) return null;
  return s;
}

export async function getStudent(base44, id) {
  return base44.asServiceRole.entities.Student.get(id).catch(notFoundToNull);
}

export async function getExecutive(base44, id) {
  return base44.asServiceRole.entities.Executive.get(id).catch(notFoundToNull);
}

export async function getElection(base44, id) {
  if (!id || typeof id !== 'string') return null;
  return base44.asServiceRole.entities.Election.get(id).catch(notFoundToNull);
}

async function allPages(entity, query) {
  const out = [];
  let cursor = null;
  do {
    const page = await entity.filter(query, { limit: 1000, ...(cursor ? { cursor } : {}) });
    out.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return out;
}

export async function eligibleCount(base44, e) {
  const at = Math.min(Date.now(), Date.parse(e.closes_at));
  return base44.asServiceRole.entities.Student.count({
    association: associationQuery(e.department || 'NESA'),
    created_date: { $lt: e.closes_at },
    graduation_year: { $gte: String(minGradYear(at)) },
  });
}

// Aggregate results only. Ties at the top are flagged and no winner is declared.
export async function computeResults(base44, e, withStats) {
  const sr = base44.asServiceRole.entities;
  const tallies = await allPages(sr.VoteTally, { election_id: e.id });
  const count = {};
  tallies.forEach(t => { count[`${t.position_id}:${t.candidate_id}`] = t.votes || 0; });

  const positions = allPositions(e).map(p => {
    const cands = (p.candidates || []).map(c => ({ ...c, votes: count[`${p.id}:${c.id}`] || 0 }));
    const total = cands.reduce((s, c) => s + c.votes, 0);
    cands.sort((a, b) => b.votes - a.votes);
    cands.forEach((c, i) => {
      c.rank = i > 0 && c.votes === cands[i - 1].votes ? cands[i - 1].rank : i + 1;
      c.percentage = total ? Math.round((c.votes / total) * 1000) / 10 : 0;
    });
    const top = cands[0]?.votes || 0;
    const leaders = top > 0 ? cands.filter(c => c.votes === top) : [];
    return {
      id: p.id, title: p.title, category: p.category, total_votes: total, candidates: cands,
      tie: leaders.length > 1, winner_id: leaders.length === 1 ? leaders[0].id : null,
    };
  });

  if (!withStats) return { positions };

  const [records, eligible] = await Promise.all([allPages(sr.VoterParticipation, { election_id: e.id }), eligibleCount(base44, e)]);
  // One entry per student who cast at least one vote (a device race can leave an empty duplicate record)
  const byStudent = {};
  records.forEach(r => { (byStudent[r.student_id] ||= new Set()); (r.positions_voted || []).forEach(p => byStudent[r.student_id].add(p)); });
  const parts = Object.values(byStudent).filter(s => s.size > 0).map(s => ({ positions_voted: [...s] }));
  const participants = parts.length;
  const validVotes = positions.reduce((s, p) => s + p.total_votes, 0);
  return {
    positions,
    stats: {
      eligible_voters: eligible,
      participants,
      valid_votes: validVotes,
      turnout: eligible ? Math.round((participants / eligible) * 1000) / 10 : 0,
      incomplete_ballots: parts.filter(p => (p.positions_voted || []).length < positions.length).length,
      not_voted: Math.max(eligible - participants, 0),
    },
  };
}

export async function logAudit(base44, electionId, ex, action, details = '') {
  await base44.asServiceRole.entities.ElectionAudit.create({
    election_id: electionId, action, actor_name: ex.full_name, actor_post: ex.post, details,
  });
}