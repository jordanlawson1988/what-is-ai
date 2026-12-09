import { q } from './_lib/db.js';
import { json, fail, readJson, handle, route } from './_lib/http.js';
import { limit } from './_lib/rate.js';
import { REPORTS_TO_HIDE } from './_lib/vocab.js';
import { findVisible, validId } from './_lib/notes.js';
import { publish } from './_lib/realtime.js';

export const POST = handle(async (request, { v }) => {
  const b = await readJson(request);
  const id = validId(b.noteId);
  const note = id && (await findVisible(id));
  if (!note) return fail(404, 'not_found', 'Note not found.');
  const wait = await limit('report', v);
  if (wait) return fail(429, 'rate_limited', 'You are posting quickly. Try again in a few minutes.', { 'Retry-After': String(wait) });
  await q('insert into reports (note_id, visitor_id, ip_hash) values ($1::bigint, $2, $3) on conflict do nothing', [id, v.id, v.ipHash]);
  const [row] = await q("select count(distinct ip_hash)::int as n from reports where note_id = $1::bigint and ip_hash <> ''", [id]);
  if (row.n >= REPORTS_TO_HIDE) {
    const hid = await q(
      `update notes set hidden_at = now(), hidden_reason = 'reports'
        where id = $1::bigint and hidden_at is null returning 1 as x`,
      [id],
    );
    if (hid.length) await publish('hidden', note.section_id, id);
  }
  return json({ ok: true });
});

export default route({ POST });
