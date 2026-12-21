import { hasAdminSession } from '../auth/validate-session.js';
function cookieValue(header, name) {
  return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('=')))[name];
}

async function githubFile(token) {
  const url = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/contents/content/site-content.json`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'sarah-patrick-admin' } });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    console.error('[admin/api/github/content] githubFile failed', response.status, body);
    throw new Error(`Impossible de lire le contenu GitHub (code ${response.status}).`);
  }
  return { url, data: await response.json() };
}

export default async function handler(req, res) {
  const session = cookieValue(req.headers.cookie, 'admin_session'); const githubCookie = cookieValue(req.headers.cookie, 'github_token'); const token = githubCookie || process.env.GITHUB_SERVER_TOKEN;
  if (!hasAdminSession(req.headers.cookie)) { console.error('[admin/api/github/content] no admin_session cookie on request'); return res.status(401).json({ error: 'Session administrateur requise.' }); }
  if (!token) { console.error('[admin/api/github/content] no github token available (GITHUB_SERVER_TOKEN unset?)'); return res.status(401).json({ error: 'Connectez-vous avec GitHub pour gérer le contenu.' }); }
  try {
    const { url, data } = await githubFile(token);
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'sarah-patrick-admin' };
    if (req.method === 'GET') return res.status(200).json(JSON.parse(Buffer.from(data.content, 'base64').toString('utf8')));
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
    const content = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    JSON.parse(content);
    const update = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ message: 'Update site content from admin', content: Buffer.from(`${content}\n`).toString('base64'), branch: 'main', sha: data.sha }) });
    if (!update.ok) {
      const body = await update.text().catch(() => '');
      console.error('[admin/api/github/content] GitHub PUT failed', update.status, body);
      return res.status(update.status).json({ error: `GitHub n’a pas accepté le contenu (code ${update.status}).` });
    }
    return res.status(200).json({ ok: true, message: 'Contenu publié. Le site sera mis à jour automatiquement.' });
  } catch (error) { console.error('[admin/api/github/content] handler error', error); return res.status(500).json({ error: error.message || 'Erreur de publication.' }); }
}
