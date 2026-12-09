import { q } from './_lib/db.js';
import { json, fail, readJson, handle, route } from './_lib/http.js';
import { limit } from './_lib/rate.js';
import { REACTIONS } from './_lib/vocab.js';
import { findVisible, reactionsFor, validId } from './_lib/notes.js';
import { publish } from './_lib/realtime.js';

export const POST = handle(async (request, { v }) => {
  const b = await readJson(request);
  if (!REACTIONS.includes(b.emoji)) return fail(400, 'bad_emoji', 'Unknown reaction.');
  const id = validId(b.noteId);
  const note = id && (await findVisible(id));
  if (!note) return fail(404, 'not_found', 'Note not found.');
  const wait = await limit('act', v);
  if (wait) return fail(429, 'rate_limited', 'You are posting quickly. Try again in a few minutes.', { 'Retry-After': String(wait) });
  const removed = await q(
    'delete from reactions where note_id = $1::bigint and visitor_id = $2 and emoji = $3 returning 1 as x',
    [id, v.id, b.emoji],
  );
  if (!removed.length) {
    await q(
      'insert into reactions (note_id, visitor_id, emoji) values ($1::bigint, $2, $3) on conflict do nothing',
      [id, v.id, b.emoji],
    );
  }
  await publish('reaction', note.section_id, id);
  const map = await reactionsFor([id], v.id);
  return json({ noteId: id, reactions: map.get(id) || [] });
});

export default route({ POST });
