// Ably REST, no SDK. Docs: ably.com/docs/api/rest-api, /docs/api/token-request-spec, /docs/protocols/sse
const HOST = 'https://main.realtime.ably.net';
const TIMEOUT_MS = 1500;

export function channelName() {
  return `what-is-ai:${process.env.VERCEL_ENV || 'development'}:notes`;
}

function auth(key) {
  return `Basic ${Buffer.from(key).toString('base64')}`;
}

export async function publish(type, section, noteId) {
  const key = process.env.ABLY_API_KEY;
  if (!key) return;
  try {
    const res = await globalThis.fetch(`${HOST}/channels/${encodeURIComponent(channelName())}/messages`, {
      method: 'POST',
      headers: { authorization: auth(key), 'content-type': 'application/json' },
      body: JSON.stringify({ name: type, data: { type, section, noteId } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) console.error('ably publish failed:', res.status);
  } catch (err) {
    console.error('ably publish failed:', err && err.message);
  }
}

export async function streamAddress() {
  const key = process.env.ABLY_API_KEY;
  if (!key || !key.includes(':')) return { enabled: false };
  const keyName = key.split(':')[0];
  const channel = channelName();
  try {
    const res = await globalThis.fetch(`${HOST}/keys/${encodeURIComponent(keyName)}/requestToken`, {
      method: 'POST',
      headers: { authorization: auth(key), 'content-type': 'application/json' },
      body: JSON.stringify({
        keyName,
        capability: JSON.stringify({ [channel]: ['subscribe'] }),
        ttl: 3600000,
        timestamp: Date.now(),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { enabled: false };
    const d = await res.json();
    if (!d || !d.token) return { enabled: false };
    const url = `${HOST}/event-stream?channels=${encodeURIComponent(channel)}&v=1.2&accessToken=${encodeURIComponent(d.token)}`;
    return { enabled: true, url, expiresAt: new Date(d.expires || Date.now() + 3600000).toISOString() };
  } catch (err) {
    console.error('ably token failed:', err && err.message);
    return { enabled: false };
  }
}
