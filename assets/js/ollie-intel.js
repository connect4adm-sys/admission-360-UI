/* ============================================================
   ADMISSION-360 — OLLIE PRIVACY-FIRST EDUCATIONAL INTELLIGENCE
   - Shared in-memory educational signal extractor (browser + Node)
   - NEVER stores, logs, or transmits raw messages, transcripts,
     voice audio, user IDs, or personal details.
   - Extracts only normalized high-confidence educational signals:
     topics, courses, universities, exams, keywords & study hubs.
   ============================================================ */
(function (root) {
  if (root.A360_OLLIE_INTEL) return;

  const MIN_CONFIDENCE = 0.70;
  const CRISIS_RES = [
    /\bsuicid(e|al)\b/i,
    /\bkill\s*(my\s*)?self\b/i,
    /\bend\s*(my\s*)?(life|it all)\b/i,
    /\bwant\s*to\s*die\b/i,
    /\bdon'?t\s*want\s*to\s*live\b/i,
    /\bself[\s-]*harm\b/i,
    /\bhurt\s*(my\s*)?self\b/i,
    /\bno\s*reason\s*to\s*live\b/i,
    /\bmarna\s*(chaht|chaht[ai]|hai|mann)\b/i,
    /\bmar\s*(jaung|jao|jau|jana)\b/i,
    /\bjeene\s*ka\s*(mann|man)\s*n(a)?hi\b/i,
    /\bkhatam\s*kar\s*(d|l)/i,
    /\bjaan\s*de(n|d)a\b/i,
    /\bkhudkushi\b/i,
    /आत्महत्या|मरना चाहता|मरना चाहती|जीने का मन नहीं|खुद को खत्म/
  ];

  const GREETING_OR_FILLER_RE = /^(hi+|hello+|hey+|hlo+|helo+|namaste|namaskar|good\s+(morning|afternoon|evening|night)|ok(ay)?|k|hm+|hmm+|yes|yeah|no|nope|thanks|thank\s*you|thx|thanku|shukriya|dhanyavaad|bye+|goodbye|see\s*you|nice|cool|great|wow|lol|haha+|what'?s\s*up|how\s+are\s+you|kaise\s+ho|who\s+are\s+you|kaun\s+ho)$/i;

  const EDU_ANCHOR_RE = /\b(college|colleges|university|universities|institute|campus|course|courses|degree|degrees|stream|streams|admission|admissions|apply|application|cutoff|cutoffs|rank|score|percentile|exam|exams|entrance|mock\s*test|entrance\s*test|preparation|prepare|syllabus|eligibility|eligible|criteria|fees|fee|tuition|hostel|scholarship|scholarships|loan|loans|placement|placements|package|career|scope|salary|abroad|overseas|visa|counselling|counseling|shortlist|diploma|polytechnic|drop\s*year|dropper|lateral\s*entry|b\.?\s*tech|btech|m\.?\s*tech|mtech|mbbs|mba|pgdm|bba|bca|mca|b\.?\s*com|bcom|m\.?\s*com|b\.?\s*sc|bsc|m\.?\s*sc|msc|b\.?\s*des|b\.?\s*arch|b\.?\s*pharm|llb|llm|bds|bams|bhms|bpt|nursing|gnm|anm|phd|cuet|jee|neet|clat|upsc|ssc|bitsat|viteee|srmjeee|comedk|wbjee|mht[\s-]*cet|kcet|eapcet|uptac|xat|cmat|nmat|ailet|nift|nid|uceed|nata|ipmat|nimcet|ielts|toefl|gre|gmat|nirf|ugc|aicte|naac|josaa|mcc|pcm|pcb|pcmb|commerce|humanities|bachelor|master|undergraduate|postgraduate|iit|iim|nit|iiit|aiims|bhu|jnu|lpu|vit|srm|bits|ignou)\b/i;

  const NEGATION_RE = /\b(don'?t\s+want|do\s+not\s+want|not\s+interested|don'?t\s+like|do\s+not\s+like|avoid|avoiding|hate|never|except|other\s+than|instead\s+of|rather\s+than|not\s+looking\s+for|no\s+interest|nahi\s+karna|nhi\s+karna|nahi\s+chahiye|nhi\s+chahiye|pasand\s+nahi|pasand\s+nhi|mat\s+batao|chhod\s*kar|not\s+for\s+me)\b/i;
  const ELIGIBILITY_RE = /\b(eligi|criteria|qualif|percentage|marks\s+required|after\s+10th|after\s+12th|after\s+diploma|without\s+(entrance|exam|maths|mathematics|neet|jee|cat|cuet)|lateral\s+entry|minimum\s+marks|age\s+limit|subject\s+combination|pcm\s+required|pcb\s+required)\b/i;
  const COMPARISON_RE = /\b(vs\.?|versus|compare|comparison|better|which\s+(is|one)\s+(good|better|best)|or\b|difference\s+between|pros\s+and\s+cons)\b/i;
  const CAREER_RE = /\b(career|scope|placement|placements|package|salary|jobs?|future\s+after|opportunities|confused\s+about\s+career|career\s+option)\b/i;
  const POSITIVE_RE = /\b(want\s+to\s+(study|pursue|do|join|take|crack|prepare)|looking\s+for|interested\s+in|planning\s+(to|for)|aiming\s+for|prepare\s+for|preparing\s+for|targeting|apply\s+for|pursue|prefer)\b/i;

  const COURSE_RULES = [
    { key: 'btech', label: 'B.Tech', re: /\b(b\.?\s*tech|b\s*e\b|bachelor\s+of\s+(technology|engineering))\b/i },
    { key: 'mtech', label: 'M.Tech', re: /\b(m\.?\s*tech|m\s*e\b|master\s+of\s+(technology|engineering))\b/i },
    { key: 'online_mba', label: 'Online MBA', re: /\b(online\s+mba|distance\s+mba|ugc[\s-]*deb\s+mba)\b/i },
    { key: 'online_bba', label: 'Online BBA', re: /\b(online\s+bba|distance\s+bba)\b/i },
    { key: 'online_bca', label: 'Online BCA', re: /\b(online\s+bca|distance\s+bca)\b/i },
    { key: 'online_mca', label: 'Online MCA', re: /\b(online\s+mca|distance\s+mca)\b/i },
    { key: 'mba', label: 'MBA', re: /\b(m\.?\s*b\.?\s*a\.?|master\s+of\s+business\s+administration)\b/i },
    { key: 'pgdm', label: 'PGDM', re: /\bpgdm\b/i },
    { key: 'bba', label: 'BBA', re: /\b(b\.?\s*b\.?\s*a\.?|bms|bbm|bachelor\s+of\s+business\s+administration)\b/i },
    { key: 'bca', label: 'BCA', re: /\b(b\.?\s*c\.?\s*a\.?|bachelor\s+of\s+computer\s+applications?)\b/i },
    { key: 'mca', label: 'MCA', re: /\b(m\.?\s*c\.?\s*a\.?|master\s+of\s+computer\s+applications?)\b/i },
    { key: 'bcom', label: 'B.Com', re: /\b(b\.?\s*com|bachelor\s+of\s+commerce)\b/i },
    { key: 'mcom', label: 'M.Com', re: /\b(m\.?\s*com|master\s+of\s+commerce)\b/i },
    { key: 'bsc', label: 'B.Sc', re: /\b(b\.?\s*sc|bachelor\s+of\s+science)\b/i },
    { key: 'msc', label: 'M.Sc', re: /\b(m\.?\s*sc|master\s+of\s+science)\b/i },
    { key: 'ba', label: 'BA', re: /\b(b\.?\s*a\.?(?!\s*llb)|bachelor\s+of\s+arts)\b/i, requireEdu: /\b(degree|course|honours|hons|college|admission|subject|stream|arts|humanities|cuet|ba\s+(?:in|programme|program|honours|hons))\b/i },
    { key: 'ma', label: 'MA', re: /\b(m\.?\s*a\.?|master\s+of\s+arts)\b/i, requireEdu: /\b(degree|course|college|university|admission|cuet|pg|master\s+of\s+arts|ma\s+in)\b/i },
    { key: 'mbbs', label: 'MBBS', re: /\b(m\.?\s*b\.?\s*b\.?\s*s\.?|bachelor\s+of\s+medicine)\b/i },
    { key: 'nursing', label: 'Nursing', re: /\b(b\.?\s*sc\s+nursing|nursing|gnm|anm)\b/i },
    { key: 'bpharm', label: 'B.Pharm', re: /\b(b\.?\s*pharm(a)?|bachelor\s+of\s+pharmacy|d\.?\s*pharm|mpharm|pharmacy)\b/i },
    { key: 'llb', label: 'LLB / Law', re: /\b(ba\s*llb|bba\s*llb|ll\.?\s*b|ll\.?\s*m|bachelor\s+of\s+laws|law\s+(degree|course|college)|legal\s+studies)\b/i },
    { key: 'bdes', label: 'B.Des', re: /\b(b\.?\s*des|m\.?\s*des|bachelor\s+of\s+design|fashion\s+design|ui\s*\/?\s*ux\s+design)\b/i },
    { key: 'barch', label: 'B.Arch', re: /\b(b\.?\s*arch|bachelor\s+of\s+architecture|architecture\s+(course|college|degree))\b/i },
    { key: 'polytechnic', label: 'Polytechnic / Diploma', re: /\b(polytechnic|engineering\s+diploma|diploma\s+(in\s+engineering|after\s+10th))\b/i },
    { key: 'bds', label: 'BDS', re: /\b(bds|bachelor\s+of\s+dental\s+surgery)\b/i },
    { key: 'bams', label: 'BAMS / BHMS', re: /\b(bams|bhms|ayush\s+course)\b/i },
    { key: 'bpt', label: 'BPT / Physiotherapy', re: /\b(bpt|physiotherapy)\b/i },
    { key: 'bhm', label: 'Hotel Management', re: /\b(bhm|hotel\s+management|hospitality\s+management)\b/i },
    { key: 'bjmc', label: 'BJMC / Journalism', re: /\b(bjmc|mass\s+comm|journalism\s+(course|degree))\b/i },
    { key: 'bed', label: 'B.Ed', re: /\b(b\.?\s*ed|bachelor\s+of\s+education)\b/i },
    { key: 'phd', label: 'PhD / Doctorate', re: /\b(ph\.?\s*d|doctorate)\b/i },
    { key: 'ca_cs', label: 'CA / CS / CMA', re: /\b(chartered\s+accountan(t|cy)|icai|company\s+secretary|icsi|cma\s+course)\b/i }
  ];

  const EXAM_RULES = [
    { key: 'cuet_pg', label: 'CUET PG', re: /\bcuet[\s-]*pg\b/i },
    { key: 'cuet', label: 'CUET', re: /\bcuet(\s+ug)?\b/i },
    { key: 'jee_adv', label: 'JEE Advanced', re: /\bjee\s*(adv|advanced)\b/i },
    { key: 'jee', label: 'JEE', re: /\bjee(\s*main(s)?)?\b/i },
    { key: 'neet_pg', label: 'NEET PG', re: /\bneet[\s-]*pg\b/i },
    { key: 'neet', label: 'NEET', re: /\bneet(\s*ug)?\b/i },
    { key: 'cat', label: 'CAT', re: /\b(cat(\s+202\d)?|common\s+admission\s+test)\b/i, requireContext: /\b(exam|mba|pgdm|iim|percentile|score|cutoff|prep|prepare|crack|syllabus|xat|cmat|mat|snap|nmat|gmat|entrance|management|common\s+admission\s+test)\b/i },
    { key: 'clat', label: 'CLAT', re: /\bclat\b/i },
    { key: 'nda', label: 'NDA', re: /\bnda\b/i, requireContext: /\b(exam|upsc|defence|defense|army|navy|air\s*force|prep|prepare|eligibility|after\s+12th)\b/i },
    { key: 'upsc', label: 'UPSC', re: /\b(upsc|civil\s+services|ias\s+exam)\b/i },
    { key: 'ssc', label: 'SSC', re: /\b(ssc\s+(cgl|chsl|mts|je|exam)|staff\s+selection)\b/i },
    { key: 'gate', label: 'GATE', re: /\bgate\b/i, requireContext: /\b(exam|m\.?\s*tech|psu|iit|score|cutoff|prep|prepare|rank)\b/i },
    { key: 'bitsat', label: 'BITSAT', re: /\bbitsat\b/i },
    { key: 'viteee', label: 'VITEEE', re: /\bviteee\b/i },
    { key: 'srmjeee', label: 'SRMJEEE', re: /\bsrmjeee\b/i },
    { key: 'comedk', label: 'COMEDK', re: /\bcomedk\b/i },
    { key: 'wbjee', label: 'WBJEE', re: /\bwbjee\b/i },
    { key: 'mhtcet', label: 'MHT-CET', re: /\bmht[\s-]*cet\b/i },
    { key: 'kcet', label: 'KCET', re: /\bkcet\b/i },
    { key: 'eapcet', label: 'AP & TS EAPCET', re: /\b(eapcet|eamcet)\b/i },
    { key: 'uptac', label: 'UPTAC / AKTU', re: /\buptac\b/i },
    { key: 'xat', label: 'XAT', re: /\bxat\b/i },
    { key: 'cmat', label: 'CMAT', re: /\bcmat\b/i },
    { key: 'snap', label: 'SNAP', re: /\bsnap\b/i, requireContext: /\b(symbiosis|mba|exam|score|percentile|sibm)\b/i },
    { key: 'nmat', label: 'NMAT', re: /\bnmat\b/i },
    { key: 'mat', label: 'MAT', re: /\bmat\b/i, requireContext: /\b(exam|mba|pgdm|aima|score|percentile|atma)\b/i },
    { key: 'ailet', label: 'AILET', re: /\bailet\b/i },
    { key: 'nift', label: 'NIFT Exam', re: /\bnift\s*(exam|entrance|test|202\d)\b/i },
    { key: 'nid', label: 'NID DAT', re: /\bnid(\s*dat)?\b/i },
    { key: 'uceed', label: 'UCEED / CEED', re: /\b(uceed|ceed)\b/i },
    { key: 'nata', label: 'NATA', re: /\bnata\b/i, requireContext: /\b(arch|architecture|b\.?\s*arch|exam|score|cutoff)\b/i },
    { key: 'ipmat', label: 'IPMAT', re: /\bipmat\b/i },
    { key: 'nimcet', label: 'NIMCET', re: /\bnimcet\b/i },
    { key: 'ielts', label: 'IELTS', re: /\bielts\b/i },
    { key: 'toefl', label: 'TOEFL', re: /\btoefl\b/i },
    { key: 'gre', label: 'GRE', re: /\bgre\b/i },
    { key: 'gmat', label: 'GMAT', re: /\bgmat\b/i },
    { key: 'sat', label: 'SAT', re: /\bsat\b/i, requireContext: /\b(exam|abroad|us|usa|score|college|prep)\b/i }
  ];

  const EXTRA_UNIVERSITIES = [
    { label: 'Chandigarh University', aliases: ['chandigarh university', 'cu mohali'] },
    { label: 'Amity University', aliases: ['amity university', 'amity noida'] },
    { label: 'Lovely Professional University', aliases: ['lovely professional university', 'lpu'] },
    { label: 'Delhi University', aliases: ['delhi university', 'university of delhi', 'du'] },
    { label: 'Banaras Hindu University', aliases: ['banaras hindu university', 'bhu'] },
    { label: 'Jawaharlal Nehru University', aliases: ['jawaharlal nehru university', 'jnu'] },
    { label: 'Jamia Millia Islamia', aliases: ['jamia millia islamia', 'jamia', 'jmi'] },
    { label: 'Christ University', aliases: ['christ university'] },
    { label: 'Symbiosis International University', aliases: ['symbiosis', 'sibm pune', 'siu'] },
    { label: 'NMIMS University', aliases: ['nmims', 'narsee monjee'] },
    { label: 'BITS Pilani', aliases: ['bits pilani', 'birla institute of technology and science'] },
    { label: 'VIT Vellore', aliases: ['vit vellore', 'vellore institute of technology'] },
    { label: 'SRM Institute of Science and Technology', aliases: ['srm university', 'srm ist', 'srmist', 'srm chennai'] },
    { label: 'Manipal Academy of Higher Education', aliases: ['manipal university', 'mahe', 'mit manipal'] },
    { label: 'IITs (Indian Institutes of Technology)', aliases: ['iit', 'iits', 'आईआईटी'] },
    { label: 'NITs (National Institutes of Technology)', aliases: ['nit', 'nits', 'एनआईटी'] },
    { label: 'IIMs (Indian Institutes of Management)', aliases: ['iim', 'iims', 'आईआईएम'] },
    { label: 'AIIMS', aliases: ['aiims', 'एम्स'] },
    { label: 'NLUs (National Law Universities)', aliases: ['nlu', 'nlus', 'एनएलयू'] },
    { label: 'IIT Delhi', aliases: ['iit delhi', 'indian institute of technology delhi'] },
    { label: 'IIT Bombay', aliases: ['iit bombay', 'iit mumbai'] },
    { label: 'IIT Madras', aliases: ['iit madras', 'iit chennai'] },
    { label: 'IIT Kanpur', aliases: ['iit kanpur'] },
    { key: 'iit_kgp', label: 'IIT Kharagpur', aliases: ['iit kharagpur', 'iit kgp'] },
    { label: 'IIT Roorkee', aliases: ['iit roorkee'] },
    { label: 'IIT Guwahati', aliases: ['iit guwahati'] },
    { label: 'NIT Trichy', aliases: ['nit trichy', 'nit tiruchirappalli'] },
    { label: 'DTU Delhi', aliases: ['dtu', 'delhi technological university'] },
    { label: 'NSUT Delhi', aliases: ['nsut', 'nsit', 'netaji subhas university of technology'] },
    { label: 'IIIT Hyderabad', aliases: ['iiit hyderabad', 'iiith'] },
    { label: 'IIM Ahmedabad', aliases: ['iim ahmedabad', 'iima'] },
    { label: 'IIM Bangalore', aliases: ['iim bangalore', 'iimb'] },
    { label: 'IIM Calcutta', aliases: ['iim calcutta', 'iimc'] },
    { label: 'AIIMS New Delhi', aliases: ['aiims delhi', 'aiims new delhi'] },
    { label: 'NLSIU Bengaluru', aliases: ['nlsiu', 'national law school bengaluru'] },
    { label: 'NIFT Delhi', aliases: ['nift delhi'] },
    { label: 'Thapar University', aliases: ['thapar', 'thapar university', 'tiet patiala'] },
    { label: 'Shiv Nadar University', aliases: ['shiv nadar university', 'snu noida'] },
    { label: 'Ashoka University', aliases: ['ashoka university'] },
    { label: 'Sharda University', aliases: ['sharda university'] },
    { label: 'Galgotias University', aliases: ['galgotias university', 'galgotia university'] },
    { label: 'UPES Dehradun', aliases: ['upes', 'upes dehradun'] },
    { label: 'Chitkara University', aliases: ['chitkara university'] },
    { label: 'Parul University', aliases: ['parul university'] },
    { label: 'KIIT Bhubaneswar', aliases: ['kiit', 'kalinga institute of industrial technology'] },
    { label: 'IGNOU', aliases: ['ignou', 'indira gandhi national open university'] },
    { label: 'Aligarh Muslim University', aliases: ['aligarh muslim university', 'amu'] },
    { label: 'Jadavpur University', aliases: ['jadavpur university'] },
    { label: 'Anna University', aliases: ['anna university'] },
    { label: 'Savitribai Phule Pune University', aliases: ['pune university', 'sppu'] },
    { label: 'Mumbai University', aliases: ['mumbai university', 'university of mumbai'] },
    { label: 'Calcutta University', aliases: ['calcutta university', 'university of calcutta'] },
    { label: 'Bennett University', aliases: ['bennett university'] },
    { label: 'Graphic Era University', aliases: ['graphic era'] },
    { label: 'Woxsen University', aliases: ['woxsen university'] },
    { label: 'Alliance University', aliases: ['alliance university'] }
  ];

  const TOPIC_RULES = [
    { key: 'university_course_eval', label: 'University & Course Evaluation', re: /\b(which\s+(university|college)|good\s+for|best\s+(college|university)|worth\s+it|review|how\s+is)\b/i },
    { key: 'course_selection', label: 'Course Selection', re: /\b(which\s+course|choose\s+(a\s+)?course|course\s+selection|course\s+for|what\s+to\s+study|pursue\s+b\.?tech|pursue\s+mba|pursue\s+bba|pursue\s+bca|pursue\s+mbbs)\b/i },
    { key: 'college_admissions', label: 'College Admissions', re: /\b(college|colleges|university|universities|admission|admissions|available\s+in|direct\s+admission|without\s+entrance|seat|seats)\b/i },
    { key: 'entrance_prep', label: 'Entrance Preparation', re: /\b(prepare\s+for|preparation|crack\s+|entrance\s+exam|syllabus|mock\s+test|cuet|jee|neet|clat|upsc|bitsat|(konsa|kaunsa|kaun\s*sa|which)\s+(exam|pariksha)|exam\s+(dena|chahiye|hota|required))\b/i },
    { key: 'eligibility_criteria', label: 'Eligibility & Criteria', re: ELIGIBILITY_RE },
    { key: 'stream_selection', label: 'Stream Selection', re: /\b(stream\s+selection|between\s+(pcm|pcb|commerce|science|arts|humanities)|after\s+10th|pcm\s+vs\s+pcb|commerce\s+(vs|or|and)\s+(arts|humanities|science))\b/i },
    { key: 'career_guidance', label: 'Career Guidance', re: /\b(which\s+career|career\s+(guidance|advice|option|path)|confused\s+about\s+(future|career)|after\s+12th)\b/i },
    { key: 'career_opportunities', label: 'Career Opportunities & Placements', re: /\b(placement|placements|package|salary|job\s+opportunities|career\s+opportunities|scope\s+of|scope\s+in)\b/i },
    { key: 'scholarships_aid', label: 'Scholarships & Financial Aid', re: /\b(scholarship|scholarships|financial\s+aid|education\s+loan|student\s+loan|pm[\s-]*vidyalaxmi|nsp|tfws|fee\s+waiver)\b/i },
    { key: 'fees_budget', label: 'Fees & Budget Planning', re: /\b(fees|fee\s+structure|tuition|budget|affordable|low\s+cost|cheap|expensive|cost\s+of\s+studying)\b/i },
    { key: 'study_abroad', label: 'Study Abroad', re: /\b(study\s+abroad|foreign\s+universit|overseas|student\s+visa|post[\s-]*study\s+work|mbbs\s+abroad)\b/i },
    { key: 'counselling_cutoffs', label: 'Counselling & Cutoffs', re: /\b(josaa|uptac|csab|mcc|counselling|counseling|cutoff|cutoffs|rank\s+predictor|allotment)\b/i },
    { key: 'online_degrees', label: 'Online & Distance Degrees', re: /\b(online\s+(mba|bba|bca|mca|degree|degrees)|ugc[\s-]*deb|distance\s+learning|deb[\s-]*id)\b/i },
    { key: 'drop_backup', label: 'Drop Year & Backup Planning', re: /\b(drop\s+year|dropper|gap\s+year|repeat\s+(neet|jee)|backup\s+option|low\s+score)\b/i },
    { key: 'documents_process', label: 'Application Process & Documents', re: /\b(how\s+to\s+apply|application\s+(form|process|deadline)|documents?\s+(required|checklist)|abc\s+id|apaar|obc[\s-]*ncl|ews\s+certificate)\b/i },
    { key: 'college_comparison', label: 'College Comparison', re: /\b(compare|comparison|vs\.?|versus)\b/i },
    { key: 'accreditation_safety', label: 'Admission Safety & Accreditation', re: /\b(nirf|naac|ugc|aicte|approved|recognized|recognised|accreditation|fake\s+agent|donation|capitation)\b/i }
  ];

  const KEYWORD_RULES = [
    { key: 'kw_no_entrance', label: 'Admission without entrance exam', re: /\b(admission\s+without\s+(entrance|exam|test)|direct\s+admission|without\s+(entrance|jee|neet|cuet|cat))\b/i },
    { key: 'kw_best_college_course', label: 'Best college for {COURSE}', dynamicCourse: true, re: /\b((best|top|good)\s+(college|colleges|university|universities)\s+for|(college|colleges|university|universities)\s+(?:(?:is|are)\s+)?(good|best|top)\s+for)\b/i },
    { key: 'kw_scholarship_elig', label: 'Scholarship eligibility', re: /\bscholarship\b/i },
    { key: 'kw_edu_loan', label: 'Education loan options', re: /\b(education\s+loan|student\s+loan|pm[\s-]*vidyalaxmi|loan\s+for\s+study)\b/i },
    { key: 'kw_placements', label: 'Placement opportunities', re: /\b(placement|placements|salary\s+package|avg\s+package|job\s+opportunities)\b/i },
    { key: 'kw_govt_college', label: 'Government college', re: /\b(govt|government|public)\s+(college|colleges|university|universities|medical\s+college)\b/i },
    { key: 'kw_private_fees', label: 'Private college fees', re: /\b(private\s+(college|university|medical).{0,25}(fee|fees|cost)|total\s+fees|fee\s+structure)\b/i },
    { key: 'kw_lateral_entry', label: 'B.Tech lateral entry', re: /\b(b\.?\s*tech\s+after\s+diploma|lateral\s+entry|diploma\s+to\s+b\.?\s*tech)\b/i },
    { key: 'kw_non_maths', label: 'Non-Maths course options', re: /\b(without\s+(maths|mathematics)|no\s+(maths|mathematics)|non[\s-]*maths)\b/i },
    { key: 'kw_abroad_budget', label: 'Study abroad budget & visa', re: /\b(study\s+abroad|visa\s+(proof|rules)|ielts|overseas\s+cost|blocked\s+account)\b/i },
    { key: 'kw_counselling', label: 'Counselling rounds & cutoffs', re: /\b(josaa|mcc|uptac|counselling|counseling|cutoff|cutoffs|round\s+\d)\b/i },
    { key: 'kw_online_validity', label: 'UGC-DEB online degree validity', re: /\b(online\s+(mba|bba|bca|mca|degree)|ugc[\s-]*deb|deb[\s-]*id)\b/i },
    { key: 'kw_drop_year', label: 'Drop year vs backup', re: /\b(drop\s+year|dropper|gap\s+year|second\s+attempt)\b/i },
    { key: 'kw_stream_confusion', label: 'Stream confusion after 10th/12th', re: /\b(between\s+(pcm|pcb|commerce|science|arts|humanities)|after\s+(10th|12th).{0,25}(confused|which|stream|career)|stream\s+selection)\b/i },
    { key: 'kw_low_score_backup', label: 'Low score backup options', re: /\b(low\s+(score|rank|marks|percentile)|kam\s+marks|backup\s+(option|college))\b/i },
    { key: 'kw_doc_checklist', label: 'Document checklist & certificates', re: /\b(document|documents|certificate|abc\s+id|apaar|obc[\s-]*ncl|ews)\b/i },
    { key: 'kw_hostel_campus', label: 'Hostel & campus life', re: /\b(hostel|campus\s+life|mess|accommodation)\b/i }
  ];

  const STUDY_HUBS = [
    { key: 'delhi_ncr', label: 'Delhi NCR', re: /\bdelhi\s*ncr\b/i },
    { key: 'delhi', label: 'Delhi', re: /\b(new\s+)?delhi\b/i },
    { key: 'noida', label: 'Noida', re: /\bnoida\b/i },
    { key: 'mumbai', label: 'Mumbai', re: /\bmumbai\b/i },
    { key: 'bangalore', label: 'Bangalore', re: /\b(bangalore|bengaluru)\b/i },
    { key: 'pune', label: 'Pune', re: /\bpune\b/i },
    { key: 'hyderabad', label: 'Hyderabad', re: /\bhyderabad\b/i },
    { key: 'chennai', label: 'Chennai', re: /\bchennai\b/i },
    { key: 'kolkata', label: 'Kolkata', re: /\bkolkata\b/i },
    { key: 'dehradun', label: 'Dehradun', re: /\bdehradun\b/i },
    { key: 'chandigarh', label: 'Chandigarh', re: /\bchandigarh\b(?!\s+university)/i },
    { key: 'jaipur', label: 'Jaipur', re: /\bjaipur\b/i },
    { key: 'ahmedabad', label: 'Ahmedabad', re: /\bahmedabad\b/i },
    { key: 'lucknow', label: 'Lucknow', re: /\blucknow\b/i },
    { key: 'kota', label: 'Kota', re: /\bkota\b/i },
    { key: 'indore', label: 'Indore', re: /\bindore\b/i }
  ];

  const STUDY_COUNTRIES = [
    'USA', 'UK', 'Canada', 'Germany', 'Australia', 'Ireland', 'France',
    'Italy', 'Singapore', 'New Zealand', 'Netherlands', 'Russia', 'Georgia',
    'UAE', 'Japan', 'South Korea', 'Spain', 'Sweden', 'Finland'
  ];

  const HOME_CONTEXT_RE = /\b(i\s+live\s+in|my\s+home\s+in|living\s+in|residence|address|hometown|born\s+in|shifted\s+to)\b/i;
  const STUDY_LOC_CONTEXT_RE = /\b(college|colleges|university|universities|institute|campus|study|studying|admission|mbbs|b\.?\s*tech|mba|bba|bca|courses?|options?)\b/i;

  function slugKey(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 64);
  }

  function scrubPiiInMemory(raw) {
    return String(raw || '')
      .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, ' ')
      .replace(/https?:\/\/\S+/gi, ' ')
      .replace(/(?:\+?\d[\d\s-]{8,}\d)/g, ' ')
      .replace(/\b\d{6,}\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 800);
  }

  function escapeRegex(s) {
    return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildUniversityCatalog(catalog) {
    const map = new Map();
    const pushEntry = (label, aliasList) => {
      const cleanLabel = String(label || '').trim();
      const key = slugKey(cleanLabel);
      if (!key) return;
      if (!map.has(key)) map.set(key, { key, label: cleanLabel, aliases: new Set() });
      const entry = map.get(key);
      entry.aliases.add(cleanLabel.toLowerCase());
      for (const a of aliasList || []) {
        const al = String(a || '').trim().toLowerCase();
        if (al.length >= 2) entry.aliases.add(al);
      }
    };

    for (const u of EXTRA_UNIVERSITIES) {
      pushEntry(u.label, u.aliases);
    }
    const cols = Array.isArray(catalog?.colleges) ? catalog.colleges : [];
    for (const c of cols) {
      if (!c?.name) continue;
      const aliases = [c.name];
      if (c.short && String(c.short).length >= 3) aliases.push(c.short);
      pushEntry(c.name, aliases);
    }
    return Array.from(map.values());
  }

  function classifyClauseIntent(clause, rawMatchIndex, hasNegationSafeEligibility) {
    const preWindow = clause.slice(Math.max(0, rawMatchIndex - 42), Math.min(clause.length, rawMatchIndex + 40));
    const fullLower = clause.toLowerCase();
    const hasNeg = NEGATION_RE.test(preWindow) || NEGATION_RE.test(clause);
    const isEligibilityWithout = /\bwithout\s+(entrance|exam|maths|mathematics|neet|jee|cat|cuet)\b/i.test(clause);

    if (hasNeg && !hasNegationSafeEligibility && !isEligibilityWithout) {
      return 'negative_preference';
    }
    if (ELIGIBILITY_RE.test(fullLower)) return 'eligibility_query';
    if (COMPARISON_RE.test(fullLower)) return 'comparison';
    if (CAREER_RE.test(fullLower)) return 'career_exploration';
    if (POSITIVE_RE.test(fullLower)) return 'positive_interest';
    return 'info_request';
  }

  function matchBoundary(clause, alias) {
    const esc = escapeRegex(alias).replace(/\s+/g, '\\s+');
    const re = new RegExp(`(?:^|[^a-z0-9])${esc}(?:$|[^a-z0-9])`, 'i');
    const m = re.exec(clause);
    return m ? m.index : -1;
  }

  function analyzeMessage(rawText, catalog = {}) {
    const cleaned = scrubPiiInMemory(rawText);
    if (!cleaned || cleaned.length < 3) return [];
    if (CRISIS_RES.some(re => re.test(cleaned))) return [];

    const trimmedPunct = cleaned.replace(/[!?.।,\s]+$/g, '').trim();
    if (GREETING_OR_FILLER_RE.test(trimmedPunct)) return [];

    const uniCatalog = buildUniversityCatalog(catalog);
    const clauses = cleaned.split(/(?:\.\s+|\.$|!|\?|\n|;|,(?=\s*(?:but|though|except|and\s+(?:not|don'?t)|however)))+/i).map(s => s.trim()).filter(Boolean);
    if (!clauses.length) return [];

    const signalsMap = new Map();
    const detectedCoursesNonNeg = new Set();
    const detectedUniversities = [];

    const putSignal = (kind, key, label, intent, confidence, extra = {}) => {
      if (confidence < MIN_CONFIDENCE || !key || !label) return;
      const mapKey = `${kind}:${key}`;
      const existing = signalsMap.get(mapKey);
      if (existing) {
        if (existing.intent === 'info_request' && intent !== 'info_request') existing.intent = intent;
        existing.confidence = Math.max(existing.confidence, confidence);
        return;
      }
      signalsMap.set(mapKey, Object.assign({ kind, key, label, intent, confidence }, extra));
    };

    let hasExplicitEntity = false;

    for (const clause of clauses) {
      // 1. Courses (canonical normalized)
      for (const rule of COURSE_RULES) {
        const m = rule.re.exec(clause);
        if (!m) continue;
        if (rule.requireEdu && !rule.requireEdu.test(cleaned)) continue;
        const intent = classifyClauseIntent(clause, m.index, false);
        putSignal('course', rule.key, rule.label, intent, 0.92);
        if (intent !== 'negative_preference') {
          detectedCoursesNonNeg.add(rule.label);
        }
        hasExplicitEntity = true;
      }

      // 2. Exams (canonical normalized)
      for (const rule of EXAM_RULES) {
        const m = rule.re.exec(clause);
        if (!m) continue;
        if (rule.requireContext && !rule.requireContext.test(cleaned)) continue;
        const intent = classifyClauseIntent(clause, m.index, false);
        putSignal('exam', rule.key, rule.label, intent, 0.92);
        hasExplicitEntity = true;
      }

      // 3. Universities (catalog + extensible named university pattern)
      for (const uni of uniCatalog) {
        for (const alias of uni.aliases) {
          if (alias.length === 2 && !['du', 'cu'].includes(alias)) continue;
          if (alias === 'du' && !/\bdu\b/i.test(clause)) continue;
          if (alias === 'du' && !/\b(college|north\s+campus|south\s+campus|cuet|admission|cutoff|university|ba|bcom|bsc|course)\b/i.test(cleaned)) continue;
          if (alias === 'cu' && !/\b(chandigarh|university|admission|bba|btech|mba|cu\s+campus)\b/i.test(cleaned)) continue;
          const idx = matchBoundary(clause, alias);
          if (idx === -1) continue;
          const intent = classifyClauseIntent(clause, idx, false);
          putSignal('university', uni.key, uni.label, intent, 0.90);
          detectedUniversities.push(uni.key);
          hasExplicitEntity = true;
          break;
        }
      }

      const extUniRe = /\b([A-Z][a-zA-Z]{2,}(?:\s+(?:of|and|for))?(?:\s+[A-Z][a-zA-Z]{2,}){0,3}\s+(?:University|Institute\s+of\s+Technology|Medical\s+College|Engineering\s+College|Business\s+School))\b/g;
      let um;
      while ((um = extUniRe.exec(clause)) !== null) {
        const candidate = um[1].trim();
        if (candidate.length < 8 || candidate.length > 64) continue;
        if (/^(Which|Best|Good|Top|Any|Some|This|That|Your|My|Private|Government|Central|State|Foreign)\b/.test(candidate)) continue;
        const uKey = slugKey(candidate);
        if (!signalsMap.has(`university:${uKey}`)) {
          const intent = classifyClauseIntent(clause, um.index, false);
          putSignal('university', uKey, candidate, intent, 0.80);
          detectedUniversities.push(uKey);
          hasExplicitEntity = true;
        }
      }
    }

    // Attach co-discussed positive courses to detected universities
    const relCourses = Array.from(detectedCoursesNonNeg).slice(0, 4);
    if (relCourses.length && detectedUniversities.length) {
      for (const uKey of detectedUniversities) {
        const sig = signalsMap.get(`university:${uKey}`);
        if (sig && sig.intent !== 'negative_preference') {
          sig.relatedCourses = relCourses;
        }
      }
    }

    // Require genuine educational grounding before emitting topics/keywords/locations
    const hasEduAnchor = hasExplicitEntity || EDU_ANCHOR_RE.test(cleaned);
    if (!hasEduAnchor) return [];

    // 4. Educational Topics
    for (const rule of TOPIC_RULES) {
      if (rule.re.test(cleaned)) {
        const intent = rule.key === 'eligibility_criteria'
          ? 'eligibility_query'
          : rule.key === 'college_comparison'
            ? 'comparison'
            : (rule.key === 'career_guidance' || rule.key === 'career_opportunities')
              ? 'career_exploration'
              : 'info_request';
        putSignal('topic', rule.key, rule.label, intent, 0.84);
      }
    }
    if (detectedUniversities.length && detectedCoursesNonNeg.size && !signalsMap.has('topic:university_course_eval')) {
      putSignal('topic', 'university_course_eval', 'University & Course Evaluation', 'info_request', 0.84);
    }
    if (!signalsMap.has('topic:entrance_prep') && Array.from(signalsMap.values()).some(s => s.kind === 'exam' && s.intent !== 'negative_preference')) {
      putSignal('topic', 'entrance_prep', 'Entrance Preparation', 'info_request', 0.80);
    }

    // 5. Important Normalized Keywords (never raw sentences)
    for (const rule of KEYWORD_RULES) {
      if (!rule.re.test(cleaned)) continue;
      if (rule.dynamicCourse) {
        if (relCourses.length) {
          for (const courseLabel of relCourses.slice(0, 2)) {
            const label = `Best college for ${courseLabel}`;
            putSignal('keyword', slugKey(label), label, 'info_request', 0.86);
          }
        }
      } else {
        putSignal('keyword', rule.key, rule.label, 'info_request', 0.84);
      }
    }

    // 6. Study Locations (strictly educational study interest, never home address)
    if (!HOME_CONTEXT_RE.test(cleaned) && STUDY_LOC_CONTEXT_RE.test(cleaned)) {
      for (const hub of STUDY_HUBS) {
        if (hub.re.test(cleaned)) {
          putSignal('study_location', hub.key, hub.label, 'info_request', 0.82);
        }
      }
      for (const co of STUDY_COUNTRIES) {
        if (new RegExp(`\\b${escapeRegex(co)}\\b`, 'i').test(cleaned)) {
          putSignal('study_location', slugKey(co), co, 'info_request', 0.82);
        }
      }
    }

    return Array.from(signalsMap.values()).slice(0, 18);
  }

  /* ==================== BROWSER RUNTIME EMITTER ==================== */
  const emittedKeys = new Set();
  const ephemeralToken = (() => {
    try {
      if (root.crypto?.randomUUID) return root.crypto.randomUUID();
    } catch { }
    return `ep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  })();

  let serverConfigCache = null;
  let configPromise = null;

  let isStaticMode = typeof window !== 'undefined' && (window.location.protocol === 'file:' || window.location.hostname.endsWith('.github.io'));

  function fetchTrackingConfig() {
    if (isStaticMode) return Promise.resolve({ enabled: true, consentRequired: false, staticMode: true });
    if (serverConfigCache) return Promise.resolve(serverConfigCache);
    if (configPromise) return configPromise;
    configPromise = fetch('/api/public/tracking-config', { cache: 'no-store' })
      .then(r => (r.ok && (r.headers.get('content-type') || '').includes('json') ? r.json() : null))
      .then(cfg => {
        if (!cfg) {
          isStaticMode = true;
          serverConfigCache = { enabled: true, consentRequired: false, staticMode: true };
          return serverConfigCache;
        }
        serverConfigCache = cfg;
        return cfg;
      })
      .catch(() => {
        isStaticMode = true;
        return { enabled: true, consentRequired: false, staticMode: true };
      });
    return configPromise;
  }

  function recordStaticSignals(freshSignals, fromVoice) {
    try {
      const key = 'a360_static_ops_v1';
      const store = JSON.parse(localStorage.getItem(key) || 'null') || {};
      if (store.settings && store.settings.trackingEnabled === false) return;
      if (!Array.isArray(store.ollieSignals)) store.ollieSignals = [];
      const ts = Date.now();
      for (const s of freshSignals) {
        store.ollieSignals.push({
          kind: s.kind,
          key: s.key,
          label: s.label,
          intent: s.intent || 'info',
          channel: fromVoice ? 'voice' : 'text',
          ts,
          interactionTs: ts
        });
      }
      if (store.ollieSignals.length > 1000) store.ollieSignals = store.ollieSignals.slice(-1000);
      localStorage.setItem(key, JSON.stringify(store));
    } catch { }
  }

  async function processInteraction(rawText, opts = {}) {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

    const consentStatus = window.A360_CONSENT?.status?.() || 'pending';
    if (consentStatus === 'denied') return;

    // Extract signals strictly in memory; never persist or transmit rawText
    const signals = analyzeMessage(rawText, opts.kb || window.A360_DATA || {});
    if (!signals.length) return;

    const freshSignals = [];
    for (const s of signals) {
      const dedupeKey = `${s.kind}:${s.key}:${s.intent}`;
      if (emittedKeys.has(dedupeKey)) continue;
      emittedKeys.add(dedupeKey);
      freshSignals.push(s);
    }
    if (!freshSignals.length) return;

    const cfg = await fetchTrackingConfig();
    if (!cfg || !cfg.enabled) return;
    if (cfg.staticMode) {
      recordStaticSignals(freshSignals, opts.fromVoice);
      return;
    }
    if (cfg.consentRequired && (window.A360_CONSENT?.status?.() || 'pending') !== 'granted') return;

    fetch('/api/public/ollie-signals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ephemeralToken,
        channel: opts.fromVoice ? 'voice' : 'text',
        signals: freshSignals
      }),
      keepalive: true
    }).catch(() => { });
  }

  root.A360_OLLIE_INTEL = {
    analyzeMessage,
    processInteraction,
    MIN_CONFIDENCE
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
