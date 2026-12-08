import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import { getDatabase, verifyPassword } from '../database/db.js';

export type UserRole = 'student' | 'staff';

export interface AuthenticatedUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
  sessionToken?: string;
}

const SESSION_COOKIE_NAME = 'curtin_vlab_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[key] = val;
    }
  }
  return cookies;
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

export function attachSessionUser(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = extractSessionToken(req);
  if (!token) {
    next();
    return;
  }

  const db = getDatabase();
  const row = db
    .prepare(`
      SELECT s.token, s.expires_at, u.id, u.username, u.display_name, u.role
      FROM auth_sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token = ?
    `)
    .get(token) as
    | {
        token: string;
        expires_at: number;
        id: string;
        username: string;
        display_name: string;
        role: UserRole;
      }
    | undefined;

  if (!row || row.expires_at < Date.now()) {
    if (row) {
      db.prepare('DELETE FROM auth_sessions WHERE token = ?').run(token);
    }
    next();
    return;
  }

  req.sessionToken = row.token;
  req.user = {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
  };
  next();
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  next();
}

export function requireStaff(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Staff authentication required.' });
    return;
  }
  if (req.user.role !== 'staff') {
    res.status(403).json({
      error: 'Forbidden: Staff role required. Student accounts cannot access staff management endpoints.',
    });
    return;
  }
  next();
}

export function handleLogin(req: Request, res: Response): void {
  const { username, password } = req.body || {};
  if (!username || !password || typeof username !== 'string' || typeof password !== 'string') {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const db = getDatabase();
  const userRow = db
    .prepare('SELECT id, username, password_hash, display_name, role FROM users WHERE username = ?')
    .get(username.trim()) as
    | {
        id: string;
        username: string;
        password_hash: string;
        display_name: string;
        role: UserRole;
      }
    | undefined;

  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    res.status(401).json({ error: 'Invalid username or password.' });
    return;
  }

  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;

  db.prepare('INSERT INTO auth_sessions (token, user_id, role, expires_at) VALUES (?, ?, ?, ?)').run(
    token,
    userRow.id,
    userRow.role,
    expiresAt
  );

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS,
  });

  res.json({
    authenticated: true,
    user: {
      id: userRow.id,
      username: userRow.username,
      displayName: userRow.display_name,
      role: userRow.role,
    },
  });
}

export function handleLogout(req: AuthenticatedRequest, res: Response): void {
  if (req.sessionToken) {
    const db = getDatabase();
    db.prepare('DELETE FROM auth_sessions WHERE token = ?').run(req.sessionToken);
  }
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ authenticated: false });
}

export function handleCurrentUser(req: AuthenticatedRequest, res: Response): void {
  if (!req.user) {
    res.json({
      authenticated: false,
      user: null,
    });
    return;
  }
  res.json({
    authenticated: true,
    user: req.user,
  });
}
