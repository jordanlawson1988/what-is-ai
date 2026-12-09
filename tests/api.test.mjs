import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { freshDb } from './helpers/test-db.mjs';
import * as notes from '../api/notes.js';
import * as vote from '../api/vote.js';
import * as react from '../api/react.js';
import * as report from '../api/report.js';
import * as moderate from '../api/moderate.js';
import * as realtime from '../api/realtime.js';
import { REACTIONS, LIST_MAX, RATE } from '../api/_lib/vocab.js';
import { setDb, q } from '../api/_lib/db.js';
import { visitor } from '../api/_lib/identity.js';

process.env.SESSION_SECRET = 'test-secret-that-is-at-least-32-characters-long';
process.env.MOD_TOKEN = 'mod-secret';
delete process.env.ABLY_API_KEY;
delete process.env.VERCEL_ENV;
delete process.env.DATABASE_URL;

const BASE = 'http://localhost';
let n = 0;
const ipFor = () => `10.0.0.${++n}`;

// A reader: keeps its cookie between calls.
function reader(ip = ipFor()) {
  let cookie = '';
  async function call(mod, method, path, { body, headers = {}, raw } = {}) {
    const h = { host: 'localhost', origin: BASE, 'x-forwarded-for': ip, ...headers };
    if (cookie) h.cookie = cookie;
    if (body !== undefined || raw !== undefined) h['content-type'] = h['content-type'] ?? 'application/json';
    const res = await mod[method](new Request(BASE + path, {
      method, headers: h, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)),
    }));
    const sc = res.headers.get('set-cookie');
    if (sc) cookie = sc.split(';')[0];
    const text = await res.text();
    return { res, status: res.status, data: text ? JSON.parse(text) : null, setCookie: sc };
  }
  return {
    get cookie() { return cookie; },
    set cookie(c) { cookie = c; },
    list: (section = 'neuron', headers) => call(notes, 'GET', `/api/notes?section=${section}`, { headers }),
    counts: () => call(notes, 'GET', '/api/notes?counts=1'),
    post: (body, o = {}) => call(notes, 'POST', '/api/notes', { body: { section: 'neuron', kind: 'note', author: 'Ada', body: 'hello', ...body }, ...o }),
    del: (id) => call(notes, 'DELETE', `/api/notes?id=${id}`),
    vote: (noteId, value) => call(vote, 'POST', '/api/vote', { body: { noteId, value } }),
    react: (noteId, emoji) => call(react, 'POST', '/api/react', { body: { noteId, emoji } }),
    report: (noteId) => call(report, 'POST', '/api/report', { body: { noteId } }),
    moderate: (noteId, action, token = 'mod-secret') => call(moderate, 'POST', '/api/moderate', { body: { noteId, action }, headers: token ? { 'x-mod-token': token } : {} }),
    realtime: () => call(realtime, 'GET', '/api/realtime'),
  };
}

beforeEach(async () => { await freshDb(); delete process.env.ABLY_API_KEY; });

test('unknown section is 400 bad_section', async () => {
  const r = await reader().list('nope');
  assert.equal(r.status, 400);
  assert.equal(r.data.error.code, 'bad_section');
});

test('cookie is set once, then not again', async () => {
  const r = reader();
  const a = await r.list();
  assert.match(a.setCookie, /^wia_v=[0-9a-f-]+\.[\w-]+; HttpOnly; SameSite=Lax; Path=\/; Max-Age=31536000$/);
  const b = await r.list();
  assert.equal(b.setCookie, null);
  assert.equal(a.res.headers.get('cache-control'), 'no-store');
});

test('a tampered cookie is ignored and replaced', async () => {
  const r = reader();
  await r.list();
  const c = r.cookie;
  r.cookie = c.slice(0, -1) + (c.endsWith('A') ? 'B' : 'A');
  const again = await r.list();
  assert.ok(again.setCookie);
  assert.notEqual(again.setCookie.split(';')[0], c);
});

test('Secure is added off localhost', async () => {
  const res = await notes.GET(new Request('https://example.com/api/notes?section=neuron'));
  assert.match(res.headers.get('set-cookie'), /; Secure$/);
});

test('post then get: mine for the author only', async () => {
  const a = reader(), b = reader();
  const p = await a.post({ body: 'first' });
  assert.equal(p.status, 201);
  assert.equal(p.data.note.mine, true);
  assert.equal(typeof p.data.note.id, 'string');
  assert.deepEqual(p.data.note.replies, []);
  const la = await a.list();
  const lb = await b.list();
  assert.equal(la.data.notes[0].mine, true);
  assert.equal(lb.data.notes[0].mine, false);
  assert.equal(lb.data.notes[0].body, 'first');
  assert.deepEqual(la.data.config.kinds, ['note', 'suggestion']);
  assert.equal(la.data.you.mod, false);
});

test('write guards: origin, content type, size', async () => {
  const r = reader();
  const bad = await r.post({}, { headers: { origin: 'https://evil.example' } });
  assert.equal(bad.status, 403); assert.equal(bad.data.error.code, 'bad_origin');
  const none = await notes.POST(new Request(BASE + '/api/notes', { method: 'POST', headers: { host: 'localhost', 'content-type': 'application/json' }, body: '{}' }));
  assert.equal(none.status, 403);
  const t = await r.post({}, { headers: { 'content-type': 'text/plain' } });
  assert.equal(t.status, 415); assert.equal(t.data.error.code, 'bad_content_type');
  const big = await r.post({ body: 'x'.repeat(9000) });
  assert.equal(big.status, 413); assert.equal(big.data.error.code, 'too_large');
});

test('validation: trap, name, body, links', async () => {
  const r = reader();
  assert.equal((await r.post({ website: 'x' })).data.error.code, 'rejected');
  const nm = await r.post({ author: 'A' });
  assert.equal(nm.status, 400); assert.equal(nm.data.error.code, 'bad_name');
  assert.equal((await r.post({ body: 'a'.repeat(1501) })).data.error.code, 'bad_body');
  assert.equal((await r.post({ body: 'a'.repeat(1500) })).status, 201);
  assert.equal((await r.post({ kind: 'rant' })).data.error.code, 'bad_kind');
  const top = (await r.list()).data.notes[0];
  assert.equal((await r.post({ parentId: top.id, body: 'a'.repeat(1001) })).data.error.code, 'bad_body');
  assert.equal((await r.post({ parentId: top.id, body: 'a'.repeat(1000) })).status, 201);
  const links = await reader().post({ body: 'http://a.test https://b.test http://c.test' });
  assert.equal(links.data.error.code, 'too_many_links');
});

test('lengths count code points, not UTF-16 units', async () => {
  const r = reader();
  const ok = await r.post({ author: '𝐀𝐁', body: '😀'.repeat(1000) });
  assert.equal(ok.status, 201);
});

test('text is cleaned before storing', async () => {
  const r = reader();
  const a = await r.post({ body: 'a\u0000b‮c' });
  assert.equal(a.data.note.body, 'abc');
  const b = await r.post({ body: 'x\n\n\n\n\ny' });
  assert.equal(b.data.note.body, 'x\n\ny');
  const c = await r.post({ author: '  Ada \t  Lovelace ' });
  assert.equal(c.data.note.author, 'Ada Lovelace');
});

test('replies: to a reply attaches to the root; hidden or foreign parent is 404', async () => {
  const a = reader(), b = reader();
  const root = (await a.post({ kind: 'suggestion' })).data.note;
  const r1 = (await b.post({ parentId: root.id, kind: 'note', body: 'r1' })).data.note;
  assert.equal(r1.kind, 'suggestion');
  assert.equal(r1.replies, undefined);
  await b.post({ parentId: r1.id, body: 'r2' });
  const list = (await a.list()).data.notes;
  assert.equal(list.length, 1);
  assert.deepEqual(list[0].replies.map((x) => x.body), ['r1', 'r2']);
  const other = await a.post({ section: 'history', parentId: root.id });
  assert.equal(other.status, 404); assert.equal(other.data.error.code, 'parent_not_found');
  await a.del(root.id);
  assert.equal((await b.post({ parentId: root.id })).status, 404);
  assert.equal((await b.post({ parentId: r1.id })).status, 404);
  assert.equal((await b.post({ parentId: 'abc' })).status, 404);
});

test('sixth post in ten minutes is 429 with Retry-After', async () => {
  const r = reader();
  for (let i = 0; i < 5; i++) assert.equal((await r.post({})).status, 201);
  const x = await r.post({});
  assert.equal(x.status, 429);
  assert.equal(x.data.error.code, 'rate_limited');
  assert.ok(Number(x.res.headers.get('retry-after')) > 0);
});

test('per-IP post limit applies across visitors', async () => {
  const ip = ipFor();
  let last;
  for (let i = 0; i < 31; i++) last = await reader(ip).post({});
  assert.equal(last.status, 429);
});

test('delete: author hides, others get 403', async () => {
  const a = reader(), b = reader();
  const id = (await a.post({})).data.note.id;
  const no = await b.del(id);
  assert.equal(no.status, 403); assert.equal(no.data.error.code, 'not_yours');
  assert.equal((await a.del(id)).status, 200);
  assert.equal((await b.list()).data.notes.length, 0);
  assert.equal((await a.del(id)).status, 404);
});

test('counts include visible notes and replies, not hidden', async () => {
  const a = reader(), b = reader();
  const n1 = (await a.post({})).data.note;
  await b.post({ parentId: n1.id, body: 'reply' });
  const n2 = (await a.post({ section: 'history' })).data.note;
  await a.post({ section: 'tokens' });
  await a.del((await a.list('tokens')).data.notes[0].id);
  assert.deepEqual((await b.counts()).data.counts, { neuron: 2, history: 1 });
  await a.del(n2.id);
  assert.deepEqual((await b.counts()).data.counts, { neuron: 2 });
});

test('voting', async () => {
  const a = reader(), b = reader(), c = reader();
  const id = (await a.post({})).data.note.id;
  assert.deepEqual((await b.vote(id, 1)).data, { noteId: id, score: 1, myVote: 1 });
  assert.equal((await b.vote(id, 1)).data.score, 1);
  assert.equal((await b.vote(id, -1)).data.score, -1);
  assert.equal((await b.vote(id, 0)).data.score, 0);
  assert.equal((await b.vote(id, 2)).status, 400);
  const own = await a.vote(id, 1);
  assert.equal(own.status, 403); assert.equal(own.data.error.code, 'own_note');
  await b.vote(id, 1);
  assert.equal((await c.vote(id, 1)).data.score, 2);
  const listed = (await b.list()).data.notes[0];
  assert.equal(listed.score, 2); assert.equal(listed.myVote, 1);
  assert.equal((await b.vote('99999', 1)).status, 404);
});

test('two fast votes from one reader leave one row', async () => {
  const a = reader(), b = reader();
  const id = (await a.post({})).data.note.id;
  await b.list();
  const [x, y] = await Promise.all([b.vote(id, 1), b.vote(id, 1)]);
  assert.equal(x.status, 200); assert.equal(y.status, 200);
  assert.equal((await a.list()).data.notes[0].score, 1);
});

test('reactions toggle and keep REACTIONS order', async () => {
  const a = reader(), b = reader();
  const id = (await a.post({})).data.note.id;
  await a.react(id, '💡');
  assert.deepEqual((await a.react(id, '💡')).data.reactions, []);
  assert.equal((await a.react(id, '🔥')).data.error.code, 'bad_emoji');
  await a.react(id, '🎉'); await b.react(id, '🎉'); await a.react(id, '👍');
  const got = (await b.react(id, '🙏')).data.reactions;
  assert.deepEqual(got.map((x) => x.emoji), ['👍', '🙏', '🎉']);
  assert.deepEqual(got.map((x) => x.count), [1, 1, 2]);
  assert.deepEqual(got.map((x) => x.mine), [false, true, true]);
  assert.ok(REACTIONS.indexOf('👍') < REACTIONS.indexOf('🎉'));
  const listed = (await a.list()).data.notes[0].reactions;
  assert.deepEqual(listed.map((x) => x.mine), [true, false, true]);
});

test('three reports from three readers hide; three from one do not', async () => {
  const a = reader();
  const id = (await a.post({})).data.note.id;
  const one = reader();
  for (let i = 0; i < 3; i++) assert.equal((await one.report(id)).data.ok, true);
  assert.equal((await a.list()).data.notes.length, 1);
  await reader().report(id);
  assert.equal((await a.list()).data.notes.length, 1);
  await reader().report(id);
  assert.equal((await a.list()).data.notes.length, 0);
  assert.equal((await reader().report(id)).status, 404);
});

test('moderation', async () => {
  const a = reader(), m = reader();
  const root = (await a.post({})).data.note;
  await reader().post({ parentId: root.id, body: 'reply' });
  assert.equal((await m.moderate(root.id, 'hide', null)).status, 401);
  assert.equal((await m.moderate(root.id, 'hide', 'wrong')).status, 401);
  assert.equal((await m.moderate(root.id, 'zap')).data.error.code, 'bad_action');
  assert.equal((await m.moderate('9999', 'hide')).status, 404);
  assert.equal((await m.moderate(root.id, 'hide')).status, 200);
  assert.equal((await a.list()).data.notes.length, 0);
  const asMod = await m.list('neuron', { 'x-mod-token': 'mod-secret' });
  assert.equal(asMod.data.you.mod, true);
  assert.equal(asMod.data.notes[0].hidden, true);
  assert.equal(asMod.data.notes[0].replies.length, 1);
  await m.moderate(root.id, 'unhide');
  assert.equal((await a.list()).data.notes[0].replies.length, 1);
  await m.moderate(root.id, 'delete');
  assert.equal((await a.list()).data.notes.length, 0);
  assert.equal((await m.counts()).data.counts.neuron, undefined);
});

test('no MOD_TOKEN means nobody is a moderator', async () => {
  const saved = process.env.MOD_TOKEN;
  delete process.env.MOD_TOKEN;
  try {
    const r = reader();
    const id = (await r.post({})).data.note.id;
    assert.equal((await r.moderate(id, 'hide', 'anything')).status, 401);
    assert.equal((await r.moderate(id, 'hide', '')).status, 401);
  } finally { process.env.MOD_TOKEN = saved; }
});

test('realtime disabled without a key; POST still works', async () => {
  const r = reader();
  assert.deepEqual((await r.realtime()).data, { enabled: false });
  assert.equal((await r.post({})).status, 201);
});

test('with a key, writes publish to the channel; failures do not fail the write', async () => {
  process.env.ABLY_API_KEY = 'app.key:secret';
  const realFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => { calls.push({ url: String(url), init }); return new Response('{}', { status: 201 }); };
  try {
    const r = reader();
    const p = await r.post({ section: 'tokens' });
    assert.equal(p.status, 201);
    assert.equal(calls.length, 1);
    assert.equal(decodeURIComponent(calls[0].url), 'https://main.realtime.ably.net/channels/what-is-ai:development:notes/messages');
    assert.equal(calls[0].init.headers.authorization, 'Basic ' + Buffer.from('app.key:secret').toString('base64'));
    assert.deepEqual(JSON.parse(calls[0].init.body).data, { type: 'note', section: 'tokens', noteId: p.data.note.id });
    globalThis.fetch = async () => { throw new Error('boom'); };
    assert.equal((await r.post({})).status, 201);
  } finally { globalThis.fetch = realFetch; }
});

test('realtime token request is subscribe-only on the notes channel, one hour', async () => {
  process.env.ABLY_API_KEY = 'app.key:secret';
  const realFetch = globalThis.fetch;
  let seen;
  globalThis.fetch = async (url, init) => {
    seen = { url: String(url), body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ token: 'tok/en', expires: 1800000000000 }), { status: 201 });
  };
  try {
    const { data } = await reader().realtime();
    assert.equal(seen.url, 'https://main.realtime.ably.net/keys/app.key/requestToken');
    assert.equal(seen.body.keyName, 'app.key');
    assert.equal(seen.body.ttl, 3600000);
    assert.deepEqual(JSON.parse(seen.body.capability), { 'what-is-ai:development:notes': ['subscribe'] });
    assert.equal(data.enabled, true);
    assert.equal(data.url, 'https://main.realtime.ably.net/event-stream?channels=what-is-ai%3Adevelopment%3Anotes&v=1.2&accessToken=tok%2Fen');
    assert.equal(data.expiresAt, new Date(1800000000000).toISOString());
    globalThis.fetch = async () => new Response('no', { status: 401 });
    assert.deepEqual((await reader().realtime()).data, { enabled: false });
  } finally { globalThis.fetch = realFetch; }
});

test('missing configuration answers 503', async () => {
  const secret = process.env.SESSION_SECRET;
  delete process.env.SESSION_SECRET;
  try {
    const r = await reader().list();
    assert.equal(r.status, 503); assert.equal(r.data.error.code, 'not_configured');
  } finally { process.env.SESSION_SECRET = secret; }
  setDb(null);
  const r = await reader().list();
  assert.equal(r.status, 503); assert.equal(r.data.error.code, 'no_database');
});

test('default export answers 405 for other methods', async () => {
  const mod = await import('../api/notes.js');
  const res = await mod.default.fetch(new Request(BASE + '/api/notes', { method: 'PUT' }));
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('allow'), 'GET, POST, DELETE');
  const ok = await mod.default.fetch(new Request(BASE + '/api/notes?counts=1'));
  assert.equal(ok.status, 200);
});

test('dev server serves the page and the API, and refuses path traversal', async () => {
  const { startServer } = await import('../scripts/dev-server.mjs');
  const srv = await startServer({ port: 0 });
  try {
    const page = await fetch(srv.url + '/');
    assert.equal(page.status, 200);
    assert.match(await page.text(), /<html/i);
    const api = await fetch(srv.url + '/api/notes?section=neuron');
    assert.equal(api.status, 200);
    assert.deepEqual((await api.json()).notes, []);
    assert.ok(api.headers.getSetCookie().some((c) => c.startsWith('wia_v=')));
    assert.equal((await fetch(srv.url + '/favicon.ico')).status, 200);
    assert.equal((await fetch(srv.url + '/package.json')).status, 404);
    assert.equal((await fetch(srv.url + '/..%2fpackage.json')).status, 404);
    assert.equal((await fetch(srv.url + '/api/nope')).status, 404);
    assert.equal((await fetch(srv.url + '/api/_lib/db')).status, 404);
    const posted = await fetch(srv.url + '/api/notes', {
      method: 'POST', headers: { 'content-type': 'application/json', origin: srv.url },
      body: JSON.stringify({ section: 'neuron', kind: 'note', author: 'Ada', body: 'hi' }),
    });
    assert.equal(posted.status, 201);
  } finally { await srv.close(); }
});


// ---- security fixes ----

const ipOf = (headers) => visitor(new Request(BASE + '/api/notes', { headers: { host: 'localhost', ...headers } })).ipHash;

test('IP hash: x-real-ip wins, IPv6 is reduced to its /64, IPv4 is kept whole', () => {
  assert.equal(ipOf({ 'x-real-ip': '1.2.3.4', 'x-forwarded-for': '9.9.9.9' }), ipOf({ 'x-forwarded-for': '1.2.3.4' }));
  assert.equal(ipOf({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' }), ipOf({ 'x-forwarded-for': '1.2.3.4' }));
  assert.notEqual(ipOf({ 'x-forwarded-for': '1.2.3.4' }), ipOf({ 'x-forwarded-for': '1.2.3.5' }));
  const a = ipOf({ 'x-real-ip': '2001:db8:1:2:aaaa:bbbb:cccc:dddd' });
  assert.equal(a, ipOf({ 'x-real-ip': '2001:db8:1:2::1' }));
  assert.equal(a, ipOf({ 'x-real-ip': '2001:0DB8:0001:0002:0:0:0:9' }));
  assert.notEqual(a, ipOf({ 'x-real-ip': '2001:db8:1:3::1' }));
  assert.equal(ipOf({ 'x-real-ip': '2001:db8::5' }), ipOf({ 'x-real-ip': '2001:db8:0:0:1:1:1:1' }));
});

test('thirty simultaneous posts with one cookie make at most five notes', async () => {
  const r = reader();
  await r.list();
  const all = await Promise.all(Array.from({ length: 30 }, () => r.post({})));
  const made = all.filter((x) => x.status === 201).length;
  assert.ok(made <= 5, `made ${made}`);
  assert.ok(all.every((x) => x.status === 201 || x.status === 429));
  assert.equal((await r.list()).data.notes.length, made);
});

test('RATE matches the agreed limits', () => {
  assert.deepEqual(RATE.voteNote, [{ per: 'ip', max: 5, seconds: 86400 }]);
  assert.deepEqual(RATE.stream, [{ per: 'ip', max: 30, seconds: 600 }]);
  assert.deepEqual(RATE.modFail, [{ per: 'ip', max: 10, seconds: 3600 }]);
  assert.equal(RATE.post.length, 4);
  assert.deepEqual(LIST_MAX, { notes: 200, repliesPerNote: 50 });
});

test('votes: five from one address on one note, the sixth is 429; clearing is never refused', async () => {
  const ip = ipFor();
  const id = (await reader().post({})).data.note.id;
  const other = (await reader().post({})).data.note.id;
  const voters = Array.from({ length: 6 }, () => reader(ip));
  const got = [];
  for (const v of voters) got.push((await v.vote(id, 1)).status);
  assert.deepEqual(got, [200, 200, 200, 200, 200, 429]);
  assert.equal((await voters[5].vote(id, 0)).status, 200);
  assert.equal((await voters[0].vote(id, 0)).status, 200);
  assert.equal((await voters[5].vote(other, 1)).status, 200);
  assert.equal((await voters[0].vote(id, 1)).status, 429);
});

test('votes: repeating the same value does not use the per-note allowance', async () => {
  const ip = ipFor();
  const id = (await reader().post({})).data.note.id;
  const v = reader(ip);
  for (let i = 0; i < 8; i++) assert.equal((await v.vote(id, 1)).status, 200);
});

test('reports: three from one address hide nothing, three addresses hide', async () => {
  const id = (await reader().post({})).data.note.id;
  const ip = ipFor();
  for (let i = 0; i < 3; i++) assert.equal((await reader(ip).report(id)).data.ok, true);
  assert.equal((await reader().list()).data.notes.length, 1);
  await reader().report(id);
  assert.equal((await reader().list()).data.notes.length, 1);
  await reader().report(id);
  assert.equal((await reader().list()).data.notes.length, 0);
});

test('report limits include a per-address cap', () => {
  assert.deepEqual(RATE.report, [{ per: 'visitor', max: 10, seconds: 86400 }, { per: 'ip', max: 20, seconds: 86400 }]);
});

test('list is capped: newest notes, oldest replies, and truncated says so', async () => {
  const saved = { ...LIST_MAX };
  const ins = (parent, body, age) => q(
    `insert into notes (section_id, parent_id, kind, author_name, visitor_id, body, created_at)
     values ('neuron', $1::bigint, 'note', 'Ada', 'seed', $2, now() - make_interval(secs => $3::int)) returning id::text as id`,
    [parent, body, age],
  );
  try {
    assert.equal((await reader().list()).data.truncated, false);
    for (let i = 5; i >= 1; i--) await ins(null, `n${i}`, i * 100);
    const top = (await reader().list()).data.notes[0];
    for (let i = 4; i >= 1; i--) await ins(top.id, `r${i}`, i * 10);
    LIST_MAX.notes = 3; LIST_MAX.repliesPerNote = 2;
    const r = await reader().list();
    assert.equal(r.data.truncated, true);
    assert.deepEqual(r.data.notes.map((n) => n.body), ['n1', 'n2', 'n3']);
    assert.deepEqual(r.data.notes[0].replies.map((x) => x.body), ['r4', 'r3']);
    LIST_MAX.notes = 5; LIST_MAX.repliesPerNote = 4;
    const full = await reader().list();
    assert.equal(full.data.truncated, false);
    assert.equal(full.data.notes.length, 5);
    assert.equal(full.data.notes[0].replies.length, 4);
    LIST_MAX.notes = 5; LIST_MAX.repliesPerNote = 3;
    assert.equal((await reader().list()).data.truncated, true);
  } finally { Object.assign(LIST_MAX, saved); }
});

test('counts: no cookie, shared cache header, no identity', async () => {
  const res = await notes.GET(new Request(BASE + '/api/notes?counts=1', { headers: { host: 'localhost' } }));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('set-cookie'), null);
  assert.equal(res.headers.get('cache-control'), 'public, s-maxage=60, stale-while-revalidate=600');
  const r = reader();
  const c = await r.counts();
  assert.equal(c.setCookie, null);
  assert.equal(r.cookie, '');
  const listed = await r.list();
  assert.equal(listed.res.headers.get('cache-control'), 'no-store');
});

test('realtime: over the stream limit answers enabled false, not an error', async () => {
  const ip = ipFor();
  for (let i = 0; i < 31; i++) {
    const x = await reader(ip).realtime();
    assert.equal(x.status, 200);
    assert.deepEqual(x.data, { enabled: false });
  }
  process.env.ABLY_API_KEY = 'app.key:secret';
  const realFetch = globalThis.fetch;
  let called = 0;
  globalThis.fetch = async () => { called++; return new Response(JSON.stringify({ token: 't', expires: 1800000000000 }), { status: 201 }); };
  try {
    const over = await reader(ip).realtime();
    assert.deepEqual(over.data, { enabled: false });
    assert.equal(called, 0);
    assert.equal((await reader(ipFor()).realtime()).data.enabled, true);
  } finally { globalThis.fetch = realFetch; }
});

test('moderator token: wrong tokens of any length lock the address out after ten', async () => {
  const m = reader();
  const id = (await m.post({})).data.note.id;
  assert.equal((await m.moderate(id, 'hide', 'x')).status, 401);
  assert.equal((await m.moderate(id, 'hide', 'mod-secret-but-much-longer-than-the-real-one')).status, 401);
  for (let i = 0; i < 8; i++) assert.equal((await m.moderate(id, 'hide', 'wrong' + i)).status, 401);
  const locked = await m.moderate(id, 'hide');
  assert.equal(locked.status, 429); assert.equal(locked.data.error.code, 'rate_limited');
  assert.equal((await m.list('neuron', { 'x-mod-token': 'mod-secret' })).data.you.mod, false);
  const elsewhere = reader();
  assert.equal((await elsewhere.list('neuron', { 'x-mod-token': 'mod-secret' })).data.you.mod, true);
  assert.equal((await elsewhere.moderate(id, 'hide')).status, 200);
});

test('a missing moderator token costs nothing', async () => {
  const m = reader();
  const id = (await m.post({})).data.note.id;
  for (let i = 0; i < 15; i++) await m.list();
  for (let i = 0; i < 12; i++) assert.equal((await m.moderate(id, 'hide', null)).status, 401);
  assert.equal((await m.moderate(id, 'hide')).status, 200);
});

test('SESSION_SECRET under 32 characters counts as not configured', async () => {
  const secret = process.env.SESSION_SECRET;
  process.env.SESSION_SECRET = 'x'.repeat(31);
  try {
    const r = await reader().list();
    assert.equal(r.status, 503); assert.equal(r.data.error.code, 'not_configured');
    process.env.SESSION_SECRET = 'x'.repeat(32);
    assert.equal((await reader().list()).status, 200);
  } finally { process.env.SESSION_SECRET = secret; }
});

test('names: need two letters or digits, reserved names need a moderator', async () => {
  const r = reader();
  for (const author of ['😀😀', '__', 'A!', '- -', '\u3164\u3164\u3164']) {
    const x = await r.post({ author });
    assert.equal(x.status, 400, author); assert.equal(x.data.error.code, 'bad_name', author);
  }
  assert.equal((await r.post({ author: '李明' })).status, 201);
  assert.equal((await r.post({ author: 'a1' })).status, 201);
  for (const author of ['Moderator', '  ADMIN ', 'jordan   Lawson', 'Staff', 'Author', 'Administrator']) {
    const x = await reader().post({ author });
    assert.equal(x.status, 400, author); assert.equal(x.data.error.code, 'bad_name', author);
  }
  assert.equal((await reader().post({ author: 'Admin Fan' })).status, 201);
  const asMod = await reader().post({ author: 'Moderator' }, { headers: { 'x-mod-token': 'mod-secret' } });
  assert.equal(asMod.status, 201);
  assert.equal(asMod.data.note.author, 'Moderator');
});

test('text: combining marks are capped at two, fillers are removed, trailing blanks are stripped', async () => {
  const r = reader();
  const zalgo = 'e' + '\u0301'.repeat(40) + 'x';
  const a = await r.post({ author: 'Ad' + zalgo, body: 'hi ' + zalgo });
  assert.equal(a.data.note.author, 'Ad\u00e9\u0301\u0301x');
  assert.equal(a.data.note.body, 'hi \u00e9\u0301\u0301x');
  const b = await r.post({ author: 'Ad\u3164a\u115F\u1160\uFFA0', body: 'q\u3164r' });
  assert.equal(b.data.note.author, 'Ada');
  assert.equal(b.data.note.body, 'qr');
  const c = await r.post({ body: 'a\n \n \n\nb' });
  assert.equal(c.data.note.body, 'a\n\nb');
  const d = await r.post({ body: 'line   \t\nnext  ' });
  assert.equal(d.data.note.body, 'line\nnext');
});

test('dev server listens on 127.0.0.1 only', async () => {
  const { startServer } = await import('../scripts/dev-server.mjs');
  const srv = await startServer({ port: 0 });
  try {
    assert.match(srv.url, /^http:\/\/127\.0\.0\.1:\d+$/);
  } finally { await srv.close(); }
});
