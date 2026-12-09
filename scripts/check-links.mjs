// Checks every external link in index.html.
// Usage: node scripts/check-links.mjs [--json results.json] [--file index.html]
// Exit code 1 if any link is dead. Links on sites that refuse scripts (403/429) are reported as "blocked" and do not fail the run.
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const file = opt('--file', 'index.html');
const jsonOut = opt('--json', null);

const IGNORE_HOSTS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'www.w3.org',
  'w3.org',
  'what-is-ai-jordan-lawsons-projects.vercel.app',
];
const CONCURRENCY = 6;
const TIMEOUT_MS = 15000;
const UA = 'link-checker';

const html = readFileSync(file, 'utf8');
const found = new Set();
for (const m of html.matchAll(/https?:\/\/[^\s"'<>\\`]+/g)) {
  let u = m[0].replace(/&amp;/g, '&');
  u = u.replace(/[.,;:\]}]+$/, '');
  // keep a closing parenthesis only when the URL opened one (Wikipedia titles)
  while (u.endsWith(')') && (u.match(/\(/g) || []).length < (u.match(/\)/g) || []).length) u = u.slice(0, -1);
  let host;
  try { host = new URL(u).hostname; } catch { continue; }
  if (IGNORE_HOSTS.includes(host)) continue;
  found.add(u);
}
// URLs built as PREFIX+'path' from a constant such as WP='https://en.wikipedia.org/wiki/'
const prefixes = {};
for (const m of html.matchAll(/\b([A-Z]{2,})\s*=\s*'(https?:\/\/[^']*)'/g)) prefixes[m[1]] = m[2];
for (const m of html.matchAll(/\b([A-Z]{2,})\s*\+\s*'([^']*)'/g)) {
  if (prefixes[m[1]]) found.add(prefixes[m[1]] + m[2]);
}
for (const v of Object.values(prefixes)) found.delete(v); // bare prefixes are not links
const urls = [...found].sort();

async function request(url, method) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, {
      method,
      redirect: 'follow',
      signal: ctl.signal,
      headers: { 'User-Agent': UA, Accept: '*/*' },
    });
    if (method === 'GET') { try { await r.body?.cancel(); } catch {} }
    return { status: r.status, finalUrl: r.url };
  } finally {
    clearTimeout(t);
  }
}

async function check(url) {
  let res;
  try {
    res = await request(url, 'HEAD');
    if (res.status >= 400) res = await request(url, 'GET');
  } catch (e1) {
    try { res = await request(url, 'GET'); }
    catch (e2) {
      return { url, status: 0, kind: 'dead', error: e2.name === 'AbortError' ? 'timeout' : (e2.cause?.code || e2.message) };
    }
  }
  const kind = res.status < 400 ? 'ok' : (res.status === 403 || res.status === 429) ? 'blocked' : 'dead';
  return { url, status: res.status, kind, finalUrl: res.finalUrl !== url ? res.finalUrl : undefined };
}

const results = new Array(urls.length);
let next = 0;
async function worker() {
  while (next < urls.length) {
    const i = next++;
    results[i] = await check(urls[i]);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

const dead = results.filter((r) => r.kind === 'dead');
const blocked = results.filter((r) => r.kind === 'blocked');
const ok = results.filter((r) => r.kind === 'ok');
for (const r of dead) console.log(`DEAD     ${r.status || 'ERR'} ${r.error ? '(' + r.error + ') ' : ''}${r.url}`);
for (const r of blocked) console.log(`BLOCKED  ${r.status} ${r.url}`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 2));
console.log(`Checked ${results.length} links: ${ok.length} ok, ${dead.length} dead, ${blocked.length} blocked (403/429, not confirmed).`);
process.exit(dead.length ? 1 : 0);
