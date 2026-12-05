import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT_DIR } from './env.mjs';
import { formatDateInTz, listDateRangeDays } from './analytics.mjs';
import { extractClientIp, hashIp } from './geo.mjs';

const ALLOWED_KINDS = new Set(['topic', 'course', 'university', 'exam', 'keyword', 'study_location']);
const ALLOWED_INTENTS = new Set([
  'positive_interest',
  'negative_preference',
  'info_request',
  'comparison',
  'eligibility_query',
  'career_exploration'
]);
const FORBIDDEN_RAW_FIELDS = ['message', 'text', 'transcript', 'prompt', 'reply', 'audio', 'rawText', 'conversation', 'history', 'messages'];

const DEDUPE_CACHE = new Map();
const DEDUPE_TTL_MS = 20 * 60 * 1000;
const RATE_BUCKETS = new Map();

let cachedExtractor = null;
let cachedCatalog = null;

function loadSharedExtractor() {
  if (cachedExtractor && cachedCatalog) return { extractor: cachedExtractor, catalog: cachedCatalog };
  const dataCode = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/data.js'), 'utf8');
  const intelCode = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/ollie-intel.js'), 'utf8');
  const sandbox = { window: {}, globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(dataCode, sandbox);
  vm.runInNewContext(intelCode, sandbox);
  cachedCatalog = sandbox.window?.A360_DATA || {};
  cachedExtractor = sandbox.A360_OLLIE_INTEL || sandbox.window?.A360_OLLIE_INTEL;
  return { extractor: cachedExtractor, catalog: cachedCatalog };
}

export function analyzeTextInMemory(rawText) {
  const { extractor, catalog } = loadSharedExtractor();
  return extractor.analyzeMessage(rawText, catalog);
}

function checkRateLimit(ipHash, limitPerMin = 30) {
  const now = Date.now();
  const hits = (RATE_BUCKETS.get(ipHash) || []).filter(ts => now - ts < 60000);
  if (hits.length >= limitPerMin) return false;
  hits.push(now);
  RATE_BUCKETS.set(ipHash, hits);
  if (RATE_BUCKETS.size > 4000) {
    for (const [k, arr] of RATE_BUCKETS.entries()) {
      if (!arr.some(ts => now - ts < 60000)) RATE_BUCKETS.delete(k);
    }
  }
  return true;
}

function pruneDedupeCache(now) {
  if (DEDUPE_CACHE.size < 5000) return;
  for (const [k, exp] of DEDUPE_CACHE.entries()) {
    if (exp <= now) DEDUPE_CACHE.delete(k);
  }
}

function sanitizeLabel(label) {
  const clean = String(label || '').replace(/\s+/g, ' ').trim();
  if (!clean || clean.length < 2 || clean.length > 80) return '';
  if (/[@?!\r\n]/.test(clean) || /https?:\/\//i.test(clean) || /\b\d{6,}\b/.test(clean)) return '';
  if (clean.split(/\s+/).length > 9) return '';
  return clean;
}

function validateSignal(sig) {
  if (!sig || typeof sig !== 'object') return null;
  const kind = String(sig.kind || '').trim();
  const key = String(sig.key || '').trim();
  const label = sanitizeLabel(sig.label);
  const intent = String(sig.intent || '').trim();
  const confidence = Number(sig.confidence);

  if (!ALLOWED_KINDS.has(kind)) return null;
  if (!ALLOWED_INTENTS.has(intent)) return null;
  if (!/^[a-z0-9_]{2,64}$/.test(key) || !label) return null;
  if (!Number.isFinite(confidence) || confidence < 0.70) return null;

  const relatedCourses = Array.isArray(sig.relatedCourses)
    ? sig.relatedCourses.map(sanitizeLabel).filter(Boolean).slice(0, 4)
    : [];

  return { kind, key, label, intent, confidence, relatedCourses };
}

export function ingestOllieSignals(db, req, body, geo) {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Invalid payload' };
  }
  for (const forbidden of FORBIDDEN_RAW_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, forbidden)) {
      return { ok: false, status: 400, error: 'Raw conversational content is strictly rejected.' };
    }
  }

  const cfg = db.prepare('SELECT reporting_timezone, tracking_enabled FROM admin_config WHERE id = 1').get() || {
    reporting_timezone: 'Asia/Kolkata',
    tracking_enabled: 1
  };
  if (!cfg.tracking_enabled) {
    return { ok: true, accepted: 0, deduplicated: 0, disabled: true };
  }

  const ipHash = hashIp(extractClientIp(req));
  if (!checkRateLimit(ipHash, 30)) {
    return { ok: false, status: 429, error: 'Rate limit exceeded' };
  }

  const rawSignals = Array.isArray(body.signals) ? body.signals.slice(0, 20) : [];
  if (!rawSignals.length) {
    return { ok: true, accepted: 0, deduplicated: 0 };
  }

  const tokenRaw = String(body.ephemeralToken || ipHash).slice(0, 80);
  const channel = body.channel === 'voice' ? 'voice' : 'text';
  const now = Date.now();
  const istDate = formatDateInTz(now, cfg.reporting_timezone || 'Asia/Kolkata');

  pruneDedupeCache(now);

  const upsertSignal = db.prepare(`
    INSERT INTO ollie_daily_signals (
      ist_date, kind, entity_key, entity_label, qualifying_mentions,
      positive_count, info_count, comparison_count, eligibility_count, career_count, negative_count
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(ist_date, kind, entity_key) DO UPDATE SET
      entity_label = excluded.entity_label,
      qualifying_mentions = qualifying_mentions + excluded.qualifying_mentions,
      positive_count = positive_count + excluded.positive_count,
      info_count = info_count + excluded.info_count,
      comparison_count = comparison_count + excluded.comparison_count,
      eligibility_count = eligibility_count + excluded.eligibility_count,
      career_count = career_count + excluded.career_count,
      negative_count = negative_count + excluded.negative_count
  `);

  const upsertUniCourse = db.prepare(`
    INSERT INTO ollie_daily_uni_courses (ist_date, university_label, course_label, co_mentions)
    VALUES (?, ?, ?, 1)
    ON CONFLICT(ist_date, university_label, course_label) DO UPDATE SET co_mentions = co_mentions + 1
  `);

  const upsertGeo = db.prepare(`
    INSERT INTO ollie_daily_geo_signals (ist_date, country, region, city, kind, entity_label, mentions)
    VALUES (?, ?, ?, ?, ?, ?, 1)
    ON CONFLICT(ist_date, country, region, city, kind, entity_label) DO UPDATE SET mentions = mentions + 1
  `);

  const country = String(geo?.country || 'Unknown').slice(0, 80);
  const region = String(geo?.region || 'Unknown').slice(0, 80);
  const city = String(geo?.city || 'Unknown').slice(0, 80);

  let accepted = 0;
  let qualifyingAccepted = 0;
  let deduplicated = 0;

  db.exec('BEGIN IMMEDIATE');
  try {
    for (const raw of rawSignals) {
      const sig = validateSignal(raw);
      if (!sig) continue;

      const dedupeDigest = crypto
        .createHash('sha256')
        .update(`${istDate}:${tokenRaw}:${sig.kind}:${sig.key}`)
        .digest('hex')
        .slice(0, 32);

      const exp = DEDUPE_CACHE.get(dedupeDigest);
      if (exp && exp > now) {
        deduplicated++;
        continue;
      }
      DEDUPE_CACHE.set(dedupeDigest, now + DEDUPE_TTL_MS);

      const isNeg = sig.intent === 'negative_preference';
      const qualInc = isNeg ? 0 : 1;
      const posInc = sig.intent === 'positive_interest' ? 1 : 0;
      const infoInc = sig.intent === 'info_request' ? 1 : 0;
      const compInc = sig.intent === 'comparison' ? 1 : 0;
      const eligInc = sig.intent === 'eligibility_query' ? 1 : 0;
      const carInc = sig.intent === 'career_exploration' ? 1 : 0;
      const negInc = isNeg ? 1 : 0;

      upsertSignal.run(
        istDate, sig.kind, sig.key, sig.label, qualInc,
        posInc, infoInc, compInc, eligInc, carInc, negInc
      );
      accepted++;
      if (!isNeg) {
        qualifyingAccepted++;
        if (sig.kind === 'university' && sig.relatedCourses.length) {
          for (const courseLabel of sig.relatedCourses) {
            upsertUniCourse.run(istDate, sig.label, courseLabel);
          }
        }
        if (['course', 'university', 'exam', 'topic'].includes(sig.kind)) {
          upsertGeo.run(istDate, country, region, city, sig.kind, sig.label);
        }
      }
    }

    if (qualifyingAccepted > 0) {
      db.prepare(`
        INSERT INTO ollie_daily_summary (ist_date, qualifying_interactions, total_signals, voice_interactions, text_interactions, updated_at)
        VALUES (?, 1, ?, ?, ?, ?)
        ON CONFLICT(ist_date) DO UPDATE SET
          qualifying_interactions = qualifying_interactions + 1,
          total_signals = total_signals + excluded.total_signals,
          voice_interactions = voice_interactions + excluded.voice_interactions,
          text_interactions = text_interactions + excluded.text_interactions,
          updated_at = excluded.updated_at
      `).run(istDate, qualifyingAccepted, channel === 'voice' ? 1 : 0, channel === 'text' ? 1 : 0, now);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return { ok: true, accepted, deduplicated };
}

function shiftDateYmd(ymd, deltaDays) {
  const ts = Date.parse(`${ymd}T00:00:00Z`) + deltaDays * 86400000;
  return new Date(ts).toISOString().slice(0, 10);
}

function buildPreviousRange(range) {
  const days = listDateRangeDays(range.startDate, range.endDate);
  const span = Math.max(1, days.length);
  return {
    startDate: shiftDateYmd(range.startDate, -span),
    endDate: shiftDateYmd(range.startDate, -1)
  };
}

function queryKindRows(db, kind, range, prevRange, queryFilter, sortMode) {
  const curRows = db.prepare(`
    SELECT entity_key AS key, MAX(entity_label) AS label,
           SUM(qualifying_mentions) AS mentions,
           SUM(positive_count) AS positiveCount,
           SUM(info_count) AS infoCount,
           SUM(comparison_count) AS comparisonCount,
           SUM(eligibility_count) AS eligibilityCount,
           SUM(career_count) AS careerCount,
           SUM(negative_count) AS negativeCount
    FROM ollie_daily_signals
    WHERE ist_date BETWEEN ? AND ? AND kind = ?
    GROUP BY entity_key
    HAVING SUM(qualifying_mentions) > 0
  `).all(range.startDate, range.endDate, kind);

  const prevRows = db.prepare(`
    SELECT entity_key AS key, SUM(qualifying_mentions) AS mentions
    FROM ollie_daily_signals
    WHERE ist_date BETWEEN ? AND ? AND kind = ?
    GROUP BY entity_key
    HAVING SUM(qualifying_mentions) > 0
  `).all(prevRange.startDate, prevRange.endDate, kind);

  const prevMap = new Map(prevRows.map(r => [r.key, r.mentions || 0]));
  const totalQualifying = curRows.reduce((s, r) => s + (r.mentions || 0), 0);
  const qLower = String(queryFilter || '').trim().toLowerCase();

  let list = curRows.map(r => {
    const prevMentions = prevMap.get(r.key) || 0;
    const mentions = r.mentions || 0;
    const delta = mentions - prevMentions;
    const trendPct = prevMentions > 0
      ? Math.round((delta / prevMentions) * 100)
      : (mentions > 0 ? 100 : 0);
    const trendDir = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat';
    const sharePct = totalQualifying > 0 ? +((mentions / totalQualifying) * 100).toFixed(1) : 0;

    return {
      key: r.key,
      label: r.label,
      mentions,
      prevMentions,
      delta,
      trendPct,
      trendDir,
      sharePct,
      intents: {
        positive: r.positiveCount || 0,
        info: r.infoCount || 0,
        comparison: r.comparisonCount || 0,
        eligibility: r.eligibilityCount || 0,
        career: r.careerCount || 0,
        negativeFiltered: r.negativeCount || 0
      }
    };
  });

  if (qLower) {
    list = list.filter(x => x.label.toLowerCase().includes(qLower));
  }

  if (sortMode === 'freq_asc') list.sort((a, b) => a.mentions - b.mentions);
  else if (sortMode === 'trend_desc') list.sort((a, b) => b.delta - a.delta || b.mentions - a.mentions);
  else if (sortMode === 'alpha') list.sort((a, b) => a.label.localeCompare(b.label));
  else list.sort((a, b) => b.mentions - a.mentions);

  return { rows: list, totalMentions: totalQualifying };
}

export function getOllieInsights(db, range, filters = {}) {
  const prevRange = buildPreviousRange(range);
  const qFilter = String(filters.q || '').trim();
  const sortMode = String(filters.sort || 'freq_desc');
  const countryFilter = String(filters.country || '').trim();
  const stateFilter = String(filters.state || '').trim();
  const cityFilter = String(filters.city || '').trim();

  const summaryCur = db.prepare(`
    SELECT COALESCE(SUM(qualifying_interactions), 0) AS qualifyingInteractions,
           COALESCE(SUM(total_signals), 0) AS totalSignals,
           COALESCE(SUM(voice_interactions), 0) AS voiceInteractions,
           COALESCE(SUM(text_interactions), 0) AS textInteractions
    FROM ollie_daily_summary WHERE ist_date BETWEEN ? AND ?
  `).get(range.startDate, range.endDate);

  const summaryPrev = db.prepare(`
    SELECT COALESCE(SUM(qualifying_interactions), 0) AS qualifyingInteractions,
           COALESCE(SUM(total_signals), 0) AS totalSignals
    FROM ollie_daily_summary WHERE ist_date BETWEEN ? AND ?
  `).get(prevRange.startDate, prevRange.endDate);

  const negSuppressed = db.prepare(`
    SELECT COALESCE(SUM(negative_count), 0) AS c
    FROM ollie_daily_signals WHERE ist_date BETWEEN ? AND ?
  `).get(range.startDate, range.endDate).c;

  const days = listDateRangeDays(range.startDate, range.endDate);
  const dailyRows = db.prepare(`
    SELECT ist_date, qualifying_interactions, total_signals, voice_interactions, text_interactions
    FROM ollie_daily_summary WHERE ist_date BETWEEN ? AND ?
  `).all(range.startDate, range.endDate);
  const dailyMap = new Map(dailyRows.map(r => [r.ist_date, r]));
  const dailySeries = days.map(d => ({
    date: d,
    interactions: dailyMap.get(d)?.qualifying_interactions || 0,
    signals: dailyMap.get(d)?.total_signals || 0,
    voice: dailyMap.get(d)?.voice_interactions || 0,
    text: dailyMap.get(d)?.text_interactions || 0
  }));

  const topics = queryKindRows(db, 'topic', range, prevRange, qFilter, sortMode);
  const courses = queryKindRows(db, 'course', range, prevRange, qFilter, sortMode);
  const universities = queryKindRows(db, 'university', range, prevRange, qFilter, sortMode);
  const exams = queryKindRows(db, 'exam', range, prevRange, qFilter, sortMode);
  const keywords = queryKindRows(db, 'keyword', range, prevRange, qFilter, sortMode);
  const studyLocations = queryKindRows(db, 'study_location', range, prevRange, qFilter, sortMode);

  // Attach related courses to each university
  const uniCourseRows = db.prepare(`
    SELECT university_label AS uni, course_label AS course, SUM(co_mentions) AS count
    FROM ollie_daily_uni_courses
    WHERE ist_date BETWEEN ? AND ?
    GROUP BY university_label, course_label
    ORDER BY count DESC
  `).all(range.startDate, range.endDate);
  const uniCourseMap = new Map();
  for (const r of uniCourseRows) {
    if (!uniCourseMap.has(r.uni)) uniCourseMap.set(r.uni, []);
    uniCourseMap.get(r.uni).push({ course: r.course, count: r.count });
  }
  universities.rows = universities.rows.map(u => ({
    ...u,
    relatedCourses: (uniCourseMap.get(u.label) || []).slice(0, 4)
  }));

  // Geo breakdown (visitor approximate IP region + top entity there)
  const geoWhere = ['ist_date BETWEEN ? AND ?'];
  const geoParams = [range.startDate, range.endDate];
  if (countryFilter) { geoWhere.push('country = ?'); geoParams.push(countryFilter); }
  if (stateFilter) { geoWhere.push('region = ?'); geoParams.push(stateFilter); }
  if (cityFilter) { geoWhere.push('city = ?'); geoParams.push(cityFilter); }
  const geoSql = geoWhere.join(' AND ');

  const byVisitorRegion = db.prepare(`
    SELECT country, region AS state, city, kind, entity_label AS interest, SUM(mentions) AS mentions
    FROM ollie_daily_geo_signals
    WHERE ${geoSql}
    GROUP BY country, region, city, kind, entity_label
    ORDER BY mentions DESC
    LIMIT 60
  `).all(...geoParams);

  const geoCountryTotals = db.prepare(`
    SELECT country, SUM(mentions) AS mentions
    FROM ollie_daily_geo_signals
    WHERE ${geoSql}
    GROUP BY country ORDER BY mentions DESC LIMIT 25
  `).all(...geoParams);

  return {
    range,
    previousRange: prevRange,
    privacyGuarantee: 'Zero raw conversations, user questions, voice audio, or chat transcripts are stored or recoverable. All metrics reflect aggregated high-confidence educational signals only.',
    locationDisclaimer: 'Geographical breakdown uses approximate IP-derived region only (never GPS, home address, or local street inference). Local testing appears as Local / Private Network or Unknown.',
    kpis: {
      qualifyingInteractions: summaryCur.qualifyingInteractions,
      prevQualifyingInteractions: summaryPrev.qualifyingInteractions,
      totalSignals: summaryCur.totalSignals,
      prevTotalSignals: summaryPrev.totalSignals,
      voiceInteractions: summaryCur.voiceInteractions,
      textInteractions: summaryCur.textInteractions,
      distinctCourses: courses.rows.length,
      distinctUniversities: universities.rows.length,
      distinctExams: exams.rows.length,
      distinctTopics: topics.rows.length,
      negativePreferencesFiltered: negSuppressed
    },
    dailySeries,
    topics: topics.rows,
    courses: courses.rows,
    universities: universities.rows,
    exams: exams.rows,
    keywords: keywords.rows,
    locations: {
      byStudyDestination: studyLocations.rows,
      byVisitorRegion: qFilter
        ? byVisitorRegion.filter(r => `${r.country} ${r.state} ${r.city} ${r.interest}`.toLowerCase().includes(qFilter.toLowerCase()))
        : byVisitorRegion,
      byCountry: geoCountryTotals
    }
  };
}

export function purgeExpiredOllieData(db, retentionDays, tz = 'Asia/Kolkata') {
  const cutoffYmd = formatDateInTz(Date.now() - Math.max(7, retentionDays) * 86400000, tz);
  let deleted = 0;
  for (const tbl of ['ollie_daily_summary', 'ollie_daily_signals', 'ollie_daily_uni_courses', 'ollie_daily_geo_signals']) {
    deleted += db.prepare(`DELETE FROM ${tbl} WHERE ist_date < ?`).run(cutoffYmd).changes || 0;
  }
  return { deletedOllieAggregateRows: deleted, cutoffDate: cutoffYmd };
}
