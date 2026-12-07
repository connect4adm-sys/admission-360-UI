import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ENV, ROOT_DIR } from './env.mjs';
import { slugify, createRedirectSafe } from './edu-crud.mjs';
import { recordAudit, saveEntityVersion, listEntityVersions, getEntityVersion } from './rbac.mjs';

/* ==================== CENTRAL MEDIA LIBRARY ==================== */

export function listMediaAssets(db, query = {}) {
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(10, parseInt(query.pageSize || '30', 10) || 30));
  const where = [];
  const params = [];
  if (query.category && query.category !== 'All') {
    where.push('category = ?');
    params.push(String(query.category));
  }
  if (query.search) {
    const q = `%${String(query.search).trim().toLowerCase()}%`;
    where.push('(LOWER(filename) LIKE ? OR LOWER(alt_text) LIKE ? OR LOWER(caption) LIKE ? OR LOWER(file_path) LIKE ?)');
    params.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = db.prepare(`SELECT COUNT(*) AS c FROM media_assets ${whereSql}`).get(...params).c;
  const items = db.prepare(`SELECT * FROM media_assets ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...params, pageSize, (page - 1) * pageSize);
  const cats = db.prepare('SELECT category, COUNT(*) AS count FROM media_assets GROUP BY category ORDER BY category ASC').all();
  return {
    ok: true,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    categories: cats,
    items
  };
}

export function getMediaUsage(db, filePath) {
  const clean = String(filePath || '').trim();
  const refs = [];
  if (!clean) return refs;
  const like = `%${clean}%`;

  db.prepare('SELECT id, name, status FROM colleges WHERE deleted_at IS NULL AND (logo_url LIKE ? OR cover_image LIKE ? OR og_image LIKE ?)').all(like, like, like)
    .forEach(r => refs.push({ entityType: 'colleges', id: r.id, label: r.name, status: r.status }));
  db.prepare('SELECT id, name, status FROM universities WHERE deleted_at IS NULL AND (logo_url LIKE ? OR cover_image LIKE ? OR og_image LIKE ?)').all(like, like, like)
    .forEach(r => refs.push({ entityType: 'universities', id: r.id, label: r.name, status: r.status }));
  db.prepare('SELECT id, title, status FROM blog_posts WHERE featured_image LIKE ? OR og_image LIKE ? OR content_html LIKE ?').all(like, like, like)
    .forEach(r => refs.push({ entityType: 'blogs', id: r.id, label: r.title, status: r.status }));
  db.prepare('SELECT id, page_key, title, status FROM website_pages WHERE og_image LIKE ? OR hero_json LIKE ? OR sections_json LIKE ?').all(like, like, like)
    .forEach(r => refs.push({ entityType: 'website_pages', id: r.id, label: r.title, status: r.status }));
  db.prepare('SELECT setting_key FROM site_settings WHERE value_json LIKE ?').all(like)
    .forEach(r => refs.push({ entityType: 'site_settings', id: r.setting_key, label: `Setting: ${r.setting_key}`, status: 'published' }));

  return refs;
}

function detectImageExt(buffer, filename = '') {
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) return { ext: '.png', mime: 'image/png' };
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) return { ext: '.jpg', mime: 'image/jpeg' };
  if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') return { ext: '.webp', mime: 'image/webp' };
  const head = buffer.slice(0, 256).toString('utf8');
  if (/\.svg$/i.test(filename) && /<svg\b/i.test(head) && !/<script\b/i.test(buffer.toString('utf8'))) return { ext: '.svg', mime: 'image/svg+xml' };
  return null;
}

export function uploadMediaAsset(db, input = {}, session = null) {
  let buf = input.buffer;
  if (!buf && input.dataUrl) {
    const rawB64 = String(input.dataUrl).replace(/^data:[^;]+;base64,/, '');
    buf = Buffer.from(rawB64, 'base64');
  }
  if (!Buffer.isBuffer(buf) || buf.length === 0 || buf.length > 6 * 1024 * 1024) {
    return { ok: false, status: 400, error: 'Image must be non-empty and under 6 MB.' };
  }
  const detected = detectImageExt(buf, input.filename || '');
  if (!detected) {
    return { ok: false, status: 400, error: 'Unsupported format. Upload PNG, JPEG, WebP, or safe SVG.' };
  }

  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  const actor = session?.username || 'admin';
  const now = Date.now();
  const category = slugify(input.category || 'general') || 'general';
  const altText = String(input.altText ?? input.alt_text ?? '').trim().slice(0, 200);
  const caption = String(input.caption ?? '').trim().slice(0, 300);

  if (input.replaceId) {
    const existing = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(parseInt(input.replaceId, 10));
    if (!existing) return { ok: false, status: 404, error: 'Media asset to replace not found.' };
    const absPath = path.join(ROOT_DIR, existing.file_path);
    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    fs.writeFileSync(absPath, buf);
    db.prepare(`
      UPDATE media_assets SET mime_type = ?, size_bytes = ?, sha256 = ?, alt_text = COALESCE(NULLIF(?, ''), alt_text), caption = COALESCE(NULLIF(?, ''), caption), updated_at = ?
      WHERE id = ?
    `).run(detected.mime, buf.length, hash, altText, caption, now, existing.id);
    const updated = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(existing.id);
    recordAudit(db, session, { action: 'replace_media', entityType: 'media_assets', entityId: existing.id, entityLabel: existing.file_path });
    return { ok: true, asset: updated };
  }

  // Deduplicate identical file uploads
  const dup = db.prepare('SELECT * FROM media_assets WHERE sha256 = ?').get(hash);
  if (dup && !input.allowDuplicate) {
    return { ok: true, deduplicated: true, asset: dup };
  }

  const baseName = slugify(path.basename(input.filename || 'upload', path.extname(input.filename || ''))) || 'asset';
  const fileName = `${baseName}-${crypto.randomBytes(4).toString('hex')}${detected.ext}`;
  const relPath = `assets/img/${category}/${fileName}`;
  const absOut = path.join(ROOT_DIR, relPath);
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(absOut, buf);

  const res = db.prepare(`
    INSERT INTO media_assets (file_path, filename, category, mime_type, size_bytes, sha256, alt_text, caption, uploaded_by, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(relPath, fileName, category, detected.mime, buf.length, hash, altText || baseName.replace(/-/g, ' '), caption, actor, now, now);

  const asset = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(Number(res.lastInsertRowid));
  recordAudit(db, session, { action: 'upload_media', entityType: 'media_assets', entityId: asset.id, entityLabel: asset.file_path });
  return { ok: true, asset };
}

export function updateMediaMeta(db, id, input = {}, session = null) {
  const existing = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
  if (!existing) return { ok: false, status: 404, error: 'Media asset not found.' };
  const altText = String(input.alt_text ?? input.altText ?? existing.alt_text).trim().slice(0, 200);
  const caption = String(input.caption ?? existing.caption).trim().slice(0, 300);
  const category = slugify(input.category || existing.category) || existing.category;
  db.prepare('UPDATE media_assets SET alt_text = ?, caption = ?, category = ?, updated_at = ? WHERE id = ?')
    .run(altText, caption, category, Date.now(), id);
  const updated = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
  recordAudit(db, session, { action: 'update_media', entityType: 'media_assets', entityId: id, entityLabel: existing.file_path });
  return { ok: true, asset: updated };
}

export function deleteMediaAsset(db, id, { force = false } = {}, session = null) {
  const existing = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id);
  if (!existing) return { ok: false, status: 404, error: 'Media asset not found.' };

  const usage = getMediaUsage(db, existing.file_path);
  const publishedRefs = usage.filter(u => u.status === 'published');
  if (publishedRefs.length > 0 && !force) {
    return {
      ok: false,
      status: 409,
      error: `Media "${existing.filename}" is referenced by ${publishedRefs.length} published item(s). Confirm force deletion or unlink first.`,
      usage
    };
  }
  const absPath = path.join(ROOT_DIR, existing.file_path);
  if (fs.existsSync(absPath)) {
    try { fs.unlinkSync(absPath); } catch { }
  }
  db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
  recordAudit(db, session, { action: 'delete_media', entityType: 'media_assets', entityId: id, entityLabel: existing.file_path, meta: { forced: Boolean(force), usageCount: usage.length } });
  return { ok: true, id };
}

/* ==================== WEBSITE PAGES & SECTIONS CMS ==================== */

export function listWebsitePages(db) {
  const pages = db.prepare('SELECT * FROM website_pages ORDER BY id ASC').all();
  return pages.map(p => ({
    ...p,
    hero: JSON.parse(p.hero_json || '{}'),
    sections: JSON.parse(p.sections_json || '[]'),
    banners: JSON.parse(p.banners_json || '[]'),
    ctas: JSON.parse(p.ctas_json || '[]'),
    featured: JSON.parse(p.featured_json || '{}'),
    faqs: JSON.parse(p.faqs_json || '[]'),
    internalLinks: JSON.parse(p.internal_links_json || '[]')
  }));
}

export function getWebsitePage(db, idOrKey) {
  const isNum = /^\d+$/.test(String(idOrKey));
  const row = isNum
    ? db.prepare('SELECT * FROM website_pages WHERE id = ?').get(parseInt(idOrKey, 10))
    : db.prepare('SELECT * FROM website_pages WHERE page_key = ?').get(String(idOrKey));
  if (!row) return null;
  return {
    ...row,
    hero: JSON.parse(row.hero_json || '{}'),
    sections: JSON.parse(row.sections_json || '[]'),
    banners: JSON.parse(row.banners_json || '[]'),
    ctas: JSON.parse(row.ctas_json || '[]'),
    featured: JSON.parse(row.featured_json || '{}'),
    faqs: JSON.parse(row.faqs_json || '[]'),
    internalLinks: JSON.parse(row.internal_links_json || '[]'),
    versions: listEntityVersions(db, 'website_pages', row.id)
  };
}

export function saveWebsitePage(db, input = {}, editId = null, session = null) {
  const actor = session?.username || 'admin';
  const existing = editId ? db.prepare('SELECT * FROM website_pages WHERE id = ?').get(editId) : null;
  if (editId && !existing) return { ok: false, status: 404, error: 'Website page not found.' };

  const title = String(input.title ?? existing?.title ?? '').trim().slice(0, 180);
  if (!title) return { ok: false, status: 400, error: 'Page title is required.' };
  const pageKey = slugify(input.page_key || existing?.page_key || title);
  const routePath = String(input.route_path || existing?.route_path || `/${pageKey}.html`).trim();
  const status = ['draft', 'published', 'archived'].includes(input.status) ? input.status : (existing?.status || 'published');
  const now = Date.now();

  const jsonOr = (val, fallback) => typeof val === 'string' ? val : JSON.stringify(val ?? fallback);
  const heroJson = input.hero !== undefined ? jsonOr(input.hero, {}) : (input.hero_json ?? existing?.hero_json ?? '{}');
  const sectionsJson = input.sections !== undefined ? jsonOr(input.sections, []) : (input.sections_json ?? existing?.sections_json ?? '[]');
  const bannersJson = input.banners !== undefined ? jsonOr(input.banners, []) : (input.banners_json ?? existing?.banners_json ?? '[]');
  const ctasJson = input.ctas !== undefined ? jsonOr(input.ctas, []) : (input.ctas_json ?? existing?.ctas_json ?? '[]');
  const featuredJson = input.featured !== undefined ? jsonOr(input.featured, {}) : (input.featured_json ?? existing?.featured_json ?? '{}');
  const faqsJson = input.faqs !== undefined ? jsonOr(input.faqs, []) : (input.faqs_json ?? existing?.faqs_json ?? '[]');
  const linksJson = input.internalLinks !== undefined ? jsonOr(input.internalLinks, []) : (input.internal_links_json ?? existing?.internal_links_json ?? '[]');

  let pageId = editId;
  if (!existing) {
    const res = db.prepare(`
      INSERT INTO website_pages (
        page_key, route_path, page_type, title, description, hero_json,
        sections_json, banners_json, ctas_json, featured_json, faqs_json,
        internal_links_json, seo_title, meta_description, canonical_url,
        og_image, schema_json, robots_index, status, updated_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '{}', ?, ?, ?, ?, ?)
    `).run(
      pageKey, routePath, String(input.page_type || 'landing'), title,
      String(input.description || ''), heroJson, sectionsJson, bannersJson,
      ctasJson, featuredJson, faqsJson, linksJson,
      String(input.seo_title || title), String(input.meta_description || input.description || ''),
      String(input.canonical_url || `${ENV.PUBLIC_SITE_URL}${routePath}`),
      String(input.og_image || 'assets/img/og-admission-360.jpg'),
      input.robots_index === 0 ? 0 : 1, status, actor, now, now
    );
    pageId = Number(res.lastInsertRowid);
  } else {
    db.prepare(`
      UPDATE website_pages SET
        title = ?, description = ?, hero_json = ?, sections_json = ?, banners_json = ?,
        ctas_json = ?, featured_json = ?, faqs_json = ?, internal_links_json = ?,
        seo_title = ?, meta_description = ?, canonical_url = ?, og_image = ?,
        robots_index = ?, status = ?, updated_by = ?, updated_at = ?
      WHERE id = ?
    `).run(
      title, String(input.description ?? existing.description), heroJson, sectionsJson, bannersJson,
      ctasJson, featuredJson, faqsJson, linksJson,
      String(input.seo_title ?? existing.seo_title),
      String(input.meta_description ?? existing.meta_description),
      String(input.canonical_url ?? existing.canonical_url),
      String(input.og_image ?? existing.og_image),
      input.robots_index !== undefined ? (input.robots_index ? 1 : 0) : existing.robots_index,
      status, actor, now, pageId
    );
  }

  const saved = db.prepare('SELECT * FROM website_pages WHERE id = ?').get(pageId);
  saveEntityVersion(db, 'website_pages', pageId, saved, input.versionSummary || 'Saved page update', actor);
  recordAudit(db, session, { action: existing ? 'update' : 'create', entityType: 'website_pages', entityId: pageId, entityLabel: saved.title });
  return { ok: true, page: getWebsitePage(db, pageId) };
}

export function restoreWebsitePageVersion(db, pageId, verId, session = null) {
  const ver = getEntityVersion(db, 'website_pages', pageId, verId);
  if (!ver) return { ok: false, status: 404, error: 'Page version not found.' };
  const snap = JSON.parse(ver.snapshot_json);
  return saveWebsitePage(db, { ...snap, versionSummary: `Restored v${ver.version_num}` }, pageId, session);
}

/* ==================== GLOBAL SITE SETTINGS ==================== */

export function getAllSiteSettings(db) {
  const rows = db.prepare('SELECT * FROM site_settings ORDER BY group_name, setting_key').all();
  const grouped = {};
  for (const r of rows) {
    grouped[r.setting_key] = {
      settingKey: r.setting_key,
      groupName: r.group_name,
      value: JSON.parse(r.value_json || '{}'),
      isPublic: Boolean(r.is_public),
      updatedBy: r.updated_by,
      updatedAt: r.updated_at
    };
  }
  return grouped;
}

export function getPublicSiteSettings(db) {
  const rows = db.prepare('SELECT setting_key, value_json FROM site_settings WHERE is_public = 1').all();
  const out = {};
  for (const r of rows) {
    out[r.setting_key] = JSON.parse(r.value_json || '{}');
  }
  return out;
}

export function saveSiteSetting(db, settingKey, input = {}, session = null) {
  const cleanKey = slugify(settingKey).replace(/-/g, '_');
  if (!cleanKey) return { ok: false, status: 400, error: 'Valid settingKey is required.' };
  const existing = db.prepare('SELECT * FROM site_settings WHERE setting_key = ?').get(cleanKey);
  const groupName = String(input.groupName ?? input.group_name ?? existing?.group_name ?? 'general').slice(0, 50);
  const isPublic = input.isPublic !== undefined ? (input.isPublic ? 1 : 0) : (existing ? existing.is_public : 1);
  const valObj = input.value !== undefined ? input.value : input;
  const valJson = typeof valObj === 'string' ? valObj : JSON.stringify(valObj);
  const now = Date.now();
  const actor = session?.username || 'admin';

  db.prepare(`
    INSERT INTO site_settings (setting_key, group_name, value_json, is_public, updated_by, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(setting_key) DO UPDATE SET
      group_name = excluded.group_name,
      value_json = excluded.value_json,
      is_public = excluded.is_public,
      updated_by = excluded.updated_by,
      updated_at = excluded.updated_at
  `).run(cleanKey, groupName, valJson, isPublic, actor, now);

  recordAudit(db, session, { action: 'update_setting', entityType: 'site_settings', entityId: cleanKey, entityLabel: cleanKey, before: existing ? JSON.parse(existing.value_json || '{}') : null, after: valObj });
  return { ok: true, settings: getAllSiteSettings(db) };
}

/* ==================== URL REDIRECTS ==================== */

export function listRedirects(db, query = {}) {
  const where = [];
  const params = [];
  if (query.search) {
    const q = `%${String(query.search).trim().toLowerCase()}%`;
    where.push('(LOWER(from_path) LIKE ? OR LOWER(to_path) LIKE ?)');
    params.push(q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  return db.prepare(`SELECT * FROM url_redirects ${whereSql} ORDER BY id DESC LIMIT 200`).all(...params);
}

export function deleteRedirect(db, id, session = null) {
  const existing = db.prepare('SELECT * FROM url_redirects WHERE id = ?').get(id);
  if (!existing) return false;
  db.prepare('DELETE FROM url_redirects WHERE id = ?').run(id);
  recordAudit(db, session, { action: 'delete_redirect', entityType: 'url_redirects', entityId: id, entityLabel: `${existing.from_path} -> ${existing.to_path}` });
  return true;
}

export { createRedirectSafe };
