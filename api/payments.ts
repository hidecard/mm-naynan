import { db, ensureSchema, json } from './_db.js';
export default async function handler(req: any, res: any) {
  const client = db();
  if (!client) return json(res, 503, { error: 'turso_not_configured' });
  await ensureSchema(client);
  if (req.method === 'POST') {
    const { deviceCode, name, phone, plan, amount, method, txnRef } = req.body ?? {};
    if (!deviceCode || !amount) return json(res, 400, { error: 'deviceCode and amount required' });
    const r = await client.execute({
      sql: 'INSERT INTO payments (device_code,name,phone,plan,amount,method,txn_ref) VALUES (?,?,?,?,?,?,?)',
      args: [deviceCode, name ?? null, phone ?? null, plan ?? 'pro_lifetime', amount, method ?? 'kpay', txnRef ?? null],
    });
    return json(res, 200, { ok: true, id: Number(r.lastInsertRowid) });
  }
  const deviceCode = req.query?.deviceCode;
  const [pay, pro] = await Promise.all([
    client.execute({ sql: 'SELECT * FROM payments WHERE device_code=? ORDER BY id DESC LIMIT 10', args: [deviceCode] }),
    client.execute({ sql: 'SELECT * FROM pro_users WHERE device_code=?', args: [deviceCode] }),
  ]);
  return json(res, 200, { payments: pay.rows, pro: pro.rows[0] ?? null });
}
