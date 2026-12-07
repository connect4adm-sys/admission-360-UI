import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { ENV } from './env.mjs';
import { hashPassword } from './auth.mjs';
import { resetDbHandleForTests, getDb } from './db.mjs';

export const ROLES = {
  super_admin: {
    label: 'Super Admin',
    description: 'Complete control over education data, content, system configuration, backups, and admin users.',
    permissions: ['*']
  },
  content_admin: {
    label: 'Content Admin',
    description: 'Manage blogs, website pages, media library, footer, navigation, redirects, and content settings.',
    permissions: [
      'dashboard:read', 'analytics:read', 'leads:read', 'ollie:read',
      'blogs:read', 'blogs:write', 'blogs:publish', 'blogs:delete',
      'pages:read', 'pages:write', 'pages:publish',
      'media:read', 'media:write', 'media:delete',
      'footer:read', 'footer:write', 'footer:publish',
      'settings:read', 'settings:content',
      'redirects:read', 'redirects:write', 'redirects:delete',
      'publish:run'
    ]
  },
  education_data_admin: {
    label: 'Education Data Admin',
    description: 'Manage colleges, universities, courses, exams, admissions, fees, scholarships, careers, taxonomies, and bulk imports.',
    permissions: [
      'dashboard:read', 'ollie:read', 'quality:read',
      'edu:read', 'edu:write', 'edu:publish', 'edu:delete',
      'taxonomy:read', 'taxonomy:write',
      'import:run', 'export:run',
      'media:read', 'media:write',
      'redirects:read', 'publish:run'
    ]
  },
  reviewer: {
    label: 'Reviewer',
    description: 'Verify records, review data quality alerts, inspect audit logs, and approve publishing.',
    permissions: [
      'dashboard:read', 'quality:read', 'audit:read', 'ollie:read',
      'edu:read', 'edu:verify', 'edu:publish',
      'blogs:read', 'blogs:publish',
      'pages:read', 'pages:publish',
      'media:read', 'redirects:read', 'publish:run'
    ]
  },
  read_only: {
    label: 'Read Only',
    description: 'View analytics, education records, blogs, audit logs, and reports without modifying data.',
    permissions: [
      'dashboard:read', 'analytics:read', 'leads:read', 'ollie:read', 'quality:read',
      'edu:read', 'taxonomy:read', 'blogs:read', 'pages:read', 'media:read',
      'footer:read', 'settings:read', 'redirects:read', 'audit:read', 'export:run'
    ]
  }
};

export function hasPermission(role, permission) {
  const def = ROLES[role];
  if (!def) return false;
  if (def.permissions.includes('*')) return true;
  if (def.permissions.includes(permission)) return true;
  const [scope] = String(permission || '').split(':');
  return def.permissions.includes(`${scope}:*`);
}

export function requirePermission(session, res, permission) {
  const role = session?.role || 'read_only';
  if (!hasPermission(role, permission)) {
    res.writeHead(403, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: `Permission denied: requires ${permission}` }));
    return false;
  }
  return true;
}

export function getRolePermissions(role) {
  return ROLES[role]?.permissions || [];
}

export function recordAudit(db, session, opts = {}) {
  try {
    const now = Date.now();
    db.prepare(`
      INSERT INTO audit_logs (
        actor_id, actor_username, actor_role, action, entity_type,
        entity_id, entity_label, before_json, after_json, meta_json, ip_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      session?.user_id || null,
      String(session?.username || opts.actorUsername || 'admin'),
      String(session?.role || opts.actorRole || 'super_admin'),
      String(opts.action || 'update'),
      String(opts.entityType || 'system'),
      String(opts.entityId ?? ''),
      String(opts.entityLabel || '').slice(0, 180),
      opts.before !== undefined ? JSON.stringify(opts.before).slice(0, 64000) : null,
      opts.after !== undefined ? JSON.stringify(opts.after).slice(0, 64000) : null,
      opts.meta !== undefined ? JSON.stringify(opts.meta).slice(0, 16000) : null,
      String(session?.ip_hash || opts.ipHash || ''),
      now
    );
  } catch { }
}

export function listAuditLogs(db, query = {}) {
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(10, parseInt(query.pageSize || '25', 10) || 25));
  const where = [];
  const params = [];
  if (query.entityType && query.entityType !== 'All') {
    where.push('entity_type = ?');
    params.push(String(query.entityType));
  }
  if (query.action && query.action !== 'All') {
    where.push('action = ?');
    params.push(String(query.action));
  }
  if (query.actor) {
    where.push('LOWER(actor_username) LIKE ?');
    params.push(`%${String(query.actor).trim().toLowerCase()}%`);
  }
  if (query.search) {
    const s = `%${String(query.search).trim().toLowerCase()}%`;
    where.push('(LOWER(entity_label) LIKE ? OR LOWER(entity_id) LIKE ? OR LOWER(action) LIKE ?)');
    params.push(s, s, s);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS c FROM audit_logs ${whereSql}`).get(...params).c;
  const rows = db.prepare(`
    SELECT id, actor_id, actor_username, actor_role, action, entity_type, entity_id,
           entity_label, before_json, after_json, meta_json, created_at
    FROM audit_logs ${whereSql}
    ORDER BY id DESC
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, (page - 1) * pageSize);

  return {
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    logs: rows
  };
}

export function saveEntityVersion(db, entityType, entityId, snapshot, summary = 'Updated', actorName = 'admin') {
  const last = db.prepare('SELECT COALESCE(MAX(version_num), 0) AS v FROM entity_versions WHERE entity_type = ? AND entity_id = ?').get(entityType, entityId);
  const nextVer = (last?.v || 0) + 1;
  db.prepare(`
    INSERT INTO entity_versions (entity_type, entity_id, version_num, snapshot_json, summary, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(entityType, entityId, nextVer, JSON.stringify(snapshot), String(summary).slice(0, 180), actorName, Date.now());
  db.prepare(`
    DELETE FROM entity_versions WHERE entity_type = ? AND entity_id = ? AND id NOT IN (
      SELECT id FROM entity_versions WHERE entity_type = ? AND entity_id = ? ORDER BY id DESC LIMIT 25
    )
  `).run(entityType, entityId, entityType, entityId);
}

export function listEntityVersions(db, entityType, entityId) {
  return db.prepare(`
    SELECT id, entity_type, entity_id, version_num, summary, created_by, created_at
    FROM entity_versions
    WHERE entity_type = ? AND entity_id = ?
    ORDER BY id DESC LIMIT 25
  `).all(entityType, entityId);
}

export function getEntityVersion(db, entityType, entityId, versionId) {
  return db.prepare(`
    SELECT * FROM entity_versions WHERE entity_type = ? AND entity_id = ? AND id = ?
  `).get(entityType, entityId, versionId);
}

/* ==================== ADMIN USER MANAGEMENT ==================== */

export function listAdminUsers(db) {
  return db.prepare(`
    SELECT id, username, email, display_name, role, is_active, last_login_at, created_at, updated_at
    FROM admin_users
    ORDER BY id ASC
  `).all().map(u => ({
    ...u,
    is_active: Boolean(u.is_active),
    roleLabel: ROLES[u.role]?.label || u.role
  }));
}

export function createAdminUser(db, input = {}) {
  const username = String(input.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
  const displayName = String(input.display_name || input.displayName || username).trim().slice(0, 80);
  const email = String(input.email || '').trim().slice(0, 120);
  const role = Object.keys(ROLES).includes(input.role) ? input.role : 'read_only';
  const password = String(input.password || '');

  if (username.length < 3 || username.length > 40) {
    return { ok: false, error: 'Username must be 3–40 characters (letters, digits, ., _, -).' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }
  const dup = db.prepare('SELECT id FROM admin_users WHERE username = ?').get(username);
  if (dup) return { ok: false, error: `Username "${username}" already exists.` };

  const now = Date.now();
  const res = db.prepare(`
    INSERT INTO admin_users (username, email, display_name, role, password_hash, is_active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, 1, ?, ?)
  `).run(username, email, displayName, role, hashPassword(password), now, now);

  const user = db.prepare('SELECT id, username, email, display_name, role, is_active, last_login_at, created_at, updated_at FROM admin_users WHERE id = ?')
    .get(Number(res.lastInsertRowid));
  return { ok: true, user };
}

export function updateAdminUser(db, id, input = {}, currentUserId = null) {
  const existing = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(id);
  if (!existing) return { ok: false, status: 404, error: 'Admin user not found.' };

  const nextRole = input.role !== undefined ? (Object.keys(ROLES).includes(input.role) ? input.role : null) : existing.role;
  if (!nextRole) return { ok: false, status: 400, error: 'Invalid role specified.' };

  const nextActive = input.is_active !== undefined ? (input.is_active ? 1 : 0) : existing.is_active;
  if (id === currentUserId && (!nextActive || nextRole !== 'super_admin')) {
    return { ok: false, status: 400, error: 'You cannot deactivate or downgrade your own active Super Admin account.' };
  }

  // Ensure at least 1 active super_admin always remains
  if ((existing.role === 'super_admin' && nextRole !== 'super_admin') || (existing.is_active && !nextActive && existing.role === 'super_admin')) {
    const remaining = db.prepare(`SELECT COUNT(*) AS c FROM admin_users WHERE role = 'super_admin' AND is_active = 1 AND id != ?`).get(id).c;
    if (remaining === 0) {
      return { ok: false, status: 400, error: 'At least one active Super Admin account must remain.' };
    }
  }

  const displayName = String(input.display_name ?? input.displayName ?? existing.display_name).trim().slice(0, 80) || existing.display_name;
  const email = String(input.email ?? existing.email).trim().slice(0, 120);
  let pwHash = existing.password_hash;
  if (input.password && String(input.password).length > 0) {
    if (String(input.password).length < 8) {
      return { ok: false, status: 400, error: 'New password must be at least 8 characters.' };
    }
    pwHash = hashPassword(String(input.password));
  }

  const now = Date.now();
  db.prepare(`
    UPDATE admin_users
    SET email = ?, display_name = ?, role = ?, is_active = ?, password_hash = ?, updated_at = ?
    WHERE id = ?
  `).run(email, displayName, nextRole, nextActive, pwHash, now, id);

  if (existing.username === 'superadmin' && pwHash !== existing.password_hash) {
    db.prepare('UPDATE admin_config SET password_hash = ?, password_must_rotate = 0, updated_at = ? WHERE id = 1').run(pwHash, now);
  }
  if (!nextActive || nextRole !== existing.role) {
    db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').run(id);
  }

  const updated = db.prepare('SELECT id, username, email, display_name, role, is_active, last_login_at, created_at, updated_at FROM admin_users WHERE id = ?').get(id);
  return { ok: true, user: updated };
}

/* ==================== BACKUP & RESTORE ==================== */

export function getBackupDir() {
  const dir = path.join(path.dirname(ENV.DB_PATH), 'backups');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function listDbBackups() {
  const dir = getBackupDir();
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.sqlite'))
    .map(e => {
      const full = path.join(dir, e.name);
      const st = fs.statSync(full);
      return { filename: e.name, sizeBytes: st.size, createdAt: st.mtimeMs };
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function createDbBackup(db, prefix = 'manual') {
  const dir = getBackupDir();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const cleanPrefix = String(prefix || 'manual').replace(/[^a-zA-Z0-9_-]/g, '');
  const filename = `a360-${cleanPrefix}-${stamp}.sqlite`;
  const target = path.join(dir, filename);
  const escaped = target.replace(/\\/g, '/').replace(/'/g, "''");
  db.exec(`VACUUM INTO '${escaped}';`);

  // Verify integrity of newly written backup snapshot
  const checkDb = new DatabaseSync(target, { readOnly: true });
  let integrity = 'error';
  try {
    const row = checkDb.prepare('PRAGMA integrity_check').get();
    integrity = row?.integrity_check || 'unknown';
  } finally {
    checkDb.close();
  }
  if (integrity !== 'ok') {
    try { fs.unlinkSync(target); } catch { }
    throw new Error(`Backup integrity check failed: ${integrity}`);
  }
  const st = fs.statSync(target);
  return { filename, sizeBytes: st.size, integrity, createdAt: st.mtimeMs };
}

export function restoreDbBackup(db, filename) {
  if (!filename || /[\\/]/.test(filename) || !filename.endsWith('.sqlite')) {
    return { ok: false, error: 'Invalid backup filename.' };
  }
  const dir = getBackupDir();
  const sourcePath = path.join(dir, filename);
  if (!fs.existsSync(sourcePath)) {
    return { ok: false, error: 'Backup file not found.' };
  }

  // Verify backup integrity before touching production database
  const testDb = new DatabaseSync(sourcePath, { readOnly: true });
  let integrity = 'error';
  try {
    integrity = testDb.prepare('PRAGMA integrity_check').get()?.integrity_check || 'error';
  } finally {
    testDb.close();
  }
  if (integrity !== 'ok') {
    return { ok: false, error: `Selected backup failed integrity check (${integrity}).` };
  }

  // Create pre-restore safety snapshot before swapping files
  const safety = createDbBackup(db, 'pre-restore');
  const dbPath = ENV.DB_PATH;
  resetDbHandleForTests();

  try {
    for (const suffix of ['-wal', '-shm']) {
      if (fs.existsSync(dbPath + suffix)) fs.unlinkSync(dbPath + suffix);
    }
    fs.copyFileSync(sourcePath, dbPath);
    const fresh = getDb();
    const tablesCount = fresh.prepare(`SELECT COUNT(*) AS c FROM sqlite_master WHERE type='table'`).get().c;
    return { ok: true, restoredFrom: filename, safetySnapshot: safety.filename, tablesCount };
  } catch (err) {
    getDb();
    return { ok: false, error: err.message || 'Failed to restore backup file.' };
  }
}
