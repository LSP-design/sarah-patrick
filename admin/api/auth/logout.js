export default function handler(_req, res) {
  res.setHeader('Set-Cookie', [
    'admin_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0',
    'github_token=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'
  ]);
  res.redirect('/login.html');
}
