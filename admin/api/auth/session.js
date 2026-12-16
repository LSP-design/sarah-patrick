import crypto from 'node:crypto';

export default function handler(req, res) {
  const raw = Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map(part => part.trim().split('='))).admin_session;
  const githubToken = Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map(part => part.trim().split('='))).github_token;
  if (githubToken) return res.status(200).json({ authenticated: true, provider: 'github' });
  if (!raw) return res.status(401).json({ authenticated: false });
  try {
    const decoded = Buffer.from(raw, 'base64url').toString();
    const parts = decoded.split('.');
    const signature = parts.pop();
    const issued = parts.join('.');
    const expected = crypto.createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(issued).digest('hex');
    const valid = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) && Date.now() - Number(issued.split('.').pop()) < 86400000;
    return res.status(valid ? 200 : 401).json({ authenticated: valid });
  } catch { return res.status(401).json({ authenticated: false }); }
}
