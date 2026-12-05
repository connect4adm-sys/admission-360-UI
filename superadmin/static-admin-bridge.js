/* ============================================================
   ADMISSION-360 — STATIC GITHUB PAGES / BROWSER OPS BRIDGE
   Enables /superadmin/ UI directly on static hosts (GitHub Pages)
   without a Node.js backend, using real same-browser telemetry,
   anonymized Ollie signals, leads, and seeded CMS state stored in
   localStorage (zero fabricated stats; starts at 0 until recorded).
   Also supports optionally connecting a remote live Node backend.
   ============================================================ */
(function () {
  if (typeof window === 'undefined') return;

  const OPS_KEY = 'a360_static_ops_v1';
  const AUTH_SESSION_KEY = 'a360_static_admin_session_v1';
  const LIVE_ORIGIN_KEY = 'a360_live_api_origin';
  const AUTH_SALT = 'a360-static-v1:';
  // Salted SHA-256 of initial admin password (never stored in plaintext)
  const DEFAULT_PW_DIGEST = 'c3f71c81b55a6df059e34f0d64dd541023e1b056c5574b6a5d3e631958fa2ca5';

  const origFetch = window.fetch.bind(window);
  const OrigEventSource = window.EventSource;

  /* ---------- Pure-JS SHA-256 fallback (for non-HTTPS origins) ---------- */
  function sha256Hex(ascii) {
    if (window.crypto?.subtle && window.TextEncoder && window.isSecureContext) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(ascii)).then(buf =>
        Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
      );
    }
    const rightRotate = (v, a) => (v >>> a) | (v << (32 - a));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const utf8 = unescape(encodeURIComponent(ascii));
    const asciiBitLength = utf8.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    const padded = utf8 + '\x80';
    let padLen = padded.length;
    while (padLen % 64 - 56) padLen++;
    for (let i = 0; i < padLen; i++) {
      const code = i < padded.length ? padded.charCodeAt(i) : 0;
      words[i >> 2] |= code << ((3 - (i % 4)) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7]
          + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
          + ((e & hash[5]) ^ (~e & hash[6]))
          + k[i]
          + (w[i] = i < 16 ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash.pop();
        hash[4] = (hash[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return Promise.resolve(result);
  }

  /* ---------- Store helpers (shared localStorage['a360_static_ops_v1']) ---------- */
  function defaultFooterConfig() {
    const D = window.A360_DATA || {};
    const b = D.brand || {};
    return {
      brandTagline: 'Honest, student-first college & career admission guidance across India & 30 study-abroad destinations.',
      disclaimer: b.disclaimer || 'Indicative benchmarks compiled from official disclosures. Verify current fees & approvals on official university portals.',
      copyrightText: b.copyright || `© ${new Date().getFullYear()} Admission-360 · Educational Guidance & Admissions Support`,
      contact: {
        phone: b.phone || '+91 75008 03666',
        phoneHref: b.phoneHref || 'tel:+917500803666',
        email: b.email || 'hello@admission-360.com',
        emailHref: `mailto:${b.email || 'hello@admission-360.com'}`,
        whatsappLabel: 'WhatsApp Desk',
        whatsappHref: b.whatsappHref || 'https://wa.me/917500803666?text=Hi%20Admission-360%2C%20I%20visited%20your%20website%20and%20need%20admission%20%26%20counselling%20guidance.',
        address: b.address || 'Noida Extension (Greater Noida West), UP 201306',
        showPhone: true,
        showEmail: true,
        showWhatsapp: true,
        showAddress: true
      },
      socials: [
        { label: 'Instagram', url: b.instagram || 'https://www.instagram.com/', visible: true },
        { label: 'LinkedIn', url: b.linkedin || 'https://www.linkedin.com/', visible: true }
      ],
      columns: [
        {
          id: 'explore',
          title: 'Explore',
          visible: true,
          links: [
            { label: 'Colleges Directory', url: 'colleges.html', type: 'internal', visible: true },
            { label: 'Courses After 12th', url: 'courses.html', type: 'internal', visible: true },
            { label: 'Entrance Exams', url: 'exams.html', type: 'internal', visible: true },
            { label: 'Compare Colleges', url: 'compare-colleges/', type: 'internal', visible: true }
          ]
        },
        {
          id: 'counselling',
          title: 'Counselling',
          visible: true,
          links: [
            { label: 'Admissions Hub', url: 'admissions.html', type: 'internal', visible: true },
            { label: 'NEET Guidance', url: 'neet-guidance.html', type: 'internal', visible: true },
            { label: 'Study Abroad (30 Countries)', url: 'study-abroad.html', type: 'internal', visible: true },
            { label: 'Scholarships & Loans', url: 'scholarships-education-loans/', type: 'internal', visible: true }
          ]
        },
        {
          id: 'legal',
          title: 'Trust & Legal',
          visible: true,
          links: [
            { label: 'About Us', url: 'about.html', type: 'internal', visible: true },
            { label: 'Contact HQ', url: 'contact.html', type: 'internal', visible: true },
            { label: 'Privacy Policy', url: 'legal.html#privacy', type: 'internal', visible: true },
            { label: 'Verification Methodology', url: 'about.html#methodology', type: 'internal', visible: true }
          ]
        }
      ]
    };
  }

  function seedBlogs() {
    const D = window.A360_DATA || {};
    const raw = Array.isArray(D.blogs) ? D.blogs : (Array.isArray(D.blogArticles) ? D.blogArticles : []);
    const now = Date.now();
    return raw.map((a, idx) => {
      const html = Array.isArray(a.body) ? a.body.map(p => `<p>${p}</p>`).join('') : `<p>${a.summary || ''}</p>`;
      const words = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
      const cat = a.cat || a.category || 'Admission Guide';
      return {
        id: idx + 1,
        slug: a.slug || `guide-${idx + 1}`,
        title: a.title || `Admission Guide ${idx + 1}`,
        subtitle: a.summary || '',
        category: cat,
        author: a.author || 'Dev Chitransh',
        tags: [cat],
        seo_title: a.title || '',
        meta_description: a.summary || '',
        focus_keyword: cat.toLowerCase(),
        canonical_url: `https://www.admission-360.com/blog/${a.slug || ''}/`,
        featured_image: a.img || '',
        featured_caption: '',
        content_html: html,
        word_count: words,
        status: 'published',
        published_at: now - idx * 86400000,
        updated_at: now - idx * 86400000,
        scheduled_for: null,
        revisions: []
      };
    });
  }

  function readStore() {
    let store = null;
    try { store = JSON.parse(localStorage.getItem(OPS_KEY) || 'null'); } catch { store = null; }
    if (!store || typeof store !== 'object') store = {};
    if (!Array.isArray(store.events)) store.events = [];
    if (!Array.isArray(store.leads)) store.leads = [];
    if (!Array.isArray(store.ollieSignals)) store.ollieSignals = [];
    if (!Array.isArray(store.blogs) || (!store.blogsSeeded && store.blogs.length === 0 && !store.blogsUserDeleted)) {
      const seeded = seedBlogs();
      store.blogs = seeded;
      if (seeded.length) store.blogsSeeded = true;
    }
    if (!store.footer) {
      const cfg = defaultFooterConfig();
      store.footer = {
        draft: { id: 1, status: 'published', note: 'Default site footer', config: cfg, created_at: Date.now(), published_at: Date.now() },
        published: { id: 1, status: 'published', note: 'Default site footer', config: cfg, created_at: Date.now(), published_at: Date.now() },
        versions: [{ id: 1, status: 'published', note: 'Initial baseline', config: cfg, created_at: Date.now(), published_at: Date.now() }]
      };
    }
    if (!store.settings) {
      store.settings = {
        reportingTimezone: 'Asia/Kolkata',
        liveActiveSeconds: 60,
        retentionDays: 180,
        trackingEnabled: true,
        consentRequired: false,
        heartbeatSeconds: 25,
        geoMode: 'headers_only'
      };
    }
    if (!store.pwDigest) store.pwDigest = DEFAULT_PW_DIGEST;
    if (typeof store.pwMustRotate !== 'boolean') store.pwMustRotate = false;
    return store;
  }

  function writeStore(store) {
    try { localStorage.setItem(OPS_KEY, JSON.stringify(store)); } catch { }
  }

  /* ---------- Date Range & Metrics Computation ---------- */
  function istDateKey(ts) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ts));
    } catch {
      return new Date(ts).toISOString().slice(0, 10);
    }
  }

  function resolveRange(params) {
    const tz = 'Asia/Kolkata';
    const preset = params.get('preset') || '7d';
    const now = Date.now();
    const dayMs = 86400000;
    let startDate = istDateKey(now - 6 * dayMs);
    let endDate = istDateKey(now);
    let label = 'Last 7 Days';
    let mode = 'rolling';

    if (preset === 'today') {
      startDate = endDate = istDateKey(now);
      label = 'Today';
      mode = 'calendar_day';
    } else if (preset === 'yesterday') {
      startDate = endDate = istDateKey(now - dayMs);
      label = 'Yesterday';
      mode = 'calendar_day';
    } else if (preset === '30d') {
      startDate = istDateKey(now - 29 * dayMs);
      label = 'Last 30 Days';
    } else if (preset === 'custom' && params.get('start') && params.get('end')) {
      startDate = params.get('start');
      endDate = params.get('end');
      label = `${startDate} to ${endDate}`;
      mode = 'custom_range';
    }

    const dates = [];
    let cur = Date.parse(`${startDate}T00:00:00Z`);
    const endMs = Date.parse(`${endDate}T00:00:00Z`);
    while (!Number.isNaN(cur) && cur <= endMs && dates.length < 90) {
      dates.push(new Date(cur).toISOString().slice(0, 10));
      cur += dayMs;
    }
    return { preset, label, mode, timezone: tz, startDate, endDate, dates };
  }

  function filterByDate(items, range) {
    return items.filter(it => {
      const k = istDateKey(it.ts || it.created_at || 0);
      return k >= range.startDate && k <= range.endDate;
    });
  }

  function detectSource(ev) {
    const ref = String(ev.referrer || '').toLowerCase();
    if (ev.utmSource) return { source: ev.utmSource, channel: ev.utmMedium || 'Campaign' };
    if (ev.hasPaidClickId) return { source: 'Paid Search / Social', channel: 'Paid' };
    if (!ref) return { source: 'Direct', channel: 'Direct' };
    if (ref.includes('google')) return { source: 'Google', channel: 'Organic Search' };
    if (ref.includes('bing')) return { source: 'Bing', channel: 'Organic Search' };
    if (ref.includes('github')) return { source: 'GitHub', channel: 'Referral' };
    try { return { source: new URL(ev.referrer).hostname, channel: 'Referral' }; } catch { return { source: 'Referral', channel: 'Referral' }; }
  }

  function detectDevice(ua) {
    const s = String(ua || navigator.userAgent || '').toLowerCase();
    if (/ipad|tablet/.test(s)) return 'Tablet';
    if (/mobi|android|iphone/.test(s)) return 'Mobile';
    return 'Desktop';
  }

  function computeSeo(post) {
    const issues = [];
    const stLen = (post.seo_title || post.title || '').length;
    const mdLen = (post.meta_description || '').length;
    if (stLen < 20 || stLen > 72) issues.push('SEO title outside 25–72 chars');
    if (mdLen < 110 || mdLen > 175) issues.push('Meta description outside 110–175 chars');
    if ((post.word_count || 0) < 350) issues.push('Under 350 words');
    if (!(post.focus_keyword || '').trim()) issues.push('Add focus keyword');
    return { seoStatus: issues.length === 0 ? 'Good' : issues.length <= 2 ? 'Needs Review' : 'Poor', seoIssues: issues };
  }

  function buildOverview(store, range) {
    const evs = filterByDate(store.events, range);
    const leads = filterByDate(store.leads, range);
    const sessions = new Set(evs.map(e => e.sessionId).filter(Boolean));
    const visitors = new Set(evs.map(e => e.visitorId).filter(Boolean));
    const pageViews = evs.filter(e => e.eventType === 'page_view').length;
    const ctaClicks = evs.filter(e => e.eventType === 'cta_click').length;
    const totalDwellMs = evs.filter(e => e.eventType === 'heartbeat' || e.eventType === 'page_exit').reduce((s, e) => s + (Number(e.dwellMs) || 0), 0);
    const avgEngagementSec = sessions.size ? Math.round(totalDwellMs / 1000 / sessions.size) : 0;

    const liveCutoff = Date.now() - (store.settings.liveActiveSeconds || 60) * 1000;
    const liveActiveUsers = new Set(store.events.filter(e => e.ts >= liveCutoff).map(e => e.visitorId).filter(Boolean)).size;

    const seriesMap = new Map();
    for (const d of range.dates) seriesMap.set(d, { date: d, visitorsSet: new Set(), pageViews: 0, leads: 0 });
    for (const e of evs) {
      const bucket = seriesMap.get(istDateKey(e.ts));
      if (!bucket) continue;
      if (e.visitorId) bucket.visitorsSet.add(e.visitorId);
      if (e.eventType === 'page_view') bucket.pageViews++;
    }
    for (const l of leads) {
      const bucket = seriesMap.get(istDateKey(l.created_at));
      if (bucket) bucket.leads++;
    }
    const dailySeries = Array.from(seriesMap.values()).map(b => ({ date: b.date, visitors: b.visitorsSet.size, pageViews: b.pageViews, leads: b.leads }));

    const srcMap = new Map();
    for (const e of evs) {
      const { source, channel } = detectSource(e);
      if (!srcMap.has(source)) srcMap.set(source, { source, channel, visitorsSet: new Set() });
      if (e.visitorId) srcMap.get(source).visitorsSet.add(e.visitorId);
    }
    const topSources = Array.from(srcMap.values()).map(s => ({ source: s.source, channel: s.channel, visitors: s.visitorsSet.size })).sort((a, b) => b.visitors - a.visitors).slice(0, 6);

    const pgMap = new Map();
    for (const e of evs) {
      const pg = e.pageUrl || '/';
      if (!pgMap.has(pg)) pgMap.set(pg, { page: pg, views: 0, ctaClicks: 0, leads: 0 });
      const row = pgMap.get(pg);
      if (e.eventType === 'page_view') row.views++;
      if (e.eventType === 'cta_click') row.ctaClicks++;
    }
    for (const l of leads) {
      const pg = l.source_page || '/';
      if (!pgMap.has(pg)) pgMap.set(pg, { page: pg, views: 0, ctaClicks: 0, leads: 0 });
      pgMap.get(pg).leads++;
    }
    const topPages = Array.from(pgMap.values()).sort((a, b) => b.views - a.views).slice(0, 8);

    const tzGuess = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Browser';
    const topLocations = visitors.size ? [{ city: 'Browser Local', region: tzGuess, country: 'Same Device', visitors: visitors.size }] : [];

    return {
      range,
      kpis: {
        totalSessions: sessions.size,
        uniqueVisitors: visitors.size,
        liveActiveUsers,
        totalPageViews: pageViews,
        ctaClicks,
        avgEngagementSec,
        totalLeads: leads.length,
        conversionRatePct: sessions.size ? Number(((leads.length / sessions.size) * 100).toFixed(1)) : 0
      },
      dailySeries,
      topSources,
      topPages,
      topLocations
    };
  }

  function buildLive(store) {
    const threshold = store.settings.liveActiveSeconds || 60;
    const cutoff = Date.now() - threshold * 1000;
    const liveEvs = store.events.filter(e => e.ts >= cutoff);
    const sessions = new Map();
    for (const e of liveEvs) {
      if (!e.sessionId) continue;
      if (!sessions.has(e.sessionId)) {
        sessions.set(e.sessionId, {
          sessionId: e.sessionId,
          visitorId: e.visitorId,
          current_page: e.pageUrl || '/',
          city: 'Browser Local',
          country: 'Static Mode',
          device_category: detectDevice(e.ua),
          browser_category: 'Browser',
          last_source: detectSource(e).source,
          engaged_ms: 0,
          ts: e.ts
        });
      }
      const s = sessions.get(e.sessionId);
      s.current_page = e.pageUrl || s.current_page;
      s.engaged_ms += Number(e.dwellMs) || 0;
      if (e.ts > s.ts) s.ts = e.ts;
    }
    const activeSessions = Array.from(sessions.values());
    const liveVisitors = new Set(liveEvs.map(e => e.visitorId).filter(Boolean));
    const byPage = Array.from(activeSessions.reduce((m, s) => m.set(s.current_page, (m.get(s.current_page) || 0) + 1), new Map()).entries()).map(([page, users]) => ({ page, users }));
    const byDevice = Array.from(activeSessions.reduce((m, s) => m.set(s.device_category, (m.get(s.device_category) || 0) + 1), new Map()).entries()).map(([device, users]) => ({ device, users }));
    return {
      liveActiveUsers: liveVisitors.size,
      activeSessionsCount: activeSessions.length,
      thresholdSeconds: threshold,
      serverTime: Date.now(),
      methodology: 'Real-time same-browser session tracking (Static GitHub Pages Mode)',
      byPage,
      byCountry: liveVisitors.size ? [{ country: 'Browser Local', users: liveVisitors.size }] : [],
      byDevice,
      activeSessions,
      recentActivity: store.events.slice(-15).reverse().map(e => ({ event_type: e.eventType, page_url: e.pageUrl || '/', section_name: e.sectionName || '', city: 'Browser Local', country: 'Static', ts: e.ts }))
    };
  }

  function buildPages(store, range) {
    const evs = filterByDate(store.events, range);
    const leads = filterByDate(store.leads, range);
    const pMap = new Map();
    const sMap = new Map();
    for (const e of evs) {
      const pg = e.pageUrl || '/';
      if (!pMap.has(pg)) pMap.set(pg, { pageUrl: pg, visitorsSet: new Set(), views: 0, dwellMs: 0, scrollSum: 0, scrollCnt: 0, ctaClicks: 0, exits: 0, leads: 0 });
      const p = pMap.get(pg);
      if (e.visitorId) p.visitorsSet.add(e.visitorId);
      if (e.eventType === 'page_view') p.views++;
      if (e.eventType === 'cta_click') p.ctaClicks++;
      if (e.eventType === 'heartbeat' || e.eventType === 'page_exit') p.dwellMs += Number(e.dwellMs) || 0;
      if (e.eventType === 'page_exit') p.exits++;
      if (typeof e.scrollPct === 'number') { p.scrollSum += e.scrollPct; p.scrollCnt++; }
      if (e.eventType === 'section_view' || e.eventType === 'section_dwell') {
        const key = `${pg}::${e.sectionId || 'sec'}`;
        if (!sMap.has(key)) sMap.set(key, { pageUrl: pg, sectionId: e.sectionId || 'sec', sectionName: e.sectionName || e.sectionId || 'Section', views: 0, dwellMs: 0, ctaClicks: 0 });
        const sec = sMap.get(key);
        if (e.eventType === 'section_view') sec.views++;
        if (e.eventType === 'section_dwell') sec.dwellMs += Number(e.dwellMs) || 0;
      }
    }
    for (const l of leads) {
      const pg = l.source_page || '/';
      if (!pMap.has(pg)) pMap.set(pg, { pageUrl: pg, visitorsSet: new Set(), views: 0, dwellMs: 0, scrollSum: 0, scrollCnt: 0, ctaClicks: 0, exits: 0, leads: 0 });
      pMap.get(pg).leads++;
    }
    const pages = Array.from(pMap.values()).map(p => ({
      pageUrl: p.pageUrl,
      visitors: p.visitorsSet.size,
      views: p.views,
      avgEngagedSec: p.visitorsSet.size ? Math.round(p.dwellMs / 1000 / p.visitorsSet.size) : 0,
      avgScrollPct: p.scrollCnt ? Math.round(p.scrollSum / p.scrollCnt) : 0,
      ctaClicks: p.ctaClicks,
      exits: p.exits,
      exitRatePct: p.views ? Math.round((p.exits / p.views) * 100) : 0,
      leads: p.leads,
      conversionRatePct: p.visitorsSet.size ? Number(((p.leads / p.visitorsSet.size) * 100).toFixed(1)) : 0,
      opportunityFlag: p.views >= 3 && p.leads === 0 ? 'Low Lead Conversion' : 'Normal'
    })).sort((a, b) => b.views - a.views);

    const sections = Array.from(sMap.values()).map(s => {
      const pgViews = pMap.get(s.pageUrl)?.views || 1;
      const rate = Math.min(100, Math.round((s.views / pgViews) * 100));
      return { pageUrl: s.pageUrl, sectionId: s.sectionId, sectionName: s.sectionName, views: s.views, viewRatePct: rate, skippedPct: Math.max(0, 100 - rate), avgDwellSec: s.views ? Math.round(s.dwellMs / 1000 / s.views) : 0, ctaClicks: s.ctaClicks };
    });

    return {
      range,
      measurementNote: 'Measured from real browser visits, section IntersectionObserver (>=45% visible for >=1.2s), and dwell events stored locally on this browser.',
      pages,
      sections
    };
  }

  function buildOllieInsights(store, range, params) {
    const q = (params.get('q') || '').trim().toLowerCase();
    const sort = params.get('sort') || 'freq_desc';
    const sigs = filterByDate(store.ollieSignals, range);
    const totalInteractions = new Set(sigs.map(s => s.interactionTs || s.ts)).size;

    const bucket = (kindFilter) => {
      const map = new Map();
      for (const s of sigs) {
        if (kindFilter && s.kind !== kindFilter) continue;
        if (s.intent === 'negative') continue;
        const lbl = s.label || s.key;
        if (!lbl || (q && !lbl.toLowerCase().includes(q))) continue;
        if (!map.has(lbl)) map.set(lbl, { label: lbl, key: s.key, mentions: 0, intents: { positive: 0, eligibility: 0, comparison: 0, career: 0, info: 0 } });
        const row = map.get(lbl);
        row.mentions++;
        const rawIt = s.intent || 'info';
        const it = rawIt.includes('elig') ? 'eligibility'
          : rawIt.includes('comp') ? 'comparison'
            : rawIt.includes('career') ? 'career'
              : rawIt.includes('pos') ? 'positive'
                : 'info';
        row.intents[it] = (row.intents[it] || 0) + 1;
      }
      const total = Array.from(map.values()).reduce((a, b) => a + b.mentions, 0) || 1;
      const rows = Array.from(map.values()).map(r => ({
        label: r.label,
        mentions: r.mentions,
        sharePct: Math.round((r.mentions / total) * 100),
        trendDir: 'flat',
        delta: 0,
        prevMentions: 0,
        intents: r.intents
      }));
      if (sort === 'alpha') rows.sort((a, b) => a.label.localeCompare(b.label));
      else if (sort === 'freq_asc') rows.sort((a, b) => a.mentions - b.mentions);
      else rows.sort((a, b) => b.mentions - a.mentions);
      return rows;
    };

    const seriesMap = new Map();
    for (const d of range.dates) seriesMap.set(d, { date: d, signals: 0, interactionsSet: new Set() });
    for (const s of sigs) {
      const b = seriesMap.get(istDateKey(s.ts));
      if (b) { b.signals++; b.interactionsSet.add(s.interactionTs || s.ts); }
    }

    const courses = bucket('course');
    const universities = bucket('university');
    const exams = bucket('exam');
    const topics = bucket('topic');
    const keywords = bucket('keyword');
    const studyLoc = bucket('location');

    return {
      range,
      previousRange: range,
      privacyGuarantee: 'Privacy-First Guarantee: Zero raw conversations, chat messages, or voice transcripts are stored or transmitted. Only normalized educational interest counts live here.',
      locationDisclaimer: 'Location breakdown uses browser timezone/region only (no GPS). Connect a live Node server for multi-visitor server-side geo telemetry.',
      kpis: {
        qualifyingInteractions: totalInteractions,
        voiceInteractions: sigs.filter(s => s.channel === 'voice').length,
        textInteractions: sigs.filter(s => s.channel !== 'voice').length,
        totalSignals: sigs.length,
        prevTotalSignals: 0,
        distinctCourses: courses.length,
        distinctUniversities: universities.length,
        distinctExams: exams.length,
        negativePreferencesFiltered: sigs.filter(s => s.intent === 'negative').length
      },
      dailySeries: Array.from(seriesMap.values()).map(b => ({ date: b.date, signals: b.signals, interactions: b.interactionsSet.size })),
      topics,
      courses,
      universities,
      exams,
      keywords,
      locations: { byStudyDestination: studyLoc, byVisitorRegion: [] }
    };
  }

  /* ---------- Auth & UI Live-Server Connector ---------- */
  function isAuthed() {
    try { return sessionStorage.getItem(AUTH_SESSION_KEY) === '1'; } catch { return false; }
  }
  function setAuthed(v) {
    try {
      if (v) sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      else sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch { }
  }

  function injectStaticModeBanner() {
    if (document.getElementById('a360StaticBanner')) return;
    const content = document.getElementById('contentArea');
    if (!content) return;
    const banner = document.createElement('div');
    banner.id = 'a360StaticBanner';
    banner.className = 'info-banner';
    banner.style.cssText = 'margin:14px 22px 0;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap';
    banner.innerHTML = `
      <span><strong>GitHub Pages Static Mode:</strong> Metrics start at 0 and show real activity recorded from this browser (leads, Ollie normalized educational signals, page views). Connect a live Node.js server (<code>node server/admin-server.mjs</code>) for site-wide multi-visitor analytics.</span>
      <button type="button" class="btn btn-secondary btn-sm" id="a360ConnectNodeBtn">Connect Live Server</button>
    `;
    content.parentNode.insertBefore(banner, content);
    document.getElementById('a360ConnectNodeBtn')?.addEventListener('click', () => {
      const cur = localStorage.getItem(LIVE_ORIGIN_KEY) || '';
      const next = prompt('Enter live Admission-360 Node server URL (e.g. https://api.admission-360.com), or leave empty for Static GitHub Pages Mode:', cur);
      if (next === null) return;
      if (next.trim()) localStorage.setItem(LIVE_ORIGIN_KEY, next.trim().replace(/\/$/, ''));
      else localStorage.removeItem(LIVE_ORIGIN_KEY);
      window.location.reload();
    });
  }

  /* ---------- Detect whether same-origin or saved live Node backend exists ---------- */
  let modePromise = null;
  function resolveBackendMode() {
    if (modePromise) return modePromise;
    const savedOrigin = (() => { try { return localStorage.getItem(LIVE_ORIGIN_KEY) || ''; } catch { return ''; } })();
    if (location.hostname.endsWith('.github.io') || location.protocol === 'file:') {
      if (!savedOrigin) {
        modePromise = Promise.resolve({ mode: 'static', origin: '' });
        return modePromise;
      }
      modePromise = origFetch(`${savedOrigin}/api/public/tracking-config`, { cache: 'no-store' })
        .then(r => (r.ok && (r.headers.get('content-type') || '').includes('json') ? { mode: 'live', origin: savedOrigin } : { mode: 'static', origin: '' }))
        .catch(() => ({ mode: 'static', origin: '' }));
      return modePromise;
    }
    modePromise = origFetch('/api/public/tracking-config', { cache: 'no-store' })
      .then(r => (r.ok && (r.headers.get('content-type') || '').includes('json') ? { mode: 'live', origin: '' } : { mode: 'static', origin: '' }))
      .catch(() => ({ mode: 'static', origin: '' }));
    return modePromise;
  }

  function jsonResp(status, obj) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  /* ---------- Intercept fetch('/api/admin/...') cleanly ---------- */
  window.fetch = async function (input, init = {}) {
    const rawUrl = typeof input === 'string' ? input : (input?.url || '');
    const u = new URL(rawUrl, location.href);
    if (!u.pathname.startsWith('/api/admin')) {
      return origFetch(input, init);
    }

    const backend = await resolveBackendMode();
    if (backend.mode === 'live') {
      const target = backend.origin ? `${backend.origin}${u.pathname}${u.search}` : rawUrl;
      return origFetch(target, init);
    }

    injectStaticModeBanner();
    const method = (init.method || 'GET').toUpperCase();
    const body = init.body ? (() => { try { return JSON.parse(init.body); } catch { return {}; } })() : {};
    const store = readStore();
    const path = u.pathname;
    const range = resolveRange(u.searchParams);

    if (path === '/api/admin/auth/login' && method === 'POST') {
      const digest = await sha256Hex(AUTH_SALT + String(body.password || ''));
      if (digest !== store.pwDigest) {
        return jsonResp(401, { error: 'Invalid password.' });
      }
      setAuthed(true);
      return jsonResp(200, { ok: true, passwordMustRotate: store.pwMustRotate, expiresAt: Date.now() + 8 * 3600 * 1000 });
    }
    if (path === '/api/admin/auth/logout' && method === 'POST') {
      setAuthed(false);
      return jsonResp(200, { ok: true });
    }
    if (!isAuthed()) {
      return jsonResp(401, { error: 'Unauthorized' });
    }

    if (path === '/api/admin/auth/me') {
      return jsonResp(200, { authenticated: true, passwordMustRotate: store.pwMustRotate, expiresAt: Date.now() + 8 * 3600 * 1000, timezone: 'Asia/Kolkata' });
    }
    if (path === '/api/admin/auth/password' && method === 'POST') {
      const curDig = await sha256Hex(AUTH_SALT + String(body.currentPassword || ''));
      if (curDig !== store.pwDigest) return jsonResp(400, { error: 'Current password is incorrect.' });
      if (String(body.newPassword || '').length < 8) return jsonResp(400, { error: 'Password must be at least 8 characters.' });
      store.pwDigest = await sha256Hex(AUTH_SALT + String(body.newPassword));
      store.pwMustRotate = false;
      writeStore(store);
      return jsonResp(200, { ok: true });
    }
    if (path === '/api/admin/auth/sessions') {
      return jsonResp(200, { sessions: [{ isCurrent: true, userAgent: navigator.userAgent, createdAt: Date.now(), expiresAt: Date.now() + 8 * 3600 * 1000 }] });
    }
    if (path === '/api/admin/auth/revoke-others') return jsonResp(200, { ok: true, revoked: 0 });

    if (path === '/api/admin/overview') return jsonResp(200, buildOverview(store, range));
    if (path === '/api/admin/live') return jsonResp(200, buildLive(store));
    if (path === '/api/admin/pages') return jsonResp(200, buildPages(store, range));
    if (path === '/api/admin/ollie/insights') return jsonResp(200, buildOllieInsights(store, range, u.searchParams));

    if (path === '/api/admin/locations') {
      const ov = buildOverview(store, range);
      const vis = ov.kpis.uniqueVisitors;
      return jsonResp(200, {
        range,
        accuracyDisclaimer: 'Browser timezone/local device mode on static host (no GPS).',
        byCountry: vis ? [{ country: 'Browser Local', visitors: vis, sessions: ov.kpis.totalSessions, leads: ov.kpis.totalLeads, conversionRatePct: ov.kpis.conversionRatePct }] : [],
        byState: vis ? [{ state: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local', country: 'Browser Local', visitors: vis, sessions: ov.kpis.totalSessions }] : [],
        byCity: ov.topLocations.map(l => ({ city: l.city, state: l.region, country: l.country, localitySample: 'Timezone estimate', visitors: l.visitors, leads: ov.kpis.totalLeads, conversionRatePct: ov.kpis.conversionRatePct }))
      });
    }

    if (path === '/api/admin/acquisition') {
      const ov = buildOverview(store, range);
      const evs = filterByDate(store.events, range);
      const devMap = new Map();
      for (const e of evs) {
        const d = detectDevice(e.ua);
        if (!devMap.has(d)) devMap.set(d, new Set());
        if (e.visitorId) devMap.get(d).add(e.visitorId);
      }
      return jsonResp(200, {
        range,
        sources: ov.topSources.map(s => ({ source: s.source, channel: s.channel, visitors: s.visitors, sessions: s.visitors, avgEngagedSec: ov.kpis.avgEngagementSec, leads: ov.kpis.totalLeads, conversionRatePct: ov.kpis.conversionRatePct })),
        campaigns: [],
        byCountry: ov.topLocations.map(l => ({ country: l.country, visitors: l.visitors })),
        byDevice: Array.from(devMap.entries()).map(([device, set]) => ({ device, visitors: set.size }))
      });
    }

    if (path === '/api/admin/leads') {
      const search = (u.searchParams.get('search') || '').trim().toLowerCase();
      const status = u.searchParams.get('status') || 'All';
      const sort = u.searchParams.get('sort') || 'newest';
      const allDates = u.searchParams.get('allDates') === '1';
      let rows = allDates ? [...store.leads] : filterByDate(store.leads, range);
      if (status !== 'All') rows = rows.filter(r => r.status === status);
      if (search) rows = rows.filter(r => `${r.name} ${r.phone} ${r.email} ${r.interest} ${r.college_interest} ${r.source_page}`.toLowerCase().includes(search));
      if (sort === 'oldest') rows.sort((a, b) => a.created_at - b.created_at);
      else if (sort === 'name') rows.sort((a, b) => String(a.name).localeCompare(String(b.name)));
      else rows.sort((a, b) => b.created_at - a.created_at);
      const stMap = new Map();
      store.leads.forEach(l => stMap.set(l.status || 'New', (stMap.get(l.status || 'New') || 0) + 1));
      const page = Math.max(1, parseInt(u.searchParams.get('page') || '1', 10) || 1);
      const pageSize = 25;
      return jsonResp(200, {
        total: rows.length,
        page,
        pageSize,
        statusCounts: Array.from(stMap.entries()).map(([s, count]) => ({ status: s, count })),
        rows: rows.slice((page - 1) * pageSize, page * pageSize)
      });
    }

    const leadM = path.match(/^\/api\/admin\/leads\/(\d+)$/);
    if (leadM) {
      const id = Number(leadM[1]);
      const lead = store.leads.find(l => l.id === id);
      if (!lead) return jsonResp(404, { error: 'Lead not found' });
      if (method === 'PATCH') {
        if (body.status) lead.status = body.status;
        if (typeof body.notes === 'string') lead.notes = body.notes;
        writeStore(store);
        return jsonResp(200, { ok: true, lead });
      }
      return jsonResp(200, { lead });
    }

    /* Blogs */
    if (path === '/api/admin/blogs' && method === 'GET') {
      const q = (u.searchParams.get('search') || '').trim().toLowerCase();
      const status = u.searchParams.get('status') || 'All';
      const cat = u.searchParams.get('category') || 'All';
      let posts = store.blogs.map(p => ({ ...p, ...computeSeo(p) }));
      const catMap = new Map();
      store.blogs.forEach(p => catMap.set(p.category, (catMap.get(p.category) || 0) + 1));
      const counts = {
        total: store.blogs.length,
        published: store.blogs.filter(p => p.status === 'published').length,
        draft: store.blogs.filter(p => p.status === 'draft').length,
        scheduled: store.blogs.filter(p => p.status === 'scheduled').length
      };
      if (status !== 'All') posts = posts.filter(p => p.status === status);
      if (cat !== 'All') posts = posts.filter(p => p.category === cat);
      if (q) posts = posts.filter(p => `${p.title} ${p.slug} ${p.author} ${p.category}`.toLowerCase().includes(q));
      return jsonResp(200, {
        counts,
        categories: Array.from(catMap.entries()).map(([category, count]) => ({ category, count })),
        posts
      });
    }
    if (path === '/api/admin/blogs' && method === 'POST') {
      const nextId = store.blogs.reduce((m, p) => Math.max(m, p.id), 0) + 1;
      const slug = (body.slug || String(body.title || 'post').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || `post-${nextId}`;
      const words = String(body.content_html || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
      const post = {
        id: nextId, ...body, slug, word_count: words,
        published_at: body.status === 'published' ? Date.now() : null,
        updated_at: Date.now(),
        revisions: [{ id: 1, title: body.title, summary: 'Created', content_html: body.content_html, created_at: Date.now() }]
      };
      store.blogs.unshift(post);
      writeStore(store);
      return jsonResp(201, { ok: true, post });
    }
    if (path === '/api/admin/blogs/bulk' && method === 'POST') {
      const ids = new Set(body.ids || []);
      store.blogs.forEach(p => { if (ids.has(p.id)) { p.status = body.status; p.updated_at = Date.now(); } });
      writeStore(store);
      return jsonResp(200, { ok: true });
    }
    const blogRevM = path.match(/^\/api\/admin\/blogs\/(\d+)\/revisions$/);
    if (blogRevM) {
      const post = store.blogs.find(p => p.id === Number(blogRevM[1]));
      return jsonResp(200, { revisions: post?.revisions || [] });
    }
    const blogItemM = path.match(/^\/api\/admin\/blogs\/(\d+)$/);
    if (blogItemM) {
      const id = Number(blogItemM[1]);
      const idx = store.blogs.findIndex(p => p.id === id);
      if (idx === -1) return jsonResp(404, { error: 'Article not found' });
      if (method === 'GET') return jsonResp(200, { post: store.blogs[idx] });
      if (method === 'PUT') {
        const prev = store.blogs[idx];
        const words = String(body.content_html || prev.content_html || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
        const revs = Array.isArray(prev.revisions) ? prev.revisions : [];
        revs.unshift({ id: revs.length + 1, title: prev.title, summary: body.isAutosave ? 'Autosave' : 'Manual save', content_html: prev.content_html, created_at: Date.now() });
        store.blogs[idx] = { ...prev, ...body, word_count: words, updated_at: Date.now(), revisions: revs.slice(0, 10) };
        writeStore(store);
        return jsonResp(200, { ok: true, post: store.blogs[idx] });
      }
      if (method === 'DELETE') {
        store.blogs.splice(idx, 1);
        store.blogsUserDeleted = true;
        writeStore(store);
        return jsonResp(200, { ok: true });
      }
    }

    /* Footer */
    if (path === '/api/admin/footer') return jsonResp(200, store.footer);
    if (path === '/api/admin/footer/draft' && method === 'POST') {
      const id = store.footer.versions.length + 1;
      const ver = { id, status: 'draft', note: body.note || 'Draft saved', config: body.config, created_at: Date.now() };
      store.footer.draft = ver;
      store.footer.versions.unshift(ver);
      writeStore(store);
      return jsonResp(200, store.footer);
    }
    if (path === '/api/admin/footer/publish' && method === 'POST') {
      const id = store.footer.versions.length + 1;
      const ver = { id, status: 'published', note: body.note || 'Published', config: body.config, created_at: Date.now(), published_at: Date.now() };
      store.footer.draft = ver;
      store.footer.published = ver;
      store.footer.versions.unshift(ver);
      writeStore(store);
      return jsonResp(200, store.footer);
    }
    const footRestM = path.match(/^\/api\/admin\/footer\/restore\/(\d+)$/);
    if (footRestM && method === 'POST') {
      const ver = store.footer.versions.find(v => v.id === Number(footRestM[1]));
      if (!ver) return jsonResp(404, { error: 'Footer version not found' });
      store.footer.draft = ver;
      if (body.publish) store.footer.published = ver;
      writeStore(store);
      return jsonResp(200, store.footer);
    }

    /* Settings & Maintenance */
    if (path === '/api/admin/settings' && method === 'GET') {
      return jsonResp(200, { ...store.settings, passwordMustRotate: store.pwMustRotate, hiddenAdminPrefix: '/superadmin' });
    }
    if (path === '/api/admin/settings' && method === 'PUT') {
      store.settings = { ...store.settings, ...body };
      writeStore(store);
      return jsonResp(200, { ok: true });
    }
    if (path === '/api/admin/maintenance/cleanup' && method === 'POST') {
      const days = store.settings.retentionDays || 180;
      const cut = Date.now() - days * 86400000;
      const before = store.events.length;
      store.events = store.events.filter(e => (e.ts || 0) >= cut);
      writeStore(store);
      return jsonResp(200, { ok: true, deletedRawEvents: before - store.events.length });
    }

    return jsonResp(404, { error: 'Unknown static admin endpoint' });
  };

  /* ---------- EventSource shim for Live Visitors stream in static mode ---------- */
  if (OrigEventSource) {
    window.EventSource = function (url, opts) {
      if (!String(url).startsWith('/api/admin/live/stream')) {
        return new OrigEventSource(url, opts);
      }
      const listeners = new Map();
      const fake = {
        onmessage: null,
        onerror: null,
        addEventListener(t, fn) { listeners.set(t, [...(listeners.get(t) || []), fn]); },
        close() { clearInterval(timer); }
      };
      let timer = null;
      resolveBackendMode().then(backend => {
        if (backend.mode === 'live') {
          const real = new OrigEventSource(backend.origin ? `${backend.origin}${url}` : url, opts);
          real.onmessage = e => fake.onmessage && fake.onmessage(e);
          real.onerror = e => fake.onerror && fake.onerror(e);
          fake.close = () => real.close();
          return;
        }
        const emit = () => {
          const data = JSON.stringify(buildLive(readStore()));
          const ev = { data };
          if (fake.onmessage) fake.onmessage(ev);
        };
        emit();
        timer = setInterval(emit, 4000);
      });
      return fake;
    };
  }

  /* ---------- Client-side CSV download for Leads CRM in static mode ---------- */
  document.addEventListener('click', async e => {
    const btn = e.target.closest('#exportLeadsCsvBtn, #exportLeadsXlsBtn');
    if (!btn) return;
    const backend = await resolveBackendMode();
    if (backend.mode === 'live') return;
    e.stopImmediatePropagation();
    const leads = readStore().leads;
    const rows = [['ID', 'Name', 'Phone', 'Email', 'Type', 'Interest', 'College', 'Source Page', 'Status', 'Created At']];
    leads.forEach(l => rows.push([l.id, l.name, l.phone, l.email, l.kind, l.interest, l.college_interest, l.source_page, l.status, new Date(l.created_at).toISOString()]));
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = btn.id === 'exportLeadsXlsBtn' ? 'admission360-leads.xls' : 'admission360-leads.csv';
    a.click();
  }, true);
})();
