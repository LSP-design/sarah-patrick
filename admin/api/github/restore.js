function token(header) { return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('='))).github_token; }
export default async function handler(req, res) {
  const session = token(req.headers.cookie); const access = session ? (token(req.headers.cookie) || process.env.GITHUB_SERVER_TOKEN) : process.env.GITHUB_SERVER_TOKEN; if (!session && !req.headers.cookie?.includes('admin_session=') && !req.headers.cookie?.includes('github_token=')) return res.status(401).json({ error: 'Session administrateur requise.' });
  const { sha } = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); if (!/^[a-f0-9]{7,40}$/i.test(sha || '')) return res.status(400).json({ error: 'Version invalide.' });
  const base = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`; const headers = { Authorization: `Bearer ${access}`, Accept: 'application/vnd.github+json', 'User-Agent': 'sarah-patrick-admin' };
  const old = await fetch(`${base}/contents/content/site-content.json?ref=${sha}`, { headers }); const oldData = await old.json(); if (!old.ok) return res.status(old.status).json({ error: 'Version introuvable.' });
  const current = await fetch(`${base}/contents/content/site-content.json`, { headers }); const currentData = await current.json(); if (!current.ok) return res.status(current.status).json({ error: 'Contenu actuel introuvable.' });
  const update = await fetch(`${base}/contents/content/site-content.json`, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `Restore site content to ${sha.slice(0, 7)}`, content: oldData.content.replace(/\n/g, ''), branch: 'main', sha: currentData.sha }) });
  if (!update.ok) return res.status(update.status).json({ error: 'Restauration refusée par GitHub.' }); res.status(200).json({ ok: true });
}
