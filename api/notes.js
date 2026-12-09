import { q } from './_lib/db.js';
import { json, fail, readJson, handle, route } from './_lib/http.js';
import { isMod } from './_lib/identity.js';
import { limit } from './_lib/rate.js';
import { cleanName, cleanBody, countLinks, length, hasLettersOrDigits } from './_lib/text.js';
import { KINDS, REACTIONS, LIMITS, SECTION_IDS, RESERVED_NAMES } from './_lib/vocab.js';
import { listSection, getNote, counts, findVisible, insertNote, validId } from './_lib/notes.js';
import { publish } from './_lib/realtime.js';

const countsGet = handle(async () => json(
  { counts: await counts() },
  200,
  { 'cache-control': 'public, s-maxage=60, stale-while-revalidate=600' },
), { identity: false });

const listGet = handle(async (request, { v }) => {
  const url = new URL(request.url);
  const section = url.searchParams.get('section');
  if (!SECTION_IDS.includes(section)) return fail(400, 'bad_section', 'Unknown section.');
  const mod = await isMod(request, v);
  const { notes, truncated } = await listSection(section, v.id, mod);
  return json({ section, notes, truncated, config: { kinds: KINDS, reactions: REACTIONS, limits: LIMITS }, you: { mod } });
});

export const GET = (request) => (new URL(request.url).searchParams.get('counts') ? countsGet(request) : listGet(request));

export const POST = handle(async (request, { v }) => {
  const b = await readJson(request);
  if (b.website) return fail(400, 'rejected', 'Rejected.');
  if (!SECTION_IDS.includes(b.section)) return fail(400, 'bad_section', 'Unknown section.');
  const author = cleanName(b.author);
  const nameLen = length(author);
  if (nameLen < LIMITS.nameMin || nameLen > LIMITS.nameMax || !hasLettersOrDigits(author)) return fail(400, 'bad_name', 'Add a display name of 2 to 32 characters.');
  if (RESERVED_NAMES.includes(author.toLowerCase()) && !(await isMod(request, v))) return fail(400, 'bad_name', 'Add a display name of 2 to 32 characters.');
  const isReply = b.parentId !== undefined && b.parentId !== null;
  const body = cleanBody(b.body);
  const bodyLen = length(body);
  if (bodyLen < 1 || bodyLen > (isReply ? LIMITS.reply : LIMITS.body)) return fail(400, 'bad_body', 'Write something first, and keep it under the limit.');
  if (countLinks(body) > LIMITS.links) return fail(400, 'too_many_links', 'A note can hold up to 2 links.');
  if (!isReply && !KINDS.includes(b.kind)) return fail(400, 'bad_kind', 'Unknown kind.');

  let parent = null;
  if (isReply) {
    const pid = validId(b.parentId);
    parent = pid && (await findVisible(pid));
    if (parent && parent.parent_id) parent = await findVisible(parent.parent_id);
    if (!parent || parent.section_id !== b.section) return fail(404, 'parent_not_found', 'That note is not available.');
  }

  const wait = await limit('post', v);
  if (wait) return fail(429, 'rate_limited', 'You are posting quickly. Try again in a few minutes.', { 'Retry-After': String(wait) });

  const id = await insertNote({
    section: b.section,
    parentId: parent ? parent.id : null,
    kind: parent ? parent.kind : b.kind,
    author,
    visitorId: v.id,
    body,
  });
  await publish('note', b.section, id);
  return json({ note: await getNote(id, v.id) }, 201);
});

export const DELETE = handle(async (request, { v }) => {
  const id = validId(new URL(request.url).searchParams.get('id'));
  const note = id && (await findVisible(id));
  if (!note) return fail(404, 'not_found', 'Note not found.');
  if (note.visitor_id !== v.id) return fail(403, 'not_yours', 'That is not your note.');
  await q(`update notes set hidden_at = now(), hidden_reason = 'author' where id = $1::bigint`, [id]);
  await publish('hidden', note.section_id, id);
  return json({ ok: true });
});

export default route({ GET, POST, DELETE });
