import { hasAdminSession } from './validate-session.js';
import crypto from 'node:crypto';
function cookie(header, name) { return Object.fromEntries((header || '').split(';').filter(Boolean).map(part => part.trim().split('=')))[name]; }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const token = cookie(req.headers.cookie, 'github_token') || process.env.GITHUB_SERVER_TOKEN; if (!hasAdminSession(req.headers.cookie)) return res.status(401).json({ error: 'Session administrateur requise.' });
  const { password } = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); if (!password || password.length < 10) return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 10 caractères.' });
  const base = `https://api.github.com/repos/${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}/contents/content/admin-auth.json`; const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'sarah-patrick-admin' };
  const current = await fetch(base, { headers }); const data = await current.json(); if (!current.ok) return res.status(current.status).json({ error: 'Fichier de sécurité introuvable.' });
  const salt = crypto.randomBytes(16).toString('hex'); const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const update = await fetch(base, { method: 'PUT', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Update admin password', content: Buffer.from(JSON.stringify({ username: process.env.ADMIN_USERNAME || 'admin', salt, hash }, null, 2) + '\n').toString('base64'), branch: 'main', sha: data.sha }) });
  if (!update.ok) return res.status(update.status).json({ error: 'Impossible d’enregistrer le nouveau mot de passe.' }); res.status(200).json({ ok: true });
}
