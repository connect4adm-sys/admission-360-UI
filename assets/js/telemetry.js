/* ============================================================
   ADMISSION-360 — PRIVACY-CONSCIOUS FIRST-PARTY TELEMETRY
   - Cross-tab visitor & 30m session IDs (zero multi-tab inflation)
   - Viewport section visibility (>= 45% for >= 1.2s, once per load)
   - Dwell duration, scroll depth, CTA clicks, visible-tab heartbeats
   - Respects visitor consent & Do-Not-Track; zero GPS collection.
   ============================================================ */
(function () {
  if (window.__a360TelemetryLoaded) return;
  window.__a360TelemetryLoaded = true;
  if (/\/superadmin(?:\/|$)/.test(window.location.pathname)) return;

  let isStaticMode = location.protocol === 'file:' || location.hostname.endsWith('.github.io');
  const STATIC_OPS_KEY = 'a360_static_ops_v1';

  const CONSENT_KEY = 'a360_analytics_consent_v1';
  const VID_KEY = 'a360_vid_v1';
  const SID_KEY = 'a360_sid_v1';
  const SESSION_IDLE_MS = 30 * 60 * 1000;
  const BASE = document.body?.dataset?.base || '';

  function uid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function getConsentStatus() {
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return 'denied';
    try {
      return localStorage.getItem(CONSENT_KEY) || 'pending';
    } catch {
      return 'pending';
    }
  }

  function setConsentStatus(val) {
    try { localStorage.setItem(CONSENT_KEY, val); } catch { }
  }

  function getOrCreateVisitorId() {
    try {
      let id = localStorage.getItem(VID_KEY);
      if (!id) {
        id = `v_${uid()}`;
        localStorage.setItem(VID_KEY, id);
      }
      return id;
    } catch {
      return `v_${uid()}`;
    }
  }

  function getOrCreateSessionId() {
    const now = Date.now();
    try {
      const raw = JSON.parse(localStorage.getItem(SID_KEY) || 'null');
      if (raw && raw.id && now - raw.ts < SESSION_IDLE_MS) {
        raw.ts = now;
        localStorage.setItem(SID_KEY, JSON.stringify(raw));
        return raw.id;
      }
      const fresh = { id: `s_${uid()}`, ts: now };
      localStorage.setItem(SID_KEY, JSON.stringify(fresh));
      return fresh.id;
    } catch {
      return `s_${uid()}`;
    }
  }

  function touchSession() {
    try {
      const raw = JSON.parse(localStorage.getItem(SID_KEY) || 'null');
      if (raw && raw.id) {
        raw.ts = Date.now();
        localStorage.setItem(SID_KEY, JSON.stringify(raw));
      }
    } catch { }
  }

  const urlParams = new URLSearchParams(window.location.search);
  const utmSource = urlParams.get('utm_source') || '';
  const utmMedium = urlParams.get('utm_medium') || '';
  const utmCampaign = urlParams.get('utm_campaign') || '';
  const hasPaidClickId = Boolean(urlParams.get('gclid') || urlParams.get('fbclid') || urlParams.get('msclkid'));
  const rawReferrer = document.referrer || '';
  let externalReferrer = '';
  if (rawReferrer) {
    try {
      const refUrl = new URL(rawReferrer);
      if (refUrl.origin !== window.location.origin) externalReferrer = rawReferrer;
    } catch { }
  }

  let started = false;
  let queue = [];
  let flushTimer = null;
  let hbTimer = null;
  let lastActiveTick = Date.now();
  let pageEnterTs = Date.now();
  let maxScrollPct = 0;
  let pageExitSent = false;
  let visitorId = '';
  let sessionId = '';
  let hbIntervalMs = 25000;

  window.A360_GET_CONTEXT = function () {
    return {
      visitorId: visitorId || (getConsentStatus() !== 'denied' ? getOrCreateVisitorId() : ''),
      sessionId: sessionId || (getConsentStatus() !== 'denied' ? getOrCreateSessionId() : ''),
      utmSource,
      utmMedium,
      utmCampaign,
      hasPaidClickId,
      referrer: externalReferrer
    };
  };

  function enqueue(type, extra = {}) {
    if (getConsentStatus() === 'denied') return;
    queue.push(Object.assign({
      eventId: `${type}_${uid()}`,
      type,
      ts: Date.now(),
      pageUrl: window.location.pathname,
      pageTitle: document.title,
      referrer: externalReferrer,
      utmSource,
      utmMedium,
      utmCampaign,
      hasPaidClickId
    }, extra));
    if (queue.length >= 10) flush(false);
  }

  function recordStaticEvents(batch) {
    try {
      const store = JSON.parse(localStorage.getItem(STATIC_OPS_KEY) || 'null') || {};
      if (store.settings && store.settings.trackingEnabled === false) return;
      if (!Array.isArray(store.events)) store.events = [];
      for (const ev of batch) {
        store.events.push({
          eventType: ev.type || 'page_view',
          pageUrl: ev.pageUrl || window.location.pathname,
          visitorId,
          sessionId,
          referrer: externalReferrer,
          utmSource,
          utmMedium,
          utmCampaign,
          hasPaidClickId,
          sectionId: ev.sectionId || '',
          sectionName: ev.sectionName || '',
          dwellMs: Number(ev.dwellMs) || 0,
          scrollPct: typeof ev.scrollPct === 'number' ? ev.scrollPct : null,
          ua: navigator.userAgent,
          ts: ev.ts || Date.now()
        });
      }
      if (store.events.length > 2000) store.events = store.events.slice(-2000);
      localStorage.setItem(STATIC_OPS_KEY, JSON.stringify(store));
    } catch { }
  }

  function flush(useBeacon = false) {
    if (!queue.length) return;
    const batch = queue.splice(0, 35);
    if (isStaticMode) {
      recordStaticEvents(batch);
      return;
    }
    const body = JSON.stringify({
      visitorId,
      sessionId,
      referrer: externalReferrer,
      utmSource,
      utmMedium,
      utmCampaign,
      hasPaidClickId,
      events: batch
    });

    if (useBeacon && navigator.sendBeacon) {
      try {
        const blob = new Blob([body], { type: 'application/json' });
        navigator.sendBeacon('/api/public/events', blob);
        return;
      } catch { }
    }

    fetch('/api/public/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => { /* backend absent or offline: ignore silently */ });
  }

  function startInstrumentation() {
    if (started || getConsentStatus() === 'denied') return;
    started = true;
    visitorId = getOrCreateVisitorId();
    sessionId = getOrCreateSessionId();

    enqueue('page_view');
    flush(false);

    flushTimer = setInterval(() => flush(false), 8000);
    hbTimer = setInterval(() => {
      if (document.visibilityState === 'visible') {
        const now = Date.now();
        const delta = Math.min(60000, Math.max(1000, now - lastActiveTick));
        lastActiveTick = now;
        touchSession();
        enqueue('heartbeat', { dwellMs: delta });
      }
    }, hbIntervalMs);

    /* Scroll depth milestones */
    let scrollTick = false;
    const sentMilestones = new Set();
    window.addEventListener('scroll', () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 100;
        if (pct > maxScrollPct) maxScrollPct = pct;
        for (const m of [25, 50, 75, 100]) {
          if (pct >= m && !sentMilestones.has(m)) {
            sentMilestones.add(m);
            enqueue('scroll_depth', { scrollPct: m });
          }
        }
        scrollTick = false;
      });
    }, { passive: true });

    /* Meaningful section visibility & dwell (>= 45% visible for >= 1.2s, no scroll-back double counting) */
    const sectionEls = Array.from(document.querySelectorAll('main section, .tool-card, .compare-shell, .sa-inline-cta, .enquiry-band, footer.site-footer'));
    const secMeta = new Map();
    const secTimers = new Map();
    const viewedSections = new Set();
    const dwellAccum = new Map();
    const visibleStart = new Map();

    sectionEls.forEach((el, idx) => {
      if (el.closest('#a360ChatDrawer') || el.closest('#a360CompanionRoot')) return;
      const heading = el.querySelector('h1, h2, h3, .section-title')?.textContent?.trim();
      const rawId = el.id || (el.classList.contains('site-footer') ? 'site-footer' : '') || `sec-${idx + 1}`;
      const secId = rawId.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').slice(0, 60) || `sec-${idx + 1}`;
      const secName = el.classList.contains('site-footer') ? 'Website Footer' : (heading || rawId || `Section ${idx + 1}`).slice(0, 90);
      secMeta.set(el, { secId, secName });
    });

    if ('IntersectionObserver' in window && secMeta.size) {
      const observer = new IntersectionObserver(entries => {
        const now = Date.now();
        for (const entry of entries) {
          const meta = secMeta.get(entry.target);
          if (!meta) continue;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45 && document.visibilityState === 'visible') {
            if (!visibleStart.has(meta.secId)) visibleStart.set(meta.secId, now);
            if (!viewedSections.has(meta.secId) && !secTimers.has(meta.secId)) {
              const t = setTimeout(() => {
                secTimers.delete(meta.secId);
                if (visibleStart.has(meta.secId) && !viewedSections.has(meta.secId) && document.visibilityState === 'visible') {
                  viewedSections.add(meta.secId);
                  enqueue('section_view', { sectionId: meta.secId, sectionName: meta.secName });
                }
              }, 1200);
              secTimers.set(meta.secId, t);
            }
          } else {
            if (secTimers.has(meta.secId)) {
              clearTimeout(secTimers.get(meta.secId));
              secTimers.delete(meta.secId);
            }
            if (visibleStart.has(meta.secId)) {
              const dt = Math.max(0, now - visibleStart.get(meta.secId));
              visibleStart.delete(meta.secId);
              if (viewedSections.has(meta.secId) && dt >= 300) {
                dwellAccum.set(meta.secId, (dwellAccum.get(meta.secId) || 0) + dt);
              }
            }
          }
        }
      }, { threshold: [0, 0.45] });
      secMeta.forEach((_, el) => observer.observe(el));
    }

    /* CTA click instrumentation */
    document.addEventListener('click', e => {
      const target = e.target.closest('a, button');
      if (!target || target.closest('#a360ConsentBar')) return;
      if (target.matches('.btn, .ph-pill, .ql-chip, [data-open-consult], [data-track]')) {
        const secEl = target.closest('section, .tool-card, .compare-shell, .sa-inline-cta, .enquiry-band, footer.site-footer');
        const meta = secEl ? secMeta.get(secEl) : null;
        enqueue('cta_click', {
          sectionId: meta?.secId || '',
          sectionName: meta?.secName || '',
          ctaLabel: (target.textContent || target.getAttribute('aria-label') || 'CTA').trim().slice(0, 100)
        });
      }
    });

    function handlePageExit() {
      if (pageExitSent) return;
      pageExitSent = true;
      const now = Date.now();
      for (const [secId, startTs] of visibleStart.entries()) {
        if (viewedSections.has(secId)) {
          dwellAccum.set(secId, (dwellAccum.get(secId) || 0) + Math.max(0, now - startTs));
        }
      }
      visibleStart.clear();
      for (const [secId, ms] of dwellAccum.entries()) {
        const entry = Array.from(secMeta.values()).find(m => m.secId === secId);
        if (ms >= 500) {
          enqueue('section_dwell', { sectionId: secId, sectionName: entry?.secName || secId, dwellMs: ms });
        }
      }
      const totalDwell = Math.min(1800000, Math.max(0, now - lastActiveTick));
      enqueue('page_exit', { dwellMs: totalDwell, scrollPct: maxScrollPct });
      flush(true);
    }

    window.addEventListener('pagehide', handlePageExit);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') handlePageExit();
      else { lastActiveTick = Date.now(); pageExitSent = false; }
    });
  }

  function showConsentNotice() {
    if (document.getElementById('a360ConsentBar')) return;
    const bar = document.createElement('div');
    bar.id = 'a360ConsentBar';
    bar.className = 'a360-consent-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Privacy & Analytics Notice');
    bar.innerHTML = `
      <span>We use privacy-safe first-party analytics (no GPS, no third-party ad tracking). <a href="${BASE}legal.html#privacy">Privacy Policy</a></span>
      <div class="a360-consent-actions">
        <button type="button" class="btn btn-secondary btn-sm" id="a360ConsentDecline">Decline</button>
        <button type="button" class="btn btn-primary btn-sm" id="a360ConsentAccept">OK</button>
      </div>
    `;
    document.body.appendChild(bar);
    document.getElementById('a360ConsentAccept')?.addEventListener('click', () => {
      setConsentStatus('granted');
      window.A360_ANALYTICS_CONSENT?.grant?.();
      bar.remove();
      startInstrumentation();
    });
    document.getElementById('a360ConsentDecline')?.addEventListener('click', () => {
      setConsentStatus('denied');
      window.A360_ANALYTICS_CONSENT?.revoke?.();
      bar.remove();
      if (flushTimer) clearInterval(flushTimer);
      if (hbTimer) clearInterval(hbTimer);
    });
  }

  window.A360_CONSENT = {
    status: getConsentStatus,
    accept: () => { setConsentStatus('granted'); window.A360_ANALYTICS_CONSENT?.grant?.(); document.getElementById('a360ConsentBar')?.remove(); startInstrumentation(); },
    decline: () => { setConsentStatus('denied'); window.A360_ANALYTICS_CONSENT?.revoke?.(); document.getElementById('a360ConsentBar')?.remove(); }
  };

  function bootStaticTelemetry() {
    isStaticMode = true;
    const status = getConsentStatus();
    if (status === 'denied') return;
    let st = {};
    try { st = (JSON.parse(localStorage.getItem(STATIC_OPS_KEY) || 'null') || {}).settings || {}; } catch { st = {}; }
    if (st.trackingEnabled === false) return;
    if (st.heartbeatSeconds) hbIntervalMs = Math.max(10000, st.heartbeatSeconds * 1000);
    if (st.consentRequired && status !== 'granted') {
      showConsentNotice();
    } else {
      startInstrumentation();
    }
  }

  if (isStaticMode) {
    bootStaticTelemetry();
  } else {
    fetch('/api/public/tracking-config', { cache: 'no-store' })
      .then(r => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null))
      .then(cfg => {
        if (!cfg) {
          bootStaticTelemetry();
          return;
        }
        if (!cfg.enabled) return;
        if (cfg.heartbeatSeconds) hbIntervalMs = Math.max(10000, cfg.heartbeatSeconds * 1000);
        const status = getConsentStatus();
        if (status === 'denied') return;
        if (status === 'granted' || !cfg.consentRequired) {
          startInstrumentation();
        } else {
          showConsentNotice();
        }
      })
      .catch(() => { bootStaticTelemetry(); });
  }
})();
