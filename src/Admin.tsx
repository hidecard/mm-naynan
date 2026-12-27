import { useState } from 'react';
import { apiAdminList, apiAdminAction } from './api';
import { ShieldCheck } from 'lucide-react';

export default function Admin() {
  const [pw, setPw] = useState(sessionStorage.getItem('nn-admin') ?? '');
  const [data, setData] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [grantCode, setGrantCode] = useState('');
  const load = async (password = pw) => {
    const r = await apiAdminList(password);
    if (r.ok) { setData(r.data); sessionStorage.setItem('nn-admin', password); setMsg(''); }
    else setMsg(r.data?.message ?? (r.status === 401 ? 'Password မှားနေသည်' : 'Admin/Turso env မသတ်မှတ်ရသေးပါ — Vercel တွင် TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, ADMIN_PASSWORD ထည့်ပါ'));
  };
  const act = async (body: unknown) => {
    const r = await apiAdminAction(pw, body);
    if (r.ok) load(); else setMsg('မအောင်မြင်ပါ: ' + (r.data?.error ?? r.status));
  };
  const stats = data?.stats ?? [];
  const approved = stats.find((s: any) => s.status === 'approved');
  const pending = stats.find((s: any) => s.status === 'pending');
  return (
    <div className="wrap">
      <header className="top"><h1> Mm NayNan Admin</h1><p>Payment စီမံခန့်ခွဲမှု Dashboard</p></header>
      {!data ? (
        <div className="card"><h2>Admin Login</h2>
          <label>Admin Password</label>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
          <button className="btn gold" onClick={() => load()}>ဝင်ရန်</button>
          {msg && <p className="bad">{msg}</p>}
          <p><a href="/">← App သို့ ပြန်သွားရန်</a></p>
        </div>
      ) : <>
        <div className="grid2">
          <div className="card"><h2>စောင့်ဆိုင်းနေသော Payment</h2><div className="big">{pending?.c ?? 0}</div></div>
          <div className="card"><h2>အတည်ပြုပြီး ဝင်ငွေ</h2><div className="big">{Number(approved?.total ?? 0).toLocaleString()} ကျပ်</div><p className="muted">{approved?.c ?? 0} ခု</p></div>
          <div className="card"><h2>Pro User</h2><div className="big">{data.proUsers.length}</div></div>
          <div className="card"><h2>Profile စုစုပေါင်း</h2><div className="big">{data.profileCount}</div></div>
        </div>
        {msg && <p className="bad">{msg}</p>}
        <div className="card"><h2>Payment များ</h2>
          <div className="matrix"><table>
            <thead><tr><th>ID</th><th>အမည်</th><th>ဖုန်း</th><th>Device Code</th><th>ပမာဏ</th><th>Txn</th><th>Status</th><th>ရက်</th><th>Action</th></tr></thead>
            <tbody>{data.payments.map((p: any) => (
              <tr key={p.id}><td>{p.id}</td><td>{p.name}</td><td>{p.phone}</td><td>{p.device_code}</td>
                <td>{Number(p.amount).toLocaleString()}</td><td>{p.txn_ref}</td>
                <td className={p.status === 'approved' ? 'good' : p.status === 'rejected' ? 'bad' : ''}>{p.status}</td>
                <td>{p.created_at}</td>
                <td>{p.status === 'pending' && <>
                  <button className="btn gold" onClick={() => act({ action: 'approve', paymentId: p.id })}>Approve → Pro</button>
                  <button className="btn ghost" onClick={() => act({ action: 'reject', paymentId: p.id })}>Reject</button>
                </>}</td></tr>))}
            </tbody></table></div>
          {!data.payments.length && <p className="muted">Payment မရှိသေးပါ။</p>}
        </div>
        <div className="card"><h2>Pro User များ</h2>
          {data.proUsers.map((u: any) => (
            <p key={u.device_code}>{u.device_code} — {u.plan} — {u.activated_at}{' '}
              <button className="btn ghost" onClick={() => act({ action: 'revoke', deviceCode: u.device_code })}>Revoke</button></p>))}
          <label>Device Code ဖြင့် Pro တိုက်ရိုက်ပေးရန်</label>
          <input value={grantCode} onChange={(e) => setGrantCode(e.target.value)} placeholder="NN-XXXXXX-XXXX" />
          <button className="btn" onClick={() => grantCode && act({ action: 'grant', deviceCode: grantCode })}>Pro ပေးရန်</button>
        </div>
        <button className="btn ghost" onClick={() => load()}>Refresh</button>
        <p><a href="/">← App သို့ ပြန်သွားရန်</a></p>
      </>}
    </div>
  );
}
