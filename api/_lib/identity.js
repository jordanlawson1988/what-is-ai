import { createHmac, createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { full, limit } from './rate.js';

const COOKIE = 'wia_v';

function sign(id) {
  return createHmac('sha256', process.env.SESSION_SECRET).update(id).digest('base64url');
}

function safeEqual(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

function readCookie(request) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === COOKIE) return part.slice(i + 1).trim();
  }
  return null;
}

// IPv6 addresses are reduced to their /64 prefix so one household or host cannot
// switch between billions of addresses. IPv4 is kept whole.
export function normalizeIp(raw) {
  const ip = String(raw || '').trim().toLowerCase().replace(/^\[|\]$/g, '').split('%')[0];
  if (!ip.includes(':')) return ip;
  const mapped = /^(?:0:0:0:0:0:ffff|::ffff):(\d+\.\d+\.\d+\.\d+)$/.exec(ip);
  if (mapped) return mapped[1];
  const dotted = /^(.*:)(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(ip);
  const text = dotted
    ? dotted[1] + ((Number(dotted[2]) << 8) | Number(dotted[3])).toString(16) + ':' + ((Number(dotted[4]) << 8) | Number(dotted[5])).toString(16)
    : ip;
  const halves = text.split('::');
  if (halves.length > 2) return ip;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  let groups;
  if (halves.length === 2) {
    const fill = 8 - head.length - tail.length;
    if (fill < 1) return ip;
    groups = [...head, ...Array(fill).fill('0'), ...tail];
  } else groups = head;
  if (groups.length !== 8 || !groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) return ip;
  return groups.slice(0, 4).map((g) => g.padStart(4, '0')).join(':') + '::/64';
}

function clientIp(request) {
  const real = (request.headers.get('x-real-ip') || '').trim();
  if (real) return real;
  return (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
}

function ipHash(request) {
  return createHash('sha256').update(`${normalizeIp(clientIp(request))}:${process.env.SESSION_SECRET}`).digest('hex').slice(0, 32);
}

export function visitor(request) {
  const raw = readCookie(request);
  let id = null;
  if (raw) {
    const dot = raw.lastIndexOf('.');
    if (dot > 0) {
      const uuid = raw.slice(0, dot);
      if (safeEqual(raw.slice(dot + 1), sign(uuid))) id = uuid;
    }
  }
  let setCookie = null;
  if (!id) {
    id = randomUUID();
    const host = new URL(request.url).hostname;
    const local = host === 'localhost' || host === '127.0.0.1';
    setCookie = `${COOKIE}=${id}.${sign(id)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000${local ? '' : '; Secure'}`;
  }
  return { id, setCookie, ipHash: ipHash(request) };
}

// A random key per process: both values are hashed under it before comparing,
// so the comparison takes the same time whatever the length of the guess.
const MOD_KEY = randomBytes(32);
const mac = (value) => createHmac('sha256', MOD_KEY).update(String(value)).digest();

// 'ok' (a moderator), 'no' (not one), or 'locked' (too many wrong tokens from this address).
export async function modState(request, who = visitor(request)) {
  const given = request.headers.get('x-mod-token');
  if (!given) return 'no';
  if (await full('modFail', who)) return 'locked';
  const expected = process.env.MOD_TOKEN;
  if (expected && timingSafeEqual(mac(given), mac(expected))) return 'ok';
  return (await limit('modFail', who)) ? 'locked' : 'no';
}

export async function isMod(request, who) {
  return (await modState(request, who)) === 'ok';
}
