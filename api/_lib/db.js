// One query function. Production uses Neon over HTTP; tests and the local
// server inject an in-memory Postgres with setDb(). PGlite is never imported here.
import { neon } from '@neondatabase/serverless';

let injected = null;
let client = null;
let clientUrl = null;

export function setDb(fn) {
  injected = fn || null;
}

export function hasDb() {
  return Boolean(injected || process.env.DATABASE_URL);
}

export async function q(text, params = []) {
  if (injected) return injected(text, params);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set');
  if (!client || clientUrl !== url) {
    client = neon(url);
    clientUrl = url;
  }
  return client.query(text, params);
}
