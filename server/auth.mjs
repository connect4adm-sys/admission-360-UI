import crypto from 'node:crypto';
import { ENV } from './env.mjs';

const SESSION_COOKIE_NAME = 'a360_admin_sid';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const LOCKOUT_MAX_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

export function hashPassword(password, saltHex = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), saltHex, 64).toString('hex');
  return `scrypt$${saltHex}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, saltHex, hashHex] = parts;
  const candidate = crypto.scryptSync(String(password), saltHex, 64);
  const target = Buffer.from(hashHex, 'hex');
  if (candidate.length !== target.length) return false;
  return crypto.timingSafeEqual(candidate, target);
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken || '')).digest('hex');
}

export function ensureInitialAdminPassword(db) {
  const row = db.prepare('SELECT id, password_hash FROM admin_config WHERE id = 1').get();
  if (row) return;
  if (!ENV.ADMIN_INITIAL_PASSWORD) {
    throw new Error('ADMIN_INITIAL_PASSWORD must be configured on first boot inside server/.env or process environment.');
  }
  const now = Date.now();
  db.prepare(`
    INSERT INTO admin_config (
      id, password_hash, password_must_rotate, reporting_timezone,
      live_active_seconds, retention_days, tracking_enabled, consent_required,
      heartbeat_seconds, geo_mode, updated_at
    ) VALUES (1, ?, 1, ?, ?, ?, 1, 1, 25, ?, ?)
  `).run(
    hashPassword(ENV.ADMIN_INITIAL_PASSWORD),
    ENV.REPORTING_TIMEZONE,
    ENV.LIVE_ACTIVE_SECONDS,
    ENV.RETENTION_DAYS,
    ENV.GEO_LOOKUP_MODE,
    now
  );
}

export function parseCookies(req) {
  const out = {};
  const raw = req.headers?.cookie || '';
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function isHttpsRequest(req) {
  if (ENV.COOKIE_SECURE === 'true') return true;
  if (ENV.COOKIE_SECURE === 'false') return false;
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return proto.includes('https') || Boolean(req.socket?.encrypted);
}

export function buildSessionCookie(req, rawToken, maxAgeSec = Math.floor(SESSION_TTL_MS / 1000)) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.max(0, maxAgeSec)}`
  ];
  if (isHttpsRequest(req)) parts.push('Secure');
  return parts.join('; ');
}

export function applyAdminSecurityHeaders(res) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

export function checkLoginRateLimit(db, ipHash) {
  const now = Date.now();
  const row = db.prepare('SELECT attempts, first_attempt_at, locked_until FROM login_attempts WHERE ip_hash = ?').get(ipHash);
  if (!row) return { allowed: true, retryAfterSec: 0 };
  if (row.locked_until > now) {
    return { allowed: false, retryAfterSec: Math.ceil((row.locked_until - now) / 1000) };
  }
  if (now - row.first_attempt_at > LOCKOUT_WINDOW_MS) {
    db.prepare('DELETE FROM login_attempts WHERE ip_hash = ?').run(ipHash);
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(db, ipHash) {
  const now = Date.now();
  const row = db.prepare('SELECT attempts, first_attempt_at FROM login_attempts WHERE ip_hash = ?').get(ipHash);
  if (!row || now - row.first_attempt_at > LOCKOUT_WINDOW_MS) {
    db.prepare('INSERT OR REPLACE INTO login_attempts (ip_hash, attempts, first_attempt_at, locked_until) VALUES (?, 1, ?, 0)').run(ipHash, now);
    return { attempts: 1, locked: false, retryAfterSec: 0 };
  }
  const nextAttempts = row.attempts + 1;
  const lockedUntil = nextAttempts >= LOCKOUT_MAX_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : 0;
  db.prepare('UPDATE login_attempts SET attempts = ?, locked_until = ? WHERE ip_hash = ?').run(nextAttempts, lockedUntil, ipHash);
  return {
    attempts: nextAttempts,
    locked: lockedUntil > 0,
    retryAfterSec: lockedUntil > 0 ? Math.ceil(LOCKOUT_WINDOW_MS / 1000) : 0
  };
}

export function clearLoginFailures(db, ipHash) {
  db.prepare('DELETE FROM login_attempts WHERE ip_hash = ?').run(ipHash);
}

export function createSession(db, req, ipHash, user = null) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const ua = String(req.headers['user-agent'] || 'Unknown').slice(0, 180);
  const userId = user?.id || null;
  const username = user?.username || 'superadmin';
  const role = user?.role || 'super_admin';

  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
  db.prepare(`
    INSERT INTO admin_sessions (token_hash, ip_hash, user_agent, created_at, last_seen_at, expires_at, user_id, username, role)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(tokenHash, ipHash, ua, now, now, expiresAt, userId, username, role);

  if (userId) {
    try {
      db.prepare('UPDATE admin_users SET last_login_at = ? WHERE id = ?').run(now, userId);
    } catch { }
  }

  return { rawToken, tokenHash, expiresAt, userId, username, role };
}

export function authenticateAdminCredentials(db, usernameRaw, password) {
  const username = String(usernameRaw || '').trim().toLowerCase();
  if (username) {
    const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
    if (!user || !user.is_active) return null;
    if (!verifyPassword(password, user.password_hash)) return null;
    return { user, usedConfigFallback: false };
  }
  const superUser = db.prepare(`SELECT * FROM admin_users WHERE username = 'superadmin' AND is_active = 1`).get();
  if (superUser && verifyPassword(password, superUser.password_hash)) {
    return { user: superUser, usedConfigFallback: false };
  }
  const cfg = db.prepare('SELECT password_hash, password_must_rotate FROM admin_config WHERE id = 1').get();
  if (cfg && verifyPassword(password, cfg.password_hash)) {
    return {
      user: superUser || { id: null, username: 'superadmin', role: 'super_admin', display_name: 'Primary Super Admin' },
      usedConfigFallback: true
    };
  }
  return null;
}

export function getAuthenticatedSession(db, req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const sess = db.prepare('SELECT * FROM admin_sessions WHERE token_hash = ?').get(tokenHash);
  if (!sess) return null;
  if (sess.expires_at <= now) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  if (now - sess.last_seen_at > 60000) {
    db.prepare('UPDATE admin_sessions SET last_seen_at = ? WHERE token_hash = ?').run(now, tokenHash);
  }
  return sess;
}

export function revokeSession(db, req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (rawToken) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(rawToken));
  }
}

export function revokeOtherSessions(db, keepTokenHash) {
  const res = db.prepare('DELETE FROM admin_sessions WHERE token_hash != ?').run(keepTokenHash);
  return res.changes || 0;
}

export function changeAdminPassword(db, currentPassword, newPassword, keepTokenHash, userId = null) {
  const user = userId ? db.prepare('SELECT * FROM admin_users WHERE id = ?').get(userId) : null;
  const cfg = db.prepare('SELECT password_hash FROM admin_config WHERE id = 1').get();
  const currentHash = user ? user.password_hash : cfg?.password_hash;
  if (!currentHash || !verifyPassword(currentPassword, currentHash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const cleanNew = String(newPassword || '');
  if (cleanNew.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters long.' };
  }
  if (cleanNew === currentPassword) {
    return { ok: false, error: 'Choose a new password different from the current password.' };
  }
  const nextHash = hashPassword(cleanNew);
  const now = Date.now();
  if (user) {
    db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?').run(nextHash, now, user.id);
  }
  if (!user || user.username === 'superadmin') {
    db.prepare('UPDATE admin_config SET password_hash = ?, password_must_rotate = 0, updated_at = ? WHERE id = 1')
      .run(nextHash, now);
  }
  db.prepare('DELETE FROM admin_sessions WHERE token_hash != ?').run(keepTokenHash);
  return { ok: true };
}

export function requireAdminAuth(db, req, res) {
  applyAdminSecurityHeaders(res);
  const session = getAuthenticatedSession(db, req);
  if (!session) {
    res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Authentication required' }));
    return null;
  }
  return session;
}

export { SESSION_COOKIE_NAME };
