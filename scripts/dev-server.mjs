// Local server: the page, public/ files and /api, with an in-memory Postgres when DATABASE_URL is absent.
import http from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon', '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json',
};

// Only when asked: a stray .env.local could otherwise point this server at a real database.
function loadEnv() {
  if (process.env.WIA_USE_ENV_FILE !== '1') return;
  const file = path.join(ROOT, '.env.local');
  if (existsSync(file)) process.loadEnvFile(file);
}

async function useMemoryDb() {
  const { PGlite } = await import('@electric-sql/pglite');
  const { setDb } = await import(pathToFileURL(path.join(ROOT, 'api/_lib/db.js')).href);
  const db = new PGlite();
  await db.exec(readFileSync(path.join(ROOT, 'db/schema.sql'), 'utf8'));
  setDb(async (text, params) => (await db.query(text, params)).rows);
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}

async function sendApi(req, res, name, url) {
  const file = path.join(ROOT, 'api', `${name}.js`);
  if (!/^[a-z][a-z0-9-]*$/.test(name) || !existsSync(file)) return notFound(res);
  const mod = await import(pathToFileURL(file).href);
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (Array.isArray(v)) v.forEach((x) => headers.append(k, x)); else if (v !== undefined) headers.set(k, v);
  }
  const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
  const request = new Request(`http://${req.headers.host || 'localhost'}${url.pathname}${url.search}`, {
    method: req.method, headers, body: hasBody ? await readBody(req) : undefined,
  });
  let response;
  if (typeof mod[req.method] === 'function') response = await mod[req.method](request);
  else if (mod.default && typeof mod.default.fetch === 'function') response = await mod.default.fetch(request);
  else response = new Response('Method not allowed', { status: 405 });
  const out = {};
  for (const [k, v] of response.headers) if (k !== 'set-cookie') out[k] = v;
  const cookies = response.headers.getSetCookie();
  if (cookies.length) out['set-cookie'] = cookies;
  res.writeHead(response.status, out);
  res.end(Buffer.from(await response.arrayBuffer()));
}

function notFound(res) {
  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
}

async function sendFile(res, file) {
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(data);
  } catch {
    notFound(res);
  }
}

async function onRequest(req, res) {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return notFound(res); }
    const apiMatch = /^\/api\/([^/]+)\/?$/.exec(pathname);
    if (apiMatch) return await sendApi(req, res, apiMatch[1], url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return notFound(res);
    if (pathname === '/' || pathname === '/index.html') return await sendFile(res, path.join(ROOT, 'index.html'));
    if (pathname.includes('\0')) return notFound(res);
    const file = path.resolve(PUBLIC, `.${pathname}`);
    if (file !== PUBLIC && file.startsWith(PUBLIC + path.sep)) return await sendFile(res, file);
    return notFound(res);
  } catch (err) {
    console.error('dev server error:', err && err.message);
    if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Server error');
  }
}

export async function startServer({ port = 0 } = {}) {
  loadEnv();
  if (!process.env.DATABASE_URL) {
    await useMemoryDb();
    process.env.SESSION_SECRET ||= 'dev-only-fake-secret-not-for-production-0123456789';
    process.env.MOD_TOKEN ||= 'dev-mod-token';
  }
  const server = http.createServer(onRequest);
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  const { port: actual } = server.address();
  return {
    url: `http://127.0.0.1:${actual}`,
    close: () => new Promise((resolve) => { server.close(() => resolve()); server.closeAllConnections?.(); }),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { url } = await startServer({ port: Number(process.env.PORT) || 4173 });
  console.log(`Serving ${url}`);
}
