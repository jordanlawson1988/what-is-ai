import { q } from './_lib/db.js';
import { json, fail, readJson, handle, route } from './_lib/http.js';
import { limit } from './_lib/rate.js';
import { findVisible, validId } from './_lib/notes.js';
import { publish } from './_lib/realtime.js';

export const POST = handle(async (request, { v }) => {
  const b = await readJson(request);
  if (![1, -1, 0].includes(b.value)) return fail(400, 'bad_value', 'Value must be 1, -1 or 0.');
  const id = validId(b.noteId);
  const note = id && (await findVisible(id));
  if (!note) return fail(404, 'not_found', 'Note not found.');
  if (note.visitor_id === v.id) return fail(403, 'own_note', 'You cannot vote on your own note.');
  const wait = await limit('act', v);
  if (wait) return fail(429, 'rate_limited', 'You are posting quickly. Try again in a few minutes.', { 'Retry-After': String(wait) });
  if (b.value === 1 || b.value === -1) {
    const [mine] = await q('select value from votes where note_id = $1::bigint and visitor_id = $2', [id, v.id]);
    if (!mine || mine.value !== b.value) {
      const waitNote = await limit('voteNote', v, id);
      if (waitNote) return fail(429, 'rate_limited', 'You are posting quickly. Try again in a few minutes.', { 'Retry-After': String(waitNote) });
    }
  }
  if (b.value === 0) await q('delete from votes where note_id = $1::bigint and visitor_id = $2', [id, v.id]);
  else {
    await q(
      `insert into votes (note_id, visitor_id, value) values ($1::bigint, $2, $3)
       on conflict (note_id, visitor_id) do update set value = excluded.value`,
      [id, v.id, b.value],
    );
  }
  const [row] = await q('select coalesce(sum(value), 0)::int as score from votes where note_id = $1::bigint', [id]);
  await publish('vote', note.section_id, id);
  return json({ noteId: id, score: row.score, myVote: b.value });
});

export default route({ POST });
