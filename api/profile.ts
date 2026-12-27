import { db, ensureSchema, json } from './_db.js';
export default async function handler(req: any, res: any) {
  const client = db();
  if (!client) return json(res, 503, { error: 'turso_not_configured' });
  await ensureSchema(client);
  if (req.method === 'POST') {
    const { deviceCode, name, birthDate, birthTime, daySign } = req.body ?? {};
    if (!deviceCode) return json(res, 400, { error: 'deviceCode required' });
    await client.execute({
      sql: `INSERT INTO profiles (device_code,name,birth_date,birth_time,day_sign,updated_at) VALUES (?,?,?,?,?,datetime('now'))
            ON CONFLICT(device_code) DO UPDATE SET name=excluded.name,birth_date=excluded.birth_date,birth_time=excluded.birth_time,day_sign=excluded.day_sign,updated_at=datetime('now')`,
      args: [deviceCode, name ?? null, birthDate ?? null, birthTime ?? null, daySign ?? null],
    });
    return json(res, 200, { ok: true });
  }
  const deviceCode = req.query?.deviceCode;
  const r = await client.execute({ sql: 'SELECT * FROM profiles WHERE device_code=?', args: [deviceCode] });
  return json(res, 200, { profile: r.rows[0] ?? null });
}
