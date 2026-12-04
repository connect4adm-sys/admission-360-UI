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
  getCollegeDetailMeta,
  COURSE_HUBS,
  STUDY_ABROAD_COUNTRIES
} from './content-entities.mjs';

const TODAY = '2026-12-04';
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

function renderProgrammeCardHtml(p, base = '') {
  const detailMap = { btech: 'courses/btech/', mba: 'courses/mba/', mbbs: 'courses/mbbs/', bba: 'courses/bba-bca/', bca: 'courses/bba-bca/' };
  const href = detailMap[p.slug] ? `${base}${detailMap[p.slug]}` : `${base}courses.html?stream=${encodeURIComponent(p.stream)}`;
  return `<article class="programme-card">
  <div class="pc-head"><div class="icon-box ${esc(p.colorClass)}">${getIcon(p.icon)}</div><h3>${esc(p.title)}</h3></div>
  <div class="duration">${ICONS.calendar} ${esc(p.duration)} · ${esc(p.level)}</div>
  <div class="meta">${(p.tags || []).slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
  <a href="${href}" class="link">${esc(p.title)} details ${ICONS.arrow}</a>
</article>`;
}

function renderCollegeCardHtml(c, base = '') {
  const detailHref = c.slug ? `${base}colleges/${c.slug}/` : `${base}compare-colleges/?ids=${c.id}`;
  return `<article class="college-card">
  <div class="college-img">
    <img src="${esc(c.img)}" alt="${esc(c.name)} campus in ${esc(c.city)}" loading="lazy">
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
  const act = r.id ? `<a href="${base}compare-colleges/?ids=${esc(r.id)}" class="badge badge-sage">Compare →</a>` : `<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer" class="badge badge-sage">Official NIRF ↗</a>`;
  return `<tr><td class="rank-num">#${r.rank}</td><td><strong>${esc(r.name)}</strong></td><td>${r.score}</td><td>${esc(r.loc)}</td><td>${act}</td></tr>`;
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
    <a href="${esc(e.officialUrl)}" target="_blank" rel="noopener noreferrer">Official Portal ↗</a>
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

  // Header + sibling mobile-nav replacement (idempotent)
  if (html.includes('<div id="siteHeader"></div>')) {
    html = html.replace('<div id="siteHeader"></div>', renderHeader('', 'home'));
  } else {
    html = html.replace(/<header class="site-header" id="header">[\s\S]*?<\/header>(?:\s*<nav class="mobile-nav" id="mobileNav"[\s\S]*?<\/nav>)?/, renderHeader('', 'home'));
  }

  // Footer replacement (idempotent)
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

  // Verify 16 sections remain intact before writing
  const sectionCount = (html.match(/<section\b/g) || []).length;
  if (sectionCount !== 16) {
    throw new Error(`Homepage protection violation: expected 16 <section> blocks, found ${sectionCount}`);
  }

  writeOut('index.html', html, { indexable: true, slugPath: '/' });
  console.log('✓ index.html hydrated (16 sections preserved)');
}

/* ============================================================
   2. ALL 15 CANONICAL ROOT PAGES
   ============================================================ */
function buildRootPages() {
  // 2.1 colleges.html
  writeOut('colleges.html', renderPage({
    pageKey: 'colleges',
    slugPath: '/colleges.html',
    title: 'Colleges in India: Annual Fees, Exams & Compare | Admission-360',
    description: 'Browse verified Indian universities & colleges with indicative annual tuition, accepted entrance exams, accreditation notes & 3-college comparison.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Colleges in India', href: 'colleges.html', url: '/colleges.html' }
    ],
    h1: 'Colleges & Universities in India: Fees, Exams & Approvals',
    heroLead: 'Filter institutions by city, stream, degree level, ownership type, and annual tuition — then compare up to 3 colleges side by side.',
    heroPills: `<span class="ph-pill"><strong>18</strong> Verified Profiles &amp; Listings</span><span class="ph-pill"><strong>Annual Tuition</strong> Standardized Display</span><a href="compare-colleges/" class="ph-pill">3-College Compare Tool →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>How to Evaluate Colleges on This Directory</h2>
        <p>Every tuition figure below shows <strong>indicative annual tuition (first-year base academic fee)</strong> separately from multi-year total outlay notes. Filter by exam accepted (JEE Main, NEET, CAT, CLAT, CUET) and check statutory approvals (UGC, AICTE, NMC, BCI) directly on institutional pages before paying deposits.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="compare-colleges/">Open Full Comparison Tool →</a></div>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="colSearch">Search College / Exam</label><input type="text" id="colSearch" placeholder="e.g. ABES, Bennett, JEE, MBA..."></div>
        <div class="filter-group"><label for="colCity">City / Region</label><select id="colCity"><option value="">All Cities</option>${[...new Set(DATA.colleges.map(c => c.city))].sort().map(ct => `<option>${esc(ct)}</option>`).join('')}</select></div>
        <div class="filter-group"><label for="colStream">Stream</label><select id="colStream"><option value="">All Streams</option><option>Engineering</option><option>Medical</option><option>Management &amp; MBA</option><option>Computer Applications</option><option>Law</option><option>Pharmacy</option><option>Design &amp; Arts</option></select></div>
        <div class="filter-group"><label for="colType">College Type</label><select id="colType"><option value="">All Types</option><option>Private</option><option>Autonomous</option><option>Deemed</option><option>Government</option></select></div>
        <div class="filter-group"><label for="colDegree">Degree Level</label><select id="colDegree"><option value="">All Levels</option><option>UG Degree</option><option>PG Degree</option></select></div>
        <div class="filter-group"><label for="colMaxFee">Max Annual Tuition: <strong id="colMaxFeeVal" style="color:var(--sapphire-deep)">Any</strong></label><input type="range" id="colMaxFee" min="50000" max="600000" step="25000" value="600000"></div>
        <div class="filter-group"><label for="colSort">Sort By</label><select id="colSort"><option value="featured">Featured First</option><option value="fee-asc">Annual Fee: Low to High</option><option value="fee-desc">Annual Fee: High to Low</option><option value="name">Name (A–Z)</option></select></div>
      </div>
      <div class="results-bar"><span id="colCount">Showing all ${DATA.colleges.length} indexed colleges</span><button class="btn btn-secondary btn-sm" id="resetColleges">Reset Filters</button></div>
      <div class="college-grid" id="collegeGrid">${DATA.colleges.map(c => renderCollegeCardHtml(c, '')).join('')}</div>
      <div class="compare-shell" id="compare" style="margin-top:44px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
          <div><h2 style="font-family:var(--font-display);font-size:1.45rem;color:var(--midnight)">Side-by-Side Comparison Tray</h2><p id="compareHint" style="font-size:.82rem;color:var(--muted)">Select up to 3 colleges using the "Compare" checkboxes above.</p></div>
          <a href="compare-colleges/" class="btn btn-secondary btn-sm">Open Standalone Compare Page →</a>
        </div>
        <div class="compare-tray" id="compareTray"></div>
        <div class="compare-table-wrap" id="compareTableWrap"><table class="compare-table" id="compareTable"></table></div>
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/colleges.html' });

  // 2.2 courses.html
  writeOut('courses.html', renderPage({
    pageKey: 'courses',
    slugPath: '/courses.html',
    title: 'Courses After 12th & Graduation in India | Admission-360',
    description: 'Explore 16 undergraduate, postgraduate, and diploma courses after Class 12 & graduation — eligibility, duration, entrance exams, and fee ranges.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Courses Directory', href: 'courses.html', url: '/courses.html' }
    ],
    h1: 'Courses After 12th & Graduation in India',
    heroLead: 'Filter UG, PG, and Diploma programmes by stream, subject eligibility, and career goal — plus dedicated guides for B.Tech, MBA, MBBS, and BBA/BCA.',
    heroPills: `<a href="courses/btech/" class="ph-pill">B.Tech Guide →</a><a href="courses/mba/" class="ph-pill">MBA Guide →</a><a href="courses/mbbs/" class="ph-pill">MBBS Guide →</a><a href="courses/bba-bca/" class="ph-pill">BBA vs BCA →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>How to Shortlist Courses After Class 12 or Graduation</h2>
        <p>Match each programme on three practical parameters before applying: <strong>Class 12 subject requirement</strong> (e.g., PCM for B.Tech, PCB for MBBS, Any Stream for BBA/LLB), <strong>accepted national or state exams</strong> (JEE Main, NEET UG, CUET, CAT, CLAT), and <strong>multi-year total tuition + career ROI</strong>.</p>
        <div class="aeo-meta"><a href="online-degrees.html">Looking for Working-Professional Online Degrees? Visit UGC-DEB Online Hub →</a></div>
      </div>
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
        <div><h2>Exploring Online BBA, BCA, MBA, or MCA?</h2><p>We maintain UGC-DEB approved online university comparisons, exam modes, and indicative total fees on our dedicated Online Degrees hub.</p></div>
        <a href="online-degrees.html" class="btn btn-primary">Explore 17 Online Universities →</a>
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/courses.html' });

  // 2.3 exams.html
  writeOut('exams.html', renderPage({
    pageKey: 'exams',
    slugPath: '/exams.html',
    title: 'Entrance Exams in India: JEE, NEET, CUET & CAT | Admission-360',
    description: 'Explore 12 major Indian entrance exams — JEE Main, JEE Advanced, NEET UG, CUET UG/PG, CAT, XAT, CMAT, CLAT, GATE, UPTAC & MHT-CET with official portals.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Entrance Exams', href: 'exams.html', url: '/exams.html' }
    ],
    h1: 'Indian Entrance Exams & Official Portals (2026–2027 Cycle)',
    heroLead: 'Verify eligibility criteria, paper patterns, counselling authorities, and official NTA/IIM/Consortium links across Engineering, Medical, Management & Law.',
    heroPills: `<a href="neet-guidance.html" class="ph-pill">NEET UG Cutoff Explorer →</a><a href="engineering-counselling/" class="ph-pill">JoSAA &amp; UPTAC Strategy →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Always Verify Exam Windows on Official Bulletins</h2>
        <p>Dates and eligibility clauses change each academic cycle. Click <strong>Official Portal ↗</strong> on any exam card below to verify registration dates and Information Bulletins on <code>nta.ac.in</code>, <code>iimcat.ac.in</code>, <code>consortiumofnlus.ac.in</code>, or state CET cells.</p>
      </div>
      <div class="tabs" role="tablist" aria-label="Exam stream filter">
        <button class="tab active" data-exam-stream="All">All Exams (12)</button>
        <button class="tab" data-exam-stream="Engineering">Engineering</button>
        <button class="tab" data-exam-stream="Medical">Medical</button>
        <button class="tab" data-exam-stream="Management">Management</button>
        <button class="tab" data-exam-stream="Law">Law</button>
      </div>
      <div class="exam-grid" id="examsListGrid">${DATA.exams.map(e => renderExamCardHtml(e, '', true)).join('')}</div>
      <div class="cta-banner" style="margin-top:44px">
        <div><h2>Need Historical NEET UG Closing Ranks &amp; MCC Rules?</h2><p>Compare illustrative AIQ and State Quota closing ranks, tuition ranges, and bond rules on our dedicated NEET UG Guidance page.</p></div>
        <a href="neet-guidance.html" class="btn btn-primary">Open NEET UG Cutoff Explorer →</a>
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/exams.html' });

  // 2.4 neet-guidance.html
  const neetFaqs = [
    { q: 'Does NEET UG rank guarantee a seat listed in the historical cutoff table?', a: 'No. Cutoff closing ranks fluctuate yearly based on paper difficulty, total candidates, seat additions, and category reservation rules. Treat all rows below as historical reference examples and verify live allotments on mcc.nic.in and state DME websites.' },
    { q: 'Which portal handles AIIMS, JIPMER, 15% AIQ, and Deemed MBBS seats?', a: 'The Medical Counselling Committee (mcc.nic.in) conducts centralized counselling for 15% All India Quota (AIQ) in state government colleges, 100% AIIMS/JIPMER seats, Central Universities, and 100% Deemed Universities.' },
    { q: 'How do state service bonds and hidden charges affect MBBS budgeting?', a: 'Government colleges often carry low annual tuition (₹5,856–₹1,00,000/yr) but may include mandatory 1–2 year rural service bonds or penalty clauses. Private and Deemed medical colleges charge ₹8L–₹25L+/yr plus separate hostel, security, and caution fees.' }
  ];
  writeOut('neet-guidance.html', renderPage({
    pageKey: 'neet',
    slugPath: '/neet-guidance.html',
    title: 'NEET UG Counselling & Cutoffs: MCC 15% AIQ vs State | Admission-360',
    description: 'Explore historical NEET UG MBBS closing rank examples across MCC 15% AIQ, AIIMS, Deemed & State quotas along with annual tuition, bond rules & MCC strategy.',
    schemas: [faqJsonLd(neetFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Exams', href: 'exams.html', url: '/exams.html' },
      { name: 'NEET UG Guidance', href: 'neet-guidance.html', url: '/neet-guidance.html' }
    ],
    h1: 'NEET UG Counselling, MCC Quotas & Historical MBBS Cutoff Examples',
    heroLead: 'Compare MCC 15% All India Quota, AIIMS, Deemed, and 85% State Quota benchmarks alongside tuition, service bonds, and stipend notes.',
    heroPills: `<a href="private-medical-college-fees/" class="ph-pill">Private MBBS Fees Guide →</a><a href="blog/neet-ug-counselling-round-strategy-mcc-state/" class="ph-pill">Round 1–3 Strategy →</a><a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official MCC Portal ↗</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: MCC 15% AIQ vs. 85% State Quota Counselling</h2>
        <p><strong>MCC (<a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a>)</strong> conducts centralized online allocation for <strong>15% AIQ government seats, 100% AIIMS/JIPMER, Central Universities, ESIC, and 100% Deemed Universities</strong>. <strong>State DME counselling authorities</strong> (such as UPDGME, KEA, CET Cell Maharashtra, RUHS) manage the remaining <strong>85% State Govt and State Private medical college seats</strong>.</p>
        <div class="aeo-meta"><span>Reference Examples Only — Not Official Current Cutoffs</span><a href="private-medical-college-fees/">Read Total Private MBBS Budget Guide →</a></div>
      </div>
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
      <div class="results-bar"><span id="neetCount">Showing ${DATA.neetCutoffs.length} historical MBBS cutoff examples</span><span>Verify official seat matrices on mcc.nic.in</span></div>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Medical Institute</th><th>Scope</th><th>Est.</th><th>Quota</th><th>Cat</th><th>R1 Rank</th><th>R2 Rank</th><th>R3 Rank</th><th>Tuition / Yr</th><th>Bond / Stipend</th></tr></thead><tbody id="neetBody">${DATA.neetCutoffs.map(n => `<tr><td>${esc(n.institute)}</td><td><span class="badge badge-sage">${esc(n.scope)}</span></td><td>${n.est}</td><td>${esc(n.quota)}</td><td>${esc(n.category)}</td><td>${esc(n.r1)}</td><td>${esc(n.r2)}</td><td>${esc(n.r3)}</td><td><strong>${esc(n.fees)}</strong></td><td>${esc(n.bond)} · ${esc(n.stipend)}</td></tr>`).join('')}</tbody></table></div>
      <div style="margin-top:44px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">NEET UG Counselling FAQs</h2>${renderFaqsHtml(neetFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/neet-guidance.html' });

  // 2.5 admissions.html
  const admFaqs = [
    { q: 'Does Admission-360 guarantee government or private medical/engineering seats?', a: 'No. All seats are allotted strictly on entrance rank, eligibility, category rules, and institutional admission policies. Our role is structured shortlisting, choice-order optimization, form tracking, and documentation support.' },
    { q: 'What are the counselling service fee ranges shown here?', a: 'Portal-focused counselling guidance lists indicative fees from ₹5,000 (UPTAC AKTU) and ₹15,000 (JoSAA) to ₹25,000–₹75,000 depending on exam track (NEET AIQ/State, MBA, Full Cycle Personal Admission Manager). Always confirm scope and written refund terms on legal.html before paying.' }
  ];
  writeOut('admissions.html', renderPage({
    pageKey: 'admissions',
    slugPath: '/admissions.html',
    title: 'Admission Counselling Services & Fee Structure | Admission-360',
    description: 'Transparent college admission counselling packages for JoSAA, UPTAC, NEET MCC, CUET, CAT/MBA, and personal admission management — zero hidden guarantees.',
    schemas: [faqJsonLd(admFaqs)],
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Admissions & Counselling', href: 'admissions.html', url: '/admissions.html' }
    ],
    h1: 'Admission Counselling Services & Transparent Fee Guide',
    heroLead: 'Practical counselling support for Central/State portals, private university applications, and full-cycle shortlisting — without fake seat guarantees.',
    heroPills: `<a href="engineering-counselling/" class="ph-pill">Engineering Track →</a><a href="private-medical-college-fees/" class="ph-pill">Medical Track →</a><a href="mba-admission-guidance/" class="ph-pill">MBA Track →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>What Our Counselling Desk Helps With (And What It Does Not)</h2>
        <p>Admission-360 helps students and parents build rank-realistic college preference lists, track portal deadlines (JoSAA, CSAB, UPTAC, MCC, CUET, state CETs), compare multi-year fees, and verify original documents. <strong>We never claim backdoor seats, guaranteed cutoffs, or capitation guarantees.</strong> Review full refund disclosures on <a href="legal.html#refund">Refund Policy</a>.</p>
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

      <div class="section-header" id="quota-guidance" style="margin-top:52px"><div><p class="section-eyebrow">Institutional Pathways</p><h2 class="section-title">Direct &amp; Institutional Merit Advisory Streams</h2></div></div>
      <div class="portal-grid" id="quotaGrid">${DATA.services.quotaStreams.map(q => `<div class="portal-card"><strong>${esc(q.stream)}</strong><span>${esc(q.scope)}</span><a href="contact.html">Discuss Eligibility →</a></div>`).join('')}</div>

      <div style="margin-top:48px"><h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Counselling Service FAQs</h2>${renderFaqsHtml(admFaqs)}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/admissions.html' });

  // 2.6 rankings.html
  writeOut('rankings.html', renderPage({
    pageKey: 'rankings',
    slugPath: '/rankings.html',
    title: 'NIRF Rankings 2025 Reference: Engineering, MBA & Law | Admission-360',
    description: 'Browse top NIRF 2025 ranked Indian institutes across Engineering, Management, Medical & Law with scores, cities, and direct verification links.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'NIRF Rankings', href: 'rankings.html', url: '/rankings.html' }
    ],
    h1: 'NIRF India Rankings Reference (Engineering, MBA, Medical & Law)',
    heroLead: 'Review top institutions from the National Institutional Ranking Framework (NIRF) and cross-check official category scores on nirfindia.org.',
    heroPills: `<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer" class="ph-pill">Verify on NIRF Official Site ↗</a><a href="compare-colleges/" class="ph-pill">Compare Colleges →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="tabs" role="tablist" aria-label="NIRF stream tabs">
        <button class="tab active" data-rk-tab="Engineering">Engineering</button>
        <button class="tab" data-rk-tab="Management">Management</button>
        <button class="tab" data-rk-tab="Medical">Medical</button>
        <button class="tab" data-rk-tab="Law">Law</button>
      </div>
      <div class="ranking-controls">
        <select id="rkStream" aria-label="Choose NIRF category"><option value="Engineering">Engineering</option><option value="Management">Management</option><option value="Medical">Medical</option><option value="Law">Law</option></select>
        <span id="rkCaption" style="font-size:.85rem;color:var(--muted);align-self:center">Showing NIRF 2025 Engineering Benchmarks (Verify latest on nirfindia.org)</span>
      </div>
      <div class="ranking-table-wrap"><table class="ranking-table"><thead><tr><th>Rank</th><th>Institute</th><th>NIRF Score</th><th>Location</th><th>Explore</th></tr></thead><tbody id="rkBody">${DATA.rankingsByStream.Engineering.map(r => renderRankingRowHtml(r, '')).join('')}</tbody></table></div>
    </div></section>`
  }), { indexable: true, slugPath: '/rankings.html' });

  // 2.7 reviews.html
  writeOut('reviews.html', renderPage({
    pageKey: 'reviews',
    slugPath: '/reviews.html',
    title: 'Student Reviews & Counselling Feedback | Admission-360',
    description: 'Read student experiences across B.Tech, BCA, B.Des, B.Com & M.Tech counselling and submit moderated campus or counselling feedback.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Student Reviews', href: 'reviews.html', url: '/reviews.html' }
    ],
    h1: 'Student Experiences & Moderated Counselling Feedback',
    heroLead: 'Read feedback from students who navigated admissions, fee comparisons, and document verification — plus share your own campus experience.',
    heroPills: `<span class="ph-pill">Zero Fake Star Rich Snippets</span><a href="about.html" class="ph-pill">Editorial Transparency →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Review Verification Policy</h2>
        <p>Displayed student quotes are curated client/student feedback submissions. Newly submitted reviews are checked for authenticity before publishing — we do not fabricate third-party star ratings or unverified score snippets.</p>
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
        <div class="enquiry-copy"><h2>Share Your College or Counselling Review</h2><p>Tell future applicants what stood out about tuition clarity, lab facilities, hostel environment, or admission support.</p></div>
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
  writeOut('study-abroad.html', renderPage({
    pageKey: 'study-abroad',
    slugPath: '/study-abroad.html',
    title: 'Study Abroad from India: USA, UK, Canada & Germany | Admission-360',
    description: 'Plan international admissions from India across USA, UK, Canada, Germany, Australia & 28 countries — verify intakes, APS/visa rules & realistic living costs.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Study Abroad', href: 'study-abroad.html', url: '/study-abroad.html' }
    ],
    h1: 'Study Abroad from India: Country Guides, Intakes & Visa Rules',
    heroLead: 'Compare tuition ranges, Blocked Account / GIC financial proofs, post-study work rules, and official embassy portals across top study destinations.',
    heroPills: `<a href="study-abroad/usa/" class="ph-pill">USA Guide →</a><a href="study-abroad/uk/" class="ph-pill">UK Guide →</a><a href="study-abroad/canada/" class="ph-pill">Canada Guide →</a><a href="study-abroad/germany/" class="ph-pill">Germany (APS) →</a><a href="study-abroad/australia/" class="ph-pill">Australia →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Verify Official Visa &amp; Post-Study Rules Before Applying</h2>
        <p>Immigration caps, living-fund minimums (e.g., Germany Blocked Account, Canada GIC/PAL, UKVI Maintenance, Australia Subclass 500 GS rules) change regularly. Use our country guides below alongside official government links before finalizing applications.</p>
      </div>
      <div class="tabs" role="tablist" aria-label="Study abroad region filter">
        <button class="tab active" data-sa-region="All">All Regions</button>
        <button class="tab" data-sa-region="North America">North America</button>
        <button class="tab" data-sa-region="Europe">Europe</button>
        <button class="tab" data-sa-region="Oceania">Oceania</button>
      </div>
      <div class="dest-grid cols-5" id="saFeaturedGrid">${DATA.studyAbroad.featured.map(d => `<a href="${d.slug ? `study-abroad/${esc(d.slug)}/` : 'contact.html'}" class="dest-card"><img src="${esc(d.img)}" alt="Study in ${esc(d.name)} for Indian students" loading="lazy"><span class="badge badge-sky">${esc(d.badge)}</span><div class="overlay"><h3>${esc(d.name)}</h3><p>${esc(d.highlight)}</p><span>${d.slug ? 'Country Guide →' : 'Request Guidance →'}</span></div></a>`).join('')}</div>
      <div class="section-header" style="margin-top:48px"><div><p class="section-eyebrow">Global Coverage</p><h2 class="section-title">All 28 Supported International Destinations</h2></div></div>
      <div class="country-chips" id="saAllRegions">${DATA.studyAbroad.allRegions.map(c => `<a href="contact.html" class="country-chip">${esc(c.name)} <small style="color:var(--muted)">(${esc(c.region)})</small></a>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/study-abroad.html' });

  // 2.9 blog.html
  writeOut('blog.html', renderPage({
    pageKey: 'blog',
    slugPath: '/blog.html',
    title: 'Admission Guides, Cutoff Strategy & Exam Blog | Admission-360',
    description: 'Read structured editorial guides on Class 12 college selection, JoSAA vs UPTAC cutoffs, NEET MCC rounds, private MBBS fees & online degree verification.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Blog & Guides', href: 'blog.html', url: '/blog.html' }
    ],
    h1: 'Admission Guides, Counselling Strategy & Cutoff Explainers',
    heroLead: 'Searchable long-form guides authored for Indian students and parents — every article links directly to official statutory portals.',
    mainHtml: `<section class="section"><div class="container">
      <div class="filter-panel" style="grid-template-columns:1fr"><div class="filter-group"><label for="blogSearch">Search Articles by Topic (e.g. JoSAA, NEET, Online MBA, Private MBBS)</label><input type="text" id="blogSearch" placeholder="Type keyword..."></div></div>
      <div class="tabs" role="tablist" aria-label="Article categories">
        <button class="tab active" data-blog-cat="All">All Guides (${DATA.blogs.length})</button>
        ${DATA.blogs.map(b => `<button class="tab" data-blog-cat="${esc(b.cat)}">${esc(b.cat)}</button>`).join('')}
      </div>
      <div class="blog-grid" id="blogGrid">${DATA.blogs.map(b => `<article class="blog-card"><img src="${esc(b.img)}" alt="${esc(b.title)}" loading="lazy"><div class="blog-body"><div class="blog-meta"><span class="badge badge-sage">${esc(b.cat)}</span><span>${esc(b.read)}</span><span>Updated ${esc(b.updated)}</span></div><h3>${esc(b.title)}</h3><p>${esc(b.summary)}</p><a href="blog/${esc(b.slug)}/" class="btn btn-primary btn-sm">Read Full Guide →</a></div></article>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/blog.html' });

  // 2.10 resources.html
  writeOut('resources.html', renderPage({
    pageKey: 'resources',
    slugPath: '/resources.html',
    title: 'Admission Checklists, Documents & Official Portals | Admission-360',
    description: 'Essential Class 12 & graduation document checklists, official Indian counselling portals (JoSAA, MCC, NTA, UGC-DEB, NIRF), and scholarship resources.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Resources & Checklists', href: 'resources.html', url: '/resources.html' }
    ],
    h1: 'Student Document Checklists, Verification Tools & Official Portals',
    heroLead: 'Prepare verified certificates early and jump straight to authentic government counselling, recognition, and scholarship websites.',
    heroPills: `<a href="#checklists" class="ph-pill">Document Checklists ↓</a><a href="compare-colleges/" class="ph-pill">College Compare Tool →</a><a href="online-degrees.html" class="ph-pill">UGC-DEB Online Check →</a>`,
    mainHtml: `<section class="section" id="checklists"><div class="container">
      <div class="section-header"><div><p class="section-eyebrow">Before You Apply</p><h2 class="section-title">Master Admission Document Checklists</h2><p class="section-sub">Keep clean digital PDFs + self-attested photocopies ready before Choice Locking begins.</p></div></div>
      <div class="checklist-grid">
        <div class="checklist-card"><h3>1. Common UG &amp; PG Admission Core</h3><ul><li>Class 10 &amp; Class 12 Original Marksheets &amp; Passing Certificates</li><li>Valid Government Photo ID (Aadhaar / Passport)</li><li>Transfer Certificate (TC) &amp; Migration Certificate</li><li>Character Certificate (issued within 6 months)</li><li>Passport-size Photographs (match exam admit card photo)</li></ul></div>
        <div class="checklist-card"><h3>2. Category, Income &amp; EWS Verification</h3><ul><li>Central OBC-NCL Certificate (issued after Apr 1 of admission year)</li><li>EWS Income &amp; Asset Certificate in prescribed Central format</li><li>SC / ST Caste Certificate + Domicile (for 85% State Quota)</li><li>UDID / PwD Medical Board Certificate (MCC/JoSAA format)</li><li>Parent Income Certificate + IT Returns (for TFWS / scholarships)</li></ul></div>
        <div class="checklist-card"><h3>3. Entrance, Gap &amp; Medical Fitness</h3><ul><li>Exam Admit Card &amp; Final Rank/Scorecard PDF</li><li>Registered Seat Allotment Letter &amp; Fee Payment Receipts</li><li>Medical Fitness Certificate (JoSAA/State DME format)</li><li>Notarized Gap Certificate (if passed 10+2 before current year)</li><li>Anti-Ragging Undertaking Reference (antiragging.in)</li></ul></div>
      </div>

      <div class="section-header" style="margin-top:52px"><div><p class="section-eyebrow">Official Sources Only</p><h2 class="section-title">Verified Government &amp; Statutory Portals</h2><p class="section-sub">Always bookmark official domains rather than relying on third-party forwards.</p></div></div>
      <div class="portal-grid" id="officialPortalsGrid">${DATA.officialPortals.map(p => `<div class="portal-card"><strong>${esc(p.name)}</strong><span>${esc(p.scope)}</span><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Open Official Site ↗</a></div>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/resources.html' });

  // 2.11 live-forms.html
  writeOut('live-forms.html', renderPage({
    pageKey: 'live-forms',
    slugPath: '/live-forms.html',
    title: 'Private University Admission Forms & Portal Links | Admission-360',
    description: 'Compare 27 Indian private university admission portals, eligible programmes, application fees, and direct official websites.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Application Forms Directory', href: 'live-forms.html', url: '/live-forms.html' }
    ],
    h1: 'University Admission Forms Directory (With Official Portal Links)',
    heroLead: 'Review eligibility highlights and indicative application fees across 27 Indian institutions — always submit forms directly via official university websites.',
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Verify Live Application Deadlines Before Paying Any Form Fee</h2>
        <p>University admission windows open and close in phases throughout the academic year. Always confirm exact closing dates and official fee payment gateways using the <strong>Official Site ↗</strong> link on each card.</p>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="lfSearch">Search University / Course</label><input type="text" id="lfSearch" placeholder="e.g. Bennett, SRM, B.Tech, MBA..."></div>
        <div class="filter-group"><label for="lfFee">Application Fee Filter</label><select id="lfFee"><option value="">All Application Fees</option><option value="priced">Paid Form Fee Listed</option><option value="under1500">₹1,500 or Less</option></select></div>
      </div>
      <div class="results-bar"><span id="lfCount">Showing ${DATA.liveForms.length} university portals</span></div>
      <div class="uni-partner-grid" id="lfGrid">${DATA.liveForms.map(f => `<article class="uni-partner-card"><div class="up-head"><h3>${esc(f.name)}</h3><span class="badge badge-sage">${esc(f.city)}</span></div><p style="font-size:.82rem;color:var(--muted)"><strong>Streams:</strong> ${esc(f.streams)}</p><p style="font-size:.78rem;color:var(--muted)"><strong>Status:</strong> ${esc(f.status)}</p><div class="up-foot"><span class="up-fee">Form: ${esc(f.fee)}</span><a href="${esc(f.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Official Portal ↗</a></div></article>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/live-forms.html' });

  // 2.12 online-degrees.html
  writeOut('online-degrees.html', renderPage({
    pageKey: 'online-degrees',
    slugPath: '/online-degrees.html',
    title: 'UGC-DEB Online Degrees & MBA/BCA Universities | Admission-360',
    description: 'Compare 17 Indian universities offering Online MBA, BBA, BCA & MCA — check indicative total fees, exam modes, and verify recognition at deb.ugc.ac.in.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'Courses', href: 'courses.html', url: '/courses.html' },
      { name: 'Online Degrees', href: 'online-degrees.html', url: '/online-degrees.html' }
    ],
    h1: 'Online Degrees in India: MBA, BBA, BCA & MCA Comparison',
    heroLead: 'For graduates and working professionals — evaluate indicative fees, online proctored exam formats, and official UGC-DEB verification steps.',
    heroPills: `<a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Verify on UGC-DEB Official Portal ↗</a><a href="blog/how-to-compare-colleges-beyond-placements/" class="ph-pill">University Evaluation Guide →</a>`,
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Must-Check Rule: Confirm Session-Specific UGC-DEB Entitlement</h2>
        <p>Under UGC Distance &amp; Online regulations, online degrees from entitled HEIs are equivalent to conventional degrees for employment and higher study only when that university holds active <strong>UGC-DEB approval</strong> for the specific admission session. Check <a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer">deb.ugc.ac.in</a> before enrolling.</p>
      </div>
      <div class="filter-panel">
        <div class="filter-group"><label for="odSearch">Search University / Specialization</label><input type="text" id="odSearch" placeholder="e.g. Manipal, Amity, NMIMS, Analytics..."></div>
        <div class="filter-group"><label for="odLevel">Degree Level</label><select id="odLevel"><option value="">All Levels</option><option>UG</option><option>PG</option></select></div>
        <div class="filter-group"><label for="odCourse">Programme Focus</label><select id="odCourse"><option value="">All Online Programmes</option><option>MBA</option><option>BBA</option><option>BCA</option><option>MCA</option></select></div>
      </div>
      <div class="results-bar"><span id="odCount">Showing ${DATA.onlineUniversities.length} online degree providers</span></div>
      <div class="uni-partner-grid" id="odGrid">${DATA.onlineUniversities.map(u => `<article class="uni-partner-card"><div class="up-head"><h3>${esc(u.name)}</h3><span class="badge badge-sage">${esc(u.city)}</span></div><p style="font-size:.82rem;color:var(--muted)"><strong>Programmes:</strong> ${esc(u.programs)}</p><p style="font-size:.78rem;color:var(--muted)"><strong>Exam Mode:</strong> ${esc(u.examMode)}</p><div class="up-foot"><span class="up-fee">${esc(u.fee)}</span><a href="${esc(u.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Official Site ↗</a></div></article>`).join('')}</div>
    </div></section>`
  }), { indexable: true, slugPath: '/online-degrees.html' });

  // 2.13 about.html
  writeOut('about.html', renderPage({
    pageKey: 'about',
    slugPath: '/about.html',
    title: 'About Admission-360: Counselling Team, Noida HQ & Ethics',
    description: 'Meet the Admission-360 team, verify our Noida Extension Head Office address, regional appointment hubs, and independent editorial methodology.',
    breadcrumbs: [
      { name: 'Home', href: 'index.html', url: '/index.html' },
      { name: 'About Us', href: 'about.html', url: '/about.html' }
    ],
    h1: 'About Admission-360: Student-First Educational Guidance',
    heroLead: 'Helping Indian students and parents make informed, budget-clear admission choices without misleading seat guarantees or aggressive sales pressure.',
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Editorial Methodology &amp; Counselling Ethics</h2>
        <p>Admission-360 operates independently from Noida Extension (Techzone IV). Tuition figures separate Year-1/annual academic fees from hostel and security deposits; cutoff tables cite historical reference benchmarks rather than future guarantees; and every official exam/portal link points directly to statutory websites.</p>
      </div>
      <div class="section-header"><div><p class="section-eyebrow">People Behind Guidance</p><h2 class="section-title">Counselling &amp; Operations Team</h2></div></div>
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
    heroLead: 'Speak directly on phone or WhatsApp for honest shortlisting help, fee breakdowns, and counselling portal timelines.',
    mainHtml: `<section class="section"><div class="container">
      <div class="enquiry-band">
        <div class="enquiry-copy">
          <h2>Reach Our Counselling Helpline Directly</h2>
          <p>Visit our Noida Extension office or connect via WhatsApp and phone before submitting college applications or locking counselling choices.</p>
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

  // 2.15 legal.html (all 5 panels visible statically so crawlers index all disclosures)
  writeOut('legal.html', renderPage({
    pageKey: 'legal',
    slugPath: '/legal.html',
    title: 'Privacy, Terms, Refund Policy & Disclaimer | Admission-360',
    description: 'Read Admission-360 Privacy Policy, Terms of Use, Counselling Fee Refund Policy, Cookie Disclosures, and Educational Guidance Disclaimer.',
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
        <article class="compare-shell" id="privacy"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">1. Privacy Policy</h2><p style="margin-bottom:10px">Admission-360 collects name, mobile number, email, academic scores, and preferred study streams strictly to respond to your counselling or shortlisting request.</p><p>We do not sell student contact records to unrelated commercial spammers. To request deletion or correction of shared details, write to <a href="mailto:hello@admission-360.com" style="color:var(--sapphire-deep);text-decoration:underline">hello@admission-360.com</a>.</p></article>
        <article class="compare-shell" id="terms"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">2. Terms of Use</h2><p style="margin-bottom:10px">Admission-360 is an independent educational guidance platform headquartered at C-240, Golden I - Techzone IV, Noida Extension, UP - 201306.</p><p>Final admission eligibility, cutoffs, scholarships, and seat allotments are determined exclusively by respective universities and statutory bodies (NTA, MCC, JoSAA, State CETs).</p></article>
        <article class="compare-shell" id="refund"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">3. Counselling Fee Refund &amp; Cancellation Policy</h2><p style="margin-bottom:10px">Written scope and payment invoices are shared prior to any paid counselling onboarding. Initial discovery consultations carry zero fee.</p><p>Any paid portal-assistance fee covers advisory hours, preference list preparation, and tracking work actually rendered. Written cancellation/refund timelines, non-refundable components once counselling choice work commences, and bank-transfer processing terms are provided on the client invoice prior to payment.</p></article>
        <article class="compare-shell" id="cookies"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">4. Cookies &amp; Local Browser Storage</h2><p>This site uses minimal browser session/local storage solely for interactive compare-college state and consultation modal preferences. Optional analytics runs only when configured via runtime config.</p></article>
        <article class="compare-shell" id="disclaimer"><h2 style="font-family:var(--font-display);margin-bottom:10px;color:var(--midnight)">5. Educational Guidance &amp; Official Portal Disclaimer</h2><p>Admission-360 is NOT affiliated with NTA, MCC, JoSAA, CSAB, UGC, AICTE, NMC, or NIRF. Historical NEET/JEE cutoffs and tuition tables are compiled for guidance only; verify current Information Bulletins and university fee structures directly before submitting fees.</p></article>
      </div>
    </div></section>`
  }), { indexable: true, slugPath: '/legal.html' });

  console.log('✓ 15 root canonical pages built');
}

/* ============================================================
   3. GENERATE ALL 25 CLEAN-URL SUBPAGES
   ============================================================ */
function buildCleanSubpages() {
  // 3.1 4 Vertical Hubs (<dir>/index.html)
  for (const h of VERTICAL_HUBS) {
    const schemas = h.faqs ? [faqJsonLd(h.faqs)] : [];
    writeOut(`${h.dir}/index.html`, renderPage({
      base: '../',
      pageKey: h.pageKey,
      slugPath: `/${h.dir}/`,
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
    const { college: c, title, description } = getCollegeDetailMeta(slug);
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
    const otherCompare = DATA.colleges.filter(x => x.slug && x.slug !== c.slug).slice(0, 2).map(x => x.id);
    const compareIds = [c.id, ...otherCompare].join(',');
    writeOut(`colleges/${slug}/index.html`, renderPage({
      base: '../../',
      pageKey: 'college-detail',
      slugPath: `/colleges/${slug}/`,
      title,
      description,
      ogImage: c.img,
      schemas: [collegeSchema],
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Colleges', href: '../../colleges.html', url: '/colleges.html' },
        { name: c.name, href: './', url: `/colleges/${slug}/` }
      ],
      h1: `${c.name}, ${c.city}: Fees, Exams & Admission Overview`,
      heroLead: `${c.type} institution in ${c.city}, ${c.state} offering ${c.courses} via ${c.exams}.`,
      heroPills: `<span class="ph-pill">Annual Tuition: <strong>${esc(c.fees)}</strong></span><a href="../../compare-colleges/?ids=${esc(compareIds)}" class="ph-pill">Compare Side by Side →</a><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer" class="ph-pill">Official Website ↗</a>`,
      mainHtml: `<section class="section"><div class="container">
        <div class="aeo-box">
          <h2>Quick Facts: ${esc(c.name)}</h2>
          <p><strong>${esc(c.name)}</strong> (${esc(c.city)}, ${esc(c.state)}) is a <strong>${esc(c.type)}</strong> institution covering <strong>${esc(c.courses)}</strong>. Indicative annual tuition starts around <strong>${esc(c.fees)}</strong> (${esc(c.totalFee)}). Admissions primarily consider <strong>${esc(c.exams)}</strong>.</p>
          <div class="aeo-meta"><span>Last verified: ${esc(c.lastVerified)}</span><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer">Official Site ↗</a></div>
        </div>
        <div class="detail-facts">
          <div class="detail-fact-card"><label>Location</label><strong>${esc(c.city)}, ${esc(c.state)}</strong></div>
          <div class="detail-fact-card"><label>Institution Type</label><strong>${esc(c.type)} (${esc(c.degree)})</strong></div>
          <div class="detail-fact-card"><label>Indicative Annual Tuition</label><strong>${esc(c.fees)}</strong></div>
          <div class="detail-fact-card"><label>Exams Accepted</label><strong>${esc(c.exams)}</strong></div>
        </div>
        <div class="compare-shell" style="margin-top:26px">
          <h2 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:12px">Fee Structure, Recognition &amp; Admission Checklist</h2>
          <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Parameter</th><th>Verified Note</th></tr></thead><tbody>
            <tr><td>Programmes Highlighted</td><td>${esc(c.courses)}</td></tr>
            <tr><td>Multi-Year Total Cost Context</td><td>${esc(c.totalFee)}</td></tr>
            <tr><td>Accreditation / Approvals</td><td>${esc(c.accreditation)}</td></tr>
            <tr><td>Official Admissions Portal</td><td><a href="${esc(c.officialUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--sapphire-deep);text-decoration:underline">${esc(c.officialUrl)} ↗</a></td></tr>
          </tbody></table></div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:20px">
            <button class="btn btn-primary" data-open-consult data-consult-topic="${esc(c.stream)}" data-consult-note="Enquiry for ${esc(c.name)}">Book 1-on-1 Guidance for ${esc(c.short)}</button>
            <a href="../../compare-colleges/?ids=${esc(compareIds)}" class="btn btn-secondary">Compare ${esc(c.short)} with Peers →</a>
          </div>
        </div>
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
      title: ch.title,
      description: ch.description,
      schemas: [courseSchema],
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Courses', href: '../../courses.html', url: '/courses.html' },
        { name: ch.slug.toUpperCase(), href: './', url: `/courses/${ch.slug}/` }
      ],
      h1: ch.h1,
      heroLead: ch.heroLead,
      heroPills: `<a href="../../${esc(ch.relatedGuide.replace(/^\.\.\//, ''))}" class="ph-pill">Counselling Strategy →</a><a href="../../colleges.html?stream=${encodeURIComponent(ch.collegesFilter)}" class="ph-pill">Browse Matching Colleges →</a>`,
      mainHtml: `<section class="section"><div class="container">
        <div class="aeo-box">
          <h2>Direct Answer</h2>
          <p>${esc(ch.directAnswer)}</p>
          <div class="aeo-meta"><span>Last updated: December 2026</span><a href="../../${esc(ch.relatedGuide.replace(/^\.\.\//, ''))}">Read Related Counselling Guide →</a></div>
        </div>
        <div class="detail-facts">
          <div class="detail-fact-card"><label>Minimum Eligibility</label><strong>${esc(ch.eligibility)}</strong></div>
          <div class="detail-fact-card"><label>Standard Duration</label><strong>${esc(ch.duration)}</strong></div>
          <div class="detail-fact-card"><label>Key Entrance Exams</label><strong>${esc(ch.exams)}</strong></div>
          <div class="detail-fact-card"><label>Indicative Annual Tuition</label><strong>${esc(ch.feeRange)}</strong></div>
        </div>
        <div class="compare-shell" style="margin-top:24px">
          <h2 style="font-family:var(--font-display);font-size:1.35rem;margin-bottom:10px">Popular Specializations &amp; Pathways</h2>
          <ul style="display:grid;gap:8px;padding-left:18px;color:var(--midnight)">${ch.specs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
        ${matchingCols.length ? `<div class="section-header" style="margin-top:44px"><div><p class="section-eyebrow">Explore Colleges</p><h2 class="section-title">Featured Institutions to Compare</h2></div></div><div class="college-grid">${matchingCols.map(c => renderCollegeCardHtml(c, '../../')).join('')}</div>` : ''}
      </div></section>`
    }), { indexable: true, slugPath: `/courses/${ch.slug}/` });
  }

  // 3.4 5 Study Abroad Country Guides (study-abroad/<slug>/index.html)
  for (const sa of STUDY_ABROAD_COUNTRIES) {
    writeOut(`study-abroad/${sa.slug}/index.html`, renderPage({
      base: '../../',
      pageKey: 'country-detail',
      slugPath: `/study-abroad/${sa.slug}/`,
      title: sa.title,
      description: sa.description,
      breadcrumbs: [
        { name: 'Home', href: '../../index.html', url: '/index.html' },
        { name: 'Study Abroad', href: '../../study-abroad.html', url: '/study-abroad.html' },
        { name: sa.name, href: './', url: `/study-abroad/${sa.slug}/` }
      ],
      h1: sa.h1,
      heroLead: sa.heroLead,
      heroPills: `<a href="${esc(sa.visaUrl)}" target="_blank" rel="noopener noreferrer" class="ph-pill">Official Visa Source ↗</a><button class="ph-pill" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${esc(sa.name)}">Book Abroad Session</button>`,
      mainHtml: `<section class="section"><div class="container">
        <div class="aeo-box">
          <h2>Direct Summary for Indian Applicants</h2>
          <p>${esc(sa.directAnswer)}</p>
          <div class="aeo-meta"><span>Verify visa caps on official embassy site</span><a href="${esc(sa.visaUrl)}" target="_blank" rel="noopener noreferrer">Official Immigration Portal ↗</a></div>
        </div>
        <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Planning Factor</th><th>Guidance Range / Rule</th></tr></thead><tbody>
          <tr><td>Indicative Annual Tuition</td><td>${esc(sa.tuition)}</td></tr>
          <tr><td>Living &amp; Statutory Proof</td><td>${esc(sa.living)}</td></tr>
          <tr><td>Language &amp; Entrance Tests</td><td>${esc(sa.tests)}</td></tr>
          <tr><td>Primary Intakes</td><td>${esc(sa.intakes)}</td></tr>
          <tr><td>Post-Study Work Note</td><td>${esc(sa.workNote)}</td></tr>
        </tbody></table></div>
        <div class="cta-banner" style="margin-top:36px">
          <div><h2>Need University Shortlisting &amp; SOP Checklist for ${esc(sa.name)}?</h2><p>Connect with our counselling desk to verify realistic university tiers, intake deadlines, and official financial document lists.</p></div>
          <button class="btn btn-primary" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Shortlist ${esc(sa.name)}">Request ${esc(sa.name)} Consultation</button>
        </div>
      </div></section>`
    }), { indexable: true, slugPath: `/study-abroad/${sa.slug}/` });
  }

  // 3.5 6 Standalone Blog Articles (blog/<slug>/index.html)
  for (const b of BLOG_PAGES) {
    const blogMeta = DATA.blogs.find(x => x.slug === b.slug);
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: b.h1,
      description: b.description,
      datePublished: b.date,
      dateModified: b.updated,
      image: blogMeta?.img || 'https://images.unsplash.com/photo-1659292862395-2ded345088df?w=1200&q=80&auto=format&fit=crop',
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
            <div><strong>Written &amp; Maintained by Dev Chitransh</strong><p>Counselling &amp; Editorial Operations Lead, Admission-360 · Updated ${esc(b.updated)} · <a href="../../about.html" style="color:var(--sapphire-deep);text-decoration:underline">Meet Our Team →</a></p></div>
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
            <h3 style="font-family:var(--font-display);font-size:1.15rem;margin-bottom:8px">Need Personalised Help?</h3>
            <p style="font-size:.84rem;color:var(--muted);line-height:1.55;margin-bottom:14px">Speak with an Admission-360 counsellor for shortlist clarity, fee comparisons, and choice filling.</p>
            <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-note="Guide: ${esc(b.slug)}">Book 1-on-1 Session</button>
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
      ogImage: blogMeta?.img,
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

  console.log('✓ 25 clean-URL subpages built');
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
    h1: 'We Could Not Find That Page (404)',
    heroLead: 'The URL may have moved during our site upgrade, or it was typed incorrectly. Jump directly to our verified directories below.',
    mainHtml: `<section class="section"><div class="container">
      <div class="portal-grid">
        <div class="portal-card"><strong>Homepage</strong><span>Return to Admission-360 search &amp; overview</span><a href="/index.html">Go to Homepage →</a></div>
        <div class="portal-card"><strong>Colleges Directory</strong><span>Filter 18 colleges &amp; compare fees</span><a href="/colleges.html">Browse Colleges →</a></div>
        <div class="portal-card"><strong>Courses After 12th</strong><span>B.Tech, MBA, MBBS, BBA/BCA guides</span><a href="/courses.html">Explore Courses →</a></div>
        <div class="portal-card"><strong>Counselling &amp; Pricing</strong><span>JoSAA, UPTAC &amp; NEET MCC guidance</span><a href="/admissions.html">View Admissions →</a></div>
        <div class="portal-card"><strong>Admission Blog</strong><span>Cutoff, online degree &amp; round guides</span><a href="/blog.html">Read Guides →</a></div>
        <div class="portal-card"><strong>Contact Noida HQ</strong><span>Call +91 7500803666 or message Desk</span><a href="/contact.html">Contact Us →</a></div>
      </div>
    </div></section>`
  }), { indexable: false });

  const robotsTxt = `User-agent: *
Allow: /
Disallow: /archive/
Disallow: /scripts/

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

buildHomePage();
buildRootPages();
buildCleanSubpages();
buildInfraFiles();
