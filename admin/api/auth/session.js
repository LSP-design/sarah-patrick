import { hasAdminSession } from './validate-session.js';

export default function handler(req, res) {
  const valid = hasAdminSession(req.headers.cookie);
  return res.status(valid ? 200 : 401).json({ authenticated: valid });
}
