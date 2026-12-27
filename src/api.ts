export const KPAY_NUMBER = '09446941632';
export const TELEGRAM = 'hidecard1';
export const PRO_PRICE = 19000;

export function deviceCode(): string {
  let c = localStorage.getItem('mm-naynan-device');
  if (!c) {
    c = 'NN-' + Math.random().toString(36).slice(2, 8).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    localStorage.setItem('mm-naynan-device', c);
  }
  return c;
}
async function req(path: string, init?: RequestInit) {
  try {
    const r = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...init });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, data };
  } catch { return { ok: false, status: 0, data: {} as any }; }
}
export const apiHealth = () => req('/api/health');
export const apiSaveProfile = (body: unknown) => req('/api/profile', { method: 'POST', body: JSON.stringify(body) });
export const apiSubmitPayment = (body: unknown) => req('/api/payments', { method: 'POST', body: JSON.stringify(body) });
export const apiMyPayments = (code: string) => req(`/api/payments?deviceCode=${encodeURIComponent(code)}`);
export const apiAdminList = (pw: string) => req('/api/admin', { headers: { 'x-admin-password': pw } });
export const apiAdminAction = (pw: string, body: unknown) =>
  req('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-password': pw }, body: JSON.stringify(body) });
