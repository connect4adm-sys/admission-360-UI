/* ============================================================
   ADMISSION-360 — RUNTIME CONFIG, ANALYTICS & LEAD CAPTURE
   ============================================================ */
window.A360_CONFIG = {
  siteUrl: 'https://www.admission-360.com',
  leadEndpoint: '', // Configure CRM / serverless webhook URL before production go-live
  reviewEndpoint: '', // Configure moderated review submission endpoint
  newsletterEndpoint: '', // Configure newsletter ESP endpoint
  companionEndpoint: '', // Optional server proxy (server/companion-worker.js) for live Gemini chat & neural TTS
  companionTtsEnabled: false, // Browser Web Speech TTS works out-of-the-box; set true once companionEndpoint is deployed
  ga4MeasurementId: '', // Configure GA4 Measurement ID (e.g. 'G-XXXXXXXXXX')
  whatsappNumber: '917500803666',
  whatsappDefaultText: 'Hi Admission-360, I need verified admission & counselling guidance.'
};

window.dataLayer = window.dataLayer || [];

window.A360_TRACK = function (eventName, params) {
  const payload = Object.assign({ event: eventName, page: document.body?.dataset?.page || 'unknown' }, params || {});
  window.dataLayer.push(payload);
  if (typeof window.gtag === 'function' && window.A360_CONFIG.ga4MeasurementId) {
    window.gtag('event', eventName, params || {});
  }
};

(function initAnalytics() {
  const id = window.A360_CONFIG.ga4MeasurementId;
  if (!id) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id);
})();

(function initLeadHandler() {
  const recentSubmissions = new Map();

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function buildSummaryText(kind, p) {
    const lines = [`Admission-360 Request (${kind})`];
    if (p.sourceTopic) lines.push(`Enquiring About: ${p.sourceTopic}`);
    if (p.sourceCategory) lines.push(`Category / Stream: ${p.sourceCategory}`);
    if (p.name) lines.push(`Name: ${p.name}`);
    if (p.phone) lines.push(`Phone: +91 ${p.phone}`);
    if (p.email) lines.push(`Email: ${p.email}`);
    if (p.goal) lines.push(`Selected Track: ${p.goal}`);
    if (p.college) lines.push(`Course / College: ${p.college}`);
    if (p.message) lines.push(`Details: ${p.message}`);
    lines.push(`Source Page: ${p.sourceUrl || window.location.href}`);
    return lines.join('\n');
  }

  function renderDirectHandoff(container, kind, payload, isError) {
    if (!container) return;
    const cfg = window.A360_CONFIG;
    const brand = window.A360_DATA?.brand || {};
    const msgText = buildSummaryText(kind, payload);
    const waHref = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msgText)}`;
    const mailHref = `mailto:${brand.email || 'hello@admission-360.com'}?subject=${encodeURIComponent(`Admission-360 ${kind} Request`)}&body=${encodeURIComponent(msgText)}`;
    const telHref = brand.phoneHref || 'tel:+917500803666';

    container.innerHTML = `
      <div class="lead-handoff" role="status" aria-live="polite">
        <h4>${isError ? 'Online form delivery unavailable — send directly in 1 click' : 'Your enquiry is prepared — send directly to our Noida HQ desk'}</h4>
        <p>${isError
          ? 'Our automated endpoint could not complete your request. Your details are pre-filled below so nothing is lost:'
          : 'Click WhatsApp, Email, or Call below to send your pre-filled topic and details directly to an Admission-360 counsellor:'}</p>
        <div class="handoff-actions">
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm" data-track-handoff="whatsapp">Send via WhatsApp</a>
          <a href="${mailHref}" class="btn btn-primary btn-sm" data-track-handoff="email">Send via Email</a>
          <a href="${telHref}" class="btn btn-secondary btn-sm" data-track-handoff="call">Call ${esc(brand.phone || '+91 7500803666')}</a>
        </div>
        <small>All enquiry topic details are pre-filled above so our counselling team knows exactly what you need.</small>
      </div>`;
    container.style.display = 'block';
    container.classList.add('show');
    container.querySelectorAll('[data-track-handoff]').forEach(a => {
      a.addEventListener('click', () => window.A360_TRACK('lead_handoff_click', { method: a.dataset.trackHandoff, kind }));
    });
  }

  window.A360_SUBMIT_LEAD = async function ({ form, kind, payload, statusEl, submitBtn }) {
    const honeypot = form?.querySelector('input[name="_gotcha"], input[data-honeypot]');
    if (honeypot && honeypot.value.trim() !== '') {
      return { ok: false, reason: 'spam' };
    }

    const dedupeKey = `${kind}:${payload.phone || payload.email || ''}`;
    const lastTs = recentSubmissions.get(dedupeKey) || 0;
    if (Date.now() - lastTs < 15000) {
      window.showToast?.('You already prepared this request a moment ago.');
      return { ok: false, reason: 'duplicate' };
    }
    recentSubmissions.set(dedupeKey, Date.now());

    const cfg = window.A360_CONFIG;
    const isBackendOrigin = location.protocol !== 'file:' && !location.hostname.endsWith('.github.io');
    const endpoint = kind === 'review' ? cfg.reviewEndpoint
      : kind === 'newsletter' ? cfg.newsletterEndpoint
      : (cfg.leadEndpoint || (isBackendOrigin ? '/api/public/leads' : ''));

    const sectionEl = form?.closest('section, .tool-card, .consult-modal, footer');
    const detectedSection = sectionEl?.id || sectionEl?.querySelector('h2, h3')?.textContent?.trim()?.slice(0, 80) || '';
    const teleCtx = window.A360_GET_CONTEXT ? window.A360_GET_CONTEXT() : {};

    const enrichedPayload = Object.assign({
      sourceTopic: document.body?.dataset?.entityLabel || payload.goal || kind,
      sourceCategory: document.body?.dataset?.entityType || 'general',
      sourceUrl: window.location.href,
      sourcePage: window.location.pathname,
      sourceSection: detectedSection,
      visitorId: teleCtx.visitorId || '',
      sessionId: teleCtx.sessionId || '',
      utmSource: teleCtx.utmSource || '',
      utmMedium: teleCtx.utmMedium || '',
      utmCampaign: teleCtx.utmCampaign || '',
      hasPaidClickId: Boolean(teleCtx.hasPaidClickId),
      referrer: teleCtx.referrer || ''
    }, payload);

    window.A360_TRACK('form_submit_attempt', { kind, hasEndpoint: Boolean(endpoint), sourceTopic: enrichedPayload.sourceTopic });

    function saveStaticLead() {
      try {
        const key = 'a360_static_ops_v1';
        const store = JSON.parse(localStorage.getItem(key) || 'null') || {};
        if (!Array.isArray(store.leads)) store.leads = [];
        const nextId = store.leads.reduce((m, l) => Math.max(m, Number(l.id) || 0), 0) + 1;
        store.leads.unshift({
          id: nextId,
          name: payload.name || '',
          phone: payload.phone || '',
          email: payload.email || '',
          kind,
          interest: payload.goal || enrichedPayload.sourceTopic || '',
          college_interest: payload.college || '',
          message: payload.message || '',
          source_page: enrichedPayload.sourcePage,
          source_section: enrichedPayload.sourceSection,
          first_source: 'Direct',
          last_source: 'Direct',
          city: 'Browser Local',
          region: '',
          country: 'Static Mode',
          device_category: /mobi|android|iphone/i.test(navigator.userAgent) ? 'Mobile' : 'Desktop',
          status: 'New',
          notes: '',
          created_at: Date.now()
        });
        localStorage.setItem(key, JSON.stringify(store));
      } catch { }
    }

    if (!endpoint) {
      saveStaticLead();
      renderDirectHandoff(statusEl, kind, enrichedPayload, false);
      window.showToast?.('Choose WhatsApp, Email, or Call below to complete delivery.');
      return { ok: false, mode: 'handoff' };
    }

    const origText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending...'; }

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.assign({ kind, submittedAt: new Date().toISOString() }, enrichedPayload))
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      window.A360_TRACK('form_submit_confirmed', { kind, sourceTopic: enrichedPayload.sourceTopic });
      if (statusEl) {
        statusEl.innerHTML = `<div class="consult-success"><h3>Request Received</h3><p>Thank you${payload.name ? `, ${esc(payload.name.split(' ')[0])}` : ''}. Your ${esc(kind)} request${enrichedPayload.sourceTopic ? ` regarding <strong>${esc(enrichedPayload.sourceTopic)}</strong>` : ''} has been logged by Admission-360.</p></div>`;
        statusEl.style.display = 'block';
        statusEl.classList.add('show');
      }
      form?.reset();
      window.showToast?.('Request confirmed!');
      return { ok: true, mode: 'api' };
    } catch (_err) {
      window.A360_TRACK('form_submit_error', { kind });
      saveStaticLead();
      renderDirectHandoff(statusEl, kind, enrichedPayload, true);
      window.showToast?.('Could not reach form server — use direct WhatsApp, Email, or Call below.');
      return { ok: false, mode: 'error_handoff' };
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origText; }
    }
  };
})();
