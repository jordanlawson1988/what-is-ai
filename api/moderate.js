import { q } from './_lib/db.js';
import { json, fail, readJson, handle, route } from './_lib/http.js';
import { modState } from './_lib/identity.js';
import { validId } from './_lib/notes.js';
import { publish } from './_lib/realtime.js';

export const POST = handle(async (request, { v }) => {
  const state = await modState(request, v);
  if (state === 'locked') return fail(429, 'rate_limited', 'Too many attempts. Try again later.', { 'Retry-After': '3600' });
  if (state !== 'ok') return fail(401, 'not_moderator', 'Moderator token required.');
  const b = await readJson(request);
  if (!['hide', 'unhide', 'delete'].includes(b.action)) return fail(400, 'bad_action', 'Unknown action.');
  const id = validId(b.noteId);
  const rows = id ? await q('select section_id from notes where id = $1::bigint', [id]) : [];
  if (!rows.length) return fail(404, 'not_found', 'Note not found.');
  if (b.action === 'hide') {
    await q(`update notes set hidden_at = coalesce(hidden_at, now()), hidden_reason = coalesce(hidden_reason, 'moderator') where id = $1::bigint`, [id]);
  } else if (b.action === 'unhide') {
    await q('update notes set hidden_at = null, hidden_reason = null where id = $1::bigint', [id]);
  } else {
    await q('delete from notes where id = $1::bigint', [id]);
  }
  await publish('hidden', rows[0].section_id, id);
  return json({ ok: true });
});

export default route({ POST });
