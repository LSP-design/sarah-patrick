import { hasAdminSession } from '../auth/validate-session.js';
function getCookie(header, name) {
  return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('=')))[name];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const session = getCookie(req.headers.cookie, 'admin_session'); const token = getCookie(req.headers.cookie, 'github_token') || process.env.GITHUB_SERVER_TOKEN;
  if (!hasAdminSession(req.headers.cookie)) return res.status(401).json({ error: 'Session administrateur requise.' });
  if (!token) return res.status(401).json({ error: 'Connectez-vous avec GitHub avant de remplacer une photo.' });
  const { path, content, name } = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const allowed = /^(assets\/(source-photos|venue|menu)\/[^/]+\.(?:jpg|jpeg|png|webp))$/i;
  if (!path || !allowed.test(path) || !content || !name) return res.status(400).json({ error: 'Fichier ou emplacement invalide.' });
  if (content.length > 14_000_000) return res.status(413).json({ error: 'Photo trop volumineuse (maximum 10 Mo).' });
  const apiBase = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/contents/${path}`;
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'sarah-patrick-admin' };
  const current = await fetch(apiBase, { headers });
  const currentData = current.ok ? await current.json() : null;
  const update = await fetch(apiBase, { method: 'PUT', headers, body: JSON.stringify({ message: `Update photo ${name}`, content, branch: 'main', ...(currentData?.sha ? { sha: currentData.sha } : {}) }) });
  if (!update.ok) {
    const body = await update.text().catch(() => '');
    console.error('[admin/api/github/upload] GitHub PUT failed', update.status, body);
    return res.status(update.status).json({ error: `GitHub n’a pas accepté la nouvelle photo (code ${update.status}).` });
  }
  res.status(200).json({ ok: true, message: 'Photo enregistrée. Le site sera mis à jour automatiquement.' });
}
