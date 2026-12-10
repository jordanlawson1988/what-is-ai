import { q } from './db.js';
import { REACTIONS, LIST_MAX } from './vocab.js';

const VISIBLE = `n.hidden_at is null and (n.parent_id is null or not exists
  (select 1 from notes p where p.id = n.parent_id and p.hidden_at is not null))`;

const COLS = `n.id::text as id, n.parent_id::text as parent_id, n.section_id, n.kind, n.author_name, n.body,
  n.created_at, (n.hidden_at is not null) as hidden, (n.visitor_id = $2) as mine,
  coalesce((select sum(v.value) from votes v where v.note_id = n.id), 0)::int as score,
  coalesce((select v.value from votes v where v.note_id = n.id and v.visitor_id = $2), 0)::int as my_vote`;

export function validId(id) {
  const s = typeof id === 'number' ? String(id) : id;
  return typeof s === 'string' && /^\d{1,18}$/.test(s) ? s : null;
}

function shape(row, reactions) {
  return {
    id: row.id,
    section: row.section_id,
    kind: row.kind,
    author: row.author_name,
    body: row.body,
    createdAt: new Date(row.created_at).toISOString(),
    score: row.score,
    myVote: row.my_vote,
    reactions: reactions.get(row.id) || [],
    mine: row.mine,
    hidden: row.hidden,
  };
}

export async function reactionsFor(noteIds, visitorId) {
  const map = new Map();
  if (!noteIds.length) return map;
  const rows = await q(
    `select note_id::text as note_id, emoji, count(*)::int as c, bool_or(visitor_id = $2) as mine
       from reactions where note_id = any($1::bigint[]) group by note_id, emoji`,
    [noteIds, visitorId],
  );
  for (const r of rows) {
    if (!map.has(r.note_id)) map.set(r.note_id, []);
    map.get(r.note_id).push({ emoji: r.emoji, count: r.c, mine: r.mine });
  }
  for (const list of map.values()) list.sort((a, b) => REACTIONS.indexOf(a.emoji) - REACTIONS.indexOf(b.emoji));
  return map;
}

// Newest LIST_MAX.notes top-level notes, and the oldest LIST_MAX.repliesPerNote replies of each.
export async function listSection(section, visitorId, mod) {
  const vis = mod ? '' : `and ${VISIBLE}`;
  const topRows = await q(
    `select ${COLS} from notes n where n.section_id = $1 and n.parent_id is null ${vis}
      order by n.created_at desc, n.id desc limit $3::int`,
    [section, visitorId, LIST_MAX.notes + 1],
  );
  let truncated = topRows.length > LIST_MAX.notes;
  const tops = topRows.slice(0, LIST_MAX.notes);
  const replyRows = tops.length
    ? await q(
      `select * from (
         select ${COLS},
                row_number() over (partition by n.parent_id order by n.created_at asc, n.id asc) as rn
           from notes n where n.section_id = $1 and n.parent_id = any($3::bigint[]) ${vis}
       ) r where r.rn <= $4::int order by r.created_at asc, r.id asc`,
      [section, visitorId, tops.map((r) => r.id), LIST_MAX.repliesPerNote + 1],
    )
    : [];
  const reactions = await reactionsFor([...tops, ...replyRows.filter((r) => r.rn <= LIST_MAX.repliesPerNote)].map((r) => r.id), visitorId);
  const byId = new Map();
  const notes = tops.map((r) => { const n = { ...shape(r, reactions), replies: [] }; byId.set(r.id, n); return n; });
  for (const r of replyRows) {
    if (r.rn > LIST_MAX.repliesPerNote) { truncated = true; continue; }
    byId.get(r.parent_id)?.replies.push(shape(r, reactions));
  }
  return { notes, truncated };
}

export async function getNote(id, visitorId) {
  const rows = await q(`select ${COLS} from notes n where n.id = $1::bigint`, [id, visitorId]);
  if (!rows.length) return null;
  const reactions = await reactionsFor([id], visitorId);
  const note = shape(rows[0], reactions);
  if (!rows[0].parent_id) note.replies = [];
  return note;
}

export async function counts() {
  const rows = await q(
    `select n.section_id, count(*)::int as c from notes n where ${VISIBLE} group by n.section_id`,
  );
  return Object.fromEntries(rows.map((r) => [r.section_id, r.c]));
}

// A note a reader may act on: not hidden, and not under a hidden parent.
export async function findVisible(id) {
  const rows = await q(
    `select n.id::text as id, n.parent_id::text as parent_id, n.section_id, n.kind, n.visitor_id
       from notes n where n.id = $1::bigint and ${VISIBLE}`,
    [id],
  );
  return rows[0] || null;
}

export async function insertNote({ section, parentId, kind, author, visitorId, body }) {
  const rows = await q(
    `insert into notes (section_id, parent_id, kind, author_name, visitor_id, body)
     values ($1, $2::bigint, $3, $4, $5, $6) returning id::text as id`,
    [section, parentId, kind, author, visitorId, body],
  );
  return rows[0].id;
}
