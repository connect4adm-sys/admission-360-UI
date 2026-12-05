import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { URL } from 'node:url';
import { ENV, ROOT_DIR, SERVER_DIR } from './env.mjs';
import { getDb } from './db.mjs';
import {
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
  const db = getDb();

  const scheduler = setInterval(() => {
    try {
      if (promoteScheduledPosts(db) > 0) syncPublicBlogs(db);
    } catch { }
  }, 60000);
  if (scheduler.unref) scheduler.unref();

  const server = http.createServer(async (req, res) => {
    try {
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
        if (!cfg || !verifyPassword(body?.password || '', cfg.password_hash)) {
          const fail = recordLoginFailure(db, ipHash);
          sendJson(res, 401, {
            error: fail.locked ? 'Too many failed attempts. Temporarily locked for 15 minutes.' : 'Invalid password.',
            attempts: fail.attempts,
            locked: fail.locked,
            retryAfterSec: fail.retryAfterSec
          });
          return;
        }
        clearLoginFailures(db, ipHash);
        const sess = createSession(db, req, ipHash);
        res.setHeader('Set-Cookie', buildSessionCookie(req, sess.rawToken));
        sendJson(res, 200, { ok: true, passwordMustRotate: Boolean(cfg.password_must_rotate), expiresAt: sess.expiresAt });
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
          sendJson(res, 200, {
            authenticated: true,
            passwordMustRotate: Boolean(cfgRow.password_must_rotate),
            expiresAt: session.expires_at,
            timezone: tz
          });
          return;
        }

        if (pathname === '/api/admin/auth/password' && method === 'POST') {
          const body = await readJsonBody(req);
          const out = changeAdminPassword(db, body?.currentPassword || '', body?.newPassword || '', session.token_hash);
          if (!out.ok) { sendJson(res, 400, { error: out.error }); return; }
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
          const range = query.allDates === '1' ? {} : resolveDateRange(query, tz);
          sendJson(res, 200, listLeads(db, { ...query, startDate: range.startDate, endDate: range.endDate }));
          return;
        }

        const leadMatch = pathname.match(/^\/api\/admin\/leads\/(\d+)$/);
        if (leadMatch) {
          const id = parseInt(leadMatch[1], 10);
          if (method === 'GET') {
            const row = getLead(db, id);
            if (!row) { sendJson(res, 404, { error: 'Lead not found' }); return; }
            sendJson(res, 200, { lead: row });
            return;
          }
          if (method === 'PATCH') {
            const body = await readJsonBody(req);
            const row = updateLead(db, id, body);
            if (!row) { sendJson(res, 404, { error: 'Lead not found' }); return; }
            sendJson(res, 200, { ok: true, lead: row });
            return;
          }
        }

        /* ----- BLOG CMS APIS ----- */
        if (pathname === '/api/admin/blogs' && method === 'GET') {
          sendJson(res, 200, listPosts(db, query));
          return;
        }
        if (pathname === '/api/admin/blogs' && method === 'POST') {
          const body = await readJsonBody(req, 3 * 1024 * 1024);
          const out = savePost(db, body, null);
          sendJson(res, out.ok ? 201 : (out.status || 400), out);
          return;
        }
        if (pathname === '/api/admin/blogs/bulk' && method === 'POST') {
          const body = await readJsonBody(req);
          sendJson(res, 200, bulkUpdatePosts(db, body));
          return;
        }
        const blogRevMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)\/revisions$/);
        if (blogRevMatch && method === 'GET') {
          sendJson(res, 200, { revisions: listRevisions(db, parseInt(blogRevMatch[1], 10)) });
          return;
        }
        const blogRestoreMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)\/restore\/(\d+)$/);
        if (blogRestoreMatch && method === 'POST') {
          const out = restoreRevision(db, parseInt(blogRestoreMatch[1], 10), parseInt(blogRestoreMatch[2], 10));
          if (!out || !out.ok) { sendJson(res, 404, { error: 'Revision not found' }); return; }
          sendJson(res, 200, out);
          return;
        }
        const blogItemMatch = pathname.match(/^\/api\/admin\/blogs\/(\d+)$/);
        if (blogItemMatch) {
          const id = parseInt(blogItemMatch[1], 10);
          if (method === 'GET') {
            const post = getPost(db, id);
            if (!post) { sendJson(res, 404, { error: 'Article not found' }); return; }
            sendJson(res, 200, { post });
            return;
          }
          if (method === 'PUT') {
            const body = await readJsonBody(req, 3 * 1024 * 1024);
            const out = savePost(db, body, id);
            sendJson(res, out.ok ? 200 : (out.status || 400), out);
            return;
          }
          if (method === 'DELETE') {
            const ok = deletePost(db, id);
            sendJson(res, ok ? 200 : 404, { ok });
            return;
          }
        }

        if (pathname === '/api/admin/uploads' && method === 'POST') {
          const body = await readJsonBody(req, 8 * 1024 * 1024);
          const b64 = String(body?.dataUrl || '').replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
          const buf = Buffer.from(b64, 'base64');
          const out = saveBlogImage(buf, body?.filename || 'image');
          sendJson(res, out.ok ? 201 : 400, out);
          return;
        }

        /* ----- FOOTER CMS APIS ----- */
        if (pathname === '/api/admin/footer' && method === 'GET') {
          sendJson(res, 200, getFooterState(db));
          return;
        }
        if (pathname === '/api/admin/footer/draft' && method === 'POST') {
          const body = await readJsonBody(req);
          sendJson(res, 200, saveFooterDraft(db, body?.config || body, body?.note));
          return;
        }
        if (pathname === '/api/admin/footer/publish' && method === 'POST') {
          const body = await readJsonBody(req);
          sendJson(res, 200, publishFooter(db, body?.config || body, body?.note));
          return;
        }
        const footRestMatch = pathname.match(/^\/api\/admin\/footer\/restore\/(\d+)$/);
        if (footRestMatch && method === 'POST') {
          const body = await readJsonBody(req);
          const out = restoreFooterVersion(db, parseInt(footRestMatch[1], 10), Boolean(body?.publish));
          if (!out) { sendJson(res, 404, { error: 'Footer version not found' }); return; }
          sendJson(res, 200, out);
          return;
        }

        /* ----- TRACKING SETTINGS & MAINTENANCE ----- */
        if (pathname === '/api/admin/settings' && method === 'GET') {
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
          sendJson(res, 200, { ok: true, ...runRetentionCleanup(db) });
          return;
        }

        sendJson(res, 404, { error: 'Unknown admin API route' });
        return;
      }

      /* ==================== 5. PUBLIC STATIC WEBSITE ==================== */
      const rel = pathname.replace(/^\/+/, '');
      if (/^(server|scripts|\.git|docs)\b/i.test(rel) || /\.env/i.test(rel) || rel === '.htaccess') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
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
