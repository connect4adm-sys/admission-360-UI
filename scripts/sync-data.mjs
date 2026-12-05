import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { ROOT } from './data-extract.mjs';
import {
  VERIFIED_COLLEGES,
  VERIFIED_COURSES,
  VERIFIED_EXAMS,
  VERIFIED_NIRF_2025,
  RESEARCH_SOURCES
} from './verified-india-db.mjs';
import { ALL_COUNTRIES_30 } from './study-abroad-30.mjs';

const dataPath = path.join(ROOT, 'assets/js/data.js');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(dataPath, 'utf8'), ctx);
const D = ctx.window.A360_DATA;

const CLEAN_TEAM = [
  { name: 'Vishal Bhalla', role: 'Senior Admission Counselor', bio: 'Strategic counselling oversight, institutional coordination, and higher-education guidance.' },
  { name: 'Manish', role: 'Academic & Career Counselor', bio: 'UG/PG engineering, technical, and management programme shortlisting across Indian hubs.' },
  { name: 'Ravi Kumar Singh', role: 'Counselling Operations Lead', bio: 'Counselling workflow tracking and document verification readiness across central/state rounds.' },
  { name: 'Shishir Chakravarti', role: 'Institutional Liaison Advisor', bio: 'North India university coordination and academic-session fee circular monitoring.' },
  { name: 'Pulkit Oberoi', role: 'Senior Admission Advisor', bio: 'Academic profile mapping, fee comparisons, and transparent shortlist planning.' },
  { name: 'Priyanka Bhandari', role: 'Study Abroad Counselor', bio: 'International university shortlisting, SOP structure, and country visa documentation checklists.' },
  { name: 'Sonal', role: 'UG Admissions Counselor', bio: 'CUET UG preference mapping and undergraduate college application support.' },
  { name: 'Dev Chitransh', role: 'Head of Content & Editorial Research', bio: 'Exam cutoff analysis, counselling rule explainers, and official regulatory portal verification.' },
  { name: 'Manjeet Singh Sodhi', role: 'Head of Platform Development', bio: 'College comparison utilities, cost calculators, and accessible frontend architecture.' },
  { name: 'Niharika', role: 'HR & Quality Lead', bio: 'Counsellor training standards, ethical zero-guarantee compliance, and student support audits.' },
  { name: 'Mansi', role: 'Finance & Transparency Lead', bio: 'Billing clarity, written scope invoices, and transparent refund-desk coordination.' }
];

const EXTRA_BLOGS = [
  {
    slug: 'government-vs-private-college-total-cost-india',
    cat: 'Cost & Comparison',
    title: 'Government vs. Private Engineering & Medical Colleges: Real Multi-Year Cost Comparison',
    date: 'December 5, 2026',
    updated: 'December 2026',
    read: '6 min read',
    author: 'Dev Chitransh',
    img: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=700&q=75&auto=format&fit=crop',
    summary: 'How Indian families should compare 4-year B.Tech and 5.5-year MBBS outlays across IITs/NITs, AIIMS/State Govt colleges, and private universities.'
  },
  {
    slug: 'after-10th-stream-selection-polytechnic-guide',
    cat: 'After 10th Guide',
    title: 'After Class 10 in India: Science, Commerce, Arts or Polytechnic Diploma?',
    date: 'December 5, 2026',
    updated: 'December 2026',
    read: '6 min read',
    author: 'Dev Chitransh',
    img: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=700&q=75&auto=format&fit=crop',
    summary: 'Subject eligibility rules across Class 11–12 streams vs 3-year AICTE Polytechnic Diplomas and 2nd-year B.Tech Lateral Entry constraints.'
  }
];

const existingBlogs = D.blogs.filter(b => !EXTRA_BLOGS.some(x => x.slug === b.slug));
const mergedBlogs = [...existingBlogs, ...EXTRA_BLOGS];

const featuredAbroad = ALL_COUNTRIES_30
  .filter(c => ['canada', 'usa', 'uk', 'australia', 'germany', 'new-zealand', 'singapore', 'france'].includes(c.slug))
  .map(c => ({
    slug: c.slug,
    name: c.name,
    region: c.region,
    badge: c.tag || c.region.toUpperCase(),
    highlight: c.tagline,
    img: `assets/img/countries/${c.image}`
  }));

const allAbroadRegions = ALL_COUNTRIES_30.map(c => ({
  slug: c.slug,
  name: c.name,
  region: c.region,
  img: `assets/img/countries/${c.image}`,
  featured: c.featured,
  badge: c.tag || c.region.toUpperCase(),
  highlight: c.tagline,
  tagline: c.tagline,
  universities: c.stats.universities,
  permit: c.stats.permit
}));

const unifiedData = {
  brand: D.brand,
  goals: D.goals,
  colleges: VERIFIED_COLLEGES,
  programmes: VERIFIED_COURSES,
  rankingsByStream: VERIFIED_NIRF_2025,
  exams: VERIFIED_EXAMS,
  liveForms: D.liveForms,
  onlineUniversities: D.onlineUniversities,
  neetCutoffs: D.neetCutoffs,
  studyAbroad: {
    featured: featuredAbroad,
    allRegions: allAbroadRegions
  },
  services: D.services,
  team: CLEAN_TEAM,
  testimonials: D.testimonials,
  blogs: mergedBlogs,
  officialPortals: D.officialPortals,
  researchSources: RESEARCH_SOURCES,
  faqs: D.faqs
};

const jsOutput = `/* ============================================================
   ADMISSION-360 — VERIFIED & QUALIFIED CONTENT DATA STORE
   Auto-synced from scripts/verified-india-db.mjs & study-abroad-30.mjs
   Last verified: December 5, 2026
   ============================================================ */
window.A360_DATA = ${JSON.stringify(unifiedData, null, 2)};
`;

fs.writeFileSync(dataPath, jsOutput, 'utf8');

// Emit compact Grounded Companion Knowledge Base (assets/data/companion-kb.json)
const kbDir = path.join(ROOT, 'assets/data');
fs.mkdirSync(kbDir, { recursive: true });
const companionKb = {
  generatedAt: '2026-12-05',
  brand: {
    name: D.brand.displayName,
    phone: D.brand.phone,
    email: D.brand.email,
    hq: D.brand.hq,
    ethics: 'Independent admission guidance platform. Zero seat guarantees, zero fake placement claims.'
  },
  colleges: VERIFIED_COLLEGES.map(c => ({
    id: c.id,
    slug: c.slug,
    short: c.short,
    name: c.name,
    city: c.city,
    state: c.state,
    type: c.type,
    stream: c.stream,
    courses: c.courses,
    fees: c.fees,
    exams: c.exams,
    accreditation: c.accreditation,
    nirf2025: c.nirf2025,
    officialUrl: c.officialUrl,
    status: c.verificationStatus
  })),
  courses: VERIFIED_COURSES.map(p => ({
    slug: p.slug,
    title: p.title,
    level: p.level,
    stream: p.stream,
    duration: p.duration,
    eligibility: p.eligibility,
    exams: p.exams,
    feeRange: p.feeRange
  })),
  exams: VERIFIED_EXAMS.map(e => ({
    id: e.id,
    name: e.name,
    full: e.full,
    stream: e.stream,
    date: e.date,
    eligibility: e.eligibility,
    officialUrl: e.officialUrl,
    counsellingPath: e.counsellingPath,
    path: e.counsellingPath
  })),
  nirf2025Top5: Object.fromEntries(
    Object.entries(VERIFIED_NIRF_2025).map(([cat, list]) => [cat, list.slice(0, 5).map(r => `#${r.rank} ${r.name} (${r.loc})`)])
  ),
  studyAbroad: ALL_COUNTRIES_30.map(c => ({
    slug: c.slug,
    name: c.name,
    region: c.region,
    tagline: c.tagline,
    intakes: c.intakes,
    tuition: c.tuition,
    living: c.living,
    workNote: c.workNote,
    visaUrl: c.visaUrl
  })),
  services: D.services.govPricing.map(s => `${s.group}: ${s.title} (${s.price})`),
  officialPortals: RESEARCH_SOURCES.map(r => ({ name: r.name, url: r.url, scope: r.scope }))
};

fs.writeFileSync(path.join(kbDir, 'companion-kb.json'), JSON.stringify(companionKb, null, 2), 'utf8');
console.log(
  `✓ Synced assets/js/data.js (${VERIFIED_COLLEGES.length} colleges, ${VERIFIED_COURSES.length} courses, ${VERIFIED_EXAMS.length} exams, ${Object.keys(VERIFIED_NIRF_2025).length} NIRF categories, ${ALL_COUNTRIES_30.length} countries, ${mergedBlogs.length} blogs) & assets/data/companion-kb.json`
);
