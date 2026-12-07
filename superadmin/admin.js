/* ============================================================
   ADMISSION-360 — PRIVATE CENTRAL ADMIN PANEL CONTROLLER
   ============================================================ */
(function () {
  const PREFIX = document.body.dataset.adminPrefix || ('/' + location.pathname.split('/').filter(Boolean)[0] || '');
  const authScreen = document.getElementById('authScreen');
  const appShell = document.getElementById('appShell');
  const rotateBanner = document.getElementById('rotateBanner');

  let activeView = 'overview';
  const dateState = { preset: '7d', start: '', end: '' };
  let liveSource = null;
  let livePollTimer = null;
  let attrMode = 'last';
  let attrSourceFilter = '';
  let leadsPage = 1;
  let selectedLeadIds = new Set();
  let ollieActiveTab = 'overview';

  // Blog Editor State
  let editingPostId = null;
  let blogCache = null;
  let autosaveTimer = null;
  let selectedBlogIds = new Set();

  // Footer Builder State
  let footerDraftCfg = null;

  const VIEW_TITLES = {
    overview: 'Overview',
    live: 'Live Visitors (Real-Time)',
    analytics: 'Website Analytics',
    pages: 'Pages & Section Engagement',
    locations: 'Geographical Location Analytics',
    sources: 'Traffic Sources & Attribution',
    leads: 'Leads Management CRM',
    ollie: 'Ollie Knowledge & Privacy-First Insights',
    blogs: 'Blog & Content CMS',
    footer: 'Footer, Header & URL Redirects',
    tracking: 'Tracking Configuration',
    settings: 'Admin Security & Sessions',
    colleges: 'Colleges Management',
    universities: 'Universities Management',
    courses: 'Courses & Programmes',
    exams: 'Examinations & Schedules',
    admissions: 'Admissions & Eligibility Cycles',
    'fees-scholarships': 'Fees & Scholarships',
    careers: 'Career Information',
    taxonomies: 'Categories, Streams & Taxonomies',
    'website-pages': 'Website Pages & Sections CMS',
    media: 'Central Media Library',
    'site-settings': 'Global Website Settings',
    'import-export': 'Bulk Data Import & Export (10,000+)',
    quality: 'Data Quality & Missing Info',
    users: 'Admin Users & Role Permissions',
    'audit-logs': 'Audit Trail & Governance',
    'system-health': 'System Health, Sync & Backups'
  };

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function fmtDur(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}m ${r}s` : `${r}s`;
  }

  function fmtTime(ts) {
    if (!ts) return '—';
    try {
      return new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleString();
    }
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, Object.assign({
      credentials: 'same-origin',
      headers: Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {})
    }, opts));
    if (res.status === 401 && !url.includes('/auth/login')) {
      showAuthScreen();
      throw new Error('Unauthorized');
    }
    const text = await res.text();
    let json = {};
    try { json = text ? JSON.parse(text) : {}; } catch { json = { raw: text }; }
    if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
    return json;
  }

  function dateQueryParams(extra = {}) {
    const p = new URLSearchParams();
    p.set('preset', dateState.preset);
    if (dateState.preset === 'custom' && dateState.start && dateState.end) {
      p.set('start', dateState.start);
      p.set('end', dateState.end);
    }
    Object.entries(extra).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
    });
    return p.toString();
  }

  function showAuthScreen() {
    stopLiveStream();
    appShell.hidden = true;
    authScreen.hidden = false;
    setTimeout(() => document.getElementById('loginPassword')?.focus(), 50);
  }

  function showApp(me) {
    authScreen.hidden = true;
    appShell.hidden = false;
    rotateBanner.hidden = !me?.passwordMustRotate;
    const badge = document.getElementById('topbarUserBadge');
    if (badge && me?.username) {
      badge.textContent = `${me.username} · ${me.roleLabel || me.role || 'super_admin'}`;
    }
    window.A360_ADMIN_CTX = { api, esc, fmtTime, fmtDur, openModal, closeModal, me, loadView };
    startLiveStream();
    loadView(activeView);
  }

  function openModal(title, html) {
    document.getElementById('adminModalTitle').textContent = title;
    const body = document.getElementById('adminModalBody');
    body.innerHTML = html;
    document.getElementById('adminModal').hidden = false;
  }

  function closeModal() {
    document.getElementById('adminModal').hidden = true;
  }
  document.getElementById('adminModalClose')?.addEventListener('click', closeModal);
  document.getElementById('adminModal')?.addEventListener('click', e => {
    if (e.target.id === 'adminModal') closeModal();
  });

  function renderBars(container, items, labelKey, valKey, subFn) {
    if (!container) return;
    if (!items || !items.length) {
      container.innerHTML = '<p class="muted">No recorded data for this selection yet.</p>';
      return;
    }
    const maxVal = Math.max(1, ...items.map(i => Number(i[valKey]) || 0));
    container.innerHTML = items.map(it => {
      const v = Number(it[valKey]) || 0;
      const pct = Math.max(3, Math.round((v / maxVal) * 100));
      return `<div class="bar-row"><div class="bar-top"><span>${esc(it[labelKey] || 'Unknown')}</span><span>${esc(subFn ? subFn(it) : v)}</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;
    }).join('');
  }

  function renderSvgTrendChart(container, series, defs) {
    if (!container) return;
    if (!series || !series.length) {
      container.innerHTML = '<p class="muted">No trend data in range.</p>';
      return;
    }
    const lineDefs = defs || [
      { key: 'pageViews', color: '#38BDF8', label: 'Page Views', stroke: 2 },
      { key: 'visitors', color: '#0474C4', label: 'Visitors', stroke: 2.5 },
      { key: 'leads', color: '#10B981', label: 'Leads', stroke: 2 }
    ];
    const w = 640;
    const h = 210;
    const padL = 36;
    const padB = 28;
    const padT = 16;
    const padR = 14;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const maxY = Math.max(4, ...series.map(d => Math.max(...lineDefs.map(ld => Number(d[ld.key]) || 0))));

    const pt = (arrKey, col, label) => {
      const coords = series.map((d, idx) => {
        const x = padL + (series.length === 1 ? innerW / 2 : (idx / (series.length - 1)) * innerW);
        const y = padT + innerH - ((Number(d[arrKey]) || 0) / maxY) * innerH;
        return [x, y, d];
      });
      const poly = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      const circles = coords.map(([x, y, d]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${col}"><title>${esc(d.date)} · ${esc(label)}: ${d[arrKey]}</title></circle>`).join('');
      return { poly, circles };
    };

    const rendered = lineDefs.map(ld => ({ ...ld, ...pt(ld.key, ld.color, ld.label) }));
    const stepX = Math.max(1, Math.ceil(series.length / 6));
    const xLabels = series.filter((_, i) => i % stepX === 0 || i === series.length - 1).map(d => {
      const idx = series.indexOf(d);
      const x = padL + (series.length === 1 ? innerW / 2 : (idx / (series.length - 1)) * innerW);
      return `<text x="${x.toFixed(1)}" y="${h - 6}" font-size="10" fill="#5A697E" text-anchor="middle">${esc(d.date.slice(5))}</text>`;
    }).join('');

    container.innerHTML = `
      <div style="display:flex;gap:14px;font-size:11px;margin-bottom:6px;flex-wrap:wrap">
        ${rendered.map(r => `<span><strong style="color:${r.color}">●</strong> ${esc(r.label)}</span>`).join('')}
      </div>
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Trend chart">
        <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#DCE5F1"/>
        <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#DCE5F1"/>
        <text x="${padL - 5}" y="${padT + 8}" font-size="10" fill="#5A697E" text-anchor="end">${maxY}</text>
        <text x="${padL - 5}" y="${h - padB}" font-size="10" fill="#5A697E" text-anchor="end">0</text>
        ${series.length > 1 ? rendered.map(r => `<polyline fill="none" stroke="${r.color}" stroke-width="${r.stroke || 2}" points="${r.poly}"/>`).join('') : ''}
        ${rendered.map(r => r.circles).join('')}${xLabels}
      </svg>
    `;
  }

  /* ==================== LIVE STREAM (SSE + FALLBACK) ==================== */
  function renderLiveView(data) {
    document.getElementById('sideLiveBadge').textContent = data.liveActiveUsers ?? 0;
    const note = document.getElementById('liveMethodologyNote');
    if (note) note.textContent = `Threshold: Active in last ${data.thresholdSeconds}s · ${data.methodology}`;

    const kpiBox = document.getElementById('liveKpis');
    if (kpiBox) {
      kpiBox.innerHTML = `
        <div class="kpi-card"><div class="kpi-label">Live Active Users</div><div class="kpi-val">${data.liveActiveUsers}</div><div class="kpi-sub">Deduplicated across tabs</div></div>
        <div class="kpi-card"><div class="kpi-label">Active Sessions</div><div class="kpi-val">${data.activeSessionsCount}</div><div class="kpi-sub">Updated ${fmtTime(data.serverTime)}</div></div>
      `;
    }

    renderBars(document.getElementById('liveByPage'), data.byPage, 'page', 'users', r => `${r.users} active`);
    renderBars(document.getElementById('liveByCountry'), data.byCountry, 'country', 'users', r => `${r.users} active`);
    renderBars(document.getElementById('liveByDevice'), data.byDevice, 'device', 'users', r => `${r.users} active`);

    const sTbl = document.getElementById('liveSessionsTable');
    if (sTbl) {
      sTbl.innerHTML = data.activeSessions?.length
        ? `<table class="adm-table"><thead><tr><th>Page</th><th>Location</th><th>Device</th><th>Source</th><th>Engaged</th></tr></thead><tbody>${data.activeSessions.map(s => `<tr><td>${esc(s.current_page)}</td><td>${esc(s.city)}, ${esc(s.country)}</td><td>${esc(s.device_category)} / ${esc(s.browser_category)}</td><td>${esc(s.last_source)}</td><td>${fmtDur(s.engaged_ms / 1000)}</td></tr>`).join('')}</tbody></table>`
        : '<p class="muted">No active visitor sessions in the current window.</p>';
    }

    const aTbl = document.getElementById('liveActivityTable');
    if (aTbl) {
      aTbl.innerHTML = data.recentActivity?.length
        ? `<table class="adm-table"><thead><tr><th>Event</th><th>Page / Section</th><th>Location</th><th>Time</th></tr></thead><tbody>${data.recentActivity.map(a => `<tr><td><span class="badge badge-neutral">${esc(a.event_type)}</span></td><td>${esc(a.page_url)}${a.section_name ? ` · <small>${esc(a.section_name)}</small>` : ''}</td><td>${esc(a.city)}, ${esc(a.country)}</td><td>${fmtTime(a.ts)}</td></tr>`).join('')}</tbody></table>`
        : '<p class="muted">No events recorded yet.</p>';
    }
  }

  function startLiveStream() {
    stopLiveStream();
    if ('EventSource' in window) {
      liveSource = new EventSource('/api/admin/live/stream');
      liveSource.onmessage = ev => {
        try {
          const data = JSON.parse(ev.data);
          renderLiveView(data);
        } catch { }
      };
      liveSource.onerror = () => {
        if (liveSource) { liveSource.close(); liveSource = null; }
        if (!livePollTimer) {
          livePollTimer = setInterval(() => api('/api/admin/live').then(renderLiveView).catch(() => { }), 6000);
        }
      };
    } else {
      livePollTimer = setInterval(() => api('/api/admin/live').then(renderLiveView).catch(() => { }), 5000);
    }
  }

  function stopLiveStream() {
    if (liveSource) { liveSource.close(); liveSource = null; }
    if (livePollTimer) { clearInterval(livePollTimer); livePollTimer = null; }
  }

  /* ==================== VIEW LOADERS ==================== */
  async function loadView(view) {
    activeView = view;
    document.getElementById('viewTitle').textContent = VIEW_TITLES[view] || view;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.view-pane').forEach(p => { p.hidden = p.dataset.pane !== view; });

    if (view === 'overview') {
      await Promise.allSettled([loadOverview(), window.A360_EDU_ADMIN?.loadPlatformOverview?.()]);
    }
    else if (view === 'live') renderLiveView(await api('/api/admin/live'));
    else if (view === 'analytics') await loadAnalytics();
    else if (view === 'pages') await loadPagesAndSections();
    else if (view === 'locations') await loadLocations();
    else if (view === 'sources') await loadAcquisition();
    else if (view === 'leads') await loadLeads();
    else if (view === 'ollie') {
      await Promise.allSettled([loadOllieIntelligence(), window.A360_EDU_ADMIN?.loadOllieKbBanner?.()]);
    }
    else if (view === 'blogs') await loadBlogs();
    else if (view === 'footer') {
      await Promise.allSettled([loadFooter(), window.A360_EDU_ADMIN?.loadRedirectsPanel?.()]);
    }
    else if (view === 'tracking') await loadTrackingSettings();
    else if (view === 'settings') await loadAdminSettings();
    else if (window.A360_EDU_ADMIN?.loadModule) await window.A360_EDU_ADMIN.loadModule(view);
  }

  function syncRangeBadge(range) {
    if (!range) return;
    document.getElementById('activeRangeChip').textContent = `${range.label} · ${range.timezone}`;
    const modeLabel = range.mode === 'calendar_day' ? 'Calendar-day window' : range.mode === 'custom_range' ? 'Custom calendar window' : 'Rolling window';
    document.getElementById('viewMeta').textContent = `${modeLabel} · Timezone: ${range.timezone}`;
  }

  async function loadOverview() {
    const data = await api(`/api/admin/overview?${dateQueryParams()}`);
    syncRangeBadge(data.range);
    const k = data.kpis;
    document.getElementById('ovTrendBadge').textContent = data.range.label;
    document.getElementById('overviewKpis').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Total Visitors (Sessions)</div><div class="kpi-val">${k.totalSessions}</div><div class="kpi-sub">${data.range.label}</div></div>
      <div class="kpi-card"><div class="kpi-label">Unique Visitors</div><div class="kpi-val">${k.uniqueVisitors}</div><div class="kpi-sub">Cross-tab deduplicated</div></div>
      <div class="kpi-card"><div class="kpi-label">Live Active Users</div><div class="kpi-val">${k.liveActiveUsers}</div><div class="kpi-sub">Active right now</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Page Views</div><div class="kpi-val">${k.totalPageViews}</div><div class="kpi-sub">${k.ctaClicks} CTA clicks</div></div>
      <div class="kpi-card"><div class="kpi-label">Avg Engagement Time</div><div class="kpi-val">${fmtDur(k.avgEngagementSec)}</div><div class="kpi-sub">Visible tab active time</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Leads</div><div class="kpi-val">${k.totalLeads}</div><div class="kpi-sub">Conversion Rate: ${k.conversionRatePct}%</div></div>
    `;
    renderSvgTrendChart(document.getElementById('overviewTrendChart'), data.dailySeries);
    renderBars(document.getElementById('overviewSourcesBox'), data.topSources, 'source', 'visitors', r => `${r.visitors} vis · ${r.channel}`);

    document.getElementById('overviewPagesTable').innerHTML = data.topPages.length
      ? `<table class="adm-table"><thead><tr><th>Page</th><th>Views</th><th>CTA Clicks</th><th>Leads</th></tr></thead><tbody>${data.topPages.map(p => `<tr><td>${esc(p.page)}</td><td>${p.views}</td><td>${p.ctaClicks}</td><td>${p.leads}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No page views logged in this date range.</p>';

    document.getElementById('overviewLocationsTable').innerHTML = data.topLocations.length
      ? `<table class="adm-table"><thead><tr><th>City / Region</th><th>Country</th><th>Visitors</th></tr></thead><tbody>${data.topLocations.map(l => `<tr><td>${esc(l.city)} (${esc(l.region)})</td><td>${esc(l.country)}</td><td>${l.visitors}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No location records in this date range.</p>';
  }

  async function loadAnalytics() {
    const [ov, acq, pg] = await Promise.all([
      api(`/api/admin/overview?${dateQueryParams()}`),
      api(`/api/admin/acquisition?${dateQueryParams({ attribution: attrMode })}`),
      api(`/api/admin/pages?${dateQueryParams()}`)
    ]);
    syncRangeBadge(ov.range);
    const k = ov.kpis;
    document.getElementById('analyticsKpis').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Page Views / Session</div><div class="kpi-val">${k.totalSessions > 0 ? (k.totalPageViews / k.totalSessions).toFixed(2) : '0.00'}</div><div class="kpi-sub">${k.totalPageViews} total views</div></div>
      <div class="kpi-card"><div class="kpi-label">Avg Engagement</div><div class="kpi-val">${fmtDur(k.avgEngagementSec)}</div><div class="kpi-sub">Across ${k.totalSessions} sessions</div></div>
      <div class="kpi-card"><div class="kpi-label">CTA Clicks</div><div class="kpi-val">${k.ctaClicks}</div><div class="kpi-sub">Tracked buttons &amp; links</div></div>
      <div class="kpi-card"><div class="kpi-label">Lead Conversion</div><div class="kpi-val">${k.conversionRatePct}%</div><div class="kpi-sub">${k.totalLeads} enquiries</div></div>
    `;
    renderSvgTrendChart(document.getElementById('analyticsTrendChart'), ov.dailySeries);
    renderBars(document.getElementById('analyticsDeviceMix'), acq.byDevice, 'device', 'visitors', d => `${d.visitors} visitors`);

    const lTbl = document.getElementById('analyticsLandingTable');
    lTbl.innerHTML = pg.pages.length
      ? `<table class="adm-table"><thead><tr><th>Page URL</th><th>Visitors</th><th>Views</th><th>Avg Engaged</th><th>Scroll</th><th>Leads</th><th>Conv %</th></tr></thead><tbody>${pg.pages.slice(0, 20).map(p => `<tr><td>${esc(p.pageUrl)}</td><td>${p.visitors}</td><td>${p.views}</td><td>${fmtDur(p.avgEngagedSec)}</td><td>${p.avgScrollPct}%</td><td>${p.leads}</td><td>${p.conversionRatePct}%</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No page data in range.</p>';
  }

  let cachedPagesData = null;
  async function loadPagesAndSections() {
    cachedPagesData = await api(`/api/admin/pages?${dateQueryParams()}`);
    syncRangeBadge(cachedPagesData.range);
    document.getElementById('sectionMethodologyBanner').textContent = cachedPagesData.measurementNote;
    renderPagesSectionsTables();
  }

  function renderPagesSectionsTables() {
    if (!cachedPagesData) return;
    const pq = (document.getElementById('pageFilterInput')?.value || '').trim().toLowerCase();
    const sq = (document.getElementById('sectionFilterInput')?.value || '').trim().toLowerCase();
    const pages = cachedPagesData.pages.filter(p => !pq || p.pageUrl.toLowerCase().includes(pq));
    const sections = cachedPagesData.sections.filter(s => !sq || `${s.pageUrl} ${s.sectionId} ${s.sectionName}`.toLowerCase().includes(sq));

    document.getElementById('pagesDetailTable').innerHTML = pages.length
      ? `<table class="adm-table"><thead><tr><th>Page URL</th><th>Visitors</th><th>Views</th><th>Avg Engaged</th><th>Scroll Depth</th><th>CTA Clicks</th><th>Exits</th><th>Leads</th><th>Conv %</th><th>Insight</th></tr></thead><tbody>${pages.map(p => `<tr><td>${esc(p.pageUrl)}</td><td>${p.visitors}</td><td>${p.views}</td><td>${fmtDur(p.avgEngagedSec)}</td><td>${p.avgScrollPct}%</td><td>${p.ctaClicks}</td><td>${p.exits} (${p.exitRatePct}%)</td><td>${p.leads}</td><td>${p.conversionRatePct}%</td><td><span class="badge ${p.opportunityFlag === 'Normal' ? 'badge-neutral' : 'badge-warn'}">${esc(p.opportunityFlag)}</span></td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No matching pages.</p>';

    document.getElementById('sectionsDetailTable').innerHTML = sections.length
      ? `<table class="adm-table"><thead><tr><th>Page</th><th>Section Name</th><th>Views</th><th>View Rate</th><th>Skipped %</th><th>Avg Dwell</th><th>CTA Clicks</th></tr></thead><tbody>${sections.map(s => `<tr><td>${esc(s.pageUrl)}</td><td><strong>${esc(s.sectionName)}</strong> <small class="muted">(${esc(s.sectionId)})</small></td><td>${s.views}</td><td>${s.viewRatePct}%</td><td>${s.skippedPct}%</td><td>${s.avgDwellSec}s</td><td>${s.ctaClicks}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No section visibility events recorded in this date range yet.</p>';
  }
  document.getElementById('pageFilterInput')?.addEventListener('input', renderPagesSectionsTables);
  document.getElementById('sectionFilterInput')?.addEventListener('input', renderPagesSectionsTables);

  async function loadLocations() {
    const country = document.getElementById('geoCountryFilter')?.value || '';
    const region = document.getElementById('geoStateFilter')?.value || '';
    const data = await api(`/api/admin/locations?${dateQueryParams({ country, state: region })}`);
    syncRangeBadge(data.range);
    document.getElementById('geoDisclaimerBanner').textContent = data.accuracyDisclaimer;

    const cSel = document.getElementById('geoCountryFilter');
    if (cSel && cSel.options.length <= 1 && data.byCountry.length) {
      data.byCountry.forEach(c => {
        const o = document.createElement('option');
        o.value = c.country; o.textContent = c.country;
        cSel.appendChild(o);
      });
    }
    const sSel = document.getElementById('geoStateFilter');
    if (sSel && data.byState.length) {
      const prev = sSel.value;
      sSel.innerHTML = '<option value="">All States / Regions</option>';
      [...new Set(data.byState.map(s => s.state))].forEach(st => {
        const o = document.createElement('option');
        o.value = st; o.textContent = st;
        sSel.appendChild(o);
      });
      sSel.value = prev;
    }

    document.getElementById('geoCountryTable').innerHTML = data.byCountry.length
      ? `<table class="adm-table"><thead><tr><th>Country</th><th>Visitors</th><th>Sessions</th><th>Leads</th><th>Conv %</th></tr></thead><tbody>${data.byCountry.map(r => `<tr><td>${esc(r.country)}</td><td>${r.visitors}</td><td>${r.sessions}</td><td>${r.leads}</td><td>${r.conversionRatePct}%</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No country traffic in range.</p>';

    document.getElementById('geoStateTable').innerHTML = data.byState.length
      ? `<table class="adm-table"><thead><tr><th>State / Region</th><th>Country</th><th>Visitors</th><th>Sessions</th></tr></thead><tbody>${data.byState.map(r => `<tr><td>${esc(r.state)}</td><td>${esc(r.country)}</td><td>${r.visitors}</td><td>${r.sessions}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No state/region records.</p>';

    document.getElementById('geoCityTable').innerHTML = data.byCity.length
      ? `<table class="adm-table"><thead><tr><th>City</th><th>State</th><th>Country</th><th>Approx Area / Postal</th><th>Visitors</th><th>Leads</th><th>Conv %</th></tr></thead><tbody>${data.byCity.map(r => `<tr><td>${esc(r.city)}</td><td>${esc(r.state)}</td><td>${esc(r.country)}</td><td>${esc(r.localitySample)}</td><td>${r.visitors}</td><td>${r.leads}</td><td>${r.conversionRatePct}%</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No city records.</p>';
  }
  document.getElementById('geoCountryFilter')?.addEventListener('change', loadLocations);
  document.getElementById('geoStateFilter')?.addEventListener('change', loadLocations);
  document.getElementById('geoResetFilterBtn')?.addEventListener('click', () => {
    document.getElementById('geoCountryFilter').value = '';
    document.getElementById('geoStateFilter').value = '';
    loadLocations();
  });

  async function loadAcquisition() {
    const data = await api(`/api/admin/acquisition?${dateQueryParams({ attribution: attrMode, source: attrSourceFilter })}`);
    syncRangeBadge(data.range);

    const chip = document.getElementById('sourceFilterChip');
    if (attrSourceFilter) {
      chip.hidden = false;
      document.getElementById('sourceFilterName').textContent = attrSourceFilter;
    } else {
      chip.hidden = true;
    }

    document.getElementById('sourcesMainTable').innerHTML = data.sources.length
      ? `<table class="adm-table"><thead><tr><th>Traffic Source</th><th>Channel</th><th>Visitors</th><th>Sessions</th><th>Avg Engaged</th><th>Leads</th><th>Conv %</th></tr></thead><tbody>${data.sources.map(s => `<tr class="clickable" data-pick-source="${esc(s.source)}"><td><strong>${esc(s.source)}</strong></td><td><span class="badge badge-neutral">${esc(s.channel)}</span></td><td>${s.visitors}</td><td>${s.sessions}</td><td>${fmtDur(s.avgEngagedSec)}</td><td>${s.leads}</td><td>${s.conversionRatePct}%</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No acquisition records in range.</p>';

    document.querySelectorAll('[data-pick-source]').forEach(tr => {
      tr.addEventListener('click', () => { attrSourceFilter = tr.dataset.pickSource; loadAcquisition(); });
    });

    document.getElementById('acqCampaignsTable').innerHTML = data.campaigns.length
      ? `<table class="adm-table"><thead><tr><th>Campaign</th><th>Visitors</th></tr></thead><tbody>${data.campaigns.map(c => `<tr><td>${esc(c.campaign)} <small class="muted">(${esc(c.source)})</small></td><td>${c.visitors}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No UTM campaigns recorded in range.</p>';

    document.getElementById('acqCountriesTable').innerHTML = data.byCountry.length
      ? `<table class="adm-table"><thead><tr><th>Country</th><th>Visitors</th></tr></thead><tbody>${data.byCountry.map(c => `<tr><td>${esc(c.country)}</td><td>${c.visitors}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No country data.</p>';

    document.getElementById('acqDevicesTable').innerHTML = data.byDevice.length
      ? `<table class="adm-table"><thead><tr><th>Device</th><th>Visitors</th></tr></thead><tbody>${data.byDevice.map(d => `<tr><td>${esc(d.device)}</td><td>${d.visitors}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No device data.</p>';
  }
  document.querySelectorAll('[data-attr-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      attrMode = btn.dataset.attrMode;
      document.querySelectorAll('[data-attr-mode]').forEach(b => b.classList.toggle('active', b === btn));
      loadAcquisition();
    });
  });
  document.getElementById('clearSourceFilterBtn')?.addEventListener('click', () => { attrSourceFilter = ''; loadAcquisition(); });

  /* ==================== LEADS CRM ==================== */
  async function loadLeads() {
    const search = document.getElementById('leadSearchInput')?.value || '';
    const status = document.getElementById('leadStatusFilter')?.value || 'All';
    const sort = document.getElementById('leadSortSelect')?.value || 'newest';
    const allDates = document.getElementById('leadAllDatesChk')?.checked ? '1' : '';
    const data = await api(`/api/admin/leads?${dateQueryParams({ search, status, sort, page: leadsPage, allDates })}`);

    const statusBadge = st => st === 'Converted' ? 'badge-green' : st === 'Qualified' ? 'badge-green' : st === 'Not Interested' ? 'badge-red' : st === 'Follow-up' ? 'badge-warn' : 'badge-neutral';
    document.getElementById('leadsKpiBar').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Matching Leads</div><div class="kpi-val">${data.total}</div></div>
      ${(data.statusCounts || []).slice(0, 5).map(s => `<div class="kpi-card"><div class="kpi-label">${esc(s.status)}</div><div class="kpi-val">${s.count}</div></div>`).join('')}
    `;

    const wrap = document.getElementById('leadsTableWrap');
    wrap.innerHTML = data.rows.length
      ? `<table class="adm-table"><thead><tr><th><input type="checkbox" id="leadCheckAll"></th><th>ID</th><th>Student / Contact</th><th>Interest</th><th>Source Page &amp; Attribution</th><th>Location &amp; Device</th><th>Status</th><th>Submitted</th><th></th></tr></thead><tbody>${data.rows.map(r => `
        <tr>
          <td><input type="checkbox" class="lead-row-chk" value="${r.id}" ${selectedLeadIds.has(r.id) ? 'checked' : ''}></td>
          <td>#${r.id}</td>
          <td><strong>${esc(r.name)}</strong><br><small>${esc(r.phone || r.email)}</small></td>
          <td>${esc(r.interest || r.kind)}<br><small class="muted">${esc(r.college_interest)}</small></td>
          <td>${esc(r.source_page)}<br><small class="muted">${esc(r.last_source)} ${r.source_section ? `· ${esc(r.source_section)}` : ''}</small></td>
          <td>${esc(r.city)}, ${esc(r.country)}<br><small class="muted">${esc(r.device_category)}</small></td>
          <td><span class="badge ${statusBadge(r.status)}">${esc(r.status)}</span></td>
          <td>${fmtTime(r.created_at)}</td>
          <td><button type="button" class="btn btn-secondary btn-sm" data-open-lead="${r.id}">Details</button></td>
        </tr>`).join('')}</tbody></table>`
      : '<p class="muted">No leads found for current filters.</p>';

    document.getElementById('leadCheckAll')?.addEventListener('change', e => {
      document.querySelectorAll('.lead-row-chk').forEach(cb => {
        cb.checked = e.target.checked;
        if (cb.checked) selectedLeadIds.add(Number(cb.value));
        else selectedLeadIds.delete(Number(cb.value));
      });
    });
    document.querySelectorAll('.lead-row-chk').forEach(cb => {
      cb.addEventListener('change', () => {
        if (cb.checked) selectedLeadIds.add(Number(cb.value));
        else selectedLeadIds.delete(Number(cb.value));
      });
    });
    document.querySelectorAll('[data-open-lead]').forEach(btn => {
      btn.addEventListener('click', () => openLeadDetail(Number(btn.dataset.openLead)));
    });

    const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));
    document.getElementById('leadsPagination').innerHTML = `
      <span>Page ${data.page} of ${totalPages} (${data.total} total)</span>
      <div style="display:flex;gap:6px">
        <button type="button" class="btn btn-ghost btn-sm" id="leadPrevPage" ${data.page <= 1 ? 'disabled' : ''}>Prev</button>
        <button type="button" class="btn btn-ghost btn-sm" id="leadNextPage" ${data.page >= totalPages ? 'disabled' : ''}>Next</button>
      </div>
    `;
    document.getElementById('leadPrevPage')?.addEventListener('click', () => { leadsPage--; loadLeads(); });
    document.getElementById('leadNextPage')?.addEventListener('click', () => { leadsPage++; loadLeads(); });
  }

  async function openLeadDetail(id) {
    const { lead } = await api(`/api/admin/leads/${id}`);
    openModal(`Lead #${lead.id} — ${lead.name}`, `
      <div class="grid-2-tight" style="margin-bottom:14px;font-size:13px">
        <div><strong>Phone:</strong> ${esc(lead.phone || '—')}</div>
        <div><strong>Email:</strong> ${esc(lead.email || '—')}</div>
        <div><strong>Type:</strong> ${esc(lead.kind)}</div>
        <div><strong>Interest / Goal:</strong> ${esc(lead.interest || '—')}</div>
        <div><strong>College / Topic:</strong> ${esc(lead.college_interest || '—')}</div>
        <div><strong>Source Page:</strong> ${esc(lead.source_page)}</div>
        <div><strong>Source Section:</strong> ${esc(lead.source_section || '—')}</div>
        <div><strong>Campaign:</strong> ${esc(lead.campaign || lead.utm_campaign || '—')}</div>
        <div><strong>First / Last Source:</strong> ${esc(lead.first_source)} → ${esc(lead.last_source)}</div>
        <div><strong>Geo / Device:</strong> ${esc(lead.city)}, ${esc(lead.region)}, ${esc(lead.country)} · ${esc(lead.device_category)}</div>
      </div>
      <div class="field"><label>Enquiry Message</label><div style="padding:10px;background:#F8FAFD;border:1px solid var(--border);border-radius:8px;white-space:pre-line">${esc(lead.message || 'No message body')}</div></div>
      <div class="field"><label for="mdlLeadStatus">Lead Status</label>
        <select id="mdlLeadStatus">${['New', 'Contacted', 'Follow-up', 'Qualified', 'Converted', 'Not Interested'].map(s => `<option${lead.status === s ? ' selected' : ''}>${s}</option>`).join('')}</select>
      </div>
      <div class="field"><label for="mdlLeadNotes">Internal Counsellor Notes</label><textarea id="mdlLeadNotes" rows="3">${esc(lead.notes)}</textarea></div>
      <div style="display:flex;gap:8px;align-items:center">
        <button type="button" class="btn btn-primary" id="mdlSaveLeadBtn">Save Status &amp; Notes</button>
        <span id="mdlLeadSaved" class="muted"></span>
      </div>
    `);
    document.getElementById('mdlSaveLeadBtn')?.addEventListener('click', async () => {
      await api(`/api/admin/leads/${lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: document.getElementById('mdlLeadStatus').value,
          notes: document.getElementById('mdlLeadNotes').value
        })
      });
      document.getElementById('mdlLeadSaved').textContent = 'Saved cleanly.';
      loadLeads();
    });
  }

  ['leadSearchInput', 'leadStatusFilter', 'leadSortSelect', 'leadAllDatesChk'].forEach(id => {
    document.getElementById(id)?.addEventListener(id === 'leadSearchInput' ? 'input' : 'change', () => { leadsPage = 1; loadLeads(); });
  });
  function triggerLeadExport(format) {
    const ids = selectedLeadIds.size ? Array.from(selectedLeadIds).join(',') : '';
    const status = document.getElementById('leadStatusFilter')?.value || 'All';
    const search = document.getElementById('leadSearchInput')?.value || '';
    const q = document.getElementById('leadAllDatesChk')?.checked
      ? new URLSearchParams({ format, ids, status, search }).toString()
      : dateQueryParams({ format, ids, status, search });
    window.location.href = `/api/admin/leads/export?${q}`;
  }
  document.getElementById('exportLeadsCsvBtn')?.addEventListener('click', () => triggerLeadExport('csv'));
  document.getElementById('exportLeadsXlsBtn')?.addEventListener('click', () => triggerLeadExport('xls'));

  /* ==================== OLLIE PRIVACY-FIRST INTELLIGENCE ==================== */
  function trendBadgeHtml(row) {
    const arrow = row.trendDir === 'up' ? '↑' : row.trendDir === 'down' ? '↓' : '→';
    const cls = row.trendDir === 'up' ? 'trend-up' : row.trendDir === 'down' ? 'trend-down' : 'trend-flat';
    const sign = row.delta > 0 ? '+' : '';
    return `<span class="trend-pill ${cls}">${arrow} ${sign}${row.delta} (${row.prevMentions} prev)</span>`;
  }

  function intentsSummary(intents = {}) {
    const parts = [];
    if (intents.positive) parts.push(`Interested: ${intents.positive}`);
    if (intents.eligibility) parts.push(`Eligibility: ${intents.eligibility}`);
    if (intents.comparison) parts.push(`Compare: ${intents.comparison}`);
    if (intents.career) parts.push(`Career: ${intents.career}`);
    if (intents.info) parts.push(`Info: ${intents.info}`);
    return parts.join(' · ') || 'Info';
  }

  function renderOllieTable(containerId, rows, labelHeader, emptyMsg, extraCol) {
    const el = document.getElementById(containerId);
    if (!el) return;
    if (!rows || !rows.length) {
      el.innerHTML = `<p class="muted">${esc(emptyMsg)}</p>`;
      return;
    }
    el.innerHTML = `<table class="adm-table"><thead><tr><th>${esc(labelHeader)}</th><th>Qualifying Mentions</th><th>Share %</th><th>Trend vs Prev</th>${extraCol ? `<th>${esc(extraCol.head)}</th>` : ''}<th>Context Split</th></tr></thead><tbody>${rows.map(r => `<tr><td><strong>${esc(r.label)}</strong></td><td>${r.mentions}</td><td>${r.sharePct}%</td><td>${trendBadgeHtml(r)}</td>${extraCol ? `<td>${extraCol.render(r)}</td>` : ''}<td><small class="muted">${esc(intentsSummary(r.intents))}</small></td></tr>`).join('')}</tbody></table>`;
  }

  function showOllieSubTab(tab) {
    ollieActiveTab = tab;
    document.querySelectorAll('[data-ollie-tab]').forEach(b => b.classList.toggle('active', b.dataset.ollieTab === tab));
    document.querySelectorAll('[data-ollie-pane]').forEach(p => { p.hidden = p.dataset.olliePane !== tab; });
  }
  document.querySelectorAll('[data-ollie-tab]').forEach(btn => {
    btn.addEventListener('click', () => showOllieSubTab(btn.dataset.ollieTab));
  });
  document.addEventListener('click', e => {
    const jump = e.target.closest('[data-ollie-jump]');
    if (jump) showOllieSubTab(jump.dataset.ollieJump);
  });

  async function loadOllieIntelligence() {
    const q = document.getElementById('ollieSearchInput')?.value || '';
    const sort = document.getElementById('ollieSortSelect')?.value || 'freq_desc';
    const country = document.getElementById('ollieGeoCountry')?.value || '';
    const state = document.getElementById('ollieGeoState')?.value || '';
    const city = document.getElementById('ollieGeoCity')?.value || '';

    const data = await api(`/api/admin/ollie/insights?${dateQueryParams({ q, sort, country, state, city })}`);
    syncRangeBadge(data.range);
    showOllieSubTab(ollieActiveTab);

    const k = data.kpis;
    document.getElementById('olliePrivacyBanner').textContent = data.privacyGuarantee;
    document.getElementById('ollieGeoDisclaimerBanner').textContent = data.locationDisclaimer;
    document.getElementById('olliePeriodCompare').textContent = `${data.range.startDate}..${data.range.endDate} vs ${data.previousRange.startDate}..${data.previousRange.endDate}`;

    const sigDiff = k.totalSignals - k.prevTotalSignals;
    document.getElementById('ollieKpiGrid').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Qualifying Interactions</div><div class="kpi-val">${k.qualifyingInteractions}</div><div class="kpi-sub">Voice: ${k.voiceInteractions} · Text: ${k.textInteractions}</div></div>
      <div class="kpi-card"><div class="kpi-label">Educational Signals</div><div class="kpi-val">${k.totalSignals}</div><div class="kpi-sub">${sigDiff >= 0 ? '+' : ''}${sigDiff} vs prev (${k.prevTotalSignals})</div></div>
      <div class="kpi-card"><div class="kpi-label">Discussed Courses</div><div class="kpi-val">${k.distinctCourses}</div><div class="kpi-sub">Unique normalized courses</div></div>
      <div class="kpi-card"><div class="kpi-label">Discussed Universities</div><div class="kpi-val">${k.distinctUniversities}</div><div class="kpi-sub">Unique colleges &amp; unis</div></div>
      <div class="kpi-card"><div class="kpi-label">Discussed Exams</div><div class="kpi-val">${k.distinctExams}</div><div class="kpi-sub">Entrance &amp; competitive</div></div>
      <div class="kpi-card"><div class="kpi-label">Negative Statements Filtered</div><div class="kpi-val">${k.negativePreferencesFiltered}</div><div class="kpi-sub">Excluded from positive counts</div></div>
    `;

    renderSvgTrendChart(document.getElementById('ollieTrendChart'), data.dailySeries, [
      { key: 'signals', color: '#0474C4', label: 'Educational Signals', stroke: 2.5 },
      { key: 'interactions', color: '#10B981', label: 'Qualifying Interactions', stroke: 2 }
    ]);

    renderBars(document.getElementById('ollieOvTopicsBars'), data.topics.slice(0, 6), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);
    renderBars(document.getElementById('ollieOvCoursesBars'), data.courses.slice(0, 6), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);
    renderBars(document.getElementById('ollieOvUniBars'), data.universities.slice(0, 6), 'label', 'mentions', r => `${r.mentions} mentions`);
    renderBars(document.getElementById('ollieOvExamBars'), data.exams.slice(0, 6), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);

    renderBars(document.getElementById('ollieTopicsChart'), data.topics.slice(0, 12), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);
    renderOllieTable('ollieTopicsTable', data.topics, 'Educational Topic', 'Insufficient qualifying topic data in this date range.');

    renderBars(document.getElementById('ollieCoursesChart'), data.courses.slice(0, 12), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);
    renderOllieTable('ollieCoursesTable', data.courses, 'Course Interest', 'No qualifying course discussions recorded in this date range.');

    renderOllieTable('ollieUniversitiesTable', data.universities, 'University / College', 'No qualifying university mentions recorded in this date range.', {
      head: 'Co-Discussed Courses',
      render: r => (r.relatedCourses && r.relatedCourses.length)
        ? r.relatedCourses.map(c => `<span class="badge badge-neutral" style="margin-right:4px">${esc(c.course)} (${c.count})</span>`).join('')
        : '<span class="muted">General discussion</span>'
    });

    renderBars(document.getElementById('ollieExamsChart'), data.exams.slice(0, 12), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);
    renderOllieTable('ollieExamsTable', data.exams, 'Exam Name', 'No qualifying examination discussions recorded in this date range.');

    renderBars(document.getElementById('ollieKeywordsChart'), data.keywords.slice(0, 12), 'label', 'mentions', r => `${r.mentions} (${r.sharePct}%)`);
    renderOllieTable('ollieKeywordsTable', data.keywords, 'Normalized Topic / Phrase', 'No recurring normalized educational keywords in this date range.');

    renderOllieTable('ollieStudyLocTable', data.locations.byStudyDestination, 'Asked Study Hub / Country', 'No study destination or city college queries recorded in this date range.');

    const vGeo = data.locations.byVisitorRegion || [];
    const populateSelect = (id, allLabel, vals) => {
      const sel = document.getElementById(id);
      if (!sel) return;
      const prev = sel.value;
      sel.innerHTML = `<option value="">${esc(allLabel)}</option>` + vals.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
      if (vals.includes(prev)) sel.value = prev;
    };
    if (!country) populateSelect('ollieGeoCountry', 'All Countries', [...new Set(vGeo.map(r => r.country))]);
    if (!state) populateSelect('ollieGeoState', 'All States / Regions', [...new Set(vGeo.map(r => r.state))]);
    if (!city) populateSelect('ollieGeoCity', 'All Cities', [...new Set(vGeo.map(r => r.city))]);

    const regTbl = document.getElementById('ollieVisitorGeoTable');
    if (regTbl) {
      regTbl.innerHTML = vGeo.length
        ? `<table class="adm-table"><thead><tr><th>City</th><th>State / Region</th><th>Country</th><th>Interest Type</th><th>Normalized Topic / Entity</th><th>Mentions</th></tr></thead><tbody>${vGeo.map(r => `<tr><td>${esc(r.city)}</td><td>${esc(r.state)}</td><td>${esc(r.country)}</td><td><span class="badge badge-neutral">${esc(r.kind)}</span></td><td><strong>${esc(r.interest)}</strong></td><td>${r.mentions}</td></tr>`).join('')}</tbody></table>`
        : '<p class="muted">No regional educational interest signals in this date range.</p>';
    }
  }

  let ollieSearchTimer = null;
  document.getElementById('ollieSearchInput')?.addEventListener('input', () => {
    clearTimeout(ollieSearchTimer);
    ollieSearchTimer = setTimeout(loadOllieIntelligence, 200);
  });
  ['ollieSortSelect', 'ollieGeoCountry', 'ollieGeoState', 'ollieGeoCity'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', loadOllieIntelligence);
  });
  document.getElementById('ollieGeoResetBtn')?.addEventListener('click', () => {
    ['ollieGeoCountry', 'ollieGeoState', 'ollieGeoCity'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    loadOllieIntelligence();
  });

  /* ==================== BLOG MANAGEMENT CMS ==================== */
  function showBlogTab(mode) {
    const isEditor = mode === 'editor';
    document.getElementById('blogSheetPane').hidden = isEditor;
    document.getElementById('blogEditorPane').hidden = !isEditor;
    document.getElementById('blogTabSheet').classList.toggle('active', !isEditor);
    document.getElementById('blogTabEditor').classList.toggle('active', isEditor);
  }
  document.getElementById('blogTabSheet')?.addEventListener('click', () => { showBlogTab('sheet'); loadBlogs(); });
  document.getElementById('blogTabEditor')?.addEventListener('click', () => showBlogTab('editor'));

  async function loadBlogs() {
    const search = document.getElementById('blogSearchInput')?.value || '';
    const status = document.getElementById('blogStatusFilter')?.value || 'All';
    const category = document.getElementById('blogCatFilter')?.value || 'All';
    blogCache = await api(`/api/admin/blogs?${new URLSearchParams({ search, status, category }).toString()}`);

    const c = blogCache.counts;
    document.getElementById('blogKpis').innerHTML = `
      <div class="kpi-card"><div class="kpi-label">Total Articles</div><div class="kpi-val">${c.total}</div></div>
      <div class="kpi-card"><div class="kpi-label">Published Live</div><div class="kpi-val">${c.published}</div></div>
      <div class="kpi-card"><div class="kpi-label">Private Drafts</div><div class="kpi-val">${c.draft}</div></div>
      <div class="kpi-card"><div class="kpi-label">Scheduled</div><div class="kpi-val">${c.scheduled}</div></div>
    `;

    const catSel = document.getElementById('blogCatFilter');
    if (catSel && blogCache.categories) {
      const prev = catSel.value;
      catSel.innerHTML = '<option value="All">All Categories</option>' + blogCache.categories.map(x => `<option value="${esc(x.category)}">${esc(x.category)} (${x.count})</option>`).join('');
      catSel.value = prev;
    }

    const seoBadge = s => s === 'Good' ? 'badge-green' : s === 'Needs Review' ? 'badge-warn' : 'badge-red';
    const stBadge = s => s === 'published' ? 'badge-green' : s === 'scheduled' ? 'badge-warn' : 'badge-neutral';
    document.getElementById('blogSheetTable').innerHTML = blogCache.posts.length
      ? `<table class="adm-table"><thead><tr><th><input type="checkbox" id="blogCheckAll"></th><th>Title &amp; Slug</th><th>Category</th><th>Author</th><th>Status</th><th>Updated</th><th>Publish Date</th><th>SEO</th><th>Actions</th></tr></thead><tbody>${blogCache.posts.map(p => `
        <tr>
          <td><input type="checkbox" class="blog-row-chk" value="${p.id}" ${selectedBlogIds.has(p.id) ? 'checked' : ''}></td>
          <td><strong>${esc(p.title)}</strong><br><small class="muted">/blog/${esc(p.slug)}/ (${p.word_count} words)</small></td>
          <td>${esc(p.category)}</td>
          <td>${esc(p.author)}</td>
          <td><span class="badge ${stBadge(p.status)}">${esc(p.status)}</span></td>
          <td>${fmtTime(p.updated_at)}</td>
          <td>${p.published_at ? fmtTime(p.published_at) : (p.scheduled_for ? `Sched: ${fmtTime(p.scheduled_for)}` : '—')}</td>
          <td><span class="badge ${seoBadge(p.seoStatus)}" title="${esc((p.seoIssues || []).join('; '))}">${esc(p.seoStatus)}</span></td>
          <td style="white-space:nowrap">
            <button type="button" class="btn btn-secondary btn-sm" data-edit-blog="${p.id}">Edit</button>
            <button type="button" class="btn btn-ghost btn-sm" data-del-blog="${p.id}">Delete</button>
          </td>
        </tr>`).join('')}</tbody></table>`
      : '<p class="muted">No blog posts match filter.</p>';

    document.getElementById('blogCheckAll')?.addEventListener('change', e => {
      document.querySelectorAll('.blog-row-chk').forEach(cb => {
        cb.checked = e.target.checked;
        if (cb.checked) selectedBlogIds.add(Number(cb.value)); else selectedBlogIds.delete(Number(cb.value));
      });
    });
    document.querySelectorAll('.blog-row-chk').forEach(cb => {
      cb.addEventListener('change', () => { if (cb.checked) selectedBlogIds.add(Number(cb.value)); else selectedBlogIds.delete(Number(cb.value)); });
    });
    document.querySelectorAll('[data-edit-blog]').forEach(btn => {
      btn.addEventListener('click', () => openBlogEditor(Number(btn.dataset.editBlog)));
    });
    document.querySelectorAll('[data-del-blog]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this article permanently?')) return;
        await api(`/api/admin/blogs/${btn.dataset.delBlog}`, { method: 'DELETE' });
        loadBlogs();
      });
    });
  }

  ['blogSearchInput', 'blogStatusFilter', 'blogCatFilter'].forEach(id => {
    document.getElementById(id)?.addEventListener(id === 'blogSearchInput' ? 'input' : 'change', loadBlogs);
  });

  document.getElementById('applyBulkBlogBtn')?.addEventListener('click', async () => {
    const val = document.getElementById('blogBulkAction')?.value;
    if (!val || !selectedBlogIds.size) return;
    const [, nextStatus] = val.split(':');
    await api('/api/admin/blogs/bulk', { method: 'POST', body: JSON.stringify({ ids: Array.from(selectedBlogIds), status: nextStatus }) });
    selectedBlogIds.clear();
    loadBlogs();
  });

  document.getElementById('exportBlogsCsvBtn')?.addEventListener('click', () => {
    if (!blogCache?.posts?.length) return;
    const rows = [['Title', 'Slug', 'Category', 'Author', 'Status', 'Words', 'SEO Status']];
    blogCache.posts.forEach(p => rows.push([p.title, p.slug, p.category, p.author, p.status, p.word_count, p.seoStatus]));
    const csv = rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'admission360-blogs.csv';
    a.click();
  });

  function updateEditorStats() {
    const bodyHtml = document.getElementById('edBody').innerHTML;
    const plain = (document.getElementById('edBody').innerText || '').trim();
    const words = plain ? plain.split(/\s+/).length : 0;
    const readMin = Math.max(1, Math.round(words / 200));
    document.getElementById('edWordStats').textContent = `${words} words · ${readMin} min read`;

    const stLen = (document.getElementById('edSeoTitle').value || document.getElementById('edTitle').value).length;
    const mdLen = document.getElementById('edMetaDesc').value.length;
    document.getElementById('edSeoTitleCount').textContent = stLen;
    document.getElementById('edMetaDescCount').textContent = mdLen;
    const issues = [];
    if (stLen < 20 || stLen > 72) issues.push('SEO title outside 25–72 chars');
    if (mdLen < 110 || mdLen > 175) issues.push('Meta description outside 110–175 chars');
    if (words < 350) issues.push('Under 350 words');
    if (!document.getElementById('edKeyword').value.trim()) issues.push('Add focus keyword');
    const ind = document.getElementById('edSeoIndicator');
    ind.textContent = issues.length ? `SEO Status: ${issues.join(' · ')}` : 'SEO Status: Good (All checks met)';
    ind.style.color = issues.length ? 'var(--warn)' : 'var(--success)';

    // Local crash recovery backup
    try {
      localStorage.setItem(`a360_blog_crash_bak_${editingPostId || 'new'}`, JSON.stringify({
        title: document.getElementById('edTitle').value,
        subtitle: document.getElementById('edSubtitle').value,
        content_html: bodyHtml,
        ts: Date.now()
      }));
    } catch { }
  }

  function populateEditor(p) {
    editingPostId = p?.id || null;
    document.getElementById('edTitle').value = p?.title || '';
    document.getElementById('edSubtitle').value = p?.subtitle || '';
    document.getElementById('edSlug').value = p?.slug || '';
    document.getElementById('edCategory').value = p?.category || 'Admission Guide';
    document.getElementById('edAuthor').value = p?.author || 'Dev Chitransh';
    document.getElementById('edTags').value = Array.isArray(p?.tags) ? p.tags.join(', ') : '';
    document.getElementById('edSeoTitle').value = p?.seo_title || '';
    document.getElementById('edMetaDesc').value = p?.meta_description || '';
    document.getElementById('edKeyword').value = p?.focus_keyword || '';
    document.getElementById('edCanonical').value = p?.canonical_url || '';
    document.getElementById('edFeaturedImg').value = p?.featured_image || '';
    document.getElementById('edFeaturedCap').value = p?.featured_caption || '';
    document.getElementById('edBody').innerHTML = p?.content_html || '<h2>Introduction</h2><p>Write a clear, helpful guide for Indian students and parents...</p>';
    document.getElementById('edStatusBadge').textContent = p?.status || 'draft';
    document.getElementById('edSaveState').textContent = p?.id ? `Loaded (${fmtTime(p.updated_at)})` : 'New unsaved article';
    if (p?.scheduled_for) {
      document.getElementById('edScheduleAt').value = new Date(p.scheduled_for).toISOString().slice(0, 16);
    } else {
      document.getElementById('edScheduleAt').value = '';
    }
    updateEditorStats();
    showBlogTab('editor');
  }

  async function openBlogEditor(id) {
    const { post } = await api(`/api/admin/blogs/${id}`);
    populateEditor(post);
  }
  document.getElementById('newBlogBtn')?.addEventListener('click', () => populateEditor(null));

  async function persistBlog(statusOverride, isAutosave = false) {
    const title = document.getElementById('edTitle').value.trim();
    if (!title) {
      if (!isAutosave) alert('Please enter an article title first.');
      return;
    }
    const status = statusOverride || (document.getElementById('edStatusBadge').textContent || 'draft');
    const schedRaw = document.getElementById('edScheduleAt').value;
    const payload = {
      title,
      subtitle: document.getElementById('edSubtitle').value.trim(),
      slug: document.getElementById('edSlug').value.trim(),
      category: document.getElementById('edCategory').value.trim(),
      author: document.getElementById('edAuthor').value.trim(),
      tags: document.getElementById('edTags').value.split(',').map(x => x.trim()).filter(Boolean),
      seo_title: document.getElementById('edSeoTitle').value.trim(),
      meta_description: document.getElementById('edMetaDesc').value.trim(),
      focus_keyword: document.getElementById('edKeyword').value.trim(),
      canonical_url: document.getElementById('edCanonical').value.trim(),
      featured_image: document.getElementById('edFeaturedImg').value.trim(),
      og_image: document.getElementById('edFeaturedImg').value.trim(),
      featured_caption: document.getElementById('edFeaturedCap').value.trim(),
      content_html: document.getElementById('edBody').innerHTML,
      status,
      scheduled_for: schedRaw ? Date.parse(schedRaw) : null,
      isAutosave
    };

    document.getElementById('edSaveState').textContent = 'Saving...';
    const out = editingPostId
      ? await api(`/api/admin/blogs/${editingPostId}`, { method: 'PUT', body: JSON.stringify(payload) })
      : await api('/api/admin/blogs', { method: 'POST', body: JSON.stringify(payload) });

    editingPostId = out.post.id;
    document.getElementById('edSlug').value = out.post.slug;
    document.getElementById('edStatusBadge').textContent = out.post.status;
    document.getElementById('edSaveState').textContent = `${isAutosave ? 'Auto-saved' : 'Saved'} (${fmtTime(out.post.updated_at)})`;
    try { localStorage.removeItem(`a360_blog_crash_bak_${editingPostId}`); } catch { }
  }

  function queueBlogAutosave() {
    updateEditorStats();
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      if (document.getElementById('edTitle').value.trim()) {
        persistBlog(null, true).catch(() => { document.getElementById('edSaveState').textContent = 'Autosave retry pending'; });
      }
    }, 4000);
  }
  ['edTitle', 'edSubtitle', 'edSlug', 'edCategory', 'edSeoTitle', 'edMetaDesc', 'edKeyword', 'edBody'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', queueBlogAutosave);
  });

  document.getElementById('edSaveDraftBtn')?.addEventListener('click', () => persistBlog('draft', false));
  document.getElementById('edPublishBtn')?.addEventListener('click', () => persistBlog('published', false));
  document.getElementById('edScheduleBtn')?.addEventListener('click', () => {
    if (!document.getElementById('edScheduleAt').value) { alert('Choose a future date/time in Schedule Publish Date/Time first.'); return; }
    persistBlog('scheduled', false);
  });

  document.getElementById('docToolbar')?.addEventListener('click', e => {
    const btn = e.target.closest('button[data-cmd]');
    if (!btn) return;
    const [cmd, arg] = btn.dataset.cmd.split(':');
    document.getElementById('edBody').focus();
    document.execCommand(cmd, false, arg || null);
    queueBlogAutosave();
  });

  document.getElementById('edInsertTableBtn')?.addEventListener('click', () => {
    document.getElementById('edBody').focus();
    document.execCommand('insertHTML', false, '<table><thead><tr><th>Factor</th><th>Option A</th><th>Option B</th></tr></thead><tbody><tr><td>Annual Tuition</td><td>Edit</td><td>Edit</td></tr></tbody></table><p></p>');
    queueBlogAutosave();
  });
  document.getElementById('edInsertCalloutBtn')?.addEventListener('click', () => {
    document.getElementById('edBody').focus();
    document.execCommand('insertHTML', false, '<div class="aeo-box"><h3>Key Student Takeaway</h3><p>Summarise important verification guidance here.</p></div><p></p>');
    queueBlogAutosave();
  });
  document.getElementById('edInsertLinkBtn')?.addEventListener('click', () => {
    const u = prompt('Enter URL (https://... or /colleges.html):');
    if (u) {
      document.getElementById('edBody').focus();
      document.execCommand('createLink', false, u);
      queueBlogAutosave();
    }
  });
  document.getElementById('edInsertEmbedBtn')?.addEventListener('click', () => {
    const u = prompt('Paste YouTube watch/embed URL:');
    if (!u) return;
    const m = u.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{6,})/);
    if (m) {
      document.getElementById('edBody').focus();
      document.execCommand('insertHTML', false, `<div style="margin:12px 0"><iframe width="100%" height="340" src="https://www.youtube-nocookie.com/embed/${m[1]}" allowfullscreen style="border:0;border-radius:10px"></iframe></div><p></p>`);
      queueBlogAutosave();
    } else alert('Could not extract YouTube video ID.');
  });

  document.getElementById('edUploadImgBtn')?.addEventListener('click', () => document.getElementById('edImgFile').click());
  document.getElementById('edImgFile')?.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const up = await api('/api/admin/uploads', { method: 'POST', body: JSON.stringify({ dataUrl: reader.result, filename: file.name }) });
        const cap = prompt('Optional caption for image:') || '';
        document.getElementById('edBody').focus();
        document.execCommand('insertHTML', false, `<figure><img src="/${up.url}" alt="${esc(cap || file.name)}">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure><p></p>`);
        if (!document.getElementById('edFeaturedImg').value) document.getElementById('edFeaturedImg').value = up.url;
        queueBlogAutosave();
      } catch (err) {
        alert(err.message);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('edPreviewBtn')?.addEventListener('click', () => {
    openModal(`Preview: ${document.getElementById('edTitle').value}`, `
      <article class="doc-canvas" style="min-height:auto">
        <p class="muted">${esc(document.getElementById('edSubtitle').value)}</p>
        <hr style="margin:10px 0;border:none;border-top:1px solid var(--border)">
        ${document.getElementById('edBody').innerHTML}
      </article>
    `);
  });

  document.getElementById('edRevisionsBtn')?.addEventListener('click', async () => {
    if (!editingPostId) { alert('Save the article at least once to view revision history.'); return; }
    const { revisions } = await api(`/api/admin/blogs/${editingPostId}/revisions`);
    openModal('Article Revision History', revisions.length
      ? `<table class="adm-table"><thead><tr><th>When</th><th>Title</th><th>Note</th><th></th></tr></thead><tbody>${revisions.map(r => `<tr><td>${fmtTime(r.created_at)}</td><td>${esc(r.title)}</td><td>${esc(r.summary)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-restore-rev="${r.id}">Restore</button></td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No revisions saved yet.</p>');
    document.querySelectorAll('[data-restore-rev]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const out = await api(`/api/admin/blogs/${editingPostId}/restore/${btn.dataset.restoreRev}`, { method: 'POST', body: '{}' });
        populateEditor(out.post);
        closeModal();
      });
    });
  });

  /* ==================== FOOTER MANAGEMENT ==================== */
  async function loadFooter() {
    const st = await api('/api/admin/footer');
    footerDraftCfg = JSON.parse(JSON.stringify((st.draft || st.published)?.config || {}));
    document.getElementById('footerVersionLabel').textContent = `Latest Version #${st.draft?.id || 1} (${st.draft?.status || 'published'})`;
    document.getElementById('footerStatusNote').textContent = st.published ? `Live Published: #${st.published.id}` : '';
    renderFooterBuilder(st.versions || []);
  }

  function renderFooterBuilder(versions) {
    const c = footerDraftCfg;
    const ct = c.contact || (c.contact = {});
    document.getElementById('ftTagline').value = c.brandTagline || '';
    document.getElementById('ftDisclaimer').value = c.disclaimer || '';
    document.getElementById('ftCopyright').value = c.copyrightText || '';
    document.getElementById('ftPhone').value = ct.phone || '';
    document.getElementById('ftEmail').value = ct.email || '';
    document.getElementById('ftWaLabel').value = ct.whatsappLabel || '';
    document.getElementById('ftWaHref').value = ct.whatsappHref || '';
    document.getElementById('ftAddress').value = ct.address || '';
    document.getElementById('ftShowPhone').checked = ct.showPhone !== false;
    document.getElementById('ftShowEmail').checked = ct.showEmail !== false;
    document.getElementById('ftShowWa').checked = ct.showWhatsapp !== false;
    document.getElementById('ftShowAddr').checked = ct.showAddress !== false;

    const socBox = document.getElementById('ftSocialsEditor');
    socBox.innerHTML = (c.socials || []).map((s, idx) => `
      <div class="ft-social-row" style="display:flex;gap:6px;align-items:center">
        <input type="text" data-soc-label="${idx}" value="${esc(s.label)}" style="width:95px">
        <input type="text" data-soc-url="${idx}" value="${esc(s.url)}" style="flex:1">
        <label style="font-size:11px"><input type="checkbox" data-soc-vis="${idx}" ${s.visible !== false ? 'checked' : ''}> Show</label>
      </div>
    `).join('');

    const colBox = document.getElementById('ftColumnsEditor');
    colBox.innerHTML = (c.columns || []).map((col, ci) => `
      <div class="ft-col-card">
        <div class="ft-col-head">
          <input type="text" data-col-title="${ci}" value="${esc(col.title)}" style="flex:1;font-weight:700">
          <label style="font-size:11px"><input type="checkbox" data-col-vis="${ci}" ${col.visible !== false ? 'checked' : ''}> Visible</label>
          <button type="button" class="btn btn-ghost btn-sm" data-col-up="${ci}">↑</button>
          <button type="button" class="btn btn-ghost btn-sm" data-col-dn="${ci}">↓</button>
          <button type="button" class="btn btn-ghost btn-sm" data-col-add-link="${ci}">+ Link</button>
          <button type="button" class="btn btn-ghost btn-sm" data-col-del="${ci}">×</button>
        </div>
        ${(col.links || []).map((lnk, li) => `
          <div class="ft-link-row">
            <input type="text" data-lnk-label="${ci}:${li}" value="${esc(lnk.label)}" placeholder="Label">
            <input type="text" data-lnk-url="${ci}:${li}" value="${esc(lnk.url)}" placeholder="URL / mailto: / tel:">
            <label style="font-size:11px"><input type="checkbox" data-lnk-vis="${ci}:${li}" ${lnk.visible !== false ? 'checked' : ''}> On</label>
            <span style="white-space:nowrap">
              <button type="button" class="btn btn-ghost btn-sm" data-lnk-up="${ci}:${li}">↑</button>
              <button type="button" class="btn btn-ghost btn-sm" data-lnk-del="${ci}:${li}">×</button>
            </span>
          </div>
        `).join('')}
      </div>
    `).join('');

    bindFooterEditorEvents();
    renderFooterPreview();

    if (versions && versions.length) {
      document.getElementById('ftVersionsTable').innerHTML = `<table class="adm-table"><thead><tr><th>Ver</th><th>Status</th><th>Note</th><th>When</th><th></th></tr></thead><tbody>${versions.map(v => `<tr><td>#${v.id}</td><td><span class="badge ${v.status === 'published' ? 'badge-green' : 'badge-neutral'}">${esc(v.status)}</span></td><td>${esc(v.note)}</td><td>${fmtTime(v.published_at || v.created_at)}</td><td><button type="button" class="btn btn-ghost btn-sm" data-ft-restore="${v.id}">Restore</button></td></tr>`).join('')}</tbody></table>`;
      document.querySelectorAll('[data-ft-restore]').forEach(btn => {
        btn.addEventListener('click', async () => {
          await api(`/api/admin/footer/restore/${btn.dataset.ftRestore}`, { method: 'POST', body: JSON.stringify({ publish: true }) });
          loadFooter();
        });
      });
    }
  }

  function syncFooterInputsToState() {
    const c = footerDraftCfg;
    c.brandTagline = document.getElementById('ftTagline').value;
    c.disclaimer = document.getElementById('ftDisclaimer').value;
    c.copyrightText = document.getElementById('ftCopyright').value;
    c.contact.phone = document.getElementById('ftPhone').value;
    c.contact.phoneHref = `tel:${c.contact.phone.replace(/[^\d+]/g, '')}`;
    c.contact.email = document.getElementById('ftEmail').value;
    c.contact.emailHref = `mailto:${c.contact.email}`;
    c.contact.whatsappLabel = document.getElementById('ftWaLabel').value;
    c.contact.whatsappHref = document.getElementById('ftWaHref').value;
    c.contact.address = document.getElementById('ftAddress').value;
    c.contact.showPhone = document.getElementById('ftShowPhone').checked;
    c.contact.showEmail = document.getElementById('ftShowEmail').checked;
    c.contact.showWhatsapp = document.getElementById('ftShowWa').checked;
    c.contact.showAddress = document.getElementById('ftShowAddr').checked;
  }

  function bindFooterEditorEvents() {
    ['ftTagline', 'ftDisclaimer', 'ftCopyright', 'ftPhone', 'ftEmail', 'ftWaLabel', 'ftWaHref', 'ftAddress', 'ftShowPhone', 'ftShowEmail', 'ftShowWa', 'ftShowAddr'].forEach(id => {
      document.getElementById(id).oninput = () => { syncFooterInputsToState(); renderFooterPreview(); };
      document.getElementById(id).onchange = () => { syncFooterInputsToState(); renderFooterPreview(); };
    });
    document.querySelectorAll('[data-soc-label]').forEach(el => {
      el.oninput = () => { footerDraftCfg.socials[el.dataset.socLabel].label = el.value; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-soc-url]').forEach(el => {
      el.oninput = () => { footerDraftCfg.socials[el.dataset.socUrl].url = el.value; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-soc-vis]').forEach(el => {
      el.onchange = () => { footerDraftCfg.socials[el.dataset.socVis].visible = el.checked; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-col-title]').forEach(el => {
      el.oninput = () => { footerDraftCfg.columns[el.dataset.colTitle].title = el.value; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-col-vis]').forEach(el => {
      el.onchange = () => { footerDraftCfg.columns[el.dataset.colVis].visible = el.checked; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-col-up]').forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.dataset.colUp);
        if (i > 0) { const [m] = footerDraftCfg.columns.splice(i, 1); footerDraftCfg.columns.splice(i - 1, 0, m); renderFooterBuilder(null); }
      };
    });
    document.querySelectorAll('[data-col-dn]').forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.dataset.colDn);
        if (i < footerDraftCfg.columns.length - 1) { const [m] = footerDraftCfg.columns.splice(i, 1); footerDraftCfg.columns.splice(i + 1, 0, m); renderFooterBuilder(null); }
      };
    });
    document.querySelectorAll('[data-col-del]').forEach(btn => {
      btn.onclick = () => { footerDraftCfg.columns.splice(Number(btn.dataset.colDel), 1); renderFooterBuilder(null); };
    });
    document.querySelectorAll('[data-col-add-link]').forEach(btn => {
      btn.onclick = () => { footerDraftCfg.columns[Number(btn.dataset.colAddLink)].links.push({ label: 'New Link', url: 'index.html', type: 'internal', visible: true }); renderFooterBuilder(null); };
    });
    document.querySelectorAll('[data-lnk-label]').forEach(el => {
      el.oninput = () => { const [c, l] = el.dataset.lnkLabel.split(':'); footerDraftCfg.columns[c].links[l].label = el.value; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-lnk-url]').forEach(el => {
      el.oninput = () => { const [c, l] = el.dataset.lnkUrl.split(':'); footerDraftCfg.columns[c].links[l].url = el.value; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-lnk-vis]').forEach(el => {
      el.onchange = () => { const [c, l] = el.dataset.lnkVis.split(':'); footerDraftCfg.columns[c].links[l].visible = el.checked; renderFooterPreview(); };
    });
    document.querySelectorAll('[data-lnk-up]').forEach(btn => {
      btn.onclick = () => {
        const [c, l] = btn.dataset.lnkUp.split(':').map(Number);
        if (l > 0) { const arr = footerDraftCfg.columns[c].links; const [m] = arr.splice(l, 1); arr.splice(l - 1, 0, m); renderFooterBuilder(null); }
      };
    });
    document.querySelectorAll('[data-lnk-del]').forEach(btn => {
      btn.onclick = () => { const [c, l] = btn.dataset.lnkDel.split(':').map(Number); footerDraftCfg.columns[c].links.splice(l, 1); renderFooterBuilder(null); };
    });
  }

  function renderFooterPreview() {
    const c = footerDraftCfg;
    const ct = c.contact || {};
    const cols = (c.columns || []).filter(col => col.visible !== false);
    document.getElementById('ftPreviewBox').innerHTML = `
      <div class="fp-grid">
        <div class="fp-col">
          <h4>Admission360</h4>
          <div>${esc(c.brandTagline)}</div>
          <div style="margin-top:6px">
            ${ct.showPhone !== false ? `📞 ${esc(ct.phone)}<br>` : ''}
            ${ct.showEmail !== false ? `✉ ${esc(ct.email)}<br>` : ''}
            ${ct.showWhatsapp !== false ? `💬 ${esc(ct.whatsappLabel)}<br>` : ''}
            ${ct.showAddress !== false ? `📍 ${esc(ct.address)}` : ''}
          </div>
        </div>
        ${cols.map(col => `<div class="fp-col"><h4>${esc(col.title)}</h4><div>${(col.links || []).filter(l => l.visible !== false).map(l => esc(l.label)).join('<br>')}</div></div>`).join('')}
      </div>
      <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,.15);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <span>${esc(c.copyrightText)}</span>
        <span>${(c.socials || []).filter(s => s.visible !== false).map(s => esc(s.label)).join(' · ')}</span>
      </div>
    `;
  }

  document.getElementById('ftAddColBtn')?.addEventListener('click', () => {
    footerDraftCfg.columns.push({ id: `col-${Date.now()}`, title: 'New Section', visible: true, links: [{ label: 'Sample Link', url: 'index.html', type: 'internal', visible: true }] });
    renderFooterBuilder(null);
  });
  document.getElementById('footerSaveDraftBtn')?.addEventListener('click', async () => {
    syncFooterInputsToState();
    await api('/api/admin/footer/draft', { method: 'POST', body: JSON.stringify({ config: footerDraftCfg, note: 'Draft saved from builder' }) });
    loadFooter();
  });
  document.getElementById('footerPublishBtn')?.addEventListener('click', async () => {
    syncFooterInputsToState();
    await api('/api/admin/footer/publish', { method: 'POST', body: JSON.stringify({ config: footerDraftCfg, note: 'Published live from Admin Panel' }) });
    loadFooter();
    alert('Footer published to live public website!');
  });

  /* ==================== TRACKING & ADMIN SETTINGS ==================== */
  async function loadTrackingSettings() {
    const s = await api('/api/admin/settings');
    document.getElementById('tcEnabled').checked = Boolean(s.trackingEnabled);
    document.getElementById('tcConsentReq').checked = Boolean(s.consentRequired);
    document.getElementById('tcTimezone').value = s.reportingTimezone || 'Asia/Kolkata';
    document.getElementById('tcLiveSec').value = s.liveActiveSeconds || 60;
    document.getElementById('tcHbSec').value = s.heartbeatSeconds || 25;
    document.getElementById('tcRetDays').value = s.retentionDays || 180;
    document.getElementById('tcGeoMode').value = s.geoMode || 'headers_then_ipwho';
  }
  document.getElementById('trackingConfigForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    await api('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        trackingEnabled: document.getElementById('tcEnabled').checked,
        consentRequired: document.getElementById('tcConsentReq').checked,
        reportingTimezone: document.getElementById('tcTimezone').value,
        liveActiveSeconds: Number(document.getElementById('tcLiveSec').value),
        heartbeatSeconds: Number(document.getElementById('tcHbSec').value),
        retentionDays: Number(document.getElementById('tcRetDays').value),
        geoMode: document.getElementById('tcGeoMode').value
      })
    });
    document.getElementById('tcStatusMsg').textContent = 'Tracking settings saved.';
  });
  document.getElementById('runRetentionCleanupBtn')?.addEventListener('click', async () => {
    const res = await api('/api/admin/maintenance/cleanup', { method: 'POST', body: '{}' });
    document.getElementById('tcStatusMsg').textContent = `Cleanup done: removed ${res.deletedRawEvents} old raw events.`;
  });

  async function loadAdminSettings() {
    const { sessions } = await api('/api/admin/auth/sessions');
    document.getElementById('adminSessionsTable').innerHTML = sessions.length
      ? `<table class="adm-table"><thead><tr><th>Device / Browser</th><th>Created</th><th>Expires</th><th>Status</th></tr></thead><tbody>${sessions.map(s => `<tr><td>${esc(s.userAgent.slice(0, 64))}</td><td>${fmtTime(s.createdAt)}</td><td>${fmtTime(s.expiresAt)}</td><td>${s.isCurrent ? '<span class="badge badge-green">Current</span>' : 'Active'}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No active sessions.</p>';
  }
  document.getElementById('changePasswordForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = document.getElementById('pwStatusMsg');
    const np = document.getElementById('newPwInput').value;
    if (np !== document.getElementById('confPwInput').value) {
      msg.textContent = 'New passwords do not match.';
      msg.style.color = 'var(--danger)';
      return;
    }
    try {
      await api('/api/admin/auth/password', { method: 'POST', body: JSON.stringify({ currentPassword: document.getElementById('curPwInput').value, newPassword: np }) });
      msg.textContent = 'Password rotated cleanly. Other sessions logged out.';
      msg.style.color = 'var(--success)';
      rotateBanner.hidden = true;
      e.target.reset();
      loadAdminSettings();
    } catch (err) {
      msg.textContent = err.message;
      msg.style.color = 'var(--danger)';
    }
  });
  document.getElementById('revokeOthersBtn')?.addEventListener('click', async () => {
    await api('/api/admin/auth/revoke-others', { method: 'POST', body: '{}' });
    loadAdminSettings();
  });

  /* ==================== GLOBAL CONTROLS & BOOT ==================== */
  document.getElementById('sideNav')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-view]');
    if (!btn) return;
    closeMobileSidebar();
    loadView(btn.dataset.view);
  });
  document.addEventListener('click', e => {
    const jump = e.target.closest('[data-jump-view]');
    if (jump) loadView(jump.dataset.jumpView);
  });

  function openMobileSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarBackdrop').hidden = false;
  }
  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarBackdrop').hidden = true;
  }
  document.getElementById('openSidebarBtn')?.addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebarBtn')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b === btn));
      dateState.preset = btn.dataset.preset;
      const customBox = document.getElementById('customDatesBox');
      customBox.hidden = dateState.preset !== 'custom';
      if (dateState.preset !== 'custom') loadView(activeView);
    });
  });
  document.getElementById('applyCustomDateBtn')?.addEventListener('click', () => {
    const s = document.getElementById('customStartDate').value;
    const e = document.getElementById('customEndDate').value;
    if (!s || !e) return;
    dateState.preset = 'custom';
    dateState.start = s;
    dateState.end = e;
    loadView(activeView);
  });
  document.getElementById('resetDateBtn')?.addEventListener('click', () => {
    dateState.preset = '7d';
    dateState.start = '';
    dateState.end = '';
    document.getElementById('customDatesBox').hidden = true;
    document.querySelectorAll('.preset-btn').forEach(b => b.classList.toggle('active', b.dataset.preset === '7d'));
    loadView(activeView);
  });

  document.getElementById('globalPublishSyncBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('globalPublishSyncBtn');
    const orig = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Syncing Website...';
    try {
      const res = await api('/api/admin/publish/sync', { method: 'POST', body: '{}' });
      alert(`Website synchronized cleanly in ${res.durationMs}ms! Published: ${res.summary?.publishedColleges || 0} colleges, ${res.summary?.publishedCourses || 0} courses, ${res.summary?.publishedExams || 0} exams.`);
      if (activeView === 'overview' || activeView === 'system-health') loadView(activeView);
    } catch (err) {
      alert(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = orig;
    }
  });

  document.getElementById('loginForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    const errEl = document.getElementById('loginError');
    errEl.hidden = true;
    try {
      const res = await api('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username: document.getElementById('loginUsername')?.value?.trim() || '',
          password: document.getElementById('loginPassword').value
        })
      });
      e.target.reset();
      const me = await api('/api/admin/auth/me').catch(() => res);
      showApp(me);
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    await api('/api/admin/auth/logout', { method: 'POST', body: '{}' }).catch(() => { });
    showAuthScreen();
  });

  api('/api/admin/auth/me')
    .then(showApp)
    .catch(() => showAuthScreen());
})();
