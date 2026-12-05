import { purgeExpiredOllieData } from './ollie-intel.mjs';

export function formatDateInTz(ts, timeZone = 'Asia/Kolkata') {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(new Date(ts));
    const y = parts.find(p => p.type === 'year')?.value;
    const m = parts.find(p => p.type === 'month')?.value;
    const d = parts.find(p => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch { }
  return new Date(ts + 19800000).toISOString().slice(0, 10);
}

export function shiftIstDate(dateStr, deltaDays) {
  const [y, m, d] = String(dateStr).split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function listDateRangeDays(startDate, endDate) {
  const days = [];
  let cur = startDate;
  for (let i = 0; i < 400; i++) {
    days.push(cur);
    if (cur >= endDate) break;
    cur = shiftIstDate(cur, 1);
  }
  return days;
}

export function resolveDateRange(query = {}, timeZone = 'Asia/Kolkata') {
  const today = formatDateInTz(Date.now(), timeZone);
  const preset = String(query.preset || '7d').toLowerCase();
  const isValidDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));

  if (preset === 'today') {
    return { preset: 'today', mode: 'calendar_day', label: `Today (${today})`, startDate: today, endDate: today, timezone: timeZone };
  }
  if (preset === 'yesterday') {
    const yday = shiftIstDate(today, -1);
    return { preset: 'yesterday', mode: 'calendar_day', label: `Yesterday (${yday})`, startDate: yday, endDate: yday, timezone: timeZone };
  }
  if (preset === '30d' || preset === '1m') {
    const start = shiftIstDate(today, -29);
    return { preset: '30d', mode: 'rolling_window', label: `Last 30 Days (${start} – ${today})`, startDate: start, endDate: today, timezone: timeZone };
  }
  if (preset === 'custom' && isValidDate(query.start) && isValidDate(query.end)) {
    const s = query.start <= query.end ? query.start : query.end;
    const e = query.start <= query.end ? query.end : query.start;
    return { preset: 'custom', mode: 'custom_range', label: `Custom (${s} – ${e})`, startDate: s, endDate: e, timezone: timeZone };
  }
  const start7 = shiftIstDate(today, -6);
  return { preset: '7d', mode: 'rolling_window', label: `Last 7 Days (${start7} – ${today})`, startDate: start7, endDate: today, timezone: timeZone };
}

export function classifyAcquisition({ referrer = '', utmSource = '', utmMedium = '', utmCampaign = '', hasPaidClickId = false } = {}) {
  const srcRaw = String(utmSource || '').trim();
  const medRaw = String(utmMedium || '').trim().toLowerCase();
  const camp = String(utmCampaign || '').trim().slice(0, 120);
  const refStr = String(referrer || '').trim();

  let refHost = '';
  if (refStr) {
    try {
      refHost = new URL(refStr).hostname.toLowerCase().replace(/^www\./, '');
    } catch {
      refHost = refStr.toLowerCase().slice(0, 80);
    }
  }

  const isPaidMedium = hasPaidClickId || /^(cpc|ppc|paid|paid_social|paidsocial|display|ads?)$/.test(medRaw);
  const isEmailMedium = /^(email|newsletter|edm)$/.test(medRaw);

  const srcLower = srcRaw.toLowerCase();
  let source = '';
  let categoryHint = '';

  const matchDomain = (s) => {
    if (!s) return null;
    if (/(^|\.)google\./.test(s) || s === 'google') return ['Google Search', 'search'];
    if (/(^|\.)bing\.com$/.test(s) || s === 'bing') return ['Bing', 'search'];
    if (/(^|\.)yahoo\.com$/.test(s) || /(^|\.)search\.yahoo\./.test(s) || s === 'yahoo') return ['Yahoo', 'search'];
    if (/(^|\.)duckduckgo\.com$/.test(s) || s === 'duckduckgo') return ['Other Search', 'search'];
    if (/(^|\.)facebook\.com$/.test(s) || /(^|\.)fb\.com$/.test(s) || s === 'l.facebook.com' || s === 'm.facebook.com' || s === 'fb' || s === 'facebook') return ['Facebook', 'social'];
    if (/(^|\.)instagram\.com$/.test(s) || s === 'l.instagram.com' || s === 'ig' || s === 'instagram') return ['Instagram', 'social'];
    if (/(^|\.)youtube\.com$/.test(s) || s === 'youtu.be' || s === 'youtube') return ['YouTube', 'social'];
    if (/(^|\.)linkedin\.com$/.test(s) || s === 'lnkd.in' || s === 'linkedin') return ['LinkedIn', 'social'];
    if (s === 'twitter.com' || s === 'x.com' || s === 't.co' || s === 'twitter' || s === 'x') return ['X', 'social'];
    if (/(^|\.)pinterest\./.test(s) || s === 'pinterest') return ['Pinterest', 'social'];
    if (/(^|\.)reddit\.com$/.test(s) || s === 'reddit') return ['Reddit', 'social'];
    if (/(^|\.)whatsapp\.com$/.test(s) || s === 'wa.me' || s === 'whatsapp' || /(^|\.)t\.me$/.test(s)) return ['Other Social', 'social'];
    return null;
  };

  const utmMatch = matchDomain(srcLower);
  const refMatch = matchDomain(refHost);

  if (utmMatch) {
    source = utmMatch[0];
    categoryHint = utmMatch[1];
  } else if (refMatch) {
    source = refMatch[0];
    categoryHint = refMatch[1];
  } else if (srcRaw) {
    source = srcRaw.slice(0, 60);
    categoryHint = isEmailMedium ? 'email' : isPaidMedium ? 'paid' : 'referral';
  } else if (refHost) {
    source = refHost;
    categoryHint = 'referral';
  } else if (medRaw === 'unknown' || medRaw === 'unassigned') {
    return { source: 'Unknown / Unassigned', channel: 'Unknown / Unassigned', medium: medRaw || 'unknown', campaign: camp };
  } else if (hasPaidClickId) {
    return { source: 'Paid Advertising', channel: 'Paid Search', medium: 'cpc', campaign: camp };
  } else {
    return { source: 'Direct', channel: 'Direct', medium: '(none)', campaign: camp };
  }

  let channel = 'Referral';
  if (isEmailMedium) channel = 'Email';
  else if (categoryHint === 'search') channel = isPaidMedium ? 'Paid Search' : 'Organic Search';
  else if (categoryHint === 'social') channel = isPaidMedium ? 'Paid Social' : 'Organic Social';
  else if (isPaidMedium) channel = 'Paid Advertising';
  else if (!source) channel = 'Unknown / Unassigned';

  return {
    source: source || 'Unknown / Unassigned',
    channel,
    medium: medRaw || (channel === 'Direct' ? '(none)' : categoryHint || 'referral'),
    campaign: camp
  };
}

export function cleanPagePath(rawUrl) {
  let u = String(rawUrl || '/').split('#')[0].split('?')[0].trim();
  if (!u.startsWith('/')) u = `/${u}`;
  if (u === '/index.html') return '/';
  if (u.endsWith('/index.html')) u = u.slice(0, -'index.html'.length);
  return u.slice(0, 180) || '/';
}

export function parseDeviceBrowser(uaStr) {
  const ua = String(uaStr || '').toLowerCase();
  let device = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) device = 'Tablet';
  else if (/mobi|iphone|ipod|android|blackberry|opera mini|iemobile/.test(ua)) device = 'Mobile';
  else if (!ua) device = 'Unknown';

  let browser = 'Other';
  if (/edg\//.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/.test(ua)) browser = 'Opera';
  else if (/chrome|crios/.test(ua)) browser = 'Chrome';
  else if (/safari/.test(ua) && !/chrome/.test(ua)) browser = 'Safari';
  else if (/firefox|fxios/.test(ua)) browser = 'Firefox';
  return { device, browser };
}

export function ingestBatch(db, req, body, geo) {
  const cfg = db.prepare('SELECT reporting_timezone, tracking_enabled FROM admin_config WHERE id = 1').get() || { reporting_timezone: 'Asia/Kolkata', tracking_enabled: 1 };
  if (!cfg.tracking_enabled) {
    return { accepted: 0, skipped: 0, disabled: true };
  }

  const events = Array.isArray(body?.events) ? body.events.slice(0, 40) : [];
  if (!events.length) return { accepted: 0, skipped: 0 };

  const tz = cfg.reporting_timezone || 'Asia/Kolkata';
  const visitorId = String(body?.visitorId || '').trim().slice(0, 64);
  const sessionId = String(body?.sessionId || '').trim().slice(0, 64);
  if (!visitorId || !sessionId) return { accepted: 0, skipped: events.length };

  const parsedUa = parseDeviceBrowser(req.headers['user-agent'] || '');
  const deviceCategory = String(body?.deviceCategory || parsedUa.device).slice(0, 24);
  const browserCategory = String(body?.browserCategory || parsedUa.browser).slice(0, 24);

  const insVisitor = db.prepare(`
    INSERT OR IGNORE INTO visitors (
      visitor_id, first_seen_at, last_seen_at, first_ist_date,
      first_source, first_channel, first_medium, first_campaign, first_referrer, first_landing_page,
      country, region, city, locality, device_category, browser_category
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updVisitorSeen = db.prepare('UPDATE visitors SET last_seen_at = ? WHERE visitor_id = ?');

  const insSession = db.prepare(`
    INSERT OR IGNORE INTO sessions (
      session_id, visitor_id, started_at, last_seen_at, ist_date,
      entry_page, current_page, exit_page, pageviews_count, engaged_ms, max_scroll_pct,
      last_source, last_channel, last_medium, last_campaign, last_referrer,
      country, region, city, locality, device_category, browser_category, geo_provider
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insEvent = db.prepare(`
    INSERT OR IGNORE INTO events (
      event_id, visitor_id, session_id, event_type, ts, ist_date,
      page_url, page_title, section_id, section_name, dwell_ms, scroll_pct, cta_label,
      referrer, source, channel, utm_source, utm_medium, utm_campaign,
      country, region, city, locality, device_category, browser_category
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const upsertPage = db.prepare(`
    INSERT INTO daily_page_stats (
      ist_date, page_url, views, engaged_ms_total, engaged_samples,
      scroll_total, scroll_samples, cta_clicks, leads_count, exits_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    ON CONFLICT(ist_date, page_url) DO UPDATE SET
      views = views + excluded.views,
      engaged_ms_total = engaged_ms_total + excluded.engaged_ms_total,
      engaged_samples = engaged_samples + excluded.engaged_samples,
      scroll_total = scroll_total + excluded.scroll_total,
      scroll_samples = scroll_samples + excluded.scroll_samples,
      cta_clicks = cta_clicks + excluded.cta_clicks,
      exits_count = exits_count + excluded.exits_count
  `);

  const upsertSection = db.prepare(`
    INSERT INTO daily_section_stats (
      ist_date, page_url, section_id, section_name, views, dwell_ms_total, dwell_samples, cta_clicks
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(ist_date, page_url, section_id) DO UPDATE SET
      section_name = CASE WHEN excluded.section_name != '' THEN excluded.section_name ELSE section_name END,
      views = views + excluded.views,
      dwell_ms_total = dwell_ms_total + excluded.dwell_ms_total,
      dwell_samples = dwell_samples + excluded.dwell_samples,
      cta_clicks = cta_clicks + excluded.cta_clicks
  `);

  let accepted = 0;
  let skipped = 0;
  const allowedTypes = new Set(['page_view', 'heartbeat', 'section_view', 'section_dwell', 'scroll_depth', 'cta_click', 'page_exit']);

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const ev of events) {
      const evType = String(ev?.type || '').trim();
      const eventId = String(ev?.eventId || '').trim().slice(0, 72);
      if (!allowedTypes.has(evType) || !eventId) {
        skipped++;
        continue;
      }

      const ts = Number.isFinite(Number(ev.ts)) && Number(ev.ts) > 1577836800000 ? Math.min(Date.now() + 60000, Number(ev.ts)) : Date.now();
      const istDate = formatDateInTz(ts, tz);
      const pageUrl = cleanPagePath(ev.pageUrl || '/');
      const pageTitle = String(ev.pageTitle || '').slice(0, 140);
      const sectionId = String(ev.sectionId || '').slice(0, 80);
      const sectionName = String(ev.sectionName || sectionId).slice(0, 120);
      const dwellMs = Math.min(3600000, Math.max(0, Math.round(Number(ev.dwellMs) || 0)));
      const scrollPct = Math.min(100, Math.max(0, Math.round(Number(ev.scrollPct) || 0)));
      const ctaLabel = String(ev.ctaLabel || '').slice(0, 120);
      const referrer = String(ev.referrer || body.referrer || '').slice(0, 300);
      const utmSource = String(ev.utmSource || body.utmSource || '').slice(0, 80);
      const utmMedium = String(ev.utmMedium || body.utmMedium || '').slice(0, 80);
      const utmCampaign = String(ev.utmCampaign || body.utmCampaign || '').slice(0, 120);
      const paidId = Boolean(ev.hasPaidClickId || body.hasPaidClickId);
      const attr = classifyAcquisition({ referrer, utmSource, utmMedium, utmCampaign, hasPaidClickId: paidId });

      insVisitor.run(
        visitorId, ts, ts, istDate,
        attr.source, attr.channel, attr.medium, attr.campaign, referrer, pageUrl,
        geo.country, geo.region, geo.city, geo.locality, deviceCategory, browserCategory
      );
      updVisitorSeen.run(ts, visitorId);

      insSession.run(
        sessionId, visitorId, ts, ts, istDate,
        pageUrl, pageUrl, pageUrl,
        attr.source, attr.channel, attr.medium, attr.campaign, referrer,
        geo.country, geo.region, geo.city, geo.locality, deviceCategory, browserCategory, geo.provider || 'unknown'
      );

      const insRes = insEvent.run(
        eventId, visitorId, sessionId, evType, ts, istDate,
        pageUrl, pageTitle, sectionId, sectionName, dwellMs, scrollPct, ctaLabel,
        referrer, attr.source, attr.channel, utmSource, utmMedium, utmCampaign,
        geo.country, geo.region, geo.city, geo.locality, deviceCategory, browserCategory
      );

      if ((insRes.changes || 0) === 0) {
        skipped++;
        continue;
      }
      accepted++;

      db.prepare(`
        UPDATE sessions SET
          last_seen_at = MAX(last_seen_at, ?),
          current_page = ?,
          exit_page = ?,
          pageviews_count = pageviews_count + ?,
          engaged_ms = engaged_ms + ?,
          max_scroll_pct = MAX(max_scroll_pct, ?)
        WHERE session_id = ?
      `).run(
        ts,
        pageUrl,
        pageUrl,
        evType === 'page_view' ? 1 : 0,
        (evType === 'heartbeat' || evType === 'page_exit') ? dwellMs : 0,
        scrollPct,
        sessionId
      );

      if (evType === 'page_view') {
        upsertPage.run(istDate, pageUrl, 1, 0, 0, 0, 0, 0, 0);
      } else if (evType === 'heartbeat') {
        upsertPage.run(istDate, pageUrl, 0, dwellMs, 0, 0, 0, 0, 0);
      } else if (evType === 'page_exit') {
        upsertPage.run(istDate, pageUrl, 0, dwellMs, 1, scrollPct, scrollPct > 0 ? 1 : 0, 0, 1);
      } else if (evType === 'scroll_depth') {
        upsertPage.run(istDate, pageUrl, 0, 0, 0, scrollPct, 1, 0, 0);
      } else if (evType === 'cta_click') {
        upsertPage.run(istDate, pageUrl, 0, 0, 0, 0, 0, 1, 0);
        if (sectionId) {
          upsertSection.run(istDate, pageUrl, sectionId, sectionName, 0, 0, 0, 1);
        }
      } else if (evType === 'section_view' && sectionId) {
        upsertSection.run(istDate, pageUrl, sectionId, sectionName, 1, 0, 0, 0);
      } else if (evType === 'section_dwell' && sectionId) {
        upsertSection.run(istDate, pageUrl, sectionId, sectionName, 0, dwellMs, 1, 0);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { }
    throw err;
  }

  return { accepted, skipped };
}

export function getLiveMetrics(db) {
  const cfg = db.prepare('SELECT live_active_seconds FROM admin_config WHERE id = 1').get() || { live_active_seconds: 60 };
  const thresholdSec = cfg.live_active_seconds || 60;
  const cutoff = Date.now() - thresholdSec * 1000;

  const uniqueLiveVisitors = db.prepare('SELECT COUNT(DISTINCT visitor_id) AS c FROM sessions WHERE last_seen_at >= ?').get(cutoff).c;
  const activeSessionsCount = db.prepare('SELECT COUNT(*) AS c FROM sessions WHERE last_seen_at >= ?').get(cutoff).c;

  const byPage = db.prepare(`
    SELECT current_page AS page, COUNT(DISTINCT visitor_id) AS users
    FROM sessions WHERE last_seen_at >= ?
    GROUP BY current_page ORDER BY users DESC LIMIT 12
  `).all(cutoff);

  const byCountry = db.prepare(`
    SELECT country, COUNT(DISTINCT visitor_id) AS users
    FROM sessions WHERE last_seen_at >= ?
    GROUP BY country ORDER BY users DESC LIMIT 12
  `).all(cutoff);

  const byDevice = db.prepare(`
    SELECT device_category AS device, COUNT(DISTINCT visitor_id) AS users
    FROM sessions WHERE last_seen_at >= ?
    GROUP BY device_category ORDER BY users DESC
  `).all(cutoff);

  const activeSessions = db.prepare(`
    SELECT session_id, visitor_id, current_page, country, state_or_region, city, device_category, browser_category, last_source, engaged_ms, max_scroll_pct, last_seen_at
    FROM (
      SELECT session_id, visitor_id, current_page, country, region AS state_or_region, city, device_category, browser_category, last_source, engaged_ms, max_scroll_pct, last_seen_at
      FROM sessions WHERE last_seen_at >= ?
      ORDER BY last_seen_at DESC LIMIT 30
    )
  `).all(cutoff);

  const recentActivity = db.prepare(`
    SELECT event_type, page_url, section_name, cta_label, source, country, city, device_category, ts
    FROM events
    ORDER BY ts DESC LIMIT 25
  `).all();

  return {
    thresholdSeconds: thresholdSec,
    methodology: 'Counts distinct visitor IDs whose active-tab heartbeat or page event was received within the live threshold window (multiple browser tabs share one visitor ID).',
    liveActiveUsers: uniqueLiveVisitors,
    activeSessionsCount,
    byPage,
    byCountry,
    byDevice,
    activeSessions,
    recentActivity,
    serverTime: Date.now()
  };
}

export function getOverviewMetrics(db, range) {
  const { startDate, endDate } = range;
  const sessAgg = db.prepare(`
    SELECT COUNT(*) AS totalSessions,
           COUNT(DISTINCT visitor_id) AS uniqueVisitors,
           AVG(engaged_ms) AS avgEngagedMs
    FROM sessions WHERE ist_date BETWEEN ? AND ?
  `).get(startDate, endDate);

  const pageAgg = db.prepare(`
    SELECT COALESCE(SUM(views), 0) AS pageViews,
           COALESCE(SUM(cta_clicks), 0) AS ctaClicks
    FROM daily_page_stats WHERE ist_date BETWEEN ? AND ?
  `).get(startDate, endDate);

  const leadCount = db.prepare(`
    SELECT COUNT(*) AS c FROM leads WHERE ist_date BETWEEN ? AND ?
  `).get(startDate, endDate).c;

  const uniqueVisitors = sessAgg.uniqueVisitors || 0;
  const totalSessions = sessAgg.totalSessions || 0;
  const conversionRate = uniqueVisitors > 0 ? +((leadCount / uniqueVisitors) * 100).toFixed(2) : 0;
  const avgEngagementSec = Math.round((sessAgg.avgEngagedMs || 0) / 1000);
  const live = getLiveMetrics(db);

  const days = listDateRangeDays(startDate, endDate);
  const dailySess = db.prepare(`
    SELECT ist_date, COUNT(DISTINCT visitor_id) AS visitors, COUNT(*) AS sessions
    FROM sessions WHERE ist_date BETWEEN ? AND ? GROUP BY ist_date
  `).all(startDate, endDate);
  const dailyPages = db.prepare(`
    SELECT ist_date, SUM(views) AS views
    FROM daily_page_stats WHERE ist_date BETWEEN ? AND ? GROUP BY ist_date
  `).all(startDate, endDate);
  const dailyLeads = db.prepare(`
    SELECT ist_date, COUNT(*) AS leads
    FROM leads WHERE ist_date BETWEEN ? AND ? GROUP BY ist_date
  `).all(startDate, endDate);

  const sessMap = new Map(dailySess.map(r => [r.ist_date, r]));
  const pageMap = new Map(dailyPages.map(r => [r.ist_date, r.views || 0]));
  const leadMap = new Map(dailyLeads.map(r => [r.ist_date, r.leads || 0]));

  const dailySeries = days.map(d => ({
    date: d,
    visitors: sessMap.get(d)?.visitors || 0,
    sessions: sessMap.get(d)?.sessions || 0,
    pageViews: pageMap.get(d) || 0,
    leads: leadMap.get(d) || 0
  }));

  const topPages = db.prepare(`
    SELECT page_url AS page,
           SUM(views) AS views,
           SUM(cta_clicks) AS ctaClicks,
           SUM(leads_count) AS leads
    FROM daily_page_stats WHERE ist_date BETWEEN ? AND ?
    GROUP BY page_url ORDER BY views DESC LIMIT 8
  `).all(startDate, endDate);

  const topSources = db.prepare(`
    SELECT last_source AS source, last_channel AS channel,
           COUNT(DISTINCT visitor_id) AS visitors,
           COUNT(*) AS sessions
    FROM sessions WHERE ist_date BETWEEN ? AND ?
    GROUP BY last_source, last_channel ORDER BY visitors DESC LIMIT 8
  `).all(startDate, endDate);

  const topLocations = db.prepare(`
    SELECT country, region, city, COUNT(DISTINCT visitor_id) AS visitors
    FROM sessions WHERE ist_date BETWEEN ? AND ?
    GROUP BY country, region, city ORDER BY visitors DESC LIMIT 8
  `).all(startDate, endDate);

  return {
    range,
    kpis: {
      totalSessions,
      uniqueVisitors,
      liveActiveUsers: live.liveActiveUsers,
      totalPageViews: pageAgg.pageViews || 0,
      avgEngagementSec,
      totalLeads: leadCount,
      conversionRatePct: conversionRate,
      ctaClicks: pageAgg.ctaClicks || 0
    },
    dailySeries,
    topPages,
    topSources,
    topLocations
  };
}

export function getPagesAndSections(db, range) {
  const { startDate, endDate } = range;

  const pages = db.prepare(`
    SELECT page_url AS pageUrl,
           SUM(views) AS views,
           SUM(engaged_ms_total) AS engagedMsTotal,
           SUM(cta_clicks) AS ctaClicks,
           SUM(leads_count) AS leads,
           SUM(exits_count) AS exits
    FROM daily_page_stats WHERE ist_date BETWEEN ? AND ?
    GROUP BY page_url ORDER BY views DESC LIMIT 100
  `).all(startDate, endDate);

  const visitorCounts = db.prepare(`
    SELECT page_url, COUNT(DISTINCT visitor_id) AS visitors, AVG(NULLIF(scroll_pct, 0)) AS avgScroll
    FROM events WHERE ist_date BETWEEN ? AND ? AND event_type IN ('page_view','scroll_depth','page_exit')
    GROUP BY page_url
  `).all(startDate, endDate);
  const visMap = new Map(visitorCounts.map(r => [r.page_url, r]));

  const pageRows = pages.map(p => {
    const extra = visMap.get(p.pageUrl) || {};
    const visitors = extra.visitors || Math.min(p.views, 1);
    const avgEngagedSec = p.views > 0 ? Math.round((p.engagedMsTotal / p.views) / 1000) : 0;
    const convPct = visitors > 0 ? +((p.leads / visitors) * 100).toFixed(2) : 0;
    const exitRatePct = p.views > 0 ? Math.min(100, +((p.exits / p.views) * 100).toFixed(1)) : 0;
    return {
      pageUrl: p.pageUrl,
      visitors,
      views: p.views,
      avgEngagedSec,
      avgScrollPct: Math.round(extra.avgScroll || 0),
      ctaClicks: p.ctaClicks,
      leads: p.leads,
      conversionRatePct: convPct,
      exits: p.exits,
      exitRatePct,
      opportunityFlag: p.views >= 10 && p.leads === 0 ? 'High Traffic / Low Leads' : 'Normal'
    };
  });

  const sections = db.prepare(`
    SELECT page_url AS pageUrl, section_id AS sectionId, section_name AS sectionName,
           SUM(views) AS views,
           SUM(dwell_ms_total) AS dwellMsTotal,
           SUM(dwell_samples) AS dwellSamples,
           SUM(cta_clicks) AS ctaClicks
    FROM daily_section_stats WHERE ist_date BETWEEN ? AND ?
    GROUP BY page_url, section_id ORDER BY views DESC LIMIT 120
  `).all(startDate, endDate);

  const pageViewLookup = new Map(pageRows.map(p => [p.pageUrl, p.views]));
  const sectionRows = sections.map(s => {
    const parentViews = pageViewLookup.get(s.pageUrl) || s.views || 1;
    const viewRatePct = Math.min(100, +((s.views / parentViews) * 100).toFixed(1));
    const avgDwellSec = s.views > 0 ? +(s.dwellMsTotal / s.views / 1000).toFixed(1) : 0;
    return {
      pageUrl: s.pageUrl,
      sectionId: s.sectionId,
      sectionName: s.sectionName,
      views: s.views,
      viewRatePct,
      skippedPct: Math.max(0, +(100 - viewRatePct).toFixed(1)),
      avgDwellSec,
      ctaClicks: s.ctaClicks
    };
  });

  return {
    range,
    measurementNote: 'A section view records only when IntersectionObserver detects >= 45% section visibility for >= 1.2s (once per page load to prevent double counting on scroll-back). Visibility indicates screen exposure, not guaranteed reading.',
    pages: pageRows,
    sections: sectionRows
  };
}

export function getLocationsReport(db, range, filters = {}) {
  const { startDate, endDate } = range;
  const countryFilter = String(filters.country || '').trim();
  const stateFilter = String(filters.state || '').trim();
  const cityFilter = String(filters.city || '').trim();

  const where = ['ist_date BETWEEN ? AND ?'];
  const params = [startDate, endDate];
  if (countryFilter) { where.push('country = ?'); params.push(countryFilter); }
  if (stateFilter) { where.push('region = ?'); params.push(stateFilter); }
  if (cityFilter) { where.push('city = ?'); params.push(cityFilter); }

  const whereSql = where.join(' AND ');

  const byCountry = db.prepare(`
    SELECT country, COUNT(DISTINCT visitor_id) AS visitors, COUNT(*) AS sessions
    FROM sessions WHERE ${whereSql} GROUP BY country ORDER BY visitors DESC LIMIT 30
  `).all(...params);

  const byState = db.prepare(`
    SELECT country, region AS state, COUNT(DISTINCT visitor_id) AS visitors, COUNT(*) AS sessions
    FROM sessions WHERE ${whereSql} GROUP BY country, region ORDER BY visitors DESC LIMIT 40
  `).all(...params);

  const byCity = db.prepare(`
    SELECT country, region AS state, city, MAX(locality) AS localitySample,
           COUNT(DISTINCT visitor_id) AS visitors, COUNT(*) AS sessions
    FROM sessions WHERE ${whereSql} GROUP BY country, region, city ORDER BY visitors DESC LIMIT 60
  `).all(...params);

  const leadsGeo = db.prepare(`
    SELECT country, region AS state, city, COUNT(*) AS leads
    FROM leads WHERE ${whereSql} GROUP BY country, region, city
  `).all(...params);

  const leadMap = new Map(leadsGeo.map(l => [`${l.country}|${l.state}|${l.city}`, l.leads]));
  const countryLeadMap = new Map();
  for (const l of leadsGeo) {
    countryLeadMap.set(l.country, (countryLeadMap.get(l.country) || 0) + l.leads);
  }

  return {
    range,
    accuracyDisclaimer: 'Location is derived strictly via server-side IP lookup / CDN headers (never GPS). VPNs and mobile carrier gateways can shift approximate city/state.',
    byCountry: byCountry.map(r => {
      const leads = countryLeadMap.get(r.country) || 0;
      return { ...r, leads, conversionRatePct: r.visitors > 0 ? +((leads / r.visitors) * 100).toFixed(2) : 0 };
    }),
    byState,
    byCity: byCity.map(r => {
      const leads = leadMap.get(`${r.country}|${r.state}|${r.city}`) || 0;
      return { ...r, leads, conversionRatePct: r.visitors > 0 ? +((leads / r.visitors) * 100).toFixed(2) : 0 };
    })
  };
}

export function getAcquisitionReport(db, range, attributionMode = 'last', sourceFilter = '') {
  const { startDate, endDate } = range;
  const isFirst = attributionMode === 'first';
  const srcCol = isFirst ? 'v.first_source' : 's.last_source';
  const chCol = isFirst ? 'v.first_channel' : 's.last_channel';
  const leadSrcCol = isFirst ? 'first_source' : 'last_source';

  const sourceRows = db.prepare(`
    SELECT ${srcCol} AS source, ${chCol} AS channel,
           COUNT(DISTINCT s.visitor_id) AS visitors,
           COUNT(*) AS sessions,
           AVG(s.engaged_ms) AS avgEngagedMs
    FROM sessions s
    JOIN visitors v ON v.visitor_id = s.visitor_id
    WHERE s.ist_date BETWEEN ? AND ?
    GROUP BY ${srcCol}, ${chCol}
    ORDER BY visitors DESC
  `).all(startDate, endDate);

  const leadRows = db.prepare(`
    SELECT ${leadSrcCol} AS source, COUNT(*) AS leads
    FROM leads WHERE ist_date BETWEEN ? AND ?
    GROUP BY ${leadSrcCol}
  `).all(startDate, endDate);
  const leadMap = new Map(leadRows.map(r => [r.source, r.leads]));

  const sources = sourceRows.map(r => {
    const leads = leadMap.get(r.source) || 0;
    return {
      source: r.source,
      channel: r.channel,
      visitors: r.visitors,
      sessions: r.sessions,
      avgEngagedSec: Math.round((r.avgEngagedMs || 0) / 1000),
      leads,
      conversionRatePct: r.visitors > 0 ? +((leads / r.visitors) * 100).toFixed(2) : 0
    };
  });

  const srcWhere = sourceFilter ? `AND ${srcCol} = ?` : '';
  const drillParams = sourceFilter ? [startDate, endDate, sourceFilter] : [startDate, endDate];

  const campaigns = db.prepare(`
    SELECT s.last_campaign AS campaign, ${srcCol} AS source, COUNT(DISTINCT s.visitor_id) AS visitors, COUNT(*) AS sessions
    FROM sessions s JOIN visitors v ON v.visitor_id = s.visitor_id
    WHERE s.ist_date BETWEEN ? AND ? AND s.last_campaign != '' ${srcWhere}
    GROUP BY s.last_campaign, ${srcCol} ORDER BY visitors DESC LIMIT 25
  `).all(...drillParams);

  const landingPages = db.prepare(`
    SELECT s.entry_page AS landingPage, COUNT(DISTINCT s.visitor_id) AS visitors, COUNT(*) AS sessions, AVG(s.engaged_ms) AS avgEngagedMs
    FROM sessions s JOIN visitors v ON v.visitor_id = s.visitor_id
    WHERE s.ist_date BETWEEN ? AND ? ${srcWhere}
    GROUP BY s.entry_page ORDER BY visitors DESC LIMIT 25
  `).all(...drillParams);

  const byCountry = db.prepare(`
    SELECT s.country, COUNT(DISTINCT s.visitor_id) AS visitors
    FROM sessions s JOIN visitors v ON v.visitor_id = s.visitor_id
    WHERE s.ist_date BETWEEN ? AND ? ${srcWhere}
    GROUP BY s.country ORDER BY visitors DESC LIMIT 15
  `).all(...drillParams);

  const byDevice = db.prepare(`
    SELECT s.device_category AS device, COUNT(DISTINCT s.visitor_id) AS visitors
    FROM sessions s JOIN visitors v ON v.visitor_id = s.visitor_id
    WHERE s.ist_date BETWEEN ? AND ? ${srcWhere}
    GROUP BY s.device_category ORDER BY visitors DESC
  `).all(...drillParams);

  return {
    range,
    attributionMode: isFirst ? 'first' : 'last',
    sourceFilter: sourceFilter || null,
    sources,
    campaigns,
    landingPages: landingPages.map(l => ({ ...l, avgEngagedSec: Math.round((l.avgEngagedMs || 0) / 1000) })),
    byCountry,
    byDevice
  };
}

export function runRetentionCleanup(db) {
  const cfg = db.prepare('SELECT retention_days, reporting_timezone FROM admin_config WHERE id = 1').get() || { retention_days: 180, reporting_timezone: 'Asia/Kolkata' };
  const days = Math.max(7, cfg.retention_days || 180);
  const cutoffTs = Date.now() - days * 86400000;
  const delEvents = db.prepare('DELETE FROM events WHERE ts < ?').run(cutoffTs).changes || 0;
  const delExpiredSess = db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(Date.now()).changes || 0;
  const olliePurge = purgeExpiredOllieData(db, days, cfg.reporting_timezone || 'Asia/Kolkata');
  return { deletedRawEvents: delEvents, deletedExpiredAdminSessions: delExpiredSess, ...olliePurge, retentionDays: days };
}
