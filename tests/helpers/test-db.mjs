import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { setDb } from '../../api/_lib/db.js';

const schema = readFileSync(new URL('../../db/schema.sql', import.meta.url), 'utf8');

export async function freshDb() {
  const db = new PGlite();
  await db.exec(schema);
  setDb(async (text, params) => (await db.query(text, params)).rows);
}
