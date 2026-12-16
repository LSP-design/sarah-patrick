function cookieValue(header, name) {
  return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('=')))[name];
}

async function githubFile(token) {
  const url = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/contents/content/site-content.json`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'sarah-patrick-admin' } });
  if (!response.ok) throw new Error('Impossible de lire le contenu GitHub.');
  return { url, data: await response.json() };
}

export default async function handler(req, res) {
  const session = cookieValue(req.headers.cookie, 'admin_session'); const token = cookieValue(req.headers.cookie, 'github_token') || process.env.GITHUB_SERVER_TOKEN;
  if (!session && !cookieValue(req.headers.cookie, 'github_token')) return res.status(401).json({ error: 'Session administrateur requise.' });
  if (!token) return res.status(401).json({ error: 'Connectez-vous avec GitHub pour gérer le contenu.' });
  try {
    const { url, data } = await githubFile(token);
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'sarah-patrick-admin' };
    if (req.method === 'GET') return res.status(200).json(JSON.parse(Buffer.from(data.content, 'base64').toString('utf8')));
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
    const content = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    JSON.parse(content);
    const update = await fetch(url, { method: 'PUT', headers, body: JSON.stringify({ message: 'Update site content from admin', content: Buffer.from(`${content}\n`).toString('base64'), branch: 'main', sha: data.sha }) });
    if (!update.ok) return res.status(update.status).json({ error: 'GitHub n’a pas accepté le contenu.' });
    return res.status(200).json({ ok: true, message: 'Contenu publié. Le site sera mis à jour automatiquement.' });
  } catch (error) { return res.status(500).json({ error: error.message || 'Erreur de publication.' }); }
}
