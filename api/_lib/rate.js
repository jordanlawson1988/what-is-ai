import { q } from './db.js';
import { RATE } from './vocab.js';

function actorsFor(who, extra) {
  const tail = extra === undefined || extra === null ? '' : `:${extra}`;
  return { visitor: `v:${who.id}${tail}`, ip: `i:${who.ipHash}${tail}` };
}

async function count(actor, action, seconds) {
  const rows = await q(
    `select count(*)::int as n,
            extract(epoch from (min(created_at) + make_interval(secs => $3::int) - now()))::float as wait
       from rate_events
      where actor = $1 and action = $2 and created_at > now() - make_interval(secs => $3::int)`,
    [actor, action, seconds],
  );
  return rows[0];
}

const waitFor = (row, rule) => Math.max(1, Math.ceil(row.wait || rule.seconds));

// Records the event first, then counts the window including it, so simultaneous
// requests cannot all slip under the limit. Returns seconds to wait, or null.
// `extra` narrows the actor (for example to one note).
export async function limit(action, who, extra) {
  const rules = RATE[action];
  const actors = actorsFor(who, extra);
  for (const per of new Set(rules.map((r) => r.per))) {
    await q('insert into rate_events (actor, action) values ($1, $2)', [actors[per], action]);
  }
  let wait = null;
  for (const r of rules) {
    const row = await count(actors[r.per], action, r.seconds);
    if (row.n > r.max) wait = Math.max(wait || 0, waitFor(row, r));
  }
  if (Math.random() < 0.02) {
    try { await q(`delete from rate_events where created_at < now() - interval '2 days'`); } catch { /* best effort */ }
  }
  return wait;
}

// Read-only: seconds to wait when the window is already full, otherwise null. Records nothing.
export async function full(action, who, extra) {
  const actors = actorsFor(who, extra);
  let wait = null;
  for (const r of RATE[action]) {
    const row = await count(actors[r.per], action, r.seconds);
    if (row.n >= r.max) wait = Math.max(wait || 0, waitFor(row, r));
  }
  return wait;
}
