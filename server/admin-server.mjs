import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';
import { ENV, ROOT_DIR, SERVER_DIR } from './env.mjs';
import { getDb } from './db.mjs';
import {
  authenticateAdminCredentials,
  applyAdminSecurityHeaders,
  buildSessionCookie,
  changeAdminPassword,
  checkLoginRateLimit,
  clearLoginFailures,
  createSession,
  getAuthenticatedSession,
  hashToken,
  parseCookies,
  recordLoginFailure,
  requireAdminAuth,
  revokeOtherSessions,
  revokeSession,
  SESSION_COOKIE_NAME,
  verifyPassword
} from './auth.mjs';
import {
  createDbBackup,
  getRolePermissions,
  hasPermission,
  listAdminUsers,
  listAuditLogs,
  listDbBackups,
  recordAudit,
  requirePermission,
  restoreDbBackup,
  ROLES,
  createAdminUser,
  updateAdminUser
} from './rbac.mjs';
import {
  bulkEntityAction,
  connectRelation,
  createRedirectSafe,
  deleteOrArchiveEntity,
  disconnectRelation,
  duplicateEntity,
  getDataQualityReport,
  getEntity,
  getPlatformDashboard,
  listEntities,
  listExamVersions,
  lookupEntities,
  restoreSavedEntityVersion,
  saveEntity,
  saveExamVersion
} from './edu-crud.mjs';
import {
  exportEntitiesData,
  getBackgroundJob,
  getJobErrorReportCsv,
  listBackgroundJobs,
  previewImport,
  retryImportJob,
  runBulkImportSyncOrAsync
} from './bulk-io.mjs';
import {
  deleteMediaAsset,
  deleteRedirect,
  getAllSiteSettings,
  getMediaUsage,
  getWebsitePage,
  listMediaAssets,
  listRedirects,
  listWebsitePages,
  restoreWebsitePageVersion,
  saveSiteSetting,
  saveWebsitePage,
  updateMediaMeta,
  uploadMediaAsset
} from './media-cms.mjs';
import {
  buildDynamicSitemapXml,
  buildOllieKbFromDb,
  renderDynamicEntityPage,
  syncPublishedPlatform
} from './sync-engine.mjs';
import { handlePublicCompareFromDb, handlePublicEduRoute } from './public-api.mjs';
import { extractClientIp, hashIp, resolveIpLocation } from './geo.mjs';
import {
  getAcquisitionReport,
  getLiveMetrics,
  getLocationsReport,
  getOverviewMetrics,
  getPagesAndSections,
  ingestBatch,
  resolveDateRange,
  runRetentionCleanup
} from './analytics.mjs';
import { createLead, exportLeads, getLead, listLeads, updateLead } from './leads.mjs';
import { getOllieInsights, ingestOllieSignals } from './ollie-intel.mjs';
import {
  bulkUpdatePosts,
  deletePost,
  getFooterState,
  getPost,
  listPosts,
  listRevisions,
  promoteScheduledPosts,
  publishFooter,
  restoreFooterVersion,
  restoreRevision,
  saveBlogImage,
  saveFooterDraft,
  savePost,
  syncPublicBlogs
} from './cms.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

let compareBundleCache = { mtimeMs: 0, payload: null, byId: new Map() };

function getCompareDataset() {
  const filePath = path.join(ROOT_DIR, 'assets/data/compare-profiles.json');
  if (!fs.existsSync(filePath)) return null;
  const st = fs.statSync(filePath);
  if (compareBundleCache.payload && compareBundleCache.mtimeMs === st.mtimeMs) {
    return compareBundleCache;
  }
  const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const byId = new Map((parsed.colleges || []).map(c => [c.id, c]));
  compareBundleCache = { mtimeMs: st.mtimeMs, payload: parsed, byId };
  return compareBundleCache;
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readBodyBuffer(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  const buf = await readBodyBuffer(req, maxBytes);
  if (!buf.length) return {};
  return JSON.parse(buf.toString('utf8'));
}

function serveStaticFile(res, fullPath, isAdminAsset = false) {
  if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) return false;
  const ext = path.extname(fullPath).toLowerCase();
  if (isAdminAsset) applyAdminSecurityHeaders(res);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(fullPath).pipe(res);
  return true;
}

export function createAdminServer() {
  getDb();

  const scheduler = setInterval(() => {
    try {
      const sdb = getDb();
      if (promoteScheduledPosts(sdb) > 0) syncPublicBlogs(sdb);
    } catch { }
  }, 60000);
  if (scheduler.unref) scheduler.unref();

  const server = http.createServer(async (req, res) => {
    try {
      const db = getDb();
      const urlObj = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
      const pathname = decodeURIComponent(urlObj.pathname);
      const query = Object.fromEntries(urlObj.searchParams.entries());
      const method = (req.method || 'GET').toUpperCase();
      const adminPrefix = ENV.ADMIN_ROUTE_PREFIX;

      /* ==================== 1. HIDDEN ADMIN UI ==================== */
      if (pathname === adminPrefix || pathname === `${adminPrefix}/`) {
        applyAdminSecurityHeaders(res);
        const uiHtml = fs.readFileSync(path.join(SERVER_DIR, 'admin-ui', 'index.html'), 'utf8')
          .replace(/__ADMIN_PREFIX__/g, adminPrefix);
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(uiHtml);
        return;
      }
      if (pathname.startsWith(`${adminPrefix}/assets/`)) {
        const assetRel = path.normalize(pathname.slice(`${adminPrefix}/assets/`.length));
        if (assetRel.includes('..')) { sendJson(res, 403, { error: 'Forbidden' }); return; }
        const full = path.join(SERVER_DIR, 'admin-ui', assetRel);
        if (serveStaticFile(res, full, true)) return;
        applyAdminSecurityHeaders(res);
        sendJson(res, 404, { error: 'Admin asset not found' });
        return;
      }

      /* ==================== 2. PUBLIC TRACKING, LEADS & FOOTER API ==================== */
      if (pathname === '/api/public/tracking-config' && method === 'GET') {
        const cfg = db.prepare('SELECT tracking_enabled, consent_required, heartbeat_seconds, live_active_seconds, reporting_timezone FROM admin_config WHERE id = 1').get();
        sendJson(res, 200, {
          enabled: Boolean(cfg?.tracking_enabled ?? 1),
          consentRequired: Boolean(cfg?.consent_required ?? 1),
          heartbeatSeconds: cfg?.heartbeat_seconds || 25,
          liveActiveSeconds: cfg?.live_active_seconds || 60,
          timezone: cfg?.reporting_timezone || 'Asia/Kolkata'
        });
        return;
      }

      if (pathname === '/api/public/footer' && method === 'GET') {
        const st = getFooterState(db);
        sendJson(res, 200, { versionId: st.published?.id || 1, config: st.published?.config || {} });
        return;
      }

      if (pathname === '/api/public/compare' && method === 'GET') {
        if (handlePublicCompareFromDb(db, query, res)) return;
        const ds = getCompareDataset();
        if (!ds || !ds.payload) {
          sendJson(res, 503, { ok: false, error: 'Comparison dataset unavailable' });
          return;
        }
        res.setHeader('Cache-Control', 'public, max-age=300');
        if (query.list === '1') {
          const summary = (ds.payload.colleges || []).map(c => ({
            id: c.id,
            name: c.basic.name,
            short: c.basic.short,
            city: c.basic.city,
            state: c.basic.state,
            stream: c.programmes.stream,
            type: c.basic.type,
            fees: c.fees.annualDisplay
          }));
          sendJson(res, 200, {
            ok: true,
            limit: 3,
            totalDirectory: summary.length,
            source: 'first-party-api',
            colleges: summary
          });
          return;
        }
        const rawIds = String(query.ids || '')
          .split(',')
          .map(s => s.trim().toLowerCase())
          .filter(Boolean);
        const deduped = [];
        const invalidIds = [];
        const seen = new Set();
        for (const id of rawIds) {
          if (seen.has(id)) continue;
          seen.add(id);
          if (ds.byId.has(id)) {
            if (deduped.length < 3) deduped.push(ds.byId.get(id));
          } else {
            invalidIds.push(id);
          }
        }
        sendJson(res, 200, {
          ok: true,
          limit: 3,
          colleges: deduped,
          invalidIds,
          totalDirectory: ds.payload.total || ds.byId.size,
          methodologyNote: ds.payload.methodologyNote,
          source: 'first-party-api'
        });
        return;
      }

      if (pathname.startsWith('/api/public/') && method === 'GET') {
        if (handlePublicEduRoute(db, pathname, query, res)) return;
      }

      if (pathname === '/api/public/events' && method === 'POST') {
        const body = await readJsonBody(req, 512 * 1024);
        const cfg = db.prepare('SELECT geo_mode FROM admin_config WHERE id = 1').get();
        const geo = await resolveIpLocation(req, cfg?.geo_mode || ENV.GEO_LOOKUP_MODE);
        const result = ingestBatch(db, req, body, geo);
        sendJson(res, 200, { ok: true, ...result });
        return;
      }

      if (pathname === '/api/public/ollie-signals' && method === 'POST') {
        const body = await readJsonBody(req, 64 * 1024);
        const cfg = db.prepare('SELECT geo_mode FROM admin_config WHERE id = 1').get();
        const geo = await resolveIpLocation(req, cfg?.geo_mode || ENV.GEO_LOOKUP_MODE);
        const result = ingestOllieSignals(db, req, body, geo);
        if (!result.ok) {
          sendJson(res, result.status || 400, { ok: false, error: result.error });
          return;
        }
        sendJson(res, 200, result);
        return;
      }

      if (pathname === '/api/public/leads' && method === 'POST') {
        const body = await readJsonBody(req, 256 * 1024);
        const cfg = db.prepare('SELECT geo_mode FROM admin_config WHERE id = 1').get();
        const geo = await resolveIpLocation(req, cfg?.geo_mode || ENV.GEO_LOOKUP_MODE);
        const out = createLead(db, req, body, geo);
        if (!out.ok) {
          sendJson(res, out.status || 400, { ok: false, error: out.error });
          return;
        }
        sendJson(res, 201, { ok: true, leadId: out.leadId, duplicateSuppressed: Boolean(out.duplicateSuppressed) });
        return;
      }

      /* ==================== 3. ADMIN AUTH ENDPOINTS ==================== */
      if (pathname === '/api/admin/auth/login' && method === 'POST') {
        applyAdminSecurityHeaders(res);
        const ipHash = hashIp(extractClientIp(req));
        const limit = checkLoginRateLimit(db, ipHash);
        if (!limit.allowed) {
          res.setHeader('Retry-After', String(limit.retryAfterSec));
          sendJson(res, 429, { error: `Too many failed attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minutes.`, retryAfterSec: limit.retryAfterSec });
          return;
        }
        const body = await readJsonBody(req, 64 * 1024);
        const cfg = db.prepare('SELECT password_hash, password_must_rotate FROM admin_config WHERE id = 1').get();
        const authRes = authenticateAdminCredentials(db, body?.username || '', body?.password || '');
        if (!authRes) {
          const fail = recordLoginFailure(db, ipHash);
          recordAudit(db, { username: body?.username || 'unknown', role: 'anonymous', ip_hash: ipHash }, { action: 'login_failed', entityType: 'auth' });
          sendJson(res, 401, {
            error: fail.locked ? 'Too many failed attempts. Temporarily locked for 15 minutes.' : 'Invalid username or password.',
            attempts: fail.attempts,
            locked: fail.locked,
            retryAfterSec: fail.retryAfterSec
          });
          return;
        }
        clearLoginFailures(db, ipHash);
        const sess = createSession(db, req, ipHash, authRes.user);
        recordAudit(db, { user_id: sess.userId, username: sess.username, role: sess.role, ip_hash: ipHash }, { action: 'login_success', entityType: 'auth' });
        res.setHeader('Set-Cookie', buildSessionCookie(req, sess.rawToken));
        sendJson(res, 200, {
          ok: true,
          username: sess.username,
          role: sess.role,
          passwordMustRotate: Boolean(cfg?.password_must_rotate) && sess.username === 'superadmin',
          expiresAt: sess.expiresAt
        });
        return;
      }

      if (pathname === '/api/admin/auth/logout' && method === 'POST') {
        applyAdminSecurityHeaders(res);
        revokeSession(db, req);
        res.setHeader('Set-Cookie', buildSessionCookie(req, '', 0));
        sendJson(res, 200, { ok: true });
        return;
      }

      /* ==================== 4. AUTHENTICATED ADMIN APIS ==================== */
      if (pathname.startsWith('/api/admin/')) {
        const session = requireAdminAuth(db, req, res);
        if (!session) return;

        const cfgRow = db.prepare('SELECT * FROM admin_config WHERE id = 1').get();
        const tz = cfgRow?.reporting_timezone || 'Asia/Kolkata';

        if (pathname === '/api/admin/auth/me' && method === 'GET') {
          const role = session.role || 'super_admin';
          sendJson(res, 200, {
            authenticated: true,
            userId: session.user_id || null,
            username: session.username || 'superadmin',
            role,
            roleLabel: ROLES[role]?.label || role,
            permissions: getRolePermissions(role),
            passwordMustRotate: Boolean(cfgRow.password_must_rotate) && (session.username || 'superadmin') === 'superadmin',
            expiresAt: session.expires_at,
            timezone: tz
          });
          return;
        }

        if (pathname === '/api/admin/auth/password' && method === 'POST') {
          const body = await readJsonBody(req);
          const out = changeAdminPassword(db, body?.currentPassword || '', body?.newPassword || '', session.token_hash, session.user_id || null);
          if (!out.ok) { sendJson(res, 400, { error: out.error }); return; }
          recordAudit(db, session, { action: 'password_change', entityType: 'auth' });
          sendJson(res, 200, { ok: true });
          return;
        }

        if (pathname === '/api/admin/auth/sessions' && method === 'GET') {
          const list = db.prepare('SELECT token_hash, user_agent, created_at, last_seen_at, expires_at FROM admin_sessions ORDER BY last_seen_at DESC').all()
            .map(s => ({ isCurrent: s.token_hash === session.token_hash, userAgent: s.user_agent, createdAt: s.created_at, lastSeenAt: s.last_seen_at, expiresAt: s.expires_at }));
          sendJson(res, 200, { sessions: list });
          return;
        }

        if (pathname === '/api/admin/auth/revoke-others' && method === 'POST') {
          const revoked = revokeOtherSessions(db, session.token_hash);
          sendJson(res, 200, { ok: true, revoked });
          return;
        }

        if (pathname === '/api/admin/overview' && method === 'GET') {
          const range = resolveDateRange(query, tz);
          sendJson(res, 200, getOverviewMetrics(db, range));
          return;
        }

        if (pathname === '/api/admin/live' && method === 'GET') {
          sendJson(res, 200, getLiveMetrics(db));
          return;
        }

        if (pathname === '/api/admin/live/stream' && method === 'GET') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache, no-store',
            'Connection': 'keep-alive',
            'X-Robots-Tag': 'noindex, nofollow'
          });
          const push = () => res.write(`data: ${JSON.stringify(getLiveMetrics(db))}\n\n`);
          push();
          const timer = setInterval(push, 4000);
          req.on('close', () => clearInterval(timer));
          return;
        }

        if (pathname === '/api/admin/pages' && method === 'GET') {
          const range = resolveDateRange(query, tz);
          sendJson(res, 200, getPagesAndSections(db, range));
          return;
        }

        if (pathname === '/api/admin/locations' && method === 'GET') {
          const range = resolveDateRange(query, tz);
          sendJson(res, 200, getLocationsReport(db, range, query));
          return;
        }

        if (pathname === '/api/admin/acquisition' && method === 'GET') {
          const range = resolveDateRange(query, tz);
          sendJson(res, 200, getAcquisitionReport(db, range, query.attribution || 'last', query.source || ''));
          return;
        }

        if (pathname === '/api/admin/ollie/insights' && method === 'GET') {
          const range = resolveDateRange(query, tz);
          sendJson(res, 200, getOllieInsights(db, range, query));
          return;
        }

        if (pathname === '/api/admin/leads/export' && method === 'GET') {
          if (!requirePermission(session, res, 'leads:read')) return;
          const range = query.startDate ? { startDate: query.startDate, endDate: query.endDate || query.startDate } : resolveDateRange(query, tz);
          const exp = exportLeads(db, { ...query, startDate: range.startDate, endDate: range.endDate }, query.format || 'csv');
          res.writeHead(200, {
            'Content-Type': exp.contentType,
            'Content-Disposition': `attachment; filename="${exp.filename}"`
          });
          res.end(exp.body);
          return;
        }

        if (pathname === '/api/admin/leads' && method === 'GET') {
          if (!requirePermission(session, res, 'leads:read')) return;
          const range = query.allDates === '1' ? {} : resolveDateRange(query, tz);
          sendJson(res, 200, listLeads(db, { ...query, startDate: range.startDate, endDate: range.endDate }));
          return;
        }

        const leadMatch = pathname.match(/^\/api\/admin\/leads\/(\d+)$/);
        if (leadMatch) {
          const id = parseInt(leadMatch[1], 10);
          if (method === 'GET') {
            if (!requirePermission(session, res, 'leads:read')) return;
            const row = getLead(db, id);
            if (!row) { sendJson(res, 404, { error: 'Lead not found' }); return; }
            sendJson(res, 200, { lead: row });
            return;
          }
          if (method === 'PATCH') {
            if (!requirePermission(session, res, 'leads:write')) return;
            const body = await readJsonBody(req);
            const row = updateLead(db, id, body);
            if (!row) { sendJson(res, 404, { error: 'Lead not found' }); return; }
            sendJson(res, 200, { ok: true, lead: row });
            return;
          }
        }

        /* ----- BLOG CMS APIS ----- */
        if (pathname === '/api/admin/blogs' && method === 'GET') {
          if (!requirePermission(session, res, 'blogs:read')) return;
          sendJson(res, 200, listPosts(db, query));
          return;
        }
        if (pathname === '/api/admin/blogs' && method === 'POST') {
          const body = await readJsonBody(req, 3 * 1024 * 1024);
          if (!requirePermission(session, res, body.status === 'published' ? 'blogs:publish' : 'blogs:write')) return;
          const out = savePost(db, body, null);
          sendJson(res, out.ok ? 201 : (out.status || 400), out);
          return;
        }
        if (pathname === '/api/admin/blogs/bulk' && method === 'POST') {
          const body = await readJsonBody(req);
          if (!requirePermission(session, res, body.status === 'published' ? 'blogs:publish' : 'blogs:write')) return;
          sendJson(res, 200, bulkUpdatePosts(db, body));
          return;
        }
        const blogRevMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)\/revisions$/);
        if (blogRevMatch && method === 'GET') {
          if (!requirePermission(session, res, 'blogs:read')) return;
          sendJson(res, 200, { revisions: listRevisions(db, parseInt(blogRevMatch[1], 10)) });
          return;
        }
        const blogRestoreMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)\/restore\/(\d+)$/);
        if (blogRestoreMatch && method === 'POST') {
          if (!requirePermission(session, res, 'blogs:write')) return;
          const out = restoreRevision(db, parseInt(blogRestoreMatch[1], 10), parseInt(blogRestoreMatch[2], 10));
          if (!out || !out.ok) { sendJson(res, 404, { error: 'Revision not found' }); return; }
          sendJson(res, 200, out);
          return;
        }
        const blogItemMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)$/);
        if (blogItemMatch) {
          const id = parseInt(blogItemMatch[1], 10);
          if (method === 'GET') {
            if (!requirePermission(session, res, 'blogs:read')) return;
            const post = getPost(db, id);
            if (!post) { sendJson(res, 404, { error: 'Article not found' }); return; }
            sendJson(res, 200, { post });
            return;
          }
          if (method === 'PUT') {
            const body = await readJsonBody(req, 3 * 1024 * 1024);
            const perm = body.status === 'published' ? 'blogs:publish' : 'blogs:write';
            if (!requirePermission(session, res, perm)) return;
            const out = savePost(db, body, id);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
          if (method === 'DELETE') {
            if (!requirePermission(session, res, 'blogs:delete')) return;
            const ok = deletePost(db, id);
            sendJson(res, ok ? 200 : 404, { ok });
            return;
          }
        }

        if (pathname === '/api/admin/uploads' && method === 'POST') {
          if (!requirePermission(session, res, 'media:write')) return;
          const body = await readJsonBody(req, 8 * 1024 * 1024);
          const b64 = String(body?.dataUrl || '').replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
          const buf = Buffer.from(b64, 'base64');
          const out = saveBlogImage(buf, body?.filename || 'image');
          sendJson(res, out.ok ? 201 : 400, out);
          return;
        }

        /* ----- FOOTER CMS APIS ----- */
        if (pathname === '/api/admin/footer' && method === 'GET') {
          if (!requirePermission(session, res, 'footer:read')) return;
          sendJson(res, 200, getFooterState(db));
          return;
        }
        if (pathname === '/api/admin/footer/draft' && method === 'POST') {
          if (!requirePermission(session, res, 'footer:write')) return;
          const body = await readJsonBody(req);
          sendJson(res, 200, saveFooterDraft(db, body?.config || body, body?.note));
          return;
        }
        if (pathname === '/api/admin/footer/publish' && method === 'POST') {
          if (!requirePermission(session, res, 'footer:publish')) return;
          const body = await readJsonBody(req);
          sendJson(res, 200, publishFooter(db, body?.config || body, body?.note));
          return;
        }
        const footRestMatch = pathname.match(/^\/api\/admin\/footer\/restore\/(\d+)$/);
        if (footRestMatch && method === 'POST') {
          const body = await readJsonBody(req);
          if (!requirePermission(session, res, body?.publish ? 'footer:publish' : 'footer:write')) return;
          const out = restoreFooterVersion(db, parseInt(footRestMatch[1], 10), Boolean(body?.publish));
          if (!out) { sendJson(res, 404, { error: 'Footer version not found' }); return; }
          sendJson(res, 200, out);
          return;
        }

        /* ----- CENTRALIZED PLATFORM, EDU CRUD, RELATIONS, JOBS, MEDIA, PAGES, RBAC & SYNC ----- */
        if (pathname === '/api/admin/platform/dashboard' && method === 'GET') {
          if (!requirePermission(session, res, 'dashboard:read')) return;
          sendJson(res, 200, getPlatformDashboard(db));
          return;
        }
        if (pathname === '/api/admin/platform/quality' && method === 'GET') {
          if (!requirePermission(session, res, 'quality:read')) return;
          sendJson(res, 200, getDataQualityReport(db, query));
          return;
        }
        if (pathname === '/api/admin/edu/lookup' && method === 'GET') {
          if (!requirePermission(session, res, 'edu:read')) return;
          sendJson(res, 200, lookupEntities(db, query));
          return;
        }
        if (pathname === '/api/admin/edu/relations') {
          if (method === 'POST') {
            if (!requirePermission(session, res, 'edu:write')) return;
            const body = await readJsonBody(req);
            const out = connectRelation(db, body.relationType, body.leftId, body.rightId, body, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
          if (method === 'DELETE') {
            if (!requirePermission(session, res, 'edu:write')) return;
            const body = await readJsonBody(req);
            const out = disconnectRelation(db, body.relationType, body.leftId, body.rightId, body, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
        }
        const examVerM = pathname.match(/^\/api\/admin\/edu\/exams\/(\d+)\/versions$/);
        if (examVerM) {
          const eid = parseInt(examVerM[1], 10);
          if (method === 'GET') {
            if (!requirePermission(session, res, 'edu:read')) return;
            sendJson(res, 200, { versions: listExamVersions(db, eid) });
            return;
          }
          if (method === 'POST') {
            if (!requirePermission(session, res, 'edu:write')) return;
            const body = await readJsonBody(req);
            const out = saveExamVersion(db, eid, body, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
        }
        const eduBulkM = pathname.match(/^\/api\/admin\/edu\/([a-z]+)\/bulk$/);
        if (eduBulkM && method === 'POST') {
          const ent = eduBulkM[1];
          const body = await readJsonBody(req);
          const perm = body.action === 'delete' ? 'edu:delete' : (['publish', 'unpublish'].includes(body.action) ? 'edu:publish' : (body.action === 'set_verification' ? 'edu:verify' : 'edu:write'));
          if (!requirePermission(session, res, perm)) return;
          const out = bulkEntityAction(db, ent, body, session);
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        const eduDupM = pathname.match(/^\/api\/admin\/edu\/([a-z]+)\/(\d+)\/duplicate$/);
        if (eduDupM && method === 'POST') {
          if (!requirePermission(session, res, 'edu:write')) return;
          const out = duplicateEntity(db, eduDupM[1], parseInt(eduDupM[2], 10), session);
          sendJson(res, out.ok ? 201 : (out.status || 400), out);
          return;
        }
        const eduRestoreM = pathname.match(/^\/api\/admin\/edu\/([a-z]+)\/(\d+)\/restore\/(\d+)$/);
        if (eduRestoreM && method === 'POST') {
          if (!requirePermission(session, res, 'edu:write')) return;
          const out = restoreSavedEntityVersion(db, eduRestoreM[1], parseInt(eduRestoreM[2], 10), parseInt(eduRestoreM[3], 10), session);
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        const eduItemM = pathname.match(/^\/api\/admin\/edu\/([a-z]+)\/(\d+)$/);
        if (eduItemM) {
          const ent = eduItemM[1];
          const id = parseInt(eduItemM[2], 10);
          if (method === 'GET') {
            if (!requirePermission(session, res, 'edu:read')) return;
            const item = getEntity(db, ent, id);
            if (!item) { sendJson(res, 404, { error: 'Record not found' }); return; }
            sendJson(res, 200, { item });
            return;
          }
          if (method === 'PUT') {
            const body = await readJsonBody(req, 3 * 1024 * 1024);
            const perm = body.status === 'published' ? 'edu:publish' : (body.verification_status && !body.name && !body.title ? 'edu:verify' : 'edu:write');
            const allowed = hasPermission(session.role, perm) || (perm === 'edu:verify' && hasPermission(session.role, 'edu:write'));
            if (!allowed) { requirePermission(session, res, perm); return; }
            const out = saveEntity(db, ent, body, id, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
          if (method === 'DELETE') {
            if (!requirePermission(session, res, 'edu:delete')) return;
            const out = deleteOrArchiveEntity(db, ent, id, { hardDelete: query.hard === '1' }, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
        }
        const eduListM = pathname.match(/^\/api\/admin\/edu\/([a-z]+)$/);
        if (eduListM) {
          const ent = eduListM[1];
          if (method === 'GET') {
            const perm = ent === 'taxonomies' ? 'taxonomy:read' : 'edu:read';
            if (!requirePermission(session, res, perm)) return;
            const out = listEntities(db, ent, query);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
          if (method === 'POST') {
            const body = await readJsonBody(req, 3 * 1024 * 1024);
            const perm = ent === 'taxonomies' ? 'taxonomy:write' : 'edu:write';
            if (!requirePermission(session, res, perm)) return;
            const out = saveEntity(db, ent, body, null, session);
            sendJson(res, out.ok ? 201 : (out.status || 400), out);
            return;
          }
        }

        /* ----- BULK IMPORT, EXPORT & BACKGROUND JOBS ----- */
        if (pathname === '/api/admin/jobs' && method === 'GET') {
          if (!hasPermission(session.role, 'import:run') && !hasPermission(session.role, 'dashboard:read')) {
            requirePermission(session, res, 'dashboard:read');
            return;
          }
          sendJson(res, 200, { jobs: listBackgroundJobs(db, query.limit) });
          return;
        }
        if (pathname === '/api/admin/jobs/import/preview' && method === 'POST') {
          if (!requirePermission(session, res, 'import:run')) return;
          const body = await readJsonBody(req, 25 * 1024 * 1024);
          const out = previewImport(db, body);
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        if (pathname === '/api/admin/jobs/import/execute' && method === 'POST') {
          if (!requirePermission(session, res, 'import:run')) return;
          const body = await readJsonBody(req, 25 * 1024 * 1024);
          const out = await runBulkImportSyncOrAsync(db, body, session, { asyncBg: Boolean(body.async) });
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        const jobErrM = pathname.match(/^\/api\/admin\/jobs\/(\d+)\/errors\.csv$/);
        if (jobErrM && method === 'GET') {
          if (!requirePermission(session, res, 'import:run')) return;
          const csv = getJobErrorReportCsv(db, parseInt(jobErrM[1], 10));
          if (!csv) { sendJson(res, 404, { error: 'Job not found' }); return; }
          res.writeHead(200, { 'Content-Type': csv.contentType, 'Content-Disposition': `attachment; filename="${csv.filename}"` });
          res.end(csv.body);
          return;
        }
        const jobRetryM = pathname.match(/^\/api\/admin\/jobs\/(\d+)\/retry$/);
        if (jobRetryM && method === 'POST') {
          if (!requirePermission(session, res, 'import:run')) return;
          const out = await retryImportJob(db, parseInt(jobRetryM[1], 10), session);
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        const jobItemM = pathname.match(/^\/api\/admin\/jobs\/(\d+)$/);
        if (jobItemM && method === 'GET') {
          if (!requirePermission(session, res, 'dashboard:read')) return;
          const job = getBackgroundJob(db, parseInt(jobItemM[1], 10));
          if (!job) { sendJson(res, 404, { error: 'Job not found' }); return; }
          sendJson(res, 200, { job });
          return;
        }
        const expM = pathname.match(/^\/api\/admin\/jobs\/export\/([a-z]+)$/);
        if (expM && method === 'GET') {
          if (!requirePermission(session, res, 'export:run')) return;
          const ids = query.ids ? String(query.ids).split(',').filter(Boolean) : [];
          const out = exportEntitiesData(db, { entity: expM[1], format: query.format || 'csv', ids, filters: query });
          if (!out.ok) { sendJson(res, out.status || 400, out); return; }
          res.writeHead(200, { 'Content-Type': out.contentType, 'Content-Disposition': `attachment; filename="${out.filename}"` });
          res.end(out.body);
          return;
        }

        /* ----- MEDIA LIBRARY ----- */
        if (pathname === '/api/admin/media' && method === 'GET') {
          if (!requirePermission(session, res, 'media:read')) return;
          sendJson(res, 200, listMediaAssets(db, query));
          return;
        }
        if (pathname === '/api/admin/media' && method === 'POST') {
          if (!requirePermission(session, res, 'media:write')) return;
          const body = await readJsonBody(req, 10 * 1024 * 1024);
          const out = uploadMediaAsset(db, body, session);
          sendJson(res, out.ok ? 201 : (out.status || 400), out);
          return;
        }
        const mediaUsageM = pathname.match(/^\/api\/admin\/media\/(\d+)\/usage$/);
        if (mediaUsageM && method === 'GET') {
          if (!requirePermission(session, res, 'media:read')) return;
          const row = db.prepare('SELECT file_path FROM media_assets WHERE id = ?').get(parseInt(mediaUsageM[1], 10));
          if (!row) { sendJson(res, 404, { error: 'Media asset not found' }); return; }
          sendJson(res, 200, { filePath: row.file_path, usage: getMediaUsage(db, row.file_path) });
          return;
        }
        const mediaItemM = pathname.match(/^\/api\/admin\/media\/(\d+)$/);
        if (mediaItemM) {
          const mid = parseInt(mediaItemM[1], 10);
          if (method === 'PATCH') {
            if (!requirePermission(session, res, 'media:write')) return;
            const body = await readJsonBody(req);
            const out = updateMediaMeta(db, mid, body, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
          if (method === 'DELETE') {
            if (!requirePermission(session, res, 'media:delete')) return;
            const out = deleteMediaAsset(db, mid, { force: query.force === '1' }, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
        }

        /* ----- WEBSITE PAGES CMS ----- */
        if (pathname === '/api/admin/website-pages' && method === 'GET') {
          if (!requirePermission(session, res, 'pages:read')) return;
          sendJson(res, 200, { pages: listWebsitePages(db) });
          return;
        }
        if (pathname === '/api/admin/website-pages' && method === 'POST') {
          if (!requirePermission(session, res, 'pages:write')) return;
          const body = await readJsonBody(req, 3 * 1024 * 1024);
          const out = saveWebsitePage(db, body, null, session);
          sendJson(res, out.ok ? 201 : (out.status || 400), out);
          return;
        }
        const wpRestM = pathname.match(/^\/api\/admin\/website-pages\/(\d+)\/restore\/(\d+)$/);
        if (wpRestM && method === 'POST') {
          if (!requirePermission(session, res, 'pages:write')) return;
          const out = restoreWebsitePageVersion(db, parseInt(wpRestM[1], 10), parseInt(wpRestM[2], 10), session);
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        const wpItemM = pathname.match(/^\/api\/admin\/website-pages\/(\d+)$/);
        if (wpItemM) {
          const pid = parseInt(wpItemM[1], 10);
          if (method === 'GET') {
            if (!requirePermission(session, res, 'pages:read')) return;
            const page = getWebsitePage(db, pid);
            if (!page) { sendJson(res, 404, { error: 'Page not found' }); return; }
            sendJson(res, 200, { page });
            return;
          }
          if (method === 'PUT') {
            if (!requirePermission(session, res, 'pages:write')) return;
            const body = await readJsonBody(req, 3 * 1024 * 1024);
            const out = saveWebsitePage(db, body, pid, session);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
        }

        /* ----- SITE SETTINGS, REDIRECTS, RBAC USERS, AUDIT LOGS, PUBLISH & SYSTEM HEALTH ----- */
        if (pathname === '/api/admin/site-settings' && method === 'GET') {
          if (!requirePermission(session, res, 'settings:read')) return;
          sendJson(res, 200, { settings: getAllSiteSettings(db) });
          return;
        }
        const setKeyM = pathname.match(/^\/api\/admin\/site-settings\/([a-z0-9_-]+)$/i);
        if (setKeyM && method === 'PUT') {
          if (!requirePermission(session, res, 'settings:content')) return;
          const body = await readJsonBody(req);
          const out = saveSiteSetting(db, setKeyM[1], body, session);
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        if (pathname === '/api/admin/redirects' && method === 'GET') {
          if (!requirePermission(session, res, 'redirects:read')) return;
          sendJson(res, 200, { redirects: listRedirects(db, query) });
          return;
        }
        if (pathname === '/api/admin/redirects' && method === 'POST') {
          if (!requirePermission(session, res, 'redirects:write')) return;
          const body = await readJsonBody(req);
          const out = createRedirectSafe(db, body.fromPath, body.toPath, body.entityType || 'manual', null, session.username);
          if (out.ok) recordAudit(db, session, { action: 'create_redirect', entityType: 'url_redirects', entityLabel: `${out.fromPath} -> ${out.toPath}` });
          sendJson(res, out.ok ? 201 : 400, out);
          return;
        }
        const redirDelM = pathname.match(/^\/api\/admin\/redirects\/(\d+)$/);
        if (redirDelM && method === 'DELETE') {
          if (!requirePermission(session, res, 'redirects:delete')) return;
          const ok = deleteRedirect(db, parseInt(redirDelM[1], 10), session);
          sendJson(res, ok ? 200 : 404, { ok });
          return;
        }
        if (pathname === '/api/admin/users' && method === 'GET') {
          if (!requirePermission(session, res, 'users:read')) return;
          sendJson(res, 200, { roles: ROLES, users: listAdminUsers(db) });
          return;
        }
        if (pathname === '/api/admin/users' && method === 'POST') {
          if (!requirePermission(session, res, 'users:write')) return;
          const body = await readJsonBody(req);
          const out = createAdminUser(db, body);
          if (out.ok) recordAudit(db, session, { action: 'create_user', entityType: 'admin_users', entityId: out.user.id, entityLabel: `${out.user.username} (${out.user.role})` });
          sendJson(res, out.ok ? 201 : 400, out);
          return;
        }
        const usrM = pathname.match(/^\/api\/admin\/users\/(\d+)$/);
        if (usrM && method === 'PUT') {
          if (!requirePermission(session, res, 'users:write')) return;
          const body = await readJsonBody(req);
          const out = updateAdminUser(db, parseInt(usrM[1], 10), body, session.user_id || null);
          if (out.ok) recordAudit(db, session, { action: 'update_user', entityType: 'admin_users', entityId: out.user.id, entityLabel: `${out.user.username} (${out.user.role})` });
          sendJson(res, out.ok ? 200 : (out.status || 400), out);
          return;
        }
        if (pathname === '/api/admin/audit-logs' && method === 'GET') {
          if (!requirePermission(session, res, 'audit:read')) return;
          sendJson(res, 200, listAuditLogs(db, query));
          return;
        }
        if (pathname === '/api/admin/publish/sync' && method === 'POST') {
          if (!requirePermission(session, res, 'publish:run')) return;
          const out = syncPublishedPlatform(db, { trigger: 'manual', actorName: session.username || 'admin', session });
          sendJson(res, out.ok ? 200 : 500, out);
          return;
        }
        if (pathname === '/api/admin/publish/history' && method === 'GET') {
          if (!requirePermission(session, res, 'dashboard:read')) return;
          const history = db.prepare('SELECT * FROM publish_events ORDER BY id DESC LIMIT 30').all();
          sendJson(res, 200, { history });
          return;
        }
        if (pathname === '/api/admin/ollie/kb-status' && method === 'GET') {
          if (!requirePermission(session, res, 'ollie:read')) return;
          const kb = buildOllieKbFromDb(db);
          sendJson(res, 200, {
            generatedAt: kb.generatedAt,
            counts: {
              colleges: kb.colleges.length,
              universities: kb.universities.length,
              courses: kb.courses.length,
              exams: kb.exams.length,
              scholarships: kb.scholarships.length,
              admissions: kb.admissions.length,
              blogs: kb.blogs.length
            }
          });
          return;
        }
        if (pathname === '/api/admin/system/health' && method === 'GET') {
          if (!requirePermission(session, res, 'dashboard:read')) return;
          const dbStat = fs.existsSync(ENV.DB_PATH) ? fs.statSync(ENV.DB_PATH).size : 0;
          const integrity = db.prepare('PRAGMA integrity_check').get()?.integrity_check || 'unknown';
          const backups = listDbBackups();
          const lastSync = db.prepare('SELECT * FROM publish_events ORDER BY id DESC LIMIT 1').get() || null;
          const recentJobs = listBackgroundJobs(db, 10);
          sendJson(res, 200, {
            uptimeSeconds: Math.round(process.uptime()),
            nodeVersion: process.version,
            dbSizeBytes: dbStat,
            dbIntegrity: integrity,
            backupsCount: backups.length,
            latestBackup: backups[0] || null,
            lastPublishSync: lastSync,
            recentJobs
          });
          return;
        }
        if (pathname === '/api/admin/system/backups' && method === 'GET') {
          if (!requirePermission(session, res, 'system:backup')) return;
          sendJson(res, 200, { backups: listDbBackups() });
          return;
        }
        if (pathname === '/api/admin/system/backup' && method === 'POST') {
          if (!requirePermission(session, res, 'system:backup')) return;
          const b = createDbBackup(db, 'manual');
          recordAudit(db, session, { action: 'create_backup', entityType: 'system', entityLabel: b.filename });
          sendJson(res, 201, { ok: true, backup: b, backups: listDbBackups() });
          return;
        }
        if (pathname === '/api/admin/system/restore' && method === 'POST') {
          if (!requirePermission(session, res, 'system:restore')) return;
          const body = await readJsonBody(req);
          const out = restoreDbBackup(db, body?.filename || '');
          if (out.ok) {
            try { recordAudit(getDb(), session, { action: 'restore_backup', entityType: 'system', entityLabel: out.restoredFrom }); } catch { }
          }
          sendJson(res, out.ok ? 200 : 400, out);
          return;
        }

        /* ----- TRACKING SETTINGS & MAINTENANCE ----- */
        if (pathname === '/api/admin/settings' && method === 'GET') {
          if (!requirePermission(session, res, 'settings:read')) return;
          sendJson(res, 200, {
            reportingTimezone: cfgRow.reporting_timezone,
            liveActiveSeconds: cfgRow.live_active_seconds,
            retentionDays: cfgRow.retention_days,
            trackingEnabled: Boolean(cfgRow.tracking_enabled),
            consentRequired: Boolean(cfgRow.consent_required),
            heartbeatSeconds: cfgRow.heartbeat_seconds,
            geoMode: cfgRow.geo_mode,
            passwordMustRotate: Boolean(cfgRow.password_must_rotate),
            hiddenAdminPrefix: ENV.ADMIN_ROUTE_PREFIX
          });
          return;
        }
        if (pathname === '/api/admin/settings' && method === 'PUT') {
          if (!requirePermission(session, res, 'system:settings')) return;
          const b = await readJsonBody(req);
          const nextTz = String(b.reportingTimezone || cfgRow.reporting_timezone).slice(0, 50);
          const nextLive = Math.min(600, Math.max(15, parseInt(b.liveActiveSeconds ?? cfgRow.live_active_seconds, 10) || 60));
          const nextRet = Math.min(1825, Math.max(7, parseInt(b.retentionDays ?? cfgRow.retention_days, 10) || 180));
          const nextTrack = b.trackingEnabled === undefined ? cfgRow.tracking_enabled : (b.trackingEnabled ? 1 : 0);
          const nextConsent = b.consentRequired === undefined ? cfgRow.consent_required : (b.consentRequired ? 1 : 0);
          const nextHb = Math.min(120, Math.max(10, parseInt(b.heartbeatSeconds ?? cfgRow.heartbeat_seconds, 10) || 25));
          const nextGeo = ['headers_then_ipwho', 'headers_only'].includes(b.geoMode) ? b.geoMode : cfgRow.geo_mode;
          db.prepare(`
            UPDATE admin_config SET
              reporting_timezone = ?, live_active_seconds = ?, retention_days = ?,
              tracking_enabled = ?, consent_required = ?, heartbeat_seconds = ?,
              geo_mode = ?, updated_at = ?
            WHERE id = 1
          `).run(nextTz, nextLive, nextRet, nextTrack, nextConsent, nextHb, nextGeo, Date.now());
          sendJson(res, 200, { ok: true });
          return;
        }
        if (pathname === '/api/admin/maintenance/cleanup' && method === 'POST') {
          if (!requirePermission(session, res, 'system:settings')) return;
          sendJson(res, 200, { ok: true, ...runRetentionCleanup(db) });
          return;
        }

        sendJson(res, 404, { error: 'Unknown admin API route' });
        return;
      }

      /* ==================== 5. PUBLIC STATIC + DYNAMIC WEBSITE ==================== */
      if (pathname === '/sitemap.xml' && method === 'GET') {
        const xml = buildDynamicSitemapXml(db);
        res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
        res.end(xml);
        return;
      }

      // Check permanent / temporary redirects from slug changes or SEO manager
      const redirRow = db.prepare('SELECT to_path, http_status FROM url_redirects WHERE from_path IN (?, ?) AND is_active = 1 LIMIT 1')
        .get(pathname, pathname.endsWith('/') ? pathname.slice(0, -1) : `${pathname}/`);
      if (redirRow && redirRow.to_path !== pathname) {
        res.writeHead(redirRow.http_status || 301, { Location: redirRow.to_path });
        res.end();
        return;
      }

      const rel = pathname.replace(/^\/+/, '');
      if (/^(server|scripts|\.git|docs)\b/i.test(rel) || /\.env/i.test(rel) || rel === '.htaccess') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }

      // If static URL belongs to an entity explicitly marked unpublished/archived in DB, hide it publicly
      const dynMatch = pathname.match(/^\/(colleges|universities|courses|exams|scholarships|careers)\/([^/]+)\/?$/);
      if (dynMatch) {
        const [, entType, entSlug] = dynMatch;
        const tbl = entType;
        const dbRow = db.prepare(`SELECT status, deleted_at FROM ${tbl} WHERE slug = ? LIMIT 1`).get(entSlug);
        if (dbRow && (dbRow.status !== 'published' || dbRow.deleted_at !== null)) {
          const notFound = path.join(ROOT_DIR, '404.html');
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
          if (fs.existsSync(notFound)) fs.createReadStream(notFound).pipe(res);
          else res.end('404 Not Found');
          return;
        }
      }

      let candidate = path.join(ROOT_DIR, rel);
      if (pathname.endsWith('/')) candidate = path.join(candidate, 'index.html');
      else if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) candidate = path.join(candidate, 'index.html');

      if (!candidate.startsWith(ROOT_DIR)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        return;
      }

      if (serveStaticFile(res, candidate, false)) return;

      // Dynamic SSR Fallback for Admin-Created Published Entities (/colleges/:slug/, /universities/:slug/, etc.)
      if (dynMatch) {
        const html = renderDynamicEntityPage(db, dynMatch[1], dynMatch[2]);
        if (html) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(html);
          return;
        }
      }

      const notFoundHtml = path.join(ROOT_DIR, '404.html');
      if (fs.existsSync(notFoundHtml)) {
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        fs.createReadStream(notFoundHtml).pipe(res);
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      }
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Internal server error' }));
    }
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('admin-server.mjs')) {
  const srv = createAdminServer();
  srv.listen(ENV.PORT, ENV.HOST, () => {
    console.log(`Admission-360 server listening at http://${ENV.HOST}:${ENV.PORT} (admin route configured via ADMIN_ROUTE_PREFIX)`);
  });
}
