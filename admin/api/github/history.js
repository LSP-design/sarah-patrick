function token(header) { return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('='))).github_token; }
export default async function handler(req, res) {
  const session = token(req.headers.cookie); const access = session ? (token(req.headers.cookie) || process.env.GITHUB_SERVER_TOKEN) : process.env.GITHUB_SERVER_TOKEN; if (!session && !req.headers.cookie?.includes('admin_session=') && !req.headers.cookie?.includes('github_token=')) return res.status(401).json({ error: 'Session administrateur requise.' });
  const url = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/commits?path=content/site-content.json&per_page=12`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${access}`, Accept: 'application/vnd.github+json', 'User-Agent': 'sarah-patrick-admin' } });
  if (!response.ok) return res.status(response.status).json({ error: 'Historique indisponible.' });
  const commits = await response.json(); res.status(200).json(commits.map(commit => ({ sha: commit.sha, message: commit.commit.message, date: commit.commit.author.date })));
}
