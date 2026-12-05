/* ============================================================
   ADMISSION-360 — Ollie AI STUDENT COMPANION (BOTTOM-RIGHT MASCOT)
   Features:
   - Real Voice Output (Web Speech API + optional Gemini 3.8 TTS via server proxy)
   - Real Voice Input (Web Speech STT for English/Hinglish en-IN & Hindi hi-IN)
   - 6 Synchronized States (idle | greeting | listening | thinking | speaking | happy)
   - Emotional Intelligence & Multi-Turn Conversational Reasoning
   - Full Website Route & Entity Awareness + Active/Opt-in Student Memory
   - Immediate Crisis Guardrail (Tele-MANAS 14416 / KIRAN 1800-599-0019 / 112)
   - ZERO client-side API keys.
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
  const PREFS_KEY = 'a360_Ollie_prefs_v1';

  let kbCache = null;
  let history = [];
  let userTurnCount = 0;
  let lastQuestionAxis = '';
  let currentState = 'idle';
  let speakSessionId = 0;
  let activeAudio = null;
  let activeObjectUrl = null;
  let speakWatchdog = null;
  let happyTimer = null;
  let recognition = null;
  let isListening = false;
  let persistConsent = false;

  const profile = {
    stage: '',
    stream: '',
    interests: [],
    careerGoals: [],
    preferredLang: 'en',
    coursesConsidered: [],
    collegesCompared: [],
    budgetNote: '',
    concern: '',
    muted: false,
    speechLang: 'en-IN'
  };

  function defaultMemoryLoad() {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null');
      if (saved && saved.consent) {
        persistConsent = true;
        if (saved.stage) profile.stage = saved.stage;
        if (saved.stream) profile.stream = saved.stream;
        if (Array.isArray(saved.interests)) profile.interests = saved.interests.slice(0, 6);
        if (Array.isArray(saved.careerGoals)) profile.careerGoals = saved.careerGoals.slice(0, 5);
        if (saved.preferredLang) profile.preferredLang = saved.preferredLang;
        if (Array.isArray(saved.coursesConsidered)) profile.coursesConsidered = saved.coursesConsidered.slice(0, 5);
        if (Array.isArray(saved.collegesCompared)) profile.collegesCompared = saved.collegesCompared.slice(0, 5);
        if (saved.budgetNote) profile.budgetNote = saved.budgetNote;
        if (typeof saved.muted === 'boolean') profile.muted = saved.muted;
        if (saved.speechLang) profile.speechLang = saved.speechLang;
      }
    } catch { }
  }
  defaultMemoryLoad();

  function saveMemoryIfConsented() {
    if (!persistConsent) return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        consent: true,
        stage: profile.stage,
        stream: profile.stream,
        interests: profile.interests,
        careerGoals: profile.careerGoals,
        preferredLang: profile.preferredLang,
        coursesConsidered: profile.coursesConsidered,
        collegesCompared: profile.collegesCompared,
        budgetNote: profile.budgetNote,
        muted: profile.muted,
        speechLang: profile.speechLang
      }));
    } catch { }
  }

  function clearAllMemory() {
    persistConsent = false;
    try { localStorage.removeItem(PREFS_KEY); } catch { }
    profile.stage = '';
    profile.stream = '';
    profile.interests = [];
    profile.careerGoals = [];
    profile.preferredLang = 'en';
    profile.coursesConsidered = [];
    profile.collegesCompared = [];
    profile.budgetNote = '';
    profile.concern = '';
    history = [];
    userTurnCount = 0;
    lastQuestionAxis = '';
  }

  function detectCrisis(text) {
    const t = String(text || '').toLowerCase();
    return [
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
    ].some(re => re.test(t));
  }

  function detectLanguage(text) {
    const raw = String(text || '');
    if (/[\u0900-\u097F]/.test(raw)) return 'hi';
    const lower = raw.toLowerCase();
    const hinglishRe = /\b(kya|kaise|kaisa|samajh|tension|pareshan|thak|bhai|yaar|darr|nahi|nhi|chahiye|madad|batao|karu|karo|kam|zyada|mushkil|behtar|mera|meri|mere|hoga|milega|mujhe|main|apna|soch|padhai)\b/;
    return hinglishRe.test(lower) ? 'hinglish' : 'en';
  }

  function detectEmotion(text) {
    const t = String(text || '').toLowerCase();
    if (/\b(suicide|kill myself|end my life|self harm|marna|khudkushi)\b/.test(t) || /आत्महत्या|मरना/.test(t)) return 'stressed';
    if (/\b(parents|father|mother|mom|dad|family pressure|ghar wale|mummy|papa|force|forcing)\b/.test(t) || /माता-पिता|मम्मी|पापा|परिवार/.test(t)) return 'parental_pressure';
    if (/\b(loan|afford|expensive|fees|budget|money|scholarship|paisa|paise|garib|financial|cost)\b/.test(t) || /फीस|बजट|पैसे|लोन|छात्रवृत्ति/.test(t)) return 'financial_worry';
    if (/\b(worthless|not smart|dumb|fail|failing|low score|kam marks|hopeless|scared|dar lag|confident nahi)\b/.test(t) || /कम अंक|फेल|डर/.test(t)) return 'low_confidence';
    if (/\b(tired|exhausted|stress|stressed|anxious|overwhelmed|burnout|thak|tension|pareshan|pressure|drained)\b/.test(t) || /तनाव|परेशान|दबाव|थक|चिंता/.test(t)) return 'stressed';
    if (/\b(confused|clueless|don'?t know|do not know|unsure|stuck|indecisive|samajh nahi|samajh nhi|kya karu|decide)\b/.test(t) || /उलझन|समझ नहीं|कन्फ्यूज/.test(t)) return 'confused';
    if (/\b(excited|happy|got|cracked|cleared|love|awesome|great news|thank you|thanks|shukriya|badiya|khush)\b/.test(t) || /खुश|धन्यवाद|बढ़िया/.test(t)) return 'excited';
    if (/\b(how|what|when|why|which|tell me|compare|explain|difference|batao)\b/.test(t) || /कैसे|क्या|कब|कौन|बताएं/.test(t)) return 'curious';
    return 'neutral';
  }

  function normalizePhoneDigits(v) {
    return String(v || '').replace(/[^\d]/g, '');
  }

  function prepareSpeechText(raw) {
    let s = String(raw || '');
    s = s.replace(/https?:\/\/\S+/g, 'the official portal');
    s = s.replace(/[•→↗]/g, ' ');
    s = s.replace(/₹\s?/g, 'rupees ');
    s = s.replace(/€\s?/g, 'euros ');
    s = s.replace(/£\s?/g, 'pounds ');
    s = s.replace(/\bCAD\b/g, 'Canadian dollars');
    s = s.replace(/\bAUD\b/g, 'Australian dollars');
    s = s.replace(/\bB\.Tech\b/gi, 'B Tech');
    s = s.replace(/\bM\.Tech\b/gi, 'M Tech');
    s = s.replace(/\bB\.Com\b/gi, 'B Com');
    s = s.replace(/\bB\.Des\b/gi, 'B Des');
    s = s.replace(/\bUGC-DEB\b/gi, 'U G C D E B');
    s = s.replace(/\bNIRF\b/g, 'N I R F');
    s = s.replace(/\b10\+2\b/g, 'Class 12');
    s = s.replace(/\bAIQ\b/g, 'All India Quota');
    s = s.replace(/(\d+(?:\.\d+)?)L\b/g, '$1 lakh');
    s = s.replace(/\s+/g, ' ').trim();
    return s.slice(0, 650);
  }

  function splitSpeechChunks(text) {
    const sentences = text.match(/[^.!?।\n]+[.!?।]?/g) || [text];
    const chunks = [];
    let buf = '';
    for (const part of sentences) {
      const p = part.trim();
      if (!p) continue;
      if ((buf + ' ' + p).trim().length > 185) {
        if (buf) chunks.push(buf.trim());
        buf = p;
      } else {
        buf = (buf ? buf + ' ' : '') + p;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
    return chunks;
  }

  function addUnique(arr, val, limit = 5) {
    const clean = String(val || '').trim();
    if (!clean || arr.includes(clean)) return;
    arr.unshift(clean);
    if (arr.length > limit) arr.length = limit;
  }

  function updateStudentMemory(text, kb) {
    const lower = String(text || '').toLowerCase();
    profile.preferredLang = detectLanguage(text);
    if (profile.preferredLang === 'hi') profile.speechLang = 'hi-IN';

    if (/\b(10th|class 10|tenth|polytechnic|diploma)\b/.test(lower)) profile.stage = 'Class 10 / Stream Planning';
    else if (/\b(11th|class 11|eleventh)\b/.test(lower)) profile.stage = 'Class 11';
    else if (/\b(12th|class 12|twelfth|board|boards)\b/.test(lower)) profile.stage = 'Class 12';
    else if (/\b(dropper|drop year|gap year|repeater)\b/.test(lower)) profile.stage = 'Drop / Prep Year';
    else if (/\b(graduate|graduation|mba|cat|xat|cmat|gate|pg|master|ms|working)\b/.test(lower)) profile.stage = 'Graduate / PG';
    else if (/\b(parent|beta|beti|son|daughter|father|mother)\b/.test(lower)) profile.stage = 'Parent / Guardian';

    if (/\b(pcmb)\b/.test(lower)) profile.stream = 'Science (PCMB)';
    else if (/\b(pcm)\b/.test(lower)) profile.stream = 'Science (PCM)';
    else if (/\b(pcb|biology|bio)\b/.test(lower)) profile.stream = 'Science (PCB)';
    else if (/\b(commerce|accounts|b\.?com|ca\b|finance)\b/.test(lower)) profile.stream = 'Commerce';
    else if (/\b(arts|humanities|ba\b|psychology|history|political)\b/.test(lower)) profile.stream = 'Humanities / Arts';

    const interestMap = [
      [/\b(coding|programming|software|computer|ai|ml|data science|tech|app|web)\b/, 'Coding & Tech'],
      [/\b(doctor|mbbs|medical|healthcare|biology|clinical|neet)\b/, 'Medicine & Healthcare'],
      [/\b(business|startup|finance|marketing|management|mba|bba|ca)\b/, 'Business & Finance'],
      [/\b(law|legal|court|clat|policy|advocate|nlu)\b/, 'Law & Policy'],
      [/\b(design|fashion|ui|ux|creative|art|nift|nid|uceed)\b/, 'Design & Creative'],
      [/\b(research|science|physics|chemistry|maths|academic)\b/, 'Research & Sciences'],
      [/\b(abroad|foreign|overseas|germany|usa|uk|canada|australia|ms)\b/, 'Study Abroad'],
      [/\b(govt|government|upsc|psu|ssc|civil services)\b/, 'Govt / PSU Careers']
    ];
    for (const [re, label] of interestMap) {
      if (re.test(lower)) addUnique(profile.interests, label, 5);
    }

    const courseTokens = ['B.Tech', 'MBBS', 'MBA', 'BBA', 'BCA', 'B.Com', 'BA LLB', 'Polytechnic', 'Online MBA', 'B.Des'];
    for (const c of courseTokens) {
      if (lower.includes(c.toLowerCase())) addUnique(profile.coursesConsidered, c, 5);
    }

    const colleges = (kb && kb.colleges) || DATA.colleges || [];
    for (const col of colleges) {
      const sh = colShortName(col).toLowerCase();
      if (sh.length >= 3 && lower.includes(sh)) addUnique(profile.collegesCompared, colShortName(col), 5);
    }

    if (/\b(low fee|budget|affordable|scholarship|loan|free|cheap|less money|kam budget|govt college)\b/.test(lower)) {
      profile.budgetNote = 'Cost-sensitive / Scholarship & Loan Priority';
    }
    profile.concern = String(text || '').trim().slice(0, 140);
    saveMemoryIfConsented();
  }

  function buildSyncKb() {
    return {
      colleges: DATA.colleges || [],
      courses: DATA.programmes || [],
      exams: DATA.exams || [],
      studyAbroad: DATA.studyAbroad || [],
      nirf2025Top5: DATA.rankingsByStream || {},
      officialPortals: DATA.officialPortals || []
    };
  }

  let kbFetchStarted = false;
  function getKbInstant() {
    if (!kbCache) kbCache = buildSyncKb();
    return kbCache;
  }

  function prefetchFullKb() {
    if (kbFetchStarted) return;
    kbFetchStarted = true;
    fetch(`${BASE}assets/data/companion-kb.json`, { cache: 'default' })
      .then(res => (res.ok ? res.json() : null))
      .then(data => { if (data && Array.isArray(data.colleges)) kbCache = data; })
      .catch(() => { });
  }

  async function ensureKb() {
    return getKbInstant();
  }

  function colShortName(col) {
    if (!col) return 'this college';
    if (col.short) return col.short;
    const baseName = String(col.name || '').split('(')[0].trim();
    return baseName.split(/\s+/).slice(0, 2).join(' ') || 'this college';
  }

  function resolvePageContext(kb) {
    const path = (window.location.pathname || '').toLowerCase();
    const h1 = (document.querySelector('h1')?.textContent || '').trim();
    const ctx = {
      page: PAGE_KEY,
      entityType: PAGE_CAT,
      label: PAGE_LABEL || h1 || 'Admission-360',
      url: window.location.href,
      entity: null,
      chips: []
    };

    const colleges = (kb && kb.colleges) || DATA.colleges || [];
    const countries = (kb && kb.studyAbroad) || DATA.studyAbroad || [];
    const courses = (kb && kb.courses) || DATA.programmes || [];

    if (PAGE_KEY === 'college-detail' || path.includes('/colleges/')) {
      const col = colleges.find(c => c.slug && (path.includes(`/colleges/${c.slug}/`) || PAGE_LABEL.toLowerCase().includes(c.name.toLowerCase())));
      if (col) {
        const shortLabel = colShortName(col);
        ctx.entity = { kind: 'college', item: col };
        addUnique(profile.collegesCompared, shortLabel, 5);
        ctx.chips = [
          { label: `${shortLabel} fees & total cost?`, prompt: `How much does ${col.name} cost per year including what I should check before paying?` },
          { label: `Which exams does ${shortLabel} accept?`, prompt: `Which entrance exams and eligibility criteria does ${col.name} accept?` },
          { label: `Is ${shortLabel} right for me?`, prompt: `I am considering ${col.name} — help me evaluate if it fits my situation` },
          { label: `Compare with similar colleges`, prompt: `What should I compare ${col.name} against before deciding?` }
        ];
        return ctx;
      }
    }

    if (PAGE_KEY === 'country-detail' || path.includes('/study-abroad/')) {
      const co = countries.find(d => d.slug && path.includes(`/study-abroad/${d.slug}/`));
      if (co) {
        ctx.entity = { kind: 'country', item: co };
        ctx.chips = [
          { label: `${co.name} total budget in INR`, prompt: `How much living proof and annual tuition do I need for Study in ${co.name}?` },
          { label: `Work stay-back in ${co.name}`, prompt: `What are post-study work rules in ${co.name}?` },
          { label: `Am I ready for ${co.name}?`, prompt: `I am thinking about studying in ${co.name} but unsure where to start` },
          { label: `Education loans & forex`, prompt: `How can I fund my degree in ${co.name} with loans or scholarships?` }
        ];
        return ctx;
      }
    }

    if (PAGE_KEY === 'course-detail' || path.includes('/courses/')) {
      const crs = courses.find(p => p.slug && path.includes(p.slug)) || { title: h1 || PAGE_LABEL };
      ctx.entity = { kind: 'course', item: crs };
      ctx.chips = [
        { label: `Is this course right for me?`, prompt: `I am looking at ${h1 || PAGE_LABEL}, how do I know if it suits me?` },
        { label: `Eligibility & Maths rules`, prompt: `What exact eligibility and subject combinations are needed here?` },
        { label: `What if I don't have Maths?`, prompt: `What options stay open if I did not take Maths in Class 12?` },
        { label: `Career & backup plans`, prompt: `Tell me realistic skills and backup pathways if I pick this degree` }
      ];
      return ctx;
    }

    if (PAGE_KEY === 'exams' || PAGE_KEY === 'neet') {
      ctx.chips = [
        { label: `Check NTA 2027 dates`, prompt: `Which 2027 national exam dates are officially published right now?` },
        { label: `Anxious about exam score`, prompt: `I am worried about my exam preparation and afraid of scoring low` },
        { label: `MCC vs State counselling`, prompt: `Explain how centralized counselling works vs state counselling` },
        { label: `Low-score backup options`, prompt: `What sensible backup paths exist if my entrance rank isn't top tier?` }
      ];
      return ctx;
    }

    if (PAGE_KEY === 'colleges' || path.includes('/compare-colleges/')) {
      const params = new URLSearchParams(window.location.search);
      const ids = (params.get('ids') || '').split(',').map(s => s.trim()).filter(Boolean);
      ids.forEach(id => {
        const match = colleges.find(c => c.id === id);
        if (match) addUnique(profile.collegesCompared, colShortName(match), 5);
      });
    }

    ctx.chips = [
      { label: `Confused about future`, prompt: `I am very confused about my future` },
      { label: `Class 12 undecided`, prompt: `I am in class 12 and I don't know which career to choose` },
      { label: `Hinglish / Budget check`, prompt: `Mujhe low budget colleges aur scholarship options samajhne hain` },
      { label: `Parents vs my interest`, prompt: `My parents want a different course than what I am interested in` }
    ];
    return ctx;
  }

  function dedupeLinks(arr) {
    const seen = new Set();
    return arr.filter(x => {
      if (!x || !x.href || seen.has(x.href)) return false;
      seen.add(x.href);
      return true;
    });
  }

  function searchKbEntities(kb, text) {
    const q = text.toLowerCase();
    const tokens = q.split(/[^a-z0-9.+#]+/).filter(w => w.length >= 3);
    const links = [];
    const snippets = [];

    const exams = (kb && kb.exams) || DATA.exams || [];
    for (const ex of exams) {
      const nameL = (ex.name || '').toLowerCase();
      const idL = (ex.id || '').toLowerCase();
      if ((nameL && q.includes(nameL.split(' ')[0])) || (idL && tokens.includes(idL))) {
        snippets.push(`• ${ex.name} (${ex.full}): ${ex.date}. Eligibility: ${ex.eligibility}.`);
        const cPath = ex.counsellingPath || ex.path;
        if (cPath) links.push({ href: `${BASE}${cPath}`, label: `${ex.name} Counselling →` });
        if (ex.officialUrl) links.push({ href: ex.officialUrl, label: `${ex.name} Official ↗`, external: true });
        if (snippets.length >= 2) break;
      }
    }

    const countries = (kb && kb.studyAbroad) || DATA.studyAbroad || [];
    for (const co of countries) {
      const n = (co.name || '').toLowerCase();
      const sl = (co.slug || '').toLowerCase();
      if ((n && q.includes(n)) || (sl && tokens.includes(sl))) {
        snippets.push(`• Study in ${co.name}: Tuition ${co.tuition || co.tagline}. Living proof: ${co.living || 'check official portal'}${co.intakes ? `. Intakes: ${co.intakes}` : ''}.`);
        links.push({ href: `${BASE}study-abroad/${co.slug}/`, label: `${co.name} Guide →` });
        break;
      }
    }

    const colleges = (kb && kb.colleges) || DATA.colleges || [];
    for (const c of colleges) {
      const shortL = colShortName(c).toLowerCase();
      const nameL = (c.name || '').toLowerCase();
      if ((shortL.length >= 3 && q.includes(shortL)) || tokens.some(t => t.length >= 4 && nameL.includes(t))) {
        snippets.push(`• ${c.name} (${c.city}): Indicative tuition ${c.fees} | Type: ${c.type} | Exams: ${c.exams}.`);
        if (c.slug) links.push({ href: `${BASE}colleges/${c.slug}/`, label: `${colShortName(c)} Profile →` });
        if (snippets.length >= 3) break;
      }
    }

    return { snippets, links: dedupeLinks(links).slice(0, 3) };
  }

  function buildEmpathyOpener(emotion, lang) {
    if (lang === 'hi') {
      const map = {
        stressed: 'मैं समझ सकता हूँ कि इस वक्त दबाव और थकान बहुत लग रही होगी। थोड़ा रुकें और गहरी सांस लें — एक परीक्षा या एक कठिन दौर आपका पूरा भविष्य तय नहीं करता।',
        low_confidence: 'कम अंक या कन्फ्यूजन का मतलब यह बिल्कुल नहीं है कि आप काबिल नहीं हैं। हर छात्र की ताकत अलग होती है — हम शांत मन से आपका सही रास्ता ढूँढ सकते हैं।',
        confused: 'बिल्कुल ठीक है, अभी सब कुछ तय होना ज़रूरी नहीं है। कन्फ्यूजन होना स्वाभाविक है।',
        parental_pressure: 'जब परिवार की उम्मीदें और आपकी अपनी पसंद अलग हों, तो मन भारी होना स्वाभाविक है। दोनों तरफ की बात समझकर संतुलित रास्ता निकाला जा सकता है।',
        financial_worry: 'फीस और बजट की चिंता करना बहुत समझदारी की बात है — बिना भारी कर्ज के भी अच्छे सरकारी कॉलेज, छात्रवृत्तियाँ और कौशल-आधारित रास्ते मौजूद हैं।',
        excited: 'यह सुनकर बहुत अच्छा लगा! इस ऊर्जा के साथ अब हम अगले ठोस कदम सही से देख सकते हैं।',
        curious: 'अच्छा सवाल पूछा आपने — चलिए इसे साफ़ और आसान भाषा में देखते हैं।',
        neutral: 'मैं यहाँ ध्यान से सुनने के लिए हूँ — बिना किसी जल्दबाज़ी के बात करते हैं।'
      };
      return map[emotion] || map.neutral;
    }
    if (lang === 'hinglish') {
      const map = {
        stressed: 'Samajh sakta hoon yaar, exams, cutoffs aur expectations ka pressure kaafi heavy lagta hai. Thoda saans lo — ek paper ya ek rank aapki poori zindagi define nahi karti.',
        low_confidence: 'Kam score ya doubt aane se aapki capability kam nahi ho jaati. Har student ka pace aur strength alag hota hai — aaraam se practical options dekhte hain.',
        confused: 'Bilkul okay hai yaar, sab kuch ek din mein clear hona zaroori nahi hai.',
        parental_pressure: 'Parents ki tension aksar care aur safety se aati hai, aur aapki khud ki interest bhi important hai. Hum dono ko balance karne ka practical tareeka nikal sakte hain.',
        financial_worry: 'Budget aur fees ke baare mein pehle sochna bahut smart hai — low-fee govt colleges, TFWS, NSP scholarships aur education loans ke clear options hain.',
        excited: 'Badhiya laga sun kar! Chalo ab isi positivity ke saath agla smart step check karte hain.',
        curious: 'Achha sawaal hai — bina jargon ke seedhe aur sahi facts dekhte hain.',
        neutral: 'Main yahin hoon — bilkul aaraam se baat karte hain.'
      };
      return map[emotion] || map.neutral;
    }
    const map = {
      stressed: 'Take a small breather first — exam pressure, cutoffs, and constant advice can wear anyone down. One score or one tough week never decides your whole future.',
      low_confidence: 'Having doubts or a lower score than hoped does not mean you lack ability. Everyone fits different strengths, and we can look at steady, realistic options calmly.',
      confused: 'That is completely okay. You do not have to figure out everything all at once.',
      parental_pressure: 'When family expectations pull one way and your own interests pull another, it feels genuinely heavy. Usually parents want stability — showing them a concrete, low-risk roadmap often bridges that gap.',
      financial_worry: 'Thinking carefully about fees and family budget is a real strength — never ignore cost. There are subsidized public routes, tuition-waiver seats, and scholarship paths worth checking first.',
      excited: 'Love hearing that! Let us pair that energy with clear, verified steps so you stay ahead smoothly.',
      curious: 'Good question — let us look at it clearly without any brochure fluff.',
      neutral: 'I am listening — let us take this one step at a time.'
    };
    return map[emotion] || map.neutral;
  }

  function buildOllieReply(userText, kb, pageCtx) {
    updateStudentMemory(userText, kb);
    const lang = profile.preferredLang;
    const emotion = detectEmotion(userText);
    const lower = userText.toLowerCase();
    const opener = buildEmpathyOpener(emotion, lang);
    const { snippets, links } = searchKbEntities(kb, userText);
    const outLinks = [...links];
    const body = [];
    let followUp = '';
    let shouldOfferCallback = false;

    // 1. High-touch conversational scenarios (avoid generic list dumps!)
    if (/\b(very )?confused\b/.test(lower) && /\bfuture|life|ahead|what to do|kya karu\b/.test(lower) && !snippets.length) {
      lastQuestionAxis = 'confusion_axis';
      const q = lang === 'hinglish'
        ? 'Mujhe sirf ek baat batao — abhi zyada confusion Class 11–12 stream choose karne mein hai, college course select karne mein, ya long-term career direction samajhne mein?'
        : lang === 'hi'
          ? 'बस एक छोटी सी बात बताएं — अभी सबसे ज़्यादा उलझन स्ट्रीम चुनने में है, कॉलेज कोर्स तय करने में, या आगे का करियर समझने में?'
          : 'Tell me one small thing so we don’t rush — right now, are you mostly unsure about picking a stream, selecting a college course, or figuring out what kind of career even fits you?';
      return {
        reply: `${opener} ${q}`,
        emotion,
        crisis: false,
        suggestedLinks: [],
        offerCallback: false
      };
    }

    if (/\b(12th|class 12)\b/.test(lower) && /\b(don'?t know|unsure|which career|what career|confused|samajh nahi|kya karu)\b/.test(lower) && !profile.interests.length && !snippets.length) {
      lastQuestionAxis = 'interests_or_stream';
      const q = lang === 'hinglish'
        ? 'Course list dekhne se pehle yeh batao: Class 12 mein aapka stream kya hai (PCM, PCB, Commerce ya Arts) — aur kaunsa ek subject ya activity hai jo aapko thoda bhi interesting lagti hai?'
        : lang === 'hi'
          ? 'सीधे कोर्स की लिस्ट देखने से पहले बताएं: 12वीं में आपका स्ट्रीम क्या है और कौन-सा विषय या काम आपको थोड़ा दिलचस्प लगता है?'
          : 'Instead of throwing a giant course list at you right now — what stream are you taking in Class 12, and is there even one subject or type of work (solving logic puzzles, helping people, numbers/business, writing, design) that drains you the least?';
      return {
        reply: `${opener}\n\n${q}`,
        emotion,
        crisis: false,
        suggestedLinks: [],
        offerCallback: false
      };
    }

    // 2. Active multi-turn answer to our previous narrowing question
    if (lastQuestionAxis === 'confusion_axis') {
      if (/\b(stream|subject)\b/.test(lower)) {
        lastQuestionAxis = '';
        body.push(lang === 'hinglish'
          ? 'Stream select karte waqt sirf ek trick kaam aati hai: Class 12 Maths rakhna B.Tech, BMS, Economics Hons, aur Architecture open rakhta hai; Biology NEET/Medical open rakhti hai; aur Law/BBA/Design har stream ke liye open rehte hain.'
          : 'When picking a stream, one practical lens helps most: keeping Mathematics keeps engineering, analytics, economics, and commerce honours open; Biology opens healthcare/NEET; and Law, BBA, and Design accept any stream.');
        outLinks.push({ href: `${BASE}courses.html#streamMatcherForm`, label: 'Try Stream Matcher →' });
      } else if (/\b(course|degree)\b/.test(lower)) {
        lastQuestionAxis = 'interests_or_stream';
        followUp = 'Got it — focusing on choosing a course is much more concrete. Which Class 12 stream did you study, and do you prefer practical building, healthcare, business/finance, law, or creative design?';
      } else if (/\b(career|job|work)\b/.test(lower)) {
        lastQuestionAxis = '';
        body.push('Exploring careers first is actually the best order. Instead of chasing trending degree names, start with what day-to-day problem you enjoy solving — software systems, patient care, business numbers, legal reasoning, or visual communication — then work backward to degrees and skills.');
        outLinks.push({ href: `${BASE}courses.html`, label: 'Explore 27 Verified Courses →' });
      }
    }

    // 3. Page context entity enrichment (when user asks implicitly on a college/country/course page)
    if (pageCtx.entity && !snippets.length && /\b(this|here|fees|fee|cost|exam|cutoff|eligibility|worth|visa|good|about|tell me|right for me)\b/.test(lower)) {
      if (pageCtx.entity.kind === 'college') {
        const c = pageCtx.entity.item;
        snippets.push(`• ${c.name} (${c.city}, ${c.state}): Indicative tuition ${c.fees} | Accepted exams: ${c.exams} | Type: ${c.type}.`);
        body.push('Always double-check total 3–4 year tuition plus hostel/exam charges rather than comparing Year-1 numbers alone, and confirm approvals on UGC / AICTE / NIRF portals.');
        outLinks.push({ href: `${BASE}compare-colleges/?ids=${encodeURIComponent(c.id)}`, label: `Compare ${colShortName(c)} →` });
      } else if (pageCtx.entity.kind === 'country') {
        const co = pageCtx.entity.item;
        snippets.push(`• Study in ${co.name}: Tuition ${co.tuition || 'varies by public/private university'}. Statutory living proof: ${co.living || 'check official portal'}${co.intakes ? `. Intakes: ${co.intakes}` : ''}.`);
        outLinks.push({ href: `${BASE}study-abroad.html#sa-cost-calculator`, label: 'Open INR Cost Calculator →' });
      } else if (pageCtx.entity.kind === 'course') {
        body.push(`You're reviewing "${pageCtx.label}". Before locking this course, verify Class 12 subject eligibility (especially Mathematics), entrance timeline, and 3–4 year total fees.`);
      }
    }

    if (snippets.length) {
      body.push(snippets.join('\n'));
    }

    // 4. Domain intelligence across all 19 student support topics
    if (/\b(10th|class 10|polytechnic|diploma)\b/.test(lower)) {
      body.push(lang === 'hinglish'
        ? 'Class 10 ke baad aapke paas 4 main raaste hain: Science (PCM/PCB/PCMB), Commerce (Maths vs Non-Maths), Humanities, ya 3-Year Polytechnic Diploma (jiske baad direct B.Tech 2nd year Lateral Entry milti hai).'
        : 'After Class 10, compare 4 clean pathways: Science (PCM/PCB/PCMB), Commerce (keep Maths if targeting Eco/BMS/B.Com Hons), Humanities (opens Law, Design, UPSC/BA tracks), or a 3-year Polytechnic Engineering Diploma leading into Year-2 B.Tech Lateral Entry.');
      outLinks.push(
        { href: `${BASE}courses/polytechnic-after-10th/`, label: 'Polytechnic After 10th →' },
        { href: `${BASE}blog/after-10th-stream-selection-polytechnic-guide/`, label: 'Class 10 Stream Guide →' }
      );
    }

    if (/\b(maths?|mathematics)\b/.test(lower) && /\b(no|without|don'?t have|nhi|nahi|skipped)\b/.test(lower)) {
      body.push('Without Class 12 Mathematics, B.Tech, B.Arch, and NIMCET MCA stay closed — but strong tracks remain fully open: 5-year Law (CLAT/AILET), BBA, Design (NID/NIFT/UCEED — note IIT UCEED accepts non-PCM at some IITs while IIT Bombay/Delhi B.Des check specific rules), Journalism, Hotel Management, MBBS/B.Pharm (with Biology), and many BCA colleges.');
      outLinks.push({ href: `${BASE}courses.html#streamMatcherForm`, label: 'Check Non-Maths Eligibility →' });
    }

    if (/\b(coding|software|tech|ai|data|computer)\b/.test(lower) && !snippets.length) {
      body.push('If technology and problem-solving interest you: Class 12 PCM unlocks B.Tech/BE CSE; any 10+2 student interested in applied software can evaluate BCA (check whether NIMCET MCA later expects Maths) alongside real projects, GitHub portfolios, and Python/SQL fundamentals.');
      outLinks.push(
        { href: `${BASE}courses/btech/`, label: 'B.Tech Guide →' },
        { href: `${BASE}courses/bba-bca/`, label: 'BBA vs BCA →' }
      );
    }

    if (/\b(skill|study plan|timetable|prepare|prep|roadmap|internship|portfolio|career readiness|routine)\b/.test(lower)) {
      body.push('A sustainable plan beats 14-hour burnout every time: pick one 90-minute deep-focus block for core concepts, one short active-recall test block, and protect 7 hours of sleep. Alongside college degrees, build one practical skill proof (projects, clinical/lab logs, case memos, or internships) rather than collecting random paid certificates.');
    }

    if (/\b(scholarship|scheme|loan|pm-vidyalaxmi|nsp|tfws|fee waiver|budget|govt|private|cost)\b/.test(lower)) {
      body.push('Always calculate full 3-to-5-year outlay (tuition + hostel + annual escalation) instead of Year-1 fees alone. Check National Scholarship Portal (scholarships.gov.in), state TFWS fee-waiver seats, and PM-Vidyalaxmi education loans before committing to high-fee private loans.');
      outLinks.push(
        { href: `${BASE}blog/government-vs-private-college-total-cost-india/`, label: 'Govt vs Private Cost →' },
        { href: `${BASE}scholarships-education-loans/`, label: 'Scholarships & Loans →' }
      );
    }

    if (/\b(document|certificate|abc|apaar|obc|ews|domicile|gap|checklist)\b/.test(lower)) {
      body.push('Keep Class 10/12 marksheets matching your Aadhaar/Passport spelling, generate DigiLocker ABC/APAAR ID early, and verify April 1 issue-date rules for Central OBC-NCL/EWS certificates.');
      outLinks.push({ href: `${BASE}resources.html#docChecklistApp`, label: 'Interactive Doc Checklist →' });
    }

    if (/\b(parent|mummy|papa|mother|father|family)\b/.test(lower)) {
      body.push('When discussing with parents, avoid debating in the abstract — put 2 concrete options side by side showing verified eligibility, total budget, and backup stability. Would you like help comparing two paths clearly so you can walk them through it?');
      shouldOfferCallback = userTurnCount >= 2;
    }

    if (/\b(scam|fake|agent|guarantee|backdoor|donation|capitation)\b/.test(lower)) {
      body.push('Red flag alert: nobody can legally guarantee a NEET/JEE seat or bypass official counselling portals. Pay tuition and deposits strictly to official .nic.in or .ac.in/.edu.in university portals — never personal accounts.');
      outLinks.push({ href: `${BASE}blog/avoid-admission-counselling-scams-india/`, label: 'Spot Fake Agents →' });
    }

    if (/\b(cutoff|rank|backup|low score|josaa|uptac|mcc|counselling|counseling|shortlist)\b/.test(lower) && !snippets.length) {
      body.push('Note: exact current-cycle cutoffs shift every year with applicant volume and category rules — verify live seat matrices directly on josaa.nic.in, mcc.nic.in, or state CET portals before locking choices.');
      outLinks.push(
        { href: `${BASE}engineering-counselling/`, label: 'Engineering Counselling →' },
        { href: `${BASE}neet-guidance.html`, label: 'NEET Cutoff Explorer →' }
      );
      shouldOfferCallback = userTurnCount >= 2;
    }

    if (/\b(call|counsellor|counselor|callback|human|talk to someone|mentor|speak with)\b/.test(lower)) {
      followUp = lang === 'hinglish'
        ? 'Bilkul — neeche "Human Callback" button par click karke aap bina kisi pressure ke Noida desk se baat request kar sakte ho. Aapki current conversation context automatically saath jaayegi agar aap form submit karein.'
        : 'Of course — you can tap "Human Callback" above whenever you want a calm 1-on-1 call from our Noida counselling desk. Nothing is booked automatically until you submit via your preferred channel.';
      shouldOfferCallback = true;
    }

    if (!body.length && !followUp) {
      followUp = profile.stage
        ? `Keeping in mind you're at the ${profile.stage} stage, what feels like the main blocker right now — choosing a course, checking exam dates, or balancing college fees?`
        : (lang === 'hinglish'
          ? 'Aap abhi kis class ya stage par ho, aur kis cheez par sabse zyada clarity chahiye?'
          : 'Where are you in your academic journey right now (Class 10, 12, or graduate), and what question feels heaviest today?');
    } else if (!followUp && shouldOfferCallback && userTurnCount >= 3) {
      followUp = 'If you ever want a human counsellor to review your shortlist together, the "Human Callback" toggle in the header is always there — zero pressure.';
    }

    return {
      reply: [opener, ...body, followUp].filter(Boolean).join('\n\n'),
      emotion,
      crisis: false,
      suggestedLinks: dedupeLinks(outLinks).slice(0, 3),
      offerCallback: shouldOfferCallback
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
      <div class="a360-companion" id="a360CompanionRoot" data-ollie-state="idle" aria-label="Ollie Student Companion">
        <div class="a360-speech" id="a360SpeechBubble">
          <button type="button" class="a360-speech-trigger" id="a360SpeechOpen">Hi, I'm Ollie — I know you're tired of searching? Let's chat.</button>
          <button type="button" class="a360-speech-dismiss" id="a360SpeechClose" aria-label="Minimize Ollie greeting">&times;</button>
        </div>
        <div class="a360-mascot-row">
          <button type="button" class="a360-restore-pill" id="a360RestorePill" hidden>Talk to Ollie</button>
          <button type="button" class="a360-mascot-btn" id="a360MascotBtn" aria-label="Open Ollie AI Student Companion" aria-expanded="false">
            <video class="a360-mascot-video" id="a360LauncherVideo" src="${BASE}assets/img/Cat%203d.webm" autoplay loop muted playsinline disablepictureinpicture width="88" height="88" aria-hidden="true"></video>
          </button>
        </div>
      </div>

      <section class="a360-chat-drawer" id="a360ChatDrawer" data-ollie-state="idle" role="dialog" aria-modal="false" aria-label="Ollie Student Companion" hidden>
        <div class="a360-chat-head">
          <div class="a360-chat-title">
            <div class="a360-head-avatar">
              <span class="a360-listen-ring" aria-hidden="true"></span>
              <video class="a360-head-video" id="a360DrawerVideo" src="${BASE}assets/img/Cat%203d.webm" loop muted playsinline preload="metadata" disablepictureinpicture width="44" height="44" aria-hidden="true"></video>
            </div>
            <div class="a360-title-text">
              <strong>Ollie AI</strong>
              <div class="a360-state-line">
                <span class="a360-state-pill" id="a360StateLabel">Ready · EN / हिन्दी</span>
                <span class="a360-eq-bars" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
              </div>
            </div>
          </div>
          <div class="a360-chat-head-actions">
            <button type="button" class="a360-head-btn" id="a360MuteBtn" aria-label="Mute or unmute Ollie voice" aria-pressed="false" title="Toggle Voice Output">Voice On</button>
            <button type="button" class="a360-head-btn" id="a360MemoryBtn" aria-label="View or clear Ollie memory" aria-expanded="false" title="Memory & Privacy">Memory</button>
            <button type="button" class="a360-head-btn" id="a360ToggleCallbackBtn">Callback</button>
            <button type="button" class="a360-head-btn" id="a360CloseDrawerBtn" aria-label="Close Ollie">&times;</button>
          </div>
        </div>

        <div class="a360-chat-notice" id="a360ChatNotice"></div>
        <div class="a360-chat-msgs" id="a360ChatMsgs" aria-live="polite"></div>
        <div class="a360-quick-chips" id="a360QuickChips"></div>

        <div class="a360-voice-bar" id="a360VoiceBar" hidden>
          <span class="a360-voice-interim" id="a360VoiceInterim">Listening...</span>
          <button type="button" class="a360-stop-speak" id="a360StopSpeakBtn" hidden>Stop Speaking</button>
        </div>

        <form class="a360-chat-form" id="a360ChatForm">
          <button type="button" class="a360-mic-btn" id="a360MicBtn" aria-label="Speak to Ollie using microphone" title="Speak (English / Hindi / Hinglish)">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
          </button>
          <button type="button" class="a360-lang-btn" id="a360LangBtn" title="Switch voice input language">EN/HI</button>
          <input type="text" id="a360ChatInput" placeholder="Ask Ollie or tap the mic..." autocomplete="off" maxlength="600">
          <button type="submit" class="a360-send-btn">Send</button>
        </form>

        <div class="a360-memory-card" id="a360MemoryCard" hidden>
          <h4>What Ollie Remembers This Session</h4>
          <p style="color:var(--muted);line-height:1.4">Used only to keep replies relevant without repeating questions (<a href="${BASE}legal.html#privacy" style="color:var(--sapphire-deep);text-decoration:underline">Privacy Policy</a>).</p>
          <div class="a360-mem-pills" id="a360MemPills"></div>
          <label class="a360-cb-consent"><input type="checkbox" id="a360MemPersistChk"> <span>Remember my study preferences on this device (optional opt-in)</span></label>
          <div class="a360-mem-actions">
            <button type="button" class="btn btn-secondary btn-sm" id="a360ClearMemBtn">Clear Memory &amp; Chat</button>
            <button type="button" class="btn btn-secondary btn-sm" id="a360CloseMemBtn">Done</button>
          </div>
        </div>

        <form class="a360-callback-card" id="a360CallbackForm" hidden>
          <h4>Connect With an Admission-360 Counsellor</h4>
          <p>Optional 1-on-1 call with our Noida desk. Shares your consent summary — no automatic booking claim until confirmed (<a href="${BASE}legal.html#privacy" style="color:var(--sapphire-deep);text-decoration:underline">Privacy</a>).</p>
          <div class="a360-cb-grid">
            <div class="a360-cb-field"><label for="a360CbName">Your Name</label><input type="text" id="a360CbName" required placeholder="Student or Parent name"></div>
            <div class="a360-cb-field"><label for="a360CbPhone">Contact Number</label><input type="tel" id="a360CbPhone" required placeholder="+91 / 10–15 digits"></div>
          </div>
          <div class="a360-cb-grid">
            <div class="a360-cb-field"><label for="a360CbSlot">Preferred Time</label><select id="a360CbSlot"><option>Morning (10 AM – 1 PM)</option><option>Afternoon (2 PM – 5 PM)</option><option selected>Evening (5 PM – 8 PM)</option><option>Anytime Today</option></select></div>
            <div class="a360-cb-field"><label for="a360CbConcern">Context Summary</label><input type="text" id="a360CbConcern" placeholder="Stream / exam / budget"></div>
          </div>
          <label class="a360-cb-consent"><input type="checkbox" id="a360CbConsent" required> <span>I consent to sharing this guidance context with Admission-360 for a callback.</span></label>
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
    const drawer = document.getElementById('a360ChatDrawer');
    const launcherVideo = document.getElementById('a360LauncherVideo');
    const drawerVideo = document.getElementById('a360DrawerVideo');
    const stateLabel = document.getElementById('a360StateLabel');
    const bubble = document.getElementById('a360SpeechBubble');
    const restorePill = document.getElementById('a360RestorePill');
    const mascotBtn = document.getElementById('a360MascotBtn');
    const noticeEl = document.getElementById('a360ChatNotice');
    const msgsEl = document.getElementById('a360ChatMsgs');
    const chipsEl = document.getElementById('a360QuickChips');
    const voiceBar = document.getElementById('a360VoiceBar');
    const voiceInterim = document.getElementById('a360VoiceInterim');
    const stopSpeakBtn = document.getElementById('a360StopSpeakBtn');
    const micBtn = document.getElementById('a360MicBtn');
    const langBtn = document.getElementById('a360LangBtn');
    const muteBtn = document.getElementById('a360MuteBtn');
    const memBtn = document.getElementById('a360MemoryBtn');
    const memCard = document.getElementById('a360MemoryCard');
    const memPills = document.getElementById('a360MemPills');
    const memPersistChk = document.getElementById('a360MemPersistChk');
    const chatForm = document.getElementById('a360ChatForm');
    const chatInput = document.getElementById('a360ChatInput');
    const cbForm = document.getElementById('a360CallbackForm');
    const cbConcern = document.getElementById('a360CbConcern');
    const cbStatus = document.getElementById('a360CbStatus');

    const hasLiveAi = Boolean(CFG.companionEndpoint && String(CFG.companionEndpoint).trim());
    if (hasLiveAi) {
      try {
        const epOrigin = new URL(CFG.companionEndpoint, window.location.href).origin;
        const pre = document.createElement('link');
        pre.rel = 'preconnect';
        pre.href = epOrigin;
        document.head?.appendChild(pre);
      } catch { }
    }
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(prefetchFullKb, { timeout: 1500 });
    } else {
      setTimeout(prefetchFullKb, 400);
    }

    noticeEl.innerHTML = hasLiveAi
      ? `<span><strong>Ollie AI Active</strong> · Verified data + voice</span><a href="${BASE}legal.html#privacy" style="text-decoration:underline">Privacy</a>`
      : `<span><strong>Ollie Voice &amp; Instant Guidance</strong> · Verified DB</span><a href="${BASE}legal.html#privacy" style="text-decoration:underline">Privacy</a>`;

    function setOllieState(state) {
      currentState = state;
      if (happyTimer) { clearTimeout(happyTimer); happyTimer = null; }
      companionRoot.dataset.ollieState = state;
      drawer.dataset.ollieState = state;
      const rateMap = { idle: 0.85, greeting: 1.1, listening: 1.0, thinking: 0.65, speaking: 1.25, happy: 1.15 };
      const r = rateMap[state] || 1.0;
      [launcherVideo, drawerVideo].forEach(v => { try { if (v && typeof v.playbackRate === 'number') v.playbackRate = r; } catch { } });
      const labels = {
        idle: 'Ready · English / हिन्दी / Hinglish',
        greeting: 'Hey! Glad you stopped by',
        listening: `Listening (${profile.speechLang === 'hi-IN' ? 'हिन्दी' : 'EN / Hinglish'})...`,
        thinking: 'Thinking carefully...',
        speaking: 'Ollie is speaking...',
        happy: 'Happy to help!'
      };
      if (stateLabel) stateLabel.textContent = labels[state] || labels.idle;
      const showSpeakStop = state === 'speaking';
      if (stopSpeakBtn) stopSpeakBtn.hidden = !showSpeakStop;
      if (voiceBar) voiceBar.hidden = !showSpeakStop && !isListening;
      if (showSpeakStop && !isListening && voiceInterim) voiceInterim.textContent = 'Speaking aloud — tap Stop or Mic to interrupt';
    }

    function updateMuteUi() {
      muteBtn.textContent = profile.muted ? 'Muted' : 'Voice On';
      muteBtn.setAttribute('aria-pressed', profile.muted ? 'true' : 'false');
      muteBtn.classList.toggle('is-active', !profile.muted);
    }
    updateMuteUi();

    function updateLangUi() {
      langBtn.textContent = profile.speechLang === 'hi-IN' ? 'HI' : 'EN/HI';
    }
    updateLangUi();

    const cachedVoices = { en: null, hi: null };
    function refreshVoiceCache() {
      if (!('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return;
      const pick = (lang) => {
        const preferred = lang === 'hi'
          ? ['swara', 'madhur', 'google हिन्दी', 'hindi', 'neerja', 'heera']
          : ['neerja', 'rishi', 'prabhat', 'samantha', 'google uk english female', 'google us english', 'natural', 'en-in', 'india'];
        for (const hint of preferred) {
          const match = voices.find(v => `${v.name} ${v.lang}`.toLowerCase().includes(hint));
          if (match) return match;
        }
        return voices.find(v => (v.lang || '').toLowerCase().startsWith(lang)) || voices[0];
      };
      cachedVoices.en = pick('en');
      cachedVoices.hi = pick('hi');
    }

    function pickBestVoice(lang) {
      const k = lang === 'hi' ? 'hi' : 'en';
      if (!cachedVoices[k]) refreshVoiceCache();
      return cachedVoices[k];
    }

    if ('speechSynthesis' in window) {
      refreshVoiceCache();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = refreshVoiceCache;
      }
    }

    function stopSpeaking(nextState = 'idle') {
      speakSessionId++;
      if (speakWatchdog) { clearTimeout(speakWatchdog); speakWatchdog = null; }
      if (activeAudio) {
        try { activeAudio.pause(); activeAudio.src = ''; } catch { }
        activeAudio = null;
      }
      if (activeObjectUrl) {
        try { URL.revokeObjectURL(activeObjectUrl); } catch { }
        activeObjectUrl = null;
      }
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch { }
      }
      if (currentState === 'speaking') setOllieState(nextState);
    }

    async function speakText(rawText, lang = 'en', emotion = 'neutral') {
      if (profile.muted) return;
      const clean = prepareSpeechText(rawText);
      if (!clean) return;
      stopSpeaking();
      const sid = ++speakSessionId;

      if (hasLiveAi && CFG.companionTtsEnabled) {
        try {
          const ctrl = new AbortController();
          const t = setTimeout(() => ctrl.abort(), 9000);
          const res = await fetch(CFG.companionEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'tts', text: clean, lang, emotion }),
            signal: ctrl.signal
          });
          clearTimeout(t);
          if (sid !== speakSessionId) return;
          if (res.ok) {
            const payload = await res.json();
            if (payload && payload.audioBase64) {
              const bin = atob(payload.audioBase64);
              const bytes = new Uint8Array(bin.length);
              for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              const blob = new Blob([bytes], { type: payload.mimeType || 'audio/wav' });
              activeObjectUrl = URL.createObjectURL(blob);
              activeAudio = new Audio(activeObjectUrl);
              setOllieState('speaking');
              activeAudio.onended = () => {
                if (sid === speakSessionId) {
                  stopSpeaking(emotion === 'excited' ? 'happy' : 'idle');
                }
              };
              activeAudio.onerror = () => { if (sid === speakSessionId) stopSpeaking('idle'); };
              speakWatchdog = setTimeout(() => { if (sid === speakSessionId) stopSpeaking('idle'); }, 35000);
              await activeAudio.play();
              return;
            }
          }
        } catch { /* fallback seamlessly to Web Speech synthesis */ }
      }

      if (sid !== speakSessionId || !('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance === 'undefined') {
        return;
      }

      const chunks = splitSpeechChunks(clean);
      if (!chunks.length) return;
      const voice = pickBestVoice(lang);
      const rate = emotion === 'stressed' || emotion === 'confused' ? 0.95 : emotion === 'excited' ? 1.03 : 0.99;
      const pitch = emotion === 'stressed' ? 0.98 : 1.04;

      setOllieState('speaking');
      speakWatchdog = setTimeout(() => {
        if (sid === speakSessionId) stopSpeaking('idle');
      }, Math.min(45000, Math.max(8000, clean.length * 95)));

      let idx = 0;
      function speakNext() {
        if (sid !== speakSessionId || profile.muted || idx >= chunks.length) {
          if (sid === speakSessionId) {
            stopSpeaking(emotion === 'excited' ? 'happy' : 'idle');
            if (emotion === 'excited') {
              happyTimer = setTimeout(() => { if (currentState === 'happy') setOllieState('idle'); }, 3200);
            }
          }
          return;
        }
        const utt = new window.SpeechSynthesisUtterance(chunks[idx++]);
        if (voice) utt.voice = voice;
        utt.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        utt.rate = rate;
        utt.pitch = pitch;
        utt.onend = speakNext;
        utt.onerror = () => { if (sid === speakSessionId) stopSpeaking('idle'); };
        try {
          window.speechSynthesis.speak(utt);
        } catch {
          stopSpeaking('idle');
        }
      }
      speakNext();
    }

    function stopListening(resetState = true) {
      isListening = false;
      micBtn?.classList.remove('is-listening');
      if (recognition) {
        try { recognition.abort(); } catch { }
        recognition = null;
      }
      if (resetState && currentState === 'listening') setOllieState('idle');
    }

    function startListening() {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        appendNoticeMsg('Voice input needs a browser with Web Speech support (Chrome, Edge, or Android Chrome). Typing works anytime!');
        return;
      }
      if (isListening) {
        stopListening(true);
        return;
      }
      stopSpeaking();
      const rec = new SR();
      recognition = rec;
      rec.lang = profile.speechLang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      isListening = true;
      micBtn.classList.add('is-listening');
      setOllieState('listening');
      if (voiceBar) voiceBar.hidden = false;
      if (voiceInterim) voiceInterim.textContent = 'Listening — speak naturally...';

      let finalTranscript = '';
      rec.onresult = ev => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const piece = ev.results[i][0]?.transcript || '';
          if (ev.results[i].isFinal) finalTranscript += ' ' + piece;
          else interim += piece;
        }
        if (voiceInterim) voiceInterim.textContent = (finalTranscript + ' ' + interim).trim() || 'Listening...';
      };

      rec.onerror = ev => {
        const err = ev?.error || 'error';
        stopListening(true);
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          appendNoticeMsg('Microphone permission was blocked. Allow microphone access in your browser bar or type below anytime.');
        } else if (err === 'audio-capture') {
          appendNoticeMsg('No active microphone found on this device — you can still type to chat with Ollie.');
        } else if (err === 'no-speech') {
          appendNoticeMsg('Did not catch any words — tap the mic again when ready to speak.');
        }
      };

      rec.onend = () => {
        const spoken = finalTranscript.trim();
        stopListening(false);
        if (spoken) {
          submitUserMessage(spoken, true);
        } else if (currentState === 'listening') {
          setOllieState('idle');
        }
      };

      try {
        rec.start();
      } catch {
        stopListening(true);
      }
    }

    function refreshMemoryUi() {
      const items = [
        profile.stage ? `Stage: ${profile.stage}` : null,
        profile.stream ? `Stream: ${profile.stream}` : null,
        profile.interests.length ? `Interests: ${profile.interests.join(', ')}` : null,
        profile.coursesConsidered.length ? `Courses: ${profile.coursesConsidered.join(', ')}` : null,
        profile.collegesCompared.length ? `Colleges: ${profile.collegesCompared.join(', ')}` : null,
        profile.budgetNote ? `Priority: ${profile.budgetNote}` : null,
        `Language: ${profile.preferredLang === 'hi' ? 'Hindi' : profile.preferredLang === 'hinglish' ? 'Hinglish' : 'English'}`
      ].filter(Boolean);
      memPills.innerHTML = '';
      items.forEach(x => {
        const pill = document.createElement('span');
        pill.className = 'a360-mem-pill';
        pill.textContent = x;
        memPills.appendChild(pill);
      });
      if (memPersistChk) memPersistChk.checked = persistConsent;
    }

    function appendNoticeMsg(txt) {
      const div = document.createElement('div');
      div.className = 'a360-msg bot';
      div.style.fontSize = '.78rem';
      div.style.color = 'var(--muted)';
      div.textContent = txt;
      msgsEl.appendChild(div);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function appendMessage(role, htmlOrText, { links = [], isCrisis = false, lang = 'en', emotion = 'neutral', speakAloud = false } = {}) {
      const div = document.createElement('div');
      div.className = `a360-msg ${isCrisis ? 'crisis' : role}`;
      if (isCrisis) {
        div.innerHTML = htmlOrText;
      } else {
        const textSpan = document.createElement('div');
        textSpan.textContent = htmlOrText;
        div.appendChild(textSpan);

        if (role === 'bot') {
          const foot = document.createElement('div');
          foot.className = 'a360-msg-foot';
          if (links && links.length) {
            const linkWrap = document.createElement('div');
            linkWrap.className = 'a360-msg-links';
            links.forEach(l => {
              const a = document.createElement('a');
              a.className = 'a360-msg-link';
              a.href = l.href;
              a.textContent = l.label;
              if (l.external) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
              linkWrap.appendChild(a);
            });
            foot.appendChild(linkWrap);
          }
          const replayBtn = document.createElement('button');
          replayBtn.type = 'button';
          replayBtn.className = 'a360-msg-speak';
          replayBtn.textContent = 'Listen';
          replayBtn.addEventListener('click', () => {
            if (profile.muted) { profile.muted = false; updateMuteUi(); }
            speakText(htmlOrText, lang, emotion);
          });
          foot.appendChild(replayBtn);
          div.appendChild(foot);
        }
      }
      msgsEl.appendChild(div);
      msgsEl.scrollTop = msgsEl.scrollHeight;
      if (speakAloud && role === 'bot' && !isCrisis) {
        speakText(htmlOrText, lang, emotion);
      }
    }

    function showThinkingBubble() {
      const el = document.createElement('div');
      el.className = 'a360-msg thinking-msg';
      el.id = 'a360ThinkingBubble';
      el.innerHTML = `<span class="a360-thinking-dots" aria-hidden="true"><span></span><span></span><span></span></span><span>Ollie is thinking...</span>`;
      msgsEl.appendChild(el);
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function removeThinkingBubble() {
      document.getElementById('a360ThinkingBubble')?.remove();
    }

    function renderChips(pageCtx) {
      if (!chipsEl) return;
      chipsEl.innerHTML = pageCtx.chips.map(c => `<button type="button" class="a360-chip">${c.label}</button>`).join('');
      chipsEl.querySelectorAll('.a360-chip').forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          const item = pageCtx.chips[idx];
          if (item) submitUserMessage(item.prompt, false);
        });
      });
    }

    async function renderWelcome() {
      if (msgsEl.childElementCount > 0) return;
      const kb = await ensureKb();
      const pageCtx = resolvePageContext(kb);
      renderChips(pageCtx);
      setOllieState('greeting');
      let greetingText = `Hi, I'm Ollie. Take a breath — you don't have to figure out everything on this website alone.\n\nShare what you're navigating right now in English, Hindi, or Hinglish, or tap the mic to talk.`;
      if (pageCtx.entity?.kind === 'college') {
        greetingText = `Hi, I'm Ollie. You're checking out ${pageCtx.entity.item.name} — ask me about its fees, accepted exams, or whether it genuinely fits your goals.`;
      } else if (pageCtx.entity?.kind === 'country') {
        greetingText = `Hi, I'm Ollie. Looking at Study in ${pageCtx.entity.item.name}? We can break down INR costs, visa proof rules, or whether it fits your stream.`;
      } else if (pageCtx.entity?.kind === 'course') {
        greetingText = `Hi, I'm Ollie. Exploring ${PAGE_LABEL}? Ask me about subject eligibility, real day-to-day study, or backup plans.`;
      } else if (PAGE_KEY === 'exams' || PAGE_KEY === 'neet') {
        greetingText = `Hi, I'm Ollie. Entrance calendars and rank cutoffs can feel intense — ask about dates, counselling rules, or simply talk through how preparation feels.`;
      }
      appendMessage('bot', greetingText, { lang: 'en', emotion: 'neutral', speakAloud: false });
      setTimeout(() => { if (currentState === 'greeting') setOllieState('idle'); }, 2200);
    }

    async function submitUserMessage(text, fromVoice = false) {
      const clean = String(text || '').trim();
      if (!clean) return;
      stopSpeaking();
      userTurnCount++;
      appendMessage('user', clean);
      history.push({ role: 'user', text: clean });

      if (detectCrisis(clean)) {
        appendMessage('bot', renderCrisisCard(), { isCrisis: true });
        setOllieState('idle');
        return;
      }

      const kb = getKbInstant();
      const pageCtx = resolvePageContext(kb);
      updateStudentMemory(clean, kb);
      refreshMemoryUi();
      const emotion = detectEmotion(clean);
      const { snippets, links } = searchKbEntities(kb, clean);

      if (hasLiveAi) {
        setOllieState('thinking');
        showThinkingBubble();
        try {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 6500);
          const res = await fetch(CFG.companionEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'chat',
              message: clean,
              history: history.slice(-10),
              pageContext: { page: pageCtx.page, label: pageCtx.label, entityType: pageCtx.entityType, url: pageCtx.url },
              studentProfile: profile,
              kbSnippets: snippets,
              emotion
            }),
            signal: ctrl.signal
          });
          clearTimeout(timer);
          if (res.ok) {
            const payload = await res.json();
            removeThinkingBubble();
            if (payload && payload.crisis) {
              appendMessage('bot', renderCrisisCard(), { isCrisis: true });
              setOllieState('idle');
              return;
            }
            if (payload && payload.reply) {
              const replyLinks = Array.isArray(payload.suggestedLinks) && payload.suggestedLinks.length ? payload.suggestedLinks : links;
              appendMessage('bot', payload.reply, {
                links: replyLinks,
                lang: profile.preferredLang,
                emotion: payload.emotion || emotion,
                speakAloud: !profile.muted || fromVoice
              });
              history.push({ role: 'model', text: payload.reply });
              if (profile.muted) setOllieState(emotion === 'excited' ? 'happy' : 'idle');
              return;
            }
          }
        } catch { /* fallback instantaneously to local Ollie engine */ }
        removeThinkingBubble();
      }

      const local = buildOllieReply(clean, kb, pageCtx);
      appendMessage('bot', local.reply, {
        links: local.suggestedLinks,
        lang: profile.preferredLang,
        emotion: local.emotion,
        speakAloud: !profile.muted || fromVoice
      });
      history.push({ role: 'model', text: local.reply });
      if (profile.muted) setOllieState(local.emotion === 'excited' ? 'happy' : 'idle');
    }

    try {
      if (sessionStorage.getItem(MINIMIZE_KEY) === '1') {
        bubble.hidden = true;
        restorePill.hidden = false;
      }
    } catch { }

    async function openDrawer() {
      drawer.hidden = false;
      companionRoot.hidden = true;
      mascotBtn.setAttribute('aria-expanded', 'true');
      try { launcherVideo?.pause(); } catch { }
      try { drawerVideo?.play()?.catch(() => { }); } catch { }
      refreshMemoryUi();
      await renderWelcome();
      setTimeout(() => chatInput?.focus(), 40);
    }

    function closeDrawer() {
      stopSpeaking();
      stopListening(false);
      drawer.hidden = true;
      companionRoot.hidden = false;
      mascotBtn.setAttribute('aria-expanded', 'false');
      try { drawerVideo?.pause(); } catch { }
      try { launcherVideo?.play()?.catch(() => { }); } catch { }
      setOllieState('idle');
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

    muteBtn?.addEventListener('click', () => {
      profile.muted = !profile.muted;
      if (profile.muted) stopSpeaking('idle');
      updateMuteUi();
      saveMemoryIfConsented();
    });

    langBtn?.addEventListener('click', () => {
      profile.speechLang = profile.speechLang === 'en-IN' ? 'hi-IN' : 'en-IN';
      updateLangUi();
      saveMemoryIfConsented();
      if (isListening) { stopListening(true); startListening(); }
    });

    micBtn?.addEventListener('click', startListening);
    stopSpeakBtn?.addEventListener('click', () => stopSpeaking('idle'));

    memBtn?.addEventListener('click', () => {
      const opening = memCard.hidden;
      cbForm.hidden = true;
      memCard.hidden = !opening;
      memBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      if (opening) refreshMemoryUi();
    });
    document.getElementById('a360CloseMemBtn')?.addEventListener('click', () => {
      memCard.hidden = true;
      memBtn.setAttribute('aria-expanded', 'false');
    });
    memPersistChk?.addEventListener('change', () => {
      persistConsent = memPersistChk.checked;
      if (persistConsent) saveMemoryIfConsented();
      else { try { localStorage.removeItem(PREFS_KEY); } catch { } }
    });
    document.getElementById('a360ClearMemBtn')?.addEventListener('click', () => {
      stopSpeaking();
      clearAllMemory();
      msgsEl.innerHTML = '';
      refreshMemoryUi();
      renderWelcome();
    });

    document.getElementById('a360ToggleCallbackBtn')?.addEventListener('click', () => {
      memCard.hidden = true;
      const opening = cbForm.hidden;
      cbForm.hidden = !opening;
      if (opening && cbConcern && !cbConcern.value.trim()) {
        const parts = [profile.stage, profile.stream, profile.interests.join(', '), profile.concern || PAGE_LABEL].filter(Boolean);
        cbConcern.value = parts.join(' | ').slice(0, 140);
      }
    });
    document.getElementById('a360CbHide')?.addEventListener('click', () => { cbForm.hidden = true; });

    chatForm?.addEventListener('submit', e => {
      e.preventDefault();
      const v = chatInput.value;
      chatInput.value = '';
      submitUserMessage(v, false);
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
        kind: 'Ollie Counsellor Callback',
        payload: {
          name: name.value.trim(),
          phone: digits,
          goal: (cbConcern?.value || PAGE_LABEL).trim(),
          sourceTopic: profile.stream || PAGE_LABEL,
          sourceCategory: PAGE_CAT,
          message: `Callback Slot: ${slot?.value || 'Flexible'} | Stage: ${profile.stage || 'Not shared'} | Interests: ${profile.interests.join(', ') || 'None'} | Colleges: ${profile.collegesCompared.join(', ') || 'None'} | Concern: ${(cbConcern?.value || '').trim()} | Page: ${window.location.href}`
        },
        statusEl: cbStatus,
        submitBtn: cbForm.querySelector('button[type="submit"]')
      });
    });
  }

  window.A360_Ollie_CHECK = {
    detectCrisis,
    detectLanguage,
    detectEmotion,
    normalizePhoneDigits,
    prepareSpeechText,
    splitSpeechChunks,
    buildOllieReply,
    resolvePageContext,
    profile
  };
  window.A360_OLLIE_CHECK = window.A360_Ollie_CHECK;
  window.A360_COMPANION_CHECK = window.A360_Ollie_CHECK;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountWidget);
  } else {
    mountWidget();
  }
})();
