import { DATA } from './data-extract.mjs';
import { renderFaqsHtml } from './templates.mjs';

export const COLLEGE_DETAIL_SLUGS = [
  'abes-engineering-college',
  'bennett-university',
  'graphic-era-university',
  'woxsen-university',
  'srm-ist-chennai',
  'alliance-university'
];

export function getCollegeDetailMeta(slug) {
  const c = DATA.colleges.find(x => x.slug === slug);
  if (!c) throw new Error(`Missing college for slug: ${slug}`);
  const titleMap = {
    'abes-engineering-college': 'ABES Engineering College: Fees, Exams & Admission | Admission-360',
    'bennett-university': 'Bennett University: Fees, Courses & Admissions | Admission-360',
    'graphic-era-university': 'Graphic Era University: Fees & Admission Guide | Admission-360',
    'woxsen-university': 'Woxsen University: Courses, Fees & Exams | Admission-360',
    'srm-ist-chennai': 'SRM IST Chennai: B.Tech Fees, SRMJEEE & Exams | Admission-360',
    'alliance-university': 'Alliance University Bangalore: Law, MBA & Fees | Admission-360'
  };
  return {
    college: c,
    title: titleMap[slug],
    description: `${c.name} (${c.city}): annual tuition ${c.fees}, accepted exams, total fee notes & official admission links.`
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
    relatedGuide: '../engineering-counselling/'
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
    relatedGuide: '../mba-admission-guidance/'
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
    relatedGuide: '../neet-guidance.html'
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
    relatedGuide: '../blog/college-admission-after-12th-guide/'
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
    living: 'Approx. $12,000–$22,000 / yr depending on city',
    tests: 'IELTS / TOEFL / Duolingo · SAT / GRE / GMAT (many test-optional programmes)',
    intakes: 'Fall (Aug–Sep, main intake) · Spring (Jan)',
    visaUrl: 'https://travel.state.gov/',
    workNote: '12-month Standard OPT + 24-month STEM OPT extension (verify current USCIS rules)'
  },
  {
    slug: 'uk',
    name: 'United Kingdom',
    title: 'Study in UK from India: 1-Yr Masters & Visa | Admission-360',
    description: 'Guide for Indian students targeting UK universities — 1-year Master degrees, UCAS deadlines, IELTS waivers/rules & Student Route / Graduate Route visas.',
    h1: 'Study in the UK from India: 1-Year Masters, Costs & Visa Guide',
    heroLead: 'Explore 3-year Bachelor and 1-year taught Master degrees, UCAS timelines, and official UKVI financial documentation.',
    directAnswer: 'UK universities offer 1-year full-time taught Master’s degrees and 3-year undergraduate honours degrees, reducing total tuition and living years compared to 2-year Masters hubs. Check current UKVI Graduate Route rules and Maintenance funds directly on gov.uk before budgeting.',
    tuition: 'Approx. £14,000–£35,000+ / yr depending on Russell Group vs. modern universities',
    living: 'UKVI statutory London vs. outside-London living proof required (check gov.uk)',
    tests: 'IELTS / PTE Academic (Class 12 English waivers depend on board/university)',
    intakes: 'September (main) · January (select programmes)',
    visaUrl: 'https://www.gov.uk/student-visa',
    workNote: 'Graduate Route post-study permission (verify current UKVI eligibility & length at gov.uk)'
  },
  {
    slug: 'canada',
    name: 'Canada',
    title: 'Study in Canada from India: Costs & PGWP | Admission-360',
    description: 'Essential guide for Indian applicants to Canada — DLI verification, GIC & living proof, IRCC permit caps, co-op degrees & PGWP rules.',
    h1: 'Study in Canada from India: DLI Selection, Costs & Permit Rules',
    heroLead: 'Verify Designated Learning Institution (DLI) status and up-to-date IRCC study permit & PGWP eligibility before applying.',
    directAnswer: 'Indian applicants must choose a Designated Learning Institution (DLI) whose specific programme qualifies for the Post-Graduation Work Permit (PGWP), as IRCC has tightened PGWP and study-permit rules. Confirm current Provincial Attestation Letter (PAL) and GIC requirements directly on canada.ca.',
    tuition: 'Approx. CAD 18,000–45,000 / yr depending on college vs. university',
    living: 'Current IRCC financial proof / GIC minimum (verify exact CAD amount on canada.ca)',
    tests: 'IELTS / PTE / TOEFL',
    intakes: 'September (Fall) · January (Winter) · May (Summer)',
    visaUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada.html',
    workNote: 'PGWP eligibility depends strictly on current IRCC institution & field-of-study rules'
  },
  {
    slug: 'germany',
    name: 'Germany',
    title: 'Study in Germany from India: Public Univs & APS | Admission-360',
    description: 'Guide for Indian students applying to German public universities — tuition structure, mandatory APS India certificate, Blocked Account & TestAS/IELTS.',
    h1: 'Study in Germany from India: Public Universities, APS & Blocked Account',
    heroLead: 'Understand low/zero tuition at most German public universities, APS verification timelines, and Sperrkonto living proof.',
    directAnswer: 'Most public universities in Germany charge little to zero tuition for eligible degree programmes (apart from semester contributions, with state exceptions like Baden-Württemberg). Indian applicants must obtain an APS Certificate early and fund a German Blocked Account (Sperrkonto) for annual living expenses.',
    tuition: '€0–€1,500/semester at most public universities (private business schools charge higher)',
    living: 'Blocked Account (Sperrkonto) annual statutory sum — verify current EUR amount via German Missions India',
    tests: 'IELTS / TOEFL (English tracks) or TestDaF/Goethe B2–C1 (German tracks) · APS Certificate mandatory',
    intakes: 'Winter Semester (Oct, major) · Summer Semester (Apr)',
    visaUrl: 'https://india.diplo.de/',
    workNote: '18-month job-seeker residence permit option after graduating from a recognized German university'
  },
  {
    slug: 'australia',
    name: 'Australia',
    title: 'Study in Australia from India: Fees & Subclass 500 | Admission-360',
    description: 'Plan Australian university admissions from India — Genuine Student (GS) requirement, tuition ranges, OSHC health cover & Subclass 485 rules.',
    h1: 'Study in Australia from India: Genuine Student Rules, Costs & Visa',
    heroLead: 'Check Group of 8 & public university intakes (Feb/July), OSHC insurance, and official Department of Home Affairs visa criteria.',
    directAnswer: 'Australian student visa applications (Subclass 500) enforce the Genuine Student (GS) requirement, higher financial capacity thresholds, and mandatory Overseas Student Health Cover (OSHC). Verify current Subclass 485 post-study work lengths and city categories on immi.homeaffairs.gov.au.',
    tuition: 'Approx. AUD 28,000–52,000 / yr',
    living: 'Verify current Department of Home Affairs living-cost requirement at immi.homeaffairs.gov.au',
    tests: 'IELTS / PTE Academic / TOEFL',
    intakes: 'February (Semester 1, main) · July (Semester 2)',
    visaUrl: 'https://immi.homeaffairs.gov.au/',
    workNote: 'Temporary Graduate Visa (Subclass 485) regional & degree tier durations apply'
  }
];
