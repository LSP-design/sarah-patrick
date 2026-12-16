import crypto from 'node:crypto';

function cookieValue(header, name) {
  return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('=')))[name];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { username, password } = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  let valid = username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD;
  try {
    const authResponse = await fetch(`https://raw.githubusercontent.com/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/main/content/admin-auth.json`, { cache: 'no-store' });
    if (authResponse.ok) { const auth = await authResponse.json(); const candidate = crypto.scryptSync(password || '', auth.salt, 64).toString('hex'); valid = username === auth.username && crypto.timingSafeEqual(Buffer.from(candidate), Buffer.from(auth.hash)); }
  } catch (_) {}
  if (!valid) return res.status(401).json({ error: 'Identifiants invalides.' });
  const issued = `${username}.${Date.now()}`;
  const signature = crypto.createHmac('sha256', process.env.ADMIN_SESSION_SECRET).update(issued).digest('hex');
  res.setHeader('Set-Cookie', `admin_session=${Buffer.from(`${issued}.${signature}`).toString('base64url')}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400`);
  res.status(200).json({ ok: true });
}
