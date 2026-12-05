import { DATA } from './data-extract.mjs';

export const COLLEGE_DETAIL_SLUGS = [
  'abes-engineering-college',
  'bennett-university',
  'graphic-era-university',
  'woxsen-university',
  'srm-ist-chennai',
  'alliance-university',
  'iit-madras',
  'iit-delhi',
  'aiims-new-delhi',
  'iim-ahmedabad',
  'nlsiu-bengaluru',
  'nift-delhi'
];

export const COLLEGE_PROFILES = {
  'abes-engineering-college': {
    overview: 'ABES Engineering College (established 2000) is an AICTE-approved, NAAC-accredited engineering and management institution located on NH-24 (Campus 1, 19th KM Stone, Delhi–Meerut Expressway), Ghaziabad in the Delhi NCR region. It operates under affiliation to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow, with UGC autonomous curriculum status for eligible programmes.',
    distinction: 'Key parent check: Confirm whether admission is taken via centralized UPTAC (AKTU) counselling rounds or Institutional/Direct Merit seats (for eligible 10+2 PCM candidates within AKTU guidelines), as Tuition Fee Waiver (TFWS) seats are allotted strictly through UPTAC online counselling.',
    programmes: [
      ['B.Tech (CSE, AI & ML, Data Science, IT, ECE, EN, ME)', '4 Years', '10+2 with Physics, Chemistry & Maths (AKTU / UPTAC norms)', 'JEE Main (UPTAC Counselling) / Direct Merit'],
      ['MCA (Master of Computer Applications)', '2 Years', 'Bachelor degree with Mathematics at 10+2 or Graduation', 'CUET PG (UPTAC) / Institutional'],
      ['MBA (Master of Business Administration)', '2 Years', 'Bachelor degree with 50% aggregate (45% reserved)', 'CUET PG / CAT / MAT / CMAT']
    ],
    admissionSteps: [
      'Register for JEE Main (for B.Tech) or CUET PG (for MBA/MCA) via the official NTA portal.',
      'Participate in UPTAC (uptac.admissions.nic.in) central choice-filling rounds and upload Class 10/12, category/EWS, and domicile records.',
      'Alternatively, check official ABES institutional enquiry/merit notices on abes.ac.in if seats remain open per AKTU rules.',
      'Download official seat allotment, pay university confirmation fee via portal, and complete physical document reporting in Ghaziabad.'
    ],
    feeAndHostelNote: 'Indicative Year-1 academic tuition starts around ₹1,45,000/yr; estimated 4-year tuition totals ~₹5,80,000 excluding refundable security deposits, university exam fees, and optional on-campus hostel + mess charges (billed separately per room occupancy type — verify exact 2026–27 schedule on abes.ac.in).',
    scholarshipNote: 'Eligible UP domicile students meeting family-income ceilings may apply for UP Government Post-Matric Scholarship reimbursement and UPTAC TFWS (Tuition Fee Waiver) supernumerary seats during UPTAC choice filling.',
    verificationChecks: [
      'Confirm exact academic-session fee circular (academic + hostel + university exam fee) on abes.ac.in before paying token deposit.',
      'Verify JEE Main vs. Direct 10+2 PCM eligibility cutoff if applying outside centralized UPTAC rounds.',
      'Review branch-wise median salary and higher-study figures in the official NIRF Institutional Data PDF on nirfindia.org rather than relying solely on headline placement numbers.'
    ],
    peerSlugs: ['bennett-university', 'graphic-era-university', 'srm-ist-chennai'],
    relatedLinks: [
      ['../../engineering-counselling/', 'JoSAA, CSAB & UPTAC Counselling Guide'],
      ['../../courses/btech/', 'B.Tech Eligibility & Career Guide'],
      ['../../scholarships-education-loans/', 'UP Scholarships & Education Loans'],
      ['../../reviews.html', 'Read Student Reviews']
    ],
    faqs: [
      { q: 'Which university is ABES Engineering College affiliated to?', a: 'ABES Engineering College is affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow, with AICTE approval for its technical programmes. Always verify active affiliation status on ak.tu.ac.in / aicte-india.org.' },
      { q: 'Is JEE Main compulsory for B.Tech admission at ABES Ghaziabad?', a: 'Centralized UPTAC counselling seats primarily allocate B.Tech seats using JEE Main ranks. For vacant/management quota eligibility rules and Class 12 PCM minimum percentages, confirm the current academic session notice on uptac.admissions.nic.in and abes.ac.in.' },
      { q: 'Does ₹1,45,000/yr include hostel and mess charges?', a: 'No. Around ₹1,45,000/yr is the indicative academic fee benchmark. Separate annual charges apply for hostel rooms (AC/Non-AC), mess dining, university exam fees, and one-time refundable caution deposits.' },
      { q: 'Are UP Tuition Fee Waiver (TFWS) seats available?', a: 'TFWS seats in AKTU-affiliated colleges are allotted strictly through centralized UPTAC online counselling for eligible UP-domicile students meeting official income limits — they cannot be allotted via walk-in enquiries.' }
    ]
  },

  'bennett-university': {
    overview: 'Bennett University (Greater Noida, Uttar Pradesh) was established by the Times of India Group under the Uttar Pradesh State Private University Act and holds UGC Section 2(f) recognition. Its 68-acre residential campus in Techzone II, Greater Noida houses Schools of Engineering & Applied Sciences, Management, Law, Liberal Arts, and Media.',
    distinction: 'Key parent check: Bennett University is a fully residential private university with mandatory or common hostel living for outstation undergraduates — budget Year-1 tuition AND annual residential hostel + mess fees together, and read minimum CGPA scholarship-continuation clauses carefully.',
    programmes: [
      ['B.Tech (CSE, AI, Data Science, ECE, Biotechnology, Engineering Physics)', '4 Years', '10+2 with Physics, Maths & 3rd technical subject (min 65%–70% typical — verify portal)', 'JEE Main / 10+2 Merit / SAT'],
      ['BBA / BCA (Honours & Research tracks)', '3–4 Years', '10+2 pass from recognized board (min percentage per official brochure)', '10+2 Merit / CUET UG'],
      ['BA LLB (Hons) / BBA LLB (Hons)', '5 Years', '10+2 pass (BCI approved)', 'CLAT / LSAT-India / BU Law Assessment'],
      ['MBA (Business Administration)', '2 Years', 'Bachelor degree with 50%+ aggregate', 'CAT / XAT / CMAT / NMAT / GMAT / BU-MAT']
    ],
    admissionSteps: [
      'Submit the online application form directly at bennett.edu.in/admissions/ and upload Class 10, Class 12 (or predicted) and entrance test scorecards.',
      'Appear for personal interview / assessment (where applicable for Law/Management) or submit JEE Main / 10+2 PCM scores for B.Tech shortlisting.',
      'Inspect the provisional offer letter, paying close attention to total Year-1 tuition + hostel deposit due dates and UGC refund rules.',
      'Accept the offer via official university portal and submit original migration/mark sheets during physical registration.'
    ],
    feeAndHostelNote: 'Indicative Year-1 engineering tuition sits around ₹4,25,000/yr (~₹17,00,000+ across 4 years for B.Tech, higher in select CSE tracks or lower for BBA/BCA — verify exact course-wise sheet at bennett.edu.in). Twin/triple AC hostel + mess fees are charged separately every year.',
    scholarshipNote: 'Academic merit scholarships (often slabbed 10% to 50% on Year-1 tuition based on Class 12 board % or JEE Main percentile) generally require maintaining a minimum CGPA and zero disciplinary infractions to continue into Years 2–4.',
    verificationChecks: [
      'Calculate combined 4-year cost (Tuition + Hostel + Registration + Annual Fee Escalation) using our Cost Calculator before locking.',
      'Read exact CGPA threshold required in Year 1 to retain your tuition scholarship in Years 2, 3, and 4.',
      'Confirm BCI approval renewal for 5-year BA LLB / BBA LLB programmes on barcouncilofindia.org / bennett.edu.in.'
    ],
    peerSlugs: ['abes-engineering-college', 'srm-ist-chennai', 'woxsen-university'],
    relatedLinks: [
      ['../../courses/btech/', 'B.Tech Career & Eligibility Guide'],
      ['../../courses/mba/', 'MBA & PGDM Admission Guide'],
      ['../../blog/college-application-forms-deadlines-guide/', 'Private University Form & Refund Rules'],
      ['../../compare-colleges/?ids=bennett,srmchennai,abes', 'Compare Bennett vs SRM vs ABES']
    ],
    faqs: [
      { q: 'Is Bennett University degree valid for government jobs and IIT M.Tech / IIM MBA?', a: 'Yes. Bennett University is established under a Uttar Pradesh State Act and recognized under UGC Section 2(f), making its degrees valid for GATE, CAT, UPSC, and international Master’s applications.' },
      { q: 'How are Bennett B.Tech merit scholarships renewed after Year 1?', a: 'Students typically receive entry scholarships on Year-1 tuition based on 10+2 marks or JEE percentile, but continuation into subsequent years requires maintaining the prescribed minimum CGPA in university exams.' },
      { q: 'What is the real 4-year budget for outstation students?', a: 'Add 4 years of tuition (~₹17L+ for standard B.Tech tracks, varying by year of entry), one-time refundable security deposit, and 4 years of AC hostel + mess charges before comparing net ROI.' },
      { q: 'Can students join Bennett B.Tech without JEE Main?', a: 'Verify the current admission brochure on bennett.edu.in — Bennett traditionally evaluates both JEE Main scores and Class 12 Physics + Mathematics + Best Subject aggregate percentages depending on the round.' }
    ]
  },

  'graphic-era-university': {
    overview: 'Graphic Era (Deemed to be University), located in Clement Town, Dehradun (Uttarakhand), holds UGC Section 3 Deemed University status, AICTE approvals for technical programmes, NAAC accreditation, and national NIRF participation. It offers B.Tech, BCA, BBA, MBA, B.Sc, and allied programmes in a Himalayan valley campus.',
    distinction: 'Crucial student clarification: Graphic Era Deemed University (GEU, geu.ac.in — Clement Town campus) is a distinct entity from Graphic Era Hill University (GEHU — Bhimtal/Haldwani/Dehradun campuses). Fee structures, cutoffs, degree titles, and scholarship slabs differ between GEU Deemed and GEHU — always confirm which university campus appears on your offer letter.',
    programmes: [
      ['B.Tech (CSE, AI & Data Science, Cybersecurity, Cloud, Mechanical, Civil)', '4 Years', '10+2 with PCM (60%+ typical)', 'JEE Main / 10+2 Merit (GEU Admissions)'],
      ['BCA / BBA / B.Com (Hons)', '3–4 Years', '10+2 pass from recognized board', '10+2 Merit / CUET'],
      ['MCA / MBA', '2 Years', 'Graduate with 50%+ aggregate', 'CAT / MAT / CMAT / CUET PG / GEU Process']
    ],
    admissionSteps: [
      'Verify whether you are applying to GEU (Deemed University, geu.ac.in) or Graphic Era Hill University (GEHU).',
      'Apply online at geu.ac.in with Class 10/12 marksheets and JEE Main / entrance test scorecards.',
      'Check applicable academic merit, girl-child, defence-ward, or Uttarakhand domicile rebates (subject to official terms).',
      'Complete seat confirmation payment through the official geu.ac.in portal and verify UGC refund timelines.'
    ],
    feeAndHostelNote: 'Indicative annual academic tuition starts around ₹2,20,000/yr depending on engineering specialization (~₹8,80,000+ over 4 years for tuition — verify specialization-wise semester chart + hostel/laundry/exam fee at geu.ac.in).',
    scholarshipNote: 'Graphic Era typically offers tiered academic merit scholarships on tuition based on Class 12 / JEE score along with separate Uttarakhand hill-domicile rebates — check renewal SGPA/CGPA criteria in writing.',
    verificationChecks: [
      'Confirm whether your offer letter is from GEU (Deemed) or GEHU (Hill University) before depositing fees.',
      'Request the complete 8-semester fee sheet including tuition, exam fee, alumni/degree charges, and hostel.',
      'Cross-check NIRF Institutional Data PDFs and NAAC cycle validity on nirfindia.org and ugc.gov.in.'
    ],
    peerSlugs: ['abes-engineering-college', 'bennett-university', 'alliance-university'],
    relatedLinks: [
      ['../../courses/btech/', 'B.Tech Admission Guide'],
      ['../../courses/bba-bca/', 'BBA vs BCA Comparison Guide'],
      ['../../rankings.html', 'Check NIRF Methodology & Scores'],
      ['../../reviews.html', 'Student Reviews & Feedback']
    ],
    faqs: [
      { q: 'What is the difference between GEU Deemed University and Graphic Era Hill University?', a: 'GEU is a UGC Section 3 Deemed-to-be University in Clement Town, Dehradun (geu.ac.in), while GEHU is a separate Uttarakhand State Private University with campuses in Dehradun, Bhimtal, and Haldwani. Tuition fees and admission rules differ.' },
      { q: 'Does Graphic Era Deemed University accept JEE Main and CUET?', a: 'Yes, check geu.ac.in for exact weightage given to JEE Main percentile, CUET scores, and Class 12 board percentages across B.Tech, BCA, BBA, and MBA admissions.' },
      { q: 'How does UGC refund policy protect students if they later get a JoSAA NIT seat?', a: 'Like all UGC-recognized Deemed universities, GEU must comply with annual UGC Fee Refund Notifications. Obtain the university’s published refund schedule before paying Year-1 confirmation fees.' },
      { q: 'What additional expenses apply beyond ₹2,20,000/yr?', a: 'Check separate charges for campus hostels (triple/double/single), mess, university exam fees, and one-time admission registration fees.' }
    ]
  },

  'woxsen-university': {
    overview: 'Woxsen University is a UGC-recognized State Private University situated on a 200-acre residential campus in Kamkole (Sadasivpet corridor), Hyderabad, Telangana. Known for its School of Business, School of Technology, School of Arts & Design, Architecture, Law, and Liberal Arts, Woxsen follows an applied, cohort-based residential learning model.',
    distinction: 'Key parent check: Because Woxsen operates a mandatory or deeply integrated residential campus ~60 km from central Hyderabad, academic tuition AND residential hostel + dining charges form a single high multi-year financial commitment — verify the complete resident fee schedule (plus international exchange travel costs) upfront.',
    programmes: [
      ['MBA (General, Business Analytics, Financial Services)', '2 Years', 'Bachelor degree (50% min)', 'CAT / XAT / NMAT / GMAT / GRE / WAT'],
      ['B.Tech (CSE, AI & ML, Data Science, IoT & Cybersecurity)', '4 Years', '10+2 PCM (55%–60% typical)', 'JEE Main / W-JEET / SAT / VITEEE'],
      ['BBA (Hons) / B.Des (Hons) / BA LLB (Hons)', '3–5 Years', '10+2 pass (all streams)', 'CUET / Woxsen Aptitude / WDT / CLAT + PI']
    ],
    admissionSteps: [
      'Complete the online application on woxsen.edu.in selecting your preferred school and submitting national entrance scores (or registering for W-JEET / WAT / WDT).',
      'Attend the mandatory online psychometric/aptitude assessment and Personal Interview (PI) round.',
      'Review composite offer & merit scholarship award (if granted) alongside total residential tuition + hostel + food billing.',
      'Verify official seat confirmation and withdrawal refund clauses before transferring Year-1 commitment fee.'
    ],
    feeAndHostelNote: 'Indicative annual academic tuition starts around ₹3,25,000/yr for UG tracks (MBA 2-year total residential outlays are substantially higher — confirm exact school-wise tuition + AC/Non-AC hostel + dining table directly on woxsen.edu.in).',
    scholarshipNote: 'Woxsen offers merit scholarships evaluated on composite entrance score + Personal Interview performance — always ask in writing whether scholarships apply only to academic tuition or across all years.',
    verificationChecks: [
      'Confirm composite total fee including mandatory hostel + dining + international immersion (if optional vs compulsory).',
      'Check BCI approval for Law and COA approval for B.Arch on official regulatory portals.',
      'Compare total MBA cost vs median package disclosures before choosing specialized private MBA tracks.'
    ],
    peerSlugs: ['alliance-university', 'bennett-university', 'srm-ist-chennai'],
    relatedLinks: [
      ['../../mba-admission-guidance/', 'MBA & PGDM Admission Guidance'],
      ['../../courses/mba/', 'MBA Career & ROI Guide'],
      ['../../compare-colleges/?ids=woxsen,alliance,bennett', 'Compare Woxsen vs Alliance vs Bennett'],
      ['../../scholarships-education-loans/', 'Education Loans & Scholarships']
    ],
    faqs: [
      { q: 'What entrance exams does Woxsen University accept?', a: 'Woxsen accepts national exams such as JEE Main (B.Tech), CAT/XAT/NMAT/GMAT/GRE (MBA), and CLAT/LSAT (Law), as well as its own institutional tests (W-JEET, WAT, WDT) followed by a Personal Interview.' },
      { q: 'Is hostel mandatory at Woxsen Hyderabad?', a: 'Due to its remote residential Kamkole campus structure outside Hyderabad city, residential accommodation is strongly integrated/required for most full-time programmes — confirm current day-scholar exceptions on woxsen.edu.in.' },
      { q: 'Is Woxsen University recognized by UGC?', a: 'Yes, Woxsen University is established as a State Private University under the Telangana State Private Universities Act and listed by UGC.' },
      { q: 'Does ₹3,25,000/yr cover MBA total fees too?', a: 'No. Around ₹3,25,000/yr reflects indicative annual UG tuition benchmarks; MBA 2-year tuition and residential charges sit in a higher fee bracket — verify programme-specific fee tables on woxsen.edu.in.' }
    ]
  },

  'srm-ist-chennai': {
    overview: 'SRM Institute of Science & Technology (SRMIST), Kattankulathur (Chennai, Tamil Nadu), is a major UGC Section 3 Deemed-to-be University and NAAC A++ accredited multi-stream institution known especially for large-scale B.Tech engineering cohorts, research labs, medical/allied health sciences, and management.',
    distinction: 'Key parent check: SRM operates multiple campuses across India — Kattankulathur Main Campus (Chennai), Ramapuram, Vadapalani, Tiruchirappalli, NCR Modinagar (UP), and separate state universities (SRM AP, SRM Sonepat). Tuition tiers, cutoffs, and placement ecosystems differ significantly between KTR Main Campus and satellite campuses.',
    programmes: [
      ['B.Tech (CSE Core, AI & ML, Data Science, ECE, Aerospace, Biotech, Mechanical)', '4 Years', '10+2 PCM with 60% min aggregate (check srmist.edu.in)', 'SRMJEEE (Remote Proctored) / JEE Main (check round)'],
      ['M.Tech / MBA / MCA', '2 Years', 'Relevant Bachelor degree with 50%–60% aggregate', 'GATE / SRMJEEE PG / CAT / XAT / MAT / SRMJEEM'],
      ['MBBS / BDS / Allied Health (SRM Medical College Hospital)', '5.5 Years (MBBS)', '10+2 PCB + NEET UG Qualify', 'MCC Deemed University Centralized Counselling (mcc.nic.in)']
    ],
    admissionSteps: [
      'Register for SRMJEEE on applications.srmist.edu.in (for Engineering) in Phase 1, Phase 2, or Phase 3.',
      'Take the online remote-proctored SRMJEEE examination following strict system/proctor rules.',
      'Check rank and participate in SRM online choice filling selecting Campus (KTR vs others) and exact B.Tech Specialization.',
      'Pay the full Year-1 tuition + registration fee within the short allotment window to lock the seat.'
    ],
    feeAndHostelNote: 'Indicative Year-1 B.Tech tuition starts around ₹2,75,000/yr in lower-tier core branches and rises noticeably higher (~₹4,25,000–₹4,75,000/yr) in CSE and high-demand AI specializations (~₹11L–₹19L+ 4-year tuition range excluding AC/Non-AC hostel + mess + one-time counseling fee — verify branch-wise table on srmist.edu.in).',
    scholarshipNote: 'Founder’s Scholarships & Socio-Economic/Merit waivers exist primarily for top SRMJEEE rank holders — verify renewal conditions and whether scholarships apply to CSE specialized tracks.',
    verificationChecks: [
      'Check exact campus name and specialization tuition fee (Core CSE vs Core ECE/Mech differ greatly).',
      'For MBBS/BDS at SRM Medical College, never pay third-party agents — Deemed MBBS seats are allotted strictly via mcc.nic.in.',
      'Inspect hostel room type availability (attached washroom/AC vs non-AC) and annual mess cost separately.'
    ],
    peerSlugs: ['bennett-university', 'abes-engineering-college', 'woxsen-university'],
    relatedLinks: [
      ['../../courses/btech/', 'B.Tech Admissions & Branch Comparison'],
      ['../../engineering-counselling/', 'Compare SRMJEEE vs JoSAA / UPTAC'],
      ['../../live-forms.html', 'University Application Portals Directory'],
      ['../../compare-colleges/?ids=srmchennai,bennett,abes', 'Compare SRM vs Bennett vs ABES']
    ],
    faqs: [
      { q: 'Does SRM Kattankulathur accept JEE Main without SRMJEEE?', a: 'Policies vary across admission phases. Typically SRMJEEE is the primary gateway for B.Tech counselling and branch preference allotment at KTR Campus — verify current phase rules on applications.srmist.edu.in.' },
      { q: 'Why do SRM B.Tech fees vary so much across branches?', a: 'In recent cycles, SRMIST uses tiered annual tuition where Computer Science & specialized AI/Data tracks carry higher annual tuition than Mechanical, Civil, or Electrical branches. Check exact specialization fees before locking choices.' },
      { q: 'How are SRM Medical College MBBS seats allotted?', a: 'As a Deemed University, 100% of SRM Medical College MBBS/MD seats are allotted strictly through centralized MCC (mcc.nic.in) counselling based on NEET UG / NEET PG rank.' },
      { q: 'Is SRMJEEE held in multiple phases?', a: 'Yes, SRMIST typically runs Phases 1, 2, and 3 across spring/summer, though top KTR CSE seats fill heavily in earlier phases.' }
    ]
  },

  'alliance-university': {
    overview: 'Alliance University (Bengaluru, Karnataka) is a UGC-recognized Private University established under Karnataka State Act No. 34 of 2010, located on a green campus in Anekal, Bengaluru. Its core schools include Alliance School of Business, Alliance School of Law, Alliance College of Engineering & Design, and Liberal Arts.',
    distinction: 'Key parent check: Confirm exact approval per school (BCI approval for Law, AICTE for eligible Engineering/MBA tracks) and budget commute/hostel realistically since the campus sits in Anekal (~30–35 km from central Bengaluru).',
    programmes: [
      ['MBA (Flagship) / Executive MBA', '2 Years', 'Bachelor degree with 50% aggregate (45% SC/ST)', 'CAT / XAT / NMAT / GMAT / MAT / CMAT / AMAT + PI'],
      ['BA LLB (Hons) / BBA LLB (Hons) / LLB', '5 Yrs / 3 Yrs', '10+2 (45% UR) / Graduation for 3-yr LLB', 'CLAT / LSAT-India / ACLAT + PI'],
      ['B.Tech (CSE, AI & ML, Data Science, Aerospace, Mechanical)', '4 Years', '10+2 PCM (50%–60% aggregate)', 'JEE Main / KCET / COMEDK / AUEET'],
      ['BBA (Hons) / BCA / B.Com', '3–4 Years', '10+2 from recognized board', 'AUSAT / 10+2 Merit']
    ],
    admissionSteps: [
      'Apply online at alliance.edu.in picking your programme and uploading Class 10/12, graduation, and national entrance scores.',
      'Take Alliance University’s institutional test (AUSAT / AMAT / AUEET / ACLAT) if not applying purely via national test score.',
      'Attend the Online Personal Interview (PI) evaluating communication, academic readiness, and statement of purpose.',
      'Receive official admission offer, verify fee deadlines, and compare total annual + hostel outlays.'
    ],
    feeAndHostelNote: 'Indicative UG academic tuition starts around ₹2,00,000–₹3,50,000/yr depending on stream (B.Tech/Law vs MBA 2-year packages sitting higher around ₹15L total MBA tuition range — verify current 2026–27 fee schedule directly at alliance.edu.in).',
    scholarshipNote: 'Merit scholarships exist on CAT/XAT/CLAT/JEE/AUSAT percentiles as well as sports and defence categories — verify exact renewal terms and fee waivers per semester.',
    verificationChecks: [
      'Verify BCI active list approval for Law programmes and AICTE/UGC compliance on official regulatory portals.',
      'Account for Anekal campus hostel + mess OR daily Bengaluru shuttle bus fees in annual cost.',
      'Ask for school-specific median placement reports (School of Business vs Law vs Engineering differ widely).'
    ],
    peerSlugs: ['woxsen-university', 'bennett-university', 'srm-ist-chennai'],
    relatedLinks: [
      ['../../mba-admission-guidance/', 'MBA & PGDM Admission Guidance'],
      ['../../courses/mba/', 'MBA Eligibility & Fees Guide'],
      ['../../compare-colleges/?ids=alliance,woxsen,bennett', 'Compare Alliance vs Woxsen vs Bennett'],
      ['../../reviews.html', 'Read Student Reviews']
    ],
    faqs: [
      { q: 'Where is Alliance University located inside Bangalore?', a: 'Its main residential campus is situated in Chikkahagade Cross, Chandapura–Anekal Main Road, Bengaluru (southern corridor near Electronic City/Anekal). Check daily shuttle or hostel options during admission.' },
      { q: 'Are Alliance Law programmes approved by Bar Council of India (BCI)?', a: 'Verify active session-wise BCI recognition for Alliance School of Law alongside UGC Private University status directly on alliance.edu.in and barcouncilofindia.org.' },
      { q: 'Does Alliance accept KCET and COMEDK for B.Tech?', a: 'Yes, Karnataka domicile students often apply via KCET while non-Karnataka/All-India applicants use JEE Main, COMEDK, or AUEET. Check seat-quota rules directly on alliance.edu.in.' },
      { q: 'Can I apply to Alliance MBA without CAT?', a: 'Yes — Alliance accepts XAT, NMAT, CMAT, MAT, GMAT, and KMAT in addition to its own Alliance Management Aptitude Test (AMAT) + Personal Interview.' }
    ]
  },

  'iit-madras': {
    overview: 'Indian Institute of Technology Madras (established 1959, Chennai, Tamil Nadu) is an Institute of National Importance governed under the Institutes of Technology Act, 1961. In NIRF India Rankings 2025, IIT Madras ranked #1 Overall, #1 Engineering, and #2 among Research Institutions.',
    distinction: 'Key verification point: Full-time on-campus B.Tech admission requires qualifying BOTH JEE Main and JEE Advanced followed by centralized JoSAA counselling, whereas IIT Madras’s BS in Data Science & Applications runs independently via study.iitm.ac.in with an open qualifier track.',
    programmes: [
      ['B.Tech / Dual Degree (CSE, EE, Mech, Aero, Chem, Metallurgy, Naval)', '4–5 Years', '10+2 PCM + Top 20%ile / 75% criteria per JoSAA + JEE Advanced rank', 'JEE Main → JEE Advanced (JoSAA)'],
      ['BS in Data Science & Applications (Online Mode)', '3–4 Years', 'Class 12 / equivalent + Qualifier Exam (flexible exits)', 'study.iitm.ac.in Qualifier Track'],
      ['M.Tech / MBA (DoMS) / MS by Research', '2–3 Years', 'B.Tech / Graduate degree with valid test cutoff', 'GATE (COAP) / CAT (MBA) / Research Interview']
    ],
    admissionSteps: [
      'Qualify JEE Main Paper 1 (top 2,50,000 candidates) and clear JEE Advanced cutoffs.',
      'Submit branch preference order cleanly on josaa.nic.in using verified IITM closing rank history.',
      'Complete online seat acceptance, JoSAA fee payment, and document upload before physical reporting in Chennai.',
      'For Online BS Data Science or Research/M.Tech admissions, apply directly via study.iitm.ac.in or research.iitm.ac.in.'
    ],
    feeAndHostelNote: 'General-category UG/B.Tech semester fees sit near ₹1.41 lakh per semester including academic and institutional dues, while SC/ST/PwD students and eligible low-income families receive statutory central government tuition waivers (confirm current semester schedule directly at fees.iitm.ac.in).',
    scholarshipNote: 'Central Govt Merit-cum-Means (MCM) scholarships, SC/ST free-mess/tuition exemptions, and Institute Free Studentships cover eligible students once income certificates are verified.',
    verificationChecks: [
      'Confirm JoSAA category & annual income certificate issue date rules (post April 1) prior to upload.',
      'Distinguish campus B.Tech/Dual Degree seats (via JEE Advanced) from the flexible Online BS Degree track (via study.iitm.ac.in).',
      'Review official branch-wise Career & Placement statistics directly on placements.iitm.ac.in / nirfindia.org.'
    ],
    peerSlugs: ['iit-delhi', 'iim-ahmedabad', 'srm-ist-chennai'],
    relatedLinks: [
      ['../../engineering-counselling/', 'JoSAA, CSAB & UPTAC Counselling Guide'],
      ['../../courses/btech/', 'B.Tech Admission & Fee Guide'],
      ['../../rankings.html', 'Full NIRF 2025 Rankings (11 Categories)'],
      ['../../compare-colleges/?ids=iitm,iitd,iitb', 'Compare IIT Madras vs IIT Delhi vs IIT Bombay']
    ],
    faqs: [
      { q: 'What is IIT Madras’s NIRF 2025 rank across categories?', a: 'Per official NIRF India Rankings 2025 (nirfindia.org), IIT Madras ranked #1 in Overall, #1 in Engineering, and #2 among Research Institutions.' },
      { q: 'Can students join IIT Madras without JEE Advanced?', a: 'Full-time B.Tech requires JEE Advanced via JoSAA. However, IIT Madras offers its recognized BS in Data Science & Applications through an independent qualifier process on study.iitm.ac.in without requiring JEE rank.' },
      { q: 'Are IIT Madras tuition fee waivers available for middle-income families?', a: 'Yes — under Ministry of Education guidelines applied across IITs, SC/ST/PwD students and students with annual family income below ₹1 lakh receive 100% tuition remission, while ₹1L–₹5L income bands qualify for a 2/3 tuition remission (verify exact terms at fees.iitm.ac.in).' },
      { q: 'Where are official IIT Madras semester fee circulars published?', a: 'Official tuition, institute dues, and hostel fee circulars are published exclusively on fees.iitm.ac.in and iitm.ac.in.' }
    ]
  },

  'iit-delhi': {
    overview: 'Indian Institute of Technology Delhi (established 1961, Hauz Khas, New Delhi) is an Institute of National Importance and Institution of Eminence. In NIRF 2025, IIT Delhi ranked #2 Engineering, #3 Overall, #3 Research Institutions, and #5 Management (DMS).',
    distinction: 'Key distinction: While engineering B.Tech admissions route through JEE Advanced (JoSAA), IIT Delhi’s B.Des degree admits via UCEED, and its flagship MBA (Department of Management Studies) admits via CAT scores.',
    programmes: [
      ['B.Tech / Dual Degree (CSE, Maths & Computing, EE, Mech, Biotech, Textile)', '4–5 Years', '10+2 PCM + JoSAA eligibility + JEE Advanced', 'JEE Advanced (JoSAA)'],
      ['B.Des (Bachelor of Design)', '4 Years', '10+2 pass + valid UCEED score', 'UCEED Entrance & Counselling'],
      ['MBA / MBA Telecom (DMS IIT Delhi)', '2 Years', 'Bachelor degree + valid CAT percentile & PI', 'CAT Score (Direct Shortlisting at DMS)'],
      ['M.Tech / M.Sc / PhD', '2–5 Years', 'Relevant Bachelor degree + national score', 'GATE (COAP) / IIT JAM']
    ],
    admissionSteps: [
      'Clear JEE Main and qualify JEE Advanced (or sit UCEED for B.Des / CAT for MBA / GATE for M.Tech).',
      'Lock IIT Delhi branch choices carefully inside JoSAA choice filling based on historical closing ranks.',
      'Complete seat confirmation on ecampus.iitd.ac.in/scorner and arrange Board of Hostel Management (BHM) dues on bhm.iitd.ac.in.',
      'Complete original document verification in Hauz Khas, New Delhi.'
    ],
    feeAndHostelNote: 'New-entrant General/OBC UG tuition and institutional dues sit around ₹1.12+ lakh per semester (~₹2.25L/yr), excluding separate BHM hostel & mess advances (SC/ST/PwD and <₹1L family income receive full tuition waivers; verify current fee circular at ecampus.iitd.ac.in/scorner).',
    scholarshipNote: 'IIT Delhi provides MCM scholarships, donor awards, and Central Sector SC/ST fee remissions managed via the Student Corner ERP.',
    verificationChecks: [
      'Confirm separate IIT Delhi admissions portal URLs by degree (JoSAA for B.Tech vs uceed.iitb.ac.in for B.Des vs dms.iitd.ac.in for MBA).',
      'Check annual hostel/mess seat allotment circulars on bhm.iitd.ac.in separately from tuition.',
      'Cross-check NIRF 2025 Institutional Data PDFs for median salary across UG vs PG tracks.'
    ],
    peerSlugs: ['iit-madras', 'iim-ahmedabad', 'bennett-university'],
    relatedLinks: [
      ['../../engineering-counselling/', 'JoSAA & Engineering Counselling Strategy'],
      ['../../courses/btech/', 'B.Tech Eligibility & Fees Guide'],
      ['../../compare-colleges/?ids=iitd,iitm,dtu', 'Compare IIT Delhi vs IIT Madras vs DTU'],
      ['../../scholarships-education-loans/', 'Central Scholarships & Education Loans']
    ],
    faqs: [
      { q: 'Does IIT Delhi offer an MBA programme?', a: 'Yes — IIT Delhi’s Department of Management Studies (DMS) offers a flagship MBA ranked #5 in NIRF 2025 Management, admitting students via CAT followed by personal interviews.' },
      { q: 'Which exam grants admission to IIT Delhi B.Des?', a: 'B.Des admissions at IIT Delhi are strictly via UCEED (conducted by IIT Bombay), not JEE Advanced.' },
      { q: 'How much is IIT Delhi’s B.Tech semester tuition?', a: 'Standard General/OBC UG fees run roughly ₹1.12+ lakh per semester excluding hostel/mess, subject to income-based and SC/ST/PwD statutory tuition waivers on ecampus.iitd.ac.in.' },
      { q: 'What was IIT Delhi’s NIRF 2025 Engineering & Management rank?', a: 'IIT Delhi ranked #2 in Engineering, #3 Overall, #3 Research, and #5 in Management in NIRF India Rankings 2025.' }
    ]
  },

  'aiims-new-delhi': {
    overview: 'All India Institute of Medical Sciences (AIIMS New Delhi, established 1956, Ansari Nagar, New Delhi) is an autonomous Institute of National Importance under the Ministry of Health & Family Welfare. Ranked #1 in Medical in NIRF India Rankings 2025, it sets India’s benchmark for subsidized public medical education and tertiary care.',
    distinction: 'Key parent check: AIIMS New Delhi does NOT run a separate MBBS entrance test — all AIIMS MBBS seats (100% Open All India Quota with zero state domicile lock) allocate strictly via NEET UG rank on MCC (mcc.nic.in). Conversely, PG MD/MS runs through INI-CET at aiimsexams.ac.in.',
    programmes: [
      ['MBBS (Bachelor of Medicine & Bachelor of Surgery)', '5.5 Years (incl. 1-yr CRMI)', '10+2 PCB + English (min 60% Gen/OBC; 50% SC/ST) + NEET UG top rank', 'NEET UG via MCC 100% AIIMS Quota'],
      ['B.Sc (Hons) Nursing / Allied Paramedical', '3–4 Years', '10+2 PCB (AIIMS Nursing criteria — women-only for Hons Nursing at AIIMS Delhi)', 'AIIMS B.Sc Entrance (aiimsexams.ac.in)'],
      ['MD / MS / DM / M.Ch', '3 Years', 'MBBS + internship + INI-CET rank', 'INI-CET (aiimsexams.ac.in)']
    ],
    admissionSteps: [
      'Register and score competitively in NTA NEET UG (neet.nta.nic.in).',
      'Register for MCC Centralized Counselling (mcc.nic.in) under the 100% AIIMS / Central Institutions quota track.',
      'Place AIIMS New Delhi MBBS at the top of MCC choice filling (note historical R1 closing rank sits near AIR ~47 UR).',
      'Report to Ansari Nagar, New Delhi with originals, medical fitness verification, and nominal fee receipt.'
    ],
    feeAndHostelNote: 'AIIMS New Delhi charges nominal statutory MBBS fees of roughly ₹5,856 in total initial charges (~₹1,628 academic/institutional fees + ~₹4,228 initial hostel & caution dues per official prospectus — confirm latest MCC bulletin).',
    scholarshipNote: 'Due to deep central funding (~₹5,856 MBBS total outlay plus ~₹26,300/month statutory internship stipend — verify latest circular), tuition burden is negligible compared to private MBBS.',
    verificationChecks: [
      'Confirm AIIMS MBBS eligibility marks in Class 12 PCB+English (historically 60% Gen/EWS/OBC, 50% SC/ST) separately from generic 50% NEET eligibility.',
      'Use ONLY mcc.nic.in for MBBS counselling and aiimsexams.ac.in for AIIMS Nursing/Paramedical/INI-CET notices.',
      'Verify latest internship stipend & hostel rules directly during MCC allotment reporting.'
    ],
    peerSlugs: ['iit-delhi', 'srm-ist-chennai', 'iit-madras'],
    relatedLinks: [
      ['../../neet-guidance.html', 'NEET UG Cutoffs & MCC 15% AIQ Explorer'],
      ['../../courses/mbbs/', 'MBBS Eligibility & Total Cost Guide'],
      ['../../private-medical-college-fees/', 'Compare Govt vs Private 5.5-Yr MBBS Cost'],
      ['../../compare-colleges/?ids=aiimsd,jipmer,cmc', 'Compare AIIMS vs JIPMER vs CMC Vellore']
    ],
    faqs: [
      { q: 'Does AIIMS New Delhi conduct a separate entrance exam for MBBS?', a: 'No — since the NMC/NT A unified test reform, MBBS admissions across all AIIMS campuses run strictly through NEET UG ranks allotted by MCC (mcc.nic.in).' },
      { q: 'Why are AIIMS New Delhi MBBS fees only ₹5,856?', a: 'AIIMS campuses are funded directly by the Ministry of Health & Family Welfare as Institutes of National Importance to subsidize public healthcare education and service.' },
      { q: 'Is there any Delhi State domicile reservation in AIIMS New Delhi MBBS?', a: 'No — all AIIMS MBBS seats are open 100% All India (subject to Central Govt OBC-NCL, EWS, SC, ST, and PwBD statutory quotas).' },
      { q: 'What exam grants admission to AIIMS MD/MS postgraduate residency?', a: 'Postgraduate MD/MS seats at AIIMS New Delhi, JIPMER, and PGIMER allocate via INI-CET conducted by AIIMS Exams (aiimsexams.ac.in), separate from NEET PG.' }
    ]
  },

  'iim-ahmedabad': {
    overview: 'Indian Institute of Management Ahmedabad (established 1961, Vastrapur, Ahmedabad, Gujarat) is an Institute of National Importance under the IIM Act, 2017 and EQUIS-accredited management school. It holds #1 Rank in Management in NIRF India Rankings 2025.',
    distinction: 'Key applicant clarity: IIM Ahmedabad’s flagship 2-year MBA (PGP) admits domestic candidates strictly via CAT + Analytical Writing Test (AWT) & Personal Interview (PI) weighting Class 10, Class 12, graduation diversity, work experience, and composite score — CAT score alone never guarantees an interview call.',
    programmes: [
      ['MBA (Post Graduate Programme in Management — PGP)', '2 Years Full-Time', 'Bachelor degree (min 50% Gen / 45% reserved) + CAT percentile + academic diversity/work criteria', 'CAT (Domestic) / GMAT (Overseas Indians)'],
      ['MBA-FABM (Food & Agri-Business Management)', '2 Years Full-Time', 'Bachelor degree in Agriculture/Allied OR any discipline with strong FABM interest', 'CAT + FABM AWT-PI'],
      ['MBA-PGPX (1-Year Executive MBA)', '1 Year Full-Time', 'Bachelor degree + min 4 yrs full-time work experience + valid GMAT/GRE', 'GMAT / GRE Direct (iima.ac.in)'],
      ['B.Tech+MBA? (Note: UG not offered — PG & PhD only)', 'Verify Portal', 'No 5-year BBA+MBA IPM at IIMA', 'Postgraduate Only']
    ],
    admissionSteps: [
      'Select IIM Ahmedabad PGP / MBA-FABM directly while registering for CAT (iimcat.ac.in).',
      'Meet overall + sectional CAT percentile cutoffs and Academic Rating (AR) composite thresholds.',
      'Attend Analytical Writing Test (AWT) + Personal Interview (PI) rounds across shortlist centres.',
      'Verify official fee circular and apply for IIMA Need-Based Financial Assistance / education loan schemes.'
    ],
    feeAndHostelNote: 'The published 2-year Post Graduate Programme (PGP) total fee sits around ₹27.50 lakh covering tuition, academic material, and standard dorm accommodation (verify current batch schedule at iima.ac.in; PGPX 1-yr executive sits ~₹36.2L–₹38.3L).',
    scholarshipNote: 'IIM Ahmedabad administers substantial Need-Based Financial Assistance Scholarships scaled strictly to audited family income + assets so no admitted student drops out due to finances.',
    verificationChecks: [
      'Read current batch Shortlisting Criteria PDF directly on iima.ac.in (weights vary across AC-1 to AC-6 academic categories).',
      'Distinguish audited IIMA Placement Reports (Indian Placement Reporting Standards — IPRS) from unverified coaching claims.',
      'Apply early for Need-Based Financial Assistance and compare PSU/bank education loan interest concessions.'
    ],
    peerSlugs: ['woxsen-university', 'iit-delhi', 'bennett-university'],
    relatedLinks: [
      ['../../mba-admission-guidance/', 'MBA & PGDM Admission Strategy (CAT / XAT / CMAT)'],
      ['../../courses/mba/', 'MBA vs PGDM Eligibility & Fees Guide'],
      ['../../rankings.html', 'NIRF 2025 Management Rankings'],
      ['../../compare-colleges/?ids=iima,bml,woxsen', 'Compare IIMA vs Private MBA Campuses']
    ],
    faqs: [
      { q: 'What is the 2-year MBA fee at IIM Ahmedabad?', a: 'The published flagship 2-year PGP fee is approximately ₹27.50 lakhs inclusive of tuition, academic support, and standard campus housing (confirm exact batch circular on iima.ac.in).' },
      { q: 'Does IIM Ahmedabad offer an integrated BBA+MBA (IPM) programme after Class 12?', a: 'No — IIM Ahmedabad focuses strictly on Postgraduate (MBA, MBA-FABM, PGPX) and Doctoral programmes; Class 12 IPM programmes are offered at other IIMs such as Indore and Rohtak.' },
      { q: 'Why do candidates with 99+ percentile sometimes miss IIMA interview calls?', a: 'IIMA’s stage-1 shortlisting combines CAT score with Class 10, Class 12, Bachelor’s degree marks across discipline-normalized academic categories (AC-1 to AC-6) and work experience — check iima.ac.in criteria PDF.' },
      { q: 'Are scholarships available against IIMA’s ₹27.50L fee?', a: 'Yes — IIMA offers structured Need-Based Financial Assistance (in addition to SC/ST/Minority government fellowships) evaluated transparently on family income and financial standing.' }
    ]
  },

  'nlsiu-bengaluru': {
    overview: 'National Law School of India University (established 1986, Nagarbhavi, Bengaluru, Karnataka) is India’s pioneer statutory National Law University and holds Rank #1 in Law in NIRF India Rankings 2025, recognized by UGC and Bar Council of India (BCI).',
    distinction: 'Key exam distinction: The 5-year B.A. LL.B. (Hons) and LL.M. admit strictly via CLAT (consortiumofnlus.ac.in), whereas NLSIU’s 3-Year LL.B. (Hons) for graduates and Master of Public Policy (MPP) admit via NLSIU’s own NLSAT test (admissions.nls.ac.in).',
    programmes: [
      ['B.A. LL.B. (Hons) — 5-Yr Integrated', '5 Years', '10+2 pass (45% Gen / 40% SC-ST) + CLAT UG rank', 'CLAT UG (Consortium of NLUs)'],
      ['3-Year LL.B. (Hons) — Graduate Entry', '3 Years', 'Bachelor degree any stream (45% Gen / 40% reserved) + NLSAT', 'NLSAT-LLB (Part A + Written Part B + PI)'],
      ['LL.M. / Master of Public Policy (MPP)', '1–2 Years', 'LL.B. (for LLM via CLAT PG) / Graduation (for MPP via NLSAT)', 'CLAT PG / NLSAT-MPP']
    ],
    admissionSteps: [
      'Register for CLAT UG (typically held in early December — e.g. Dec 6, 2026 for 2027 intake) via consortiumofnlus.ac.in.',
      'Select NLSIU Bengaluru at the top of Consortium counselling preference list; verify state domicile / horizontal reservations cleanly.',
      'For the 3-Year LL.B. (Hons) graduate pathway, register separately on nlsatadmissions.nls.ac.in.',
      'Verify annual tuition + mandatory residential charges and apply for NLSIU financial aid if family income qualifies.'
    ],
    feeAndHostelNote: 'Annual published fees (tuition, facilities, and mandatory campus accommodation/meals) range roughly between ₹4.51 lakh and ₹5.38 lakh per year depending on degree programme (verify exact academic-year schedule on nls.ac.in).',
    scholarshipNote: 'NLSIU administers a transparent Financial Aid Policy (fee waivers, loans & stipends) ensuring admitted students with demonstrated financial need receive support regardless of family budget.',
    verificationChecks: [
      'Confirm whether targeting 5-yr BA LLB (CLAT) vs 3-yr LLB (NLSAT) — deadlines fall in different months.',
      'Factor compulsory campus residential charges (~₹4.5L–₹5.38L combined/yr) into 5-year total planning.',
      'Confirm active BCI standing & NIRF Law data on nls.ac.in and nirfindia.org.'
    ],
    peerSlugs: ['alliance-university', 'iim-ahmedabad', 'iit-madras'],
    relatedLinks: [
      ['../../courses/law-clat/', 'Law & CLAT Career Guide (BA LLB vs 3-Yr LLB)'],
      ['../../exams.html#clat', 'CLAT 2027 Official Exam Schedule & Pattern'],
      ['../../rankings.html', 'NIRF 2025 Law Rankings Top 5'],
      ['../../compare-colleges/?ids=nlsiu,alliance,bennett', 'Compare NLSIU vs Alliance vs Bennett Law']
    ],
    faqs: [
      { q: 'Does NLSIU Bengaluru require CLAT for its 3-Year LL.B. course?', a: 'No — the 5-year B.A. LL.B. (Hons) admits via CLAT, whereas the 3-year LL.B. (Hons) for graduates admits via NLSIU’s separate NLSAT exam on nls.ac.in.' },
      { q: 'What is the annual cost of studying BA LLB at NLSIU?', a: 'Annual combined charges including tuition, academic facilities, and residential housing/mess sit roughly around ₹4.51L–₹5.38L per year depending on year/programme — confirm current circular at nls.ac.in.' },
      { q: 'Is NLSIU Bengaluru ranked #1 in Law by NIRF 2025?', a: 'Yes — NLSIU Bengaluru holds Rank #1 in Law in NIRF India Rankings 2025.' },
      { q: 'Does NLSIU provide need-based scholarships?', a: 'Yes — NLSIU operates an established Financial Aid Policy combining fee concessions and partnered loan support for admitted students demonstrating financial need.' }
    ]
  },

  'nift-delhi': {
    overview: 'National Institute of Fashion Technology (NIFT Delhi, established 1986, Hauz Khas, New Delhi) is a statutory institute governed under the NIFT Act, 2006 (Ministry of Textiles, Government of India) and India’s flagship campus among NIFT’s multi-city network.',
    distinction: 'Key regulatory distinction: NIFT awards statutory degrees empowered directly under the NIFT Act, 2006 (so it is NOT ranked in NIRF, which currently has no Fashion/Design category), and its admissions test now runs in coordination with NTA (exams.nta.ac.in / nift.ac.in).',
    programmes: [
      ['B.Des (Fashion, Accessory, Leather, Knitwear, Textile, Fashion Comm)', '4 Years', '10+2 pass from any recognized board + NIFT Entrance', 'NIFT GAT + CAT + Situation Test'],
      ['B.FTech (Apparel Production)', '4 Years', '10+2 pass strictly with Physics, Chemistry & Mathematics (PCM)', 'NIFT GAT (no drawing CAT/Situation Test)'],
      ['M.Des / MFM / M.FTech', '2 Years', 'Bachelor degree (B.E./B.Tech for M.FTech) + Entrance + PI', 'NIFT Entrance + Personal Interview']
    ],
    admissionSteps: [
      'Verify whether applying to B.Des (any 10+2 stream) or B.FTech (10+2 PCM mandatory).',
      'Register on the NTA/NIFT portal (typically Jan exam — e.g. Jan 10, 2027 per NTA 2027 calendar).',
      'Shortlist for Stage-2 Situation Test (model making for B.Des) or Personal Interview (PG).',
      'Participate in centralized NIFT seat allotment across 18+ campuses prioritizing NIFT Delhi / Mumbai / Bengaluru by rank.'
    ],
    feeAndHostelNote: 'Non-NRI tuition and semester institutional dues sit roughly around ₹2.8 lakh–₹3.3 lakh per year (escalation applies annually across semesters; confirm exact 2026–27 fee schedule and hostel/mess charges directly on nift.ac.in).',
    scholarshipNote: 'NIFT’s SARTHAK financial assistance scheme provides 25% to 100% tuition fee subsidies scaled strictly to audited parental income brackets.',
    verificationChecks: [
      'Confirm non-NRI vs NRI/Foreign seat fee structures separately — NRI seat tuition is substantially higher.',
      'Check Stage-2 Situation Test material handling rules before buying external coaching kits.',
      'Evaluate total 4-year fees incl. design consumables/materials + Hauz Khas PG/hostel rent.'
    ],
    peerSlugs: ['iit-delhi', 'woxsen-university', 'bennett-university'],
    relatedLinks: [
      ['../../courses.html?stream=Design', 'Design Courses After Class 12'],
      ['../../exams.html#nift', 'NIFT 2027 Exam Dates & Pattern'],
      ['../../scholarships-education-loans/', 'SARTHAK & Govt Education Loans'],
      ['../../compare-colleges/?ids=niftd,nida,iitd', 'Compare NIFT Delhi vs NID vs IITD B.Des']
    ],
    faqs: [
      { q: 'Why does NIFT Delhi not appear in NIRF Rankings?', a: 'NIRF does not currently publish a dedicated Fashion/Design ranking category; NIFT operates independently under its own Act of Parliament (NIFT Act, 2006) empowering statutory degrees.' },
      { q: 'Can Non-PCM (Arts or Commerce) students apply to NIFT Delhi?', a: 'Yes — Arts, Commerce, and Science students can all apply to NIFT’s 4-year B.Des programmes; only B.FTech (Apparel Production) mandates 10+2 PCM.' },
      { q: 'When is NIFT 2027 scheduled according to NTA?', a: 'Per NTA’s 2027 examination calendar, the NIFT Entrance Examination is scheduled for January 10, 2027 (verify live admit notices on nift.ac.in and nta.ac.in).' },
      { q: 'Does NIFT offer need-based fee concessions?', a: 'Yes — NIFT’s SARTHAK Financial Assistance scheme grants tuition fee subsidies (up to 100% in low-income tiers) subject to annual verification.' }
    ]
  }
};

export function getCollegeDetailMeta(slug) {
  const c = DATA.colleges.find(x => x.slug === slug);
  if (!c) throw new Error(`Missing college for slug: ${slug}`);
  const titleMap = {
    'abes-engineering-college': 'ABES Engineering College: Fees, Exams & Admission | Admission-360',
    'bennett-university': 'Bennett University: Fees, Courses & Admissions | Admission-360',
    'graphic-era-university': 'Graphic Era University: Fees & Admission Guide | Admission-360',
    'woxsen-university': 'Woxsen University: Courses, Fees & Exams | Admission-360',
    'srm-ist-chennai': 'SRM IST Chennai: B.Tech Fees, SRMJEEE & Exams | Admission-360',
    'alliance-university': 'Alliance University Bangalore: Law, MBA & Fees | Admission-360',
    'iit-madras': 'IIT Madras: B.Tech Fees, NIRF #1 Rank & JEE | Admission-360',
    'iit-delhi': 'IIT Delhi: B.Tech Fees, NIRF Rank & Admissions | Admission-360',
    'aiims-new-delhi': 'AIIMS New Delhi: MBBS Fees & NEET MCC Cutoff | Admission-360',
    'iim-ahmedabad': 'IIM Ahmedabad: MBA Fees, CAT Cutoff & Process | Admission-360',
    'nlsiu-bengaluru': 'NLSIU Bengaluru: CLAT, NLSAT & Fees Guide | Admission-360',
    'nift-delhi': 'NIFT Delhi: B.Des Fees, Entrance & Process | Admission-360'
  };
  return {
    college: c,
    profile: COLLEGE_PROFILES[slug],
    title: titleMap[slug],
    description: `${c.name} (${c.city}): annual tuition fees, accepted entrance exams, accreditation & counselling guide.`
  };
}

export const COURSE_HUBS = [
  {
    slug: 'btech',
    title: 'B.Tech Admission, Eligibility & Fees in India | Admission-360',
    description: 'Explore B.Tech eligibility (10+2 PCM), JEE Main, JoSAA, CSAB & UPTAC counselling, annual vs 4-year fees, and top specializations.',
    h1: 'B.Tech Admission in India: Eligibility, Entrance Exams & Fee Guide',
    heroLead: 'Everything Class 12 PCM students and parents need to plan B.Tech admissions through JEE Main, state CETs, and private universities.',
    directAnswer: 'B.Tech (Bachelor of Technology) is a 4-year undergraduate engineering degree requiring 10+2 Physics, Chemistry, and Mathematics (PCM). Primary admission routes are JEE Main (via JoSAA/CSAB and state counselling like UPTAC, MHT-CET, HSTES) and university-level tests such as SRMJEEE.',
    eligibility: '10+2 with Physics, Chemistry & Mathematics (typically 45%–75% depending on institution/counselling authority)',
    duration: '4 Years (8 Semesters)',
    exams: 'JEE Main, JEE Advanced (IITs), UPTAC, MHT-CET, KCET, SRMJEEE',
    feeRange: '₹1.0L–₹4.5L / yr in private colleges · Subsidized in Central/State Govt colleges',
    specs: ['Computer Science & Engineering (CSE)', 'AI, Machine Learning & Data Science', 'Electronics & Communication (ECE)', 'Mechanical & Civil Engineering', 'Information Technology (IT)'],
    collegesFilter: 'Engineering',
    relatedGuide: '../engineering-counselling/',
    comparisonTable: {
      headers: ['Parameter', 'B.Tech', 'B.E. (Bachelor of Engineering)', 'BCA (Computer Applications)'],
      rows: [
        ['Primary Focus', 'Applied engineering & technical systems', 'Engineering science & theoretical depth (functionally equivalent to B.Tech in India)', 'Software applications, programming & databases'],
        ['Mandatory 10+2 Subjects', 'Physics, Chemistry & Mathematics (PCM)', 'Physics, Chemistry & Mathematics (PCM)', 'Any 10+2 stream (many colleges accept non-Maths, check university)'],
        ['Standard Duration', '4 Years (8 Semesters)', '4 Years (8 Semesters)', '3 Years (or 4-Yr NEP Honours)'],
        ['Govt / PSU / GATE Eligibility', 'Direct GATE & Engineering Services eligibility', 'Direct GATE & Engineering Services eligibility', 'Requires MCA or 4-yr Hons/M.Sc for most technical Govt/GATE tracks']
      ]
    },
    curriculumPhases: [
      'Year 1 (Semesters 1–2): Engineering Mathematics, Physics/Chemistry, C/Python programming, Engineering Mechanics & Workshop basics.',
      'Year 2 (Semesters 3–4): Branch core foundations — e.g., Data Structures, DBMS, OS & Computer Networks (CSE) or Circuits/Thermodynamics.',
      'Year 3 (Semesters 5–6): Advanced electives, industry mini-projects, competitive/GATE prep, and summer industrial internship.',
      'Year 4 (Semesters 7–8): Major Capstone Project, cloud/AI/embedded specializations, campus placements, or postgraduate test readiness.'
    ],
    careerPaths: 'Software Development Engineer (SDE), Data/ML Engineer, Cloud & DevOps Engineer, Core Electronics/VLSI, PSU technical roles (via GATE), Mechanical/Civil Infrastructure Design, M.Tech / MS Abroad / MBA.',
    mistakesToAvoid: [
      'Ignoring IIT/NIT/IIIT 75% Class 12 board criteria (65% SC/ST) or top-20 percentile requirement during JoSAA admission.',
      'Paying unrefundable private seat-blocking deposits in April without checking UGC refund timelines against JoSAA/UPTAC July rounds.',
      'Choosing obscure "AI/Data Science" branches in unaccredited institutes without verifying AICTE approval and basic lab faculty.'
    ],
    officialSources: [
      ['AICTE Approved Institutions', 'https://www.aicte-india.org/'],
      ['NTA JEE Main Portal', 'https://jeemain.nta.nic.in/'],
      ['JoSAA Counselling Portal', 'https://josaa.nic.in/']
    ],
    faqs: [
      { q: 'Is B.Tech better than B.E. for jobs and higher studies?', a: 'Under AICTE and Indian university norms, B.Tech and B.E. hold equal academic and employment validity in India and abroad. Differences come down to specific college curriculum quality, not the degree title.' },
      { q: 'What is the typical total 4-year cost of a private B.Tech in India?', a: 'Tuition varies widely from roughly ₹4–6 lakh (state-affiliated private colleges like AKTU/MHT-CET) up to ₹14–22 lakh+ (residential private/deemed universities), excluding ₹3–7 lakh in 4-year hostel + mess living costs.' },
      { q: 'Can Diploma holders enter B.Tech directly in Year 2?', a: 'Yes, AICTE permits Lateral Entry admission directly into 2nd year (Semester 3) B.Tech via state lateral entry counselling (such as UPTAC Lateral Entry) for 3-year Polytechnic Diploma holders.' },
      { q: 'Should non-CSE students avoid branches like ECE or Electrical?', a: 'Not necessarily — ECE and Electrical students frequently appear for software roles alongside core hardware/embedded/PSU opportunities, provided you check syllabus flexibility for coding electives.' }
    ]
  },
  {
    slug: 'mba',
    title: 'MBA & PGDM Admission, CAT & Fees in India | Admission-360',
    description: 'Compare MBA vs PGDM recognition, eligibility, CAT/XAT/CMAT exams, fee ranges, and full-time vs UGC-DEB Online MBA paths.',
    h1: 'MBA & PGDM Admission Guide: Eligibility, Exams, Fees & Career Fit',
    heroLead: 'Evaluate national entrance exams (CAT, XAT, CMAT), state CAP rounds, B-school fees vs ROI, and working-professional online MBAs.',
    directAnswer: 'An MBA (university degree) or AICTE-approved PGDM (autonomous diploma) is a 2-year postgraduate management programme open to graduates from any stream with 50%+ aggregate (45% reserved). Admission depends on CAT, XAT, CMAT, NMAT, state CETs, plus GD-PI/WAT performance.',
    eligibility: 'Bachelor’s degree (3 yrs min) with 50% aggregate (45% SC/ST/PwD)',
    duration: '2 Years Full-Time (or Executive / Online formats)',
    exams: 'CAT, XAT, CMAT, NMAT, SNAP, MAH-MBA-CET, CUET PG',
    feeRange: '₹1.5L–₹12L+ / yr across private/tier-2/tier-1 B-schools',
    specs: ['Finance & Investment Banking', 'Marketing & Brand Strategy', 'Business Analytics & Product', 'Human Resources (HR)', 'Operations & Supply Chain'],
    collegesFilter: 'Management',
    relatedGuide: '../mba-admission-guidance/',
    comparisonTable: {
      headers: ['Dimension', 'Full-Time MBA (University Degree)', 'AICTE-Approved PGDM', 'UGC-DEB Online MBA'],
      rows: [
        ['Awarding Body', 'Central, State, Private or Deemed Universities (UGC)', 'Autonomous B-Schools regulated by AICTE (check AIU equivalence if pursuing PhD)', 'UGC-DEB Entitled Universities only'],
        ['Curriculum Flexibility', 'Follows university Board of Studies (slower updates in affiliated colleges)', 'Updated frequently to reflect current corporate tools & case studies', 'Modular LMS + Weekend live sessions; proctored online exams'],
        ['Best Suited For', 'Recent graduates seeking structured campus placements & low Govt ROI fees (FMS, JBIMS, IIMs)', 'Students targeting top autonomous PGDM schools (XLRI, MDI, SPJIMR, IMT, etc.)', 'Full-time working professionals seeking promotion/degree credentials without quitting job']
      ]
    },
    curriculumPhases: [
      'Year 1 (Core Terms 1–3): Financial Accounting, Managerial Economics, Marketing Management, Organizational Behaviour, Quantitative Methods & Operations.',
      'Summer Internship (8–10 Weeks): Corporate project between Year 1 and Year 2 — often converts into Pre-Placement Offers (PPOs).',
      'Year 2 (Electives & Majors): Functional specialization courses, corporate consulting simulations, live capstone project, and final placements.'
    ],
    careerPaths: 'Management Consulting, Corporate Finance & Investment Analysis, Product Management, Brand & Growth Marketing, Operations/Supply Chain Strategy, People/HR Business Partner, Business Analytics.',
    mistakesToAvoid: [
      'Enrolling in unapproved PGDM institutes lacking valid AICTE approval and AIU equivalence for PhD/government roles.',
      'Taking a ₹16–22 lakh education loan for a Tier-3 B-school without verifying audited NIRF median salary figures first.',
      'Treating Online MBA as a replacement for a full-time campus placement degree — verify UGC-DEB status and career goal fit.'
    ],
    officialSources: [
      ['IIM CAT Official Portal', 'https://iimcat.ac.in/'],
      ['AICTE Management Institutions', 'https://www.aicte-india.org/'],
      ['UGC Approved Universities', 'https://www.ugc.gov.in/']
    ],
    faqs: [
      { q: 'Does an IIM or autonomous PGDM hold equal value to an MBA degree?', a: 'Yes, for corporate placements and global careers AICTE-approved PGDM diplomas from reputed B-schools carry high industry value; IIMs now award MBA degrees under the IIM Act, while autonomous institutes issue PGDMs.' },
      { q: 'Is work experience compulsory for MBA admission in India?', a: 'No for standard 2-year MBA/PGDM programmes (freshers apply alongside experienced candidates). However, 1-year Executive MBAs usually require 2–5 years of full-time work experience.' },
      { q: 'Which MBA exams happen between November and March?', a: 'Typically CAT runs in late November, SNAP & NMAT across Oct–Dec, XAT in early January, CMAT 2027 is scheduled for Feb 7, 2027 (NTA calendar), and CUET PG runs Mar 2–31, 2027.' },
      { q: 'Should I join a Tier-3 private MBA right after B.Com/BBA or retake CAT?', a: 'Compare exact 2-year total cost + loan interest against verified median salary data — often working 12–18 months while targeting 85–95+ percentile yields far stronger long-term ROI.' }
    ]
  },
  {
    slug: 'mbbs',
    title: 'MBBS Admission Through NEET UG & Counselling | Admission-360',
    description: 'Understand MBBS eligibility (10+2 PCB), mandatory NEET UG qualification, MCC 15% AIQ vs 85% State Quota, govt vs private fees & bonds.',
    h1: 'MBBS Admission in India: NEET UG, Quotas, Fees & Bond Rules',
    heroLead: 'A parent-friendly guide to Government vs Private vs Deemed MBBS seats, MCC counselling rounds, and hidden bond/hostel considerations.',
    directAnswer: 'All MBBS admissions across India (Government, Private, AIIMS, JIPMER, Deemed, Management, and NRI quotas) require qualifying NEET UG conducted by NTA. Seats are filled exclusively via MCC (15% AIQ + 100% AIIMS/JIPMER/Deemed) and State DME counselling portals (85% State + Private).',
    eligibility: '10+2 Physics, Chemistry, Biology (PCB) + English (50% UR / 40% reserved) + NEET UG qualify; min age 17',
    duration: '5.5 Years (4.5 yrs academic + 1 yr compulsory rotating internship)',
    exams: 'NEET UG (Single mandatory national entrance test)',
    feeRange: '₹5,856–₹1L/yr Govt · ₹8L–₹25L+/yr Private & Deemed',
    specs: ['Pre-Clinical & Para-Clinical Foundation', 'Clinical Rotations (Medicine, Surgery, Paediatrics, OBGYN)', '1-Year Compulsory Rotating Medical Internship (CRMI)', 'Post-MBBS: NEET PG / INI-CET Specialization'],
    collegesFilter: 'Medical',
    relatedGuide: '../neet-guidance.html',
    comparisonTable: {
      headers: ['MBBS Route', 'Counselling Portal', 'Indicative Total Tuition (Full Course)', 'Key Regulatory Check'],
      rows: [
        ['Govt Medical Colleges (AIQ & 85% State)', 'MCC (15% AIQ / AIIMS) & State DME (85%)', 'Approx. ₹30,000 – ₹5,00,000 total', 'Check 1–2 yr rural service bond / penalty rules per state'],
        ['State Private Medical Colleges', 'Respective State DME portals (open vs closed state)', 'Approx. ₹45L – ₹85L+ total (plus hostel/security)', 'Verify whether state allows outside-domicile applicants'],
        ['Deemed University Medical Colleges', 'MCC (mcc.nic.in — 100% Management & NRI seats)', 'Approx. ₹85L – ₹1.25 Cr+ total (varies widely)', 'Confirm 4.5-yr vs 5-yr tuition billing & Deemed deposit forfeiture rules'],
        ['MBBS Abroad (Foreign Universities)', 'Direct after qualifying NEET UG', 'Varies by country (check NMC FMGL compliance)', 'Must meet NMC FMGL 2021 54m+12m+license+FMGE/NExT rules']
      ]
    },
    curriculumPhases: [
      'Phase I (12 Months Pre-Clinical): Human Anatomy, Physiology, Biochemistry + early clinical exposure under NMC CBME.',
      'Phase II (12 Months Para-Clinical): Pathology, Pharmacology, Microbiology, Forensic Medicine & Community Medicine.',
      'Phase III Part 1 & Part 2 (30 Months Clinical): General Medicine, Surgery, Paediatrics, OBGYN, Orthopaedics, Ophthalmology, ENT, Psychiatry.',
      'CRMI (12 Months Internship): Supervised hospital rotations earning monthly stipend (mandatory for permanent state medical registration).'
    ],
    careerPaths: 'Junior Resident / Medical Officer, Postgraduate MD/MS/DNB via NEET PG or INI-CET, UPSC CMS (Central Health Services), Armed Forces Medical Services, Clinical Research & Hospital Administration.',
    mistakesToAvoid: [
      'Trusting agents claiming "direct private MBBS seat without NEET qualification" — qualifying NEET UG is legally mandatory across India and abroad for Indian registration.',
      'Ignoring whether a Deemed university charges tuition for 4.5 academic years or full 5 years + annual escalation.',
      'Overlooking mandatory Bank Guarantee rules or non-refundable security forfeiture in MCC Round 2 / Round 3.'
    ],
    officialSources: [
      ['National Medical Commission (NMC)', 'https://www.nmc.org.in/'],
      ['Medical Counselling Committee (MCC)', 'https://mcc.nic.in/'],
      ['NTA NEET UG Portal', 'https://neet.nta.nic.in/']
    ],
    faqs: [
      { q: 'Can a candidate study MBBS in India without qualifying NEET UG?', a: 'No. Every MBBS seat in India — Government, Private, Management, or NRI quota — legally requires qualifying NEET UG under NMC regulations.' },
      { q: 'Why does total private MBBS cost exceed the advertised annual fee?', a: 'Families must multiply annual tuition by 4.5 or 5 years (depending on institution billing), plus 5 years of compulsory hostel/mess, university exam charges, miscellaneous fees, and refundable deposits.' },
      { q: 'How many rounds does MCC conduct for 15% AIQ and Deemed seats?', a: 'Usually Round 1 (traditionally free exit — check current MCC bulletin), Round 2, Round 3, and Stray Vacancy rounds. Always check latest forfeiture and resignation cutoffs on mcc.nic.in.' },
      { q: 'What should parents check before considering MBBS Abroad?', a: 'Verify NMC FMGL 2021 compliance (minimum 54 months study + 12 months internship at the same university, English instruction, license to practice in that country) before paying any consultancy fee.' }
    ]
  },
  {
    slug: 'bba-bca',
    title: 'BBA vs BCA After 12th: Eligibility, Fees & Careers | Admission-360',
    description: 'Compare BBA and BCA after Class 12 — eligibility for Arts/Commerce/Science students, CUET/IPU entrance routes, fee ranges & career paths.',
    h1: 'BBA vs BCA After Class 12: Which Undergraduate Degree Fits Better?',
    heroLead: 'Compare business administration vs computer applications across eligibility, maths requirements, fees, and postgraduate flexibility.',
    directAnswer: 'Choose BBA (Bachelor of Business Administration) if you want foundational training in finance, marketing, HR, and management leading toward an MBA or corporate operations. Choose BCA (Bachelor of Computer Applications) if you want hands-on programming, databases, web/cloud skills, and software roles (often followed by MCA).',
    eligibility: '10+2 pass from any recognized board (some BCA universities require Mathematics or CS)',
    duration: '3 Years (or 4-year Honours under NEP 2020)',
    exams: 'CUET UG, IPU CET, SET, NPAT, AUSAT, Direct 10+2 merit',
    feeRange: '₹60,000–₹3,50,000 / yr indicative private · Lower in govt colleges',
    specs: ['BBA: Finance, Marketing, Analytics, Entrepreneurship', 'BCA: Software Dev, Cloud, Cybersecurity, AI/ML Foundations', 'Both: Strong campus + internship & skill portfolio value'],
    collegesFilter: 'Computer Applications',
    relatedGuide: '../blog/college-admission-after-12th-guide/',
    comparisonTable: {
      headers: ['Factor', 'BBA (Bachelor of Business Administration)', 'BCA (Bachelor of Computer Applications)'],
      rows: [
        ['Core Learning', 'Accounting, Marketing, Business Law, HR, Analytics & Strategy', 'C/Python/Java, Data Structures, Web Dev, DBMS, Cloud & Software Engineering'],
        ['Maths Requirement in Class 12', 'Optional at most universities (helpful for IPMAT/Finance)', 'Required by select central/state universities (e.g., IPU/NIT NIMCET MCA eligibility — check portal)'],
        ['Top Entrance Exams', 'CUET UG, IPMAT (IIMs), SET, NPAT, IPU CET, Christ ET', 'CUET UG, IPU CET, SET, university merit portals'],
        ['Common Next Degree', 'MBA / PGDM / Professional Finance (CFA / CA)', 'MCA (via NIMCET / CUET PG) or Tech Certifications / MBA']
      ]
    },
    curriculumPhases: [
      'BBA Core Path: Business Economics, Financial Accounting, Marketing Principles, Business Analytics, Summer Internship & Specialization Electives.',
      'BCA Core Path: Programming in C/Python/Java, Operating Systems, SQL/NoSQL Databases, Full-Stack Web Development, Cloud Basics & Software Project.',
      'NEP 2020 Impact: Many Indian universities now offer a 4th Honours/Research year allowing top students to complete a 4-year Honours UG degree directly.'
    ],
    careerPaths: 'BBA Graduates: Business Analyst, Operations Executive, Sales/Marketing Associate, HR Analyst, FinTech Ops -> MBA. BCA Graduates: Junior Software Developer, QA Engineer, Web/Cloud Analyst, Data Support -> MCA / Full-Stack Engineering.',
    mistakesToAvoid: [
      'Assuming a BCA automatically makes you equal to a B.Tech graduate in government PSU eligibility — check NIMCET/MCA plans if targeting long-term software engineering.',
      'Picking a college for BBA solely on slick brochures while ignoring corporate exposure, analytics coursework, and UGC approval.',
      'Skipping Mathematics verification for future NIMCET / MCA admissions if you dropped Maths in Class 12.'
    ],
    officialSources: [
      ['NTA CUET UG Portal', 'https://exams.nta.ac.in/CUET-UG/'],
      ['UGC Online & Regular Regulations', 'https://www.ugc.gov.in/'],
      ['AICTE Portal (BBA/BCA Regulatory Oversight)', 'https://www.aicte-india.org/']
    ],
    faqs: [
      { q: 'Can a Commerce or Arts student pursue BCA without Maths in Class 12?', a: 'Several private and state universities admit non-Maths students into BCA (sometimes with a Year-1 bridge Maths paper), whereas others strictly mandate Maths/Computer Science at 10+2. Always check specific university rules and NIMCET MCA rules.' },
      { q: 'Which has better starting salary prospects: BBA or BCA?', a: 'Entry compensation depends far more on skill depth, coding/analytics internships, and college reputation than degree label. Tech-skilled BCA graduates with live GitHub projects and strong internships often compete well in IT services and SaaS startups.' },
      { q: 'Is BBA mandatory before doing an MBA?', a: 'No. MBA admissions accept graduates from all streams — B.Tech, B.Com, BA, B.Sc, and BCA graduates all compete on equal footing in CAT/XAT/CMAT.' },
      { q: 'Can working students pursue Online BBA or Online BCA?', a: 'Yes, provided the university holds active session-wise UGC-DEB approval on deb.ugc.ac.in and you register your mandatory DEB-ID before enrolment.' }
    ]
  },
  {
    slug: 'law-clat',
    title: 'Law After 12th & Graduation: CLAT, AILET & LLB | Admission-360',
    description: 'Compare 5-year BA LLB/BBA LLB via CLAT & AILET vs 3-year LLB after graduation — Bar Council (BCI) rules, NLU fees & career scope.',
    h1: 'Law Admissions in India: 5-Year BA LLB (CLAT) vs. 3-Year LL.B.',
    heroLead: 'Understand CLAT 2027, AILET, BCI minimum percentage rules, NLU fee ranges, and state law counselling from Class 12 or graduation.',
    directAnswer: 'Students entering law right after Class 12 pursue a 5-year integrated BA LLB / BBA LLB / B.Com LLB (via CLAT for 24+ NLUs, AILET for NLU Delhi, or MH-CET Law), while graduates from any discipline take a 3-year LL.B. (via NLSAT-LLB, CUET PG DU/BHU, or MH-CET Law). All practice-eligible degrees require Bar Council of India (BCI) recognition.',
    eligibility: '10+2 any stream (min 45% Gen / 40% SC-ST per BCI) for 5-Yr Integrated; Bachelor degree (min 45%) for 3-Yr LLB',
    duration: '5 Years (Integrated UG) · 3 Years (Post-Grad LLB)',
    exams: 'CLAT 2027, AILET 2027, NLSAT-LLB, CUET PG Law, MH-CET Law, SLAT',
    feeRange: '₹10k–₹60k/yr Central Law faculties (DU/BHU) · ₹2.5L–₹5.38L/yr NLUs incl. hostel · Private variable',
    specs: ['BA LLB (Hons) — Arts & Humanities focus', 'BBA LLB (Hons) — Corporate & Commercial Law', 'B.Com LLB / B.Sc LLB', '3-Year LL.B. (Graduates) & 1-Yr LL.M.'],
    collegesFilter: 'Law',
    relatedGuide: '../colleges/nlsiu-bengaluru/',
    comparisonTable: {
      headers: ['Dimension', '5-Year Integrated LLB (BA / BBA LLB)', '3-Year LL.B. (Graduate Entry)'],
      rows: [
        ['Entry Qualification', 'Class 12 from any stream (45%+ Gen / 40% SC-ST)', 'Graduation from any recognized university (45%+)'],
        ['Primary National Exams', 'CLAT UG (24+ NLUs), AILET (NLU Delhi), SLAT, MH-CET 5-Yr', 'CUET PG (DU/BHU Law), NLSAT-LLB (NLSIU), MH-CET 3-Yr'],
        ['Total Duration to Bar', '5 Years directly after Class 12 (saves 1 full year)', '3 yrs Graduation + 3 yrs LLB = 6 Years total'],
        ['Statutory Enrolment', 'Clear AIBE (All India Bar Exam) after BCI-approved degree', 'Identical AIBE eligibility & court/corporate bar rights']
      ]
    },
    curriculumPhases: [
      'Years 1–2 (5-Yr Integrated): Constitutional History, Economics/Business Mgmt, Legal Methods, Torts & Contracts.',
      'Years 3–5 (Core & Clinicals): Constitutional Law, Criminal Justice (BNS/BNSS/BSA), Corporate Law, IP, Arbitration & Moot Courts.',
      'Mandatory Practical Training: 20+ weeks BCI-mandated internships across law firms, High Court/Supreme Court chambers, and legal aid clinics.'
    ],
    careerPaths: 'Corporate Law Firms (M&A, Banking, Tech Policy), Judicial Services (PCS-J), Litigation (High Court / Supreme Court after AIBE), In-House Legal Counsel, JAG (Armed Forces Legal), PSU Legal Officer & Policy Think Tanks.',
    mistakesToAvoid: [
      'Joining any private law college without checking current Bar Council of India (BCI) approval letter (Graduates lose AIBE exam rights cleanly!).',
      'Overlooking state/central low-fee 3-year & 5-year options like DU Faculty of Law, BHU, ILC Pune, or GLC Mumbai alongside expensive NLUs/private schools.',
      'Neglecting reading speed in CLAT’s 120 passage-based comprehension format.'
    ],
    officialSources: [
      ['Consortium of NLUs (CLAT Official)', 'https://consortiumofnlus.ac.in/'],
      ['Bar Council of India (Approved Law Centres)', 'https://www.barcouncilofindia.org/'],
      ['NLSIU Bengaluru Admissions', 'https://www.nls.ac.in/']
    ],
    faqs: [
      { q: 'Do I need Commerce or Arts in Class 12 to take CLAT for BA LLB?', a: 'No — Science (PCM/PCB), Commerce, and Humanities/Arts students are all equally eligible for CLAT 5-year integrated Law with minimum 45% (40% SC/ST) in Class 12.' },
      { q: 'Why verify Bar Council of India (BCI) approval separately from UGC?', a: 'Even if a university has UGC recognition, a specific law faculty MUST hold active BCI inspection approval on barcouncilofindia.org for graduates to sit the All India Bar Examination (AIBE) and practice in Indian courts.' },
      { q: 'Is there any upper age limit for CLAT or 3-year LL.B.?', a: 'Currently the Consortium of NLUs enforces no upper age limit on CLAT UG/PG candidates (verify latest annual BCI/court notices before applying).' },
      { q: 'Which top 3-year LL.B. options compete with 5-year NLUs?', a: 'NLSIU Bengaluru (3-Year LL.B. via NLSAT), Delhi University Faculty of Law (via CUET PG), BHU Faculty of Law, and GLC Mumbai remain premier pathways for graduates.' }
    ]
  },
  {
    slug: 'bcom-commerce',
    title: 'B.Com & Commerce Pathways: CUET, DU CSAS & CA | Admission-360',
    description: 'Plan B.Com (Hons), B.Com Program, Economics & Finance after Class 12 — CUET UG DU CSAS Maths rules, BHU, CA/CS/CMA pairing & fee ranges.',
    h1: 'B.Com & Commerce Degrees After 12th: CUET UG, Maths Rules & CA Pairing',
    heroLead: 'Clarify B.Com (Hons) vs B.Com General vs BMS/Eco Hons subject eligibility on DU CSAS and how students balance CA, CS, or CMA alongside graduation.',
    directAnswer: 'B.Com (Hons) and B.Com (Program) are 3-year (or 4-year Honours under NEP 2020) undergraduate commerce degrees. Under Delhi University’s CSAS rules, B.Com (Hons) uniquely permits choosing EITHER Accountancy OR Mathematics/Applied Mathematics in CUET UG — whereas B.A. (Hons) Economics and BMS strictly require Mathematics in Class 12.',
    eligibility: '10+2 pass (CUET subjects must match subjects actually studied and passed in Class 12 for DU CSAS)',
    duration: '3 Years (or 4 Years Honours with Research under NEP)',
    exams: 'CUET UG (DU CSAS, BHU, Central Univs), State University Merit, NMIMS NPAT / Christ ET',
    feeRange: '₹12k–₹45k/yr Central Universities (DU/BHU) · ₹60k–₹2.5L/yr private',
    specs: ['B.Com (Hons) Accounting & Finance', 'B.Com Corporate / Banking & FinTech', 'Paired with CA (ICAI) / CS (ICSI) / CMA (ICMAI) / CFA'],
    collegesFilter: 'Commerce',
    relatedGuide: '../cuet-ug-counselling/',
    comparisonTable: {
      headers: ['Course', 'DU CSAS Class 12 / CUET Maths Rule', 'Core Fit & Career Progression'],
      rows: [
        ['B.Com (Hons)', 'Accountancy OR Mathematics / Applied Maths accepted', 'Finance, Audit, Big-4, CA/CMA pairing & MBA prep'],
        ['B.Com (Program)', 'No strict Maths/Accountancy compulsion in select combinations', 'Broad commerce foundation + Banking / Govt SSC / PG'],
        ['B.A. (Hons) Economics / BMS', 'Mathematics / Applied Mathematics STRICTLY mandatory', 'Quantitative Finance, Consulting, Data & Economics']
      ]
    },
    curriculumPhases: [
      'Year 1: Financial Accounting, Business Laws, Microeconomics, Corporate Accounting & Cost Accounting.',
      'Years 2–3: Income Tax Law & Practice, Auditing, Corporate Finance, Financial Markets & Goods and Services Tax (GST).',
      'Optional Year 4 (NEP Honours with Research): Quantitative research dissertation, advanced corporate valuation & credit portability via ABC/APAAR.'
    ],
    careerPaths: 'Chartered Accountancy (CA), Company Secretary (CS), Cost & Management Accountant (CMA), Financial Analyst, Tax/Audit Associate (Big 4), Banking Probationary Exams, and MBA Finance (IIMs via CAT).',
    mistakesToAvoid: [
      'Writing CUET UG in a subject you never studied in Class 12 — Delhi University disqualifies subjects missing from your Class 12 marksheet.',
      'Joining a non-flexible full-time B.Com with strict attendance while attempting full-time CA Articleship without checking ICAI NOC/timing rules.',
      'Confusing UGC-DEB Online B.Com with regular campus placement degrees if targeting campus society internships.'
    ],
    officialSources: [
      ['University of Delhi Admissions (CSAS)', 'https://admission.uod.ac.in/'],
      ['NTA CUET UG Portal', 'https://exams.nta.ac.in/CUET-UG/'],
      ['ICAI (CA Regulations)', 'https://www.icai.org/']
    ],
    faqs: [
      { q: 'Can non-Maths Commerce students get B.Com (Hons) at Delhi University?', a: 'Yes — under DU CSAS rules, candidates can qualify for B.Com (Hons) with Accountancy/Book Keeping instead of Mathematics, provided they took Accountancy in Class 12 and CUET UG (verify current DU Bulletin annually).' },
      { q: 'Does DU allow picking General/Accountancy for B.A. Economics (Hons) or BMS?', a: 'No — both B.A. (Hons) Economics and BMS/BBA (FIA) at DU mandate Mathematics or Applied Mathematics in Class 12 and CUET.' },
      { q: 'Can I pursue CA alongside B.Com cleanly?', a: 'Yes — most CA aspirants complete B.Com from DU, State Colleges, or UGC-DEB permitted flexible modes while clearing CA Foundation/Intermediate and complying with ICAI attendance/articleship timing rules.' },
      { q: 'How long is B.Com now under NEP 2020?', a: 'Standard exit at 3 years earns B.Com/B.Com Hons, while completing the optional 4th year at participating Central/State universities awards a 4-Year Honours with Research degree.' }
    ]
  },
  {
    slug: 'polytechnic-after-10th',
    title: 'Polytechnic After 10th: Diploma, Lateral B.Tech & Govt | Admission-360',
    description: 'Explore Polytechnic Diploma in Engineering after Class 10 — JEECUP, Delhi CET, 2nd-year B.Tech Lateral Entry, SSC JE jobs & fees.',
    h1: 'Polytechnic Diploma After 10th: Trades, B.Tech Lateral Entry & Fees',
    heroLead: 'Understand AICTE-approved 3-year Engineering Diplomas directly after Class 10, direct admission into B.Tech 2nd Year, and Junior Engineer pathways.',
    directAnswer: 'Students who want practical technical skills or an earlier career start after Class 10 can join a 3-year AICTE-approved Polytechnic Diploma in Engineering (via state tests like JEECUP UP or DSEU/State Polytechnics). Graduates can either take SSC/PSU Junior Engineer jobs or enter directly into Year 2 (Semester 3) of B.Tech via State Lateral Entry tests.',
    eligibility: 'Class 10 pass (Science & Maths typically min 35%–50% depending on state council)',
    duration: '3 Years (6 Semesters) + Option for 3-Yr Lateral Entry B.Tech (Semesters 3–8)',
    exams: 'JEECUP (Uttar Pradesh), Bihar DCECE, DSEU/Delhi CET, Haryana DET, Maharashtra CAP Post-SSC',
    feeRange: '₹10k–₹35k/yr Govt Polytechnics · ₹35k–₹85k/yr Private AICTE Polytechnics',
    specs: ['Computer Science & Engineering', 'Mechanical & Automobile Engineering', 'Civil Engineering', 'Electrical & Electronics Engineering'],
    collegesFilter: 'Engineering',
    relatedGuide: '../engineering-counselling/',
    comparisonTable: {
      headers: ['Pathway After Class 10', 'Time to Degree / Work', 'Key Advantage & Constraint'],
      rows: [
        ['Class 11–12 PCM → 4-Yr B.Tech', '2 + 4 = 6 Years to B.Tech', 'Broad eligibility (IITs NITs via JEE, AIIMS/CUET if PCMB); stays general until 12th'],
        ['3-Yr Polytechnic → Work / Govt JE', '3 Years to Employment', 'Low govt fees (~₹12k/yr) + early technical jobs in Railways/SSC JE/State PWDs'],
        ['3-Yr Polytechnic → B.Tech Lateral Entry', '3 + 3 = 6 Years to B.Tech', 'Skips Class 12 & B.Tech Year 1; note IITs/NITs via JoSAA do NOT accept Lateral Entry into 2nd year']
      ]
    },
    curriculumPhases: [
      'Year 1: Applied Maths, Applied Physics/Chem, Engineering Drawing, Workshop Practice & Computing Fundamentals.',
      'Year 2: Core Diploma Branch Labs (Surveying, Thermal/CAD, Electrical Machines, OS/Networking).',
      'Year 3: Industrial Apprenticeship/Project Training + State Polytechnic placements OR Lateral Entry prep (LEET / CUET Lateral).'
    ],
    careerPaths: 'Junior Engineer (JE) in SSC JE, Railways (RRB JE), State PWD/Electricity Boards, Industrial Technician/Supervisor roles, OR Lateral Entry directly into 2nd-year B.Tech at state/private technical universities (AKTU UPTAC Lateral, State CETs).',
    mistakesToAvoid: [
      'Assuming a 3-year Polytechnic lets you enter 2nd-year B.Tech at IITs or NITs — JoSAA admits only Class 12 PCM graduates into Year 1; Lateral Entry applies mainly to State & Private engineering universities.',
      'Enrolling in unapproved private diploma centres lacking AICTE and State Technical Education Board (BTE) affiliation — degrees fail SSC JE verification.',
      'Confusing ITI (1–2 yr NCVT trade skill) with Polytechnic (3-yr Junior Engineer level Diploma).'
    ],
    officialSources: [
      ['AICTE Approved Institutions & Diplomas', 'https://www.aicte-india.org/'],
      ['JEECUP UP Polytechnic Portal', 'https://jeecup.admissions.nic.in/'],
      ['All India Trade / Apprenticeship Portal', 'https://www.apprenticeshipindia.gov.in/']
    ],
    faqs: [
      { q: 'Can a Polytechnic Diploma holder get into B.Tech 2nd year directly?', a: 'Yes — under AICTE Lateral Entry norms, holders of an AICTE-approved 3-year Diploma qualify for direct entry into Semester 3 (2nd Year) of B.Tech at State & Private universities (e.g., via UPTAC Lateral, DTE Maharashtra, Haryana LEET). However, IITs and NITs do not offer 2nd-year Lateral Entry.' },
      { q: 'What is the difference between ITI and Polytechnic after 10th?', a: 'ITI runs 1–2 years (NCVT trades like Electrician/Fitter for craftsman jobs), whereas Polytechnic runs 3 years (State Board of Technical Education Diploma) leading to Junior Engineer roles and B.Tech Lateral Entry.' },
      { q: 'Are Government Polytechnics affordable compared to Class 11–12 coaching?', a: 'Yes — State Government Polytechnics typically charge ₹10,000–₹35,000 per year across UP, Bihar, Maharashtra, and Delhi.' },
      { q: 'Can Class 12 (PCM or Vocational) students join Polytechnic directly in Year 2?', a: 'Many state technical boards allow 10+2 (PCM/Vocational) or 10th + 2-yr ITI candidates direct Lateral Entry into Year 2 of Diploma Engineering — verify current state brochure (e.g. JEECUP Group K).' }
    ]
  }
];

export const STUDY_ABROAD_COUNTRIES = [
  {
    slug: 'usa',
    name: 'USA',
    title: 'Study in USA from India: Costs, Visas & OPT | Admission-360',
    description: 'Guide for Indian students applying to US universities — Fall/Spring intakes, tuition & living cost ranges, GRE/SAT/IELTS, and F-1 STEM OPT rules.',
    h1: 'Study in the USA from India: Costs, Intakes & F-1 Visa Guide',
    heroLead: 'Evaluate Fall vs. Spring intakes, assistantships, standardized tests (SAT/GRE/IELTS), and post-study F-1 OPT rules clearly.',
    directAnswer: 'Applying to US universities requires matching academic transcripts, English proficiency (IELTS/TOEFL), and test policies (SAT/ACT/GRE/GMAT where needed) 9–12 months before Fall (August/September) or Spring (January) intakes. Eligible F-1 graduates receive 12 months OPT (plus 24-month STEM extension).',
    tuition: 'Approx. $20,000–$55,000+ / yr depending on public vs. private university',
    living: 'Approx. $12,000–$22,000 / yr depending on city & university I-20 estimate',
    tests: 'IELTS / TOEFL / Duolingo · SAT / GRE / GMAT (many test-optional programmes)',
    intakes: 'Fall (Aug–Sep, main intake & peak funding) · Spring (Jan)',
    visaUrl: 'https://travel.state.gov/',
    visaCostNote: 'F-1 Visa MRV fee + mandatory SEVIS I-901 fee prior to embassy interview; mandatory university health insurance (~$1,500–$3,500/yr)',
    workNote: 'Up to 20 hrs/week on-campus during term; 12-month Standard OPT + 24-month STEM OPT extension (verify current USCIS rules)',
    educationSystem: 'US degrees emphasize flexible credit systems: 4-year Bachelor’s degrees (major + liberal electives), 1.5–2 year Master’s degrees (MS/MBA/MPS), and funded 5-year PhDs. Public state universities generally offer lower tuition than private institutions.',
    timeline12m: [
      '12–10 Months Before: Take GRE/GMAT/SAT & IELTS/TOEFL; finalize 6–8 Ambitious/Target/Safe universities.',
      '9–7 Months Before: Draft SOP, Academic CV, and secure 2–3 faculty/manager LORs for Fall priority deadlines (Dec–Jan).',
      '5–3 Months Before: Receive admit letters, submit financial affidavits (liquid funds / education loan sanction letter) to obtain Form I-20.',
      '3–1 Months Before: Pay SEVIS I-901 fee, submit DS-160, complete VAC biometrics & US Embassy/Consulate F-1 visa interview.'
    ],
    scholarshipsAndWork: 'Teaching Assistantships (TA), Research Assistantships (RA), and Graduate Assistantships (GA) can significantly offset tuition at public research universities; check merit waivers alongside Indian education loans before accepting admits.',
    challenges: 'Strict F-1 consular intent screening ("strong ties to home country & clear funding proof"), high out-of-state tuition without funding, and post-graduation H-1B visa lottery uncertainty beyond STEM OPT.',
    officialSources: [
      ['U.S. Dept. of State Student Visa (travel.state.gov)', 'https://travel.state.gov/'],
      ['DHS Study in the States (SEVIS & OPT)', 'https://studyinthestates.dhs.gov/'],
      ['USCIS Optional Practical Training (OPT)', 'https://www.uscis.gov/']
    ],
    peers: ['canada', 'uk', 'germany', 'europe'],
    faqs: [
      { q: 'How much bank balance do Indian students need to show for a US I-20 and F-1 visa?', a: 'You must demonstrate liquid financial capability (personal/sponsor savings or sanctioned education loan letters) covering at least Year-1 estimated Cost of Attendance printed on your official Form I-20, plus a believable multi-year funding plan.' },
      { q: 'Is GRE mandatory for MS in the USA?', a: 'No — many US Computer Science, Data, and Engineering MS departments are test-optional or waived GRE permanently, though strong GRE scores still help borderline GPAs or merit scholarships.' },
      { q: 'Can Indian students work off-campus in Year 1 on an F-1 visa?', a: 'No unauthorized off-campus work is allowed in Year 1; students may work up to 20 hours/week strictly on-campus during semesters before accessing CPT/OPT later in the degree.' },
      { q: 'What is STEM OPT and which degrees qualify?', a: 'Graduates of DHS-designated STEM degrees working for E-Verify employers can extend initial 12-month OPT by an additional 24 months (36 months total post-study work authorization).' }
    ]
  },
  {
    slug: 'uk',
    name: 'United Kingdom',
    title: 'Study in UK from India: 1-Yr Masters & Visa | Admission-360',
    description: 'Guide for Indian students targeting UK universities — 1-year Master degrees, UCAS deadlines, IELTS rules, IHS & Student / Graduate Route visas.',
    h1: 'Study in the UK from India: 1-Year Masters, Costs & Visa Guide',
    heroLead: 'Explore 3-year Bachelor and 1-year taught Master degrees, UCAS timelines, and official UKVI financial documentation.',
    directAnswer: 'UK universities offer 1-year full-time taught Master’s degrees and 3-year undergraduate honours degrees, reducing living-expense years compared to 2-year Masters hubs. Under UKVI rules, initial Student Visas require 28-day held maintenance funds and Immigration Health Surcharge (IHS), whereas the post-study Graduate Route requires NO maintenance funds.',
    tuition: 'Approx. £14,000–£35,000+ / yr depending on Russell Group vs. modern universities',
    living: 'UKVI statutory 9-month London vs. outside-London monthly maintenance funds (verify current GBP on gov.uk)',
    tests: 'IELTS / PTE Academic (Class 12 English waivers depend on board & university policy)',
    intakes: 'September (main across all courses) · January (select postgraduate programmes)',
    visaUrl: 'https://www.gov.uk/student-visa',
    visaCostNote: 'Student Visa application fee + annual Immigration Health Surcharge (IHS) providing NHS medical access (check exact GBP rate at gov.uk)',
    workNote: '20 hrs/week term-time work (degree level); Graduate Route open work permission (2 years if applying on/before Dec 31, 2026; 18 months for standard BA/MSc from Jan 1, 2027; 3 years for PhD — zero maintenance funds required on gov.uk/graduate-visa)',
    educationSystem: 'England, Wales, and Northern Ireland run 3-year Bachelor (4-year in Scotland) and intensive 1-year taught Master’s degrees (MSc/MA/MBA). Undergraduate applications route centrally through UCAS (up to 5 choices), while PG applications go directly to universities.',
    timeline12m: [
      '10–8 Months Before: Finalize shortlist (UCAS Oct/Jan deadlines for UG/Oxbridge; rolling Nov–May for PG MSc).',
      '6–4 Months Before: Receive Conditional/Unconditional Offer; meet English/final degree conditions and pay tuition deposit.',
      '3–2 Months Before: Hold full unpaid tuition balance + statutory maintenance funds continuously for 28 consecutive days in approved bank accounts.',
      '2–1 Months Before: Receive university CAS (Confirmation of Acceptance for Studies), pay IHS + visa fee, and book UKVI VFS biometrics (plus TB test at UKVI clinic).'
    ],
    scholarshipsAndWork: 'Key competitive awards include Chevening Scholarships, GREAT Scholarships, and university international merit reductions (£2,000–£8,000). Verify exact dependant rules: most taught Master’s students can no longer bring dependants under UKVI policy.',
    challenges: 'Strict 28-day bank statement seasoning rules (any single-day dip below threshold triggers UKVI refusal), upfront IHS healthcare fees, and rapid 1-year academic intensity with fast job-search timelines.',
    officialSources: [
      ['GOV.UK Student Visa & Maintenance Rules', 'https://www.gov.uk/student-visa'],
      ['GOV.UK Graduate Route Visa', 'https://www.gov.uk/graduate-visa'],
      ['UCAS Undergraduate Portal', 'https://www.ucas.com/']
    ],
    peers: ['germany', 'australia', 'canada'],
    faqs: [
      { q: 'What is the 28-day rule for UK Student Visa financial proof?', a: 'UKVI requires unencumbered liquid funds covering remaining tuition plus statutory living maintenance to remain untouched in a compliant bank or approved loan letter for at least 28 consecutive days ending within 31 days of application.' },
      { q: 'Do students need bank maintenance funds again when applying for the UK Graduate Route?', a: 'No. Confirmed on GOV.UK, the Graduate Route visa does NOT require showing bank statements or maintenance funds — applicants pay only the visa fee and Immigration Health Surcharge (IHS).' },
      { q: 'Can Indian students skip IELTS for UK universities?', a: 'Some UK universities grant English waivers for high CBSE/ISC Class 12 English marks, though UKVI and competitive Russell Group programmes frequently still mandate IELTS/PTE — always verify per course.' },
      { q: 'Can Master’s students bring a spouse/dependant on a UK Student Visa?', a: 'Only postgraduate research programmes (such as PhDs or research-based Master’s) and government-sponsored students normally qualify to bring dependants; standard taught Master’s courses do not.' }
    ]
  },
  {
    slug: 'canada',
    name: 'Canada',
    title: 'Study in Canada from India: Costs & PGWP | Admission-360',
    description: 'Essential guide for Indian applicants to Canada — SDS closure, PAL attestation rules, GIC & living proof, IRCC permit caps & PGWP rules.',
    h1: 'Study in Canada from India: DLI Selection, Costs & Permit Rules',
    heroLead: 'Verify Designated Learning Institution (DLI) status, PAL requirements, and post-Nov 2024 IRCC PGWP eligibility before applying.',
    directAnswer: 'IRCC has fundamentally tightened Canadian study permits: the fast-track Student Direct Stream (SDS) is discontinued, single applicants must prove CAD 22,895/year living capacity (effective Sept 1, 2025) plus Year-1 tuition, most college/UG applicants must obtain a Provincial/Territorial Attestation Letter (PAL/TAL), and Post-Graduation Work Permit (PGWP) eligibility enforces language tests (CLB 7 for degrees, CLB 5 for diplomas) plus field-of-study rules for non-degree programmes.',
    tuition: 'Approx. CAD 18,000–45,000 / yr depending on college vs. university',
    living: 'Mandatory Year-1 tuition + IRCC minimum CAD 22,895/yr single-student cost-of-living proof (effective Sept 1, 2025; verify exact CAD sum on canada.ca)',
    tests: 'IELTS / PTE / TOEFL for admission + Mandatory Language Score (CLB 7 / CLB 5) later at PGWP stage',
    intakes: 'September (Fall, major) · January (Winter) · May (Summer)',
    visaUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada.html',
    visaCostNote: 'Study permit processing + biometrics fee + upfront medical exam; standard processing stream only (SDS discontinued)',
    workNote: 'PGWP open work permit (1–3 yrs): Master’s grads qualify for 3-yr PGWP; non-degree grads face strict eligible field-of-study lists + CLB 5; changing DLIs requires a new study permit',
    educationSystem: 'Canada separates research-oriented Public Universities (Bachelor’s/Master’s/PhD) from career-focused Public Colleges (Diplomas/PG Certificates). Private career colleges rarely qualify for PGWP — confirm DLI + PGWP status directly on canada.ca.',
    timeline12m: [
      '10–8 Months Before: Confirm DLI & check whether your non-degree programme falls under IRCC’s eligible PGWP field-of-study CIP codes.',
      '7–5 Months Before: Apply to university/college, receive LOA (Letter of Acceptance) and request Provincial Attestation Letter (PAL/TAL) unless Master’s/PhD exempt.',
      '5–3 Months Before: Pay Year-1 tuition deposit & open compliant GIC / financial proof; complete upfront panel-physician medical.',
      '3–1 Months Before: Apply via standard IRCC online stream (SDS closed), submit biometrics, and await Port of Entry (POE) letter.'
    ],
    scholarshipsAndWork: 'Master’s and Doctoral students at public universities are generally exempt from the national PAL study-permit cap and eligible for a 3-year PGWP even on programmes shorter than 2 years (check length/eligibility rules at canada.ca).',
    challenges: 'Enrolment caps via PAL allocations, stricter scrutiny of study progression/Statement of Purpose, non-degree PGWP field-of-study disqualifications, and tighter rule requiring a new study permit if changing DLIs after arriving.',
    officialSources: [
      ['IRCC Study in Canada Official Hub', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada.html'],
      ['IRCC PGWP Eligibility & Field Rules', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/work/after-graduation/eligibility.html'],
      ['IRCC Designated Learning Institutions List', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/prepare/designated-learning-institutions-list.html']
    ],
    peers: ['usa', 'uk', 'germany'],
    faqs: [
      { q: 'Is the Student Direct Stream (SDS) still available for Indian students?', a: 'No. IRCC discontinued the Student Direct Stream (SDS); all Indian applicants now apply through the regular/standard IRCC study permit process.' },
      { q: 'Do Master’s students applying to Canada need a PAL attestation letter?', a: 'No — Master’s and Doctoral students applying to degree programmes are generally exempt from the Provincial Attestation Letter (PAL/TAL) cap requirement under current IRCC rules.' },
      { q: 'Why must diploma/PG-certificate students check PGWP field-of-study rules carefully?', a: 'For study permits filed on or after November 1, 2024, graduates of non-degree college programmes must graduate from an IRCC-listed shortage field (STEM, healthcare, trades, etc.) AND meet CLB 5 language scores to receive a PGWP.' },
      { q: 'Can students switch to a different Canadian college after landing on a study permit?', a: 'Under updated IRCC compliance rules, transferring to a new DLI requires formally applying for and obtaining approval of a new study permit before changing institutions.' }
    ]
  },
  {
    slug: 'germany',
    name: 'Germany',
    title: 'Study in Germany from India: Public Univs & APS | Admission-360',
    description: 'Guide for Indian students applying to German public universities — €0–€1,500 tuition, APS India certificate, €11,904 Blocked Account & Studienkolleg.',
    h1: 'Study in Germany from India: Public Universities, APS & Blocked Account',
    heroLead: 'Understand low/zero tuition at most German public universities, APS verification timelines, and the €11,904 Sperrkonto living proof.',
    directAnswer: 'Most public universities in Germany charge no regular tuition fee (only €100–€400/semester admin/transit contribution, except Baden-Württemberg’s €1,500/semester non-EU fee and select TU Munich tracks). Indian applicants must obtain a mandatory APS India Certificate and deposit €11,904/year (€992/month) into an approved German Blocked Account (*Sperrkonto*).',
    tuition: '€0–€400/semester at most public universities (€1,500/sem in Baden-Württemberg; higher at private schools)',
    living: 'Statutory Blocked Account (*Sperrkonto*): €11,904 for 12 months (€992/month payout — verify current BAföG cap on india.diplo.de)',
    tests: 'IELTS / TOEFL (English tracks) or TestDaF/Goethe B2–C1 (German tracks) · APS Certificate mandatory (TestAS often recommended)',
    intakes: 'Winter Semester (Oct, major) · Summer Semester (Apr)',
    visaUrl: 'https://india.diplo.de/',
    visaCostNote: 'APS India fee (~₹18,000, allow 4–8 weeks) + National Student Visa fee (~€75) + German health insurance (statutory TK/AOK/Barmer upon arrival)',
    workNote: 'Up to 140 full / 280 half days student work per year; 18-month Job-Seeker Residence Permit after completing recognized German degree',
    educationSystem: 'German public Universities (Universitäten, TU9 research hubs) and Universities of Applied Sciences (Hochschulen / Fachhochschulen) offer world-class Engineering, Data Science, Management, and Research degrees. Note the 13-year schooling rule: CBSE/ISC Class 12 students (12 years) aiming for German Bachelor’s generally need either 1 year of Indian B.Tech/Bachelor OR *Studienkolleg* + Feststellungsprüfung.',
    timeline12m: [
      '12–9 Months Before: Shortlist public courses on DAAD (daad.de); apply immediately for APS India to avoid 4–8 week verification backlogs.',
      '7–5 Months Before: Submit university applications via Uni-Assist or direct university portals (note strict July 15 Winter / Jan 15 Summer cutoffs).',
      '4–2 Months Before: Open & fund Blocked Account (€11,904 + transfer buffer) via approved providers (Expatrio / Fintiba / Coracle) and arrange travel + public health insurance.',
      '2–1 Months Before: Book German Consulate / VFS National Visa appointment carrying APS certificate, admit letter, and *Sperrbescheinigung*.'
    ],
    scholarshipsAndWork: 'Because public tuition is minimal, many Indian students focus on DAAD scholarships (graduate/research fellowships) alongside working student (*Werkstudent*) part-time roles — note that learning German B1/B2 dramatically widens internship and post-study engineering job offers.',
    challenges: 'APS processing queues, missing 13th-year Bachelor eligibility (Studienkolleg seat competition requires B1/B2 German), and tight public student housing (*Studierendenwerk*) waitlists requiring 4–6 months early dorm applications.',
    officialSources: [
      ['German Missions in India (Student Visa)', 'https://india.diplo.de/'],
      ['APS India Official Portal', 'https://aps-india.de/'],
      ['DAAD Study in Germany Database', 'https://www.daad.de/en/']
    ],
    peers: ['uk', 'usa', 'canada', 'europe'],
    faqs: [
      { q: 'How much money must be deposited in a German Blocked Account (Sperrkonto)?', a: 'The statutory annual requirement is €11,904 for 12 months (€992 per month withdrawal cap), translating to roughly ₹10.5–12.2 lakh depending on EUR/INR exchange rates plus international wire buffer fees.' },
      { q: 'Can Indian Class 12 CBSE/ISC students enter a German public B.Tech/Bachelor directly?', a: 'Because German Abitur represents 13 years of schooling, Indian 12-year board students generally must either complete 1 year of a recognized Indian Bachelor’s degree in a related field, pass JEE Advanced (for select tracks), or complete a 1-year *Studienkolleg* in Germany.' },
      { q: 'Why do students apply for APS India months before university admission?', a: 'Your APS Certificate authenticates your academic transcripts and is mandatory before booking VFS German student visa slots (and for many Uni-Assist applications). Processing commonly takes 4–8 weeks.' },
      { q: 'Do I need to speak German if my Master’s course is taught 100% in English?', a: 'Admissions to English-taught Master’s degrees require IELTS/TOEFL only, not German. However, achieving German A2–B2 by graduation vastly increases internship (*Werkstudent*) and full-time job offers.' }
    ]
  },
  {
    slug: 'australia',
    name: 'Australia',
    title: 'Study in Australia from India: Fees & Subclass 500 | Admission-360',
    description: 'Plan Australian university admissions from India — AUD 29,710 living proof, Genuine Student (GS) requirement, OSHC & Subclass 485 rules.',
    h1: 'Study in Australia from India: Genuine Student Rules, Costs & Visa',
    heroLead: 'Check Group of 8 & public university intakes (Feb/July), AUD 29,710 financial capacity, OSHC insurance, and Subclass 485 rules.',
    directAnswer: 'Australian Student Visa applications (Subclass 500) enforce the Genuine Student (GS) assessment, AUD 29,710/year minimum 12-month living financial proof (or parent annual income >= AUD 87,856), Confirmation of Enrolment (CoE), and mandatory Overseas Student Health Cover (OSHC) for the full visa length.',
    tuition: 'Approx. AUD 28,000–52,000 / yr depending on Group of 8 vs. regional public universities',
    living: 'Statutory 12-month living cost threshold: AUD 29,710 (primary student) + travel + Year-1 tuition (verified on homeaffairs.gov.au)',
    tests: 'IELTS / PTE Academic / TOEFL iBT',
    intakes: 'February (Semester 1, main) · July (Semester 2)',
    visaUrl: 'https://immi.homeaffairs.gov.au/',
    visaCostNote: 'Subclass 500 Visa Application Charge + full-course Overseas Student Health Cover (OSHC) paid before visa lodgement',
    workNote: 'Up to 48 hours per fortnight during semesters; Subclass 485 Temporary Graduate Visa regional incentives & degree-level durations (verify homeaffairs.gov.au)',
    educationSystem: 'Australia features research-intensive Group of Eight (Go8) universities alongside strong public technological/regional universities. Most Bachelor’s degrees run 3 years (4 yrs Engineering) and Master’s by coursework run 1.5–2 years (note: 2 academic years / 92 CRICOS weeks matters for Subclass 485 eligibility).',
    timeline12m: [
      '10–8 Months Before: Take IELTS/PTE; confirm course CRICOS code and whether degree meets 2-year Australian Study Requirement for Subclass 485.',
      '7–5 Months Before: Apply for Conditional Offer; pass university’s Genuine Student (GS) financial & academic screening.',
      '4–2 Months Before: Pay Year-1 deposit + full-duration OSHC policy to receive Confirmation of Enrolment (CoE).',
      '2–1 Months Before: Lodge Subclass 500 via ImmiAccount with GS answers + AUD 29,710 living proof (or AUD 87,856 tax income proof) & biometrics.'
    ],
    scholarshipsAndWork: 'Merit scholarships commonly cover 15%–30% tuition at top public universities alongside Destination Australia / regional incentives. Studying in designated regional cities (e.g., Adelaide, Perth, Gold Coast, Wollongong) may also unlock extended Subclass 485 post-study rights (verify current Home Affairs tiers).',
    challenges: 'High Subclass 500 visa charges, strict Genuine Student written questions + financial source-of-funds auditing for high-risk regions, and tight rental housing markets in Sydney and Melbourne.',
    officialSources: [
      ['Dept. of Home Affairs — Financial Capacity (Subclass 500)', 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/student-500'],
      ['Study Australia Official Portal', 'https://www.studyaustralia.gov.au/'],
      ['CRICOS Registered Courses Directory', 'https://cricos.education.gov.au/']
    ],
    peers: ['uk', 'canada', 'usa', 'new-zealand'],
    faqs: [
      { q: 'How much money is officially required for an Australian Student Visa (Subclass 500)?', a: 'Per the Department of Home Affairs, single students must prove AUD 29,710 for 12 months living costs + Year-1 tuition + return airfare (or show parent/partner personal annual income >= AUD 87,856 via official tax assessments).' },
      { q: 'What replaced the old GTE statement in Australia?', a: 'The Genuine Student (GS) requirement replaced GTE, evaluating targeted written answers on your previous study, why you chose Australia/that specific course, career expected outcomes, and genuine intent.' },
      { q: 'Why does course length (92 CRICOS weeks / 2 years) matter for Indian Master’s applicants?', a: 'Completing a CRICOS-registered qualification spanning at least 2 academic years (92 weeks) in Australia is typically required to meet the Australian Study Requirement for the Temporary Graduate Visa (Subclass 485).' },
      { q: 'What is OSHC and can I buy it after reaching Australia?', a: 'Overseas Student Health Cover (OSHC) is mandatory private medical insurance covering your entire student visa duration — it must be arranged before lodging Subclass 500.' }
    ]
  }
];
