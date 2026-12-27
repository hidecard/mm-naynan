import { db, ensureSchema, isAdmin, json } from './_db.js';
export default async function handler(req: any, res: any) {
  if (!process.env.ADMIN_PASSWORD) return json(res, 503, { error: 'admin_not_configured', message: 'Set ADMIN_PASSWORD in Vercel env' });
  if (!isAdmin(req)) return json(res, 401, { error: 'unauthorized' });
  const client = db();
  if (!client) return json(res, 503, { error: 'turso_not_configured' });
  await ensureSchema(client);
  if (req.method === 'POST') {
    const { action, paymentId, deviceCode } = req.body ?? {};
    if (action === 'approve' && paymentId) {
      const r = await client.execute({ sql: 'SELECT * FROM payments WHERE id=?', args: [paymentId] });
      const p: any = r.rows[0];
      if (!p) return json(res, 404, { error: 'payment_not_found' });
      await client.batch([
        { sql: `UPDATE payments SET status='approved', reviewed_at=datetime('now') WHERE id=?`, args: [paymentId] },
        { sql: `INSERT INTO pro_users (device_code,plan,payment_id) VALUES (?,?,?) ON CONFLICT(device_code) DO UPDATE SET plan=excluded.plan,payment_id=excluded.payment_id,activated_at=datetime('now')`, args: [p.device_code, p.plan, paymentId] },
      ], 'write');
      return json(res, 200, { ok: true });
    }
    if (action === 'reject' && paymentId) {
      await client.execute({ sql: `UPDATE payments SET status='rejected', reviewed_at=datetime('now') WHERE id=?`, args: [paymentId] });
      return json(res, 200, { ok: true });
    }
    if (action === 'grant' && deviceCode) {
      await client.execute({ sql: `INSERT INTO pro_users (device_code) VALUES (?) ON CONFLICT(device_code) DO NOTHING`, args: [deviceCode] });
      return json(res, 200, { ok: true });
    }
    if (action === 'revoke' && deviceCode) {
      await client.execute({ sql: 'DELETE FROM pro_users WHERE device_code=?', args: [deviceCode] });
      return json(res, 200, { ok: true });
    }
    return json(res, 400, { error: 'unknown_action' });
  }
  const [payments, proUsers, profiles, stats] = await Promise.all([
    client.execute('SELECT * FROM payments ORDER BY id DESC LIMIT 200'),
    client.execute('SELECT * FROM pro_users ORDER BY activated_at DESC LIMIT 200'),
    client.execute('SELECT COUNT(*) AS c FROM profiles'),
    client.execute(`SELECT status, COUNT(*) AS c, COALESCE(SUM(amount),0) AS total FROM payments GROUP BY status`),
  ]);
  return json(res, 200, { payments: payments.rows, proUsers: proUsers.rows, profileCount: Number((profiles.rows[0] as any).c), stats: stats.rows });
}
