import { LIMITS } from './vocab.js';
import { hasDb } from './db.js';
import { visitor } from './identity.js';

export class HttpError extends Error {
  constructor(status, code, message, headers) {
    super(message);
    this.status = status;
    this.code = code;
    this.headers = headers;
  }
}

export function json(data, status = 200, headers = {}) {
  const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  for (const [k, v] of Object.entries(headers)) h.set(k, v);
  return new Response(JSON.stringify(data), { status, headers: h });
}

export function fail(status, code, message, headers = {}) {
  return json({ error: { code, message } }, status, headers);
}

function requestHost(request) {
  return request.headers.get('host') || new URL(request.url).host;
}

// Returns a Response to send, or null when the write may go ahead.
export async function guardWrite(request) {
  const origin = request.headers.get('origin');
  let originHost = null;
  try { originHost = origin ? new URL(origin).host : null; } catch { /* bad origin */ }
  if (!originHost || originHost !== requestHost(request)) {
    return fail(403, 'bad_origin', 'Cross-site requests are not allowed.');
  }
  const declared = Number(request.headers.get('content-length') || 0);
  const hasBody = request.method !== 'DELETE' || declared > 0 || request.headers.has('transfer-encoding');
  if (hasBody) {
    const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (type !== 'application/json') return fail(415, 'bad_content_type', 'Send application/json.');
    if (declared > LIMITS.requestBytes) return fail(413, 'too_large', 'The request is too large.');
    const text = await request.clone().text();
    if (Buffer.byteLength(text) > LIMITS.requestBytes) return fail(413, 'too_large', 'The request is too large.');
  }
  return null;
}

export async function readJson(request) {
  let data;
  try { data = JSON.parse(await request.text()); } catch { data = null; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'bad_json', 'The body must be a JSON object.');
  }
  return data;
}

// Wraps a handler: configuration checks, visitor cookie, write guard, error mapping.
// fn(request, { v }) returns a Response. With { identity: false } no visitor is read or created and v is null.
export function handle(fn, { identity = true } = {}) {
  return async (request) => {
    if (!hasDb()) return fail(503, 'no_database', 'The notes database is not configured.');
    if ((process.env.SESSION_SECRET || '').length < 32) return fail(503, 'not_configured', 'Notes are not configured.');
    const v = identity ? visitor(request) : null;
    let res;
    try {
      res = request.method !== 'GET' ? await guardWrite(request) : null;
      if (!res) res = await fn(request, { v });
    } catch (err) {
      if (err instanceof HttpError) res = fail(err.status, err.code, err.message, err.headers);
      else {
        console.error('notes api error:', err && err.message);
        res = fail(500, 'server_error', 'Something went wrong.');
      }
    }
    if (v && v.setCookie) res.headers.append('set-cookie', v.setCookie);
    return res;
  };
}

// Default-export form for Vercel: { fetch(request) } built from named method handlers.
export function route(handlers) {
  return {
    async fetch(request) {
      const fn = handlers[request.method];
      if (!fn) {
        const allow = Object.keys(handlers).join(', ');
        return fail(405, 'method_not_allowed', 'Method not allowed.', { Allow: allow });
      }
      return fn(request);
    },
  };
}
