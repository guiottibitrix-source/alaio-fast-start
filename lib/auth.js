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

// Gateway mode (VibeCode Black Hole): the platform Gateway authenticates the visitor and injects
// X-Vibe-* headers; it strips any client-supplied copy, and the server is not reachable any other way.
// Only a numeric Bitrix24 user id is accepted (prefixed ids are visitors without an id in the account).
export function gatewayUser(headers, { allowedPortalIds = [], guestId = '' } = {}) {
  const id = String(headers['x-vibe-user-id'] || '');
  const portalId = String(headers['x-vibe-portal-id'] || '');
  // A signed-in portal user (numeric id) keeps their identity; anyone else enters as a guest (test access, no login).
  if (id && portalId && /^\d+$/.test(id) && (!allowedPortalIds.length || allowedPortalIds.includes(portalId.toLowerCase()))) {
    let name = '';
    try { name = decodeURIComponent(String(headers['x-vibe-user-name-encoded'] || '')); } catch {}
    return {
      portal: portalId.toLowerCase(), id,
      name: name.trim().slice(0, 120) || 'Partner',
      role: headers['x-vibe-user-role'] === 'ADMIN' ? 'ADMIN' : 'MEMBER',
      photo: null,   // filled from the portal profile API later
      company: null, level: null, lang: null
    };
  }
  const gid = /^[a-f0-9]{16,32}$/.test(String(guestId)) ? String(guestId) : crypto.randomBytes(8).toString('hex');
  return { portal: 'guest', id: gid, name: 'guest', role: 'MEMBER', guest: true, photo: null, company: null, level: null, lang: null };
}
