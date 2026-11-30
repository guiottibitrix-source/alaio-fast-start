// Authentication. Two modes:
//  - dev:     AUTH_MODE=dev, a fixed local user (never use in production)
//  - bitrix:  the app, opened inside the portal, sends the portal domain + auth token;
//             we verify it server-side against the portal's REST API (user.current),
//             then issue our own short-lived signed session token (no cookies, so it
//             works inside the iframe).
// TO CONFIRM with the partner portal: exact embed/OAuth handshake and which portal
// fields hold company and partner level (API to be provided).
import crypto from 'node:crypto';

const b64 = b => Buffer.from(b).toString('base64url');
export function signToken(payload, secret, ttlSec = 12 * 3600) {
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec }));
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
}
export function verifyToken(token, secret) {
  if (typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const good = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}

export async function verifyPortalUser({ domain, authId }, { allowedPortals, fetchImpl = fetch }) {
  const d = String(domain || '').toLowerCase();
  if (!allowedPortals.includes(d)) throw Object.assign(new Error('portal_not_allowed'), { status: 403 });
  if (!authId || typeof authId !== 'string') throw Object.assign(new Error('missing_auth'), { status: 401 });
  const url = `https://${d}/rest/user.current.json?auth=${encodeURIComponent(authId)}`;
  const res = await fetchImpl(url, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw Object.assign(new Error('portal_rejected'), { status: 401 });
  const { result } = await res.json();
  if (!result?.ID) throw Object.assign(new Error('portal_rejected'), { status: 401 });
  return {
    portal: d,
    id: String(result.ID),
    name: [result.NAME, result.LAST_NAME].filter(Boolean).join(' ') || 'Partner',
    photo: result.PERSONAL_PHOTO || null,
    company: result.WORK_COMPANY || null,
    lang: null,
    level: null // filled from the partner-level API later
  };
}
