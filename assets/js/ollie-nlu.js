/* ============================================================
   ADMISSION-360 — OLLIE MULTILINGUAL NLU, CONTEXT & RETRIEVAL
   Pipeline:
   Input -> Language Detection -> Multilingual/Typo Normalisation
   -> Multi-Intent Classification -> Entity Extraction
   -> Ephemeral Context Resolution -> Confidence Check
   -> Website Knowledge & Route Retrieval -> Multilingual Reply
   + 4 Dynamic Context-Aware Follow-Ups + Optional Counsellor Handoff

   PRIVACY INVARIANT:
   - Never writes raw messages or transcripts to localStorage, cookies,
     SQLite, or logs. Context stays strictly in RAM for the active session.
   ============================================================ */
(function (root) {
  if (root.A360_OLLIE_NLU) return;

  const DEVA_REPLACEMENTS = [
    ['आईआईटी', 'iit'], ['एनआईटी', 'nit'], ['एम्स', 'aiims'], ['आईआईएम', 'iim'], ['एनएलयू', 'nlu'],
    ['सीयूईटी', 'cuet'], ['जेईई', 'jee'], ['नीट', 'neet'], ['कैट', 'cat'], ['क्लैट', 'clat'], ['यूपीएससी', 'upsc'],
    ['बीबीए', 'bba'], ['बीटेक', 'btech'], ['बी.टेक', 'btech'], ['एमबीए', 'mba'], ['बीसीए', 'bca'], ['एमसीए', 'mca'],
    ['एमबीबीएस', 'mbbs'], ['बीकॉम', 'bcom'], ['बीएससी', 'bsc'], ['पॉलिटेक्निक', 'polytechnic'], ['डिप्लोमा', 'diploma'],
    ['बारहवीं', '12th'], ['12वीं', '12th'], ['दसवीं', '10th'], ['10वीं', '10th'], ['ग्रेजुएशन', 'graduation'], ['स्नातक', 'graduation'],
    ['प्रवेश परीक्षा', 'entrance exam'], ['एंट्रेंस एग्जाम', 'entrance exam'], ['ऑनलाइन', 'online'],
    ['छात्रवृत्ति', 'scholarship'], ['पढ़ाई', 'study'], ['विश्वविद्यालय', 'university'], ['यूनिवर्सिटी', 'university'],
    ['महाविद्यालय', 'college'], ['कॉलेज', 'college'], ['दाखिला', 'admission'], ['प्रवेश', 'admission'],
    ['योग्यता', 'eligibility'], ['पात्रता', 'eligibility'], ['परीक्षा', 'exam'], ['शुल्क', 'fees'], ['फीस', 'fees'],
    ['कोर्स', 'course'], ['पाठ्यक्रम', 'course'], ['करियर', 'career'], ['प्लेसमेंट', 'placement'], ['नौकरी', 'job'],
    ['विदेश', 'study abroad'], ['कंप्यूटर', 'computer'], ['तुलना', 'compare'], ['अंतर', 'difference'], ['फर्क', 'difference'],
    ['बिना', 'without'], ['बेहतर', 'better'], ['सरकारी', 'government'], ['प्राइवेट', 'private'],
    ['दिल्ली', 'delhi'], ['नोएडा', 'noida'], ['मुंबई', 'mumbai'], ['बेंगलुरु', 'bangalore'], ['पुणे', 'pune'],
    ['कौन सा', 'which'], ['कौन-सा', 'which'], ['कौन से', 'which'], ['कौन सी', 'which'],
    ['कितनी', 'how much'], ['कितना', 'how much'], ['कैसे', 'how'], ['कब', 'when'], ['कहाँ', 'where'], ['क्या', 'what'],
    ['प्राप्त करें', 'get'], ['मिल सकता', 'can get'], ['मिलता है', 'get'], ['मिलती है', 'get'], ['मिलेंगी', 'get'],
    ['इंजीनियरिंग', 'engineering'], ['कम फीस', 'low fees'], ['कम', 'low'], ['अच्छे', 'good'], ['अच्छा', 'good'], ['सस्ता', 'affordable'], ['सस्ते', 'affordable'], ['में', 'mein'],
    ['चाहिए', 'needed'], ['जरूरी', 'required'], ['करना', 'do'], ['बाद', 'after'], ['इसकी', 'this_ref'], ['इसका', 'this_ref'], ['इसके', 'this_ref'], ['दोनों', 'both_ref']
  ];

  const ROMAN_NORM_MAP = [
    [/\baddmision\b|\baddmission\b|\badmision\b|\badmsn\b|\bdakhila\b/g, 'admission'],
    [/\bkonsa\b|\bkonse\b|\bkonsi\b|\bkaunsa\b|\bkaunse\b|\bkaunsi\b/g, 'which'],
    [/\bkese\b|\bkaisay\b|\bkaisa\b/g, 'how'],
    [/\bkrna\b|\bkarna\b|\bkrne\b|\bkarne\b|\bkru\b|\bkaru\b|\bkre\b|\bkare\b/g, 'do'],
    [/\bclg\b|\bcllg\b|\bcolg\b|\bcollg\b|\bcollge\b|\bcollges\b|\bclgs\b/g, 'college'],
    [/\bkam\b/g, 'low'],
    [/\babrod\b/g, 'abroad'],
    [/\beligiblity\b|\beligibilty\b|\belgibility\b/g, 'eligibility'],
    [/\bscholrshp\b|\bscholership\b|\bscholarshp\b/g, 'scholarship'],
    [/\bbtao\b/g, 'tell'],
    [/\bsugest\b/g, 'suggest'],
    [/\buniv\b/g, 'university'],
    [/\bchaiye\b|\bchahiye\b|\bchahie\b|\bchahea\b/g, 'needed'],
    [/\bjaruri\b|\bzaroori\b|\bzaruri\b/g, 'required'],
    [/\bpdega\b|\bpadega\b|\bpadta\b/g, 'required'],
    [/\bskta\b|\bsakta\b|\bsakte\b|\bsakti\b/g, 'can'],
    [/\brhega\b|\brahega\b|\bsahi\b/g, 'worth'],
    [/\bachha\b|\baccha\b|\bacha\b|\bbadiya\b|\bbadhiya\b/g, 'good'],
    [/\bfark\b|\bfarq\b|\bantar\b/g, 'difference'],
    [/\bbina\b/g, 'without'],
    [/\bkitni\b|\bkitna\b|\bkitne\b/g, 'how much'],
    [/\blagegi\b|\blagti\b|\blagta\b/g, 'cost'],
    [/\bmilega\b|\bmilti\b|\bmilte\b|\bmilenge\b/g, 'get'],
    [/\bpariksha\b/g, 'exam'],
    [/\bshulk\b/g, 'fees'],
    [/\bpadhai\b/g, 'study'],
    [/\biski\b|\biska\b|\biske\b/g, 'this_ref'],
    [/\bdono\b/g, 'both_ref'],
    [/\bbaad\b/g, 'after'],
    [/\bchhatravritti\b/g, 'scholarship'],
    [/\bb\s*\.?\s*tech\b|\bbtech\b/g, 'btech'],
    [/\bm\s*\.?\s*tech\b|\bmtech\b/g, 'mtech'],
    [/\bb\s*\.?\s*b\s*\.?\s*a\b|\bbba\b/g, 'bba'],
    [/\bb\s*\.?\s*c\s*\.?\s*a\b|\bbca\b/g, 'bca'],
    [/\bm\s*\.?\s*b\s*\.?\s*a\b|\bmba\b/g, 'mba'],
    [/\bb\s*\.?\s*com\b|\bbcom\b/g, 'bcom'],
    [/\bb\s*\.?\s*sc\b|\bbsc\b/g, 'bsc'],
    [/\bm\s*\.?\s*c\s*\.?\s*a\b|\bmca\b/g, 'mca'],
    [/\bm\s*\.?\s*b\s*\.?\s*b\s*\.?\s*s\b|\bmbbs\b/g, 'mbbs']
  ];

  const HINGLISH_HINT_RE = /\b(kya|kaise|kese|kaun|konsa|konse|konsi|kaunsa|kaunse|karna|krna|karu|kru|pdega|padega|milega|milta|milti|milte|milenge|chahiye|chaiye|jaruri|zaroori|kitni|kitna|lagegi|rhega|rahega|sahi|behtar|acha|achha|bina|fark|iski|iska|iske|dono|mujhe|mera|meri|mere|baad|hota|hoti|hoga|hogi|hain|hai|nahi|nhi|batao|btao|bataiye|dekhne|dekhna|smjh|samajh|yaar|clg|collg|padhai|dakhila|shulk|aur|mein|sasta|saste|kaha|kahan|wala|wale|wali|skte|skta)\b/i;

  function detectLanguage(raw) {
    const s = String(raw || '').trim();
    if (!s) return { lang: 'uncertain', replyLang: 'en' };
    const devaMatches = s.match(/[\u0900-\u097F]+/g) || [];
    const latinWords = s.match(/[a-zA-Z]+/g) || [];
    if (devaMatches.length > 0 && latinWords.length <= 2) {
      return { lang: 'hi', replyLang: 'hi' };
    }
    if (devaMatches.length > 0 && latinWords.length > 2) {
      return { lang: devaMatches.length >= latinWords.length ? 'mixed' : 'mixed', replyLang: devaMatches.length >= latinWords.length ? 'hi' : 'hinglish' };
    }
    if (HINGLISH_HINT_RE.test(s) || /\b[a-z]+\s+(mein|se|ke|ko|ki|ka)\b/i.test(s) || /\bme\s+(kya|hai|kitna|kitni|best|acha|achha|sasta|kaunsa|konsa|admission|fees|difference|fark)\b/i.test(s)) {
      return { lang: 'hinglish', replyLang: 'hinglish' };
    }
    if (latinWords.length >= 1) {
      return { lang: 'en', replyLang: 'en' };
    }
    return { lang: 'uncertain', replyLang: 'en' };
  }

  function normalizeQuery(raw) {
    let norm = String(raw || '').trim();
    for (const [deva, enTok] of DEVA_REPLACEMENTS) {
      if (norm.includes(deva)) {
        norm = norm.split(deva).join(` ${enTok} `);
      }
    }
    norm = norm.toLowerCase();
    for (const [re, rep] of ROMAN_NORM_MAP) {
      norm = norm.replace(re, rep);
    }
    norm = norm.replace(/[?!।,;:"'()]+/g, ' ').replace(/\s+/g, ' ').trim();
    return norm;
  }

  const COURSE_DICT = [
    { key: 'online_mba', label: 'Online MBA', re: /\bonline\s+(mba|pgdm)\b|\bmba\s+online\b/ },
    { key: 'online_bba', label: 'Online BBA', re: /\bonline\s+bba\b|\bbba\s+online\b/ },
    { key: 'online_bca', label: 'Online BCA', re: /\bonline\s+bca\b|\bbca\s+online\b/ },
    { key: 'online_mca', label: 'Online MCA', re: /\bonline\s+mca\b|\bmca\s+online\b/ },
    { key: 'btech', label: 'B.Tech', hubSlug: 'btech', progKey: 'btech', re: /\b(btech|engineering|cse|computer science|be)\b/ },
    { key: 'mtech', label: 'M.Tech', hubSlug: 'btech', progKey: 'mtech', re: /\bmtech\b/ },
    { key: 'mba', label: 'MBA', hubSlug: 'mba', progKey: 'mba', re: /\b(mba|pgdm|management)\b/ },
    { key: 'bba', label: 'BBA', hubSlug: 'bba-bca', progKey: 'bba', re: /\b(bba|bms)\b/ },
    { key: 'bca', label: 'BCA', hubSlug: 'bba-bca', progKey: 'bca', re: /\bbca\b/ },
    { key: 'mca', label: 'MCA', hubSlug: 'bba-bca', progKey: 'mca', re: /\bmca\b/ },
    { key: 'bcom', label: 'B.Com', hubSlug: 'bcom-commerce', progKey: 'bcom', re: /\b(bcom|commerce)\b/ },
    { key: 'bsc', label: 'B.Sc', progKey: 'bsc', re: /\bbsc\b/ },
    { key: 'ba', label: 'BA', progKey: 'ba', re: /\b(ba\s+(?:hons|honours|programme|program)|bachelor of arts)\b/ },
    { key: 'mbbs', label: 'MBBS', hubSlug: 'mbbs', progKey: 'mbbs', re: /\b(mbbs|medical|doctor)\b/ },
    { key: 'nursing', label: 'B.Sc Nursing', progKey: 'nursing', re: /\bnursing\b/ },
    { key: 'bpharm', label: 'B.Pharm', progKey: 'bpharm', re: /\b(b\.?\s*pharm|pharmacy)\b/ },
    { key: 'law', label: 'BA LLB / Law', hubSlug: 'law-clat', progKey: 'law', re: /\b(llb|ba llb|law degree|law college|clat)\b/ },
    { key: 'bdes', label: 'B.Des', progKey: 'bdes', re: /\b(b\.?\s*des|fashion design|design course)\b/ },
    { key: 'barch', label: 'B.Arch', progKey: 'barch', re: /\b(b\.?\s*arch|architecture)\b/ },
    { key: 'polytechnic', label: 'Polytechnic Diploma', hubSlug: 'polytechnic-after-10th', progKey: 'polytechnic', re: /\b(polytechnic|diploma)\b/ }
  ];

  const EXAM_DICT = [
    { id: 'jee', name: 'JEE Main', re: /\bjee(\s*main)?\b/ },
    { id: 'jee-adv', name: 'JEE Advanced', re: /\bjee\s*adv(anced)?\b/ },
    { id: 'cuet', name: 'CUET UG', re: /\bcuet(\s*ug)?\b/ },
    { id: 'cuet-pg', name: 'CUET PG', re: /\bcuet\s*pg\b/ },
    { id: 'neet', name: 'NEET UG', re: /\bneet(\s*ug)?\b/ },
    { id: 'cat', name: 'CAT', re: /\bcat\b/, reqCtx: /\b(mba|pgdm|iim|exam|percentile|prep|cutoff|required|do|admission|eligibility)\b/ },
    { id: 'clat', name: 'CLAT', re: /\bclat\b/ },
    { id: 'gate', name: 'GATE', re: /\bgate\b/, reqCtx: /\b(mtech|exam|psu|iit|score|prep|rank)\b/ },
    { id: 'bitsat', name: 'BITSAT', re: /\bbitsat\b/ },
    { id: 'viteee', name: 'VITEEE', re: /\bviteee\b/ },
    { id: 'srmjeee', name: 'SRMJEEE', re: /\bsrmjeee\b/ },
    { id: 'comedk', name: 'COMEDK', re: /\bcomedk\b/ },
    { id: 'mht-cet', name: 'MHT-CET', re: /\bmht\s*cet\b/ },
    { id: 'kcet', name: 'KCET', re: /\bkcet\b/ },
    { id: 'wbjee', name: 'WBJEE', re: /\bwbjee\b/ },
    { id: 'xat', name: 'XAT', re: /\bxat\b/ },
    { id: 'cmat', name: 'CMAT', re: /\bcmat\b/ },
    { id: 'upsc', name: 'UPSC', re: /\bupsc|civil services|ias\b/ },
    { id: 'nda', name: 'NDA', re: /\bnda\b/, reqCtx: /\b(exam|upsc|defence|defense|army|12th|after)\b/ },
    { id: 'ssc', name: 'SSC', re: /\bssc\b/ },
    { id: 'ielts', name: 'IELTS', re: /\bielts|toefl|gre|gmat|sat\b/ }
  ];

  const INST_GROUPS = [
    { key: 'iit', label: 'IIT', re: /\biits?\b/ },
    { key: 'nit', label: 'NIT', re: /\bnits?\b/ },
    { key: 'iiit', label: 'IIIT', re: /\biiits?\b/ },
    { key: 'iim', label: 'IIM', re: /\biims?\b/ },
    { key: 'aiims', label: 'AIIMS', re: /\baiims\b/ },
    { key: 'nlu', label: 'NLU', re: /\bnlus?\b/ },
    { key: 'du', label: 'Delhi University / Central Univ', re: /\b(du|delhi university|bhu|central universit)\b/ }
  ];

  const LOCATION_LIST = [
    'Delhi NCR', 'Delhi', 'Noida', 'Greater Noida', 'Ghaziabad', 'Gurugram',
    'Bangalore', 'Mumbai', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata',
    'Dehradun', 'Ahmedabad', 'Lucknow', 'Uttar Pradesh', 'Bihar', 'Maharashtra'
  ];

  const TOPIC_FLAGS_RE = {
    noEntrance: /\bwithout\s+(exam|entrance|test|jee|neet|cat|cuet)\b|\bno\s+entrance\b/,
    onlineMode: /\bonline\b|\bdistance\b|\bdeb\b/,
    govtPreference: /\b(govt|government|public)\b/,
    diplomaLateral: /\bafter\s+diploma\b|\blateral\s+entry\b/,
    codingDomain: /\b(coding|software|computer field|tech field|it field|programming|ai|data science)\b/,
    counsellorReq: /\b(counsellor|counselor|human|call|callback|talk to someone|speak with)\b/,
    scholarship: /\b(scholarship|loan|fee waiver|tfws|nsp|vidyalaxmi|financial aid)\b/,
    documents: /\b(document|documents|certificate|abc id|apaar|obc|ews|gap)\b/
  };

  function createSessionState() {
    return {
      activeCourse: null,
      activeCoursesPair: [],
      activeCollege: null,
      activeCollegesPair: [],
      activeInstitutionGroup: null,
      activeExam: null,
      activeLocation: null,
      activeLevel: null,
      activeTopic: null,
      lastShownRoutes: [],
      askedFollowUpKeys: new Set()
    };
  }

  let defaultSessionState = createSessionState();

  function extractEntities(norm, kb, rawText) {
    const courses = [];
    for (const c of COURSE_DICT) {
      if (c.re.test(norm)) {
        if (c.key === 'mba' && courses.some(x => x.key === 'online_mba')) continue;
        if (c.key === 'bba' && courses.some(x => x.key === 'online_bba')) continue;
        if (c.key === 'bca' && courses.some(x => x.key === 'online_bca')) continue;
        if (c.key === 'mca' && courses.some(x => x.key === 'online_mca')) continue;
        courses.push(c);
      }
    }

    const exams = [];
    for (const ex of EXAM_DICT) {
      if (ex.re.test(norm) && (!ex.reqCtx || ex.reqCtx.test(norm))) {
        exams.push(ex);
      }
    }

    const institutionGroups = [];
    for (const ig of INST_GROUPS) {
      if (ig.re.test(norm)) institutionGroups.push(ig);
    }

    const matchedColleges = [];
    const cols = kb?.colleges || root.A360_DATA?.colleges || [];
    for (const col of cols) {
      const sh = String(col.short || '').toLowerCase();
      const nm = String(col.name || '').toLowerCase().split('(')[0].trim();
      if ((sh.length >= 3 && new RegExp(`\\b${sh.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(norm)) || (nm.length >= 5 && norm.includes(nm))) {
        if (!matchedColleges.some(x => x.id === col.id)) matchedColleges.push(col);
      }
    }

    const locations = [];
    for (const loc of LOCATION_LIST) {
      if (new RegExp(`\\b${loc.toLowerCase().replace(/\s+/g, '\\s+')}\\b`).test(norm)) {
        if (loc === 'Delhi' && locations.includes('Delhi NCR')) continue;
        locations.push(loc);
      }
    }
    const countries = (kb?.studyAbroad && Array.isArray(kb.studyAbroad) ? kb.studyAbroad : [])
      .filter(co => {
        if (!co?.name) return false;
        const nRe = new RegExp(`\\b${co.name.toLowerCase()}\\b`);
        const sRe = co.slug && co.slug.length >= 2 ? new RegExp(`\\b${co.slug.toLowerCase()}\\b`) : null;
        return nRe.test(norm) || (sRe && sRe.test(norm));
      });
    if (!locations.length && countries.length) {
      locations.push(countries[0].slug === 'uk' ? 'UK' : countries[0].slug === 'usa' ? 'USA' : countries[0].name);
    }

    let academicLevel = null;
    if (/\b(10th|class 10|tenth)\b/.test(norm)) academicLevel = 'Class 10';
    else if (/\b(12th|class 12|twelfth)\b/.test(norm)) academicLevel = 'Class 12';
    else if (/\b(graduation|graduate|pg|postgraduation)\b/.test(norm)) academicLevel = 'Graduation / PG';

    const flags = {};
    for (const [k, re] of Object.entries(TOPIC_FLAGS_RE)) {
      flags[k] = re.test(norm);
    }

    const hasRefPronoun = /\b(this_ref|both_ref)\b/.test(norm) || /^aur\s+/i.test(String(rawText || '').trim());
    const hasBothRef = /\bboth_ref\b/.test(norm);

    return {
      courses,
      exams,
      institutionGroups,
      colleges: matchedColleges,
      locations,
      countries,
      academicLevel,
      flags,
      hasRefPronoun,
      hasBothRef
    };
  }

  function classifyIntents(norm, ents, rawText, state) {
    const scores = new Map();
    const bump = (intent, val) => scores.set(intent, Math.min(0.99, (scores.get(intent) || 0) + val));
    const wordsCount = norm.split(/\s+/).filter(Boolean).length;

    if (/^(hi|hello|hey|namaste|hii+|good morning|good evening)\b/i.test(norm) && wordsCount <= 4) {
      return { primaryIntent: 'greeting', secondaryIntents: [], confidence: 0.95 };
    }

    if (/\b(exam|entrance|which exam|test)\b/.test(norm) || ents.exams.length) bump('entrance_exam', 0.48);
    if (ents.exams.length && /\b(low marks|low score|low rank|marks low|score low|marks कम|low percentile)\b|\bmarks\b.*\b(what do|which)\b/.test(norm)) {
      bump('entrance_exam', 0.45);
    }
    if (/\b(iit|nit|iim|aiims)\b/.test(norm) && /\b(exam|entrance|which|get|admission)\b/.test(norm)) bump('entrance_exam', 0.38);
    if (ents.flags.noEntrance) bump('admission_process', 0.52);

    if (/\b(eligibility|eligible|qualification|criteria|marks|percentage|required|need)\b/.test(norm) || ents.flags.diplomaLateral) {
      bump('eligibility', 0.56);
    }
    if (/\b(admission|process|how .*get|apply|counselling|counseling|cutoff|rounds|when .*admission|dates)\b/.test(norm)) {
      bump('admission_process', 0.52);
    }
    if (/\b(fee|fees|cost|budget|expensive|how much)\b/.test(norm) || ents.flags.scholarship) {
      bump('fees_scholarships', 0.62);
    }
    if (/\b(difference|compare|versus|vs|better)\b/.test(norm)) {
      if (ents.courses.length >= 2 || /\bcourses?\b/.test(norm)) bump('course_comparison', 0.72);
      else if (ents.colleges.length >= 2 || /\bcolleges?\b/.test(norm)) bump('college_comparison', 0.72);
      else bump('course_comparison', 0.45);
    }
    if (/\b(placement|placements|salary|package|job opportunities|worth)\b/.test(norm)) {
      bump('placements_outcomes', 0.50);
    }
    if (/\b(study abroad|abroad|foreign|visa|overseas|ielts)\b/.test(norm) || ents.countries.length) {
      bump('study_abroad', 0.75);
    }
    if (/\b(upsc|ssc|nda|government exam|govt job)\b/.test(norm)) {
      bump('govt_exams', 0.72);
    }
    if (ents.flags.counsellorReq) {
      bump('counselling_assistance', 0.80);
    }
    if (/\b(after\b.*\b(?:10th|12th|class 10|class 12|graduation|diploma)|(?:10th|12th|class 10|class 12|graduation|diploma)\b.*\bafter|which career|career|stream|confused)\b/.test(norm) || (/\bwhat do\b/.test(norm) && /\b(12th|10th|class 12|class 10)\b/.test(norm)) || ents.flags.codingDomain) {
      bump('career_guidance', 0.68);
    }
    if (/\bcolleges?\b|\buniversity\b|\buniversities\b|\binstitutes?\b/.test(norm) || ents.colleges.length || ents.institutionGroups.length) {
      if (ents.colleges.length === 1 && !/\bdifference|compare\b/.test(norm)) bump('college_info', 0.58);
      else if (!/\bdifference|compare\b/.test(norm)) bump('college_info', 0.52);
    }
    if (/\bcolleges?\b|\buniversity\b|\buniversities\b/.test(norm) && /\b(suggest|which|best|top|batao|tell|low fees|affordable|find|list|good|show|open|browse)\b/.test(norm) && !/\bdifference|compare\b/.test(norm)) {
      bump('college_info', 0.30);
    }
    if (ents.courses.length && ents.locations.length && !scores.has('fees_scholarships') && !scores.has('eligibility') && !scores.has('entrance_exam') && !scores.has('course_comparison')) {
      bump('college_info', 0.55);
    }
    if (ents.courses.length && !scores.has('entrance_exam') && !scores.has('course_comparison') && !scores.has('college_info')) {
      bump('course_info', 0.52);
    }
    if (ents.hasRefPronoun) {
      bump('follow_up', 0.55);
    }

    const sorted = Array.from(scores.entries()).sort((a, b) => b[1] - a[1]);
    const top = sorted[0];
    const hasSpecificSubject = ents.courses.length > 0 || ents.exams.length > 0 || ents.colleges.length > 0 || ents.institutionGroups.length > 0 || ents.countries.length > 0 || ents.academicLevel !== null || ents.flags.scholarship || ents.flags.noEntrance || ents.flags.codingDomain || ents.flags.counsellorReq;
    const hasSessionSubject = Boolean(state && (state.activeCourse || state.activeCollege || state.activeInstitutionGroup || state.activeExam || (state.activeCoursesPair && state.activeCoursesPair.length >= 2)));

    const isTinyVague = (wordsCount <= 4 && !hasSpecificSubject && !ents.hasRefPronoun && !hasSessionSubject)
      || /^(best course|what do|which college|this_ref .*show|about this_ref)$/i.test(norm);

    if (isTinyVague || !top || top[1] < 0.42) {
      return {
        primaryIntent: 'ambiguous',
        secondaryIntents: sorted.slice(0, 2).map(x => x[0]),
        confidence: top ? Math.min(0.40, top[1]) : 0.20
      };
    }

    return {
      primaryIntent: top[0],
      secondaryIntents: sorted.slice(1, 3).map(x => x[0]),
      confidence: Math.min(0.98, Math.max(0.55, top[1]))
    };
  }

  function resolveContext(state, intents, ents) {
    const resolved = {
      course: ents.courses[0] || null,
      coursesPair: ents.courses.length >= 2 ? ents.courses.slice(0, 2) : [],
      college: ents.colleges[0] || null,
      collegesPair: ents.colleges.length >= 2 ? ents.colleges.slice(0, 2) : [],
      institutionGroup: ents.institutionGroups[0] || null,
      exam: ents.exams[0] || null,
      location: ents.locations[0] || null,
      level: ents.academicLevel || null,
      usedFollowUpContext: false
    };

    const switchedTopic = ents.courses.length > 0 || ents.colleges.length > 0 || ents.institutionGroups.length > 0 || ents.exams.length > 0 || ents.countries.length > 0;
    const isCompareWithActiveCourse = intents.primaryIntent === 'course_comparison' && ents.courses.length === 1 && Boolean(state.activeCourse) && state.activeCourse.key !== ents.courses[0].key;

    const isFollowUpCue = intents.primaryIntent === 'follow_up'
      || ents.hasRefPronoun
      || isCompareWithActiveCourse
      || (!switchedTopic && !ents.flags.noEntrance && !ents.flags.scholarship && (
        intents.primaryIntent === 'fees_scholarships'
        || intents.primaryIntent === 'eligibility'
        || intents.primaryIntent === 'admission_process'
        || intents.primaryIntent === 'placements_outcomes'
        || resolved.location !== null
      ));

    if (isFollowUpCue) {
      if (ents.hasBothRef && state.activeCoursesPair.length >= 2) {
        resolved.coursesPair = state.activeCoursesPair;
        resolved.usedFollowUpContext = true;
      } else if (isCompareWithActiveCourse) {
        resolved.coursesPair = [state.activeCourse, ents.courses[0]];
        state.activeCoursesPair = resolved.coursesPair;
        resolved.usedFollowUpContext = true;
      } else if (ents.hasBothRef && state.activeCollegesPair.length >= 2) {
        resolved.collegesPair = state.activeCollegesPair;
        resolved.usedFollowUpContext = true;
      }
      if (!switchedTopic) {
        if (!resolved.course && state.activeCourse) { resolved.course = state.activeCourse; resolved.usedFollowUpContext = true; }
        if (!resolved.college && state.activeCollege) { resolved.college = state.activeCollege; resolved.usedFollowUpContext = true; }
        if (!resolved.institutionGroup && state.activeInstitutionGroup) { resolved.institutionGroup = state.activeInstitutionGroup; resolved.usedFollowUpContext = true; }
        if (!resolved.exam && state.activeExam) { resolved.exam = state.activeExam; resolved.usedFollowUpContext = true; }
        if (!resolved.location && state.activeLocation && !ents.locations.length) { resolved.location = state.activeLocation; }
      }
    }

    // Isolate topic switches cleanly so stale entities (e.g. IIT/JEE) never leak into a new topic (e.g. BBA)
    if (switchedTopic && !isCompareWithActiveCourse) {
      if (!ents.courses.length) state.activeCourse = null;
      if (!ents.colleges.length) state.activeCollege = null;
      if (!ents.institutionGroups.length) state.activeInstitutionGroup = null;
      if (!ents.exams.length) state.activeExam = null;
      if (ents.courses.length < 2) state.activeCoursesPair = [];
      if (ents.colleges.length < 2) state.activeCollegesPair = [];
      if (!ents.locations.length) state.activeLocation = null;
    }

    // Update ephemeral session state cleanly on concrete entity mention
    if (ents.courses.length >= 2) state.activeCoursesPair = ents.courses.slice(0, 2);
    if (ents.colleges.length >= 2) state.activeCollegesPair = ents.colleges.slice(0, 2);
    if (ents.courses.length) {
      state.activeCourse = ents.courses[0];
      state.activeCollege = null;
      state.activeInstitutionGroup = null;
    }
    if (ents.colleges.length) state.activeCollege = ents.colleges[0];
    if (ents.institutionGroups.length) state.activeInstitutionGroup = ents.institutionGroups[0];
    if (ents.exams.length) state.activeExam = ents.exams[0];
    if (ents.locations.length) state.activeLocation = ents.locations[0];
    if (ents.academicLevel) state.activeLevel = ents.academicLevel;

    // Resolve follow_up into concrete target intent
    let effectiveIntent = intents.primaryIntent;
    if (ents.hasBothRef && resolved.coursesPair.length >= 2) {
      effectiveIntent = 'course_comparison';
    } else if (effectiveIntent === 'follow_up') {
      if (ents.hasBothRef && resolved.coursesPair.length >= 2) effectiveIntent = 'course_comparison';
      else if (ents.hasBothRef && resolved.collegesPair.length >= 2) effectiveIntent = 'college_comparison';
      else if (resolved.location && (resolved.course || resolved.exam)) effectiveIntent = 'college_info';
      else if (intents.secondaryIntents.length) effectiveIntent = intents.secondaryIntents[0];
      else effectiveIntent = 'general_edu';
    }

    const stillMissingSubject = isFollowUpCue
      && !resolved.course && !resolved.college && !resolved.institutionGroup && !resolved.exam && !resolved.coursesPair.length && !resolved.collegesPair.length && !resolved.location && !ents.flags.scholarship && !ents.flags.noEntrance;

    if (stillMissingSubject || intents.primaryIntent === 'ambiguous') {
      effectiveIntent = 'ambiguous';
    }

    return { resolved, effectiveIntent };
  }

  function retrieveWebsiteLinks(routeIndex, resolved, effectiveIntent, ents, base) {
    const routes = Array.isArray(routeIndex?.routes) ? routeIndex.routes : [];
    const scored = [];
    const courseLabel = resolved.course?.label?.toLowerCase() || '';
    const examName = resolved.exam?.name?.toLowerCase() || '';
    const locName = resolved.location?.toLowerCase() || '';
    const colSlug = resolved.college?.slug || '';

    for (const r of routes) {
      let score = 0;
      const rTopics = (r.topics || []).map(x => x.toLowerCase());
      const rCourses = (r.courses || []).join(' ').toLowerCase();
      const rExams = (r.exams || []).join(' ').toLowerCase();
      const rUnis = (r.universities || []).join(' ').toLowerCase();
      const rLocs = (r.locations || []).join(' ').toLowerCase();
      const rKw = (r.keywords || []).join(' ').toLowerCase();

      if (colSlug && r.url === `colleges/${colSlug}/`) score += 50;
      if (resolved.course?.hubSlug && r.url === `courses/${resolved.course.hubSlug}/`) score += 45;
      if (courseLabel && (rCourses.includes(courseLabel) || rKw.includes(courseLabel))) score += 20;
      if (examName && (rExams.includes(examName.split(' ')[0]) || rKw.includes(examName.split(' ')[0]))) score += 28;
      if (resolved.institutionGroup && rUnis.includes(resolved.institutionGroup.key)) score += 35;
      if (resolved.institutionGroup && ['iit', 'nit', 'iiit'].includes(resolved.institutionGroup.key) && r.url === 'engineering-counselling/') score += 45;
      if (locName && (rLocs.includes(locName) || rKw.includes(locName))) score += 15;
      if (rTopics.includes(effectiveIntent)) score += 18;
      if (ents.flags.scholarship && r.url === 'scholarships-education-loans/') score += 55;
      if ((ents.flags.onlineMode || /online_/i.test(resolved.course?.key || '')) && r.url === 'online-degrees.html') score += 60;
      if (ents.flags.noEntrance && (r.url === 'live-forms.html' || r.url === 'cuet-ug-counselling/' || r.url === 'courses.html')) score += 25;
      if ((effectiveIntent === 'college_comparison' || (resolved.collegesPair?.length >= 2)) && r.url === 'compare-colleges/') score += 55;
      if (effectiveIntent === 'course_comparison' && r.url === 'courses/bba-bca/') score += 30;
      if (effectiveIntent === 'career_guidance' && r.url === 'courses.html') score += 35;
      if (ents.flags.counsellorReq && (r.url === 'contact.html' || r.url === 'admissions.html')) score += 45;
      if (ents.countries.length && r.url === `study-abroad/${ents.countries[0].slug}/`) score += 65;

      if (score >= 18) scored.push({ route: r, score });
    }

    scored.sort((a, b) => b.score - a.score);
    const links = [];
    const seenUrls = new Set();
    for (const item of scored) {
      if (seenUrls.has(item.route.url)) continue;
      seenUrls.add(item.route.url);
      links.push({
        href: `${base}${item.route.url}`,
        label: `${item.route.title.split(':')[0].slice(0, 42)} →`,
        rawUrl: item.route.url
      });
      if (links.length >= 3) break;
    }

    // Location shortcut to filtered college directory if user asked for colleges in a specific city
    if (resolved.location && (effectiveIntent === 'college_info' || effectiveIntent === 'fees_scholarships')) {
      const dirHref = `${base}colleges.html?city=${encodeURIComponent(resolved.location)}${resolved.course ? `&q=${encodeURIComponent(resolved.course.label)}` : ''}`;
      if (!links.some(l => l.href === dirHref)) {
        links.unshift({ href: dirHref, label: `${resolved.course ? `${resolved.course.label} ` : ''}Colleges in ${resolved.location} →`, rawUrl: 'colleges.html' });
      }
    }

    return links.slice(0, 3);
  }

  function formatCourseComparisonData(pair, kb) {
    const progs = kb?.courses || root.A360_DATA?.programmes || [];
    const findProg = (c) => progs.find(p => p.slug === c.hubSlug && p.title.toLowerCase().includes(c.label.toLowerCase().split(' ')[0])) || progs.find(p => p.title.toLowerCase().includes(c.label.toLowerCase()));
    const pA = findProg(pair[0]);
    const pB = findProg(pair[1]);
    return { pA, pB };
  }

  function generateDynamicFollowUps(replyLang, effectiveIntent, resolved, ents, state) {
    const cLabel = resolved.course?.label || '';
    const igLabel = resolved.institutionGroup?.label || '';
    const exLabel = resolved.exam?.name || '';
    const colLabel = resolved.college?.short || '';
    let pool = [];

    if (effectiveIntent === 'ambiguous') {
      pool = replyLang === 'hi'
        ? [
          { key: 'fu_12', label: '12वीं के बाद बेस्ट कोर्स कौन से हैं?', prompt: 'बारहवीं के बाद कौन सा कोर्स करना चाहिए?' },
          { key: 'fu_col', label: 'दिल्ली NCR में अच्छे कॉलेज दिखाएं', prompt: 'Delhi NCR mein ache colleges kaunse hain?' },
          { key: 'fu_fee', label: 'कम फीस और छात्रवृत्ति विकल्प', prompt: 'छात्रवृत्ति कैसे प्राप्त करें?' },
          { key: 'fu_cns', label: 'काउंसलर से सही दिशा समझनी है', prompt: 'Mujhe career aur college shortlist ke liye counsellor se baat karni hai' }
        ]
        : replyLang === 'hinglish'
          ? [
            { key: 'fu_12', label: '12th ke baad kya karu?', prompt: '12th ke baad kya karu?' },
            { key: 'fu_bba', label: 'BBA vs BCA mein difference kya hai?', prompt: 'bba aur bca me kya fark hai' },
            { key: 'fu_iit', label: 'IIT ke liye konsa exam dena hota hai?', prompt: 'IIT ke liye konsa exam dena hota hai?' },
            { key: 'fu_noex', label: 'Bina entrance exam admission kaise milta hai?', prompt: 'Bina exam ke admission mil skta hai?' }
          ]
          : [
            { key: 'fu_12', label: 'Best courses after Class 12', prompt: 'What can I do after Class 12?' },
            { key: 'fu_iit', label: 'Exam required for IITs', prompt: 'Which entrance exam is required for IIT?' },
            { key: 'fu_om', label: 'Is an Online MBA worth it?', prompt: 'Is an online MBA worth it?' },
            { key: 'fu_sch', label: 'Scholarships & low-fee options', prompt: 'What scholarships and education loans are available?' }
          ];
      return pool.slice(0, 4);
    }

    if (igLabel === 'IIT') {
      pool = replyLang === 'hinglish'
        ? [
          { key: 'iit_diff', label: 'JEE Main aur JEE Advanced me kya fark hai?', prompt: 'JEE Main aur JEE Advanced mein kya difference hai?' },
          { key: 'iit_elg', label: 'IIT ke liye eligibility kya hai?', prompt: 'IIT ke liye eligibility kya hai?' },
          { key: 'iit_qual', label: 'JEE Advanced ke liye kaise qualify karein?', prompt: 'JEE Advanced ke liye kaise qualify karein?' },
          { key: 'iit_proc', label: 'IIT mein B.Tech admission ka process kya hai?', prompt: 'IIT mein B.Tech admission ka process kya hai?' }
        ]
        : [
          { key: 'iit_diff', label: 'JEE Main vs JEE Advanced difference', prompt: 'What is the difference between JEE Main and JEE Advanced?' },
          { key: 'iit_elg', label: 'IIT Class 12 75% eligibility rule', prompt: 'What is the eligibility criteria for IIT B.Tech admission?' },
          { key: 'iit_fees', label: 'IIT fees & tuition waivers', prompt: 'How much are IIT B.Tech fees and available waivers?' },
          { key: 'iit_josaa', label: 'How JoSAA counselling works', prompt: 'How does JoSAA counselling for IIT and NIT work?' }
        ];
    } else if (cLabel === 'Online MBA' || cLabel === 'Online BBA' || cLabel === 'Online BCA' || ents.flags.onlineMode) {
      const deg = cLabel || 'Online MBA';
      pool = [
        { key: 'om_rec', label: `${deg} ki recognition kaise check karein?`, prompt: `${deg} ki UGC-DEB recognition kaise check karein?` },
        { key: 'om_fee', label: `${deg} ki fees kitni hoti hai?`, prompt: `${deg} ki fees kitni lagti hai?` },
        { key: 'om_reg', label: `${deg} aur regular degree me difference?`, prompt: `${deg} aur regular MBA mein kya fark hai?` },
        { key: 'om_car', label: `${deg} ke baad career scope kya hai?`, prompt: `${deg} ke baad placement aur career opportunities kya hain?` }
      ];
    } else if (cLabel) {
      pool = replyLang === 'hi'
        ? [
          { key: 'c_elg', label: `${cLabel} के लिए योग्यता क्या चाहिए?`, prompt: `${cLabel} के लिए क्या योग्यता चाहिए?` },
          { key: 'c_fee', label: `${cLabel} की फीस कितनी होती है?`, prompt: `${cLabel} की फीस कितनी लगती है?` },
          { key: 'c_ex', label: `${cLabel} के लिए कौन सा एग्जाम देना होता है?`, prompt: `${cLabel} के लिए कौन सा प्रवेश परीक्षा देना होता है?` },
          { key: 'c_col', label: `${cLabel} के लिए दिल्ली में कॉलेज विकल्प`, prompt: `${cLabel} के लिए दिल्ली में कौन से कॉलेज हैं?` }
        ]
        : replyLang === 'hinglish'
          ? [
            { key: 'c_elg', label: `${cLabel} ke liye eligibility kya hai?`, prompt: `${cLabel} ke liye eligibility kya hai?` },
            { key: 'c_fee', label: `Iski fees kitni lagti hai?`, prompt: `${cLabel} ki fees kitni hoti hai?` },
            { key: 'c_car', label: `${cLabel} ke baad career options kya hain?`, prompt: `${cLabel} ke baad career options kya hain?` },
            { key: 'c_alt', label: cLabel === 'BBA' ? 'BBA aur BCA mein kya fark hai?' : `${cLabel} ke best colleges kaise choose karein?`, prompt: cLabel === 'BBA' ? 'BBA aur BCA mein kya fark hai?' : `${cLabel} ke best colleges kaunse hain?` }
          ]
          : [
            { key: 'c_elg', label: `Eligibility for ${cLabel}`, prompt: `What is the eligibility criteria for ${cLabel}?` },
            { key: 'c_fee', label: `Typical fees for ${cLabel}`, prompt: `How much does ${cLabel} cost per year?` },
            { key: 'c_ex', label: `Entrance exams for ${cLabel}`, prompt: `Which entrance exams are accepted for ${cLabel}?` },
            { key: 'c_col', label: `Compare colleges for ${cLabel}`, prompt: `Which colleges offer ${cLabel} with verified fees?` }
          ];
    } else if (exLabel) {
      pool = [
        { key: 'e_col', label: `${exLabel} se kaunse colleges milte hain?`, prompt: `${exLabel} se konse colleges mil skte hain?` },
        { key: 'e_elg', label: `${exLabel} ki eligibility & dates?`, prompt: `${exLabel} ki eligibility aur exam date kya hai?` },
        { key: 'e_low', label: `Kam score hone par backup options?`, prompt: `${exLabel} mein low score hone par backup admission options kya hain?` },
        { key: 'e_cns', label: `Counselling preference list guidance`, prompt: `${exLabel} counselling choice filling mein help chahiye` }
      ];
    } else if (colLabel) {
      pool = [
        { key: 'cl_fee', label: `${colLabel} ki total 4-year fees?`, prompt: `${colLabel} ki annual aur total fees kitni hai?` },
        { key: 'cl_ex', label: `${colLabel} kaunse exams accept karta hai?`, prompt: `${colLabel} mein admission ke liye konsa exam chahiye?` },
        { key: 'cl_elg', label: `${colLabel} eligibility criteria?`, prompt: `${colLabel} ki eligibility kya hai?` },
        { key: 'cl_cmp', label: `Peer colleges ke saath compare karein`, prompt: `${colLabel} ko similar colleges se compare kaise karein?` }
      ];
    } else {
      pool = [
        { key: 'g_12', label: '12th ke baad top career tracks', prompt: 'What can I do after Class 12?' },
        { key: 'g_noex', label: 'Admission without entrance exam', prompt: 'Bina entrance exam ke admission mil sakta hai?' },
        { key: 'g_sch', label: 'Scholarships & education loans', prompt: 'Scholarship ke liye kaise apply karein?' },
        { key: 'g_col', label: 'Browse colleges by city & budget', prompt: 'Delhi NCR mein ache colleges dikhao' }
      ];
    }

    const filtered = pool.filter(item => !state.askedFollowUpKeys.has(item.key));
    const result = (filtered.length >= 4 ? filtered : pool).slice(0, 4);
    return result;
  }

  function handleTurn(rawText, ctx = {}) {
    const kb = ctx.kb || {
      colleges: root.A360_DATA?.colleges || [],
      courses: root.A360_DATA?.programmes || [],
      exams: root.A360_DATA?.exams || [],
      studyAbroad: root.A360_DATA?.studyAbroad || []
    };
    const routeIndex = ctx.routeIndex || null;
    const base = ctx.base || '';
    const state = ctx.state || defaultSessionState;

    const { lang, replyLang } = detectLanguage(rawText);
    const normalized = normalizeQuery(rawText);
    const ents = extractEntities(normalized, kb, rawText);
    const intents = classifyIntents(normalized, ents, rawText, state);
    const { resolved, effectiveIntent } = resolveContext(state, intents, ents);

    let directAnswer = '';
    let explanation = [];
    let offerCounsellor = false;

    const say = (en, hg, hi) => (replyLang === 'hi' ? hi : replyLang === 'hinglish' ? hg : en);

    // Track if same question aspect asked previously for dynamic chips
    state.askedFollowUpKeys.add(`${effectiveIntent}:${resolved.course?.key || resolved.exam?.id || resolved.institutionGroup?.key || 'gen'}`);

    /* ===== COMPOSE ACCURATE ANSWER FROM WEBSITE DATA & DOMAIN FACTS ===== */
    if (effectiveIntent === 'greeting') {
      directAnswer = say(
        'Hi! I am Ollie, your Admission-360 student companion. Ask me about courses, colleges, fees, entrance exams, or study abroad in English, Hindi, or Hinglish.',
        'Namaste! Main Ollie hoon — aapka Admission-360 student companion. Aap mujhse course, college, fees, entrance exams ya study abroad ke baare mein English, Hinglish ya Hindi mein kuch bhi poochh sakte hain.',
        'नमस्ते! मैं Ollie हूँ, आपका Admission-360 छात्र साथी। आप मुझसे कोर्स, कॉलेज, फीस, प्रवेश परीक्षाओं या विदेश में पढ़ाई के बारे में हिंदी, हिंग्लिश या अंग्रेज़ी में पूछ सकते हैं।'
      );
    } else if (effectiveIntent === 'ambiguous') {
      directAnswer = say(
        'I want to make sure I answer what you actually need — could you clarify slightly?',
        'Main chahta hoon ki aapko bilkul sahi aur exact jawab doon — bas ek chhoti si clarity batao:',
        'मैं आपको बिल्कुल सही जानकारी देना चाहता हूँ — कृपया थोड़ा सा स्पष्ट करें:'
      );
      explanation.push(say(
        'Are you asking about Class 12 / graduation course selection, a specific exam (JEE/NEET/CUET/CAT), college fees, or comparing two options?',
        'Kya aap Class 10/12 ke baad course choose karne, kisi exam (JEE/NEET/CUET/CAT), college fees, ya kisi khaas degree ke baare mein puchh rahe ho?',
        'क्या आप 12वीं के बाद कोर्स चुनने, किसी प्रवेश परीक्षा (JEE/NEET/CUET/CAT), कॉलेज फीस, या किसी विश्वविद्यालय के बारे में पूछ रहे हैं?'
      ));
    }

    // 1. Specific Institution Group (e.g. IITs, IIMs, AIIMS, NITs, DU/CUET)
    else if (resolved.institutionGroup && !resolved.college) {
      const ig = resolved.institutionGroup;
      if (ig.key === 'iit') {
        const jeeEx = (kb.exams || []).find(e => e.id === 'jee');
        if (intents.secondaryIntents.includes('eligibility') || effectiveIntent === 'eligibility') {
          directAnswer = say(
            'For IIT B.Tech admission, you must qualify JEE Main, finish in the top rank bracket eligible for JEE Advanced, and meet the Class 12 PCM board requirement (75% aggregate or top 20 percentile of your board; 65% for SC/ST per official JoSAA/JEE Advanced rules).',
            'IIT mein B.Tech admission ke liye pehle JEE Main clear karna hota hai, phir JEE Advanced qualify karna zaroori hai — aur Class 12 PCM mein kam se kam 75% aggregate (SC/ST ke liye 65%) ya apne board ke top 20 percentile mein hona hota hai.',
            'आईआईटी (IIT) में बी.टेक प्रवेश के लिए पहले JEE Main और फिर JEE Advanced परीक्षा पास करनी होती है, साथ ही 12वीं (PCM) में 75% अंक (SC/ST के लिए 65%) या बोर्ड के टॉप 20 परसेंटाइल में होना आवश्यक है।'
          );
        } else if (effectiveIntent === 'fees_scholarships') {
          const iitCols = (kb.colleges || []).filter(c => /^iit/i.test(c.id)).slice(0, 3);
          directAnswer = say(
            `IIT UG B.Tech tuition & institutional charges sit around ${iitCols[0]?.fees || '₹2.20L–₹2.82L / yr'} for General/OBC students, with 100% tuition waivers for SC/ST/PwD and low-income families.`,
            `IITs mein General/OBC B.Tech annual tuition & charges approx. ₹2.20L–₹2.85L/yr ke aas-paas hote hain — SC/ST/PwD aur ₹1L se kam family income par 100% tuition fee waiver milta hai.`,
            'आईआईटी में बी.टेक की वार्षिक फीस लगभग ₹2.20–2.85 लाख प्रति वर्ष होती है, और SC/ST/PwD तथा कम आय वर्ग के छात्रों को ट्यूशन फीस में पूरी छूट मिलती है।'
          );
        } else {
          directAnswer = say(
            'To enter an IIT for B.Tech, you must clear two exams: first JEE Main (NTA), and then qualify JEE Advanced, followed by centralized JoSAA seat allotment.',
            'IIT mein B.Tech admission ke liye 2 exams dene hote hain: pehle JEE Main (NTA), aur usme qualify karne ke baad JEE Advanced. Final seat JoSAA counselling se milti hai.',
            'आईआईटी (IIT) में बी.टेक प्रवेश के लिए दो परीक्षाएँ देनी होती हैं: पहले JEE Main (NTA), और उसमें सफल होने के बाद JEE Advanced। सीट आवंटन JoSAA काउंसलिंग के माध्यम से होता है।'
          );
        }
        explanation.push(say(
          'Postgraduate M.Tech seats at IITs accept GATE scores, and MBA/Design routes use CAT/UCEED respectively.',
          'Agar M.Tech dekh rahe ho toh GATE exam hota hai; agar 12th ke baad B.Tech CSE jaise branch chahiye toh JEE Advanced mein high AIR (top brackets) zaroori hoti hai.',
          'एम.टेक (M.Tech) के लिए GATE परीक्षा और डिज़ाइन (B.Des) के लिए UCEED परीक्षा होती है।'
        ));
        if (jeeEx) explanation.push(say(`Admission-360 Exam Calendar (${jeeEx.name}): ${jeeEx.date}.`, `Verified Calendar (${jeeEx.name}): ${jeeEx.date}.`, `आधिकारिक कैलेंडर (${jeeEx.name}): ${jeeEx.date}।`));
      } else if (ig.key === 'nit' || ig.key === 'iiit') {
        directAnswer = say(
          `Admissions to ${ig.label} B.Tech seats happen through JEE Main scores and JoSAA / CSAB centralized counselling (Class 12 PCM required).`,
          `${ig.label} mein B.Tech admission JEE Main rank ke basis par JoSAA aur CSAB counselling ke through hota hai (JEE Advanced ki zaroorat nahi hoti).`,
          `${ig.label} में बी.टेक प्रवेश JEE Main रैंक और JoSAA/CSAB काउंसलिंग के आधार पर होता है।`
        );
      } else if (ig.key === 'iim') {
        directAnswer = say(
          'IIM MBA admissions primarily require the CAT exam alongside GD-PI / WAT and Bachelor’s degree eligibility (50%+; 45% reserved).',
          'IIMs mein MBA ke liye CAT exam sabse main gateway hai, jiske baad WAT / Personal Interview aur past academics dekhe jaate hain.',
          'आईआईएम (IIM) में एमबीए प्रवेश के लिए मुख्य रूप से CAT परीक्षा और उसके बाद इंटरव्यू राउंड होता है।'
        );
      } else if (ig.key === 'aiims') {
        directAnswer = say(
          'AIIMS MBBS admissions across India are filled 100% through NEET UG scores via centralized MCC counselling.',
          'AIIMS mein MBBS admission sirf NEET UG score aur MCC central counselling ke through hota hai — koi alag exam nahi hai.',
          'एम्स (AIIMS) में एमबीबीएस प्रवेश केवल NEET UG और MCC काउंसलिंग के माध्यम से होता है।'
        );
      } else if (ig.key === 'nlu') {
        directAnswer = say(
          'Admissions to 24 National Law Universities (NLUs) for 5-year BA LLB/BBA LLB run through CLAT (NLU Delhi uses AILET).',
          'National Law Universities (NLUs) mein 5-year BA LLB admission CLAT exam ke through hota hai (sirf NLU Delhi apna AILET leta hai).',
          'नेशनल लॉ यूनिवर्सिटी (NLU) में प्रवेश के लिए CLAT (और NLU दिल्ली के लिए AILET) परीक्षा देनी होती है।'
        );
      } else {
        directAnswer = say(
          'Central Universities like Delhi University (DU) and BHU admit UG students strictly through CUET UG domain/language scores on their respective CSAS portals.',
          'Delhi University (DU), BHU aur Central Universities mein UG admissions CUET UG score ke through hote hain — subject mapping Class 12 subjects se match honi chahiye.',
          'डीयू (DU), बीएचयू (BHU) और केंद्रीय विश्वविद्यालयों में स्नातक प्रवेश CUET UG परीक्षा के अंकों के आधार पर होता है।'
        );
      }
    }

    // 2. Two-Course Comparison (e.g., BBA vs BCA)
    else if (effectiveIntent === 'course_comparison' && resolved.coursesPair.length >= 2) {
      const [cA, cB] = resolved.coursesPair;
      const { pA, pB } = formatCourseComparisonData([cA, cB], kb);
      directAnswer = say(
        `${cA.label} vs ${cB.label}: Choose ${cA.label} for its core track (${pA?.stream || cA.label}) and ${cB.label} for ${pB?.stream || cB.label}.`,
        `${cA.label} aur ${cB.label} do alag career directions hain: ${cA.label} zyada ${cA.label.includes('BBA') ? 'business, management aur marketing' : (cA.label.includes('Online') ? 'flexible self-paced study' : cA.label)} par focus karta hai, jabki ${cB.label} ${cB.label.includes('BCA') ? 'coding, software apps aur IT systems' : (cB.label.includes('Regular') || !cB.label.includes('Online') ? 'in-person campus networking' : cB.label)} par.`,
        `${cA.label} और ${cB.label} दोनों के उद्देश्य अलग हैं: ${cA.label} (${pA?.stream || cA.label}) पर केंद्रित है जबकि ${cB.label} (${pB?.stream || cB.label}) पर।`
      );
      if (pA) explanation.push(`${cA.label}: ${pA.duration} | Eligibility: ${pA.eligibility} | Fees: ${pA.feeRange}`);
      if (pB) explanation.push(`${cB.label}: ${pB.duration} | Eligibility: ${pB.eligibility} | Fees: ${pB.feeRange}`);
    }

    // 2b. Two-Exam Comparison (e.g., JEE Main vs JEE Advanced)
    else if (ents.exams.length >= 2 && (/\b(difference|compare|vs|versus|better)\b/.test(normalized) || effectiveIntent === 'course_comparison')) {
      const hasJeePair = ents.exams.some(e => e.id === 'jee') && ents.exams.some(e => e.id === 'jee-adv');
      if (hasJeePair) {
        directAnswer = say(
          'JEE Main (conducted by NTA) is Stage 1 for admission to NITs, IIITs, and CFTIs, whereas JEE Advanced is Stage 2 exclusively for admission to the 23 IITs.',
          'JEE Main (NTA) Stage 1 exam hai jisse NITs, IIITs aur GFTIs mein admission milta hai — jabki JEE Advanced Stage 2 exam hai jo sirf 23 IITs ke liye hota hai.',
          'JEE Main (NTA) पहला चरण है जिससे NIT, IIIT और CFTI में प्रवेश मिलता है, जबकि JEE Advanced दूसरा चरण है जो केवल 23 IITs में प्रवेश के लिए होता है।'
        );
        explanation.push(say(
          'Only the top ~2,50,000 JEE Main qualifiers (across categories) become eligible to write JEE Advanced (max 2 attempts in 2 consecutive years; IIT seat allotment also requires 75% Class 12 PCM boards or top 20 percentile, 65% for SC/ST).',
          'Qualification rule: JEE Main ke top ~2,50,000 candidates hi JEE Advanced de sakte hain (max 2 consecutive years mein 2 attempts). IIT seat ke liye Class 12 PCM mein 75% marks (SC/ST ke liye 65%) ya board top 20 percentile zaroori hota hai.',
          'पात्रता: JEE Main के शीर्ष ~2,50,000 अभ्यर्थी ही JEE Advanced दे सकते हैं (अधिकतम 2 लगातार प्रयास), और IIT सीट के लिए 12वीं PCM में 75% (SC/ST 65%) आवश्यक है।'
        ));
      } else {
        const [eA, eB] = ents.exams;
        const dA = (kb.exams || []).find(x => x.name.toLowerCase().includes(eA.name.split(' ')[0].toLowerCase()));
        const dB = (kb.exams || []).find(x => x.name.toLowerCase().includes(eB.name.split(' ')[0].toLowerCase()));
        directAnswer = say(
          `${eA.name} vs ${eB.name}: ${eA.name} (${dA?.purpose || 'national admission test'}) vs ${eB.name} (${dB?.purpose || 'university/programme admission test'}).`,
          `${eA.name} aur ${eB.name} alag admission gateways hain: ${eA.name} (${dA?.eligibility || 'check qualifying criteria'}) jabki ${eB.name} (${dB?.eligibility || 'check qualifying criteria'}).`,
          `${eA.name} और ${eB.name} दो अलग प्रवेश परीक्षाएँ हैं: ${eA.name} (${dA?.eligibility || ''}) तथा ${eB.name} (${dB?.eligibility || ''})।`
        );
      }
    }

    // 3. No Entrance Exam / Direct Admission Queries
    else if (ents.flags.noEntrance && !resolved.institutionGroup) {
      directAnswer = say(
        'Yes — you can get admission without an entrance exam in several private, state, and deemed universities based on Class 12 / Graduation merit, though IITs, NITs, AIIMS, and NLUs strictly require national entrance ranks.',
        'Haan, bina entrance exam ke bhi kai UGC-approved private aur deemed universities mein Class 12 board merit se admission mil sakta hai (jaise BBA, BCA, B.Com, aur kuch B.Tech institutional merit seats). Lekin IITs, NITs, AIIMS, DU (CUET) aur NLUs bina entrance rank ke nahi milte.',
        'हाँ, कई यूजीसी-मान्यता प्राप्त प्राइवेट और डीम्ड विश्वविद्यालयों में 12वीं के अंकों (Merit) के आधार पर बिना प्रवेश परीक्षा के दाखिला मिल सकता है, लेकिन IIT, NIT, AIIMS और NLU के लिए प्रवेश परीक्षा अनिवार्य है।'
      );
      explanation.push(say(
        'Safety rule: Never pay "management quota agents" for guaranteed govt/NEET/JEE seats. Apply directly on official .ac.in / .edu.in university portals and verify UGC/AICTE status.',
        'Dhyan rakho: Govt medical/engineering seats mein bina NEET/JEE koi backdoor nahi hota — hamesha direct official university portal se apply karo aur fake agents se bacho.',
        'सावधानी: किसी भी एजेंट के माध्यम से सरकारी/मेडिकल सीट की गारंटी पर भरोसा न करें — केवल आधिकारिक विश्वविद्यालय पोर्टल से ही आवेदन करें।'
      ));
      offerCounsellor = true;
    }

    // 4. Online Degrees (Online MBA / BBA / BCA / MCA)
    else if (ents.flags.onlineMode || /online_/i.test(resolved.course?.key || '')) {
      const onlineCols = (root.A360_DATA?.onlineUniversities || []).slice(0, 3);
      directAnswer = say(
        'An Online MBA or UG degree is worthwhile if you need work flexibility or affordable upskilling — provided the university holds active session-wise UGC-DEB approval and you generate your mandatory DEB-ID.',
        'Online MBA karna working professionals ya flexible/budget study ke liye bilkul sahi ho sakta hai — bas shart yeh hai ki university current session ke liye UGC-DEB approved ho aur aap deb.ugc.ac.in par apni DEB-ID verify karein.',
        'यदि आप नौकरी के साथ पढ़ाई करना चाहते हैं या कम खर्च में डिग्री लेना चाहते हैं, तो ऑनलाइन एमबीए/कोर्स सही विकल्प है — बशर्ते विश्वविद्यालय वर्तमान सत्र के लिए UGC-DEB से मान्यता प्राप्त हो।'
      );
      explanation.push(say(
        `Admission-360 lists ${(root.A360_DATA?.onlineUniversities || []).length || 17} online university providers (e.g., ${onlineCols.map(u => u.name).join(', ')}). Freshers aiming purely for campus placements often prefer regular full-time MBA.`,
        'Agar aap bilkul fresher ho aur top campus placement exposure chahiye, toh regular MBA zyada strong rehta hai; working experience ke saath UGC-DEB Online MBA career growth mein helpful hota hai.',
        'यदि आप फ्रेशर हैं और कैंपस प्लेसमेंट चाहते हैं, तो रेगुलर MBA बेहतर होता है; कार्य अनुभव के साथ ऑनलाइन डिग्री उपयोगी रहती है।'
      ));
    }

    // 5. Exam Queries & Colleges Accessible Through an Exam
    else if (resolved.exam?.id === 'cuet' || (resolved.exam && (!resolved.course || effectiveIntent === 'college_info' || effectiveIntent === 'admission_process'))) {
      const matchingCols = (kb.colleges || []).filter(c => c.exams.toLowerCase().includes(resolved.exam.name.split(' ')[0].toLowerCase())).slice(0, 4);
      const exObj = (kb.exams || []).find(e => e.name.toLowerCase().includes(resolved.exam.name.split(' ')[0].toLowerCase()));
      directAnswer = say(
        `Through ${resolved.exam.name}, you can target ${resolved.exam.id === 'cuet' ? 'Delhi University (DU), BHU, Jamia Millia Islamia, and 250+ Central/State/Private universities' : `participating colleges including ${matchingCols.map(c => c.name).join(', ') || 'national & private institutes'}`}.`,
        `${resolved.exam.name} ke through aap ${resolved.exam.id === 'cuet' ? 'Delhi University (DU), BHU, Jamia aur kai Central/Private universities mein BA, B.Com, BBA, B.Sc aur BCA ke liye apply kar sakte ho' : `${matchingCols.map(c => c.short).join(', ') || 'major colleges'} mein admission ke liye eligible ho jaate ho`}.`,
        `${resolved.exam.name} के माध्यम से आप ${resolved.exam.id === 'cuet' ? 'दिल्ली विश्वविद्यालय (DU), BHU, जामिया और अनेक केंद्रीय/निजी विश्वविद्यालयों में प्रवेश पा सकते हैं' : 'कई प्रमुख विश्वविद्यालयों में प्रवेश के लिए पात्र हो जाते हैं'}।`
      );
      if (exObj) explanation.push(`Calendar & Eligibility (${exObj.name}): ${exObj.date} | ${exObj.eligibility}`);
      if (matchingCols.length) {
        explanation.push(`Directory matches (${matchingCols.length}): ${matchingCols.map(c => `${c.name} (${c.city}) — ${c.fees}`).join(' | ')}`);
      }
    }

    // 6. Specific College Query (all 53 colleges, including location/fees/eligibility/exams)
    else if (resolved.college) {
      const c = resolved.college;
      if (effectiveIntent === 'fees_scholarships') {
        directAnswer = say(
          `${c.name} (${c.city}) lists indicative annual tuition around ${c.fees}. ${c.totalFee || 'Confirm full multi-year fee + hostel charges on the official portal.'}`,
          `${c.name} (${c.city}) ki indicative tuition fees approx. ${c.fees} hai. ${c.totalFee || 'Total cost aur hostel charges official website par confirm karein.'}`,
          `${c.name} (${c.city}) की सांकेतिक वार्षिक ट्यूशन फीस लगभग ${c.fees} है।`
        );
      } else if (effectiveIntent === 'entrance_exam' || effectiveIntent === 'eligibility' || effectiveIntent === 'admission_process') {
        directAnswer = say(
          `${c.name} (${c.type}, ${c.city}) covers ${c.courses} via accepted entrance routes: ${c.exams}.`,
          `${c.name} (${c.city}) mein ${c.courses} ke liye accepted exams hain: ${c.exams}. Final cutoff aur Class 12 marks eligibility official admission portal par check karein.`,
          `${c.name} (${c.city}) में ${c.courses} प्रवेश के लिए मुख्य परीक्षाएँ: ${c.exams} हैं।`
        );
      } else {
        directAnswer = say(
          `${c.name} is a ${c.type} institution in ${c.city}, ${c.state} offering ${c.courses} (Indicative fee: ${c.fees}; Exams: ${c.exams}).`,
          `${c.name} (${c.city}, ${c.state}) ek ${c.type} institution hai jo ${c.courses} offer karta hai. Indicative tuition: ${c.fees} aur accepted exams: ${c.exams}.`,
          `${c.name} (${c.city}, ${c.state}) एक ${c.type} संस्थान है जहाँ ${c.courses} उपलब्ध हैं (सांकेतिक शुल्क: ${c.fees})।`
        );
      }
      explanation.push(`Approvals & Rankings: ${c.accreditation} | NIRF 2025: ${c.nirf2025}. Source status: ${c.verificationStatus}.`);
    }

    // 7. Specific Course + Optional Location / Fees / Eligibility / Exams
    else if (resolved.course || ents.flags.codingDomain) {
      const crs = resolved.course || COURSE_DICT.find(c => c.key === 'btech');
      const progs = kb?.courses || root.A360_DATA?.programmes || [];
      const progObj = progs.find(p => p.slug === crs.hubSlug && p.title.toLowerCase().includes(crs.label.toLowerCase().split(' ')[0]))
        || progs.find(p => p.title.toLowerCase().includes(crs.label.toLowerCase()));
      let colsPool = (kb.colleges || []).filter(c =>
        c.courses.toLowerCase().includes(crs.label.toLowerCase().replace('.', ''))
        || c.courses.toLowerCase().includes(crs.label.toLowerCase())
        || (crs.progKey && c.stream.toLowerCase().includes(crs.key === 'btech' ? 'engineering' : crs.key === 'mbbs' ? 'medical' : crs.key))
      );
      if (resolved.location) {
        const locL = resolved.location.toLowerCase();
        const cityFiltered = colsPool.filter(c => `${c.city} ${c.state} ${c.regionCluster || ''}`.toLowerCase().includes(locL) || (locL === 'delhi' && /delhi|noida|ghaziabad|gurugram/i.test(`${c.city} ${c.state}`)));
        if (cityFiltered.length) colsPool = cityFiltered;
      }

      if (ents.flags.codingDomain && !resolved.course) {
        directAnswer = say(
          'For a career in Computer Science / Coding, your top Indian undergraduate pathways are B.Tech CSE (requires Class 12 PCM + JEE/CET) or BCA / B.Sc CS (open to broader Class 12 streams at many universities).',
          'Computer aur coding field mein jaane ke liye 2 sabse strong pathways hain: (1) B.Tech CSE (Class 12 PCM + JEE Main/State CET ke saath), ya (2) BCA / B.Sc Computer Science (kai universities bina PCM ke bhi leti hain, saath mein coding portfolio build karein).',
          'कंप्यूटर और कोडिंग क्षेत्र में जाने के लिए दो प्रमुख विकल्प हैं: (1) B.Tech CSE (12वीं PCM के बाद JEE/CET से), या (2) BCA / B.Sc कंप्यूटर साइंस।'
        );
      } else if (ents.flags.diplomaLateral) {
        directAnswer = say(
          'Yes — after a 3-year AICTE-approved Polytechnic Diploma, you can enter B.Tech directly into the 2nd year (Lateral Entry) via state engineering counselling tests without repeating Year 1.',
          'Haan! 3-year Polytechnic Diploma ke baad aap Lateral Entry scheme ke through seedhe B.Tech 2nd year mein admission le sakte ho (state lateral entry CET/counselling ke basis par).',
          'जी हाँ, 3 वर्षीय पॉलिटेक्निक डिप्लोमा के बाद आप लेटरल एंट्री (Lateral Entry) के ज़रिए सीधे बी.टेक द्वितीय वर्ष में प्रवेश ले सकते हैं।'
        );
      } else if (effectiveIntent === 'fees_scholarships' && progObj) {
        directAnswer = say(
          `Indicative annual ${crs.label} tuition ranges around ${progObj.feeRange}${resolved.location ? ` (filtering options in ${resolved.location})` : ''} — excluding hostel, mess, and exam fees.`,
          `${crs.label} ki indicative tuition fees ${progObj.feeRange} ke beech rehti hai (govt colleges sabse affordable aur private campuses branch/hostel ke hisaab se zyada).`,
          `${crs.label} की सांकेतिक वार्षिक फीस लगभग ${progObj.feeRange} होती है (सरकारी कॉलेजों में काफी कम होती है)।`
        );
      } else if (effectiveIntent === 'eligibility' && progObj) {
        directAnswer = say(
          `${crs.label} eligibility: ${progObj.eligibility}. Accepted exams: ${progObj.exams}.`,
          `${crs.label} ke liye basic eligibility: ${progObj.eligibility}. Main entrance routes: ${progObj.exams}.`,
          `${crs.label} की पात्रता (Eligibility): ${progObj.eligibility}। प्रमुख परीक्षाएँ: ${progObj.exams}।`
        );
      } else if (effectiveIntent === 'entrance_exam' && progObj) {
        const catCheck = crs.key === 'mba'
          ? 'Yes, CAT is the primary exam for IIMs and top B-schools, though XAT, CMAT, SNAP, NMAT, CUET PG, or university merit interviews also open strong MBA/PGDM colleges.'
          : `Primary entrance exams for ${crs.label} are: ${progObj.exams}.`;
        directAnswer = say(
          catCheck,
          crs.key === 'mba'
            ? 'Top IIMs ke liye CAT zaroori hai, lekin agar aap backup ya other B-schools dekh rahe ho toh XAT, CMAT, NMAT, SNAP, MAT ya CUET PG ke through bhi admission milta hai.'
            : `${crs.label} ke liye main exams hain: ${progObj.exams} (kuch private colleges 10+2 merit/institutional test se bhi admission dete hain).`,
          `${crs.label} के लिए मुख्य प्रवेश परीक्षाएँ: ${progObj.exams} हैं।`
        );
      } else {
        directAnswer = say(
          `${crs.label}${progObj ? ` (${progObj.duration})` : ''} requires ${progObj?.eligibility || 'recognized Class 12 / Graduation qualification'}${resolved.location ? ` — options in ${resolved.location} are listed below` : ''}.`,
          `${crs.label} karne ke liye ${progObj ? `${progObj.duration} ki degree hoti hai. Eligibility: ${progObj.eligibility}` : 'recognized academic qualification chahiye'}. Exams: ${progObj?.exams || 'Merit / Entrance test'}.`,
          `${crs.label} (${progObj?.duration || 'डिग्री'}) के लिए पात्रता: ${progObj?.eligibility || 'मान्यता प्राप्त शैक्षणिक योग्यता'} और परीक्षाएँ: ${progObj?.exams || 'प्रवेश परीक्षा / मेरिट'} हैं।`
        );
      }

      if (colsPool.length) {
        const sample = colsPool.slice(0, 3).map(c => `${c.name} (${c.city}, ${c.fees})`).join(' · ');
        explanation.push(say(
          `Verified Admission-360 college examples${resolved.location ? ` (${resolved.location})` : ''}: ${sample}.`,
          `Admission-360 directory options${resolved.location ? ` (${resolved.location})` : ''}: ${sample}.`,
          `वेबसाइट पर उपलब्ध प्रमुख विकल्प: ${sample}।`
        ));
      }
      if (effectiveIntent === 'college_info' || resolved.location) {
        offerCounsellor = true;
      }
    }

    // 8. Career Guidance / After Class 12 or Class 10
    else if (effectiveIntent === 'career_guidance') {
      if (resolved.level === 'Class 10') {
        directAnswer = say(
          'After Class 10, choose between Science (PCM opens Engineering/Tech, PCB opens MBBS/Healthcare), Commerce (Finance/BBA/CA/B.Com), Humanities (Law/Design/Policy/Psychology), or a 3-year Polytechnic Engineering Diploma.',
          'Class 10 ke baad aapke paas 4 main options hain: Science (PCM engineering/tech ke liye, PCB medical ke liye), Commerce (CA, B.Com, BBA), Humanities (Law, Design, UPSC/Psychology), ya 3-year Polytechnic Diploma.',
          '10वीं के बाद आपके पास 4 मुख्य विकल्प हैं: विज्ञान (PCM/PCB), कॉमर्स, आर्ट्स/मानविकी, या 3 वर्षीय पॉलिटेक्निक डिप्लोमा।'
        );
      } else {
        directAnswer = say(
          'After Class 12, your choices depend on your stream: PCM unlocks B.Tech/B.Arch/BCA/Defence; PCB unlocks MBBS/BDS/B.Pharm/Nursing; and Commerce/Arts open BBA, B.Com (Hons), 5-year BA LLB (CLAT), Design (NIFT/NID), and CUET Central University degrees.',
          '12th ke baad sahi course aapke stream aur interest par depend karta hai:\n• PCM: B.Tech, Architecture, NDA, BCA/Data Science\n• PCB: MBBS, BDS, B.Pharm, Nursing, Allied Health\n• Commerce / Arts / Any Stream: BBA, B.Com (Hons), 5-Yr Law (CLAT), Hotel Management, Design, aur CUET ke through DU/BHU degrees.',
          '12वीं के बाद करियर विकल्प आपकी स्ट्रीम पर निर्भर करते हैं: विज्ञान (PCM) से B.Tech/BCA/NDA, बायोलॉजी (PCB) से MBBS/B.Pharm/Nursing, और कॉमर्स/आर्ट्स से BBA, B.Com, Law (CLAT), Design तथा CUET के माध्यम से केंद्रीय विश्वविद्यालयों के कोर्स किए जा सकते हैं।'
        );
        explanation.push(say(
          'Take it step by step: tell me your Class 12 subjects and budget goal so we can narrow down 2–3 realistic degrees.',
          'Agar aap confused ho toh bas apna 12th stream (PCM/PCB/Commerce/Arts) aur pasand ka subject batao — hum aaraam se 2–3 best tracks shortlist karenge.',
          'यदि आप असमंजस में हैं, तो अपनी 12वीं की स्ट्रीम और रुचि बताएं ताकि हम आपके लिए सही विकल्प चुन सकें।'
        ));
        offerCounsellor = true;
      }
    }

    // 9. Scholarships & Financial Aid
    else if (ents.flags.scholarship || effectiveIntent === 'fees_scholarships') {
      directAnswer = say(
        'Students in India can apply for Central/State scholarships on the National Scholarship Portal (scholarships.gov.in), UP/State Post-Matric & TFWS fee-waiver seats during counselling, and collateral-free education loans via Vidya Lakshmi / PM-Vidyalaxmi.',
        'Scholarships ke liye sabse reliable portals hain: (1) National Scholarship Portal (scholarships.gov.in — Central & State schemes), (2) Counselling ke waqt TFWS (Tuition Fee Waiver) option, aur (3) Vidya Lakshmi / PM-Vidyalaxmi portal (education loans ke liye). Private universities bhi 10+2/JEE merit slabs deti hain.',
        'छात्रवृत्ति के लिए मुख्य आधिकारिक माध्यम हैं: (1) नेशनल स्कॉलरशिप पोर्टल (scholarships.gov.in), (2) काउंसलिंग के दौरान TFWS (Tuition Fee Waiver) सीट विकल्प, और (3) शिक्षा ऋण के लिए विद्या लक्ष्मी / PM-Vidyalaxmi पोर्टल।'
      );
      explanation.push(say(
        'Important check: Private university merit scholarships often require maintaining a fixed CGPA in Year 1–3 — read renewal rules before enrolling.',
        'Zaroori check: Private college scholarships mein Year 2 se minimum CGPA condition hoti hai — admission se pehle renewal rule zaroor padho.',
        'ध्यान दें: निजी विश्वविद्यालयों में छात्रवृत्ति जारी रखने के लिए न्यूनतम CGPA की शर्त हो सकती है — नियमों की पहले जांच करें।'
      ));
    }

    // 10. Study Abroad
    else if (effectiveIntent === 'study_abroad' || ents.countries.length) {
      const co = ents.countries[0];
      directAnswer = co
        ? `Study in ${co.name}: Indicative tuition sits around ${co.tuition || 'varies by university'}, with living proof requirements (${co.living || 'check embassy portal'}).`
        : say(
          'Admission-360 covers 30 Study Abroad country guides including Germany, UK, Canada, USA, Australia, Ireland, Singapore, and New Zealand — comparing INR tuition, living proof (Blocked Account / GIC), IELTS/SAT rules, and post-study work visas.',
          'Study Abroad ke liye Germany (low public tuition + APS/Blocked Account), UK, Canada, USA aur Australia sabse popular hain. Har desh ki tuition, statutory living proof aur post-study work visa rules alag hote hain.',
          'विदेश में पढ़ाई के लिए जर्मनी, यूके, कनाडा, अमेरिका और ऑस्ट्रेलिया प्रमुख विकल्प हैं — एडमिशन-360 पर 30 देशों के वीज़ा और खर्च की विस्तृत गाइड उपलब्ध है।'
        );
    }

    // 11. Government Exams (UPSC / NDA / SSC)
    else if (effectiveIntent === 'govt_exams') {
      directAnswer = say(
        'NDA (UPSC) accepts Class 12 students directly for Defence Services, while UPSC Civil Services & SSC CGL require completing an undergraduate bachelor’s degree (BA, B.Com, B.Sc, B.Tech, or any UGC-recognized degree).',
        'NDA ke liye aap Class 12 ke baad apply kar sakte ho (UPSC conduct karta hai). UPSC CSE aur SSC CGL ke liye kisi bhi UGC-recognized university se Graduation degree zaroori hoti hai (BA/B.Sc/B.Com/B.Tech sab valid hain).',
        'NDA के लिए 12वीं के बाद आवेदन किया जा सकता है, जबकि UPSC सिविल सेवा और SSC CGL के लिए किसी भी मान्यता प्राप्त विश्वविद्यालय से स्नातक (Graduation) डिग्री आवश्यक होती है।'
      );
    }

    // 12. Counselling Assistance
    else if (effectiveIntent === 'counselling_assistance') {
      directAnswer = say(
        'You can connect 1-on-1 with an Admission-360 counsellor calmly using the "Callback" button in this chat header or via our Contact & Noida HQ page — no automatic calls are scheduled until you submit your details.',
        'Main aapko basic guidance de sakta hoon, lekin aapke case mein personalised guidance zyada useful rahegi. Aap is chat ke upar "Callback" button ya Contact page ke through Admission-360 ke counsellor se baat request kar sakte hain.',
        'मैं आपको सामान्य जानकारी दे सकता हूँ, लेकिन आपके प्रोफ़ाइल के अनुसार व्यक्तिगत परामर्श अधिक उपयोगी रहेगा। आप ऊपर "Callback" बटन या संपर्क पृष्ठ के माध्यम से एडमिशन-360 के काउंसलर से बात कर सकते हैं।'
      );
      offerCounsellor = true;
    }

    // 13. General College Listing by Location Only ("Delhi mein colleges?")
    else if (resolved.location) {
      const locL = resolved.location.toLowerCase();
      const matched = (kb.colleges || []).filter(c => `${c.city} ${c.state} ${c.regionCluster || ''}`.toLowerCase().includes(locL) || (locL === 'delhi' && /delhi|noida|ghaziabad|gurugram/i.test(`${c.city} ${c.state}`)));
      directAnswer = matched.length
        ? say(
          `In ${resolved.location}, Admission-360 indexes ${matched.length} colleges across streams — including ${matched.slice(0, 3).map(c => `${c.name} (${c.courses}, ${c.fees})`).join('; ')}.`,
          `${resolved.location} mein hamare directory mein ${matched.length} verified colleges hain — jaise ${matched.slice(0, 3).map(c => `${c.name} (${c.courses}, fees: ${c.fees})`).join('; ')}.`,
          `${resolved.location} क्षेत्र में वेबसाइट पर ${matched.length} प्रमुख कॉलेज सूचीबद्ध हैं, जिनमें ${matched.slice(0, 3).map(c => c.name).join(', ')} शामिल हैं।`
        )
        : say(
          `Explore Admission-360’s filterable Colleges Directory to view options across ${resolved.location} by stream and budget.`,
          `${resolved.location} aur aas-paas ke options dekhne ke liye aap hamari Colleges Directory mein city aur budget filter use kar sakte ho.`,
          `${resolved.location} के कॉलेज देखने के लिए आप कॉलेज डायरेक्टरी फ़िल्टर का उपयोग कर सकते हैं।`
        );
    }

    // 14. General Fallback
    else {
      directAnswer = say(
        'Tell me your target course, exam, city, or academic stage (Class 10, Class 12, Graduation) and I will give you exact eligibility, fees, and Admissions-360 guides.',
        'Thoda aur detail batao — kaunsa course, exam, college ya class stage (10th/12th/Graduation) ke baare mein puchh rahe ho?',
        'कृपया थोड़ा और स्पष्ट बताएं — आप किस कोर्स, परीक्षा, कॉलेज या कक्षा (10वीं/12वीं/स्नातक) के बारे में जानना चाहते हैं?'
      );
    }

    const links = retrieveWebsiteLinks(routeIndex, resolved, effectiveIntent, ents, base);
    const followUps = generateDynamicFollowUps(replyLang, effectiveIntent, resolved, ents, state);

    if (offerCounsellor && effectiveIntent !== 'counselling_assistance' && replyLang !== 'en') {
      explanation.push(
        replyLang === 'hi'
          ? 'व्यक्तिगत कॉलेज शॉर्टलिस्टिंग के लिए आप ऊपर "Callback" विकल्प से एडमिशन-360 के काउंसलर से भी बात कर सकते हैं।'
          : 'Main aapko basic guidance de sakta hoon, lekin personalised shortlisting ke liye aap upar "Callback" button se Admission-360 ke counsellor se bhi baat kar sakte hain.'
      );
    } else if (offerCounsellor && effectiveIntent !== 'counselling_assistance') {
      explanation.push('If you would like personalised shortlisting based on your exact marks, category, and budget, tap "Callback" above to speak with an Admission-360 counsellor.');
    }

    const reply = [directAnswer, ...explanation].filter(Boolean).join('\n\n');

    return {
      lang,
      replyLang,
      normalized,
      primaryIntent: effectiveIntent,
      secondaryIntents: intents.secondaryIntents,
      confidence: intents.confidence,
      entities: {
        course: resolved.course?.label || null,
        coursesPair: resolved.coursesPair.map(c => c.label),
        college: resolved.college?.name || null,
        institutionGroup: resolved.institutionGroup?.label || null,
        exam: resolved.exam?.name || null,
        location: resolved.location,
        academicLevel: resolved.level,
        usedFollowUpContext: resolved.usedFollowUpContext
      },
      reply,
      suggestedLinks: links,
      followUps,
      offerCallback: offerCounsellor
    };
  }

  function resetContext(state = defaultSessionState) {
    Object.assign(state, createSessionState());
  }

  root.A360_OLLIE_NLU = {
    detectLanguage,
    normalizeQuery,
    extractEntities,
    classifyIntents,
    createSessionState,
    handleTurn,
    resetContext,
    _defaultState: defaultSessionState
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
