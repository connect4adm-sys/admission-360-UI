import crypto from 'node:crypto';
import { cleanPagePath, classifyAcquisition, formatDateInTz, parseDeviceBrowser } from './analytics.mjs';

export const LEAD_STATUSES = ['New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Not Interested'];

export function createLead(db, req, body, geo) {
  if (body?._gotcha && String(body._gotcha).trim() !== '') {
    return { ok: false, status: 400, error: 'Spam check triggered' };
  }

  const name = String(body?.name || '').trim().slice(0, 120);
  const phoneRaw = String(body?.phone || '').trim();
  const phoneDigits = phoneRaw.replace(/[^\d]/g, '');
  const email = String(body?.email || '').trim().slice(0, 140);
  const kind = String(body?.kind || 'General Enquiry').trim().slice(0, 80);

  if (!name && kind !== 'Newsletter Alerts') {
    return { ok: false, status: 400, error: 'Name is required.' };
  }
  const hasPhone = phoneDigits.length >= 10 && phoneDigits.length <= 15;
  const hasEmail = /^\S+@\S+\.\S+$/.test(email);
  if (!hasPhone && !hasEmail) {
    return { ok: false, status: 400, error: 'Please provide a valid 10–15 digit phone number or email address.' };
  }

  const interest = String(body?.goal || body?.sourceTopic || '').trim().slice(0, 160);
  const collegeInterest = String(body?.college || body?.sourceTopic || '').trim().slice(0, 160);
  const message = String(body?.message || '').trim().slice(0, 1500);
  const sourcePage = cleanPagePath(body?.sourcePage || body?.sourceUrl || '/');
  const sourceSection = String(body?.sourceSection || body?.sourceCategory || '').trim().slice(0, 120);
  const utmSource = String(body?.utmSource || '').trim().slice(0, 80);
  const utmMedium = String(body?.utmMedium || '').trim().slice(0, 80);
  const utmCampaign = String(body?.utmCampaign || '').trim().slice(0, 120);
  const referrer = String(body?.referrer || req.headers.referer || '').trim().slice(0, 300);

  const dedupeKey = `${kind}|${phoneDigits || email.toLowerCase()}|${sourcePage}`;
  const dedupeHash = crypto.createHash('sha256').update(dedupeKey).digest('hex').slice(0, 32);
  const now = Date.now();
  const existing = db.prepare('SELECT id, created_at FROM leads WHERE dedupe_hash = ? AND created_at > ? ORDER BY id DESC LIMIT 1')
    .get(dedupeHash, now - 60000);
  if (existing) {
    return { ok: true, duplicateSuppressed: true, leadId: existing.id };
  }

  const visitorId = String(body?.visitorId || '').trim().slice(0, 64);
  const sessionId = String(body?.sessionId || '').trim().slice(0, 64);
  const visRow = visitorId ? db.prepare('SELECT first_source FROM visitors WHERE visitor_id = ?').get(visitorId) : null;
  const sessRow = sessionId ? db.prepare('SELECT last_source FROM sessions WHERE session_id = ?').get(sessionId) : null;
  const attr = classifyAcquisition({ referrer, utmSource, utmMedium, utmCampaign, hasPaidClickId: Boolean(body?.hasPaidClickId) });
  const firstSource = visRow?.first_source || attr.source;
  const lastSource = sessRow?.last_source || attr.source;

  const uaParsed = parseDeviceBrowser(req.headers['user-agent'] || '');
  const deviceCategory = String(body?.deviceCategory || uaParsed.device).slice(0, 24);
  const cfg = db.prepare('SELECT reporting_timezone FROM admin_config WHERE id = 1').get() || { reporting_timezone: 'Asia/Kolkata' };
  const istDate = formatDateInTz(now, cfg.reporting_timezone);

  const res = db.prepare(`
    INSERT INTO leads (
      visitor_id, session_id, dedupe_hash, kind, name, phone, email,
      interest, college_interest, message, source_page, source_section,
      campaign, utm_source, utm_medium, utm_campaign, referrer,
      first_source, last_source, country, region, city, locality,
      device_category, status, notes, ist_date, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', '', ?, ?, ?)
  `).run(
    visitorId, sessionId, dedupeHash, kind, name || 'Newsletter Subscriber', phoneDigits || phoneRaw, email,
    interest, collegeInterest, message, sourcePage, sourceSection,
    utmCampaign, utmSource, utmMedium, utmCampaign, referrer,
    firstSource, lastSource, geo.country, geo.region, geo.city, geo.locality,
    deviceCategory, istDate, now, now
  );

  db.prepare(`
    INSERT INTO daily_page_stats (ist_date, page_url, views, engaged_ms_total, engaged_samples, scroll_total, scroll_samples, cta_clicks, leads_count, exits_count)
    VALUES (?, ?, 0, 0, 0, 0, 0, 0, 1, 0)
    ON CONFLICT(ist_date, page_url) DO UPDATE SET leads_count = leads_count + 1
  `).run(istDate, sourcePage);

  return { ok: true, leadId: Number(res.lastInsertRowid), istDate };
}

function buildLeadsFilter(query = {}) {
  const where = [];
  const params = [];

  if (query.startDate && query.endDate) {
    where.push('ist_date BETWEEN ? AND ?');
    params.push(query.startDate, query.endDate);
  }
  if (query.status && query.status !== 'All') {
    where.push('status = ?');
    params.push(String(query.status));
  }
  if (query.source) {
    where.push('(last_source = ? OR first_source = ?)');
    params.push(String(query.source), String(query.source));
  }
  if (query.country) {
    where.push('country = ?');
    params.push(String(query.country));
  }
  if (query.search) {
    const q = `%${String(query.search).trim().toLowerCase()}%`;
    where.push('(LOWER(name) LIKE ? OR LOWER(phone) LIKE ? OR LOWER(email) LIKE ? OR LOWER(interest) LIKE ? OR LOWER(college_interest) LIKE ? OR LOWER(source_page) LIKE ?)');
    params.push(q, q, q, q, q, q);
  }
  if (query.ids) {
    const idList = String(query.ids).split(',').map(n => parseInt(n, 10)).filter(n => Number.isFinite(n) && n > 0);
    if (idList.length) {
      where.push(`id IN (${idList.map(() => '?').join(',')})`);
      params.push(...idList);
    }
  }

  return {
    whereSql: where.length ? `WHERE ${where.join(' AND ')}` : '',
    params
  };
}

export function listLeads(db, query = {}) {
  const { whereSql, params } = buildLeadsFilter(query);
  const sortMap = {
    newest: 'created_at DESC',
    oldest: 'created_at ASC',
    name: 'name ASC',
    status: 'status ASC, created_at DESC'
  };
  const orderBy = sortMap[String(query.sort || 'newest')] || 'created_at DESC';
  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const pageSize = Math.min(200, Math.max(10, parseInt(query.limit || '50', 10) || 50));
  const offset = (page - 1) * pageSize;

  const total = db.prepare(`SELECT COUNT(*) AS c FROM leads ${whereSql}`).get(...params).c;
  const rows = db.prepare(`
    SELECT * FROM leads ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?
  `).all(...params, pageSize, offset);

  const statusCounts = db.prepare(`
    SELECT status, COUNT(*) AS count FROM leads GROUP BY status
  `).all();

  return { total, page, pageSize, rows, statusCounts };
}

export function getLead(db, id) {
  return db.prepare('SELECT * FROM leads WHERE id = ?').get(id) || null;
}

export function updateLead(db, id, patch = {}) {
  const existing = getLead(db, id);
  if (!existing) return null;
  const nextStatus = patch.status && LEAD_STATUSES.includes(patch.status) ? patch.status : existing.status;
  const nextNotes = typeof patch.notes === 'string' ? patch.notes.slice(0, 3000) : existing.notes;
  const now = Date.now();
  db.prepare('UPDATE leads SET status = ?, notes = ?, updated_at = ? WHERE id = ?').run(nextStatus, nextNotes, now, id);
  return getLead(db, id);
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function xmlEsc(v) {
  return String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

export function exportLeads(db, query = {}, format = 'csv') {
  const { whereSql, params } = buildLeadsFilter(query);
  const rows = db.prepare(`SELECT * FROM leads ${whereSql} ORDER BY created_at DESC LIMIT 10000`).all(...params);
  const headers = [
    'Lead ID', 'IST Date', 'Submitted At', 'Kind', 'Name', 'Phone', 'Email',
    'Interest / Goal', 'College Interest', 'Message', 'Source Page', 'Source Section',
    'Campaign', 'First-Touch Source', 'Last-Touch Source', 'Country', 'State', 'City',
    'Device', 'Status', 'Internal Notes'
  ];
  const mapRow = r => [
    r.id, r.ist_date, new Date(r.created_at).toISOString(), r.kind, r.name, r.phone, r.email,
    r.interest, r.college_interest, r.message, r.source_page, r.source_section,
    r.campaign || r.utm_campaign, r.first_source, r.last_source, r.country, r.region, r.city,
    r.device_category, r.status, r.notes
  ];

  if (format === 'xls' || format === 'excel') {
    const rowXml = [headers, ...rows.map(mapRow)].map(cols =>
      `<Row>${cols.map(c => `<Cell><Data ss:Type="String">${xmlEsc(c)}</Data></Cell>`).join('')}</Row>`
    ).join('');
    const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="Admission360_Leads"><Table>${rowXml}</Table></Worksheet>
</Workbook>`;
    return {
      contentType: 'application/vnd.ms-excel; charset=utf-8',
      filename: `admission360-leads-${query.startDate || 'all'}.xls`,
      body: xml
    };
  }

  const csvLines = [headers.map(csvCell).join(','), ...rows.map(r => mapRow(r).map(csvCell).join(','))];
  return {
    contentType: 'text/csv; charset=utf-8',
    filename: `admission360-leads-${query.startDate || 'all'}.csv`,
    body: `\uFEFF${csvLines.join('\r\n')}`
  };
}
