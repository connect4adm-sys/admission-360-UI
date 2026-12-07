/* ============================================================
   ADMISSION-360 — SHARED LAYOUT, HEADER, FOOTER, MODAL & MOTION
   Progressive-enhancement safe: skips header/footer injection
   if already pre-rendered in static HTML for SEO/AIO.
   ============================================================ */
(function () {
  const D = window.A360_DATA || {};
  const C = window.A360_CONFIG || { whatsappNumber: '917500803666' };
  const page = document.body.dataset.page || 'home';
  const BASE = document.body.dataset.base || '';
  const track = (ev, p) => window.A360_TRACK?.(ev, p);

  const ICONS = {
    cap: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    phone: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    wa: '<svg class="icon" viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    menu: '<svg class="icon" viewBox="0 0 24 24"><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 10 6" fill="none"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    chevDown: '<svg class="icon" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>',
    arrow: '<svg class="icon" viewBox="0 0 24 24"><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    pin: '<svg class="icon" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
    cog: '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    chart: '<svg class="icon" viewBox="0 0 24 24"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>',
    steth: '<svg class="icon" viewBox="0 0 24 24"><path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/></svg>',
    scale: '<svg class="icon" viewBox="0 0 24 24"><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/></svg>',
    code: '<svg class="icon" viewBox="0 0 24 24"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    pill: '<svg class="icon" viewBox="0 0 24 24"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>',
    building: '<svg class="icon" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
    palette: '<svg class="icon" viewBox="0 0 24 24"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.62-.75 1.62-1.68 0-.43-.17-.83-.43-1.13-.27-.31-.43-.7-.43-1.13 0-.93.75-1.68 1.68-1.68H16c3.31 0 6-2.69 6-6 0-5.5-4.5-10-10-10z"/></svg>',
    briefcase: '<svg class="icon" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="6" rx="2"/><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    gradCap: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    external: '<svg class="icon" viewBox="0 0 24 24"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>',
    trophy: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    calendar: '<svg class="icon" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>',
    book: '<svg class="icon" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
  };
  window.A360_ICONS = ICONS;

  const isActive = (key) => page === key ? ' aria-current="page"' : '';
  const waHref = D.brand?.whatsappHref || `https://wa.me/${C.whatsappNumber}?text=${encodeURIComponent(C.whatsappDefaultText || 'Hi Admission-360, I visited your website and need admission & counselling guidance.')}`;
  const phoneHref = D.brand?.phoneHref || 'tel:+917500803666';
  const phoneDisplay = D.brand?.phone || '+91 7500803666';

  /* 1. Inject Scroll Progress Bar */
  if (!document.querySelector('.scroll-progress')) {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
  }

  /* 2. Render Shared Header ONLY if not already statically pre-rendered */
  const headerMount = document.getElementById('siteHeader');
  if (headerMount && !document.getElementById('header')) {
    headerMount.outerHTML = `
<header class="site-header" id="header">
  <div class="container nav-inner">
    <a href="${BASE}index.html" class="logo logo-brand" aria-label="Admission360 home">
      <img src="${BASE}assets/img/admission-360-wordmark.png" alt="Admission360 — College, Course, Admission, Career" class="logo-wordmark" width="880" height="213" decoding="async" fetchpriority="high">
    </a>

    <nav class="main-nav" aria-label="Primary">
      <div class="nav-item">
        <a href="${BASE}colleges.html" class="nav-link"${isActive('colleges')}>Colleges ${ICONS.chev}</a>
        <div class="mega">
          <div class="mega-grid">
            <div class="mega-col"><h4>By Stream</h4>
              <a href="${BASE}colleges.html?stream=Engineering">${ICONS.cog}Engineering</a>
              <a href="${BASE}colleges.html?stream=Management%20%26%20MBA">${ICONS.chart}Management</a>
              <a href="${BASE}colleges.html?stream=Medical">${ICONS.steth}Medical</a>
              <a href="${BASE}colleges.html?stream=Law">${ICONS.scale}Law</a>
              <a href="${BASE}colleges.html?stream=Design%20%26%20Arts">${ICONS.palette}Design</a>
              <a href="${BASE}colleges.html?stream=Computer%20Applications">${ICONS.code}Computer Apps</a>
            </div>
            <div class="mega-col"><h4>By Location</h4>
              <a href="${BASE}colleges.html?city=Delhi%20NCR">${ICONS.pin}Delhi NCR</a>
              <a href="${BASE}colleges.html?city=Bangalore">${ICONS.pin}Bangalore</a>
              <a href="${BASE}colleges.html?city=Mumbai">${ICONS.pin}Mumbai</a>
              <a href="${BASE}colleges.html?city=Pune">${ICONS.pin}Pune</a>
              <a href="${BASE}colleges.html?city=Hyderabad">${ICONS.pin}Hyderabad</a>
              <a href="${BASE}colleges.html?city=Chennai">${ICONS.pin}Chennai</a>
            </div>
            <div class="mega-col"><h4>Tools &amp; Top Profiles</h4>
              <a href="${BASE}compare-colleges/">${ICONS.chart}Compare Colleges</a>
              <a href="${BASE}rankings.html">${ICONS.trophy}NIRF Rankings (11 Categories)</a>
              <a href="${BASE}colleges/iit-madras/">${ICONS.building}IIT Madras (NIRF #1)</a>
              <a href="${BASE}colleges/aiims-new-delhi/">${ICONS.steth}AIIMS New Delhi</a>
              <a href="${BASE}colleges/abes-engineering-college/">${ICONS.building}ABES Engineering College</a>
              <a href="${BASE}colleges/bennett-university/">${ICONS.building}Bennett University</a>
            </div>
            <div class="mega-feature">
              <img src="${BASE}assets/img/nav/menu-ugc-verify.jpg" alt="Indian university campus" width="72" height="54" loading="lazy">
              <div><strong>How to verify UGC &amp; AICTE recognition</strong><p>Check annual vs. total fees, approvals, and accepted exams before applying.</p></div>
            </div>
          </div>
        </div>
      </div>
      <div class="nav-item">
        <a href="${BASE}courses.html" class="nav-link"${isActive('courses')}>Courses ${ICONS.chev}</a>
        <div class="mega">
          <div class="mega-grid">
            <div class="mega-col"><h4>Priority Guides</h4>
              <a href="${BASE}courses/btech/">${ICONS.book}B.Tech Guide</a>
              <a href="${BASE}courses/mba/">${ICONS.chart}MBA &amp; PGDM Guide</a>
              <a href="${BASE}courses/mbbs/">${ICONS.steth}MBBS Guide</a>
              <a href="${BASE}courses/bba-bca/">${ICONS.briefcase}BBA &amp; BCA Guide</a>
              <a href="${BASE}courses/law-clat/">${ICONS.scale}Law &amp; CLAT Guide</a>
              <a href="${BASE}courses/bcom-commerce/">${ICONS.book}B.Com &amp; Commerce</a>
              <a href="${BASE}courses/polytechnic-after-10th/">${ICONS.cog}After 10th / Polytechnic</a>
            </div>
            <div class="mega-col"><h4>By Level</h4>
              <a href="${BASE}courses.html?level=UG">${ICONS.book}Undergraduate</a>
              <a href="${BASE}courses.html?level=PG">${ICONS.gradCap}Postgraduate</a>
              <a href="${BASE}courses.html?level=Diploma">${ICONS.briefcase}Diploma</a>
              <a href="${BASE}online-degrees.html">${ICONS.code}Online Degrees (17)</a>
            </div>
            <div class="mega-col"><h4>By Career Goal</h4>
              <a href="${BASE}courses.html?goal=High-placement">${ICONS.chart}High-placement courses</a>
              <a href="${BASE}courses.html?goal=Government-exam">${ICONS.building}Government-exam pathways</a>
              <a href="${BASE}courses.html?goal=Research">${ICONS.search}Research-oriented</a>
            </div>
          </div>
        </div>
      </div>
      <div class="nav-item">
        <a href="${BASE}exams.html" class="nav-link"${isActive('exams')}>Exams ${ICONS.chev}</a>
        <div class="mega mega-center">
          <div class="mega-grid">
            <div class="mega-col"><h4>Engineering &amp; Tech</h4>
              <a href="${BASE}exams.html#jee">${ICONS.cog}JEE Main 2027</a>
              <a href="${BASE}exams.html#jee-adv">${ICONS.cog}JEE Advanced (IITs)</a>
              <a href="${BASE}exams.html#gate">${ICONS.cog}GATE (M.Tech / PSU)</a>
              <a href="${BASE}exams.html#uptac">${ICONS.building}UPTAC (AKTU)</a>
              <a href="${BASE}exams.html#mht-cet">${ICONS.cog}MHT-CET</a>
            </div>
            <div class="mega-col"><h4>Medical, Central &amp; Law</h4>
              <a href="${BASE}exams.html#neet">${ICONS.steth}NEET UG (MBBS / BDS)</a>
              <a href="${BASE}exams.html#cuet-ug">${ICONS.gradCap}CUET UG (DU / BHU)</a>
              <a href="${BASE}exams.html#cuet-pg">${ICONS.gradCap}CUET PG 2027</a>
              <a href="${BASE}exams.html#clat">${ICONS.scale}CLAT (24 NLUs)</a>
            </div>
            <div class="mega-col"><h4>MBA &amp; Counselling Hubs</h4>
              <a href="${BASE}exams.html#cat">${ICONS.chart}CAT (IIMs / B-Schools)</a>
              <a href="${BASE}exams.html#xat">${ICONS.chart}XAT (XLRI)</a>
              <a href="${BASE}exams.html#cmat">${ICONS.chart}CMAT 2027</a>
              <a href="${BASE}neet-guidance.html">${ICONS.steth}NEET Cutoff Explorer</a>
              <a href="${BASE}engineering-counselling/">${ICONS.cog}JoSAA &amp; CSAB Strategy</a>
            </div>
            <div class="mega-feature">
              <img src="${BASE}assets/img/nav/menu-exam-calendar.jpg" alt="Entrance exam calendar and official portals" width="72" height="54" loading="lazy">
              <div><strong>2026–27 &amp; 2027–28 Official Exam Calendar</strong><p>View confirmed NTA JEE Main, CMAT, CUET PG dates, eligibility &amp; counselling links.</p></div>
            </div>
          </div>
        </div>
      </div>
      <div class="nav-item">
        <a href="${BASE}admissions.html" class="nav-link"${isActive('admissions')}>Admissions ${ICONS.chev}</a>
        <div class="mega mega-sm">
          <div class="mega-grid">
            <div class="mega-col"><h4>Counselling &amp; Funding</h4>
              <a href="${BASE}admissions.html">${ICONS.check}Admissions &amp; Pricing</a>
              <a href="${BASE}scholarships-education-loans/">${ICONS.trophy}Scholarships &amp; Education Loans</a>
              <a href="${BASE}live-forms.html">${ICONS.calendar}Application Forms (27)</a>
              <a href="${BASE}blog/avoid-admission-counselling-scams-india/">${ICONS.scale}Spot Admission Scams</a>
            </div>
          </div>
        </div>
      </div>
      <div class="nav-item"><a href="${BASE}rankings.html" class="nav-link"${isActive('rankings')}>Rankings</a></div>
      <div class="nav-item"><a href="${BASE}reviews.html" class="nav-link"${isActive('reviews')}>Reviews</a></div>
      <div class="nav-item"><a href="${BASE}study-abroad.html" class="nav-link"${isActive('study-abroad')}>Study Abroad</a></div>
      <div class="nav-item"><a href="${BASE}resources.html" class="nav-link"${isActive('resources')}>Resources</a></div>
    </nav>

    <div class="nav-actions">
      <a class="wa-icon-btn" href="${waHref}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" data-track="whatsapp_click">${ICONS.wa}</a>
      <button class="btn btn-primary btn-sm consult-cta" data-open-consult aria-label="Book 1-on-1 Counselling">
        ${ICONS.phone}<span>1-on-1 Counselling</span>
      </button>
      <button class="mobile-toggle" aria-label="Open menu" aria-expanded="false" id="mobileToggle">${ICONS.menu}</button>
    </div>
  </div>
</header>
<nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation">
    <details><summary>Colleges ${ICONS.chevDown}</summary><a href="${BASE}colleges.html">All India Colleges</a><a href="${BASE}compare-colleges/">Compare Colleges</a><a href="${BASE}colleges.html?stream=Engineering">Engineering</a><a href="${BASE}colleges.html?stream=Management%20%26%20MBA">Management</a><a href="${BASE}colleges.html?stream=Medical">Medical</a><a href="${BASE}colleges.html?stream=Law">Law</a><a href="${BASE}colleges.html?city=Delhi%20NCR">Delhi NCR</a><a href="${BASE}colleges.html?city=Bangalore">Bangalore</a></details>
    <details><summary>Courses ${ICONS.chevDown}</summary><a href="${BASE}courses.html">All Courses</a><a href="${BASE}courses/btech/">B.Tech Guide</a><a href="${BASE}courses/mba/">MBA Guide</a><a href="${BASE}courses/mbbs/">MBBS Guide</a><a href="${BASE}courses/bba-bca/">BBA &amp; BCA Guide</a><a href="${BASE}online-degrees.html">Online Degrees (17)</a></details>
    <details><summary>Exams &amp; Counselling ${ICONS.chevDown}</summary><a href="${BASE}exams.html">All Entrance Exams</a><a href="${BASE}neet-guidance.html">NEET UG Cutoffs &amp; MCC</a><a href="${BASE}private-medical-college-fees/">Private MBBS Fees</a><a href="${BASE}mbbs-abroad-vs-private-india/">MBBS Abroad vs Private</a><a href="${BASE}engineering-counselling/">JoSAA, CSAB &amp; UPTAC</a><a href="${BASE}state-engineering-counselling/">MHT-CET, KCET &amp; WBJEE</a><a href="${BASE}cuet-ug-counselling/">CUET UG Counselling</a><a href="${BASE}mba-admission-guidance/">MBA Admission Guidance</a></details>
    <details><summary>Admissions &amp; Forms ${ICONS.chevDown}</summary><a href="${BASE}admissions.html">Admissions &amp; Pricing</a><a href="${BASE}live-forms.html">Live Application Forms</a><a href="${BASE}scholarships-education-loans/">Scholarships &amp; Loans</a></details>
    <a href="${BASE}rankings.html" class="mobile-link"${isActive('rankings')}>Rankings (NIRF)</a>
    <a href="${BASE}reviews.html" class="mobile-link"${isActive('reviews')}>Reviews</a>
    <a href="${BASE}study-abroad.html" class="mobile-link"${isActive('study-abroad')}>Study Abroad</a>
    <a href="${BASE}blog.html" class="mobile-link"${isActive('blog')}>Blog &amp; Guides</a>
    <a href="${BASE}resources.html" class="mobile-link"${isActive('resources')}>Checklists &amp; Resources</a>
    <a href="${BASE}about.html" class="mobile-link"${isActive('about')}>About Us</a>
    <a href="${BASE}contact.html" class="mobile-link"${isActive('contact')}>Contact &amp; Noida HQ</a>
    <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-block" data-track="whatsapp_click" style="margin-top:14px">${ICONS.wa} Chat on WhatsApp</a>
    <button class="btn btn-primary btn-block" data-open-consult>Book 1-on-1 Counselling</button>
</nav>`;
  }

  /* 3. Render Shared Footer ONLY if not already statically pre-rendered */
  const footerMount = document.getElementById('siteFooter');
  if (footerMount && !document.querySelector('footer.site-footer')) {
    footerMount.outerHTML = `
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="${BASE}index.html" class="logo" aria-label="Admission360 home">
          <img src="${BASE}assets/img/admission-360-logo.jpg" alt="Admission-360 Official Logo" class="logo-img" width="44" height="44" loading="lazy" decoding="async">
          <span>Admission<em>360</em></span>
        </a>
        <p>Independent education guidance and admission counselling resource for Indian &amp; study-abroad aspirants.</p>
        <div class="footer-contact-meta">
          <a href="${phoneHref}" data-track="call_click">📞 ${phoneDisplay}</a>
          <a href="${D.brand?.emailHref || 'mailto:hello@admission-360.com'}">✉ ${D.brand?.email || 'hello@admission-360.com'}</a>
          <a href="${waHref}" target="_blank" rel="noopener noreferrer" data-track="whatsapp_click">💬 WhatsApp Counselling Desk</a>
          <span>📍 ${D.brand?.hq || 'C-240, Golden I - Techzone IV, Noida Extension, UP - 201306'}</span>
        </div>
        <p class="footer-disclaimer">Admission-360 is an independent educational consultancy platform. We do not guarantee seats or ranks. Always verify critical dates, cutoffs, and fees on official university and exam portals before paying fees.</p>
      </div>
      <div class="footer-col"><h3>Explore</h3><a href="${BASE}colleges.html">Colleges</a><a href="${BASE}courses.html">Courses</a><a href="${BASE}exams.html">Entrance Exams</a><a href="${BASE}rankings.html">NIRF Rankings</a><a href="${BASE}compare-colleges/">Compare Colleges</a><a href="${BASE}online-degrees.html">Online Degrees</a></div>
      <div class="footer-col"><h3>Counselling</h3><a href="${BASE}admissions.html">Admissions &amp; Pricing</a><a href="${BASE}neet-guidance.html">NEET UG Guidance</a><a href="${BASE}engineering-counselling/">JoSAA &amp; UPTAC</a><a href="${BASE}state-engineering-counselling/">State Engineering CETs</a><a href="${BASE}cuet-ug-counselling/">CUET UG Counselling</a><a href="${BASE}mba-admission-guidance/">MBA Guidance</a><a href="${BASE}private-medical-college-fees/">Private MBBS Fees</a><a href="${BASE}mbbs-abroad-vs-private-india/">MBBS Abroad Rules</a></div>
      <div class="footer-col"><h3>Resources &amp; Info</h3><a href="${BASE}study-abroad.html">Study Abroad</a><a href="${BASE}scholarships-education-loans/">Scholarships &amp; Loans</a><a href="${BASE}live-forms.html">Application Forms</a><a href="${BASE}blog.html">Blog &amp; Guides</a><a href="${BASE}resources.html">Checklists &amp; Tools</a><a href="${BASE}reviews.html">Student Reviews</a><a href="${BASE}about.html">About Us</a><a href="${BASE}contact.html">Contact &amp; HQ</a></div>
      <div class="footer-col"><h3>Legal</h3><a href="${BASE}legal.html#privacy">Privacy Policy</a><a href="${BASE}legal.html#terms">Terms of Use</a><a href="${BASE}legal.html#refund">Refund Policy</a><a href="${BASE}legal.html#cookies">Cookie Policy</a><a href="${BASE}legal.html#disclaimer">Disclaimer</a></div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Admission 360. Independent Educational Guidance.</span>
      <div class="social-row" aria-label="Social links">
        <a href="${D.brand?.socials?.instagram || '#'}" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg class="icon" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg></a>
        <a href="${D.brand?.socials?.youtube || '#'}" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><svg class="icon" viewBox="0 0 24 24"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg></a>
        <a href="${D.brand?.socials?.linkedin || '#'}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg class="icon" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg></a>
      </div>
    </div>
  </div>
</footer>`;
  }

  /* 3B. Live Footer Hydration from Admin CMS (when published) */
  (function hydratePublishedFooter() {
    if (location.protocol === 'file:') return;
    const footerEl = document.querySelector('footer.site-footer');
    if (!footerEl) return;
    const escHtml = s => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const socialIcon = id => id === 'instagram'
      ? '<svg class="icon" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>'
      : id === 'youtube'
        ? '<svg class="icon" viewBox="0 0 24 24"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>'
        : id === 'linkedin'
          ? '<svg class="icon" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>'
          : '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>';
    const applyFooterCfg = cfg => {
      if (!cfg || !Array.isArray(cfg.columns)) return;
      const ct = cfg.contact || {};
      const cols = cfg.columns.filter(c => c.visible !== false);
      const socials = (cfg.socials || []).filter(s => s.visible !== false && s.url);
      const gridStyle = cols.length !== 4 ? ` style="grid-template-columns:1.5fr repeat(${Math.max(1, cols.length)},minmax(0,1fr))"` : '';
      const resolveUrl = raw => /^(https?:|mailto:|tel:)/i.test(String(raw || '')) ? raw : `${BASE}${String(raw || '').replace(/^\/+/, '')}`;
      footerEl.outerHTML = `<footer class="site-footer"><div class="container"><div class="footer-grid"${gridStyle}><div class="footer-brand"><a href="${BASE}index.html" class="logo" aria-label="Admission360 home"><img src="${BASE}assets/img/admission-360-logo.jpg" alt="Admission-360 Official Logo" class="logo-img" width="44" height="44" loading="lazy" decoding="async"><span>Admission<em>360</em></span></a><p>${escHtml(cfg.brandTagline || '')}</p><div class="footer-contact-meta">${ct.showPhone !== false ? `<a href="${escHtml(ct.phoneHref || `tel:${ct.phone}`)}" data-track="call_click">📞 ${escHtml(ct.phone)}</a>` : ''}${ct.showEmail !== false ? `<a href="${escHtml(ct.emailHref || `mailto:${ct.email}`)}">✉ ${escHtml(ct.email)}</a>` : ''}${ct.showWhatsapp !== false ? `<a href="${escHtml(ct.whatsappHref)}" target="_blank" rel="noopener noreferrer" data-track="whatsapp_click">💬 ${escHtml(ct.whatsappLabel || 'WhatsApp Counselling Desk')}</a>` : ''}${ct.showAddress !== false ? `<span>📍 ${escHtml(ct.address)}</span>` : ''}</div>${cfg.disclaimer ? `<p class="footer-disclaimer">${escHtml(cfg.disclaimer)}</p>` : ''}</div>${cols.map(col => `<div class="footer-col"><h3>${escHtml(col.title)}</h3>${(col.links || []).filter(l => l.visible !== false).map(l => { const h = resolveUrl(l.url); const ext = /^https?:/i.test(h); return `<a href="${escHtml(h)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>${escHtml(l.label)}</a>`; }).join('')}</div>`).join('')}</div><div class="footer-bottom"><span>${escHtml(cfg.copyrightText || '')}</span><div class="social-row" aria-label="Social links">${socials.map(s => `<a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escHtml(s.label)}">${socialIcon(s.id)}</a>`).join('')}</div></div></div></footer>`;
    };
    const ep = location.hostname.endsWith('.github.io') ? `${BASE}assets/data/footer-config.json` : '/api/public/footer';
    fetch(ep, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => { if (data && data.config && data.versionId > 1) applyFooterCfg(data.config); })
      .catch(() => { });

    const setEp = location.hostname.endsWith('.github.io') ? `${BASE}assets/data/site-settings.json` : '/api/public/settings';
    fetch(setEp, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const ann = data?.settings?.announcements;
        if (ann?.enabled && ann.text && !document.getElementById('a360Announcement')) {
          const bar = document.createElement('div');
          bar.id = 'a360Announcement';
          bar.style.cssText = 'background:#06457F;color:#fff;text-align:center;padding:8px 14px;font-size:.84rem;font-weight:600;display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap';
          bar.innerHTML = `<span>${escHtml(ann.text)}</span>${ann.ctaLabel ? `<button type="button" class="btn btn-sm" style="background:#fff;color:#06457F;padding:4px 10px;border-radius:999px;font-size:.76rem;font-weight:700" data-open-consult>${escHtml(ann.ctaLabel)}</button>` : ''}`;
          const mainEl = document.querySelector('main');
          if (mainEl) mainEl.prepend(bar);
        }
      })
      .catch(() => { });
  })();

  /* 4. Inject Shared Consultation Modal, Toast & Mobile Sticky Bar */
  if (!document.getElementById('consultModal')) {
    document.body.insertAdjacentHTML('beforeend', `
<div class="consult-modal" id="consultModal" role="dialog" aria-modal="true" aria-labelledby="consultTitle" aria-hidden="true">
  <div class="consult-backdrop" data-close></div>
  <div class="consult-dialog">
    <button class="consult-close" data-close aria-label="Close">×</button>
    <div class="consult-media">
      <img src="${BASE}assets/img/counsellor-portrait.jpg" alt="Admission-360 Indian education counsellor" width="380" height="480" loading="lazy" decoding="async">
      <div class="consult-live"><span class="live-dot"></span><span>Counsellors Available</span></div>
      <div class="consult-media-caption">
        <h3>Your shortlist, sorted.</h3>
        <div class="consult-media-pills">
          <span>15-min free call</span>
          <span>Zero spam</span>
          <span>Noida HQ</span>
        </div>
      </div>
    </div>
    <div class="consult-body">
      <span class="consult-badge">${ICONS.check}Free 1-on-1 Session</span>
      <h2 id="consultTitle">Stuck between colleges? Let’s sort it.</h2>
      <p id="consultSub">Real numbers on JoSAA, NEET, UPTAC, private fees, or study abroad. No sales pitch.</p>
      <div class="consult-source-pill" id="consultSourceBox" hidden></div>
      <form id="consultForm" novalidate>
        <input type="hidden" id="cSourceTopic" value="">
        <input type="text" name="_gotcha" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px;opacity:0;width:1px;height:1px" aria-hidden="true">
        <div class="consult-row">
          <div class="consult-field"><label for="cName">Full name</label><input type="text" id="cName" placeholder="e.g. Aarav Sharma" autocomplete="name" required></div>
          <div class="consult-field"><label for="cPhone">Phone number</label><div class="phone-input"><span class="prefix">+91</span><input type="tel" id="cPhone" placeholder="10-digit mobile" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="tel-national" required></div></div>
        </div>
        <div class="consult-field"><label for="cGoal">Service / Stream</label>
          <select id="cGoal">
            <option value="">Select stream or service</option>
            <option>Engineering (B.Tech / JoSAA / UPTAC)</option>
            <option>Medical (MBBS / NEET MCC / State)</option>
            <option>Management &amp; MBA / PGDM</option>
            <option>Private University Direct Admission</option>
            <option>Management / NRI / LE Quota</option>
            <option>Online Degree Program</option>
            <option>Study Abroad</option>
            <option>Premium Services (SOP / LOR / PI)</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary consult-submit">Book My Free Call ${ICONS.arrow}</button>
        <p class="consult-consent">By continuing, you agree to our <a href="${BASE}legal.html#privacy">Privacy Policy</a> &amp; <a href="${BASE}legal.html#disclaimer">Disclaimer</a>.</p>
      </form>
      <div id="consultStatus" style="margin-top:12px;display:none"></div>
      <div class="consult-alt-row">
        <a href="${waHref}" target="_blank" rel="noopener noreferrer" data-track="whatsapp_click">${ICONS.wa} WhatsApp</a>
        <span aria-hidden="true">·</span>
        <a href="${phoneHref}" data-track="call_click">${phoneDisplay}</a>
      </div>
      <div class="consult-micro-trust">✓ Free 15-min call &nbsp;·&nbsp; ✓ Zero fake seat promises &nbsp;·&nbsp; ✓ Clear fee math</div>
    </div>
  </div>
</div>
<div class="mobile-cta-bar" id="mobileCtaBar">
  <a href="${phoneHref}" class="btn btn-secondary" data-track="call_click" aria-label="Call Admission-360">${ICONS.phone} Call</a>
  <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="btn btn-wa" data-track="whatsapp_click" aria-label="WhatsApp Admission-360">${ICONS.wa} WhatsApp</a>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`);
  }

  /* 5. Toast Helper */
  let toastTimer;
  window.showToast = function (msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
  };

  /* Track outbound call & whatsapp clicks */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-track]');
    if (t) track(t.dataset.track, { href: t.getAttribute('href') || '' });
  });

  /* 6. Header Scroll & Fallback Scroll Progress (rAF-throttled) */
  const header = document.getElementById('header');
  const supportsScrollTimeline = CSS.supports && CSS.supports('animation-timeline', 'scroll()');
  let scrollTicking = false;
  let wasScrolled = false;
  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const isScrolled = y > 8;
      if (header && isScrolled !== wasScrolled) {
        header.classList.toggle('scrolled', isScrolled);
        wasScrolled = isScrolled;
      }
      if (!supportsScrollTimeline) {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        doc.style.setProperty('--scroll-p', p.toFixed(4));
      }
      scrollTicking = false;
    });
  }, { passive: true });

  /* 7. Mobile Drawer */
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileNav = document.getElementById('mobileNav');
  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }));
  }

  /* 7B. Desktop Mega-Menu Hover Intent (180ms grace prevents accidental close) */
  const megaNavItems = document.querySelectorAll('.main-nav .nav-item');
  megaNavItems.forEach(item => {
    if (!item.querySelector('.mega')) return;
    let closeTimer = null;
    const openItem = () => {
      clearTimeout(closeTimer);
      megaNavItems.forEach(other => { if (other !== item) other.classList.remove('open'); });
      item.classList.add('open');
    };
    const scheduleClose = () => {
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => item.classList.remove('open'), 180);
    };
    item.addEventListener('mouseenter', openItem);
    item.addEventListener('mouseleave', scheduleClose);
    item.addEventListener('focusin', openItem);
    item.addEventListener('focusout', () => setTimeout(() => {
      if (!item.contains(document.activeElement)) item.classList.remove('open');
    }, 120));
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') megaNavItems.forEach(i => i.classList.remove('open'));
  });

  /* 8. IntersectionObserver Scroll Reveals & Count-Up Stats */
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let revealObserver = null;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  }
  window.observeReveals = function (root = document) {
    root.querySelectorAll('.reveal, .reveal-scale').forEach(el => {
      if (el.classList.contains('visible')) return;
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add('visible');
    });
  };
  window.observeReveals();

  /* 9. Consultation Modal Open/Close with Pre-filled Topic & Honest Lead Submission */
  const CONSULT_COPY_POOL = [
    {
      title: 'Stuck between colleges? Let’s sort it.',
      sub: 'Real numbers on JoSAA, NEET, UPTAC, private fees, or study abroad. No sales pitch.'
    },
    {
      title: 'Skip the 40-tab spiral.',
      sub: 'Tell us your rank, stream, and budget, and we’ll narrow down a realistic shortlist.'
    },
    {
      title: 'Need a real sanity check?',
      sub: '15 minutes with our Noida desk on cutoffs, total fees, and backup options.'
    },
    {
      title: 'Let’s map out your next move.',
      sub: 'Straight answers on admissions, counselling rounds, and fee breakdowns.'
    }
  ];
  const consultModal = document.getElementById('consultModal');
  let lastConsultTrigger = null;

  window.openConsult = function (topic, note) {
    if (!consultModal) return;
    lastConsultTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const bodyType = document.body?.dataset?.entityType || '';
    const bodyLabel = document.body?.dataset?.entityLabel || '';
    const explicitTopic = (note || topic || '').trim();
    const resolvedTopic = explicitTopic || bodyLabel || 'Direct Enquiry — General Admission Guidance';
    const resolvedCategory = (topic || bodyType || 'General Admission').trim();

    const sel = document.getElementById('cGoal');
    if (sel) {
      const raw = `${resolvedTopic} ${resolvedCategory}`.toLowerCase();
      let targetKey = topic || '';
      if (/abroad|study-abroad|canada|usa|uk|united kingdom|australia|germany|new zealand|uae|france|netherlands|switzerland|ireland|sweden|finland|singapore|cyprus|japan|south korea|latvia|malta|denmark|turkey|czech|spain|hungary|italy|lithuania|malaysia|mauritius|europe|asia/.test(raw)) targetKey = 'Study Abroad';
      else if (/josaa|csab|aktu|uptac|mht-cet|kcet|wbjee|reap|hstes|engineering|b\.tech/.test(raw)) targetKey = 'Engineering (B.Tech / JoSAA / UPTAC)';
      else if (/neet|mcc|medical|mbbs/.test(raw)) targetKey = 'Medical (MBBS / NEET MCC / State)';
      else if (/mba|pgdm|cat\b|xat\b|cmat\b|management/.test(raw) && !/quota/.test(raw)) targetKey = 'Management & MBA / PGDM';
      else if (/quota|nri|lateral/.test(raw)) targetKey = 'Management / NRI / LE Quota';
      else if (/online/.test(raw)) targetKey = 'Online Degree Program';
      else if (/premium|sop|lor|resume|interview/.test(raw)) targetKey = 'Premium Services (SOP / LOR / PI)';
      else if (/direct|cuet|du csas|ipu|ug counselling|form|clat|law|bba|bca/.test(raw)) targetKey = 'Private University Direct Admission';

      const match = Array.from(sel.options).find(o => o.text.toLowerCase() === targetKey.toLowerCase() || (topic && o.text.toLowerCase().includes(topic.toLowerCase())));
      if (match) sel.value = match.value || match.text;
    }

    const sourceInput = document.getElementById('cSourceTopic');
    const sourceBox = document.getElementById('consultSourceBox');
    if (sourceInput) sourceInput.value = resolvedTopic;
    if (sourceBox) {
      sourceBox.textContent = `Enquiring About: ${resolvedTopic}`;
      sourceBox.hidden = false;
    }

    const badgeEl = consultModal.querySelector('.consult-badge');
    if (badgeEl) {
      badgeEl.innerHTML = `${ICONS.check}${explicitTopic ? `Topic: ${explicitTopic}` : (bodyLabel ? `From: ${bodyLabel}` : 'Free 1-on-1 Session')}`;
    }
    const titleEl = document.getElementById('consultTitle');
    const subEl = document.getElementById('consultSub');
    if (titleEl && subEl) {
      const pick = CONSULT_COPY_POOL[Math.floor(Math.random() * CONSULT_COPY_POOL.length)];
      titleEl.textContent = pick.title;
      subEl.textContent = pick.sub;
    }
    const statusEl = document.getElementById('consultStatus');
    if (statusEl) { statusEl.innerHTML = ''; statusEl.style.display = 'none'; }
    consultModal.dataset.sourceCategory = resolvedCategory;
    consultModal.classList.add('open');
    consultModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    track('open_consult_modal', { topic: resolvedTopic, category: resolvedCategory });
    setTimeout(() => document.getElementById('cName')?.focus(), 200);
  };

  window.closeConsult = function () {
    if (!consultModal) return;
    if (consultModal.contains(document.activeElement)) {
      if (lastConsultTrigger && lastConsultTrigger !== document.body) lastConsultTrigger.focus();
      if (consultModal.contains(document.activeElement)) document.activeElement?.blur?.();
    }
    consultModal.classList.remove('open');
    consultModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-open-consult]');
    if (!trigger) return;
    e.preventDefault();
    if (mobileNav?.classList.contains('open')) {
      mobileNav.classList.remove('open');
      mobileToggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    window.openConsult(trigger.dataset.consultTopic || '', trigger.dataset.consultNote || '');
  });

  if (consultModal) {
    consultModal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', window.closeConsult));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && consultModal.classList.contains('open')) window.closeConsult(); });
    document.getElementById('consultForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const nameEl = document.getElementById('cName');
      const phoneEl = document.getElementById('cPhone');
      const goalEl = document.getElementById('cGoal');
      const sourceInput = document.getElementById('cSourceTopic');
      const statusEl = document.getElementById('consultStatus');
      const submitBtn = form.querySelector('button[type="submit"]');
      const name = nameEl.value.trim();
      const phone = phoneEl.value.trim();
      const phoneDigits = phone.replace(/[^\d]/g, '');
      if (!name) { nameEl.focus(); window.showToast('Add your name first.'); return; }
      if (phoneDigits.length < 10 || phoneDigits.length > 15) { phoneEl.focus(); window.showToast('Enter a valid 10–15 digit phone or WhatsApp number.'); return; }
      const sourceTopic = (sourceInput?.value || document.body?.dataset?.entityLabel || goalEl?.value || 'Direct Enquiry').trim();
      const sourceCategory = consultModal.dataset.sourceCategory || document.body?.dataset?.entityType || 'General Admission';
      const result = await window.A360_SUBMIT_LEAD?.({
        form,
        kind: '1-on-1 Counselling',
        payload: {
          name,
          phone,
          goal: goalEl?.value || 'General Counselling',
          sourceTopic,
          sourceCategory
        },
        statusEl,
        submitBtn
      });
      const bookingUrl = C.zohoBookingUrl || 'https://admission360.zohobookings.in/counseling';
      const shouldRedirect = Boolean(
        result && result.reason !== 'spam' && result.reason !== 'duplicate' &&
        (result.ok || result.mode === 'handoff' || result.mode === 'error_handoff')
      );
      if (shouldRedirect && bookingUrl) {
        if (!result.ok) form?.reset();
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Redirecting to Booking...';
        }
        if (statusEl) {
          statusEl.innerHTML = `<div class="consult-success"><h3>Request Submitted — Redirecting...</h3><p>Taking you to our counselling slot booking page. If you are not redirected automatically, <a href="${bookingUrl}">click here to book your slot</a>.</p></div>`;
          statusEl.style.display = 'block';
          statusEl.classList.add('show');
        }
        window.showToast?.('Request submitted! Redirecting to counselling booking...');
        setTimeout(() => {
          window.location.assign(bookingUrl);
        }, 450);
      }
    });
  }

  /* 6. Ensure Every Website WhatsApp Link Has an Automatic Pre-Filled Message */
  function ensureWhatsappPrefill() {
    const num = (C.whatsappNumber || '917500803666').replace(/[^\d]/g, '');
    const rawTopic = (document.body?.dataset?.entityLabel || document.querySelector('h1')?.textContent || '').replace(/\s+/g, ' ').trim();
    const shortTopic = rawTopic.length > 90 ? `${rawTopic.slice(0, 87)}...` : rawTopic;
    const contextualMsg = (page && page !== 'home' && shortTopic)
      ? `Hi Admission-360, I visited your website (${shortTopic}) and need admission & counselling guidance.`
      : (C.whatsappDefaultText || 'Hi Admission-360, I visited your website and need admission & counselling guidance.');

    document.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com"]').forEach(link => {
      if (link.hasAttribute('data-track-handoff')) return;
      try {
        const u = new URL(link.getAttribute('href'), window.location.origin);
        const curText = (u.searchParams.get('text') || '').trim();
        const isGenericDefault = !curText || /^Hi Admission-360, I (?:need|visited your website and need) admission/i.test(curText);
        if (isGenericDefault) {
          if (u.hostname === 'wa.me' && (!u.pathname || u.pathname === '/')) u.pathname = `/${num}`;
          u.searchParams.set('text', contextualMsg);
          link.setAttribute('href', u.toString());
        }
      } catch { }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureWhatsappPrefill);
  } else {
    ensureWhatsappPrefill();
  }
})();
