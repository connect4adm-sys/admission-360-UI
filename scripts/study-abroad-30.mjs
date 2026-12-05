import fs from 'fs';
import { STUDY_ABROAD_COUNTRIES as CORE_FIVE } from './content-entities.mjs';

const RAW_LIVE_COUNTRIES = JSON.parse(
  fs.readFileSync(new URL('./data/live-study-abroad-countries.json', import.meta.url), 'utf8')
);

const REGION_NORMALIZE = {
  'North America': 'North America',
  'U.S.': 'North America',
  'U.K.': 'Europe',
  Germany: 'Europe',
  Europe: 'Europe',
  Australia: 'Oceania',
  'New Zealand': 'Oceania',
  Oceania: 'Oceania',
  Asia: 'Asia',
  Africa: 'Africa'
};

const ENRICHMENTS = {
  'new-zealand': {
    title: 'Study in New Zealand from India: Fees & Visa | Admission-360',
    description: 'Complete guide to studying in New Zealand from India — all 8 QS-ranked public universities, NZD 20,000/yr living funds, and Post-Study Work Visa rules.',
    h1: 'Study in New Zealand from India: Universities, Costs & Visa Guide',
    tuition: 'Approx. NZD 28,000–45,000 / yr across all 8 public universities & ITPs',
    living: 'Immigration New Zealand minimum living proof: NZD 20,000/year (pro-rata NZD 1,667/mo) + Year-1 tuition (check immigration.govt.nz)',
    tests: 'IELTS 6.0–6.5 / PTE Academic / TOEFL iBT',
    intakes: 'February (Semester 1, major) · July (Semester 2)',
    visaUrl: 'https://www.immigration.govt.nz/new-zealand-visas/preparing-a-visa-application/education-and-study',
    visaCostNote: 'Fee Paying Student Visa fee + mandatory medical/PCC checks + NZ Funds Transfer Scheme (FTS) option via ANZ',
    workNote: 'Up to 20 hrs/week during term; 1–3 year Post-Study Work Visa depending on NZQF qualification level (Masters Level 9 = 3 yrs)',
    educationSystem: 'New Zealand is the only country whose entire national public university system (all 8 public universities, led by Auckland, Otago, Victoria Wellington & Canterbury) appears in top global rankings, paired with NZQA-regulated institutes (Te Pūkenga / Polytechnics).',
    scholarshipsAndWork: 'Key funding includes Manaaki New Zealand Scholarships alongside university international excellence awards (NZD 5,000–10,000) and PhD domestic-fee parity (international PhD candidates pay local NZ domestic fees).',
    challenges: 'Higher flight/living expenses outside shared student flats, strict INZ genuine-student financial seasoning for bank loans/savings, and smaller domestic job market outside Auckland and Wellington.',
    timeline12m: [
      '10–8 Months Before: Complete IELTS/PTE and shortlist NZQA Level 7–9 degree courses across public universities.',
      '7–5 Months Before: Apply for Conditional Offer of Place and scholarship cycles.',
      '4–2 Months Before: Arrange NZD 20,000 living proof / FTS account, pay Year-1 tuition receipt, complete panel medical & PCC.',
      '2–1 Months Before: Lodge Student Visa on Immigration New Zealand portal well ahead of Feb/Jul orientation.'
    ],
    officialSources: [
      ['Immigration New Zealand — Study Visas', 'https://www.immigration.govt.nz/new-zealand-visas/preparing-a-visa-application/education-and-study'],
      ['Study with New Zealand (ENZ Official)', 'https://www.studywithnewzealand.govt.nz/'],
      ['New Zealand Qualifications Authority (NZQA)', 'https://www.nzqa.govt.nz/']
    ],
    peers: ['australia', 'uk', 'canada', 'ireland'],
    faqs: [
      { q: 'How much living money does Immigration New Zealand require per year?', a: 'Students studying courses 1 year or longer must demonstrate NZD 20,000/year for living expenses plus prepaid/evidenced Year-1 tuition and return travel (verify latest threshold on immigration.govt.nz).' },
      { q: 'Do international PhD students pay domestic tuition in New Zealand?', a: 'Yes — under New Zealand government policy, international doctoral (PhD) candidates enrolled at public universities generally qualify for domestic tuition fee parity.' },
      { q: 'Which New Zealand graduates get a 3-year Post-Study Work Visa?', a: 'Graduates completing full-time Level 7 Bachelor’s degrees or Level 9/10 Master’s/Doctoral qualifications (at least 30 weeks in NZ) typically qualify for up to 3 years open work rights.' },
      { q: 'Are all 8 universities in New Zealand public institutions?', a: 'Yes — University of Auckland, Otago, Victoria Wellington, Canterbury, Massey, Waikato, Lincoln, and AUT are all public NZ universities.' }
    ]
  },
  uae: {
    title: 'Study in UAE & Dubai from India: Campus Hubs & Visa | Admission-360',
    description: 'Explore studying in UAE (Dubai & Abu Dhabi) — UK/Australian branch campuses, AED tuition, Golden Visa pathways & zero income tax career proximity.',
    h1: 'Study in the UAE from India: Global Branch Campuses & Visa Guide',
    tuition: 'Approx. AED 38,000–85,000 / yr depending on UK/US/Australian branch or local university',
    living: 'Approx. AED 30,000–55,000 / yr for studio/shared dorms, metro transport & meals in Dubai/Abu Dhabi',
    tests: 'IELTS / CBSE Class 12 English waivers available at many KHDA/CAA-licensed campuses',
    intakes: 'September (main) · January · May (rolling private cycles)',
    visaUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-studying-in-the-uae',
    visaCostNote: 'University-sponsored 1-year Student Residence Visa (medical fitness test + Emirates ID ~AED 3,000–5,500) + refundable security deposit',
    workNote: 'Part-time internships permitted with university NOC & MOHRE youth/student permit; job-seeker & UAE Golden Visa for outstanding graduates',
    educationSystem: 'The UAE combines federal/national institutions (UAEU, Khalifa University) with major licensed international branch campuses in Dubai Knowledge Park, Academic City, and Abu Dhabi (Birmingham, Heriot-Watt, Middlesex, Wollongong, NYU Abu Dhabi, BITS Pilani Dubai).',
    scholarshipsAndWork: 'Early-bird and academic merit scholarships regularly deduct 15%–40% of Year-1 tuition; verify KHDA (Dubai) or UAE Ministry of Education CAA accreditation before paying deposits if credit transfer to Western parent campuses matters.',
    challenges: 'UAE degrees must verify CAA Federal Accreditation if targeting UAE government employment vs. KHDA free-zone licensing, plus hot summer weather (May–Sep) and competitive entry-level visa sponsorship outside internships.',
    timeline12m: [
      '9–7 Months Before: Shortlist CAA-licensed or parent-university accredited branch campuses and verify credit transfer policy.',
      '6–4 Months Before: Submit Class 12/UG transcripts for Conditional Offer & merit scholarship review.',
      '3–2 Months Before: Pay seat deposit + visa sponsorship charges for university-filed entry permit.',
      '1 Month Before: Fly on Student Entry Permit, complete UAE medical blood test, biometrics, and Emirates ID.'
    ],
    officialSources: [
      ['Official UAE Government Student Visa Portal', 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/residence-visa-for-studying-in-the-uae'],
      ['KHDA Dubai Higher Education Directory', 'https://web.khda.gov.ae/en/'],
      ['UAE Ministry of Education (CAA Accreditation)', 'https://www.moe.gov.ae/en/']
    ],
    peers: ['singapore', 'uk', 'malaysia', 'mauritius'],
    faqs: [
      { q: 'Can Indian students earn a British or Australian degree in Dubai and transfer later?', a: 'Yes — licensed branch campuses in Dubai (such as Heriot-Watt, Middlesex, Birmingham, or UOWD) award the exact home-country parchment and often support structured intra-campus transfers to UK or Australia.' },
      { q: 'Who sponsors the Student Residence Visa in the UAE?', a: 'Your accredited UAE university typically handles and sponsors your 1-year renewable Student Residence Visa (unless already under parents’ UAE family residency).' },
      { q: 'What is the difference between KHDA licensing and MOE CAA accreditation?', a: 'KHDA regulates free-zone Dubai campuses for international standards, while federal MOE CAA accreditation is specifically required if you plan to work in UAE public/government ministries or certain local attestation tracks.' },
      { q: 'Are CBSE Class 12 marks sufficient without IELTS in Dubai?', a: 'Many branch campuses grant IELTS waivers for 70%–80%+ CBSE/ISC Class 12 English scores, though visa/degree transfer to UK parent campuses later may require IELTS.' }
    ]
  },
  france: {
    title: 'Study in France from India: Costs & Campus France | Admission-360',
    description: 'Study in France from India — Grandes Écoles MBA/MiM/Engineering, Etudes en France (EEF), €615/mo proof & 5-year Schengen alumni visa option.',
    h1: 'Study in France from India: Grandes Écoles, Costs & Campus France Guide',
    tuition: 'Public univs: ~€2,770/€3,770/yr (or partial exoneration); Grandes Écoles MSc/MiM: €12,000–€26,000/yr',
    living: 'French consulate monthly proof: minimum €615/month (~€7,380/yr) + CAF housing rent subsidy eligibility',
    tests: 'IELTS / TOEFL (for English tracks) or DELF B2 (French tracks) · GMAT/GRE for top MiM/MBA',
    intakes: 'September (main) · January / February (select business MScs)',
    visaUrl: 'https://www.inde.campusfrance.org/',
    visaCostNote: 'Mandatory Campus France EEF academic interview (~₹18,500 fee) prior to VFS France Long-Stay Student Visa (VLS-TS)',
    workNote: 'Up to 964 hrs/year (~20 hrs/wk) part-time; 12–24 month RECE post-study residence card + 5-year short-stay Schengen alumni circulation visa for eligible Indian Masters graduates',
    educationSystem: 'France blends low-cost Public Universities with elite Grandes Écoles (HEC Paris, ESSEC, EDHEC, EM Lyon, CentraleSupélec, Sciences Po) delivering English-taught MiM, Data Science, Luxury Management, and Engineering programmes.',
    scholarshipsAndWork: 'Key grants include Eiffel Excellence Scholarships, Charpak Fellowships (Embassy of France in India), and universal CAF student housing subsidies (APL/ALS) reducing monthly rent by 20%–35% for international students.',
    challenges: 'Mandatory Etudes en France (Campus France) clearance timeline before VFS, slow French prefecture/OFII residence validation after arrival, and French B1/B2 workplace language expectations for full-time corporate conversion.',
    timeline12m: [
      '11–9 Months Before: Prepare GMAT/GRE/IELTS for Grande École Round 1–2 deadlines (Oct–Jan) for best Charpak/merit scholarships.',
      '8–5 Months Before: Complete university admissions + mandatory Campus France (Etudes en France) profile & academic interview.',
      '4–2 Months Before: Pay tuition deposit, secure student housing attestation (*CROUS* / Studapart / guarantor) & €615/mo liquid bank balance.',
      '2–1 Months Before: Submit VFS VLS-TS visa; validate OFII & apply for CAF housing subsidy immediately upon landing.'
    ],
    officialSources: [
      ['Campus France India Official Portal', 'https://www.inde.campusfrance.org/'],
      ['France-Visas Official Portal', 'https://france-visas.gouv.fr/'],
      ['Campus France Scholarships Catalog', 'https://campusbourses.campusfrance.org/']
    ],
    peers: ['germany', 'netherlands', 'switzerland', 'europe'],
    faqs: [
      { q: 'Is Campus France (Etudes en France) mandatory for Indian students?', a: 'Yes — virtually all Indian applicants seeking a French Long-Stay Student Visa (VLS-TS) for over 90 days must pass the Campus France academic verification & interview before booking VFS.' },
      { q: 'What is CAF housing support in France?', a: 'Caisse d’Allocations Familiales (CAF) provides non-repayable monthly rent subsidies (~€100–€250/mo) even to international students holding a VLS-TS visa and legal lease.' },
      { q: 'Do Grandes Écoles MSc/MiM programmes teach in English?', a: 'Yes — most French business schools and many specialized engineering tracks teach 100% in English, while offering built-in French courses to aid corporate internships (*stages*).' },
      { q: 'What special alumni benefit exists for Indian Master’s graduates in France?', a: 'Indian graduates completing a Master’s (or higher) at recognized French institutions can access post-study stay-back permits (RECE) and a special 5-year short-stay Schengen circulation visa upon meeting eligibility rules.' }
    ]
  },
  netherlands: {
    title: 'Study in Netherlands from India: Studielink & Visa | Admission-360',
    description: 'Study in the Netherlands from India — English-taught Bachelor/Master programmes, Studielink portal, IND living requirement & 1-yr Zoekjaar Orientation Visa.',
    h1: 'Study in the Netherlands from India: Universities, Costs & Visa Guide',
    tuition: 'Approx. €9,000–€22,000 / yr for non-EU students at Research & Applied Sciences universities',
    living: 'Dutch IND statutory living proof ~€12,200–€14,500/yr (~€1,100–€1,225/mo — verify exact IND figure on ind.nl)',
    tests: 'IELTS 6.5 / TOEFL 90 · Select technical universities check Class 12 Math/Physics depth (NUFFIC)',
    intakes: 'September (main; deadlines often Jan 15–Apr 1) · February (select courses)',
    visaUrl: 'https://ind.nl/en/residence-permits/study/student-residence-permit-for-university-or-higher-professional-education',
    visaCostNote: 'University sponsors MVV/TEV residence permit (~€228 IND fee) + pays/transfers annual IND living deposit ahead of arrival',
    workNote: 'Up to 16 hrs/week term-time (with employer TWV work permit); 1-year Orientation Year (Zoekjaar) open work visa after graduating',
    educationSystem: 'Dutch higher education splits into Research Universities (WO — Delft, Amsterdam, Eindhoven, Erasmus Rotterdam) and Universities of Applied Sciences (HBO), featuring more English-taught programmes than almost any non-Anglophone country in continental Europe.',
    scholarshipsAndWork: 'NL Scholarship (formerly Holland Scholarship — €5,000 Year-1 grant) plus university Excellence Awards (Justus & Louise van Effen, AMS Talent) reward early applicants (Jan/Feb deadlines). After graduation, the 1-year Orientation Year permit grants unrestricted full-time work search.',
    challenges: 'Severe student housing shortage in Amsterdam, Delft, Utrecht & Eindhoven (universities warn applicants not to travel without confirmed leases) and upfront lump-sum tuition + living fund transfer required for IND sponsorship.',
    timeline12m: [
      '11–8 Months Before: Apply via Studielink (`studielink.nl`) + university portals; watch strict Jan 15 *Numerus Fixus* deadlines.',
      '7–5 Months Before: Receive admit and apply IMMEDIATELY for university housing lotteries / Kamernet / DUWO dorms.',
      '4–2 Months Before: Transfer Year-1 tuition + IND living deposit to your university so it initiates MVV visa sponsorship.',
      '1 Month Before: Collect MVV sticker at Dutch Embassy/Consulate in India and register BSN municipality number on arrival.'
    ],
    officialSources: [
      ['IND Dutch Student Residence Permit', 'https://ind.nl/en/residence-permits/study/student-residence-permit-for-university-or-higher-professional-education'],
      ['Study in NL (Nuffic Official)', 'https://www.studyinnl.org/'],
      ['Studielink National Application Portal', 'https://www.studielink.nl/']
    ],
    peers: ['germany', 'france', 'ireland', 'sweden'],
    faqs: [
      { q: 'Does the Netherlands require high Dutch language scores for STEM/Business degrees?', a: 'No — over 2,000 university programmes across TU Delft, UvA, TU/e, Groningen & Rotterdam are taught 100% in English, with IELTS/TOEFL required.' },
      { q: 'Why do Dutch universities collect living funds upfront before visa approval?', a: 'Because your Dutch university acts as your recognized IND visa sponsor and transfers your living deposit into a Dutch bank account opened after arrival.' },
      { q: 'What is the Orientation Year (Zoekjaar) visa?', a: 'Non-EU graduates from Dutch higher education get 12 months of unrestricted work-search residence where employers need no sponsorship salary threshold for Year 1.' },
      { q: 'How serious is student housing in Holland?', a: 'Extremely serious — apply on university housing waitlists the day admissions open; avoid travelling without verified accommodation.' }
    ]
  },
  switzerland: {
    title: 'Study in Switzerland from India: ETH, EPFL & Visa | Admission-360',
    description: 'Explore Swiss public universities (ETH Zurich, EPFL ~CHF 1,500/yr tuition) & hospitality schools — living proof (CHF 21,000/yr) & cantonal visa guide.',
    h1: 'Study in Switzerland from India: Public STEM Hubs, Hospitality & Visa',
    tuition: 'Public univs (ETH Zurich, EPFL): ~CHF 1,460–4,400 / yr; Private Hospitality: CHF 25,000–45,000 / yr',
    living: 'Cantonal minimum bank proof: ~CHF 21,000–24,000 / yr (high living cost in Zurich, Geneva & Lausanne)',
    tests: 'IELTS / TOEFL · GRE often required at ETH/EPFL MS · French/German helpful outside English MScs',
    intakes: 'September (Autumn, main) · February (select Master/hospitality cohorts)',
    visaUrl: 'https://www.sem.admin.ch/sem/en/home/themen/aufenthalt/nicht_eu_efta/schueler_und_studenten.html',
    visaCostNote: 'Cantonal entry authorization + National D-Visa (8–14 weeks approval timeline; apply at least 3.5 months early)',
    workNote: 'Up to 15 hrs/week after first 6 months of study (Master students); 6-month post-study job-seeker permit upon graduation',
    educationSystem: 'Switzerland splits elite federal technical institutes (ETH Zurich, EPFL — among Europe’s highest-ranked STEM schools with modest tuition) and world-renowned Hotel & Tourism Management schools (EHL, Glion, Les Roches) combining paid internships with degrees.',
    scholarshipsAndWork: 'Swiss Government Excellence Scholarships (FCS, mainly PhD/Research) and ETH Excellence Scholarship & Opportunity Programme (ESOP) provide full tuition & CHF living stipends for top-ranked international applicants.',
    challenges: 'Strict cantonal visa processing (10–14 weeks before departure), mandatory CHF 21,000+ bank balance proof, strict EU/Swiss labour market priority even during the 6-month job-seeker period, and high living expenses.',
    timeline12m: [
      '12–10 Months Before: Take GRE & IELTS; note ETH Zurich & EPFL MSc application windows often close Dec 15!',
      '8–5 Months Before: Receive admit letter and apply for ESOP / Swiss Excellence scholarships & dorm housing (WOKO/FMEL).',
      '4–3.5 Months Before: File National D-Visa at Swiss Embassy India with CHF 21,000+ bank solvency proof (canton approval takes ~3 months).',
      '1 Month Before: Receive D-visa authorization, register at local Swiss Commune, and arrange statutory LAMal health exemption/insurance.'
    ],
    officialSources: [
      ['SEM Switzerland — Study Residence Rules', 'https://www.sem.admin.ch/sem/en/home/themen/aufenthalt/nicht_eu_efta/schueler_und_studenten.html'],
      ['swissuniversities Official Portal', 'https://www.swissuniversities.ch/en/'],
      ['ETH Zurich Master Admissions', 'https://ethz.ch/en/studies/master.html']
    ],
    peers: ['germany', 'france', 'netherlands', 'italy'],
    faqs: [
      { q: 'Are ETH Zurich and EPFL really low-tuition for Indian students?', a: 'Yes — although ETH recently adjusted non-resident surcharge proposals, Swiss federal institute tuition remains a fraction of US/UK costs (~CHF 1,460–4,400/yr), while Zurich/Lausanne living costs (~CHF 21,000+/yr) are the main budget item.' },
      { q: 'How early should Indian students file a Swiss student visa?', a: 'At least 12–14 weeks before semester start, because files go from the Swiss Embassy in India to the specific Swiss Canton Migration Office for approval.' },
      { q: 'Can Master’s graduates stay in Switzerland to look for jobs?', a: 'Swiss degree graduates can apply for a 6-month job-seeker residence extension to find qualified employment matching their academic degree.' },
      { q: 'Are Swiss hospitality schools public or private?', a: 'EHL, Glion, and Les Roches are prestigious private/specialized institutions charging higher tuition (with included paid internship semesters), distinct from low-fee cantonal/federal public universities.' }
    ]
  },
  ireland: {
    title: 'Study in Ireland from India: Tech Hub & Stamp 1G | Admission-360',
    description: 'Study in Ireland from India — English-speaking EU hub (Trinity, UCD, UCC), €10,000 living proof, and 2-year Stamp 1G Graduate Work Visa for Master’s.',
    h1: 'Study in Ireland from India: Tech Careers, Costs & Stamp 1G Guide',
    tuition: 'Approx. €13,000–€28,000 / yr across Irish public universities & Technological Universities',
    living: 'Irish ISD/INIS minimum €10,000/year immediate funds + Year-1 tuition prepaid (verify exact figure on irishimmigration.ie)',
    tests: 'IELTS 6.5 / Duolingo English Test / PTE Academic (widely accepted)',
    intakes: 'September (Autumn, major across UCD, TCD, Galway, UCC) · January (select tech MSc)',
    visaUrl: 'https://www.irishimmigration.ie/coming-to-study-in-ireland/',
    visaCostNote: 'Single/Multi-entry Irish Study Visa fee + €300 IRP residence card fee upon landing + mandatory private medical insurance',
    workNote: '20 hrs/week during term (40 hrs holidays); Stamp 1G Graduate Permission gives 12 months (Bachelor’s) or 24 months (Master’s/PhD)',
    educationSystem: 'Ireland is the EU’s only primarily English-speaking member state (post-Brexit), housing global tech & pharma European headquarters (Google, Meta, Microsoft, Apple, Pfizer) and compact 1-year taught Master’s degrees.',
    scholarshipsAndWork: 'Government of Ireland International Education Scholarship (GOI-IES — full tuition waiver + €10,000 stipend for 60 top students globally) alongside university merit bursaries (€2,000–€5,000) and clear Critical Skills Employment Permit pathways.',
    challenges: 'Severe rental accommodation pressure in Dublin/Cork (budget €900–€1,400/mo rent), strict AVATS / ISD financial proof rules (6 months transparent bank history or sanctioned edu loan), and 1-year Master’s intensity.',
    timeline12m: [
      '10–8 Months Before: Apply early (Oct–Feb) to Trinity, UCD, Galway, UCC & UL — popular Data/CS MSc seats fill months before deadline.',
      '7–5 Months Before: Apply for GOI-IES Scholarship (closes March) and accept conditional offer with deposit.',
      '4–2 Months Before: Arrange full Year-1 tuition receipt + €10,000+ transparent living funds (6-month bank statement / education loan sanction).',
      '2–1 Months Before: Submit AVATS online visa + VFS biometrics, secure Dublin/city student housing, and book post-arrival IRP registration.'
    ],
    officialSources: [
      ['Irish Immigration Service (Study in Ireland)', 'https://www.irishimmigration.ie/coming-to-study-in-ireland/'],
      ['Education in Ireland Official Hub', 'https://www.educationinireland.com/en/'],
      ['HEA GOI-IES Scholarships', 'https://hea.ie/policy/internationalisation/goi-ies/']
    ],
    peers: ['uk', 'netherlands', 'germany', 'canada'],
    faqs: [
      { q: 'How long is the Stamp 1G post-study work permit in Ireland?', a: 'NFQ Level 8 Bachelor Honours graduates get 12 months on Stamp 1G, while NFQ Level 9/10 Master’s & PhD graduates qualify for up to 24 months (initial 12 + 12 renewal).' },
      { q: 'Do I need to pay full Year-1 tuition before applying for an Irish Student Visa?', a: 'Yes — Irish Immigration guidelines typically require paying at least €6,000 (or full tuition if below €6,000; many Indian applicants pay full Year-1 tuition) with official receipt plus €10,000 immediate living funds.' },
      { q: 'Does Ireland accept Duolingo English Test for admissions & visa?', a: 'Yes — many Irish universities (including TCD, UCD, UCC, Galway) and Irish visa guidelines recognize Duolingo scores alongside IELTS/PTE, though score cutoffs apply.' },
      { q: 'Why do Indian tech & pharma students target Ireland?', a: 'Zero language barrier, 1-year Master’s ROI, EU headquarters of major tech/biopharma multinationals, and direct progression from Stamp 1G to Critical Skills Work Permits.' }
    ]
  },
  sweden: {
    title: 'Study in Sweden from India: Univs, SI & Visa | Admission-360',
    description: 'Study in Sweden from India — KTH, Lund, Uppsala, UniversityAdmissions.se portal, SEK 10,314+/mo living funds, and 1-year job-seeker permit.',
    h1: 'Study in Sweden from India: Research Universities, Grants & Visa Guide',
    tuition: 'Approx. SEK 95,000–195,000 / yr (~₹7.5–15.5 lakh) depending on subject track',
    living: 'Migrationsverket statutory living proof ~SEK 10,314+/month for all study months (check migrationsverket.se)',
    tests: 'IELTS 6.5 / TOEFL 90 · English 6 requirement (Indian engineering/degree in English often waives IELTS for select courses)',
    intakes: 'August/September (Autumn, main — single Oct–Jan 15 portal window)',
    visaUrl: 'https://www.migrationsverket.se/English/Private-individuals/Studying-in-Sweden.html',
    visaCostNote: 'Residence Permit for Studies (~SEK 1,500) + passport verification at Embassy/VFS + mandatory first-installment tuition paid upfront',
    workNote: 'No statutory hour cap on student work (study progress required for renewal); 12-month residence permit to look for work or start business after degree',
    educationSystem: 'Sweden runs a clean centralized portal (`universityadmissions.se`) covering KTH Royal Institute of Technology, Lund, Uppsala, Chalmers & Stockholm University, emphasizing innovation, group sustainability projects, and zero exam hierarchy.',
    scholarshipsAndWork: 'The Swedish Institute (SI) Scholarships for Global Professionals fund full tuition + monthly living stipend + travel grant for selected leaders; universities also grant partial tuition waivers up to 100%. Graduates qualify for a 1-year post-study job-seeker permit.',
    challenges: 'Strict single annual deadline (mid-January for August intake — miss Jan 15 and wait a year), high winter heating/housing waitlists in Stockholm/Gothenburg, and Swedish language advantages for non-tech roles.',
    timeline12m: [
      '12–9 Months Before: Register on `universityadmissions.se` when applications open (mid-October) — submit up to 4 ranked Master’s choices by Jan 15.',
      '8–6 Months Before: Pay SEK 900 application fee & upload docs by early Feb; apply separately for SI & university fee waivers.',
      '5–3 Months Before: Results release late March; pay Semester-1 tuition invoice promptly to receive housing priority & visa eligibility.',
      '3–1 Months Before: Apply online with Migrationsverket showing Semester-1 receipt + full SEK bank balance across study duration.'
    ],
    officialSources: [
      ['Swedish Migration Agency (Studies)', 'https://www.migrationsverket.se/English/Private-individuals/Studying-in-Sweden.html'],
      ['Study in Sweden Official Portal', 'https://studyinsweden.se/'],
      ['UniversityAdmissions.se Central Portal', 'https://www.universityadmissions.se/']
    ],
    peers: ['finland', 'denmark', 'germany', 'netherlands'],
    faqs: [
      { q: 'Can Indian engineering graduates get an IELTS waiver in Sweden?', a: 'Yes — under UniversityAdmissions.se rules, applicants holding an approved 4-year Indian engineering/science/IT Bachelor’s taught in English may automatically satisfy "English 6" — confirm directly on the official country-rules page.' },
      { q: 'Is there a fixed weekly hour limit on part-time student jobs in Sweden?', a: 'Sweden does not impose a rigid 20-hour cap on student permit holders, provided academic credits are steadily met for visa renewal.' },
      { q: 'How many courses can I rank in one Sweden application?', a: 'Master’s applicants select up to 4 courses in strict priority order on UniversityAdmissions.se; you receive an offer ONLY for your highest-ranked eligible choice.' },
      { q: 'Does Sweden offer a post-study stay-back permit?', a: 'Yes — completing an accredited degree in Sweden (minimum 2 semesters) allows applying for a 12-month residence permit to look for work or explore starting a business.' }
    ]
  },
  finland: {
    title: 'Study in Finland from India: Studyinfo, Tuition & Visa | Admission-360',
    description: 'Study in Finland from India — Aalto, Helsinki, Tampere, Studyinfo.fi joint admission, €800/mo Migri proof & 2-year post-study job-seeker permit.',
    h1: 'Study in Finland from India: Tech Education, Grants & Visa Guide',
    tuition: 'Approx. €8,000–€18,000 / yr at research & UAS universities (generous Year-1/early-bird fee waivers)',
    living: 'Finnish Immigration Service (Migri) proof: €800/month (€9,600/year — raised from €560 in late 2024; verify migri.fi)',
    tests: 'IELTS / TOEFL / PTE · SAT accepted by many Finnish English Bachelor programmes',
    intakes: 'August/September (Autumn — joint Jan application round) · January (limited)',
    visaUrl: 'https://migri.fi/en/studying-in-finland',
    visaCostNote: 'First residence permit for studies (~€350 e-service) + VFS Finland biometrics + mandatory private health insurance (covering €40k–€120k)',
    workNote: 'Up to 30 hrs/week averaged across calendar year; 2-year post-graduation job-seeker/entrepreneur residence permit',
    educationSystem: 'Finland pairs internationally acclaimed Research Universities (University of Helsinki, Aalto University, Tampere, Oulu) with practical Universities of Applied Sciences (UAS / Ammattikorkeakoulu) via the centralized Studyinfo.fi portal.',
    scholarshipsAndWork: 'Many Finnish universities award Finland Scholarships or 25%–50% early-bird tuition reductions. Crucially, Finland grants a 2-year post-study job-seeker permit (among the longest in the EU) and continuous residence permits matching degree length.',
    challenges: 'Recent Migri financial jump to €800/month liquid funds for the entire first year (plus full tuition proof), strict January joint-application timeline, and Finnish/Swedish language value for non-software careers.',
    timeline12m: [
      '11–9 Months Before: Prepare SAT / IELTS and apply during Finland’s Joint Application window in January on `studyinfo.fi`.',
      '7–5 Months Before: Complete UAS online entrance exams / university selections; receive Spring offers and claim early-bird fee waivers.',
      '4–2 Months Before: Arrange €9,600/yr bank funds (in student’s sole name) + health insurance policy + paid tuition receipt.',
      '2–1 Months Before: Submit Enter Finland e-application and complete biometrics at VFS Global well before Summer peak.'
    ],
    officialSources: [
      ['Migri — Finnish Immigration Service (Study)', 'https://migri.fi/en/studying-in-finland'],
      ['Studyinfo.fi National Application Portal', 'https://studyinfo.fi/wp2/en/'],
      ['Study in Finland (EDUFI Official)', 'https://www.studyinfinland.fi/']
    ],
    peers: ['sweden', 'denmark', 'germany', 'latvia'],
    faqs: [
      { q: 'How much bank balance does Finland require after the recent Migri increase?', a: 'Migri raised minimum living maintenance proof to €800/month (€9,600 for 12 months) in the applicant’s personal accessible bank account alongside paid tuition or waiver.' },
      { q: 'What makes Finland’s post-study visa attractive compared to neighbours?', a: 'Graduates receive a generous 2-year Residence Permit to Look for Work or Start a Business, plus fast-track 30 hrs/week part-time work rights during semesters.' },
      { q: 'Can Class 12 students apply to Finnish English Bachelor degrees with SAT?', a: 'Yes — several Finnish research & UAS technology/business Bachelor programmes accept SAT scores directly instead of sitting Finnish campus entrance tests.' },
      { q: 'Do I get a visa for the full duration of my degree or only 1 year at a time?', a: 'Finland now issues continuous (Type A) Student Residence Permits typically covering the ENTIRE nominal duration of higher-education degrees upfront.' }
    ]
  },
  singapore: {
    title: 'Study in Singapore from India: NUS, NTU & Visa | Admission-360',
    description: 'Explore studying in Singapore from India — NUS, NTU, SMU & private institutes, MOE Tuition Grant bond rules & ICA Student’s Pass.',
    h1: 'Study in Singapore from India: Autonomous Universities & Student Pass Guide',
    tuition: 'Autonomous Univs: ~SGD 18,000–45,000 / yr (lower with MOE Tuition Grant); Private Institutes: SGD 12,000–25,000 / yr',
    living: 'Approx. SGD 12,000–18,000 / yr for hostels/shared HDB rooms, MRT transit & hawker meals',
    tests: 'IELTS / TOEFL · SAT/AP or high CBSE/ISC Class 12 (92%–97%+ for NUS/NTU UG) · GMAT/GRE for PG',
    intakes: 'August (Autonomous UG/PG main) · January (select Master’s & private cohorts)',
    visaUrl: 'https://www.ica.gov.sg/reside/STP',
    visaCostNote: 'ICA SOLAR Student’s Pass application & issuance fees (~SGD 90–120) arranged after In-Principle Approval (IPA)',
    workNote: 'Up to 16 hrs/week term-time (only at approved autonomous universities); Long-Term Visit Pass (LTVP) up to 1 yr post-graduation for autonomous/poly grads',
    educationSystem: 'Singapore separates its 6 globally top-ranked Autonomous Public Universities (NUS, NTU, SMU, SUTD, SIT, SUSS) from EduTrust-certified Private Education Institutions (SIM, Kaplan, MDIS, PSB) awarding partner UK/Australian degrees.',
    scholarshipsAndWork: 'The MOE Tuition Grant subsidizes tuition substantially at NUS/NTU/SMU in exchange for a 3-year post-graduation employment service obligation with a Singapore-registered company. Autonomous grads also access 1-year LTVP job-search stay.',
    challenges: 'Fierce academic selectivity at NUS/NTU/SMU (often requiring 95%+ CBSE/ISC or Olympiad distinction), strict prohibition on term-time part-time work at most private EduTrust schools, and rising Employment Pass (EP) COMPASS salary criteria.',
    timeline12m: [
      '12–9 Months Before: Check CBSE/ISC final score requirements for NUS/NTU/SMU UG (Oct–Feb portals) or GRE/GMAT for PG.',
      '7–5 Months Before: Apply with essays/recommendations; indicate interest in MOE Tuition Grant where eligible.',
      '4–2 Months Before: Accept offer; school submits ICA SOLAR Student’s Pass registration for In-Principle Approval (IPA).',
      '1 Month Before: Enter Singapore on IPA, complete medical report if required, and collect physical/digital ICA Student’s Pass.'
    ],
    officialSources: [
      ['ICA Singapore — Student’s Pass (SOLAR)', 'https://www.ica.gov.sg/reside/STP'],
      ['Ministry of Education — Tuition Grant Scheme', 'https://www.moe.gov.sg/financial-assistance/tuition-grant-scheme'],
      ['SkillsFuture EduTrust Register (Private Institutes)', 'https://www.tpgateway.gov.sg/']
    ],
    peers: ['malaysia', 'australia', 'asia', 'uae'],
    faqs: [
      { q: 'Can Indian students at private institutes in Singapore work part-time?', a: 'No — MOM restricts part-time term-time work (16 hrs/week) largely to students at approved public Autonomous Universities & Polytechnics; private EduTrust students generally cannot work part-time.' },
      { q: 'What is the Singapore MOE Tuition Grant bond?', a: 'International students who opt for the MOE subsidy at NUS, NTU, SMU, or Polytechnics pay drastically lower tuition in return for signing a legal bond to work for a Singapore-registered employer for 3 years after graduation.' },
      { q: 'Is IELTS mandatory for CBSE students applying to NUS or NTU?', a: 'Requirements vary by year and degree — while CBSE/ISC high scores sometimes suffice for private schools, NUS/NTU strongly scrutinize English scores and often request SAT/IELTS/TOEFL.' },
      { q: 'How long can graduates stay in Singapore to look for jobs?', a: 'Graduates of Singapore’s autonomous universities, polytechnics, and select top foreign-system campuses can apply for a 1-year Long-Term Visit Pass (LTVP) via ICA.' }
    ]
  },
  cyprus: {
    title: 'Study in Cyprus from India: EU Tuition & Visa | Admission-360',
    description: 'Explore studying in Cyprus from India — affordable EU higher education, English-taught Business/IT/Hospitality programmes & Cyprus Civil Registry visa rules.',
    h1: 'Study in Cyprus from India: Affordable EU Tuition & Visa Guide',
    tuition: 'Approx. €3,500–€9,000 / yr across public and CYQAA-accredited private colleges/universities',
    living: 'Approx. €5,500–€8,000 / yr (budget-friendly Mediterranean dorms/shared apartments)',
    tests: 'IELTS 5.5–6.0 / TOEFL or institution English placement / Class 12 checks (check accredited status first)',
    intakes: 'September / October (Autumn) · February (Spring)',
    visaUrl: 'https://www.moi.gov.cy/moi/crmd/crmd.nsf/page10_en/page10_en?OpenDocument',
    visaCostNote: 'Upfront attested apostille police clearance, medical blood tests, €7,000+ bank balance letter & entry permit clearance',
    workNote: 'Part-time work permitted up to 20 hrs/week in regulated service/retail/hospitality sectors after initial months & Labor Dept registration',
    educationSystem: 'Republic of Cyprus (EU member — confirm CYQAA accreditation and avoid unaccredited northern regions if EU recognition is desired) runs British-influenced English-taught Bachelor’s and MBA programmes in Hospitality, Shipping, Business, Computer Science & Medicine.',
    scholarshipsAndWork: 'Many private Cypriot universities (University of Nicosia, European University Cyprus, Frederick) grant 10%–30% merit bursaries on Year-1 tuition alongside lower Mediterranean rent compared to Western Europe.',
    challenges: 'Verify CYQAA accreditation (avoid unrecognized diplomas), strict embassy apostille attestation rules on Indian PCC & bank solvency letters, and recognize Cyprus sits outside the Schengen free-movement zone (requires separate Schengen visa for EU mainland travel).',
    timeline12m: [
      '8–6 Months Before: Verify university & exact programme registration on Cyprus QA (`dipae.ac.cy` / CYQAA).',
      '5–3 Months Before: Submit transcripts & passport; secure offer letter and pay initial tuition/registration fee.',
      '3–2 Months Before: Gather MEA-apostilled Police Clearance (PCC), blood/medical certificates, and verified bank funds (€7,000+).',
      '2–1 Months Before: Institution submits Entry Permit to Civil Registry Migration Dept; attend Visa Interview/VFS in India.'
    ],
    officialSources: [
      ['Cyprus Civil Registry & Migration (Student Permit)', 'https://www.moi.gov.cy/moi/crmd/crmd.nsf/page10_en/page10_en?OpenDocument'],
      ['CYQAA Accredited Institutions Directory', 'https://www.dipae.ac.cy/index.php/en/'],
      ['Ministry of Foreign Affairs Cyprus', 'https://mfa.gov.cy/']
    ],
    peers: ['malta', 'hungary', 'latvia', 'turkey'],
    faqs: [
      { q: 'Is Republic of Cyprus part of the Schengen Area?', a: 'No — the Republic of Cyprus is an EU member state but is NOT yet part of the Schengen Zone, so travel to France/Germany/Italy still requires a Schengen visa.' },
      { q: 'Why must Indian students verify CYQAA accreditation in Cyprus?', a: 'Checking your exact degree on `dipae.ac.cy` protects against unaccredited colleges and ensures international EU credit compatibility.' },
      { q: 'Are documents for a Cyprus student visa required to be MEA Apostilled?', a: 'Yes — original educational certificates, medical test clearance, and Police Clearance Certificate (PCC) normally require MEA Apostille and translation/certification ahead of filing.' },
      { q: 'Can international students work part-time in Cyprus?', a: 'Full-time registered students are typically allowed up to 20 hrs/week part-time employment in specified sectors once they hold a valid Temporary Residence Permit and employment contract.' }
    ]
  },
  japan: {
    title: 'Study in Japan from India: MEXT Scholarships, EJU & Visa | Admission-360',
    description: 'Study in Japan from India — national/private universities (UTokyo, Kyoto), MEXT full scholarships, SSW/Engineer work visas & JASSO guidance.',
    h1: 'Study in Japan from India: MEXT Scholarships, Engineering & Visa Guide',
    tuition: 'National Public Univs: ~JPY 535,800/yr (~₹3 lakh); Private Univs: JPY 800,000–1,600,000/yr',
    living: 'Approx. JPY 1,000,000–1,400,000/yr (monthly living ~JPY 85k–120k outside central Tokyo splurges)',
    tests: 'IELTS / TOEFL (for English G30 tracks) · EJU / JLPT N2–N1 (for Japanese-medium degrees)',
    intakes: 'April (Main academic year, Japanese tracks) · September / October (Major English-track intake)',
    visaUrl: 'https://www.studyinjapan.go.jp/en/',
    visaCostNote: 'University sponsors Certificate of Eligibility (COE ~1–3 months) before free/minimal Student Visa stamping at Japanese Embassy/VFS in India',
    workNote: 'Up to 28 hrs/week with "Permission to Engage in Activity Other Than That Permitted"; smooth conversion to Engineer/Specialist work status on hiring',
    educationSystem: 'Japan pairs remarkably affordable National Universities (University of Tokyo, Kyoto, Tokyo Institute of Technology / Institute of Science Tokyo, Osaka, Tohoku) with specialized private schools and Technical/Language pathways.',
    scholarshipsAndWork: 'The prestigious **MEXT Government Scholarship** covers 100% tuition, monthly living stipend (~JPY 117,000–145,000), and round-trip airfare from India via Embassy Recommendation (April–May applications) or University Recommendation. JASSO also awards monthly stipends.',
    challenges: 'Japanese language proficiency (JLPT N2+) heavily shapes graduate corporate recruitment outside specialized R&D labs, strict COE guarantor & bank provenance audits, and multi-stage April/Oct intake planning.',
    timeline12m: [
      '14–10 Months Before: Watch Embassy of Japan India MEXT notices (typically Apr–May) OR prepare SAT/TOEFL/EJU for English/Japanese tracks.',
      '8–5 Months Before: Apply directly to university departments; secure faculty supervisor endorsement for Research/MS tracks.',
      '4–2 Months Before: University applies to Japanese Immigration Services Agency for your Certificate of Eligibility (COE).',
      '1 Month Before: Submit physical COE + passport at VFS/Japanese Consulate for Student Visa stamping before orientation.'
    ],
    officialSources: [
      ['Study in Japan (JASSO Official Portal)', 'https://www.studyinjapan.go.jp/en/'],
      ['Embassy of Japan in India — MEXT Scholarships', 'https://www.in.emb-japan.go.jp/Education/japanese_government_scholarships.html'],
      ['Immigration Services Agency of Japan', 'https://www.moj.go.jp/isa/index.html']
    ],
    peers: ['south-korea', 'singapore', 'malaysia', 'germany'],
    faqs: [
      { q: 'Are Japanese National Universities truly affordable even without MEXT?', a: 'Yes — standard statutory national university tuition across Japan sits near JPY 535,800/year (~₹3–3.2 lakh), often lower than private engineering fees in India, plus partial fee exemptions.' },
      { q: 'What is a COE (Certificate of Eligibility) for Japan?', a: 'Your Japanese university files for a COE directly with Immigration Japan (~6–10 weeks); you need this approved COE document before applying for the actual visa sticker in India.' },
      { q: 'Can Indian students study in Japan purely in English?', a: 'Yes — Global 30 / English-taught Engineering, Data, and Liberal Arts degrees exist at UTokyo, Kyoto, Waseda, Keio, Ritsumeikan & Tohoku, though learning Japanese massively boosts graduate hiring.' },
      { q: 'How many hours can international students work part-time (*arubaito*) in Japan?', a: 'Once granted work permission on arrival at airport immigration or regional office, students can work up to 28 hours/week during term (up to 40 hrs during long holidays).' }
    ]
  },
  'south-korea': {
    title: 'Study in South Korea from India: GKS & D-2 Visa | Admission-360',
    description: 'Study in South Korea from India — KAIST, Seoul National, Yonsei, Global Korea Scholarship (GKS), TOPIK language rules & D-2 Student Visa.',
    h1: 'Study in South Korea from India: GKS Scholarships, Tech & D-2 Visa',
    tuition: 'National Univs: ~$3,500–$7,000 / yr; Top Private Univs (Yonsei/Korea): ~$7,500–$14,000 / yr',
    living: 'MOJ D-2 financial proof ~$20,000 / year equivalent in bank balance (or $16k–$20k non-Seoul — check StudyInKorea & KVAC India)',
    tests: 'IELTS / TOEFL (for English GSIS/STEM tracks) or TOPIK Level 3–4+ for Korean-taught degrees',
    intakes: 'March (Spring, main Korean academic year) · September (Fall intake)',
    visaUrl: 'https://www.studyinkorea.go.kr/',
    visaCostNote: 'D-2 Student Visa via KVAC India (Apostilled/attested transcripts, TB test + Certificate of Admission from university)',
    workNote: 'Up to 20–30 hrs/week (scales by TOPIK language score & GPA); D-10 Job-Seeker Visa (up to 2 yrs extendable) post-graduation',
    educationSystem: 'South Korea combines world-leading STEM research hubs (KAIST, POSTECH, Seoul National University) and global business/AI programmes (Yonsei, Korea University, Sungkyunkwan) with intense Samsung/Hyundai/LG corporate R&D ecosystems.',
    scholarshipsAndWork: 'The flagship **Global Korea Scholarship (GKS / KGSP)** funds full tuition, 1-year Korean language training, monthly living allowance, and airfare via Korean Embassy or University tracks. KAIST & POSTECH also award 100% full-tuition merit scholarships to almost all admitted UG/PhD students.',
    challenges: 'Strict apostille requirements on Indian academic documents, mandatory KVAC biometric/bank seasoning checks ($20k bank freeze/proof unless fully funded by GKS/KAIST), and strong workplace preference for TOPIK Level 4+.',
    timeline12m: [
      '12–9 Months Before: Check GKS Graduate (Feb–Mar) or GKS Undergraduate (Sep–Oct) calls alongside KAIST Early/Regular rounds.',
      '7–5 Months Before: Apply directly to universities; complete faculty interviews (especially MS/PhD labs) and scholarship applications.',
      '4–2 Months Before: Pay deposit & apostille degree/12th marksheets via MEA India to receive official Certificate of Admission.',
      '2–1 Months Before: Submit D-2 Visa packet via KVAC (Korea Visa Application Center India) with TB medical clearance & bank proof.'
    ],
    officialSources: [
      ['Study in Korea (NIIED Official Portal)', 'https://www.studyinkorea.go.kr/'],
      ['GKS Global Korea Scholarship Guidelines', 'https://www.studyinkorea.go.kr/en/sub/gks/allnew_invite.do'],
      ['Korea Visa Portal (Visa.go.kr)', 'https://www.visa.go.kr/']
    ],
    peers: ['japan', 'singapore', 'malaysia', 'germany'],
    faqs: [
      { q: 'Does KAIST charge tuition for international students who maintain grades?', a: 'KAIST generally awards full tuition-fee exemption scholarships alongside monthly living stipends to nearly all admitted international undergraduate & graduate scholars who meet GPA benchmarks.' },
      { q: 'What is the difference between D-2 and D-4 visas in South Korea?', a: 'D-2 is for degree-seeking Bachelor’s, Master’s & PhD students; D-4 is specifically for Korean Language Institute (non-degree) learners prior to degree entry.' },
      { q: 'Can Indian graduates stay in South Korea to hunt for jobs?', a: 'Yes — degree holders can switch to the D-10 Job-Seeker Visa (typically 6-month intervals extendable up to 2–3 years upon meeting points/criteria) to pursue E-7 skilled employment.' },
      { q: 'Do I need TOPIK before joining an English-taught degree in Korea?', a: 'Most English-taught tracks (GSIS, Underwood IC, KAIST) require IELTS/TOEFL at entry rather than TOPIK, though achieving TOPIK 3–4 dramatically increases part-time hours and post-study jobs.' }
    ]
  },
  latvia: {
    title: 'Study in Latvia from India: EU Tuition & Visa | Admission-360',
    description: 'Study in Latvia from India — affordable Baltic EU Schengen universities (Riga Technical, University of Latvia), AIC recognition & residence permit guide.',
    h1: 'Study in Latvia from India: Baltic EU Engineering, Fees & Visa Guide',
    tuition: 'Approx. €2,200–€6,000 / yr across public technical, IT & business universities (€12k+ medicine)',
    living: 'Latvia OCMA financial threshold ~€700–€740/month (~€8,400–€8,880/yr in personal bank balance)',
    tests: 'IELTS 5.5–6.5 / PTE / TOEFL · Mandatory AIC (Academic Information Centre Latvia) credential evaluation',
    intakes: 'September (Autumn, major) · February (Spring)',
    visaUrl: 'https://www.pmlp.gov.lv/en/studies',
    visaCostNote: 'Upfront Year-1 tuition payment + AIC verification fee + PMLP invitation & VFS/Embassy D-Visa + post-arrival TRP biometrics',
    workNote: 'Up to 20 hrs/week during semesters (40 hrs during holidays); post-graduation 9-month job-seeker temporary residence option',
    educationSystem: 'Latvia (Eurozone & Schengen member) hosts internationally focused public universities led by Riga Technical University (RTU) and University of Latvia delivering full English-medium Bachelor’s/Master’s in IT, Mechanical Engineering, Aviation, Logistics & Business.',
    scholarshipsAndWork: 'Latvian State Scholarships (managed by VIAA) support Master’s and research exchange students alongside budget-friendly Baltic accommodation in Riga (well under Western European rents).',
    challenges: 'Strict Latvian embassy & VFS document scrutiny (full apostilled school records, mandatory AIC equivalency check taking 4–6 weeks, and unencumbered liquid bank balance in applicant’s account).',
    timeline12m: [
      '8–6 Months Before: Submit Class 12/UG transcripts for Academic Information Centre (AIC) verification via RTU/LU admission portal.',
      '5–3 Months Before: Clear university entrance interview/English check, accept offer, and pay Year-1 tuition fee.',
      '3–2 Months Before: University issues PMLP Invitation Number; compile MEA-apostilled PCC & bank solvency letter (€8,400+).',
      '2–1 Months Before: Submit Long-Stay Visa/Residence application via Latvian Embassy / VFS Global in New Delhi.'
    ],
    officialSources: [
      ['OCMA Latvia (PMLP) — Study Residence Permits', 'https://www.pmlp.gov.lv/en/studies'],
      ['Study in Latvia Official Portal (VIAA)', 'https://www.studyinlatvia.lv/'],
      ['Academic Information Centre Latvia (AIC)', 'https://www.aic.lv/en']
    ],
    peers: ['lithuania', 'finland', 'hungary', 'czech-republic'],
    faqs: [
      { q: 'Is Latvia inside the EU Schengen Zone?', a: 'Yes — Latvia is an EU, Eurozone (€), and Schengen member state, meaning a valid Latvian student residence permit allows short-term Schengen travel.' },
      { q: 'What is AIC evaluation when applying to Latvian universities?', a: 'All foreign qualifications applying to Latvia require an Academic Information Centre (AIC) recognition statement matching your Indian diploma/degree to the Latvian NQF level (~4–6 weeks processing).' },
      { q: 'Can Indian students afford Riga living costs comfortably?', a: 'Yes — Riga remains substantially more affordable than Paris, Amsterdam, or Dublin, with university hostels & shared rooms generally ranging €220–€450/month.' },
      { q: 'Can Master’s graduates stay in Latvia to find work?', a: 'Graduates completing recognized Latvian higher education degrees can apply to OCMA for a temporary residence extension (~9 months) to seek skilled employment.' }
    ]
  },
  malta: {
    title: 'Study in Malta from India: EU Education & Visa | Admission-360',
    description: 'Study in Malta from India — English-speaking Mediterranean EU Schengen state, University of Malta & MFHEA colleges, Identità visa rules.',
    h1: 'Study in Malta from India: English EU Campus & Residence Guide',
    tuition: 'Approx. €5,500–€11,500 / yr across public University of Malta & MFHEA-licensed colleges',
    living: 'Approx. €7,500–€10,500 / yr (shared accommodation, Tallinja bus pass & essentials)',
    tests: 'IELTS 6.0 / TOEFL / PTE · CBSE/ISC verification & MFHEA MQRIC equivalence where applicable',
    intakes: 'October (University of Malta Autumn intake) · February / June (private colleges)',
    visaUrl: 'https://identita.gov.mt/central-visa-unit-national-visa-students/',
    visaCostNote: 'VFS Malta / Central Visa Unit fees (~€100–€150), Identità Student Residence Permit card (~€280), health insurance & lease attestation',
    workNote: 'Up to 20 hrs/week permitted only after first 90 days AND employer-applied Jobsplus Work Licence (~€230 fee)',
    educationSystem: 'Malta is an English-speaking EU and Schengen island nation shaped closely on the British academic framework, led by the public University of Malta alongside MFHEA-licensed business, IT, gaming & hospitality colleges.',
    scholarshipsAndWork: 'Being officially bilingual (Maltese + English), academic courses and daily campus communication run smoothly in English, with public University of Malta offering select Endeavour / partial postgraduate tuition waivers.',
    challenges: 'Strict Identità Malta & VFS India slot queues (apply months early), legal requirement to wait 90 days AND obtain a Jobsplus licence before working part-time, and verifying MFHEA licence status of private colleges.',
    timeline12m: [
      '8–6 Months Before: Verify institution & MQF level on Malta Further & Higher Education Authority (`mfhea.mt`) before paying any deposit.',
      '6–4 Months Before: Secure Unconditional Letter of Acceptance and pay initial tuition fee.',
      '4–2 Months Before: Book VFS Malta Premium/Visa slot early with flight itinerary, confirmed lease, health insurance & €8,000+ bank balance.',
      'Arrival Month: Submit Identità Student Residence e-residence file immediately upon landing in Malta.'
    ],
    officialSources: [
      ['Identità Malta — Student National Visa Unit', 'https://identita.gov.mt/central-visa-unit-national-visa-students/'],
      ['MFHEA Official Licensed Providers List', 'https://mfhea.mt/'],
      ['University of Malta International Office', 'https://www.um.edu.mt/international/']
    ],
    peers: ['cyprus', 'ireland', 'italy', 'spain'],
    faqs: [
      { q: 'Are Malta university classes taught in English?', a: 'Yes — English is an official language of Malta and the primary language of instruction across virtually all university degrees.' },
      { q: 'Can Indian students start working immediately upon landing in Malta?', a: 'No — non-EU students on a student permit cannot work during their first 90 days in Malta; afterward, an employer must apply for a Jobsplus employment licence for up to 20 hrs/week.' },
      { q: 'Why verify MFHEA before choosing a private college in Malta?', a: 'Only MFHEA-licensed (Malta Further & Higher Education Authority) programmes issue recognized MQF Level 5–7 qualifications accepted for visa renewals and Jobsplus pathways.' },
      { q: 'Is Malta inside the Schengen travel zone?', a: 'Yes — Malta is a full EU, Eurozone, and Schengen member state.' }
    ]
  },
  denmark: {
    title: 'Study in Denmark from India: Costs & 3-Yr Stay Back | Admission-360',
    description: 'Study in Denmark from India — Technical Univ of Denmark (DTU), Copenhagen, SIRI student permit & Denmark’s 3-year Establishment Card / job-search rule.',
    h1: 'Study in Denmark from India: Research Hubs, Tuition & Stay-Back Guide',
    tuition: 'Approx. DKK 60,000–135,000 / yr (~€8,000–€18,000) across Danish universities & university colleges',
    living: 'SIRI official monthly requirement ~DKK 6,820+/month (~DKK 81,840/yr) verified on nyidanmark.dk',
    tests: 'IELTS 6.5 / TOEFL 83–90 · Strict prerequisite subject ECTS checks (Optagelse.dk)',
    intakes: 'September (Autumn, main) · February (select MScs — apply Sept–Oct)',
    visaUrl: 'https://www.nyidanmark.dk/en-GB/You-want-to-apply/Study/Higher-education',
    visaCostNote: 'SIRI ST1 Residence Permit application + biometric capture at VFS + prepaid Semester-1 tuition invoice',
    workNote: 'Up to 20 hrs/week during term (full-time Jun–Aug); Denmark grants a generous 3-year post-study job-seeking residence period to non-EU Bachelor/Master/PhD grads',
    educationSystem: 'Denmark emphasizes problem-based collaborative learning across top institutions including Technical University of Denmark (DTU), University of Copenhagen, Aarhus, and Copenhagen Business School (CBS), alongside English-medium academies in wind energy, life sciences & design.',
    scholarshipsAndWork: 'Danish Government Scholarships (for highly qualified non-EU Master’s candidates nominated directly by Danish universities) reduce or waive tuition plus provide living stipends. Under updated Danish immigration rules, non-EU graduates of state-approved higher degrees automatically receive up to **3 years** of post-study job-search residence.',
    challenges: 'Strict Danish ECTS subject prerequisites during Bachelor-to-Master evaluation, limited government scholarship quotas per department, and rigorous SIRI biometrics/bank-statement verification ahead of arrival.',
    timeline12m: [
      '11–8 Months Before: Check exact bachelor credit (ECTS) match for Danish MSc programmes; apply before Jan 15–Mar 1 deadlines (`optagelse.dk` / university portals).',
      '6–4 Months Before: Receive admit decision and scholarship nomination outcomes; pay Semester-1 tuition deposit.',
      '4–2 Months Before: University initiates Part 1 of SIRI ST1 form; upload Part 2 + DKK 6,820+/mo financial solvency & complete VFS biometrics.',
      '1 Month Before: Secure CPR registration & NemID/MitID digital citizen setup immediately after arriving in Denmark.'
    ],
    officialSources: [
      ['New to Denmark (SIRI Official Study Permit)', 'https://www.nyidanmark.dk/en-GB/You-want-to-apply/Study/Higher-education'],
      ['Study in Denmark (Ministry Official Hub)', 'https://studyindenmark.dk/'],
      ['Optagelse Danish Admissions Portal', 'https://www.optagelse.dk/']
    ],
    peers: ['sweden', 'finland', 'netherlands', 'germany'],
    faqs: [
      { q: 'How long is Denmark’s post-study work search permit now?', a: 'Under current Danish rules on `nyidanmark.dk`, non-EU/EEA students completing a state-approved Bachelor’s, Professional Bachelor’s, Master’s, or PhD in Denmark receive a 3-year residence permit to seek employment.' },
      { q: 'How do students apply for Danish Government Scholarships?', a: 'You cannot apply directly to the ministry — universities such as DTU, Aarhus, and UCPH automatically consider top non-EU Master’s applicants (who apply before Jan 15) for Danish Government Scholarship nominations.' },
      { q: 'Are non-EU part-time hours capped in Denmark?', a: 'Yes — full-time higher education permits allow up to 20 hours per week during academic semesters and full-time employment during June, July, and August.' },
      { q: 'Why do Indian students sometimes get rejected on prerequisite grounds in Denmark?', a: 'Danish universities strictly match specific mathematical/engineering ECTS credit hours from your Indian transcript — verify subject syllabus PDFs carefully before paying application fees.' }
    ]
  },
  turkey: {
    title: 'Study in Turkey from India: Grants, Costs & Visa | Admission-360',
    description: 'Study in Türkiye (Turkey) from India — Istanbul, Ankara public/foundation universities, Türkiye Burslari full scholarship & YKS/SAT admissions.',
    h1: 'Study in Türkiye from India: Scholarships, Bridge Hub & Visa Guide',
    tuition: 'Public Univs: ~$800–$3,000 / yr; Private Foundation Univs (Koç, Sabancı, Bilkent): $8,000–$20,000 / yr (merit waivers common)',
    living: 'Approx. $4,500–$7,500 / yr (low dormitory & daily transport/meal expenses)',
    tests: 'SAT / TR-YÖS / Class 12 CBSE 75%+ · IELTS/TOEFL for English tracks (or foundation prep yr)',
    intakes: 'September / October (Autumn, main) · February (select PG)',
    visaUrl: 'https://www.studyinturkiye.gov.tr/',
    visaCostNote: 'Consular Student Visa via Turkish Embassy/Gateway + post-arrival Ikamet (Student Residence Permit) & General Health Insurance (GSS)',
    workNote: 'Limited formal student work rights on BA/BS until work permit exemption/master stage — verify Göç İdaresi Ikamet rules',
    educationSystem: 'Positioned at the crossroads of Europe and Asia, Türkiye follows the Bologna Process (ECTS credits) across prestigious public institutions (METU, ITU, Boğaziçi, Istanbul Univ) and leading research foundation universities (Koç, Sabancı, Bilkent).',
    scholarshipsAndWork: '**Türkiye Bursları** (Turkish Government Scholarship) is one of the world’s largest fully funded scholarships, covering tuition, dormitory housing, Turkish language year, monthly stipend, health insurance, and return airfare for UG, Master’s & PhD applicants.',
    challenges: 'YÖK equivalence (*Denklik*) formalities when registering foreign Indian degrees, verifying English-medium vs. Turkish-medium sections clearly (many courses teach 30%–100% Turkish), and post-arrival Göç İdaresi student residence permit (*Ikamet*) renewals.',
    timeline12m: [
      '10–8 Months Before: Apply for Türkiye Bursları (normally open Jan–Feb 20) OR submit SAT/Class 12 scores directly to public/foundation campuses.',
      '6–4 Months Before: Receive Official Acceptance Letter and check YÖK institution equivalence.',
      '3–2 Months Before: Submit Student Visa file at Gateway International / Turkish Consulate India with verified Acceptance Letter & bank balance.',
      'Arrival Month: Apply for Student Residence Permit (*Öğrenci İkamet İzni*) via e-Ikamet within 30 days of landing.'
    ],
    officialSources: [
      ['Study in Türkiye (Council of Higher Education YÖK)', 'https://www.studyinturkiye.gov.tr/'],
      ['Türkiye Scholarships Official Portal', 'https://www.turkiyeburslari.gov.tr/'],
      ['Presidency of Migration Management (e-Ikamet)', 'https://e-ikamet.goc.gov.tr/']
    ],
    peers: ['cyprus', 'hungary', 'uae', 'malaysia'],
    faqs: [
      { q: 'Does Türkiye Bursları include flight tickets and housing?', a: 'Yes — selected Türkiye Bursları scholars receive full tuition, dorm placement, monthly stipend, health insurance, 1-year Turkish language prep, and initial/final flight tickets.' },
      { q: 'Do Turkish degrees follow European Bologna ECTS standards?', a: 'Yes — Türkiye participates in the Bologna Process & Erasmus+ frameworks, giving accredited universities transferable ECTS credit structures.' },
      { q: 'Must non-scholarship applicants still learn Turkish?', a: 'English-taught degrees at METU, ITU, Bilkent, Koç & Sabancı run 100% in English, though learning conversational Turkish helps daily life and e-Ikamet office visits.' },
      { q: 'Should MBBS aspirants check NMC FMGL norms carefully for Türkiye?', a: 'Yes — medical applicants MUST verify NMC’s current Foreign Medical Graduate Licentiate (FMGL) rules (54 months + 12-month internship + English medium + local licence eligibility) directly on nmc.org.in before applying.' }
    ]
  },
  'czech-republic': {
    title: 'Study in Czech Republic from India: Costs & Visa | Admission-360',
    description: 'Study in Czech Republic from India — Prague & Brno engineering/medical/IT degrees, Nostrifikace recognition, CZK living proof & Employee Card path.',
    h1: 'Study in Czech Republic from India: Central Europe Costs & Visa Guide',
    tuition: 'English programmes: ~€2,500–€9,000 / yr (Engineering/Business); €0 tuition ONLY if studying in Czech language',
    living: 'Ministry of Interior proof ~CZK 100,000–130,000+ (~€4,500–€5,500+ liquid savings; Prague rents higher ~€500–€800/mo)',
    tests: 'IELTS 5.5–6.5 / TOEFL + Mandatory Entrance Exams/Interviews & *Nostrifikace* secondary/bachelor validation',
    intakes: 'September / October (Autumn, main) · February (select courses)',
    visaUrl: 'https://ipc.gov.cz/en/visa-and-residence-permit-types/third-country-nationals/long-term-visa/long-term-visa-for-the-purpose-of-studies/',
    visaCostNote: 'Long-Term Study Visa (~CZK 2,500) + Superlegalized/Apostilled PCC & transcripts + comprehensive VZP/PVZP health insurance',
    workNote: 'Up to 20–full free market access once enrolled in MŠMT-accredited full-time degree; 9-month post-study job-seeker permit & free labour-market access for Czech graduates',
    educationSystem: 'Czechia anchors Central European STEM and Medical education with centuries-old public hubs (Charles University Prague, Czech Technical University CTU, Masaryk University Brno, Brno University of Technology) offering cost-effective Schengen tuition.',
    scholarshipsAndWork: 'Czech public university graduates gain one of Europe’s strongest employment perks: **free access to the Czech labour market** (employers do not need labour-market tests when hiring graduates of accredited Czech universities) plus a 9-month job-search residence permit.',
    challenges: 'Mandatory *Nostrifikace* (academic degree/high-school equivalence checks taking 6–10 weeks), long New Delhi Czech Embassy Long-Term Study Visa slot waitlists (apply 4+ months ahead), and Czech apostille/certified translation requirements.',
    timeline12m: [
      '11–8 Months Before: Apply to CTU, Charles, Masaryk or VŠE (Feb–Apr deadlines); pass online mathematics/subject entrance exams.',
      '7–5 Months Before: Begin *Nostrifikace* / institutional qualification evaluation with apostilled Class 12 or Bachelor transcripts.',
      '5–3 Months Before: Book Czech Embassy New Delhi student visa appointment IMMEDIATELY (slots fill weeks in advance); obtain bank card & PCC.',
      '2–1 Months Before: Receive visa approval, activate PVZP travel-medical cover, and register Foreign Police / dormitory lease within 3 days of arrival.'
    ],
    officialSources: [
      ['Czech Ministry of Interior — Student Visa Portal', 'https://ipc.gov.cz/en/visa-and-residence-permit-types/third-country-nationals/long-term-visa/long-term-visa-for-the-purpose-of-studies/'],
      ['Study in Czechia (DZS Official Hub)', 'https://www.studyin.cz/'],
      ['Ministry of Education (MŠMT) Accredited Universities', 'https://www.msmt.gov.cz/areas-of-work/tertiary-education?lang=2']
    ],
    peers: ['germany', 'hungary', 'lithuania', 'latvia'],
    faqs: [
      { q: 'Why do Czech degree graduates get easier full-time jobs in Prague/Brno?', a: 'Graduates who finish an accredited Czech secondary or higher-education degree gain "free access to the labour market" under Czech law, bypassing employer sponsorship delays.' },
      { q: 'What is Nostrifikace in the Czech Republic?', a: 'It is official recognition proving your Indian CBSE/ISC Class 12 or Bachelor degree matches Czech educational benchmarks — required prior to final enrolment at most universities.' },
      { q: 'Is Czech tuition free for English programmes?', a: 'No — 100% tuition-free public education in Czechia applies strictly to courses taught in the Czech language; English-taught degrees charge ~€2,500–€9,000/yr (higher for Medicine).' },
      { q: 'How early should I apply for the Czech Long-Term Study Visa in India?', a: 'At least 4 months before classes begin, as processing takes 60+ statutory days plus Embassy appointment wait times in New Delhi.' }
    ]
  },
  spain: {
    title: 'Study in Spain from India: UNEDasiss, Costs & Job Visa | Admission-360',
    description: 'Study in Spain from India — public & business schools (Barcelona, Madrid), UNEDasiss validation, €600+/mo IPREM funds & 1-yr Job-Search TIE.',
    h1: 'Study in Spain from India: Universities, Business Schools & Visa',
    tuition: 'Public Univs: ~€1,500–€6,000 / yr (region/degree based); Private Business (IE, ESADE, IESE): €20,000–€55,000+',
    living: 'Consular IPREM proof: €600+/month (€7,200+/yr minimum, higher in Madrid/Barcelona for rent)',
    tests: 'IELTS / TOEFL · DELE B2 for Spanish tracks · UNEDasiss credential check for UG',
    intakes: 'September / October (main) · January / February (select MBA/Master)',
    visaUrl: 'https://www.exteriores.gob.es/Embajadas/nuevadelhi/en/ServiciosConsulares/Paginas/Consular/Visado-de-estudios.aspx',
    visaCostNote: 'BLS Spain National Student Visa fee (~€80) + Apostilled/translated PCC, medical certificate & zero-copay Spanish health policy + TIE residence card',
    workNote: 'Up to 30 hrs/week automatic work authorization attached directly to Student TIE; 1-year *Búsqueda de Empleo* job-search residence post-Master’s',
    educationSystem: 'Spain pairs very affordable historic public universities (Complutense Madrid, Barcelona, Universitat Politècnica de Catalunya) with world-famous private business & architecture hubs (IE University, ESADE, IESE).',
    scholarshipsAndWork: 'Updated Spanish immigration legislation automatically allows higher-education students to work **up to 30 hours/week** alongside study, AND provides graduates with a **12-month Job-Search / Entrepreneurship Residence Permit**.',
    challenges: 'Strict BLS Spain India apostille & sworn Spanish translation (*Traductor Jurado*) paperwork for medical/police certificates, *UNEDasiss* / *Homologación* timelines for UG, and Spanish fluency importance for non-MBA jobs.',
    timeline12m: [
      '10–8 Months Before: For Bachelor’s apply via `unedasiss.uned.es` to convert CBSE/ISC grades; for MSc/MBA apply directly to Madrid/Barcelona schools.',
      '6–4 Months Before: Pay tuition deposit for *Carta de Admisión*; purchase approved zero-copay full Spanish medical insurance (Sanitas/Adeslas/ASISA).',
      '4–2 Months Before: Obtain MEA Apostille + Sworn Spanish Translation on PCC & medical certificate; submit at BLS Spain India 2–3 months ahead.',
      'Arrival Month: Apply for *Empadronamiento* (city registration) and fingerprints for your physical **TIE** card within 30 days.'
    ],
    officialSources: [
      ['Embassy of Spain India — Student Visas', 'https://www.exteriores.gob.es/Embajadas/nuevadelhi/en/ServiciosConsulares/Paginas/Consular/Visado-de-estudios.aspx'],
      ['SEPIE — Study in Spain Official Portal', 'http://www.studyinspain.info/'],
      ['UNEDasiss Undergraduate Credential Portal', 'https://unedasiss.uned.es/']
    ],
    peers: ['france', 'italy', 'malta', 'netherlands'],
    faqs: [
      { q: 'How many hours can Indian students work part-time in Spain?', a: 'Under Spain’s reformed student immigration rules, higher-education TIE holders generally receive automatic authorization to work up to 30 hours/week without separate employer permit delays.' },
      { q: 'What is a Sworn Translation (*Traducción Jurada*) for a Spanish Student Visa?', a: 'Indian PCC, medical fitness certificates, and sponsor affidavits must be MEA-apostilled and translated by an official MAEC-authorized Spanish sworn translator for BLS visa acceptance.' },
      { q: 'Are there public English-taught degrees in Spain?', a: 'Yes — universities in Barcelona (UPF, UB, UPC), Madrid (UC3M, UAM), and Valencia offer numerous English-taught MSc, Engineering, Economics, and MBA programmes.' },
      { q: 'Does Spain allow staying back after finishing a Master’s or Bachelor’s?', a: 'Yes — graduates of accredited higher education in Spain can switch to a 1-year *Residencia para la Búsqueda de Empleo* permit to search for skilled work or launch a startup.' }
    ]
  },
  hungary: {
    title: 'Study in Hungary from India: Grants & Study Visa | Admission-360',
    description: 'Study in Hungary from India — Stipendium Hungaricum fully funded scholarship, Budapest engineering/medical hubs, low living costs & 9-mo stay back.',
    h1: 'Study in Hungary from India: Stipendium Hungaricum & Visa Guide',
    tuition: 'Approx. €3,500–€9,000 / yr self-funded (€14k–€18k Medicine); €0 with Stipendium Hungaricum',
    living: 'Approx. €5,500–€7,500 / yr in Budapest, Debrecen or Szeged (high Euro value compared to Western capitals)',
    tests: 'IELTS 5.5–6.5 / TOEFL + Institutional online tests/Skype interviews',
    intakes: 'September (Autumn, main) · February (select technical/business PG)',
    visaUrl: 'https://oif.gov.hu/',
    visaCostNote: 'National D-Type Study Residence Permit (~€110 via VFS Hungary India) + health insurance + bank balance & dorm/lease confirmation',
    workNote: 'Up to 30 hrs/week during term (full-time 90 days/yr during holidays); 9-month Study-to-Work job-seeking residence permit post-graduation',
    educationSystem: 'Hungary is one of Central Europe’s strongest value destinations for Indian Engineering, Business, Computer Science, and Veterinary/Medicine students across Budapest University of Technology (BME), ELTE, Debrecen, and Szeged.',
    scholarshipsAndWork: '**Stipendium Hungaricum** (run jointly with India’s Ministry of Education / UGC nomination portal + Tempus Public Foundation) grants full tuition exemption, monthly stipend (~HUF 43,700+), dorm contribution, and national medical coverage to selected Indian nominees.',
    challenges: 'High competition for the fixed Indian UGC quota on Stipendium Hungaricum (Jan 15 annual deadline), Embassy financial source checks for self-funded visas, and learning basic Hungarian for non-multinational roles outside Budapest.',
    timeline12m: [
      '10–8 Months Before: Watch Stipendium Hungaricum call (closes mid-January) AND submit via UGC India / Sakshat if required; OR apply directly for self-funded admits.',
      '6–4 Months Before: Take university online subject tests & Skype interviews (Mar–May); pay Year-1 deposit if self-funded.',
      '4–2 Months Before: Collect university Final Admission + Scholarship Award or dorm lease & bank balance proof.',
      '2–1 Months Before: Book VFS Hungary slot for D-Type Residence Permit (allow 4–6 weeks processing); collect physical Residence Card in Hungary.'
    ],
    officialSources: [
      ['National Directorate-General for Aliens Policing (OIF)', 'https://oif.gov.hu/'],
      ['Stipendium Hungaricum Official Scholarship Portal', 'https://stipendiumhungaricum.hu/'],
      ['Study in Hungary (Tempus Public Foundation)', 'https://studyinhungary.hu/']
    ],
    peers: ['czech-republic', 'latvia', 'lithuania', 'germany'],
    faqs: [
      { q: 'How do Indian students apply for Stipendium Hungaricum?', a: 'Indian applicants must submit on BOTH the official Tempus Public Foundation portal (`apply.stipendiumhungaricum.hu`) AND complete India’s Sending Partner (UGC / Ministry of Education) application before the January deadline.' },
      { q: 'Can international students work in Hungary on a student permit?', a: 'Yes — full-time third-country university students may work up to 30 hours/week during term and up to 90 days full-time outside academic semesters.' },
      { q: 'Is Hungary safe and affordable for Indian students?', a: 'Budapest, Debrecen, Pécs, and Szeged offer safe student towns with monthly living expenses typically well below €550–€750/month.' },
      { q: 'Does Hungary grant post-study job-search stay back?', a: 'Yes — graduates of accredited Hungarian universities can apply for a 9-month Study-to-Work residence permit (Verify current OIF rules regarding work-permit transitions).' }
    ]
  },
  italy: {
    title: 'Study in Italy from India: DSU Grants & Visa | Admission-360',
    description: 'Study in Italy from India — Politecnico di Milano, Bologna, Sapienza, income-based DSU need grants, Universitaly DOV/CIMEA & 1-yr stay back.',
    h1: 'Study in Italy from India: Public Tuition, DSU Grants & Universitaly',
    tuition: 'Public Univs: ~€900–€4,000 / yr (income-scaled via ISEE Parificato — drops near €150/yr with DSU grant)',
    living: 'Consular proof: ~€6,079–€7,500+/yr (~€467–€600+/mo statutory floor; Milan/Rome actual spend €800–€1,100/mo)',
    tests: 'IELTS 6.0 / TOEFL · TOLC-I / SAT for Engg UG · GRE often recommended at Polimi/Polito',
    intakes: 'September / October (Autumn, single major intake)',
    visaUrl: 'https://www.universitaly.it/',
    visaCostNote: 'Mandatory Universitaly Pre-enrolment + Declaration of Value (DOV) or CIMEA Statement + VFS Italy Type-D Visa (~€50) + *Permesso di Soggiorno*',
    workNote: 'Up to 20 hrs/week (~1,040 hrs/yr); 1-year *Attesa Occupazione* / job-search residence permit after completing Italian Master’s/Bachelor’s',
    educationSystem: 'Italy houses the world’s oldest universities (University of Bologna, Sapienza Rome, Padua) alongside world top-25 design/engineering titans (Politecnico di Milano, Politecnico di Torino), offering hundreds of English-taught degrees across Architecture, Automotive, Fashion, AI & Management.',
    scholarshipsAndWork: 'Italy’s flagship **DSU Regional Need-Based Scholarships** (ERSU/EDISU/LazioDiSCo) assess family annual income (verified via translated Indian Income Certificate & ISEE Parificato), routinely granting Indian students near-zero public tuition + free dorms + annual €5,000–€7,000 stipends.',
    challenges: 'Complex multi-step bureaucracy: Apostilled transcripts, **CIMEA or DOV** verification, **Universitaly** pre-enrolment closure rules, slow *Permesso di Soggiorno* postal kit waits, and strict VFS financial provenance rules.',
    timeline12m: [
      '12–9 Months Before: Apply EARLY to Politecnico di Milano/Torino/Bologna (calls open Sep–Nov) alongside TOLC-I/SAT/IELTS.',
      '7–5 Months Before: Receive admit; submit mandatory pre-enrolment summary on `universitaly.it` AND request CIMEA / DOV apostilles.',
      '5–3 Months Before: Apply for regional DSU/EDISU need-based scholarship (May–Aug) with apostilled Family Income & Asset docs.',
      '3–1 Months Before: Submit Type-D Visa at VFS Italy India with Universitaly summary & bank balance; file *Permesso di Soggiorno* within 8 days of landing.'
    ],
    officialSources: [
      ['Universitaly Official International Portal', 'https://www.universitaly.it/'],
      ['Italian MFA Study-in-Italy Official Guide', 'https://studyinitaly.esteri.it/'],
      ['CIMEA Italian Credential Verification', 'https://www.cimea.it/EN/']
    ],
    peers: ['france', 'spain', 'germany', 'switzerland'],
    faqs: [
      { q: 'How does the DSU regional scholarship work for Indian students in Italy?', a: 'Regional bodies (e.g., EDISU Piedmont, LazioDiSCo, DSU Tuscany) award need-based tuition waivers, hostel seats/allowances, and cash stipends (~€5,000–€7,500) using authenticated Indian family income & property documents.' },
      { q: 'Is Universitaly mandatory before applying for an Italian Student Visa?', a: 'Yes — every non-EU degree applicant must complete online Pre-Enrolment on `universitaly.it` and receive university validation sent electronically to the Italian Embassy/Consulate in India.' },
      { q: 'Should I choose CIMEA or Embassy Declaration of Value (DOV)?', a: 'Check your target Italian university’s exact preference; many top universities (Polimi, Bologna, Sapienza) now accept digital CIMEA Statements of Comparability & Verification to skip Embassy DOV delays.' },
      { q: 'Can Indian graduates stay in Italy after a Master’s to find employment?', a: 'Yes — after graduating with an accredited Italian degree (Bachelor/Master/PhD), you can apply for a 12-month residence permit for job-seeking (*attesa occupazione*) before converting to work status.' }
    ]
  },
  lithuania: {
    title: 'Study in Lithuania from India: Costs & TRP Visa | Admission-360',
    description: 'Study in Lithuania from India — Vilnius University, KTU, SKVC recognition, affordable Baltic EU costs, and MIGRIS Temporary Residence Permit guide.',
    h1: 'Study in Lithuania from India: Baltic Tech Hubs & MIGRIS Guide',
    tuition: 'Approx. €2,500–€6,000 / yr for Engineering, Business & IT (€12k+ for Medicine/Dentistry)',
    living: 'Approx. €5,000–€7,200 / yr; MIGRIS minimum living proof ~0.5× statutory base monthly (~€520–€550+/mo)',
    tests: 'IELTS 5.5–6.5 / TOEFL / Institutional Skype interview + SKVC Academic Recognition',
    intakes: 'September (Autumn, main) · February (Spring)',
    visaUrl: 'https://www.migracija.lt/en/studies',
    visaCostNote: 'Direct online MIGRIS TRP application + VFS Global external provider biometrics in India + SKVC fee & apostilled PCC',
    workNote: 'Up to 40 hrs/week FULL-TIME work permission now allowed for full-time degree holders in Lithuania! + 12-month post-study TRP',
    educationSystem: 'Lithuania leads Baltic fintech, laser tech, and IT startups with major English-taught public universities including Vilnius University, Kaunas University of Technology (KTU), and Vilnius Tech.',
    scholarshipsAndWork: 'Lithuania upgraded non-EU student policy to allow full-time higher-education students on valid TRP permits to work up to **40 hours/week** AND access a **12-month post-graduation TRP** to search for jobs or start companies.',
    challenges: 'Mandatory SKVC academic credential validation, tight VFS MIGRIS external service center slot availability in India (often 8–12 weeks ahead), and strict original-document/PCC verification.',
    timeline12m: [
      '8–6 Months Before: Submit Indian transcripts via university/SKVC (`skvc.lt`) for academic recognition.',
      '5–3 Months Before: Clear university entrance interview/English test, accept offer & receive mediation letter code.',
      '3–2 Months Before: Submit Temporary Residence Permit (TRP) online via `migracija.lt` & book VFS India biometrics slot promptly.',
      'Arrival Month: Collect physical Lithuanian TRP Residence Card locally and register municipal/dormitory residence.'
    ],
    officialSources: [
      ['MIGRIS — Migration Department Lithuania (Study)', 'https://www.migracija.lt/en/studies'],
      ['Study in LT Official Portal', 'https://studyin.lt/'],
      ['SKVC Centre for Quality Assessment (Recognition)', 'https://www.skvc.lt/default/en']
    ],
    peers: ['latvia', 'finland', 'hungary', 'czech-republic'],
    faqs: [
      { q: 'Can full-time university students in Lithuania work more than 20 hrs/week?', a: 'Yes — under Lithuania’s updated Law on the Legal Status of Foreigners, international full-time higher-education students holding a valid TRP can generally work up to 40 hrs/week without an extra work permit (as long as academic duties are met).' },
      { q: 'How do Indian students submit a Lithuanian study residence permit now?', a: 'Applicants register online on the **MIGRIS** portal (`migracija.lt`), receive a mediation number from the university, and submit original docs & biometrics via Lithuania’s external service provider (VFS Global).' },
      { q: 'What is SKVC recognition in Lithuania?', a: 'All foreign Class 12 certificates & Bachelor degrees must pass SKVC (`skvc.lt`) or authorized university evaluation confirming equivalence before enrolment.' },
      { q: 'Can Indian graduates stay in Lithuania after graduation?', a: 'Yes — graduates of Lithuanian higher-education programmes can apply for a 12-month Temporary Residence Permit to seek employment or engage in self-employed work.' }
    ]
  },
  malaysia: {
    title: 'Study in Malaysia from India: Campuses & EMGS | Admission-360',
    description: 'Study in Malaysia from India — Universiti Malaya, Monash Malaysia, Nottingham/Heriot-Watt campuses, affordable living & EMGS eVAL Student Pass.',
    h1: 'Study in Malaysia from India: Branch Campuses, EMGS & Cost Guide',
    tuition: 'Public Univs (UM, UTM, UPM): ~$3,500–$6,500 / yr; International Branches (Monash/Nottingham): ~$9,000–$14,000 / yr',
    living: 'Approx. MYR 18,000–28,000 / yr (~$4,000–$6,200/yr — very budget-friendly KL/Penang student flats & Indian food)',
    tests: 'IELTS 5.5–6.5 / PTE / MUET (university-specific; Class 12 CBSE waivers vary)',
    intakes: 'February / March · July / August · September / October',
    visaUrl: 'https://educationmalaysia.gov.my/',
    visaCostNote: 'Mandatory EMGS (Education Malaysia Global Services) portal fee + medical screening + Single Entry Visa (eVISA/SEV) + post-arrival Student Pass',
    workNote: 'Restricted strictly up to 20 hrs/week ONLY during semester breaks/long holidays in limited hospitality/retail roles; **1-year Graduate Pass** available for eligible graduates',
    educationSystem: 'Malaysia acts as an exceptionally cost-effective Asian hub featuring top national universities (Universiti Malaya, UTM) alongside major full Australian/UK branch campuses (Monash University Malaysia, University of Nottingham Malaysia, Heriot-Watt, Swinburne) awarding identical parent parchments at ~40%–50% lower total cost.',
    scholarshipsAndWork: 'Monash Malaysia & Nottingham Malaysia regularly enable intra-campus exchange or transfer to Australia/UK, while **Graduate Pass** extensions allow eligible international graduates up to 12 months post-study stay in Malaysia (check current EMGS guidelines).',
    challenges: 'EMGS eVAL (Visa Approval Letter) clearance takes 4–8 weeks (must not book flights before eVAL + SEV), and strict restrictions banning part-time jobs during regular semester weeks.',
    timeline12m: [
      '7–5 Months Before: Apply to MQA-accredited Malaysian or foreign-branch campus; review credit transfer rules if planning to switch to UK/AU later.',
      '4–3 Months Before: Accept offer & university submits your EMGS Student Pass + medical form (`educationmalaysia.gov.my`).',
      '2–1 Months Before: Download approved **eVAL**, obtain Malaysian Single Entry Visa (SEV) from Indian portal/consulate, and book flight.',
      'Arrival Month: Clear airport university pickup, post-arrival EMGS medical check at registered clinic, and receive physical Student Pass sticker.'
    ],
    officialSources: [
      ['EMGS — Education Malaysia Global Services', 'https://educationmalaysia.gov.my/'],
      ['Malaysia Immigration — Student Pass Portal', 'https://www.imi.gov.my/index.php/en/main-services/pass/student-pass/'],
      ['MQA Malaysian Qualifications Register', 'https://www2.mqa.gov.my/mqr/']
    ],
    peers: ['singapore', 'asia', 'mauritius', 'new-zealand'],
    faqs: [
      { q: 'Are degrees from Monash Malaysia or Nottingham Malaysia identical to Australia/UK?', a: 'Yes — fully accredited branch campuses in Malaysia issue the same parent university degree certificate as Melbourne or Nottingham at substantially lower annual fees and living expenses.' },
      { q: 'How long does the EMGS Visa Approval Letter (eVAL) take?', a: 'Typically 4–8 weeks once full documents, photos, and health declaration are verified cleanly via EMGS — apply well before semester orientation.' },
      { q: 'Can Indian students work part-time during classes in Malaysia?', a: 'Generally no — Immigration Malaysia restricts student part-time work (up to 20 hrs/week in hotels, restaurants, petrol kiosks, mini-markets) strictly to semester holidays exceeding 7 days and requires Immigration approval.' },
      { q: 'What is Malaysia’s Graduate Pass?', a: 'Eligible graduates completing recognized degrees in Malaysia may apply via EMGS for a 1-year Graduate Pass to explore social travel, short-term opportunities, or employment transitions.' }
    ]
  },
  mauritius: {
    title: 'Study in Mauritius from India: HEC Univs & Visa | Admission-360',
    description: 'Study in Mauritius from India — English-medium degrees, Middlesex/Mauritius universities, affordable Indian Ocean living & Passport & Immigration Office visa.',
    h1: 'Study in Mauritius from India: Affordable Island Campus & Visa Guide',
    tuition: 'Approx. $2,500–$7,500 / yr across public Mauritian universities & licensed UK-partner campuses',
    living: 'Approx. $4,000–$6,000 / yr (budget island apartments, bus transit & close cultural familiarity)',
    tests: 'IELTS / CBSE Class 12 English grades + HEC (Higher Education Commission Mauritius) eligibility',
    intakes: 'February / March · August / September · October',
    visaUrl: 'https://passport.govmu.org/passport/?page_id=613',
    visaCostNote: 'University sponsors Provisional Student Permit (Mauritius Passport & Immigration Office) + refundable repatriation guarantee',
    workNote: 'Up to 20 hrs/week permitted for full-time recognized tertiary students; Young Professional Occupation Permit (YPOP) up to 3 yrs upon job offer in Mauritius',
    educationSystem: 'Mauritius offers English-medium British-structured higher education across University of Mauritius, University of Technology Mauritius, and licensed international campuses (e.g., Middlesex University Mauritius, Rushmore) registered with the Higher Education Commission (HEC).',
    scholarshipsAndWork: 'The Government of Mauritius Africa/Indian Ocean scholarship schemes plus low tuition make Mauritius an accessible choice for Business, IT, Accounting (ACCA-aligned), and Tourism — with graduates able to transition into a 3-year Young Professional Occupation Permit (YPOP) upon obtaining skilled employment.',
    challenges: 'Verify **HEC Mauritius** institution & programme accreditation upfront (avoid unaccredited diploma providers) and plan around small domestic industry scale compared to Europe or North America.',
    timeline12m: [
      '6–4 Months Before: Check HEC Mauritius official register (`hec.mu`) and confirm degree equivalence.',
      '4–3 Months Before: Apply with Class 12 / UG marksheets & passport; pay registration deposit.',
      '3–1 Months Before: University applies to Mauritius Passport & Immigration Office (PIO) for Student Provisional Entry Permit & medical/HIV clearance forms.',
      'Arrival Month: Land in Mauritius, complete local blood tests & biometrics at PIO Port Louis, and receive Student Residence Permit.'
    ],
    officialSources: [
      ['Mauritius Passport & Immigration Office (Student Permit)', 'https://passport.govmu.org/passport/?page_id=613'],
      ['Higher Education Commission (HEC) Mauritius', 'https://www.hec.mu/'],
      ['Economic Development Board (EDB YPOP Info)', 'https://www.edbmauritius.org/']
    ],
    peers: ['malaysia', 'uae', 'uk', 'cyprus'],
    faqs: [
      { q: 'What language are university classes taught in Mauritius?', a: 'English is the official academic language across Mauritian public universities and UK-branch campuses, though daily street conversation includes Creole and French.' },
      { q: 'Can Indian students work part-time in Mauritius?', a: 'Yes — full-time tertiary students holding valid Mauritian student residence permits are permitted to work up to 20 hours per week.' },
      { q: 'How can a graduate convert a student permit to work in Mauritius?', a: 'Graduates completing at least a recognized undergraduate degree in Mauritius who obtain a qualifying job offer can apply for a Young Professional Occupation Permit (YPOP) valid up to 3 years.' },
      { q: 'Is MBBS in Mauritius valid for NMC India?', a: 'Medical aspirants must independently check whether any specific medical college meets EVERY criterion of NMC’s FMGL regulations (54-month duration, 12-month internship, English medium, and local Mauritian Medical Council licensing to practice) on nmc.org.in.' }
    ]
  },
  europe: {
    title: 'Study in Europe from India: Public Tuition & Hubs | Admission-360',
    description: 'Compare studying across Europe from India — Germany (€0 public), France, Italy (DSU grants), Netherlands, Ireland & Nordic post-study work rules.',
    h1: 'Study in Europe from India: Country Comparison, Public Fees & Schengen Visas',
    tuition: '€0–€4,000 / yr at German/Italian/French public univs; €8,000–€22,000 / yr in Netherlands, Ireland & Nordics',
    living: '€6,000–€14,500 / yr depending strictly on country statutory visa rules (e.g., Germany €11,904 Blocked Account vs Italy/Spain €600+/mo)',
    tests: 'IELTS / TOEFL (English degrees widely available) · GMAT/GRE for elite business schools · APS required for Germany',
    intakes: 'September / October (Autumn, single biggest European cycle) · January / February (secondary)',
    visaUrl: 'https://education.ec.europa.eu/study-in-europe',
    visaCostNote: 'Country-specific National D-Visa / TRP + mandatory apostilles (Italy/Spain/Czechia) or APS/Campus France clearances',
    workNote: 'Most EU/Schengen nations allow ~20–30 hrs/week during term + 9–24 months (36 mo in Denmark!) post-study job-seeker permits',
    educationSystem: 'Under the European Higher Education Area (Bologna Process / ECTS credits), Bachelor degrees run 3–4 years and Master’s run 1–2 years across 20+ accessible destinations tailored to Engineering (Germany), Business/Luxury (France/Spain), Tech (Ireland/Netherlands/Sweden/Finland), and Cost-Efficient Degrees (Italy/Czechia/Hungary/Baltics).',
    scholarshipsAndWork: 'Beyond individual national scholarships (DAAD, Eiffel, Italian DSU, Stipendium Hungaricum, SI Sweden), high-achieving Master’s applicants across disciplines can win **Erasmus Mundus Joint Masters (EMJM)** awards covering full EU multi-country tuition, travel, and €1,400/month stipends.',
    challenges: 'Every European country runs its OWN visa embassy process, bank rule (Blocked Account vs 6-month history vs upfront transfer), and academic recognition (APS vs Campus France vs CIMEA/AIC) — never use generic multi-country rules.',
    timeline12m: [
      '12–9 Months Before: Pick 2–3 priority EU countries matching your budget & language comfort (e.g. Germany + Netherlands, or France + Italy); note Jan–Feb deadlines for Nordics & Erasmus Mundus.',
      '8–5 Months Before: Start mandatory national pre-checks early (APS India for Germany, Campus France EEF, or Universitaly/CIMEA for Italy).',
      '4–2 Months Before: Accept university offer, apply immediately for university student dorms (*Studierendenwerk* / *CROUS*), and finalize statutory funds.',
      '2–1 Months Before: Lodge National Type-D Visa / Residence application at respective Embassy/VFS; prepare post-arrival municipality & health setup.'
    ],
    officialSources: [
      ['European Commission — Study in Europe', 'https://education.ec.europa.eu/study-in-europe'],
      ['Erasmus+ Joint Masters Catalogue', 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en'],
      ['EU Immigration Portal (Students)', 'https://immigration-portal.ec.europa.eu/']
    ],
    peers: ['germany', 'france', 'netherlands', 'ireland'],
    faqs: [
      { q: 'Which European countries offer the lowest total cost for Indian students?', a: 'Germany (near-zero public tuition + €11,904/yr living), Italy (income-scaled tuition + DSU grants), France (public univs + CAF rent subsidies), and Central/Baltic hubs (Hungary, Czechia, Latvia, Lithuania) offer strong affordability.' },
      { q: 'Does one Schengen Student Visa let me study in any European country?', a: 'No — your National Type-D visa / residence permit is tied strictly to the country issuing admission; it grants short-term 90-day tourist travel within Schengen, NOT study/work rights in another state.' },
      { q: 'Where can I study in Europe purely in English?', a: 'Ireland & Malta are native English; the Netherlands, Germany (MSc), Sweden, Finland, Denmark, France (Grandes Écoles), and Italy offer thousands of 100% English-taught degrees.' },
      { q: 'What is Erasmus Mundus Joint Masters?', a: 'A flagship EU scholarship programme funding Master’s study across 2–4 European universities in different countries with full tuition coverage and ~€1,400/month living stipends.' }
    ]
  },
  asia: {
    title: 'Study in Asia from India: Japan, Korea & Singapore | Admission-360',
    description: 'Explore top Asian study hubs closer to India — Singapore (NUS/NTU), Japan (MEXT), South Korea (GKS/KAIST), UAE Dubai branches & Malaysia.',
    h1: 'Study in Asia from India: Tech Hubs, Proximity & Cost Guide',
    tuition: 'Public Hubs (Japan/Korea/Malaysia): ~$2,500–$8,500 / yr; Singapore/UAE Branches: ~$10,000–$35,000 / yr',
    living: 'Approx. $4,500–$14,000 / yr depending heavily on Tokyo/Singapore/Dubai vs Kuala Lumpur/Daejeon',
    tests: 'IELTS / TOEFL · SAT/JEE/Class 12 CBSE 90%+ for selective UG · MEXT/GKS government scholarship essays',
    intakes: 'February / March · April (Japan) · August / September',
    visaUrl: 'https://www.studyinjapan.go.jp/en/',
    visaCostNote: 'Country-led pre-entry clearance (Japan COE, Malaysia EMGS eVAL, Singapore ICA SOLAR, UAE university permit, Korea KVAC D-2)',
    workNote: 'Strong legal term work in Japan (28 hrs/wk) & Korea (20–30 hrs/wk); restricted term work at Singapore private schools & Malaysia; smooth post-study tech visas in Japan/Korea/UAE',
    educationSystem: 'Asia combines globally top-10/30 research universities (NUS, NTU Singapore; University of Tokyo, Kyoto, KAIST, Seoul National) with English-taught UK/Australian branch campuses (UAE Dubai & Malaysia), all within short 4–7 hour flights from Indian cities.',
    scholarshipsAndWork: 'Government scholarships in Asia rank among the world’s most generous: **MEXT** (Japan), **GKS** (South Korea), **Singapore MOE Tuition Grant**, and **MIS** (Malaysia), delivering substantial fee waivers alongside rising regional R&D, semiconductor, fintech & hospitality demand.',
    challenges: 'Strict language transition (JLPT N2 in Japan, TOPIK in Korea) for full-time local jobs outside pure English engineering labs, strict upfront regulatory verification (KHDA/CAA in UAE, EduTrust/MQA), and fiercely competitive merit cutoffs for NUS/NTU.',
    timeline12m: [
      '12–9 Months Before: Check exact regional calendar — Japan (April/Oct), Korea (Mar/Sep), Singapore (Aug) & MEXT/GKS embassy deadlines.',
      '8–5 Months Before: Apply to top national/branch universities; prepare faculty outreach (for Japan/Korea research) or CBSE/SAT benchmarks (for Singapore).',
      '4–2 Months Before: Follow country-specific sponsorship workflow (COE, eVAL, IPA, university UAE permit) before buying non-refundable flights.',
      'Arrival Month: Complete local immigration medical/biometrics & open student transit/bank cards.'
    ],
    officialSources: [
      ['Study in Japan Official Portal', 'https://www.studyinjapan.go.jp/en/'],
      ['Study in Korea Official Portal', 'https://www.studyinkorea.go.kr/'],
      ['EMGS Malaysia Official Hub', 'https://educationmalaysia.gov.my/']
    ],
    peers: ['singapore', 'japan', 'south-korea', 'uae'],
    faqs: [
      { q: 'Which Asian destinations are most affordable for Indian students?', a: 'Japanese National Universities (~JPY 535,800/yr), South Korean public universities (or full KAIST waivers), and Malaysian public/branch campuses deliver substantial savings vs US/UK/Australia.' },
      { q: 'Are UK and Australian degrees available close to India in Asia?', a: 'Yes — Dubai (UAE) and Kuala Lumpur/Johor (Malaysia) host official branch campuses (Heriot-Watt, Birmingham, Monash, Nottingham, Wollongong) granting authentic UK/Australian degrees.' },
      { q: 'Do Japan and South Korea really fund Indian students via government scholarships?', a: 'Yes — Japan’s MEXT and South Korea’s GKS scholarships cover full tuition, airfare, language training, and monthly stipends through annual Embassy and University selection cycles.' },
      { q: 'Which Asian hub is easiest for 100% English post-study careers?', a: 'Singapore and the UAE (Dubai/Abu Dhabi) operate primarily in English across corporate, tech, and finance sectors, whereas Japan & Korea reward bilingual graduates.' }
    ]
  }
};

function fallbackTagline(c) {
  return c.tagline || c.description;
}

function buildUnifiedCountry(raw) {
  const geoRegion = REGION_NORMALIZE[raw.region] || 'Europe';
  const core = CORE_FIVE.find(x => x.slug === raw.slug);
  const enrich = ENRICHMENTS[raw.slug] || {};

  const defaultDirectAnswer = `${raw.name} (${geoRegion}) attracts international students seeking ${raw.stats?.universities || 'accredited'} university choices and post-study stay guidance (${raw.stats?.permit || 'check immigration portal'}). ${raw.description}`;

  const merged = {
    slug: raw.slug,
    name: raw.name,
    region: geoRegion,
    flagCode: raw.flagCode || '',
    image: raw.image,
    imageAlt: raw.imageAlt || `Study in ${raw.name} university campus`,
    featured: Boolean(raw.featured || raw.tag || core),
    tag: raw.tag || (core ? 'Top Guide' : ''),
    stats: {
      universities: raw.stats?.universities || 'Accredited',
      permit: raw.slug === 'uk' ? '18 Mo (2027+) / 2 Yrs' : (raw.stats?.permit || 'Post-Study')
    },
    tagline: fallbackTagline(raw),
    description: raw.description,
    reasons: raw.reasons || [],
    requirements: raw.requirements || [],
    topUniversities: raw.slug === 'europe'
      ? ['ETH Zurich (Switzerland)', 'Technical University of Munich (Germany)', 'University of Oxford (United Kingdom)', 'Politecnico di Milano (Italy)']
      : raw.slug === 'asia'
        ? ['National University of Singapore (NUS)', 'University of Tokyo (Japan)', 'KAIST (South Korea)', 'Universiti Malaya (Malaysia)']
        : (raw.topUniversities || []),
    livingInfo: raw.livingInfo || [],
    studentLife: raw.studentLife || [],
    title: (core?.title || enrich.title || `Study in ${raw.name} from India: Costs & Visa | Admission-360`),
    metaDescription: (core?.description || enrich.description || raw.description),
    h1: (core?.h1 || enrich.h1 || `Study in ${raw.name} from India: Universities, Costs & Visa`),
    heroLead: (core?.heroLead || enrich.heroLead || fallbackTagline(raw)),
    directAnswer: (core?.directAnswer || defaultDirectAnswer),
    tuition: (core?.tuition || enrich.tuition || 'Verify university programme tuition directly'),
    living: (core?.living || enrich.living || 'Check official immigration living proof requirement'),
    tests: (core?.tests || enrich.tests || 'IELTS / TOEFL / Academic Transcripts'),
    intakes: (core?.intakes || enrich.intakes || 'September / February'),
    visaUrl: (core?.visaUrl || enrich.visaUrl || 'https://www.admission-360.com/study-abroad'),
    visaCostNote: (core?.visaCostNote || enrich.visaCostNote || 'Verify consular visa fees & health cover directly'),
    workNote: (core?.workNote || enrich.workNote || `${raw.stats?.permit || '1–2 Years'} post-study work rules (verify immigration portal)`),
    educationSystem: (core?.educationSystem || enrich.educationSystem || raw.description),
    scholarshipsAndWork: (core?.scholarshipsAndWork || enrich.scholarshipsAndWork || 'Check university merit waivers & national scholarship calls early.'),
    challenges: (core?.challenges || enrich.challenges || 'Verify accreditation, apostilles, and liquid bank seasoning ahead of intake.'),
    timeline12m: (core?.timeline12m || enrich.timeline12m || []),
    officialSources: (core?.officialSources || enrich.officialSources || []),
    peers: (core?.peers || enrich.peers || ['usa', 'uk', 'canada', 'germany']).filter(p => p !== raw.slug).slice(0, 4),
    faqs: (core?.faqs || enrich.faqs || [])
  };

  return merged;
}

export const ALL_COUNTRIES_30 = RAW_LIVE_COUNTRIES.map(buildUnifiedCountry);
