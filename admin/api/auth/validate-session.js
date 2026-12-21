import crypto from 'node:crypto';

export function hasAdminSession(header) {
  const raw = Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('='))).admin_session;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!raw || !secret) return false;
  try {
    const parts = Buffer.from(raw, 'base64url').toString('utf8').split('.');
    const signature = parts.pop();
    const issued = parts.join('.');
    const timestamp = Number(parts.at(-1));
    const expected = crypto.createHmac('sha256', secret).update(issued).digest('hex');
    return Number.isFinite(timestamp) && timestamp <= Date.now() && Date.now() - timestamp < 86400000 &&
      signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch { return false; }
}
