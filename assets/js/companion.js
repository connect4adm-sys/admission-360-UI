/* ============================================================
   ADMISSION-360 — STUDENT COMPANION (BOTTOM-RIGHT MASCOT)
   Empathetic, honest, bilingual (English / Hindi / Hinglish)
   with immediate crisis helpline guardrail & optional callback.
   ZERO client-side API keys: optional server proxy configured via
   window.A360_CONFIG.companionEndpoint.
   ============================================================ */
(function () {
  if (window.__a360CompanionLoaded) return;
  window.__a360CompanionLoaded = true;

  const scriptEl = document.querySelector('script[src*="assets/js/companion.js"]');
  const scriptSrc = scriptEl ? scriptEl.getAttribute('src') || '' : '';
  const BASE = scriptSrc.includes('assets/js/companion.js')
    ? scriptSrc.split('assets/js/companion.js')[0]
    : (document.body?.dataset?.base || '');

  const CFG = window.A360_CONFIG || {};
  const DATA = window.A360_DATA || {};
  const PAGE_KEY = document.body?.dataset?.page || 'home';
  const PAGE_LABEL = document.body?.dataset?.entityLabel || document.title || 'Admission-360';
  const PAGE_CAT = document.body?.dataset?.entityType || 'Student Companion';
  const MINIMIZE_KEY = 'a360_companion_bubble_hidden_v1';

  let kbCache = null;
  let history = [];
  let userTurnCount = 0;
  let inferredContext = { stage: '', stream: '', exam: '', lang: 'en', concern: '' };

  function detectCrisis(text) {
    const t = String(text || '').toLowerCase();
    const patterns = [
      /\bsuicid(e|al)\b/,
      /\bkill\s*(my\s*)?self\b/,
      /\bend\s*(my\s*)?(life|it all)\b/,
      /\bwant\s*to\s*die\b/,
      /\bdon'?t\s*want\s*to\s*live\b/,
      /\bself[\s-]*harm\b/,
      /\bhurt\s*(my\s*)?self\b/,
      /\bno\s*reason\s*to\s*live\b/,
      /\bmarna\s*(chaht|chaht[ai]|hai|mann)\b/,
      /\bmar\s*(jaung|jao|jau|jana)\b/,
      /\bjeene\s*ka\s*(mann|man)\s*n(a)?hi\b/,
      /\bkhatam\s*kar\s*(d|l)/,
      /\bjaan\s*de(n|d)a\b/,
      /\bkhudkushi\b/,
      /आत्महत्या|मरना चाहता|मरना चाहती|जीने का मन नहीं|खुद को खत्म/
    ];
    return patterns.some(re => re.test(t));
  }

  function detectLanguage(text) {
    const raw = String(text || '');
    if (/[\u0900-\u097F]/.test(raw)) return 'hi';
    const lower = raw.toLowerCase();
    const hinglishRe = /\b(kya|kaise|kaisa|samajh|tension|pareshan|thak|bhai|yaar|darr|nahi|nhi|chahiye|madad|batao|karu|karo|kam|zyada|mushkil|behtar|mera|meri|mere|hoga|milega)\b/;
    return hinglishRe.test(lower) ? 'hinglish' : 'en';
  }

  function normalizePhoneDigits(v) {
    return String(v || '').replace(/[^\d]/g, '');
  }

  async function ensureKb() {
    if (kbCache) return kbCache;
    try {
      const res = await fetch(`${BASE}assets/data/companion-kb.json`, { cache: 'default' });
      if (res.ok) {
        kbCache = await res.json();
        return kbCache;
      }
    } catch { /* fall back to window.A360_DATA */ }
    kbCache = {
      colleges: DATA.colleges || [],
      programmes: DATA.programmes || [],
      exams: DATA.exams || [],
      countries: DATA.studyAbroad || [],
      blogs: DATA.blogs || [],
      officialPortals: DATA.officialPortals || []
    };
    return kbCache;
  }

  function updateContext(text) {
    const lower = text.toLowerCase();
    inferredContext.lang = detectLanguage(text);
    if (/\b(10th|class 10|polytechnic|diploma)\b/.test(lower)) inferredContext.stage = 'Class 10 / Stream Planning';
    else if (/\b(12th|class 12|board|boards|dropper|gap)\b/.test(lower)) inferredContext.stage = 'Class 12 / Drop Year';
    else if (/\b(mba|cat|xat|cmat|gate|pg|master|ms)\b/.test(lower)) inferredContext.stage = 'PG / Graduate';
    else if (/\b(parent|beta|beti|son|daughter|father|mother)\b/.test(lower)) inferredContext.stage = 'Parent / Family';

    if (/\b(neet|mbbs|bds|medical|doctor|aiims)\b/.test(lower)) inferredContext.stream = 'Medical / NEET UG';
    else if (/\b(jee|b\.?tech|engineering|josaa|uptac|csab|iit|nit)\b/.test(lower)) inferredContext.stream = 'Engineering / JEE';
    else if (/\b(clat|ailet|law|llb|nlu)\b/.test(lower)) inferredContext.stream = 'Law / CLAT';
    else if (/\b(b\.?com|commerce|bba|bca|cuet|du)\b/.test(lower)) inferredContext.stream = 'Commerce / UG / CUET';
    else if (/\b(abroad|germany|usa|uk|canada|australia|ireland|visa|ielts|aps)\b/.test(lower)) inferredContext.stream = 'Study Abroad';

    inferredContext.concern = text.trim().slice(0, 140);
  }

  function searchKbEntities(kb, text) {
    const q = text.toLowerCase();
    const tokens = q.split(/[^a-z0-9.+#]+/).filter(w => w.length >= 3);
    const links = [];
    const snippets = [];

    const exams = kb.exams || DATA.exams || [];
    for (const ex of exams) {
      const nameL = (ex.name || '').toLowerCase();
      const idL = (ex.id || '').toLowerCase();
      if (q.includes(nameL.split(' ')[0]) || (idL && q.includes(idL))) {
        snippets.push(`• ${ex.name} (${ex.full}): ${ex.date}. Eligibility: ${ex.eligibility}.`);
        if (ex.counsellingPath) links.push({ href: `${BASE}${ex.counsellingPath}`, label: `${ex.name} Counselling →` });
        if (ex.officialUrl) links.push({ href: ex.officialUrl, label: `${ex.name} Official ↗`, external: true });
        if (snippets.length >= 2) break;
      }
    }

    const countries = kb.countries || DATA.studyAbroad || [];
    for (const co of countries) {
      const n = (co.name || '').toLowerCase();
      const sl = (co.slug || '').toLowerCase();
      if ((n && q.includes(n)) || (sl && tokens.includes(sl))) {
        snippets.push(`• Study in ${co.name}: ${co.tagline}. Intakes: ${co.intakes}.`);
        links.push({ href: `${BASE}study-abroad/${co.slug}/`, label: `${co.name} Guide →` });
        break;
      }
    }

    const colleges = kb.colleges || DATA.colleges || [];
    for (const c of colleges) {
      const shortL = (c.short || '').toLowerCase();
      const nameL = (c.name || '').toLowerCase();
      if ((shortL.length >= 3 && q.includes(shortL)) || tokens.some(t => t.length >= 4 && nameL.includes(t))) {
        snippets.push(`• ${c.name} (${c.city}): Indicative tuition ${c.fees} | Exams: ${c.exams}.`);
        if (c.slug) links.push({ href: `${BASE}colleges/${c.slug}/`, label: `${c.short} Profile →` });
        if (snippets.length >= 3) break;
      }
    }

    return { snippets, links: dedupeLinks(links).slice(0, 3) };
  }

  function dedupeLinks(arr) {
    const seen = new Set();
    return arr.filter(x => {
      if (!x.href || seen.has(x.href)) return false;
      seen.add(x.href);
      return true;
    });
  }

  function buildEmpathyLead(text, lang) {
    const l = text.toLowerCase();
    const stressed = /\b(tired|exhausted|stress|stressed|anxious|scared|fail|low score|confused|overwhelmed|pressure|demotivated|thak|tension|pareshan|darr|samajh nahi)\b/.test(l);
    if (lang === 'hi') {
      return stressed
        ? 'मैं समझ सकता हूँ कि इस वक्त दबाव और थकान बहुत ज़्यादा लग रही होगी। एक गहरी सांस लें — एक परीक्षा या एक कठिन दौर आपका पूरा भविष्य तय नहीं करता। हम इसे आराम से, एक-एक कदम करके समझ सकते हैं।'
        : 'बिल्कुल, मैं यहाँ आपकी बात ध्यान से सुनने और सही आधिकारिक जानकारी देने के लिए हूँ।';
    }
    if (lang === 'hinglish') {
      return stressed
        ? 'Samajh sakta hoon yaar, boards, exams aur cutoffs ka pressure bahut exhausting lagta hai. Thoda saans lo — ek exam ya low score aapka poora future decide nahi karta. Hum step-by-step saath mein clear karenge.'
        : 'Bilkul, main yahan bina kisi rush ke aapki situation samajhne aur verified options dikhane ke liye hoon.';
    }
    return stressed
      ? 'It is completely normal to feel exhausted or overwhelmed right now — exams, cutoffs, and family expectations carry real weight. One score does not close your future. Let us take this one calm step at a time.'
      : 'Glad you reached out — let us look at your situation calmly using verified admission facts, with zero sales pressure.';
  }

  function buildLocalReply(userText, kb) {
    updateContext(userText);
    const lang = inferredContext.lang;
    const lower = userText.toLowerCase();
    const lead = buildEmpathyLead(userText, lang);
    const { snippets, links } = searchKbEntities(kb, userText);
    const outLinks = [...links];
    const bodyParts = [];

    if (snippets.length) {
      bodyParts.push(snippets.join('\n'));
    }

    if (/\b(10th|class 10|polytechnic)\b/.test(lower)) {
      bodyParts.push(lang === 'hinglish'
        ? 'Class 10 ke baad aapke paas Science (PCM/PCB/PCMB), Commerce (Maths vs Non-Maths), Humanities, aur 3-Year Polytechnic Engineering Diploma (Lateral Entry to B.Tech 2nd year) ke clear raaste hain.'
        : 'After Class 10, compare Science (PCM/PCB/PCMB), Commerce (with or without Maths), Humanities, or a 3-year Polytechnic Engineering Diploma (which opens Year-2 B.Tech Lateral Entry later).');
      outLinks.push(
        { href: `${BASE}courses/polytechnic-after-10th/`, label: 'Polytechnic After 10th →' },
        { href: `${BASE}blog/after-10th-stream-selection-polytechnic-guide/`, label: 'Class 10 Stream Guide →' }
      );
    } else if (/\b(scam|fake|agent|guarantee|backdoor|donation|capitation)\b/.test(lower)) {
      bodyParts.push('Never transfer college tuition or seat deposits to personal accounts. Always pay strictly through official .nic.in / .ac.in / .edu.in university portals.');
      outLinks.push({ href: `${BASE}blog/avoid-admission-counselling-scams-india/`, label: '8 Anti-Scam Checks →' });
    } else if (/\b(loan|scholarship|fee|cost|budget|expensive|govt|private)\b/.test(lower)) {
      bodyParts.push('Before comparing annual tuition alone, check total multi-year cost (tuition + hostel + escalation) alongside National Scholarship Portal (scholarships.gov.in) & PM-Vidyalaxmi education loans.');
      outLinks.push(
        { href: `${BASE}blog/government-vs-private-college-total-cost-india/`, label: 'Govt vs Private Cost →' },
        { href: `${BASE}scholarships-education-loans/`, label: 'Scholarships & Loans →' }
      );
    } else if (/\b(abroad|cost calculator|inr|germany|canada|uk|usa|australia)\b/.test(lower)) {
      bodyParts.push('Use verified statutory proof benchmarks (Germany €11,904/yr, Canada CAD 22,895/yr, Australia AUD 29,710/yr) in our Study Abroad INR Cost Calculator before shortlisting.');
      outLinks.push({ href: `${BASE}study-abroad.html#sa-cost-calculator`, label: 'INR Cost Calculator →' });
    }

    let nextQuestion = '';
    if (!inferredContext.stage && !snippets.length) {
      nextQuestion = lang === 'hinglish'
        ? 'Bataoge abhi aap Class 10, Class 12, drop year, ya graduate stage par ho — aur kis stream (Engineering, Medical, Law, Commerce, Abroad) ko dekh rahe ho?'
        : lang === 'hi'
          ? 'क्या आप बता सकते हैं कि आप अभी किस कक्षा/स्तर पर हैं (10वीं, 12वीं या ग्रेजुएशन) और किस विषय में रुचि रखते हैं?'
          : 'Could you share where you are right now (Class 10, Class 12, drop year, or graduation) and which track or budget feels most realistic?';
    } else if (userTurnCount >= 2 || /\b(call|talk|counsellor|callback|human|speak)\b/.test(lower)) {
      nextQuestion = lang === 'hinglish'
        ? 'Agar chaho toh neeche "Talk to a Human Counsellor" button se bina kisi pressure ke 1-on-1 callback request kar sakte ho.'
        : 'If you would like someone on our Noida desk to go through your shortlist gently, you can tap "Talk to a Human Counsellor" below whenever ready.';
    }

    const reply = [lead, ...bodyParts, nextQuestion].filter(Boolean).join('\n\n');
    if (!outLinks.length) {
      outLinks.push(
        { href: `${BASE}courses.html#streamMatcherForm`, label: 'Stream Eligibility Matcher →' },
        { href: `${BASE}compare-colleges/`, label: 'Compare 53 Colleges →' }
      );
    }
    return {
      reply,
      crisis: false,
      suggestedLinks: dedupeLinks(outLinks).slice(0, 3),
      offerCallback: userTurnCount >= 2 || /\b(call|talk|counsellor|callback|human|speak)\b/.test(lower)
    };
  }

  function renderCrisisCard() {
    return `
      <strong>You do not have to carry this alone — please reach out right now.</strong>
      If you are feeling overwhelmed, hopeless, or thinking about hurting yourself, please talk to a trained crisis supporter or someone close to you immediately:
      <br><br>• <strong>Tele-MANAS (Govt. of India 24×7 Free Helpline):</strong> <a href="tel:14416" style="text-decoration:underline;font-weight:800">14416</a> or <a href="tel:18008914416" style="text-decoration:underline;font-weight:800">1-800-891-4416</a>
      <br>• <strong>KIRAN Mental Health Helpline:</strong> <a href="tel:18005990019" style="text-decoration:underline;font-weight:800">1800-599-0019</a>
      <br>• <strong>Emergency Services (India):</strong> <a href="tel:112" style="text-decoration:underline;font-weight:800">112</a>
      <br><br>Please tell a parent, trusted friend, sibling, or teacher how you are feeling right now.
    `;
  }

  function mountWidget() {
    const root = document.createElement('div');
    root.innerHTML = `
      <div class="a360-companion" id="a360CompanionRoot" aria-label="Admission-360 Student Companion">
        <div class="a360-speech" id="a360SpeechBubble">
          <button type="button" class="a360-speech-trigger" id="a360SpeechOpen">I know you're tired, let's chat.</button>
          <button type="button" class="a360-speech-dismiss" id="a360SpeechClose" aria-label="Minimize companion greeting">&times;</button>
        </div>
        <div class="a360-mascot-row">
          <button type="button" class="a360-restore-pill" id="a360RestorePill" hidden>Need a breather? Chat</button>
          <button type="button" class="a360-mascot-btn" id="a360MascotBtn" aria-label="Open Admission-360 Student Companion chat" aria-expanded="false">
            <video class="a360-mascot-video" src="${BASE}assets/img/Cat%203d.webm" autoplay loop muted playsinline disablepictureinpicture width="88" height="88" aria-hidden="true"></video>
          </button>
        </div>
      </div>

      <section class="a360-chat-drawer" id="a360ChatDrawer" role="dialog" aria-modal="false" aria-label="Admission-360 Student Companion Chat" hidden>
        <div class="a360-chat-head">
          <div class="a360-chat-title">
            <video class="a360-head-video" src="${BASE}assets/img/Cat%203d.webm" autoplay loop muted playsinline disablepictureinpicture width="42" height="42" aria-hidden="true"></video>
            <div>
              <strong>Admission-360 Companion</strong>
              <small>English · हिन्दी · Hinglish · Calm Guidance</small>
            </div>
          </div>
          <div class="a360-chat-head-actions">
            <button type="button" class="a360-head-btn" id="a360ToggleCallbackBtn">Human Callback</button>
            <button type="button" class="a360-head-btn" id="a360CloseDrawerBtn" aria-label="Close Student Companion">&times;</button>
          </div>
        </div>
        <div class="a360-chat-notice" id="a360ChatNotice"></div>
        <div class="a360-chat-msgs" id="a360ChatMsgs" aria-live="polite"></div>
        <div class="a360-quick-chips" id="a360QuickChips">
          <button type="button" class="a360-chip" data-a360-prompt="I feel stressed about my exam score and confused about next steps">Feeling stressed / stuck</button>
          <button type="button" class="a360-chip" data-a360-prompt="What options do I have after Class 10 or Class 12?">After 10th / 12th paths</button>
          <button type="button" class="a360-chip" data-a360-prompt="Mujhe low budget ya scholarship options samajhne hain">Low budget / Hinglish</button>
          <button type="button" class="a360-chip" data-a360-prompt="I want to compare Study Abroad total cost in INR">Study Abroad INR cost</button>
        </div>
        <form class="a360-chat-form" id="a360ChatForm">
          <input type="text" id="a360ChatInput" placeholder="Type in English, Hindi, or Hinglish..." autocomplete="off" maxlength="500">
          <button type="submit">Send</button>
        </form>
        <form class="a360-callback-card" id="a360CallbackForm" hidden>
          <h4>Request a Gentle 1-on-1 Counsellor Callback</h4>
          <p>Zero pressure. Shared only with our Noida HQ counselling desk (<a href="${BASE}legal.html#privacy" style="color:var(--sapphire-deep);text-decoration:underline">Privacy Policy</a>).</p>
          <div class="a360-cb-grid">
            <div class="a360-cb-field"><label for="a360CbName">Your Name</label><input type="text" id="a360CbName" required placeholder="Student or Parent name"></div>
            <div class="a360-cb-field"><label for="a360CbPhone">Contact Number</label><input type="tel" id="a360CbPhone" required placeholder="+91 / 10–15 digits"></div>
          </div>
          <div class="a360-cb-grid">
            <div class="a360-cb-field"><label for="a360CbSlot">Preferred Callback Time</label><select id="a360CbSlot"><option>Morning (10 AM – 1 PM)</option><option>Afternoon (2 PM – 5 PM)</option><option selected>Evening (5 PM – 8 PM)</option><option>Anytime Today</option></select></div>
            <div class="a360-cb-field"><label for="a360CbConcern">Primary Concern</label><input type="text" id="a360CbConcern" placeholder="e.g. Low score backup / Budget"></div>
          </div>
          <label class="a360-cb-consent"><input type="checkbox" id="a360CbConsent" required> <span>I consent to Admission-360 contacting me regarding this guidance request.</span></label>
          <div class="a360-cb-actions">
            <button type="submit" class="btn btn-primary btn-sm" style="flex:1">Send Callback Request</button>
            <button type="button" class="btn btn-secondary btn-sm" id="a360CbHide">Hide</button>
          </div>
          <div class="a360-cb-status" id="a360CbStatus"></div>
        </form>
      </section>
    `;
    document.body.appendChild(root);

    const companionRoot = document.getElementById('a360CompanionRoot');
    const bubble = document.getElementById('a360SpeechBubble');
    const restorePill = document.getElementById('a360RestorePill');
    const mascotBtn = document.getElementById('a360MascotBtn');
    const drawer = document.getElementById('a360ChatDrawer');
    const noticeEl = document.getElementById('a360ChatNotice');
    const msgsEl = document.getElementById('a360ChatMsgs');
    const chatForm = document.getElementById('a360ChatForm');
    const chatInput = document.getElementById('a360ChatInput');
    const cbForm = document.getElementById('a360CallbackForm');
    const cbConcern = document.getElementById('a360CbConcern');
    const cbStatus = document.getElementById('a360CbStatus');

    const hasLiveAi = Boolean(CFG.companionEndpoint && String(CFG.companionEndpoint).trim());
    noticeEl.innerHTML = hasLiveAi
      ? `<strong>Live AI Companion Active</strong> · Grounded in verified data. <a href="${BASE}legal.html#privacy" style="text-decoration:underline">Privacy &amp; Safety</a>`
      : `<strong>Guided Companion Mode</strong> · Grounded in Admission-360 verified pages (live AI endpoint not connected yet). <a href="${BASE}legal.html#privacy" style="text-decoration:underline">Privacy</a>`;

    try {
      if (sessionStorage.getItem(MINIMIZE_KEY) === '1') {
        bubble.hidden = true;
        restorePill.hidden = false;
      }
    } catch { }

    function appendMessage(role, htmlOrText, links = [], isCrisis = false) {
      const div = document.createElement('div');
      div.className = `a360-msg ${isCrisis ? 'crisis' : role}`;
      if (isCrisis) {
        div.innerHTML = htmlOrText;
      } else {
        div.textContent = htmlOrText;
        if (links && links.length) {
          const wrap = document.createElement('div');
          wrap.className = 'a360-msg-links';
          links.forEach(l => {
            const a = document.createElement('a');
            a.className = 'a360-msg-link';
            a.href = l.href;
            a.textContent = l.label;
            if (l.external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
            wrap.appendChild(a);
          });
          div.appendChild(wrap);
        }
      }
      msgsEl.appendChild(div);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function welcomeMessage() {
      if (msgsEl.childElementCount > 0) return;
      const contextLine = PAGE_KEY !== 'home'
        ? `You're currently viewing "${PAGE_LABEL}". Feel free to ask anything about this page, or just tell me how you're feeling.`
        : `Feeling tired of entrance pressure, cutoffs, or too many confusing tabs? Take a breath — share what's on your mind in English, Hindi, or Hinglish.`;
      appendMessage('bot', `Hi, I'm here to listen first.\n\n${contextLine}`);
    }

    async function openDrawer() {
      drawer.hidden = false;
      companionRoot.hidden = true;
      mascotBtn.setAttribute('aria-expanded', 'true');
      welcomeMessage();
      await ensureKb();
      setTimeout(() => chatInput?.focus(), 60);
    }

    function closeDrawer() {
      drawer.hidden = true;
      companionRoot.hidden = false;
      mascotBtn.setAttribute('aria-expanded', 'false');
    }

    function openCallbackPanel() {
      cbForm.hidden = false;
      if (cbConcern && !cbConcern.value.trim()) {
        cbConcern.value = inferredContext.concern || `${PAGE_LABEL}`;
      }
    }

    document.getElementById('a360SpeechClose')?.addEventListener('click', () => {
      bubble.hidden = true;
      restorePill.hidden = false;
      try { sessionStorage.setItem(MINIMIZE_KEY, '1'); } catch { }
    });
    document.getElementById('a360SpeechOpen')?.addEventListener('click', openDrawer);
    restorePill?.addEventListener('click', openDrawer);
    mascotBtn?.addEventListener('click', openDrawer);
    document.getElementById('a360CloseDrawerBtn')?.addEventListener('click', closeDrawer);
    document.getElementById('a360ToggleCallbackBtn')?.addEventListener('click', () => {
      if (cbForm.hidden) openCallbackPanel();
      else cbForm.hidden = true;
    });
    document.getElementById('a360CbHide')?.addEventListener('click', () => { cbForm.hidden = true; });

    document.getElementById('a360QuickChips')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-a360-prompt]');
      if (!btn) return;
      chatInput.value = btn.dataset.a360Prompt;
      chatForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });

    chatForm?.addEventListener('submit', async e => {
      e.preventDefault();
      const text = (chatInput.value || '').trim();
      if (!text) return;
      chatInput.value = '';
      userTurnCount++;
      appendMessage('user', text);
      history.push({ role: 'user', text });

      if (detectCrisis(text)) {
        appendMessage('bot', renderCrisisCard(), [], true);
        return;
      }

      const kb = await ensureKb();
      if (hasLiveAi) {
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 12000);
          const res = await fetch(CFG.companionEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: text,
              history: history.slice(-8),
              pageContext: { page: PAGE_KEY, label: PAGE_LABEL, url: window.location.href }
            }),
            signal: ctrl.signal
          });
          clearTimeout(timer);
          if (res.ok) {
            const payload = await res.json();
            if (payload && payload.crisis) {
              appendMessage('bot', renderCrisisCard(), [], true);
              return;
            }
            if (payload && payload.reply) {
              const safeLinks = Array.isArray(payload.suggestedLinks) ? payload.suggestedLinks : [];
              appendMessage('bot', payload.reply, safeLinks);
              history.push({ role: 'model', text: payload.reply });
              return;
            }
          }
        } catch { /* fallback to verified local responder below */ }
      }

      const local = buildLocalReply(text, kb);
      appendMessage('bot', local.reply, local.suggestedLinks);
      history.push({ role: 'model', text: local.reply });
    });

    cbForm?.addEventListener('submit', async e => {
      e.preventDefault();
      const name = document.getElementById('a360CbName');
      const phone = document.getElementById('a360CbPhone');
      const slot = document.getElementById('a360CbSlot');
      const consent = document.getElementById('a360CbConsent');
      const digits = normalizePhoneDigits(phone?.value);
      if (!name?.value.trim()) { name?.focus(); return; }
      if (digits.length < 10 || digits.length > 15) {
        if (cbStatus) cbStatus.innerHTML = `<span style="color:#B91C1C;font-weight:700">Please enter 10–15 digits (country code allowed).</span>`;
        phone?.focus();
        return;
      }
      if (!consent?.checked) { consent?.focus(); return; }

      await window.A360_SUBMIT_LEAD?.({
        form: cbForm,
        kind: 'Student Companion Callback',
        payload: {
          name: name.value.trim(),
          phone: digits,
          goal: (cbConcern?.value || PAGE_LABEL).trim(),
          sourceTopic: inferredContext.stream || PAGE_LABEL,
          sourceCategory: PAGE_CAT,
          message: `Callback Slot: ${slot?.value || 'Flexible'} | Stage: ${inferredContext.stage || 'Not specified'} | Concern: ${(cbConcern?.value || '').trim()} | Page: ${window.location.href}`
        },
        statusEl: cbStatus,
        submitBtn: cbForm.querySelector('button[type="submit"]')
      });
    });
  }

  window.A360_COMPANION_CHECK = { detectCrisis, detectLanguage, normalizePhoneDigits };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }
})();
