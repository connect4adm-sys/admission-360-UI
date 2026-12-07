import fs from 'fs';
import path from 'path';
import { DATA, ROOT, SITE_URL } from './data-extract.mjs';
import {
  ICONS,
  esc,
  renderHeader,
  renderFooter,
  faqJsonLd,
  renderFaqsHtml,
  renderPage
} from './templates.mjs';
import { BLOG_PAGES, VERTICAL_HUBS } from './content-articles.mjs';
import {
  COLLEGE_DETAIL_SLUGS,
  COLLEGE_PROFILES,
  getCollegeDetailMeta,
  COURSE_HUBS
} from './content-entities.mjs';
import { ALL_COUNTRIES_30 } from './study-abroad-30.mjs';

const TODAY = '2026-12-05';
const canonicalUrls = [];

function writeOut(relPath, html, { indexable = true, slugPath = null } = {}) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
  if (indexable && slugPath) {
    canonicalUrls.push(`${SITE_URL}${slugPath}`);
  }
}

function getIcon(name) {
  return ICONS[name] || ICONS.book;
}

function pickVariant(key, arr) {
  let h = 0;
  const s = String(key || '');
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return arr[h % arr.length];
}

function renderProgrammeCardHtml(p, base = '') {
  const detailMap = {
    btech: 'courses/btech/',
    mba: 'courses/mba/',
    mbbs: 'courses/mbbs/',
    bba: 'courses/bba-bca/',
    bca: 'courses/bba-bca/',
    law: 'courses/law-clat/',
    bcom: 'courses/bcom-commerce/',
    polytechnic: 'courses/polytechnic-after-10th/'
  };
  const colStreamMap = {
    Engineering: 'Engineering',
    Medical: 'Medical',
    Management: 'Management & MBA',
    IT: 'Computer Applications',
    Law: 'Law',
    Pharmacy: 'Pharmacy',
    Design: 'Design & Arts'
  };
  const href = detailMap[p.slug]
    ? `${base}${detailMap[p.slug]}`
    : (colStreamMap[p.stream]
      ? `${base}colleges.html?stream=${encodeURIComponent(colStreamMap[p.stream])}`
      : `${base}colleges.html?search=${encodeURIComponent(p.title.split(' ')[0])}`);
  return `<article class="programme-card">
  <div class="pc-head"><div class="icon-box ${esc(p.colorClass)}">${getIcon(p.icon)}</div><h3>${esc(p.title)}</h3></div>
  <div class="duration">${ICONS.calendar} ${esc(p.duration)} · ${esc(p.level)}</div>
  <div class="meta">${(p.tags || []).slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
  <a href="${href}" class="link">${esc(p.title)} details ${ICONS.arrow}</a>
</article>`;
}

function relImg(p, base = '') {
  if (!p) return '';
  return /^https?:\/\//i.test(p) ? p : `${base}${p.replace(/^\/+/, '')}`;
}

function absImg(p) {
  if (!p) return `${SITE_URL}/assets/img/og-admission-360.jpg`;
  return /^https?:\/\//i.test(p) ? p : `${SITE_URL}/${p.replace(/^\/+/, '')}`;
}

function renderCollegeCardHtml(c, base = '') {
  const detailHref = c.slug ? `${base}colleges/${c.slug}/` : `${base}compare-colleges/?ids=${c.id}`;
  return `<article class="college-card">
  <div class="college-img">
    <img src="${esc(relImg(c.img, base))}" alt="${esc(c.name)} campus in ${esc(c.city)}" loading="lazy" decoding="async">
    <span class="badge badge-primary">${esc(c.type)}</span>
  </div>
  <div class="college-body">
    <div class="college-title-row">
      <div class="college-logo">${esc(c.short)}</div>
      <div>
        <h3 class="college-name">${esc(c.name)}</h3>
        <div class="college-loc">${ICONS.pin} ${esc(c.city)}, ${esc(c.state)}</div>
      </div>
    </div>
    <div class="college-tags">
      <span class="tag">${esc(c.stream)}</span>
      <span class="tag">${esc(c.degree)}</span>
    </div>
    <div class="college-facts">
      <div class="fact"><label>Annual Tuition</label><span>${esc(c.fees)}</span></div>
      <div class="fact"><label>Exams Accepted</label><span>${esc(c.exams)}</span></div>
    </div>
    <div class="college-actions">
      <a href="${detailHref}" class="btn btn-primary btn-sm">View Details</a>
      <label class="compare-check"><input type="checkbox" data-compare-id="${esc(c.id)}"> Compare</label>
    </div>
  </div>
</article>`;
}

function renderRankingRowHtml(r, base = '') {
  const colMatch = r.id ? DATA.colleges.find(c => c.id === r.id && c.slug) : null;
  const act = colMatch
    ? `<a href="${base}colleges/${colMatch.slug}/" class="badge badge-sage">Profile →</a>`
    : (r.id ? `<a href="${base}compare-colleges/?ids=${esc(r.id)}" class="badge badge-sage">Compare →</a>` : `<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer" class="badge badge-sage">Official NIRF ↗</a>`);
  const scoreDisplay = typeof r.score === 'number' ? r.score.toFixed(2) : esc(r.scoreText || 'See NIRF 2025 PDF');
  return `<tr><td class="rank-num">#${r.rank}</td><td><strong>${esc(r.name)}</strong></td><td>${scoreDisplay}</td><td>${esc(r.loc)}</td><td>${act}</td></tr>`;
}

function renderExamCardHtml(e, base = '', includeId = false) {
  return `<article class="exam-card"${includeId ? ` id="${esc(e.id)}"` : ''}>
  <div class="exam-head">
    <h3>${getIcon(e.icon)} ${esc(e.name)}</h3>
    <span class="badge badge-sage">${esc(e.stream)}</span>
  </div>
  <div class="exam-detail"><strong>Full Name:</strong> <span>${esc(e.full)}</span></div>
  <div class="exam-detail"><strong>Timeline:</strong> <span>${esc(e.date)}</span></div>
  <div class="exam-detail"><strong>Eligibility:</strong> <span>${esc(e.eligibility)}</span></div>
  <div class="exam-detail"><strong>Pattern:</strong> <span>${esc(e.pattern)}</span></div>
  <div class="exam-footer">
    <a href="${base}${esc(e.counsellingPath)}">Counselling Guide ${ICONS.arrow}</a>
    <a href="${esc(e.officialUrl)}" target="_blank" rel="noopener noreferrer">Official Portal ↗</a>${includeId ? `<button type="button" class="btn btn-primary btn-sm" data-open-consult data-consult-topic="${esc(e.stream)}" data-consult-note="Exam: ${esc(e.name)}">Enquire</button>` : ''}
  </div>
</article>`;
}

function replaceSsrRegion(html, openTag, closeTag, startMarker, endMarker, content) {
  const s = html.indexOf(startMarker);
  const e = html.lastIndexOf(endMarker);
  if (s !== -1 && e !== -1 && e >= s) {
    return html.slice(0, s) + `${startMarker}${content}${endMarker}` + html.slice(e + endMarker.length);
  }
  const emptyTarget = `${openTag}${closeTag}`;
  if (html.includes(emptyTarget)) {
    return html.replace(emptyTarget, `${openTag}${startMarker}${content}${endMarker}${closeTag}`);
  }
  throw new Error(`Missing SSR mount region ${openTag}...${closeTag}`);
}

/* ============================================================
   1. STATIC SSR HYDRATION OF index.html (16 SECTIONS UNCHANGED)
   ============================================================ */
function buildHomePage() {
  const indexPath = path.join(ROOT, 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');

  if (html.includes('<div id="siteHeader"></div>')) {
    html = html.replace('<div id="siteHeader"></div>', renderHeader('', 'home'));
  } else {
    html = html.replace(/<header class="site-header" id="header">[\s\S]*?<\/header>(?:\s*<nav class="mobile-nav" id="mobileNav"[\s\S]*?<\/nav>)?/, renderHeader('', 'home'));
  }

  if (html.includes('<div id="siteFooter"></div>')) {
    html = html.replace('<div id="siteFooter"></div>', renderFooter(''));
  } else {
    html = html.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, renderFooter(''));
  }

  const progInner = DATA.programmes.filter(p => p.level === 'UG').slice(0, 8).map(p => renderProgrammeCardHtml(p, '')).join('');
  html = replaceSsrRegion(html, '<div class="programme-grid" id="programmeGrid">', '</div>', '<!--SSR_PROGS_START-->', '<!--SSR_PROGS_END-->', progInner);

  const colInner = DATA.colleges.filter(c => c.featured).slice(0, 6).map(c => renderCollegeCardHtml(c, '')).join('');
  html = replaceSsrRegion(html, '<div class="college-grid" id="collegeGrid">', '</div>', '<!--SSR_COLS_START-->', '<!--SSR_COLS_END-->', colInner);

  const rkInner = DATA.rankingsByStream.Engineering.map(r => renderRankingRowHtml(r, '')).join('');
  html = replaceSsrRegion(html, '<tbody id="rankingBody">', '</tbody>', '<!--SSR_RK_START-->', '<!--SSR_RK_END-->', rkInner);

  const exInner = DATA.exams.slice(0, 6).map(e => renderExamCardHtml(e, '', false)).join('');
  html = replaceSsrRegion(html, '<div class="exam-grid" id="examGrid">', '</div>', '<!--SSR_EX_START-->', '<!--SSR_EX_END-->', exInner);

  const sectionCount = (html.match(/<section\b/g) || []).length;
  if (sectionCount !== 16) {
    throw new Error(`Homepage protection violation: expected 16 <section> blocks, found ${sectionCount}`);
  }

  writeOut('index.html', html, { indexable: true, slugPath: '/' });
  console.log('✓ index.html hydrated (16 sections preserved)');
}

/* ============================================================
   2. ALL 15 CANONICAL ROOT PAGES (DEEPENED AEO/GEO CONTENT)
   ============================================================ */
function buildRootPages() {
  // 2.1 colleges.html
  const colFaqs = [
    { q: 'Why does Admission-360 separate annual tuition from multi-year total fees?', a: 'Colleges frequently advertise Year-1 tuition excluding hostel charges, refundable caution money, exam fees, and 5–10% annual fee escalation. Separating annual base fee from total cost notes helps families budget honestly.' },
    { q: 'How do students verify whether a private college or university is officially approved?', a: 'Verify university recognition under Sections 2(f)/3 on ugc.gov.in, technical/management approvals on aicte-india.org, medical recognition on nmc.org.in, and institutional median placement PDFs on nirfindia.org.' },
    { q: 'Does this directory list every college in India?', a: 'No — we focus on a curated, regularly reviewed set of 18 featured colleges and detailed institutional profiles so fee and exam figures stay clear and verifiable rather than auto-scraping thousands of empty placeholders.' },
    { q: 'Can I compare up to 3 colleges side by side from here?', a: 'Yes — tick Compare on up to 3 cards below or open Compare Colleges to test preset comparisons and run our 4-Year Total Cost Calculator.' }
  ];
  writeOut('colleges.html', renderPage({
    pageKey: 'colleges',
    slugPath: '/colleges.html',
    entityType: 'Colleges',
    entityLabel: 'Colleges in India Directory',
    title: 'Colleges in India: Annual Fees, Exams & Compare | Admission-360',
    description: 'Browse curated Indian colleges with indicative annual tuition, accepted exams, UGC/AICTE verification links & 3-college comparison.',
    schemas: [faqJsonLd(colFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Colleges in India', href: 'colleges.html', url: '/colleges.html' }
    ],
    h1: 'Colleges & Universities in India: Fees, Exams & Approvals',
    heroLead: 'Filter colleges by city, stream, degree level, ownership, and annual tuition, then stack up to 3 options side by side.',
    heroPills: `<span class="ph-pill"><strong>${DATA.colleges.length}</strong> Curated Institutions</span><span class="ph-pill"><strong>Annual Tuition</strong> Standardized</span><a href="compare-colleges/" class="ph-pill">3-College Compare &amp; Cost Tool →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>How to Evaluate Colleges on This Directory</h2>
        <p>Every figure below displays <strong>indicative Year-1/annual tuition</strong> separately from multi-year total outlay notes. Always confirm session-wise approvals directly on <a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">ugc.gov.in</a>, <a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">aicte-india.org</a>, or <a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer">nirfindia.org</a> before paying seat deposits.</p>
        <div class="aeo-meta"><span>Last verified: December 2026 (2026–27 indicative)</span><a href="compare-colleges/">Open Full Compare &amp; Cost Calculator →</a></div>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="colSearch">Search College / Exam</label><input type="text" id="colSearch" placeholder="e.g. ABES, Bennett, JEE, MBA..."></div>
        <div class="filter-group"><label for="colCity">City / Region</label><select id="colCity"><option value="">All Cities</option><option value="Delhi NCR">Delhi NCR (Noida / GGN / GZB / Delhi)</option><option value="Mumbai">Mumbai Region (Mumbai / Thane / Navi Mumbai)</option>${[...new Set(DATA.colleges.map(c => c.city))].sort().map(ct => `<option>${esc(ct)}</option>`).join('')}</select></div>
        <div class="filter-group"><label for="colStream">Stream</label><select id="colStream"><option value="">All Streams</option><option>Engineering</option><option>Medical</option><option>Management &amp; MBA</option><option>Computer Applications</option><option>Law</option><option>Pharmacy</option><option>Design &amp; Arts</option></select></div>
        <div class="filter-group"><label for="colType">College Type</label><select id="colType"><option value="">All Types</option><option>Private</option><option>Autonomous</option><option>Deemed</option><option>Government</option></select></div>
        <div class="filter-group"><label for="colDegree">Degree Level</label><select id="colDegree"><option value="">All Levels</option><option>UG Degree</option><option>PG Degree</option></select></div>
        <div class="filter-group"><label for="colMaxFee">Max Annual Tuition: <strong id="colMaxFeeVal" style="color:var(--sapphire-deep)">Any</strong></label><input type="range" id="colMaxFee" min="50000" max="600000" step="25000" value="600000"></div>
        <div class="filter-group"><label for="colSort">Sort By</label><select id="colSort"><option value="featured">Featured First</option><option value="fee-asc">Annual Fee: Low to High</option><option value="fee-desc">Annual Fee: High to Low</option><option value="name">Name (A–Z)</option></select></div>
      </div>
      <div class="results-bar"><span id="colCount">Showing all ${DATA.colleges.length} curated institutions</span><button class="btn btn-secondary btn-sm" id="resetColleges">Reset Filters</button></div>
      <div class="college-grid" id="collegeGrid">${DATA.colleges.map(c => renderCollegeCardHtml(c, '')).join('')}</div>
      <div class="compare-shell" id="compare" style="margin-top:44px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
          <div><h2 style="font-family:var(--font-display);font-size:1.45rem;color:var(--midnight)">Side-by-Side Comparison Tray</h2><p id="compareHint" style="font-size:.82rem;color:var(--muted)">Click "Select a College" below or use the "Compare" checkboxes above (up to 3 colleges).</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn btn-secondary btn-sm" id="clearCompareBtn" hidden>Clear All</button>
            <a href="compare-colleges/" class="btn btn-secondary btn-sm" id="openComparePageBtn">Open Standalone Compare Page →</a>
          </div>
        </div>
        <div class="compare-tray" id="compareTray">
          <div class="compare-slot" data-slot="0" role="button" tabindex="0" aria-haspopup="listbox" aria-expanded="false">${ICONS.plus} Select a College</div>
          <div class="compare-slot" data-slot="1" role="button" tabindex="0" aria-haspopup="listbox" aria-expanded="false">${ICONS.plus} Select a College</div>
          <div class="compare-slot" data-slot="2" role="button" tabindex="0" aria-haspopup="listbox" aria-expanded="false">${ICONS.plus} Select a College</div>
          <button type="button" class="btn btn-primary" onclick="renderComparison()">Compare now</button>
        </div>
        <div class="compare-table-wrap" id="compareTableWrap"><table class="compare-table" id="compareTable"><thead></thead><tbody></tbody></table></div>
      </div>

      <div style="margin-top:44px">
        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">4 Statutory Checks Before Paying Any Admission Deposit</h2>
        <div class="portal-grid" style="margin-bottom:32px">
          <div class="portal-card"><strong>UGC Approval Directory</strong><span>Verify Central, State, Private &amp; Deemed degree powers</span><a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">Open ugc.gov.in ↗</a></div>
          <div class="portal-card"><strong>AICTE Institute Search</strong><span>Confirm Engineering &amp; PGDM approvals &amp; seat intake</span><a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">Open aicte-india.org ↗</a></div>
          <div class="portal-card"><strong>NIRF Institutional Data</strong><span>Read audited 3-year median salary &amp; graduation rates</span><a href="blog/how-to-compare-colleges-beyond-placements/">How to Read NIRF PDFs →</a></div>
        </div>
        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">College Discovery FAQs</h2>
        ${renderFaqsHtml(colFaqs)}
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/colleges.html' });

  // 2.2 courses.html
  const crsFaqs = [
    { q: 'Which UG degrees allow non-Mathematics students after Class 12?', a: 'BA, B.Com (General), BBA, BA LLB / BBA LLB, B.Des, BHM, and select BCA colleges accept 10+2 graduates without Class 12 Maths — though B.Tech, Eco Hons, DU BMS/B.Com Hons, and NIMCET MCA typically expect Mathematics.' },
    { q: 'How does the NEP 2020 4-Year Honours degree affect Indian admissions?', a: 'Under UGC curriculum reforms, Central and many State/Private universities now structure UG programmes with an option to exit after 3 years (standard degree) or complete 4 years (Honours / Honours with Research).' },
    { q: 'Where should graduates explore UGC-approved Online MBA/BBA/BCA degrees?', a: 'Compare 17 providers and verify session-specific UGC-DEB entitlement on our dedicated Online Degrees page (online-degrees.html) so working-professional paths stay distinct from full-time campus courses.' },
    { q: 'Can Class 10 students find diploma pathways here?', a: 'Yes — filter by Diploma above to inspect Polytechnic Engineering and hotel/allied diplomas leading cleanly into B.Tech Lateral Entry in Year 2.' }
  ];
  writeOut('courses.html', renderPage({
    pageKey: 'courses',
    slugPath: '/courses.html',
    entityType: 'Courses',
    entityLabel: 'Courses After 12th & Graduation',
    title: 'Courses After 12th & Graduation in India | Admission-360',
    description: `Explore ${DATA.programmes.length} UG, PG & Diploma courses after Class 10 & 12 — use our Stream-to-Exam Matcher, NEP 4-year explainer & fee ranges.`,
    schemas: [faqJsonLd(crsFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Courses Directory', href: 'courses.html', url: '/courses.html' }
    ],
    h1: 'Courses After 12th & Graduation in India',
    heroLead: 'Match your Class 10/12 stream, Mathematics status, and career goal to verified UG/PG/Diploma programmes and deep course guides.',
    heroPills: `<a href="courses/btech/" class="ph-pill">B.Tech Guide →</a><a href="courses/mba/" class="ph-pill">MBA Guide →</a><a href="courses/mbbs/" class="ph-pill">MBBS Guide →</a><a href="courses/law-clat/" class="ph-pill">Law / CLAT →</a><a href="courses/polytechnic-after-10th/" class="ph-pill">After 10th / Polytechnic →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>How to Shortlist Courses After Class 12 or Graduation</h2>
        <p>Match every programme on three real constraints: <strong>(1) Class 12 subject rules</strong> (PCM for B.Tech, PCB for MBBS, Maths checks for B.Com Hons/BMS/BCA), <strong>(2) accepted entrance exams</strong> (JEE, NEET, <a href="cuet-ug-counselling/">CUET UG</a>, CAT, CLAT), and <strong>(3) multi-year total budget &amp; <a href="scholarships-education-loans/">scholarship options</a></strong>.</p>
        <div class="aeo-meta"><a href="online-degrees.html">Looking for Working-Professional Online Degrees? Visit UGC-DEB Online Hub →</a><a href="blog/college-admission-after-12th-guide/">5 Decisions After Class 12 →</a></div>
      </div>

      <div class="tool-card" style="margin-bottom:32px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <h2 style="font-family:var(--font-display);font-size:1.3rem;margin:0">Class 12 Stream-to-Exam Eligibility Matcher</h2>
          <span class="badge badge-sage">Statutory Rules Check</span>
        </div>
        <form id="streamMatcherForm" class="calc-grid">
          <div class="form-field"><label for="matchStage">Current Academic Stage</label><select id="matchStage"><option value="12">Class 12 / Pass-out</option><option value="10">Class 10 / Stream Planning</option></select></div>
          <div class="form-field"><label for="matchStream">Your Stream Combination</label><select id="matchStream"><option value="PCM">Science (PCM — Physics, Chem, Maths)</option><option value="PCB">Science (PCB — Physics, Chem, Biology)</option><option value="PCMB">Science (PCMB — Physics, Chem, Maths &amp; Bio)</option><option value="Commerce">Commerce (Accounts, BST, Eco)</option><option value="Arts">Humanities / Arts</option></select></div>
          <div class="form-field"><label for="matchMaths">Maths / Applied Maths Included?</label><select id="matchMaths"><option value="yes">Yes — Maths / Applied Maths</option><option value="no">No — Non-Maths Combination</option></select></div>
          <div class="form-field"><label for="matchGoal">Primary Career Direction</label><select id="matchGoal"><option value="tech">Engineering / Software / Technology</option><option value="med">Medical / Healthcare</option><option value="mgmt">Business / Management / Finance</option><option value="law">Law / Policy</option><option value="govt">Central Universities / Govt Exams</option></select></div>
        </form>
        <div id="streamMatcherOut" class="portal-grid" style="margin-top:16px"></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Filter All ${DATA.programmes.length} Programmes by Level &amp; Stream</h2>
      <div class="tabs" role="tablist" aria-label="Course level filter">
        <button class="tab active" data-crs-level="all">All Levels</button>
        <button class="tab" data-crs-level="UG">UG Degrees</button>
        <button class="tab" data-crs-level="PG">PG Degrees</button>
        <button class="tab" data-crs-level="Diploma">Diploma</button>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="crsSearch">Search Course / Exam / Keyword</label><input type="text" id="crsSearch" placeholder="e.g. B.Tech, MBA, Law, Design..."></div>
        <div class="filter-group"><label for="crsStream">Stream</label><select id="crsStream"><option value="">All Streams</option>${[...new Set(DATA.programmes.map(p => p.stream))].sort().map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}</select></div>
        <div class="filter-group"><label for="crsGoal">Career Goal</label><select id="crsGoal"><option value="">All Career Goals</option><option value="High-placement">Industry / Placement Focus</option><option value="Government-exam">Govt Exams / PSU / Medical</option><option value="Research">Research / Academia</option></select></div>
      </div>
      <div class="programme-grid" id="crsGrid">${DATA.programmes.map(p => renderProgrammeCardHtml(p, '')).join('')}</div>
      <div class="cta-banner" style="margin-top:44px">
        <div><h2>Exploring Online BBA, BCA, MBA, or MCA?</h2><p>Compare 17 universities, online proctored exam formats, and verify official <a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer" style="color:var(--sky);text-decoration:underline">UGC-DEB approvals</a> on our dedicated Online Degrees hub.</p></div>
        <a href="online-degrees.html" class="btn btn-primary">Explore 17 Online Universities →</a>
      </div>

      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Course Selection FAQs</h2>${renderFaqsHtml(crsFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/courses.html' });

  // 2.3 exams.html
  const examFaqs = [
    { q: 'Which 2027 national exam dates are already published on nta.ac.in?', a: 'NTA’s 2027 notices list JEE Main Session 1 (Jan 20–24 & Jan 28, 2027; initial calendar also noted Jan 22–30 / Jan 31 buffer), JEE Main Session 2 (Apr 2–7, 2027), CMAT 2027 (Feb 7, 2027), and CUET PG 2027 (Mar 1–25, 2027, buffer Mar 30–31). NEET UG 2027 and CUET UG 2027 exact schedules await official NTA bulletins.' },
    { q: 'Why do counselling portals run separately from entrance exams?', a: 'Conducting bodies like NTA only score exams and release ranks. Seat allocation happens afterward on independent portals such as JoSAA/CSAB (IITs/NITs), MCC/State DMEs (MBBS), UPTAC (AKTU), and DU CSAS (Central Universities).' },
    { q: 'What causes most exam registration rejections in India?', a: 'Uploading blurred signatures, unverified Aadhaar spelling mismatches against Class 10 certificates, or picking CUET UG subjects you never studied in Class 12.' },
    { q: 'Where should medical aspirants check historical NEET MBBS closing ranks?', a: 'All NEET UG historical closing ranks, AIQ vs State quota rules, and bond disclosures sit on our dedicated NEET Guidance explorer (neet-guidance.html).' }
  ];
  writeOut('exams.html', renderPage({
    pageKey: 'exams',
    slugPath: '/exams.html',
    entityType: 'Entrance Exams',
    entityLabel: 'Entrance Exams 2026–27 & Dates',
    title: 'Entrance Exams in India 2026–27 & 2027–28 Dates | Admission-360',
    description: 'Check official JEE Main 2027, CMAT 2027, CUET PG 2027 schedules, NEET UG, CUET UG, CAT, XAT, CLAT & GATE eligibility and official portals.',
    schemas: [faqJsonLd(examFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Entrance Exams', href: 'exams.html', url: '/exams.html' }
    ],
    h1: 'Indian Entrance Exams, Official Schedules & Portals (2026–2027 Cycle)',
    heroLead: 'Verify confirmed 2027 NTA calendar dates, pending bulletins, paper patterns, and post-exam counselling pathways in one place.',
    heroPills: `<a href="neet-guidance.html" class="ph-pill">NEET UG Cutoff Explorer →</a><a href="cuet-ug-counselling/" class="ph-pill">CUET UG Counselling →</a><a href="engineering-counselling/" class="ph-pill">JoSAA &amp; UPTAC →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Summary: Official NTA 2027 Schedule &amp; Verification Rule</h2>
        <p>Verified NTA notifications on <a href="https://www.nta.ac.in/" target="_blank" rel="noopener noreferrer">nta.ac.in</a> list <strong>JEE Main 2027 Session 1 (Jan 20–24 &amp; Jan 28, 2027; initial calendar also showed Jan 22–30 / Jan 31 buffer)</strong>, <strong>CMAT 2027 (Feb 7, 2027)</strong>, <strong>CUET PG 2027 (Mar 1–25, 2027; buffer Mar 30–31)</strong>, and <strong>JEE Main Session 2 (Apr 2–7, 2027)</strong>. Verify admit-card shifts on official portals before booking travel.</p>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">2026–27 &amp; 2027–28 National Exam Calendar Overview</h2>
      <div class="data-table-wrap" style="margin-bottom:34px"><table class="data-table"><thead><tr><th>Exam</th><th>Authority</th><th>Schedule / Bulletin Status (Verified Dec 2026)</th><th>Post-Exam Counselling Track</th></tr></thead><tbody>
        <tr><td><strong>JEE Main 2027</strong></td><td>NTA (<a href="https://jeemain.nta.nic.in/" target="_blank" rel="noopener noreferrer">jeemain.nta.nic.in</a>)</td><td>Session 1: Jan 20–24 &amp; 28, 2027 (initial calendar Jan 22–30) · Session 2: Apr 2–7, 2027</td><td><a href="engineering-counselling/">JoSAA, CSAB &amp; UPTAC →</a></td></tr>
        <tr><td><strong>CMAT 2027</strong></td><td>NTA</td><td>Feb 7, 2027 (NTA 2027 official calendar)</td><td><a href="mba-admission-guidance/">MBA CAP / AICTE B-Schools →</a></td></tr>
        <tr><td><strong>CUET PG 2027</strong></td><td>NTA</td><td>Mar 1–25, 2027 (buffer Mar 30–31)</td><td>Central Univ PG Portals</td></tr>
        <tr><td><strong>NEET UG 2027</strong></td><td>NTA (<a href="https://neet.nta.nic.in/" target="_blank" rel="noopener noreferrer">neet.nta.nic.in</a>)</td><td><em>2027 exact exam date awaiting official NTA Bulletin</em></td><td><a href="neet-guidance.html">MCC 15% AIQ &amp; State DMEs →</a></td></tr>
        <tr><td><strong>CUET UG 2027</strong></td><td>NTA (<a href="https://exams.nta.ac.in/CUET-UG/" target="_blank" rel="noopener noreferrer">exams.nta.ac.in/CUET-UG</a>)</td><td><em>Dec 1 notice: registration window Dec 10–Jan 31; test dates per bulletin</em></td><td><a href="cuet-ug-counselling/">DU CSAS, BHU &amp; Central Univs →</a></td></tr>
      </tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">All ${DATA.exams.length} Indian Entrance Exams by Stream</h2>
      <div class="tabs" role="tablist" aria-label="Exam stream filter">
        <button class="tab active" data-exam-stream="All">All Exams (${DATA.exams.length})</button>
        <button class="tab" data-exam-stream="Engineering">Engineering</button>
        <button class="tab" data-exam-stream="Medical">Medical</button>
        <button class="tab" data-exam-stream="Management">Management</button>
        <button class="tab" data-exam-stream="Law">Law</button>
        <button class="tab" data-exam-stream="Design">Design</button>
      </div>
      <div class="exam-grid" id="examsListGrid">${DATA.exams.map(e => renderExamCardHtml(e, '', true)).join('')}</div>
      <div class="cta-banner" style="margin-top:44px">
        <div><h2>Need Historical NEET UG Closing Ranks &amp; MCC Rules?</h2><p>Compare illustrative AIQ and State Quota closing ranks, tuition ranges, and bond rules on our dedicated NEET UG Guidance page.</p></div>
        <a href="neet-guidance.html" class="btn btn-primary">Open NEET UG Cutoff Explorer →</a>
      </div>
      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Entrance Exam FAQs</h2>${renderFaqsHtml(examFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/exams.html' });

  // 2.4 neet-guidance.html
  const neetFaqs = [
    { q: 'Does NEET UG rank guarantee a seat listed in the historical cutoff table?', a: 'No. Cutoff closing ranks fluctuate yearly based on paper difficulty, total candidates, seat additions, and category reservation rules. Treat all rows below as historical reference examples and verify live allotments on mcc.nic.in and state DME websites.' },
    { q: 'Which portal handles AIIMS, JIPMER, 15% AIQ, and Deemed MBBS seats?', a: 'The Medical Counselling Committee (mcc.nic.in) conducts centralized counselling for 15% All India Quota (AIQ) in state government colleges, 100% AIIMS/JIPMER seats, Central Universities, and 100% Deemed Universities.' },
    { q: 'How do state service bonds and hidden charges affect MBBS budgeting?', a: 'Government colleges often carry low annual tuition (₹5,856–₹1,00,000/yr) but may include mandatory 1–2 year rural service bonds or penalty clauses. Private and Deemed medical colleges charge ₹8L–₹25L+/yr plus separate hostel, security, and caution fees.' },
    { q: 'What happens if a candidate exits after MCC Round 2 or Round 3 allotment?', a: 'Verify the current MCC Information Bulletin each year — traditionally Round 1 permits Free Exit without penalty, whereas failing to join Round 2/3 or resigning post-joining risks forfeiting up to ₹2,00,000 Deemed security deposit and potential debarment.' }
  ];
  writeOut('neet-guidance.html', renderPage({
    pageKey: 'neet',
    slugPath: '/neet-guidance.html',
    entityType: 'NEET UG',
    entityLabel: 'NEET UG Counselling & Cutoffs',
    title: 'NEET UG Counselling & Cutoffs: MCC 15% AIQ vs State | Admission-360',
    description: 'Explore historical NEET UG MBBS closing rank examples across MCC 15% AIQ, AIIMS, Deemed & State quotas along with MCC R1–R3 rules & bonds.',
    schemas: [faqJsonLd(neetFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Exams', href: 'exams.html', url: '/exams.html' },
      { name: 'NEET UG Guidance', href: 'neet-guidance.html', url: '/neet-guidance.html' }
    ],
    h1: 'NEET UG Counselling, MCC Quotas & Historical MBBS Cutoff Examples',
    heroLead: 'Compare MCC 15% All India Quota, AIIMS, Deemed, and 85% State Quota benchmarks alongside tuition, service bonds, and round rules.',
    heroPills: `<a href="private-medical-college-fees/" class="ph-pill">Private MBBS Fees Guide →</a><a href="mbbs-abroad-vs-private-india/" class="ph-pill">MBBS Abroad Rules →</a><a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official MCC Portal ↗</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: MCC 15% AIQ vs. 85% State Quota Counselling</h2>
        <p><strong>MCC (<a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a>)</strong> conducts centralized allocation for <strong>15% AIQ government seats, 100% AIIMS/JIPMER, Central Universities, ESIC, and 100% Deemed Universities</strong>. <strong>State DME counselling authorities</strong> (UPDGME, KEA, CET Cell Maharashtra, RUHS) manage the remaining <strong>85% State Govt and State Private medical college seats</strong>.</p>
        <div class="aeo-meta"><span>Illustrative Historical Reference Examples — Verify Live Official Cutoffs on mcc.nic.in</span><a href="private-medical-college-fees/">Run 5.5-Year MBBS Total Cost Calculator →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Round-by-Round MCC Counselling Rules &amp; Forfeiture Risks</h2>
      <div class="data-table-wrap" style="margin-bottom:32px"><table class="data-table"><thead><tr><th>MCC Stage</th><th>Key Action</th><th>Security Deposit &amp; Upgrade Status (Verify Current Bulletin)</th></tr></thead><tbody>
        <tr><td><strong>Round 1</strong></td><td>Fresh registration, choice filling &amp; locking</td><td>Traditionally Free Exit if seat not joined; upgrading keeps options open</td></tr>
        <tr><td><strong>Round 2</strong></td><td>Fresh choice locking (add ONLY genuinely affordable choices)</td><td>Joining mandatory if allotted; non-joining risks forfeiting AIQ / Deemed deposit</td></tr>
        <tr><td><strong>Round 3 &amp; Stray</strong></td><td>Final vacant-seat allocation</td><td>Strict forfeiture &amp; next-round bar on non-joining — read <a href="blog/neet-ug-counselling-round-strategy-mcc-state/">Round Strategy Guide →</a></td></tr>
      </tbody></table></div>

      <div class="tabs" role="tablist" aria-label="NEET quota scope">
        <button class="tab active" data-neet-scope="All">All Historical Examples (18)</button>
        <button class="tab" data-neet-scope="All India">MCC / All India</button>
        <button class="tab" data-neet-scope="State">State Quota</button>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="neetSearch">Search College / State</label><input type="text" id="neetSearch" placeholder="e.g. AIIMS, KGMU, Kasturba..."></div>
        <div class="filter-group"><label for="neetQuota">Quota</label><select id="neetQuota"><option value="">All Quotas</option><option>AIQ</option><option>Deemed</option><option>State Govt</option><option>State Pvt</option></select></div>
        <div class="filter-group"><label for="neetCat">Category</label><select id="neetCat"><option value="">All Categories</option><option>General</option><option>OBC</option><option>SC</option><option>Open</option></select></div>
      </div>
      <div class="results-bar"><span id="neetCount">Showing ${DATA.neetCutoffs.length} historical MBBS cutoff examples</span><span>Always cross-check <a href="https://www.nmc.org.in/" target="_blank" rel="noopener noreferrer" style="color:var(--sapphire-deep);text-decoration:underline">nmc.org.in</a> &amp; mcc.nic.in</span></div>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Medical Institute</th><th>Scope</th><th>Est.</th><th>Quota</th><th>Cat</th><th>R1 Rank</th><th>R2 Rank</th><th>R3 Rank</th><th>Tuition / Yr</th><th>Bond / Stipend</th></tr></thead><tbody id="neetBody">${DATA.neetCutoffs.map(n => `<tr><td>${esc(n.institute)}</td><td><span class="badge badge-sage">${esc(n.scope)}</span></td><td>${n.est}</td><td>${esc(n.quota)}</td><td>${esc(n.category)}</td><td>${esc(n.r1)}</td><td>${esc(n.r2)}</td><td>${esc(n.r3)}</td><td><strong>${esc(n.fees)}</strong></td><td>${esc(n.bond)} · ${esc(n.stipend)}</td></tr>`).join('')}</tbody></table></div>
      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">NEET UG Counselling FAQs</h2>${renderFaqsHtml(neetFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/neet-guidance.html' });

  // 2.5 admissions.html
  const admFaqs = [
    { q: 'Does Admission-360 guarantee government or private medical/engineering seats?', a: 'No. All seats are allotted strictly on entrance rank, eligibility, category rules, and institutional admission policies. Our role is structured shortlisting, choice-order optimization, form tracking, and documentation support.' },
    { q: 'What happens after booking an Admission-360 counselling consultation?', a: 'First, our desk conducts a free initial call/WhatsApp assessment covering your exam score/expected rank, Class 12 stream, domicile, and budget. Only if you opt into paid portal support do we share a written scope invoice and preference-sheet milestones.' },
    { q: 'What are the counselling service fee ranges shown here?', a: 'Portal-focused counselling guidance lists indicative fees from ₹5,000 (UPTAC AKTU) and ₹15,000 (JoSAA) to ₹25,000–₹75,000 depending on exam track (NEET AIQ/State, MBA, Full Cycle Personal Admission Manager). Review our written Refund Policy (legal.html#refund) prior to payment.' },
    { q: 'Should parents pay college tuition through consultants or portals?', a: 'Always transfer college fees and counselling security deposits directly into official university or .nic.in portals — never into personal accounts.' }
  ];
  writeOut('admissions.html', renderPage({
    pageKey: 'admissions',
    slugPath: '/admissions.html',
    entityType: 'Admissions',
    entityLabel: 'Admission Counselling Packages',
    title: 'Admission Counselling Services & Fee Structure | Admission-360',
    description: 'Transparent college admission counselling packages for JoSAA, UPTAC, NEET MCC, CUET, CAT/MBA, plus fraud prevention & written scope disclosures.',
    schemas: [faqJsonLd(admFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Admissions & Counselling', href: 'admissions.html', url: '/admissions.html' }
    ],
    h1: 'Admission Counselling Services & Fee Guide',
    heroLead: 'Practical support for Central/State portals, private college applications, and shortlisting. Zero fake seat promises.',
    heroPills: `<a href="engineering-counselling/" class="ph-pill">Engineering Track →</a><a href="private-medical-college-fees/" class="ph-pill">Medical Track →</a><a href="mba-admission-guidance/" class="ph-pill">MBA Track →</a><a href="cuet-ug-counselling/" class="ph-pill">CUET UG →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>What Our Counselling Desk Helps With (And What It Does Not)</h2>
        <p>Admission-360 helps students and parents build rank-realistic preference lists, track portal deadlines (JoSAA, CSAB, UPTAC, MCC, CUET, state CETs), compare multi-year fees, and verify original documents. <strong>We never sell backdoor seats, guaranteed cutoffs, or capitation promises.</strong> Review refund rules on <a href="legal.html#refund">Refund Policy</a> and read <a href="blog/avoid-admission-counselling-scams-india/">How to Spot Fake Agents</a>.</p>
      </div>
      <div class="section-header" id="gov-counselling"><div><p class="section-eyebrow">Portal Guidance</p><h2 class="section-title">Centralized &amp; State Counselling Support</h2></div></div>
      <div class="tabs" role="tablist" aria-label="Counselling track filter">
        <button class="tab active" data-gov-group="All">All Tracks</button>
        <button class="tab" data-gov-group="Engineering">Engineering</button>
        <button class="tab" data-gov-group="Medical">Medical</button>
        <button class="tab" data-gov-group="UG Central/State">CUET &amp; State</button>
        <button class="tab" data-gov-group="MBA">MBA</button>
      </div>
      <div class="pricing-grid" id="govPricingGrid">${DATA.services.govPricing.map(g => `<article class="pricing-card"><div style="display:flex;justify-content:space-between;align-items:center"><span class="badge badge-sage">${esc(g.group)}</span><span class="pricing-price">${esc(g.price)}</span></div><h3>${esc(g.title)}</h3><p>${esc(g.desc)}</p><button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="${esc(g.group)}" data-consult-note="${esc(g.title)}">Request Scope</button></article>`).join('')}</div>

      <div class="section-header" id="premium-services" style="margin-top:52px"><div><p class="section-eyebrow">Full-Cycle Mentorship</p><h2 class="section-title">Application &amp; Dedicated Advisory Packages</h2></div></div>
      <div class="pricing-grid" id="premiumPricingGrid">${DATA.services.premiumPricing.map(p => `<article class="pricing-card"><div style="display:flex;justify-content:space-between;align-items:center"><span class="badge badge-primary">${esc(p.unit)}</span><span class="pricing-price">${esc(p.price)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><button class="btn btn-secondary btn-sm btn-block" data-open-consult data-consult-note="${esc(p.title)}">Book Consultation</button></article>`).join('')}</div>

      <div class="section-header" id="quota-guidance" style="margin-top:52px"><div><p class="section-eyebrow">Institutional &amp; Consumer Protection</p><h2 class="section-title">Direct Merit Streams, Loans &amp; Safety Resources</h2></div></div>
      <div class="portal-grid" id="quotaGrid">${DATA.services.quotaStreams.map(q => `<div class="portal-card"><strong>${esc(q.stream)}</strong><span>${esc(q.scope)}</span><a href="contact.html">Discuss Eligibility →</a></div>`).join('')}</div>
      <div class="portal-grid" style="margin-top:18px">
        <div class="portal-card"><strong>Student Counselling Feedback</strong><span>Read moderated experiences before booking</span><a href="reviews.html">Read Reviews →</a></div>
        <div class="portal-card"><strong>Scholarships &amp; Education Loans</strong><span>Check NSP, TFWS &amp; loan EMI planning</span><a href="scholarships-education-loans/">Funding Guide →</a></div>
        <div class="portal-card"><strong>Spot Fake Admission Scams</strong><span>8 red flags every parent should verify</span><a href="blog/avoid-admission-counselling-scams-india/">Read Anti-Scam Guide →</a></div>
      </div>

      <div style="margin-top:48px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Counselling Service FAQs</h2>${renderFaqsHtml(admFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/admissions.html' });

  // 2.6 rankings.html
  const rkFaqs = [
    { q: 'When was NIRF India Rankings 2025 released and what about NIRF 2026?', a: 'The Ministry of Education officially released NIRF 2025 on September 4, 2025. NIRF 2026 submissions closed in early 2026 — always check nirfindia.org homepage for the latest published edition.' },
    { q: 'What 5 parameters decide an institute’s NIRF score?', a: 'NIRF scores institutions across Teaching, Learning & Resources (TLR), Research & Professional Practice (RP), Graduation Outcomes (GO), Outreach & Inclusivity (OI), and Peer Perception (PR).' },
    { q: 'Why shouldn’t families pick an MBA or Engineering college solely by Overall NIRF Rank?', a: 'Overall or Research rank rewards PhD volume and large research grants; undergraduate students benefit far more by reading the NIRF Institutional PDF’s Graduation Outcomes, Median Salary, and intake-to-faculty ratio.' },
    { q: 'What is the difference between NIRF Rank and NAAC/NBA Accreditation?', a: 'NIRF is an annual comparative ranking framework; NAAC accredits overall university quality (Grades A++, A+, A, etc.) over 5-year cycles; NBA accredits specific B.Tech/MBA programmes individually.' }
  ];
  writeOut('rankings.html', renderPage({
    pageKey: 'rankings',
    slugPath: '/rankings.html',
    entityType: 'Rankings',
    entityLabel: 'NIRF Rankings 2025 Explorer',
    title: 'NIRF Rankings 2025 Reference & Methodology | Admission-360',
    description: `Browse NIRF 2025 rankings across ${Object.keys(DATA.rankingsByStream).length} official categories including Engineering, Management, Medical & Law, plus TLR/RP/GO weights.`,
    schemas: [faqJsonLd(rkFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'NIRF Rankings', href: 'rankings.html', url: '/rankings.html' }
    ],
    h1: 'NIRF India Rankings Reference & How to Interpret Scores Correctly',
    heroLead: `Review NIRF 2025 category benchmarks across ${Object.keys(DATA.rankingsByStream).length} official NIRF India Rankings categories alongside TLR/RP/GO methodology parameters.`,
    heroPills: `<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer" class="ph-pill">Verify on NIRF Official Site ↗</a><a href="compare-colleges/" class="ph-pill">Compare Colleges →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: How to Use NIRF Rankings Safely in 2026–27</h2>
        <p>The Ministry of Education released <strong>NIRF India Rankings 2025</strong> on September 4, 2025 (<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer">nirfindia.org</a>; check the official portal homepage for NIRF 2026 release notices). Never stop at rank numbers alone — open the institute’s official NIRF Data PDF to verify <strong>Median Salary</strong> and <strong>percentage placed</strong> before applying.</p>
        <div class="aeo-meta"><a href="blog/how-to-compare-colleges-beyond-placements/">Step-by-Step: How to Read NIRF Placement PDFs →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Category-Wise NIRF 2025 Reference Table (${Object.keys(DATA.rankingsByStream).length} Categories)</h2>
      <div class="tabs" role="tablist" aria-label="NIRF stream tabs">
        ${Object.keys(DATA.rankingsByStream).map(cat => `<button class="tab${cat === 'Engineering' ? ' active' : ''}" data-rk-tab="${esc(cat)}">${esc(cat)}</button>`).join('')}
      </div>
      <div class="ranking-controls">
        <select id="rkStream" aria-label="Choose NIRF category">${Object.keys(DATA.rankingsByStream).map(cat => `<option value="${esc(cat)}"${cat === 'Engineering' ? ' selected' : ''}>${esc(cat)}</option>`).join('')}</select>
        <span id="rkCaption" style="font-size:.85rem;color:var(--muted);align-self:center">Showing NIRF 2025 Engineering Benchmarks (Verify latest on nirfindia.org)</span>
      </div>
      <div class="ranking-table-wrap"><table class="ranking-table"><thead><tr><th>Rank</th><th>Institute</th><th>NIRF Score</th><th>Location</th><th>Explore</th></tr></thead><tbody id="rkBody">${DATA.rankingsByStream.Engineering.map(r => renderRankingRowHtml(r, '')).join('')}</tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin:44px 0 12px">The 5 Official NIRF Parameters &amp; Accreditation Differences</h2>
      <div class="data-table-wrap" style="margin-bottom:32px"><table class="data-table"><thead><tr><th>Framework</th><th>Who Conducts It</th><th>What It Actually Measures</th><th>Student Takeaway</th></tr></thead><tbody>
        <tr><td><strong>NIRF</strong> (<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer">nirfindia.org</a>)</td><td>Ministry of Education</td><td>TLR (Teaching/Resources), RP (Research/Patents), GO (Graduation/Placements), OI (Inclusivity), PR (Perception)</td><td>Annual relative rank + open placement/fee PDF data</td></tr>
        <tr><td><strong>NAAC</strong></td><td>Autonomous UGC Body</td><td>7 institutional criteria graded A++ to C over multi-year cycles</td><td>Validates overall university governance &amp; academic systems</td></tr>
        <tr><td><strong>NBA</strong></td><td>National Board of Accreditation</td><td>Outcome-based accreditation for SPECIFIC Engineering / MBA programmes</td><td>Important for Washington Accord international degree equivalence</td></tr>
      </tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">NIRF Rankings FAQs</h2>
      ${renderFaqsHtml(rkFaqs)}
    </div></section>`
  }), { indexable: true, slugPath: '/rankings.html' });

  // 2.7 reviews.html
  writeOut('reviews.html', renderPage({
    pageKey: 'reviews',
    slugPath: '/reviews.html',
    title: 'Student Reviews & Counselling Feedback | Admission-360',
    description: 'Read curated student experiences across B.Tech, BCA, B.Des, B.Com & M.Tech counselling and submit moderated campus or counselling feedback.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Student Reviews', href: 'reviews.html', url: '/reviews.html' }
    ],
    h1: 'Student Experiences & Moderated Counselling Feedback',
    heroLead: 'Honest feedback from students who actually went through admissions, fee checks, and document rounds, plus share your own take.',
    heroPills: `<span class="ph-pill">Zero Fake Star Rich Snippets</span><a href="about.html" class="ph-pill">Editorial Transparency →</a><a href="admissions.html" class="ph-pill">Counselling Scope →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Review Verification Policy &amp; Evaluation Rubric</h2>
        <p>Displayed quotes represent submitted student feedback across Indian UG/PG programmes — we never publish fake third-party star scores or automated rating spam. Useful submissions cover four concrete points: <strong>(1) actual fee transparency vs. brochure</strong>, <strong>(2) academic/lab reality</strong>, <strong>(3) hostel/commute practicality</strong>, and <strong>(4) admission/counselling support clarity</strong>.</p>
      </div>
      <div class="tabs" role="tablist" aria-label="Filter reviews by course">
        <button class="tab active" data-rev-filter="All">All Courses</button>
        <button class="tab" data-rev-filter="B.Tech">B.Tech</button>
        <button class="tab" data-rev-filter="BCA">BCA</button>
        <button class="tab" data-rev-filter="M.Tech">M.Tech</button>
        <button class="tab" data-rev-filter="B.Des">B.Des</button>
        <button class="tab" data-rev-filter="B.Com">B.Com</button>
      </div>
      <div class="testimonial-grid" id="reviewsGrid">${DATA.testimonials.map(t => `<article class="testimonial-card"><p class="t-quote">“${esc(t.quote)}”</p><div class="t-author"><div class="t-avatar">${esc(t.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</div><div><strong>${esc(t.name)}</strong><span>${esc(t.course)} · ${esc(t.date)}</span></div></div></article>`).join('')}</div>
      <div class="enquiry-band" id="write-review" style="margin-top:48px">
        <div class="enquiry-copy"><h2>Share Your College or Counselling Review</h2><p>Help Class 12 &amp; PG applicants evaluate real fee clarity, faculty support, and campus infrastructure before enrolling.</p></div>
        <form class="enquiry-form" id="reviewForm">
          <input type="text" name="_gotcha" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="form-field"><label for="revName">Your Name</label><input type="text" id="revName" required placeholder="e.g. Rohan Sharma"></div>
          <div class="form-field"><label for="revCourse">Course &amp; Admission Year</label><input type="text" id="revCourse" required placeholder="e.g. B.Tech CSE 2026"></div>
          <div class="form-field"><label for="revQuote">Your Review</label><textarea id="revQuote" rows="3" required placeholder="Share honest observations on fees, faculty, or admission support..."></textarea></div>
          <button type="submit" class="btn btn-primary btn-block">Submit Review for Moderation</button>
          <div id="reviewStatus" style="margin-top:10px"></div>
        </form>
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/reviews.html' });

  // 2.8 study-abroad.html
  const saFaqs = [
    { q: 'Which country currently offers lowest public university tuition for Indian STEM students?', a: 'Germany charges €0–€400/semester at most public universities (apart from Baden-Württemberg’s €1,500/sem and select tracks), though students must obtain APS India certification (~4–8 weeks) and fund a €11,904/year Blocked Account.' },
    { q: 'What major changes affected Canadian study permits recently?', a: 'IRCC discontinued the Student Direct Stream (SDS), enforces Provincial Attestation Letters (PAL) on most UG/diploma applications, requires CLB 7 (degree) / CLB 5 (diploma) + eligible CIP field-of-study rules for non-degree PGWP, and requires a new study permit when changing DLIs.' },
    { q: 'How much living proof is required for Australia Subclass 500?', a: 'The Department of Home Affairs sets 12-month living financial capacity at AUD 29,710 for single students (plus Year-1 tuition + return airfare, or parent annual income >= AUD 87,856).' },
    { q: 'Do UK Graduate Route applicants need to show bank maintenance funds?', a: 'No. Confirmed on GOV.UK, only initial Student Visas require 28-day seasoned maintenance funds — the post-study Graduate Route requires no maintenance funds (only visa fee + IHS).' }
  ];
  writeOut('study-abroad.html', renderPage({
    pageKey: 'study-abroad',
    slugPath: '/study-abroad.html',
    entityType: 'Study Abroad',
    entityLabel: 'Study Abroad from India (All 30 Destinations)',
    title: 'Study Abroad from India: 30 Country Guides & Visas | Admission-360',
    description: 'Compare 30 study abroad destinations from India — 2026–27 visa thresholds, Germany APS, Canada PGWP, UK Graduate Route, USA OPT, Japan MEXT & Korea GKS.',
    schemas: [faqJsonLd(saFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Study Abroad', href: 'study-abroad.html', url: '/study-abroad.html' }
    ],
    h1: 'Study Abroad from India: 30 Country Guides, Costs & Visas',
    heroLead: 'Compare verified living-fund proofs, top universities, scholarships, 12-month timelines, and official embassy portals across all 30 international study destinations.',
    heroPills: `<a href="study-abroad/usa/" class="ph-pill">USA Guide →</a><a href="study-abroad/uk/" class="ph-pill">UK Guide →</a><a href="study-abroad/canada/" class="ph-pill">Canada Guide →</a><a href="study-abroad/germany/" class="ph-pill">Germany (APS) →</a><a href="study-abroad/australia/" class="ph-pill">Australia →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Summary: Side-by-Side Comparison of Top 5 Destinations (2026–27 Rules)</h2>
        <p>Immigration caps and statutory living thresholds change fast. Review our official-source comparison below and open any of our 30 dedicated country guides before shortlisting universities or paying consultancy deposits.</p>
        <div class="aeo-meta"><a href="scholarships-education-loans/">Education Loans &amp; Funding Guide →</a><a href="resources.html#docChecklistApp">Abroad Visa Document Checklist →</a></div>
      </div>

      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>Country</th><th>Indicative Annual Tuition</th><th>Statutory Living Proof (Check Embassy)</th><th>Post-Study Work Pathway</th><th>Guide</th></tr></thead><tbody>
        <tr><td><strong>USA</strong></td><td>$20,000–$55,000+</td><td>Form I-20 Year-1 liquid funds / loan</td><td>12-mo OPT + 24-mo STEM OPT</td><td><a href="study-abroad/usa/">USA Guide →</a></td></tr>
        <tr><td><strong>United Kingdom</strong></td><td>£14,000–£35,000+</td><td>28-day UKVI Student funds + IHS</td><td>Graduate Route: 18 Mo (Jan 2027+) / 2 Yrs (till Dec 2026)</td><td><a href="study-abroad/uk/">UK Guide →</a></td></tr>
        <tr><td><strong>Canada</strong></td><td>CAD 18,000–45,000</td><td>Year-1 tuition + CAD 22,895 IRCC proof (+ PAL)</td><td>PGWP (CLB 7/5 + field checks)</td><td><a href="study-abroad/canada/">Canada Guide →</a></td></tr>
        <tr><td><strong>Germany</strong></td><td>€0–€400/sem public (BW €1,500)</td><td>€11,904/yr Blocked Account + APS India</td><td>18-mo Job-Seeker Residence Permit</td><td><a href="study-abroad/germany/">Germany Guide →</a></td></tr>
        <tr><td><strong>Australia</strong></td><td>AUD 28,000–52,000</td><td>AUD 29,710 living + OSHC (+ GS check)</td><td>Subclass 485 (regional tiers apply)</td><td><a href="study-abroad/australia/">Australia Guide →</a></td></tr>
      </tbody></table></div>

      <div class="tool-card" id="sa-cost-calculator" style="margin-bottom:36px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
          <h2 style="font-family:var(--font-display);font-size:1.3rem;margin:0">Study Abroad Total Cost Calculator (INR Planning Estimator)</h2>
          <span class="badge badge-sky" id="saCalcCurBadge">Currency: EUR</span>
        </div>
        <p style="font-size:.86rem;color:var(--muted);margin-bottom:14px">Pre-loads verified embassy living-cost minimums (e.g. Germany €11,904, Canada CAD 22,895, Australia AUD 29,710). Exchange rates fluctuate daily — use this as a non-binding planning estimate before sanctioning loans.</p>
        <form id="saCostCalcForm" class="calc-grid">
          <div class="form-field"><label for="saCalcCountry">Destination Preset</label><select id="saCalcCountry"><option value="germany" selected>Germany (EUR · Blocked Account)</option><option value="usa">USA (USD)</option><option value="uk">United Kingdom (GBP)</option><option value="canada">Canada (CAD · IRCC 22,895)</option><option value="australia">Australia (AUD · 29,710)</option><option value="ireland">Ireland (EUR)</option><option value="custom">Custom Country / FX</option></select></div>
          <div class="form-field"><label for="saCalcTuition">Annual Tuition (Foreign Currency)</label><input type="number" id="saCalcTuition" min="0" step="100" value="800"></div>
          <div class="form-field"><label for="saCalcLiving">Annual Living / Blocked Proof</label><input type="number" id="saCalcLiving" min="0" step="100" value="11904"></div>
          <div class="form-field"><label for="saCalcYears">Programme Duration (Years)</label><input type="number" id="saCalcYears" min="1" max="6" step="1" value="2"></div>
          <div class="form-field"><label for="saCalcFx">Indicative INR per 1 Unit FX</label><input type="number" id="saCalcFx" min="1" step="0.5" value="92"></div>
        </form>
        <div class="calc-output" id="saCostOut"></div>
      </div>

      <div class="filter-panel" style="grid-template-columns:1fr"><div class="filter-group"><label for="saSearch">Search All 30 Study Destinations (e.g. Germany, Japan, Ireland, Netherlands, Dubai, Italy)</label><input type="text" id="saSearch" placeholder="Type country name, region, or highlight..."></div></div>
      <div class="tabs" role="tablist" aria-label="Study abroad region filter">
        <button class="tab active" data-sa-region="All">All Destinations (30)</button>
        <button class="tab" data-sa-region="North America">North America</button>
        <button class="tab" data-sa-region="Europe">Europe</button>
        <button class="tab" data-sa-region="Asia">Asia</button>
        <button class="tab" data-sa-region="Oceania">Oceania</button>
        <button class="tab" data-sa-region="Africa">Africa</button>
      </div>
      <div class="results-bar"><span id="saCount">Showing all ${ALL_COUNTRIES_30.length} study destinations</span><button type="button" class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study Abroad Guidance">Get Shortlisting Advice</button></div>
      <div class="sa-directory-grid" id="saFeaturedGrid">${ALL_COUNTRIES_30.map(d => `<article class="sa-country-card"><a href="study-abroad/${esc(d.slug)}/" class="sa-card-media"><img src="assets/img/countries/${esc(d.image)}" alt="${esc(d.imageAlt)}" loading="lazy" decoding="async"><span class="badge badge-sky">${esc(d.region)}</span>${d.featured ? '<span class="badge badge-primary" style="right:12px;left:auto">POPULAR</span>' : ''}</a><div class="sa-card-body"><h3><a href="study-abroad/${esc(d.slug)}/">${esc(d.name)}</a></h3><p>${esc(d.tagline)}</p><div class="sa-card-stats">${esc(d.stats.universities)} Univs · ${esc(d.stats.permit)} Stay Back</div><div class="sa-card-actions"><a href="study-abroad/${esc(d.slug)}/" class="btn btn-primary btn-sm">Country Guide ${ICONS.arrow}</a><button type="button" class="btn btn-secondary btn-sm" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${esc(d.name)}">Enquire</button></div></div></article>`).join('')}</div>
      <div class="section-header" style="margin-top:48px"><div><p class="section-eyebrow">Global Coverage</p><h2 class="section-title">All 30 Supported International Destinations</h2></div></div>
      <div class="country-chips" id="saAllRegions">${ALL_COUNTRIES_30.map(c => `<a href="study-abroad/${esc(c.slug)}/" class="country-chip">${esc(c.name)} <small style="color:var(--muted)">(${esc(c.region)})</small></a>`).join('')}</div>

      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Study Abroad FAQs</h2>${renderFaqsHtml(saFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/study-abroad.html' });

  // 2.9 blog.html
  writeOut('blog.html', renderPage({
    pageKey: 'blog',
    slugPath: '/blog.html',
    title: 'Admission Guides, Cutoff Strategy & Exam Blog | Admission-360',
    description: `Read ${DATA.blogs.length} in-depth guides for Indian students & parents: Class 10/12 paths, JoSAA cutoffs, NEET MCC, Govt vs Private fees & scam safety.`,
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Blog & Guides', href: 'blog.html', url: '/blog.html' }
    ],
    h1: 'Admission Guides, Counselling Strategy & Cutoff Explainers',
    heroLead: 'No-fluff admission guides for Indian students and parents. Every breakdown links straight back to official portals.',
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Start Here by Admission Stage</h2>
        <p><strong>Class 12 Explorers:</strong> <a href="blog/college-admission-after-12th-guide/">5 Decisions After 12th</a> · <strong>Engineering:</strong> <a href="blog/engineering-cutoff-analysis-josaa-uptac/">JoSAA &amp; UPTAC Cutoffs</a> · <strong>Medical Parents:</strong> <a href="blog/neet-ug-counselling-round-strategy-mcc-state/">MCC vs State NEET Rules</a> · <strong>Safety First:</strong> <a href="blog/avoid-admission-counselling-scams-india/">Spot Fake Agents</a>.</p>
      </div>
      <div class="filter-panel" style="grid-template-columns:1fr"><div class="filter-group"><label for="blogSearch">Search Articles by Topic (e.g. JoSAA, NEET, Online MBA, Private MBBS, Fraud)</label><input type="text" id="blogSearch" placeholder="Type keyword..."></div></div>
      <div class="tabs" role="tablist" aria-label="Article categories">
        <button class="tab active" data-blog-cat="All">All Guides (${DATA.blogs.length})</button>
        ${[...new Set(DATA.blogs.map(b => b.cat))].map(cat => `<button class="tab" data-blog-cat="${esc(cat)}">${esc(cat)}</button>`).join('')}
      </div>
      <div class="blog-grid" id="blogGrid">${DATA.blogs.map(b => `<article class="blog-card"><img src="${esc(relImg(b.img, ''))}" alt="${esc(b.title)}" loading="lazy"><div class="blog-body"><div class="blog-meta"><span class="badge badge-sage">${esc(b.cat)}</span><span>${esc(b.read)}</span><span>Updated ${esc(b.updated)}</span></div><h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p><a href="blog/${esc(b.slug)}/" class="btn btn-primary btn-sm">Read Full Guide →</a></div></article>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/blog.html' });

  // 2.10 resources.html
  const resFaqs = [
    { q: 'Does the interactive document checklist save my progress?', a: 'Yes — your checked items save locally inside your browser (localStorage), never leave your device, and can be printed cleanly to PDF using the Print Checklist button.' },
    { q: 'What is ABC / APAAR ID and when should Class 12 students generate it?', a: 'Academic Bank of Credits (ABC) / APAAR ID (abc.gov.in) links via DigiLocker for credit portability across UGC-recognized universities — create it early before physical reporting week.' },
    { q: 'Are all links on Official Portals genuine government/regulatory sites?', a: 'Yes — every link opens official .gov.in, .nic.in, .ac.in, .org.in, or aps-india.de domains directly rather than third-party intermediaries.' }
  ];
  writeOut('resources.html', renderPage({
    pageKey: 'resources',
    slugPath: '/resources.html',
    title: 'Admission Checklists, Documents & Official Portals | Admission-360',
    description: 'Interactive printable admission document checklist for JoSAA, NEET MCC, CUET & Study Abroad, plus 13 verified government counselling portals.',
    schemas: [faqJsonLd(resFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Resources & Checklists', href: 'resources.html', url: '/resources.html' }
    ],
    h1: 'Student Document Checklists, Verification Tools & Official Portals',
    heroLead: 'Prepare verified certificates early with our printable track checklist and jump straight to authentic government portals.',
    heroPills: `<a href="#docChecklistApp" class="ph-pill">Interactive Checklist ↓</a><a href="compare-colleges/#cost-calculator" class="ph-pill">4-Year Cost Calculator →</a><a href="scholarships-education-loans/" class="ph-pill">Scholarships &amp; Loans →</a>`,
    mainHtml: `<section class="section" id="checklists"><div class="container">
      <div class="tool-card" id="docChecklistApp" style="margin-bottom:44px">
        <div class="check-toolbar">
          <div><h2 style="font-family:var(--font-display);font-size:1.35rem;margin:0">Interactive Track-Based Document Checklist</h2><small id="docProgressCount" style="color:var(--sapphire-deep);font-weight:700">Track progress saved in your browser</small></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="resetChecklistBtn">Reset Checks</button>
            <button type="button" class="btn btn-primary btn-sm" id="printChecklistBtn">Print / Save PDF</button>
          </div>
        </div>
        <div class="tabs" role="tablist" aria-label="Filter documents by counselling track">
          <button type="button" class="tab active" data-doc-track="all">All Tracks</button>
          <button type="button" class="tab" data-doc-track="josaa">JoSAA / UPTAC</button>
          <button type="button" class="tab" data-doc-track="neet">NEET MCC</button>
          <button type="button" class="tab" data-doc-track="cuet">CUET / UG</button>
          <button type="button" class="tab" data-doc-track="law">CLAT Law</button>
          <button type="button" class="tab" data-doc-track="abroad">Study Abroad</button>
        </div>
        <div class="check-list" id="docChecklistItems"></div>
      </div>

      <div class="section-header"><div><p class="section-eyebrow">Before You Apply</p><h2 class="section-title">Master Admission Document Checklists</h2><p class="section-sub">Keep clean digital PDFs + self-attested photocopies ready before Choice Locking begins.</p></div></div>
      <div class="checklist-grid">
        <div class="checklist-card"><h3>1. Common UG &amp; PG Admission Core</h3><ul><li>Class 10 &amp; Class 12 Original Marksheets &amp; Passing Certificates</li><li>Valid Government Photo ID (Aadhaar / Passport matching Class 10 name)</li><li>Transfer Certificate (TC), Migration Certificate &amp; Character Certificate</li><li>DigiLocker &amp; Academic Bank of Credits (ABC / APAAR ID)</li></ul></div>
        <div class="checklist-card"><h3>2. Category, Income, EWS &amp; Scholarships</h3><ul><li>Central OBC-NCL / EWS Certificate issued after bulletin cutoff date</li><li>SC / ST Caste Certificate + State Domicile (for 85% State Quota / TFWS)</li><li>UDID / PwD Designated Medical Board Certificate</li><li>Income Proof &amp; OTR ID for <a href="scholarships-education-loans/" style="color:var(--sapphire-deep);text-decoration:underline">National Scholarship Portal</a></li></ul></div>
      </div>

      <div class="section-header" style="margin-top:52px"><div><p class="section-eyebrow">Official Sources Only</p><h2 class="section-title">13 Verified Government &amp; Statutory Portals</h2><p class="section-sub">Always bookmark official domains rather than relying on third-party forwards.</p></div></div>
      <div class="portal-grid" id="officialPortalsGrid">${DATA.officialPortals.map(p => `<div class="portal-card"><strong>${esc(p.name)}</strong><span>${esc(p.scope)}</span><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Open Official Site ↗</a></div>`).join('')}</div>

      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Resources &amp; Documents FAQs</h2>${renderFaqsHtml(resFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/resources.html' });

  // 2.11 live-forms.html
  const lfFaqs = [
    { q: 'Why do private university form windows close before JEE or NEET results?', a: 'Many private institutions run phased early-bird admissions between December and May. Always submit only 2–3 well-matched backup forms rather than paying dozens of ₹1,500–₹2,500 non-refundable form fees.' },
    { q: 'Are application form fees refundable if I cancel admission later?', a: 'Registration/form fees are normally non-refundable. Tuition & seat-blocking fees are protected by annual UGC Fee Refund rules — confirm written refund cutoff dates before paying an admission offer.' },
    { q: 'Where should every online application fee be paid?', a: 'Pay exclusively via the Official Portal ↗ button linking to the university’s real .edu.in / .ac.in website — never pay individuals or unofficial websites.' }
  ];
  writeOut('live-forms.html', renderPage({
    pageKey: 'live-forms',
    slugPath: '/live-forms.html',
    entityType: 'Application Forms',
    entityLabel: 'University Admission Forms Directory',
    title: 'Private University Admission Forms & Portal Links | Admission-360',
    description: 'Compare 27 Indian private university admission portals, application fee filters, admission season calendar & direct official application links.',
    schemas: [faqJsonLd(lfFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Application Forms Directory', href: 'live-forms.html', url: '/live-forms.html' }
    ],
    h1: 'University Admission Forms Directory (With Official Portal Links)',
    heroLead: 'Scan eligibility highlights and indicative form fees across 27 Indian colleges, and apply directly on official portals.',
    heroPills: `<a href="blog/college-application-forms-deadlines-guide/" class="ph-pill">Smart 3-Form Strategy →</a><a href="blog/avoid-admission-counselling-scams-india/" class="ph-pill">Payment Safety Rules →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Verify Live Closing Dates &amp; Refund Rules Before Paying Any Form Fee</h2>
        <p>University cycles typically follow three waves: <strong>Early Rounds (Dec–Feb)</strong>, <strong>Post-Board / Entrance Rounds (Mar–May)</strong>, and <strong>Vacant / Spot Rounds (Jun–Aug)</strong>. Click <strong>Official Portal ↗</strong> on any card to inspect live closing dates on the university’s real website.</p>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="lfSearch">Search University / Course</label><input type="text" id="lfSearch" placeholder="e.g. Bennett, SRM, B.Tech, MBA..."></div>
        <div class="filter-group"><label for="lfFee">Application Fee Filter</label><select id="lfFee"><option value="">All Application Fees</option><option value="priced">Paid Form Fee Listed</option><option value="under1500">₹1,500 or Less</option></select></div>
      </div>
      <div class="results-bar"><span id="lfCount">Showing ${DATA.liveForms.length} university portals</span><span>Verify 2026–27 closing dates directly on university portals</span></div>
      <div class="uni-partner-grid" id="lfGrid">${DATA.liveForms.map(f => `<article class="uni-partner-card"><div class="up-head"><h3>${esc(f.name)}</h3><span class="badge badge-sage">${esc(f.city)}</span></div><p style="font-size:.82rem;color:var(--muted)"><strong>Streams:</strong> ${esc(f.streams)}</p><p style="font-size:.78rem;color:var(--muted)"><strong>Status:</strong> ${esc(f.status)}</p><div class="up-foot"><span class="up-fee">Form: ${esc(f.fee)}</span><a href="${esc(f.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Official Portal ↗</a></div></article>`).join('')}</div>
      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Application Forms FAQs</h2>${renderFaqsHtml(lfFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/live-forms.html' });

  // 2.12 online-degrees.html
  const odFaqs = [
    { q: 'What is mandatory UGC DEB-ID before taking admission in an Online Degree?', a: 'UGC-DEB requires prospective Online/ODL students to register their unique DEB-ID via deb.ugc.ac.in linked with ABC ID prior to university enrolment, confirming the HEI holds active session-wise entitlement.' },
    { q: 'Are UGC-DEB Online MBA/BBA/BCA degrees equivalent to regular campus degrees?', a: 'Yes, under UGC (ODL & Online Programmes) Regulations, degrees awarded by UGC-DEB entitled universities carry equivalence for higher studies and eligible government jobs — unentitled private certificates do NOT.' },
    { q: 'What is the difference between Online Programmes and ODL (Distance Learning)?', a: 'Online programmes run 100% digitally (LMS lectures, proctored online exams with minimal physical visit), whereas ODL relies partly on printed/self-learning material and regional study centres.' },
    { q: 'Should I also ask about separate semester examination fees beyond advertised tuition?', a: 'Yes — several online universities bill ₹1,500–₹3,000 per semester in exam fees or registration charges separately from total tuition.' }
  ];
  writeOut('online-degrees.html', renderPage({
    pageKey: 'online-degrees',
    slugPath: '/online-degrees.html',
    entityType: 'Online Degree',
    entityLabel: 'UGC-DEB Online Degrees Hub',
    title: 'UGC-DEB Online Degrees & MBA/BCA Universities | Admission-360',
    description: 'Compare 17 universities for Online MBA, BBA, BCA & MCA — learn mandatory DEB-ID creation, Online vs ODL rules, and verify entitlement at deb.ugc.ac.in.',
    schemas: [faqJsonLd(odFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Courses', href: 'courses.html', url: '/courses.html' },
      { name: 'Online Degrees', href: 'online-degrees.html', url: '/online-degrees.html' }
    ],
    h1: 'Online Degrees in India: MBA, BBA, BCA & MCA Comparison',
    heroLead: 'For graduates and working pros: compare fees, proctored exam rules, DEB-ID checks, and Online vs ODL recognition.',
    heroPills: `<a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Verify on UGC-DEB Portal ↗</a><a href="mba-admission-guidance/" class="ph-pill">Compare Full-Time vs Online MBA →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>3-Step Mandatory UGC-DEB Verification Before Enrolling</h2>
        <p><strong>(1)</strong> Confirm the university and SPECIFIC programme appear on the active academic-session entitlement list at <a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer">deb.ugc.ac.in</a> (do not rely on blanket "UGC approved" marketing). <strong>(2)</strong> Generate your mandatory <strong>ABC / DEB-ID</strong> on the official DEB portal. <strong>(3)</strong> Confirm semester exam fees, EMI interest rates, and online vs centre-based proctoring before paying.</p>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Online Degree vs. ODL (Distance) vs. Regular Campus</h2>
      <div class="data-table-wrap" style="margin-bottom:32px"><table class="data-table"><thead><tr><th>Format</th><th>Learning &amp; Exams</th><th>Career Best Fit</th><th>Mandatory Approval Check</th></tr></thead><tbody>
        <tr><td><strong>UGC-DEB Online Degree</strong></td><td>Live/recorded LMS + AI/remote proctored online exams</td><td>Working professionals seeking flexible MBA/MCA/BBA/BCA</td><td>Session-specific UGC-DEB entitlement + DEB-ID</td></tr>
        <tr><td><strong>UGC-DEB ODL (Distance)</strong></td><td>Self-learning modules + physical regional centre exams</td><td>Budget learners preferring offline test centres</td><td>Regional jurisdiction &amp; DEB-ID rules apply</td></tr>
        <tr><td><strong>Regular On-Campus</strong></td><td>Daily classroom/labs + campus placements</td><td>Recent Class 12/Grad students building peer networks &amp; internships</td><td>UGC + AICTE/NMC/BCI as applicable</td></tr>
      </tbody></table></div>

      <div class="filter-panel">
        <div class="filter-group"><label for="odSearch">Search University / Specialization</label><input type="text" id="odSearch" placeholder="e.g. Manipal, Amity, NMIMS, Analytics..."></div>
        <div class="filter-group"><label for="odLevel">Degree Level</label><select id="odLevel"><option value="">All Levels</option><option>UG</option><option>PG</option></select></div>
        <div class="filter-group"><label for="odCourse">Programme Focus</label><select id="odCourse"><option value="">All Online Programmes</option><option>MBA</option><option>BBA</option><option>BCA</option><option>MCA</option></select></div>
      </div>
      <div class="results-bar"><span id="odCount">Showing ${DATA.onlineUniversities.length} online degree providers</span><span>Verify active session entitlement on deb.ugc.ac.in</span></div>
      <div class="uni-partner-grid" id="odGrid">${DATA.onlineUniversities.map(u => `<article class="uni-partner-card"><div class="up-head"><h3>${esc(u.name)}</h3><span class="badge badge-sage">${esc(u.city)}</span></div><p style="font-size:.82rem;color:var(--muted)"><strong>Programmes:</strong> ${esc(u.programs)}</p><p style="font-size:.78rem;color:var(--muted)"><strong>Exam Mode:</strong> ${esc(u.examMode)}</p><div class="up-foot"><span class="up-fee">${esc(u.fee)}</span><a href="${esc(u.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Official Site ↗</a></div></article>`).join('')}</div>
      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Online Degrees FAQs</h2>${renderFaqsHtml(odFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/online-degrees.html' });

  // 2.13 about.html
  writeOut('about.html', renderPage({
    pageKey: 'about',
    slugPath: '/about.html',
    title: 'About Admission-360: Editorial Methodology, Team & Noida HQ',
    description: 'Read Admission-360’s fact-checking methodology, correction policy, Noida Extension Head Office details, and counselling leadership directory.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'About Us', href: 'about.html', url: '/about.html' }
    ],
    h1: 'About Admission-360: Student-First Educational Guidance',
    heroLead: 'Helping Indian students and families make budget-clear college calls backed by official portal data and clear disclosures.',
    heroPills: `<a href="reviews.html" class="ph-pill">Student Reviews →</a><a href="legal.html" class="ph-pill">Policies &amp; Refund Rules →</a><a href="contact.html" class="ph-pill">Contact Noida HQ →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Editorial Methodology, Source Hierarchy &amp; Correction Policy</h2>
        <p>Every guide on Admission-360 prioritises statutory sources first (<a href="https://www.nta.ac.in/" target="_blank" rel="noopener noreferrer">NTA</a>, <a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">MCC</a>, <a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">JoSAA</a>, <a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">UGC</a>, <a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">AICTE</a>, <a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer">NIRF</a>, official university websites &amp; foreign embassies). Spot an outdated fee or date? Report corrections anytime at <a href="mailto:hello@admission-360.com">hello@admission-360.com</a>.</p>
        <div class="aeo-meta"><a href="reviews.html">Read Moderated Student Feedback →</a><a href="blog/avoid-admission-counselling-scams-india/">Our Zero-Seat-Guarantee Ethics →</a></div>
      </div>
      <div class="section-header"><div><p class="section-eyebrow">People Behind Guidance</p><h2 class="section-title">Counselling &amp; Operations Team</h2><p class="section-sub">Verified individual academic credentials &amp; years-of-experience biographies are published strictly once confirmed internally.</p></div></div>
      <div class="team-grid" id="teamGrid">${DATA.team.map(m => `<article class="team-card"><div class="team-avatar">${esc(m.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</div><h3>${esc(m.name)}</h3><div class="team-role">${esc(m.role)}</div><p>${esc(m.bio)}</p></article>`).join('')}</div>
      <div class="section-header" style="margin-top:52px"><div><p class="section-eyebrow">Locations</p><h2 class="section-title">Verified Head Office &amp; Regional Support Hubs</h2></div></div>
      <div class="office-grid" id="officeGrid">${DATA.brand.regionalOffices.map(o => `<article class="office-card"><div style="display:flex;justify-content:space-between;align-items:center"><h3>${esc(o.city)}</h3><span class="badge badge-sage">${esc(o.badge)}</span></div><p><strong>Location:</strong> ${esc(o.address)}</p><p>${esc(o.focus)}</p></article>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/about.html' });

  // 2.14 contact.html
  const localBizSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'Admission-360',
    url: SITE_URL,
    telephone: '+91-7500803666',
    email: 'hello@admission-360.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'C-240, Golden I - Techzone IV, Noida Extension',
      addressLocality: 'Greater Noida',
      addressRegion: 'UP',
      postalCode: '201306',
      addressCountry: 'IN'
    }
  };
  writeOut('contact.html', renderPage({
    pageKey: 'contact',
    slugPath: '/contact.html',
    title: 'Contact Admission-360 Noida HQ & Helpline (+91 7500803666)',
    description: 'Reach Admission-360 Noida Extension HQ via phone (+91 7500803666), WhatsApp, or email (hello@admission-360.com) for 1-on-1 admission counselling.',
    schemas: [localBizSchema, faqJsonLd(DATA.faqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Contact Us', href: 'contact.html', url: '/contact.html' }
    ],
    h1: 'Contact Admission-360 Counselling Desk & Noida Head Office',
    heroLead: 'Call or WhatsApp our Noida desk directly for a straight shortlist check, fee math, and portal deadline dates.',
    mainHtml: `<section class="section"><div class="container">
      <div class="enquiry-band">
        <div class="enquiry-copy">
          <h2>Reach Our Counselling Helpline Directly</h2>
          <p>Before calling or visiting Noida Extension HQ, keep 4 details handy: <strong>(1) Class 12 stream &amp; %, (2) exam score/percentile, (3) state domicile/category, and (4) comfortable multi-year budget</strong>. Confirm visiting hours by phone before travelling.</p>
          <ul class="trust-list">
            <li><span class="tick">${ICONS.check}</span><span><strong>Phone:</strong> <a href="${esc(DATA.brand.phoneHref)}">${esc(DATA.brand.phone)}</a></span></li>
            <li><span class="tick">${ICONS.check}</span><span><strong>Email:</strong> <a href="${esc(DATA.brand.emailHref)}">${esc(DATA.brand.email)}</a></span></li>
            <li><span class="tick">${ICONS.check}</span><span><strong>Head Office:</strong> ${esc(DATA.brand.hq)}</span></li>
          </ul>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">
            <a href="${esc(DATA.brand.whatsappHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">${ICONS.wa} Message on WhatsApp</a>
            <a href="${esc(DATA.brand.phoneHref)}" class="btn btn-secondary btn-sm">${ICONS.phone} Call Helpline</a>
          </div>
        </div>
        <form class="enquiry-form" id="contactForm">
          <input type="text" name="_gotcha" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true">
          <div class="form-field"><label for="ctName">Student / Parent Name</label><input type="text" id="ctName" required placeholder="Full name"></div>
          <div class="form-field"><label for="ctPhone">Mobile Number</label><input type="tel" id="ctPhone" required placeholder="10-digit WhatsApp/mobile number"></div>
          <div class="form-field"><label for="ctEmail">Email <span class="opt">(optional)</span></label><input type="email" id="ctEmail" placeholder="you@example.com"></div>
          <div class="form-field"><label for="ctSourceTopic">Enquiring About (Topic / Source)</label><input type="text" id="ctSourceTopic" placeholder="e.g. Study in Germany / JEE Main / General"></div>
          <div class="form-field"><label for="ctTopic">Query Track</label><select id="ctTopic"><option>UG Admissions (B.Tech / BBA / BCA)</option><option>NEET UG / MBBS Counselling</option><option>MBA / PGDM Admissions</option><option>Online Degrees (UGC-DEB)</option><option>Study Abroad</option></select></div>
          <div class="form-field"><label for="ctMsg">Preferred Colleges / Exam Score</label><textarea id="ctMsg" rows="3" placeholder="Share Class 12 % / JEE / NEET / CAT status and budget range..."></textarea></div>
          <button type="submit" class="btn btn-primary btn-block">Prepare Counselling Request</button>
          <p class="consult-consent">Submitting follows our <a href="legal.html#privacy">Privacy Policy</a> &amp; <a href="legal.html#disclaimer">Disclaimer</a>.</p>
          <div id="contactStatus" style="margin-top:10px"></div>
        </form>
      </div>
      <div class="section-header" style="margin-top:48px"><div><p class="section-eyebrow">Offices &amp; Hubs</p><h2 class="section-title">Office Details &amp; Regional Support</h2></div></div>
      <div class="office-grid" id="contactOffices">${DATA.brand.regionalOffices.map(o => `<article class="office-card"><h3>${esc(o.city)}</h3><p>${esc(o.address)}</p><small style="color:var(--muted)">${esc(o.focus)}</small></article>`).join('')}</div>
      <div class="section-header" style="margin-top:48px"><div><p class="section-eyebrow">Common Questions</p><h2 class="section-title">Frequently Asked Questions</h2></div></div>
      <div class="faq-wrap" id="faqWrap">${DATA.faqs.map(f => `<div class="faq-item"><button class="faq-q" aria-expanded="false">${esc(f.q)} ${ICONS.chevDown}</button><div class="faq-a"><p>${esc(f.a)}</p></div></div>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/contact.html' });

  // 2.15 legal.html
  writeOut('legal.html', renderPage({
    pageKey: 'legal',
    slugPath: '/legal.html',
    title: 'Privacy, Terms, Refund Policy & Disclaimer | Admission-360',
    description: 'Read Admission-360 Privacy Policy, Terms of Use, Counselling Fee Refund Policy, Grievance Contact & Educational Guidance Disclaimer.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Legal & Policies', href: 'legal.html', url: '/legal.html' }
    ],
    h1: 'Privacy Policy, Terms of Use, Refund Rules & Disclaimers',
    heroLead: 'Full transparency on how student enquiry data is handled, counselling fee refund terms, and independent portal disclosures.',
    mainHtml: `<section class="section"><div class="container" style="max-width:860px">
      <div class="tabs" role="tablist" aria-label="Jump to policy section">
        <button class="tab active" data-legal-tab="privacy">Privacy Policy</button>
        <button class="tab" data-legal-tab="terms">Terms of Use</button>
        <button class="tab" data-legal-tab="refund">Refund Policy</button>
        <button class="tab" data-legal-tab="cookies">Cookies</button>
        <button class="tab" data-legal-tab="disclaimer">Disclaimer</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:22px">
        <article class="compare-shell" id="privacy"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">1. Privacy Policy, First-Party Analytics &amp; Data Rights</h2><p style="margin-bottom:10px">Admission-360 collects enquiry fields (name, mobile number, email, academic scores, and preferred study streams) strictly to respond to your counselling or shortlisting request. We never sell student contact records to third-party telemarketers.</p><p style="margin-bottom:10px">When hosted on our first-party application server, we record privacy-conscious usage metrics (pages opened, section visibility, approximate IP-based country/state/city without ever requesting browser GPS, referrer, and UTM campaign parameters) under your consent preference to measure guidance usefulness. Raw IP addresses are not retained long-term.</p><p style="margin-bottom:10px"><strong>Ollie Companion Privacy Guarantee:</strong> Ollie conversations remain completely private. We never save, log, or store complete chat messages, user questions, voice audio, or transcripts. With consent enabled, only anonymized, aggregated educational topic/course/exam/university counts are retained in our first-party database so we know which educational subjects students need better guides on.</p><p>You may withdraw analytics consent via your browser storage controls or request access, correction, or erasure of enquiry data anytime at <a href="mailto:hello@admission-360.com" style="color:var(--sapphire-deep);text-decoration:underline">hello@admission-360.com</a>.</p></article>
        <article class="compare-shell" id="terms"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">2. Terms of Use</h2><p style="margin-bottom:10px">Admission-360 is an independent educational guidance platform headquartered at C-240, Golden I - Techzone IV, Noida Extension, UP - 201306.</p><p>Final admission eligibility, cutoffs, scholarships, and seat allotments are determined exclusively by respective universities and statutory bodies (NTA, MCC, JoSAA, State CETs).</p></article>
        <article class="compare-shell" id="refund"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">3. Counselling Fee Refund &amp; Cancellation Policy</h2><p style="margin-bottom:10px">Written scope and payment invoices are shared prior to any paid counselling onboarding. Initial discovery consultations carry zero fee.</p><p>Any paid portal-assistance fee covers advisory hours, preference list preparation, and tracking work actually rendered. Specific cancellation/refund turnaround timelines and itemized deductions once preference work begins are stated in writing on every client invoice prior to payment.</p></article>
        <article class="compare-shell" id="cookies"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">4. Cookies &amp; Local Browser Storage</h2><p>This site uses minimal browser storage (localStorage / session state) solely for interactive document checklist ticks and compare-college state. Optional analytics runs only when configured via runtime config.</p></article>
        <article class="compare-shell" id="disclaimer"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">5. Educational Guidance &amp; Official Portal Disclaimer</h2><p>Admission-360 is NOT affiliated with NTA, MCC, JoSAA, CSAB, UGC, AICTE, NMC, or NIRF. Historical NEET/JEE cutoffs and tuition tables are compiled for guidance only; verify current Information Bulletins and university fee structures directly before submitting fees.</p></article>
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/legal.html' });

  console.log('✓ 15 root canonical pages built');
}

/* ============================================================
   3. GENERATE ALL 30 CLEAN-URL SUBPAGES
   ============================================================ */
function buildCleanSubpages() {
  // 3.1 8 Vertical Hubs (<dir>/index.html)
  for (const h of VERTICAL_HUBS) {
    const schemas = h.faqs ? [faqJsonLd(h.faqs)] : [];
    writeOut(`${h.dir}/index.html`, renderPage({
      base: '../',
      pageKey: h.pageKey,
      slugPath: `/${h.dir}/`,
      entityType: 'Admissions Guide',
      entityLabel: h.h1,
      title: h.title,
      description: h.description,
      schemas,
      breadcrumbs: h.breadcrumbs,
      h1: h.h1,
      heroLead: h.heroLead,
      heroPills: h.pills || '',
      mainHtml: h.mainHtml
    }), { indexable: true, slugPath: `/${h.dir}/` });
  }

  // 3.2 6 Deep College Profile Pages (colleges/<slug>/index.html)
  for (const slug of COLLEGE_DETAIL_SLUGS) {
    const { college: c, profile: p, title, description } = getCollegeDetailMeta(slug);
    const collegeSchema = {
      '@context': 'https://schema.org',
      '@type': 'CollegeOrUniversity',
      name: c.name,
      url: c.officialUrl,
      address: {
        '@type': 'PostalAddress',
        addressLocality: c.city,
        addressRegion: c.state,
        addressCountry: 'IN'
      }
    };
    const otherCompare = p.peerSlugs.map(ps => DATA.colleges.find(x => x.slug === ps)).filter(Boolean);
    const compareIds = [c.id, ...otherCompare.slice(0, 2).map(x => x.id)].join(',');

    writeOut(`colleges/${slug}/index.html`, renderPage({
      base: '../../',
      pageKey: 'college-detail',
      slugPath: `/colleges/${slug}/`,
      entityType: 'College',
      entityLabel: `College: ${c.name}`,
      title,
      description,
      ogImage: absImg(c.img),
      schemas: [collegeSchema, faqJsonLd(p.faqs)],
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Colleges', href: '../../colleges.html', url: '/colleges.html' },
        { name: c.name, href: './', url: `/colleges/${slug}/` }
      ],
      h1: `${c.name}, ${c.city}: Fees, Courses, Exams & Admission Guide`,
      heroLead: `${c.type} institution in ${c.city}, ${c.state} covering ${c.courses} via ${c.exams}.`,
      heroPills: `<span class="ph-pill">Annual Tuition: <strong>${esc(c.fees)}</strong></span><a href="../../compare-colleges/?ids=${esc(compareIds)}" class="ph-pill">Compare Peers →</a><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer" class="ph-pill">Official Website ↗</a>`,
      mainHtml: `<section class="section"><div class="container">
        <div class="aeo-box">
          <h2>Quick Facts &amp; Key Distinction: ${esc(c.name)}</h2>
          <p>${esc(p.overview)}</p>
          <p style="margin-top:8px"><strong>Important Note:</strong> ${esc(p.distinction)}</p>
          <div class="aeo-meta"><span>Last verified: ${esc(c.lastVerified)}</span><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer">Official University Portal ↗</a><a href="../../compare-colleges/#cost-calculator">Run 4-Year Total Cost Calculator →</a></div>
        </div>

        <div class="detail-facts">
          <div class="detail-fact-card"><label>Location</label><strong>${esc(c.city)}, ${esc(c.state)}</strong></div>
          <div class="detail-fact-card"><label>Institution Type</label><strong>${esc(c.type)} (${esc(c.degree)})</strong></div>
          <div class="detail-fact-card"><label>Indicative Annual Tuition</label><strong>${esc(c.fees)}</strong></div>
          <div class="detail-fact-card"><label>Approvals</label><strong>${esc(c.accreditation)}</strong></div>
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin:28px 0 12px">Courses Offered, Eligibility &amp; Accepted Exams</h2>
        <div class="data-table-wrap" style="margin-bottom:30px"><table class="data-table"><thead><tr><th>Programme Focus</th><th>Duration</th><th>Indicative Eligibility (Verify Official Prospectus)</th><th>Primary Entrance Routes</th></tr></thead><tbody>
          ${p.programmes.map(row => `<tr><td><strong>${esc(row[0])}</strong></td><td>${esc(row[1])}</td><td>${esc(row[2])}</td><td>${esc(row[3])}</td></tr>`).join('')}
        </tbody></table></div>

        <div class="compare-shell" style="margin-bottom:28px">
          <h2 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:10px">Fee Structure, Hostel &amp; Scholarships</h2>
          <p style="font-size:.92rem;line-height:1.7;margin-bottom:10px"><strong>Annual vs. Multi-Year Tuition &amp; Hostel:</strong> ${esc(p.feeAndHostelNote)}</p>
          <p style="font-size:.92rem;line-height:1.7;margin-bottom:16px"><strong>Scholarships &amp; Aid:</strong> ${esc(p.scholarshipNote)}</p>
          <h3 style="font-size:1rem;font-weight:800;margin-bottom:8px;color:var(--sapphire-deep)">Step-by-Step Admission Process</h3>
          <ol style="margin:0 0 18px 18px;line-height:1.7;font-size:.9rem;color:var(--midnight)">${p.admissionSteps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          <h3 style="font-size:1rem;font-weight:800;margin-bottom:8px;color:var(--sapphire-deep)">Things to Verify Before Paying Any Seat Deposit</h3>
          <ul style="margin:0 0 18px 18px;line-height:1.7;font-size:.9rem;color:var(--midnight)">${p.verificationChecks.map(v => `<li>${esc(v)}</li>`).join('')}</ul>
          <div style="display:flex;gap:12px;flex-wrap:wrap">
            <button class="btn btn-primary" data-open-consult data-consult-topic="${esc(c.stream)}" data-consult-note="Enquiry for ${esc(c.name)}">${esc(pickVariant(slug, [
              `Sort out ${c.short} with our desk`,
              `Check if ${c.short} fits your rank`,
              `Ask a counsellor about ${c.short}`
            ]))}</button>
            <button type="button" class="btn btn-secondary" data-compare-toggle="${esc(c.id)}">+ Add to Compare</button>
            <a href="../../compare-colleges/?ids=${esc(compareIds)}" class="btn btn-secondary">Compare Peers Side by Side →</a>
            <a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Verify on NIRF ↗</a>
          </div>
        </div>

        <div class="portal-grid" style="margin-bottom:36px">
          ${p.relatedLinks.map(([href, label]) => `<div class="portal-card"><strong>${esc(label)}</strong><span>Related guidance &amp; comparison cluster</span><a href="${esc(href)}">Explore →</a></div>`).join('')}
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">${esc(c.short)} Frequently Asked Questions</h2>
        ${renderFaqsHtml(p.faqs)}
      </div></section>`
    }), { indexable: true, slugPath: `/colleges/${slug}/` });
  }

  // 3.3 4 Course Hubs (courses/<slug>/index.html)
  for (const ch of COURSE_HUBS) {
    const matchingCols = DATA.colleges.filter(c => c.stream.includes(ch.collegesFilter)).slice(0, 3);
    const courseSchema = {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: ch.h1,
      description: ch.description,
      provider: { '@type': 'Organization', name: 'Admission-360', sameAs: SITE_URL }
    };
    writeOut(`courses/${ch.slug}/index.html`, renderPage({
      base: '../../',
      pageKey: 'course-detail',
      slugPath: `/courses/${ch.slug}/`,
      entityType: 'Course',
      entityLabel: `Course: ${ch.h1}`,
      title: ch.title,
      description: ch.description,
      schemas: [courseSchema, faqJsonLd(ch.faqs)],
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Courses', href: '../../courses.html', url: '/courses.html' },
        { name: ch.slug.toUpperCase(), href: './', url: `/courses/${ch.slug}/` }
      ],
      h1: ch.h1,
      heroLead: ch.heroLead,
      heroPills: `<a href="../../${esc(ch.relatedGuide.replace(/^\.\.\//, ''))}" class="ph-pill">Counselling Strategy →</a><a href="../../colleges.html?stream=${encodeURIComponent(ch.collegesFilter)}" class="ph-pill">Browse Colleges →</a><a href="../../scholarships-education-loans/" class="ph-pill">Scholarships &amp; Loans →</a>`,
      mainHtml: `<section class="section"><div class="container">
        <div class="aeo-box">
          <h2>Direct Answer</h2>
          <p>${esc(ch.directAnswer)}</p>
          <div class="aeo-meta"><span>Last updated: December 2026</span><a href="../../${esc(ch.relatedGuide.replace(/^\.\.\//, ''))}">Read Related Counselling Guide →</a><a href="../../resources.html#docChecklistApp">Document Checklist →</a></div>
        </div>
        <div class="detail-facts">
          <div class="detail-fact-card"><label>Minimum Eligibility</label><strong>${esc(ch.eligibility)}</strong></div>
          <div class="detail-fact-card"><label>Standard Duration</label><strong>${esc(ch.duration)}</strong></div>
          <div class="detail-fact-card"><label>Key Entrance Exams</label><strong>${esc(ch.exams)}</strong></div>
          <div class="detail-fact-card"><label>Indicative Annual Tuition</label><strong>${esc(ch.feeRange)}</strong></div>
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin:28px 0 12px">Degree &amp; Track Comparison Matrix</h2>
        <div class="data-table-wrap" style="margin-bottom:30px"><table class="data-table"><thead><tr>${ch.comparisonTable.headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>
          ${ch.comparisonTable.rows.map(r => `<tr>${r.map((cell, idx) => idx === 0 ? `<td><strong>${esc(cell)}</strong></td>` : `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}
        </tbody></table></div>

        <div class="checklist-grid" style="margin-bottom:32px">
          <div class="checklist-card"><h3>Curriculum &amp; Academic Progression</h3><ul>${ch.curriculumPhases.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>
          <div class="checklist-card"><h3>Specializations &amp; Mistakes to Avoid</h3><ul>${ch.specs.map(s => `<li><strong>Track:</strong> ${esc(s)}</li>`).join('')}${ch.mistakesToAvoid.map(m => `<li><strong>Avoid:</strong> ${esc(m)}</li>`).join('')}</ul></div>
        </div>

        <div class="compare-shell" style="margin-bottom:36px">
          <h2 style="font-family:var(--font-display);font-size:1.3rem;margin-bottom:8px">Career Opportunities &amp; Further Study</h2>
          <p style="font-size:.92rem;line-height:1.65;margin-bottom:14px">${esc(ch.careerPaths)}</p>
          <div class="portal-grid">${ch.officialSources.map(([lbl, u]) => `<div class="portal-card"><strong>${esc(lbl)}</strong><span>Official statutory source</span><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Verify Rules ↗</a></div>`).join('')}</div>
        </div>

        ${matchingCols.length ? `<div class="section-header"><div><p class="section-eyebrow">Explore Colleges</p><h2 class="section-title">Featured Institutions to Compare</h2></div></div><div class="college-grid" style="margin-bottom:44px">${matchingCols.map(c => renderCollegeCardHtml(c, '../../')).join('')}</div>` : ''}

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Course FAQs</h2>
        ${renderFaqsHtml(ch.faqs)}
      </div></section>`
    }), { indexable: true, slugPath: `/courses/${ch.slug}/` });
  }

  // 3.4 All 30 Study Abroad Country Guides (study-abroad/<slug>/index.html)
  for (const sa of ALL_COUNTRIES_30) {
    const primaryIntake = sa.intakes.split('·')[0].trim();
    const customHeroHtml = `<section class="sa-hero">
      <img src="../../assets/img/countries/${esc(sa.image)}" alt="${esc(sa.imageAlt)}" class="sa-hero-bg" loading="eager" fetchpriority="high" decoding="async">
      <div class="sa-hero-scrim" aria-hidden="true"></div>
      <div class="container sa-hero-inner">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="../../index.html">Home</a><span>/</span>
          <a href="../../study-abroad.html">Study Abroad</a><span>/</span>
          <span aria-current="page">${esc(sa.name)}</span>
        </nav>
        <div class="sa-hero-grid">
          <div class="sa-hero-copy">
            <div class="sa-flag-badge">${esc(sa.region)} · Study Abroad Guide</div>
            <h1>${esc(sa.h1)}</h1>
            <p>${esc(sa.heroLead)}</p>
            <div class="page-hero-pills">
              <a href="${esc(sa.visaUrl)}" target="_blank" rel="noopener noreferrer" class="ph-pill">Official Visa Source ↗</a>
              <a href="#saInlineFormBox" class="ph-pill">Get Free ${esc(sa.name)} Shortlist ↓</a>
              <button type="button" class="ph-pill" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${esc(sa.name)}">Book 1-on-1 Session</button>
            </div>
          </div>
          <div class="sa-hero-stats">
            <div class="sa-stat-card"><small>Higher Ed Hub</small><strong>${esc(sa.stats.universities)}</strong></div>
            <div class="sa-stat-card"><small>Post-Study Stay</small><strong>${esc(sa.stats.permit)}</strong></div>
            <div class="sa-stat-card"><small>Primary Intakes</small><strong>${esc(primaryIntake)}</strong></div>
            <div class="sa-stat-card"><small>Region Hub</small><strong>${esc(sa.region)}</strong></div>
          </div>
        </div>
      </div>
    </section>`;

    writeOut(`study-abroad/${sa.slug}/index.html`, renderPage({
      base: '../../',
      pageKey: 'country-detail',
      slugPath: `/study-abroad/${sa.slug}/`,
      entityType: 'Study Abroad',
      entityLabel: `Study in ${sa.name}`,
      ogImage: `${SITE_URL}/assets/img/countries/${sa.image}`,
      title: sa.title,
      description: sa.metaDescription,
      schemas: [faqJsonLd(sa.faqs)],
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Study Abroad', href: '../../study-abroad.html', url: '/study-abroad.html' },
        { name: sa.name, href: './', url: `/study-abroad/${sa.slug}/` }
      ],
      customHeroHtml,
      mainHtml: `<section class="section"><div class="container">
        <div class="aeo-box">
          <h2>Direct Summary: Studying in ${esc(sa.name)} (2026–27 Overview)</h2>
          <p>${esc(sa.directAnswer)}</p>
          <div class="aeo-meta"><span>Verified Dec 2026 — Re-check thresholds on official government portals</span><a href="${esc(sa.visaUrl)}" target="_blank" rel="noopener noreferrer">Official Immigration Portal ↗</a><a href="../../scholarships-education-loans/">Education Loans &amp; Forex Guide →</a></div>
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.5rem;margin-bottom:14px">Why Choose ${esc(sa.name)} for Higher Education?</h2>
        <div class="sa-reasons-grid">
          ${sa.reasons.map((r, i) => `<article class="sa-reason-card"><div class="sa-reason-num">${i + 1}</div><p>${esc(r)}</p></article>`).join('')}
        </div>

        <div class="sa-inline-cta" id="saInlineFormBox">
          <div class="sa-inline-cta-copy">
            <span class="badge badge-sky" style="margin-bottom:10px">Personalized Abroad Desk</span>
            <h2>Get Your ${esc(sa.name)} University Shortlist &amp; Visa Checklist</h2>
            <p>Share your degree level and target intake. Our Study Abroad team logs your exact interest topic (<strong>Study in ${esc(sa.name)}</strong>) so a counsellor responds with relevant university tiers, SOP structure, and financial proof rules.</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button type="button" class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${esc(sa.name)}">Open Full Enquiry Modal</button>
              <a href="../../contact.html?source=${encodeURIComponent(`Study in ${sa.name}`)}&amp;category=Study%20Abroad" class="btn btn-secondary btn-sm" style="background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.28)">Contact Desk with Topic →</a>
            </div>
          </div>
          <form class="sa-inline-cta-form" id="saInlineForm">
            <input type="text" name="_gotcha" class="sr-only" tabindex="-1" autocomplete="off" aria-hidden="true">
            <input type="hidden" id="saSourceTopic" value="Study in ${esc(sa.name)}">
            <div class="consult-source-pill" style="margin-bottom:12px">Enquiring About: <strong>Study in ${esc(sa.name)}</strong></div>
            <div class="form-field"><label for="saName">Student Name</label><input type="text" id="saName" required placeholder="Full name"></div>
            <div class="form-field"><label for="saPhone">WhatsApp / Mobile Number</label><input type="tel" id="saPhone" required placeholder="10-digit Indian mobile number"></div>
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
              <div class="form-field"><label for="saLevel">Target Degree</label><select id="saLevel"><option>Master’s / MS / MBA</option><option>Bachelor’s / UG</option><option>PhD / Research</option><option>Diploma / Pathway</option></select></div>
              <div class="form-field"><label for="saIntake">Preferred Intake</label><select id="saIntake"><option>${esc(primaryIntake)} 2027</option><option>Autumn / Sep 2027</option><option>Spring / Jan–Feb 2027</option><option>Flexible / Exploring</option></select></div>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Request ${esc(sa.name)} Callback →</button>
            <div id="saInlineStatus" style="margin-top:8px"></div>
          </form>
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Leading Universities &amp; Study Hubs in ${esc(sa.name)}</h2>
        <div class="sa-uni-grid">
          ${sa.topUniversities.map(u => `<div class="sa-uni-card"><span>Highlighted Institution</span><strong>${esc(u)}</strong></div>`).join('')}
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Costs, Intakes, Requirements &amp; Visa Rules</h2>
        <div class="data-table-wrap" style="margin-bottom:28px"><table class="data-table"><thead><tr><th>Planning Factor</th><th>Verified Guidance / Threshold</th></tr></thead><tbody>
          <tr><td>Indicative Annual Tuition</td><td>${esc(sa.tuition)}</td></tr>
          <tr><td>Living &amp; Statutory Financial Proof</td><td>${esc(sa.living)}</td></tr>
          <tr><td>Visa, Insurance &amp; Extra Fees</td><td>${esc(sa.visaCostNote)}</td></tr>
          <tr><td>Language &amp; Entrance Tests</td><td>${esc(sa.tests)}</td></tr>
          <tr><td>Primary Intakes</td><td>${esc(sa.intakes)}</td></tr>
          <tr><td>Part-Time &amp; Post-Study Work Rules</td><td>${esc(sa.workNote)}</td></tr>
        </tbody></table></div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Living Essentials &amp; Student Lifestyle in ${esc(sa.name)}</h2>
        <div class="sa-living-grid">
          ${sa.livingInfo.map(li => `<article class="sa-living-card"><h3>${esc(li.title)}</h3><p>${esc(li.content)}</p></article>`).join('')}
        </div>
        <ul class="sa-life-list">
          ${sa.studentLife.map(st => `<li>${esc(st)}</li>`).join('')}
        </ul>

        <div class="checklist-grid" style="margin-bottom:32px">
          <div class="checklist-card">
            <h3>Education System, Funding &amp; Risks</h3>
            <p style="font-size:.88rem;line-height:1.65;color:var(--midnight)">${esc(sa.educationSystem)}</p>
            <p style="font-size:.86rem;line-height:1.6;color:var(--muted)"><strong>Entry Requirements Check:</strong> ${esc(sa.requirements.join(' · '))}</p>
            <p style="font-size:.86rem;line-height:1.6;color:var(--muted)"><strong>Funding &amp; Work Context:</strong> ${esc(sa.scholarshipsAndWork)}</p>
            <p style="font-size:.86rem;line-height:1.6;color:var(--muted)"><strong>Key Risks to Prepare For:</strong> ${esc(sa.challenges)}</p>
          </div>
          <div class="checklist-card"><h3>12-Month Step-by-Step Timeline</h3><ul>${sa.timeline12m.map(step => `<li>${esc(step)}</li>`).join('')}</ul></div>
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.4rem;margin-bottom:12px">Official ${esc(sa.name)} Government &amp; University Portals</h2>
        <div class="portal-grid" style="margin-bottom:36px">
          ${sa.officialSources.map(([lbl, u]) => `<div class="portal-card"><strong>${esc(lbl)}</strong><span>Official government / university portal</span><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open Official Site ↗</a></div>`).join('')}
        </div>

        <div class="cta-banner" style="margin-bottom:36px">
          <div><h2>${esc(pickVariant(sa.slug, [
            `Stacking up other countries next to ${sa.name}?`,
            `Not locked on ${sa.name} yet? Compare peers.`,
            `Weighing ${sa.name} against nearby intakes?`
          ]))}</h2><p>Check out sibling guides (${sa.peers.map(p => `<a href="../${esc(p)}/" style="color:var(--sky);text-decoration:underline">${esc(p.toUpperCase())}</a>`).join(' · ')}) or browse all <a href="../../study-abroad.html" style="color:var(--sky);text-decoration:underline">30 Country Guides →</a></p></div>
          <button type="button" class="btn btn-primary" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Shortlist ${esc(sa.name)}">${esc(pickVariant(sa.slug + '_btn', [
            `Sanity-check ${sa.name} plan`,
            `Chat about ${sa.name} intakes`,
            `Compare ${sa.name} budgets`
          ]))}</button>
        </div>

        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Study in ${esc(sa.name)} FAQs</h2>
        ${renderFaqsHtml(sa.faqs)}
      </div></section>`
    }), { indexable: true, slugPath: `/study-abroad/${sa.slug}/` });
  }

  // 3.5 7 Standalone Blog Articles (blog/<slug>/index.html)
  for (const b of BLOG_PAGES) {
    const blogMeta = DATA.blogs.find(x => x.slug === b.slug);
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: b.h1,
      description: b.description,
      datePublished: b.date,
      dateModified: b.updated,
      image: absImg(blogMeta?.img),
      author: { '@type': 'Person', name: 'Dev Chitransh', url: `${SITE_URL}/about.html` },
      publisher: { '@type': 'Organization', name: 'Admission-360', url: SITE_URL },
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/blog/${b.slug}/` }
    };
    const related = DATA.blogs.filter(x => x.slug !== b.slug).slice(0, 3);
    const mainHtml = `<section class="section"><div class="container">
      <div class="article-shell">
        <article class="article-main">
          ${b.body}
          <h2 id="faqs">Frequently Asked Questions</h2>
          ${renderFaqsHtml(b.faqs)}
          <div class="source-box">
            <strong>Official Reference Portals</strong>
            <ul>${b.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></li>`).join('')}</ul>
          </div>
          <div class="author-card">
            <div class="author-avatar">DC</div>
            <div><strong>Written &amp; Maintained by Dev Chitransh</strong><p>Counselling &amp; Editorial Operations Lead, Admission-360 · Updated ${esc(b.updated)} · Report corrections to <a href="mailto:hello@admission-360.com" style="color:var(--sapphire-deep);text-decoration:underline">hello@admission-360.com</a> · <a href="../../about.html" style="color:var(--sapphire-deep);text-decoration:underline">Editorial Policy →</a></p></div>
          </div>
          <div class="section-header" style="margin-top:40px"><div><h2 class="section-title" style="font-size:1.45rem">Related Admission Guides</h2></div></div>
          <div class="portal-grid">${related.map(r => `<div class="portal-card"><strong>${esc(r.title)}</strong><span>${esc(r.cat)} · ${esc(r.read)}</span><a href="../${esc(r.slug)}/">Read Guide →</a></div>`).join('')}</div>
        </article>
        <aside class="article-aside">
          <div class="article-toc">
            <h3>On This Guide</h3>
            ${b.toc.map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`).join('')}
          </div>
          <div class="compare-shell">
            ${(() => {
              const card = pickVariant(b.slug, [
                { h: 'Stuck mid-read?', p: 'Get a 15-min shortlist check, fee math breakdown, and realistic backups from our desk.', b: 'Get a Free Shortlist Call' },
                { h: 'Want a second opinion?', p: 'Talk to our Noida counsellors for cutoff reality checks and choice-filling order help.', b: 'Chat With a Counsellor' },
                { h: 'Too many conflicting numbers?', p: 'Let us compare your exam score, budget, and total fees side by side on a quick call.', b: 'Sort My Options Free' },
                { h: 'Still unsure what fits your score?', p: 'Skip the guesswork. Our team walks you through fees, forms, and safe backup colleges.', b: 'Book 1-on-1 Sanity Check' }
              ]);
              return `<h3 style="font-family:var(--font-display);font-size:1.15rem;margin-bottom:8px">${esc(card.h)}</h3>
            <p style="font-size:.84rem;color:var(--muted);line-height:1.55;margin-bottom:14px">${esc(card.p)}</p>
            <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-note="Guide: ${esc(b.slug)}">${esc(card.b)}</button>`;
            })()}
            <a href="${esc(DATA.brand.whatsappHref)}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm btn-block" style="margin-top:8px">${ICONS.wa} Ask on WhatsApp</a>
          </div>
        </aside>
      </div>
    </div></section>`;

    writeOut(`blog/${b.slug}/index.html`, renderPage({
      base: '../../',
      pageKey: 'blog-post',
      slugPath: `/blog/${b.slug}/`,
      title: b.title,
      description: b.description,
      ogType: 'article',
      ogImage: absImg(blogMeta?.img),
      schemas: [articleSchema, faqJsonLd(b.faqs)],
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Blog & Guides', href: '../../blog.html', url: '/blog.html' },
        { name: b.cat, href: './', url: `/blog/${b.slug}/` }
      ],
      h1: b.h1,
      heroLead: b.heroLead,
      heroPills: `<span class="ph-pill">${esc(b.cat)}</span><span class="ph-pill">${esc(b.read)}</span><span class="ph-pill">Updated: December 2026</span>`,
      mainHtml
    }), { indexable: true, slugPath: `/blog/${b.slug}/` });
  }

  const subCount = VERTICAL_HUBS.length + COLLEGE_DETAIL_SLUGS.length + COURSE_HUBS.length + ALL_COUNTRIES_30.length + BLOG_PAGES.length;
  console.log(`✓ ${subCount} clean-URL subpages built`);
}

/* ============================================================
   4. 404, ROBOTS.TXT, SITEMAP.XML, REDIRECT CONFIGS
   ============================================================ */
function buildInfraFiles() {
  writeOut('404.html', renderPage({
    base: '/',
    pageKey: 'not-found',
    slugPath: '/404.html',
    robots: 'noindex, follow',
    title: 'Page Not Found (404) | Admission-360',
    description: 'The page you are looking for moved or does not exist. Explore colleges, courses, entrance exams, and NEET/JoSAA counselling on Admission-360.',
    breadcrumbs: [{ name: 'Home', href: '/index.html', url: '/index.html' }, { name: '404 Not Found', href: '/404.html', url: '/404.html' }],
    h1: 'Wrong Turn — Page Not Found (404)',
    heroLead: 'Looks like that link moved or had a typo. No stress, jump straight back into the verified directories below.',
    mainHtml: `<section class="section"><div class="container">
      <div class="portal-grid">
        <div class="portal-card"><strong>Homepage</strong><span>Return to Admission-360 search &amp; overview</span><a href="/index.html">Go to Homepage →</a></div>
        <div class="portal-card"><strong>Colleges Directory</strong><span>Filter ${DATA.colleges.length} colleges &amp; compare fees</span><a href="/colleges.html">Browse Colleges →</a></div>
        <div class="portal-card"><strong>Courses After 12th</strong><span>B.Tech, MBA, MBBS, Law &amp; BBA/BCA guides</span><a href="/courses.html">Explore Courses →</a></div>
        <div class="portal-card"><strong>Counselling &amp; Pricing</strong><span>JoSAA, UPTAC, CUET &amp; NEET guidance</span><a href="/admissions.html">View Admissions →</a></div>
        <div class="portal-card"><strong>Admission Blog</strong><span>Cutoff, fraud-safety &amp; round guides</span><a href="/blog.html">Read Guides →</a></div>
        <div class="portal-card"><strong>Contact Noida HQ</strong><span>Call +91 7500803666 or message Desk</span><a href="/contact.html">Contact Us →</a></div>
      </div>
      <script>(function(){if(location.pathname.indexOf('/admission-360-UI/')===0){var p='/admission-360-UI';document.querySelectorAll('link[href^="/"],a[href^="/"]').forEach(function(el){var h=el.getAttribute('href');if(h&&h.indexOf(p)!==0)el.setAttribute('href',p+h);});document.querySelectorAll('img[src^="/"],script[src^="/"]').forEach(function(el){var s=el.getAttribute('src');if(s&&s.indexOf(p)!==0)el.setAttribute('src',p+s);});}})();</script>
    </div></section>`
  }), { indexable: false });

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /archive/
Disallow: /scripts/
Disallow: /superadmin/

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

  const uniqueUrls = [...new Set(canonicalUrls)];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueUrls.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${TODAY}</lastmod>\n  </url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

  const redirects = `/services.html /admissions.html 301
/services /admissions.html 301
/new-adm-page.html /index.html 301
/* /404.html 404
`;
  fs.writeFileSync(path.join(ROOT, '_redirects'), redirects, 'utf8');

  const htaccess = `RewriteEngine On
RewriteRule ^services\\.html$ /admissions.html [R=301,L]
RewriteRule ^new-adm-page\\.html$ /index.html [R=301,L]
ErrorDocument 404 /404.html
`;
  fs.writeFileSync(path.join(ROOT, '.htaccess'), htaccess, 'utf8');

  console.log(`✓ Infra files built (404.html, robots.txt, sitemap.xml with ${uniqueUrls.length} URLs, _redirects, .htaccess)`);
}

function parseFeeNoteAmount(noteText) {
  const m = String(noteText || '').match(/₹\s?([\d,]+)\s*(?:\/\s*yr|per\s*year|total|in\s*total|lakh)/i);
  if (!m) return null;
  const raw = m[1].replace(/,/g, '');
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return null;
  return /lakh/i.test(m[0]) ? Math.round(n * 100000) : Math.round(n);
}

function buildStatutorySummary(c) {
  const acc = String(c.accreditation || '');
  const stream = String(c.stream || '');
  const type = String(c.type || '');
  const ugc = /ugc|deemed|state university|central university|institute of national importance|iit act|aiims act|iim act/i.test(acc) || /deemed/i.test(type)
    ? (acc.match(/UGC[^·]*/i)?.[0]?.trim() || 'Listed / Recognized (verify active status on ugc.gov.in)')
    : (/affiliated/i.test(acc) ? 'Operates via affiliating university under UGC norms' : 'Verify on ugc.gov.in / institutional Act');

  const isTechOrMgmt = /engineering|management|computer|pharmacy/i.test(stream) && !/iit|iim/i.test(`${c.id} ${c.name}`);
  const aicte = /aicte/i.test(acc)
    ? 'AICTE approved noted — verify current academic session intake on aicte-india.org'
    : (isTechOrMgmt ? 'Not specified / Verify applicability on aicte-india.org (Autonomous Universities follow UGC norms)' : 'Not applicable / Statutory University or INI Act');

  const council = /medical|mbbs/i.test(stream)
    ? (/nmc/i.test(acc) ? 'NMC approved medical seats (verify on nmc.org.in)' : 'Check NMC seat matrix on nmc.org.in')
    : (/law/i.test(stream)
      ? (/bci/i.test(acc) ? 'Bar Council of India (BCI) approval noted' : 'Verify BCI recognition on barcouncilofindia.org')
      : (/pharmacy/i.test(stream) ? 'Verify PCI approval on pci.nic.in' : 'Standard UGC / AICTE statutory purview'));

  const naac = acc.match(/NAAC[^·]*/i)?.[0]?.trim() || 'Check active NAAC grade/cycle on naac.gov.in';
  return { ugc, aicte, naac, council, raw: acc || 'Verify statutory approvals directly on official portals.' };
}

function buildCompareBundle() {
  const rankingLookup = new Map();
  for (const [category, rows] of Object.entries(DATA.rankingsByStream || {})) {
    for (const r of rows || []) {
      if (!r?.id) continue;
      if (!rankingLookup.has(r.id)) rankingLookup.set(r.id, []);
      rankingLookup.get(r.id).push({
        category,
        rank: r.rank,
        score: typeof r.score === 'number' ? r.score : null,
        scoreText: r.scoreText || '',
        year: 2025,
        sourceUrl: 'https://www.nirfindia.org/'
      });
    }
  }

  const records = DATA.colleges.map(c => {
    const profile = c.slug ? (COLLEGE_PROFILES[c.slug] || null) : null;
    const nirfRanks = rankingLookup.get(c.id) || [];
    const statutory = buildStatutorySummary(c);

    // Explicitly flag any fee divergence between directory figure and detailed campus profile note
    const noteAmt = profile ? parseFeeNoteAmount(profile.feeAndHostelNote) : null;
    let feeDiscrepancyNote = '';
    if (noteAmt && c.feeNum && Math.abs(noteAmt - c.feeNum) / Math.max(c.feeNum, 1) > 0.08 && !/total|lakh/i.test(profile.feeAndHostelNote.slice(0, 120))) {
      feeDiscrepancyNote = `Source note difference flagged: Directory lists ${c.fees}, while campus profile benchmark cites ₹${noteAmt.toLocaleString('en-IN')} depending on branch/intake year — confirm exact 2026–27 fee schedule on ${c.officialUrl}`;
    } else if (noteAmt && c.feeNum && /Starts|around/i.test(profile?.feeAndHostelNote || '') && Math.abs(noteAmt - c.feeNum) / Math.max(c.feeNum, 1) > 0.08) {
      feeDiscrepancyNote = `Fee range variance: Directory shows ${c.fees} while programme note cites ₹${noteAmt.toLocaleString('en-IN')}/yr — verify exact branch/category schedule on official portal.`;
    }

    const isTotalSubsidized = /total/i.test(c.fees) && c.id === 'aiimsd';
    const isInclusiveResidential = /inclusive of tuition, facilities & mandatory campus housing/i.test(c.fees);
    const feeBasis = isTotalSubsidized
      ? 'total_subsidized_course'
      : (isInclusiveResidential ? 'annual_inclusive_residential' : 'annual_tuition');

    const matchedExams = (DATA.exams || [])
      .filter(ex => {
        const keyTok = ex.name.split(/\s+/)[0].toLowerCase();
        return c.exams.toLowerCase().includes(keyTok) || c.exams.toLowerCase().includes(ex.id.toLowerCase());
      })
      .map(ex => ({
        name: ex.name,
        calendarNote: ex.date,
        officialUrl: ex.officialUrl
      }));

    const affiliation = (c.accreditation || '').match(/[^·]*affiliated[^·]*/i)?.[0]?.trim()
      || (/deemed|autonomous/i.test(c.type) ? `${c.type} University (Degree-awarding)` : 'Institutional / Statutory University Governance');

    return {
      id: c.id,
      slug: c.slug || '',
      profileUrl: c.slug ? `colleges/${c.slug}/` : '',
      basic: {
        name: c.name,
        short: c.short,
        type: c.type,
        city: c.city,
        state: c.state,
        regionCluster: c.regionCluster || c.state,
        est: c.est || null,
        affiliation,
        officialUrl: c.officialUrl,
        admissionsUrl: c.admissionsUrl || c.officialUrl,
        campusSummary: profile?.overview || `${c.type} institution in ${c.city}, ${c.state} offering ${c.courses}. Detailed campus facility specs are not published in our directory — verify directly on ${c.officialUrl}.`
      },
      programmes: {
        stream: c.stream,
        degreeLevel: c.degree,
        catalogueSummary: c.courses,
        mode: 'Full-Time On-Campus (check institutional portal for specific specializations)',
        structured: profile?.programmes || null,
        distinctionNote: profile?.distinction || ''
      },
      fees: {
        annualDisplay: c.fees,
        totalDisplay: c.totalFee || 'Information currently unavailable — confirm total multi-year outlay on official portal.',
        feeNum: typeof c.feeNum === 'number' ? c.feeNum : null,
        feeBasis,
        hostelAndEscalationNote: profile?.feeAndHostelNote || (isInclusiveResidential ? 'Mandatory residential/dining charges included in published annual fee (verify breakup).' : 'Hostel, mess, caution deposit & annual escalation billed separately — Information currently unavailable in directory; verify on official portal.'),
        scholarshipNote: profile?.scholarshipNote || 'Central NSP / State Domicile & institutional merit schemes may apply — confirm exact CGPA/income rules on official portal.',
        discrepancyNote: feeDiscrepancyNote
      },
      accreditation: {
        summary: statutory.raw,
        ugcStatus: statutory.ugc,
        aicteStatus: statutory.aicte,
        naacStatus: statutory.naac,
        councilApproval: statutory.council,
        nirf2025Display: c.nirf2025 || 'Information currently unavailable',
        nirfRanks
      },
      placements: {
        placementRatePct: null,
        medianSalaryLpa: null,
        averageSalaryLpa: null,
        highestSalaryLpa: null,
        topRecruiters: null,
        internshipNote: null,
        reportYear: null,
        statusNote: 'Audited branch-wise median salary, placement %, and batch size are not stored inside our directory (to avoid unverified claims). Inspect official NIRF Institutional Data PDFs (nirfindia.org) for 3-year audited median outcomes.'
      },
      infrastructure: {
        campusSummary: profile?.overview || null,
        labsAndLibrary: null,
        hostelAvailability: profile?.feeAndHostelNote ? 'Campus hostel noted in fee structure (verify room types & seat priority on official portal)' : null,
        sportsAndSupport: null,
        statusNote: 'Verified itemized facility metrics (labs, library volumes, sports, transport) are currently unavailable in our directory — check official institutional website or campus visit notices.'
      },
      admissions: {
        acceptedExams: c.exams,
        examCalendars: matchedExams,
        admissionSteps: profile?.admissionSteps || null,
        verificationChecks: profile?.verificationChecks || [
          `Confirm active 2026–27 fee breakup and hostel schedule on ${c.officialUrl}`,
          'Verify active statutory recognition on ugc.gov.in / aicte-india.org / nmc.org.in before fee deposit',
          'Check audited 3-year graduation & median salary outcomes on nirfindia.org'
        ],
        deadlineNote: 'Institutional application deadlines change round-by-round — confirm live dates on official admissions portal (see linked national NTA/counselling windows where published).'
      },
      provenance: {
        verificationStatus: c.verificationStatus || 'REQUIRES OFFICIAL VERIFICATION',
        sourceUrl: c.sourceUrl || c.officialUrl,
        lastVerified: c.lastVerified || 'December 2026',
        academicCycle: '2026–27 (Indicative)'
      }
    };
  });

  const outPath = path.join(ROOT, 'assets/data/compare-profiles.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({
    generatedAt: TODAY,
    total: records.length,
    methodologyNote: 'All facts originate from Admission-360 source-verified datasets (VERIFIED_COLLEGES, COLLEGE_PROFILES, NIRF 2025 rankings, NTA exam calendars). Missing placement or campus facility metrics are explicitly returned as null rather than fabricated.',
    colleges: records
  }, null, 2), 'utf8');
  console.log(`✓ Built assets/data/compare-profiles.json (${records.length} normalized comparison records)`);
}

function buildWebsiteRouteIndex() {
  const routes = [];
  const pushRoute = (url, spec) => {
    const cleanUrl = String(url || '').replace(/^\/+/, '');
    const diskRel = cleanUrl === '' || cleanUrl.endsWith('/') ? `${cleanUrl}index.html` : cleanUrl;
    if (!fs.existsSync(path.join(ROOT, diskRel))) return;
    routes.push({
      url: cleanUrl || 'index.html',
      title: spec.title,
      category: spec.category,
      topics: spec.topics || [],
      courses: spec.courses || [],
      exams: spec.exams || [],
      universities: spec.universities || [],
      locations: spec.locations || [],
      keywords: spec.keywords || [],
      summary: spec.summary || '',
      lastUpdated: spec.lastUpdated || TODAY
    });
  };

  pushRoute('colleges.html', {
    title: 'Colleges & Universities Directory (53 Verified Institutions)',
    category: 'Directory',
    topics: ['college_admissions', 'college_info', 'fees_scholarships'],
    courses: ['B.Tech', 'MBA', 'MBBS', 'BBA', 'BCA', 'Law'],
    exams: ['JEE Main', 'NEET UG', 'CUET', 'CAT', 'CLAT'],
    keywords: ['colleges in india', 'delhi ncr colleges', 'bangalore', 'pune', 'fees', 'filters'],
    summary: `Filter ${DATA.colleges.length} Indian institutions by city, stream, degree level, ownership type, and annual tuition.`
  });
  pushRoute('courses.html', {
    title: 'Courses After 10th, 12th & Graduation + Stream Matcher',
    category: 'Courses',
    topics: ['course_info', 'career_guidance', 'eligibility', 'course_comparison'],
    courses: ['B.Tech', 'BBA', 'BCA', 'B.Com', 'BA', 'B.Sc', 'MBA', 'MBBS', 'Law', 'Polytechnic'],
    keywords: ['after 12th', 'after 10th', 'stream matcher', 'non maths', 'career options'],
    summary: `Compare ${DATA.programmes.length} courses on eligibility, duration, accepted exams, and indicative fees.`
  });
  pushRoute('exams.html', {
    title: 'Entrance Exams 2026–27 & 2027–28 Official Calendar',
    category: 'Exams',
    topics: ['entrance_exam', 'eligibility', 'govt_exams'],
    exams: (DATA.exams || []).map(e => e.name),
    keywords: ['jee main', 'jee advanced', 'neet', 'cuet', 'cat', 'clat', 'gate', 'bitsat', 'dates'],
    summary: `Verified national and state entrance test schedules across ${DATA.exams.length} examinations.`
  });
  pushRoute('compare-colleges/', {
    title: 'Compare Colleges Side by Side & 4-Year Cost Calculator',
    category: 'Tool',
    topics: ['college_comparison', 'fees_scholarships', 'placements_outcomes'],
    courses: ['B.Tech', 'MBA', 'MBBS', 'BBA', 'Law'],
    keywords: ['compare', 'vs', 'difference', '4-year cost', 'hostel fee'],
    summary: 'Side-by-side 7-factor comparison across 53 institutions with discrepancy checks and Cost Calculator.'
  });
  pushRoute('online-degrees.html', {
    title: 'UGC-DEB Online MBA, BBA, BCA & MCA Universities',
    category: 'Online Degrees',
    topics: ['course_info', 'college_info', 'accreditation'],
    courses: ['Online MBA', 'Online BBA', 'Online BCA', 'Online MCA'],
    keywords: ['online mba', 'online bba', 'online bca', 'ugc deb', 'deb id', 'working professionals'],
    summary: `Verify UGC-DEB entitled online universities (${(DATA.onlineUniversities || []).length} listed providers) and DEB-ID rules.`
  });
  pushRoute('scholarships-education-loans/', {
    title: 'Scholarships & Education Loans (NSP, PM-Vidyalaxmi & TFWS)',
    category: 'Scholarships & Aid',
    topics: ['fees_scholarships', 'eligibility'],
    keywords: ['scholarship', 'nsp', 'vidyalaxmi', 'education loan', 'tfws', 'fee waiver', 'chhatravritti'],
    summary: 'Central NSP schemes, state TFWS fee waivers, and Vidya Lakshmi collateral-free education loan norms.'
  });
  pushRoute('neet-guidance.html', {
    title: 'NEET UG Counselling, Cutoffs & MCC AIQ vs State Quota',
    category: 'Exams & Counselling',
    topics: ['entrance_exam', 'admission_process', 'fees_scholarships'],
    courses: ['MBBS', 'BDS', 'BAMS', 'BHMS'],
    exams: ['NEET UG', 'NEET PG'],
    keywords: ['neet', 'mbbs', 'aiims', 'mcc', 'state quota', 'cutoff'],
    summary: 'MCC 15% AIQ, AIIMS/JIPMER, Deemed universities, and 85% State Quota NEET UG counselling guidance.'
  });
  pushRoute('engineering-counselling/', {
    title: 'Engineering Counselling: JoSAA, CSAB & UPTAC (IITs, NITs, IIITs)',
    category: 'Exams & Counselling',
    topics: ['entrance_exam', 'admission_process', 'college_info'],
    courses: ['B.Tech', 'M.Tech'],
    exams: ['JEE Main', 'JEE Advanced', 'UPTAC'],
    universities: ['IIT', 'NIT', 'IIIT'],
    keywords: ['iit', 'nit', 'josaa', 'csab', 'uptac', 'jee main', 'jee advanced', 'cse'],
    summary: 'JoSAA IIT/NIT/IIIT seat allocation rules, CSAB special rounds, and state UPTAC counselling.'
  });
  pushRoute('state-engineering-counselling/', {
    title: 'State Engineering CETs: MHT-CET, KCET, WBJEE & EAPCET',
    category: 'Exams & Counselling',
    topics: ['entrance_exam', 'admission_process'],
    courses: ['B.Tech'],
    exams: ['MHT-CET', 'KCET', 'WBJEE', 'AP & TS EAPCET'],
    keywords: ['mht cet', 'kcet', 'wbjee', 'state cet', 'domicile'],
    summary: 'State-level B.Tech counselling routes in Maharashtra, Karnataka, West Bengal, AP & Telangana.'
  });
  pushRoute('cuet-ug-counselling/', {
    title: 'CUET UG Counselling: DU CSAS, BHU & Participating Universities',
    category: 'Exams & Counselling',
    topics: ['entrance_exam', 'admission_process', 'college_info'],
    courses: ['BBA', 'B.Com', 'BA', 'B.Sc', 'BCA'],
    exams: ['CUET'],
    universities: ['Delhi University', 'Banaras Hindu University', 'Jamia Millia Islamia'],
    keywords: ['cuet', 'du', 'csas', 'bhu', 'central university', 'subject mapping'],
    summary: 'Domain subject mapping, DU CSAS rounds, and Central University admissions via CUET UG.'
  });
  pushRoute('mba-admission-guidance/', {
    title: 'MBA & PGDM Admission Guide: CAT, XAT, CMAT & IIMs',
    category: 'Courses & Exams',
    topics: ['course_info', 'entrance_exam', 'admission_process', 'placements_outcomes'],
    courses: ['MBA', 'PGDM'],
    exams: ['CAT', 'XAT', 'CMAT', 'SNAP', 'NMAT', 'MAT'],
    universities: ['IIM Ahmedabad'],
    keywords: ['mba', 'pgdm', 'cat', 'iim', 'gdpi', 'without cat'],
    summary: 'CAT/XAT/CMAT timelines, GD-PI prep, MBA vs PGDM differences, and AICTE/UGC checks.'
  });
  pushRoute('private-medical-college-fees/', {
    title: 'Private & Deemed Medical College MBBS Total Fees',
    category: 'Fees & Medical',
    topics: ['fees_scholarships', 'college_info'],
    courses: ['MBBS'],
    exams: ['NEET UG'],
    keywords: ['private mbbs', 'deemed medical', 'hostel', '5.5 year budget'],
    summary: 'Compare total 4.5–5.5 year private/deemed MBBS outlays vs government medical seats.'
  });
  pushRoute('mbbs-abroad-vs-private-india/', {
    title: 'MBBS Abroad vs Private MBBS in India (NMC FMGL Rules)',
    category: 'Study Abroad & Medical',
    topics: ['study_abroad', 'course_comparison', 'eligibility'],
    courses: ['MBBS'],
    exams: ['NEET UG'],
    keywords: ['mbbs abroad', 'fmgl', 'nmc', 'next exam', 'russia', 'georgia'],
    summary: 'Mandatory NEET UG, 54+12 month NMC FMGL internship rules, and India private vs abroad cost math.'
  });
  pushRoute('study-abroad.html', {
    title: 'Study Abroad from India: 30 Country Guides, Visas & Costs',
    category: 'Study Abroad',
    topics: ['study_abroad', 'fees_scholarships', 'eligibility'],
    exams: ['IELTS', 'TOEFL', 'GRE', 'GMAT', 'SAT'],
    locations: ALL_COUNTRIES_30.map(c => c.name),
    keywords: ['study abroad', 'foreign', 'visa', 'aps germany', 'blocked account', 'pgwp', 'ielts'],
    summary: '30 verified country guides covering tuition, statutory living proof, visas, and post-study work rules.'
  });
  pushRoute('rankings.html', {
    title: 'NIRF India Rankings 2025 (11 Official Categories)',
    category: 'Rankings',
    topics: ['college_info', 'placements_outcomes'],
    keywords: ['nirf', 'ranking', 'top colleges', 'top iit', 'top mba', 'top medical', 'median salary'],
    summary: 'Official NIRF 2025 top institutions and how to verify audited graduation/median salary PDFs.'
  });
  pushRoute('live-forms.html', {
    title: 'Partner University & Entrance Application Portals',
    category: 'Admissions',
    topics: ['admission_process', 'website_navigation'],
    keywords: ['application form', 'apply', 'last date', 'registration', 'without entrance'],
    summary: 'Official university admission portals and entrance form tracking directory.'
  });
  pushRoute('resources.html', {
    title: 'Document Checklists & Official Verification Portals',
    category: 'Resources',
    topics: ['admission_process', 'eligibility'],
    keywords: ['documents', 'checklist', 'abc id', 'apaar', 'obc ncl', 'ews', 'certificates'],
    summary: 'Interactive Class 10/12, category/domicile, and DigiLocker ABC/APAAR document checklist.'
  });
  pushRoute('admissions.html', {
    title: 'Admission-360 1-on-1 Counselling Services & Noida Desk',
    category: 'Counselling',
    topics: ['counselling_assistance'],
    keywords: ['counsellor', 'counselor', 'shortlist', 'noida', 'callback', 'guidance'],
    summary: 'Ethical choice-filling, document checks, and 1-on-1 admission counselling support.'
  });
  pushRoute('contact.html', {
    title: 'Contact Admission-360 Noida HQ (+91 7500803666)',
    category: 'Counselling',
    topics: ['counselling_assistance'],
    keywords: ['contact', 'phone', 'whatsapp', 'noida', 'counsellor'],
    summary: 'Reach Admission-360 Noida HQ via phone, WhatsApp, or consultation form.'
  });

  const courseKeywordMap = {
    btech: ['B.Tech', 'Engineering', 'CSE', 'AI', 'JEE', 'Lateral Entry'],
    mba: ['MBA', 'PGDM', 'CAT', 'Management', 'Placements'],
    mbbs: ['MBBS', 'NEET', 'Medical', 'BDS'],
    'bba-bca': ['BBA', 'BCA', 'BMS', 'MCA', 'Management', 'Computer Applications'],
    'law-clat': ['LLB', 'BA LLB', 'CLAT', 'AILET', 'NLU', 'Law'],
    'bcom-commerce': ['B.Com', 'M.Com', 'CA', 'CS', 'CMA', 'Commerce'],
    'polytechnic-after-10th': ['Polytechnic', 'Diploma', 'After 10th', 'B.Tech Lateral Entry']
  };
  for (const ch of COURSE_HUBS) {
    pushRoute(`courses/${ch.slug}/`, {
      title: ch.h1,
      category: 'Course Guide',
      topics: ['course_info', 'eligibility', 'career_guidance', 'fees_scholarships'],
      courses: courseKeywordMap[ch.slug] || [ch.slug],
      keywords: [ch.slug, ch.collegesFilter, 'eligibility', 'fees', 'career', 'syllabus'],
      summary: ch.description
    });
  }

  for (const slug of COLLEGE_DETAIL_SLUGS) {
    const c = DATA.colleges.find(x => x.slug === slug);
    if (!c) continue;
    pushRoute(`colleges/${slug}/`, {
      title: `${c.name}, ${c.city}`,
      category: 'College Profile',
      topics: ['college_info', 'fees_scholarships', 'admission_process', 'eligibility'],
      courses: c.courses.split(',').map(s => s.trim()).filter(Boolean),
      exams: c.exams.split(/[,/]/).map(s => s.trim()).filter(Boolean),
      universities: [c.name, c.short],
      locations: [c.city, c.state],
      keywords: [c.name, c.short, c.city, c.stream, c.type],
      summary: `${c.type} institution in ${c.city} · Indicative fee: ${c.fees} · Exams: ${c.exams}`
    });
  }

  for (const sa of ALL_COUNTRIES_30) {
    pushRoute(`study-abroad/${sa.slug}/`, {
      title: `Study in ${sa.name}`,
      category: 'Study Abroad Country',
      topics: ['study_abroad', 'fees_scholarships', 'eligibility'],
      locations: [sa.name, sa.region],
      keywords: ['study abroad', sa.name.toLowerCase(), 'visa', 'tuition', 'post study work'],
      summary: `${sa.tuition} · Living proof: ${sa.living}`
    });
  }

  for (const b of BLOG_PAGES) {
    pushRoute(`blog/${b.slug}/`, {
      title: b.h1,
      category: 'Blog Guide',
      topics: ['general_edu', 'career_guidance', 'admission_process'],
      keywords: [b.cat, b.slug.replace(/-/g, ' ')],
      summary: b.description
    });
  }

  const outPath = path.join(ROOT, 'assets/data/website-route-index.json');
  fs.writeFileSync(outPath, JSON.stringify({
    generatedAt: TODAY,
    totalRoutes: routes.length,
    routes
  }, null, 2), 'utf8');
  console.log(`✓ Built assets/data/website-route-index.json (${routes.length} verified live routes)`);
}

buildHomePage();
buildRootPages();
buildCleanSubpages();
buildInfraFiles();
buildCompareBundle();
buildWebsiteRouteIndex();
