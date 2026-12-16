export default function handler(req, res) {
  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) return res.status(500).send('GitHub OAuth is not configured.');
  const redirectUri = `https://${req.headers.host}/api/auth/callback`;
  const params = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, scope: 'repo read:user user:email', state: crypto.randomUUID() });
  res.setHeader('Set-Cookie', `oauth_state=${params.get('state')}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`);
  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}
