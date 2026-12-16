export default async function handler(req, res) {
  const { code, state } = req.query;
  const cookies = Object.fromEntries((req.headers.cookie || '').split(';').filter(Boolean).map(part => part.trim().split('=')));
  if (!code || !state || state !== cookies.oauth_state) return res.status(400).send('Invalid OAuth state.');
  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', { method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code }) });
  const token = await tokenResponse.json();
  if (!token.access_token) return res.status(401).send('GitHub authorization failed.');
  const userResponse = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${token.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'sarah-patrick-admin' } });
  const user = await userResponse.json();
  if (user.login !== 'LSP-design') return res.status(403).send('Ce compte GitHub n’est pas autorisé.');
  res.setHeader('Set-Cookie', [`github_token=${token.access_token}; HttpOnly; Secure; SameSite=Lax; Path=/`, 'oauth_state=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0']);
  res.redirect('/');
}
