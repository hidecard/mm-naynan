import { db, json } from './_db.js';
export default async function handler(_req: any, res: any) {
  const client = db();
  if (!client) return json(res, 200, { ok: true, turso: false, message: 'TURSO_DATABASE_URL not set — app runs in local mode' });
  try { await client.execute('SELECT 1'); return json(res, 200, { ok: true, turso: true }); }
  catch (e: any) { return json(res, 200, { ok: true, turso: false, error: String(e?.message ?? e) }); }
}
