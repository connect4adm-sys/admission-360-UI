import { DATA, SITE_URL } from './data-extract.mjs';

export const ICONS = {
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
  trophy: '<svg class="icon" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  calendar: '<svg class="icon" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/></svg>',
  book: '<svg class="icon" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>'
};

export function esc(s) {
  return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export function renderHeader(BASE, page) {
  const isActive = (k) => page === k ? ' aria-current="page"' : '';
  const waHref = DATA.brand.whatsappHref;
  return `<header class="site-header" id="header">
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
    <details><summary>Courses ${ICONS.chevDown}</summary><a href="${BASE}courses.html">All Courses</a><a href="${BASE}courses/btech/">B.Tech Guide</a><a href="${BASE}courses/mba/">MBA Guide</a><a href="${BASE}courses/mbbs/">MBBS Guide</a><a href="${BASE}courses/bba-bca/">BBA &amp; BCA Guide</a><a href="${BASE}courses/law-clat/">Law &amp; CLAT Guide</a><a href="${BASE}courses/bcom-commerce/">B.Com &amp; Commerce</a><a href="${BASE}courses/polytechnic-after-10th/">After 10th / Polytechnic</a><a href="${BASE}online-degrees.html">Online Degrees (17)</a></details>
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

export function renderFooter(BASE) {
  const B = DATA.brand;
  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="${BASE}index.html" class="logo" aria-label="Admission360 home">
          <img src="${BASE}assets/img/admission-360-logo.jpg" alt="Admission-360 Official Logo" class="logo-img" width="44" height="44" loading="lazy" decoding="async">
          <span>Admission<em>360</em></span>
        </a>
        <p>Independent education guidance and admission counselling resource for Indian &amp; study-abroad aspirants.</p>
        <div class="footer-contact-meta">
          <a href="${B.phoneHref}" data-track="call_click">📞 ${B.phone}</a>
          <a href="${B.emailHref}">✉ ${B.email}</a>
          <a href="${B.whatsappHref}" target="_blank" rel="noopener noreferrer" data-track="whatsapp_click">💬 WhatsApp Counselling Desk</a>
          <span>📍 ${B.hq}</span>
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
        <a href="${B.socials.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg class="icon" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg></a>
        <a href="${B.socials.youtube}" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><svg class="icon" viewBox="0 0 24 24"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg></a>
        <a href="${B.socials.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg class="icon" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg></a>
      </div>
    </div>
  </div>
</footer>`;
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: it.url.startsWith('http') ? it.url : `${SITE_URL}${it.url}`
    }))
  };
}

export function faqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
}

export function renderFaqsHtml(faqs) {
  return `<div class="seo-faq-list">${faqs.map(f => `<div class="seo-faq-item"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></div>`).join('')}</div>`;
}

export function renderPage({
  base = '',
  pageKey,
  slugPath,
  title,
  description,
  robots = 'index, follow',
  ogImage = `${SITE_URL}/assets/img/og-admission-360.jpg`,
  ogType = 'website',
  schemas = [],
  breadcrumbs = [],
  entityType = '',
  entityLabel = '',
  customHeroHtml = null,
  h1,
  heroLead,
  heroPills = '',
  mainHtml
}) {
  const canonicalUrl = `${SITE_URL}${slugPath}`;
  const fullOgImage = /^https?:\/\//i.test(ogImage) ? ogImage : `${SITE_URL}/${String(ogImage || '').replace(/^\/+/, '')}`;
  const isDefaultOg = /\/assets\/img\/og-admission-360\.jpg$/i.test(fullOgImage);
  const ogImageType = /\.avif(?:$|\?)/i.test(fullOgImage) ? 'image/avif' : (/\.png(?:$|\?)/i.test(fullOgImage) ? 'image/png' : 'image/jpeg');
  const ogImageAlt = isDefaultOg ? 'Admission-360 — Your Complete Admission & Career Guidance Partner' : title;
  const ogDimTags = isDefaultOg
    ? `\n  <meta property="og:image:width" content="1200">\n  <meta property="og:image:height" content="675">`
    : (/\/assets\/img\/(?:colleges|blog)\//i.test(fullOgImage) ? `\n  <meta property="og:image:width" content="880">\n  <meta property="og:image:height" content="550">` : '');
  const fullSchemas = breadcrumbs.length ? [breadcrumbJsonLd(breadcrumbs), ...schemas] : schemas;
  const schemaScripts = fullSchemas.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n  ');
  const bcHtml = breadcrumbs.map((b, i) => i < breadcrumbs.length - 1
    ? `<a href="${b.href}">${esc(b.name)}</a> <span>/</span>`
    : `<span>${esc(b.name)}</span>`).join(' ');

  const heroHtml = customHeroHtml !== null ? customHeroHtml : `<section class="page-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">${bcHtml}</nav>
        <h1>${esc(h1)}</h1>
        <p>${esc(heroLead)}</p>
        ${heroPills ? `<div class="page-hero-stats">${heroPills}</div>` : ''}
      </div>
    </section>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="robots" content="${robots}">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="Admission-360">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:image" content="${fullOgImage}">
  <meta property="og:image:secure_url" content="${fullOgImage}">
  <meta property="og:image:type" content="${ogImageType}">${ogDimTags}
  <meta property="og:image:alt" content="${esc(ogImageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${fullOgImage}">
  <meta name="twitter:image:alt" content="${esc(ogImageAlt)}">
  <link rel="icon" type="image/jpeg" href="${base}assets/img/admission-360-logo.jpg">
  <link rel="apple-touch-icon" href="${base}assets/img/admission-360-logo.jpg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>
  <link rel="stylesheet" href="${base}assets/css/tokens.css">
  <link rel="stylesheet" href="${base}assets/css/components.css">
  <link rel="stylesheet" href="${base}assets/css/animations.css">
  <link rel="stylesheet" href="${base}assets/css/pages.css">
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-093G8G6Q7J"></script>
  <script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-093G8G6Q7J');
  </script>
  <!-- Meta Pixel Code -->
  <script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '1489738782964292');
  fbq('track', 'PageView');
  </script>
  <!-- End Meta Pixel Code -->
  ${schemaScripts}
</head>
<body data-page="${pageKey}" data-base="${base}" data-entity-type="${esc(entityType)}" data-entity-label="${esc(entityLabel)}">
  <noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1489738782964292&amp;ev=PageView&amp;noscript=1" alt=""/></noscript>
  <a href="#main" class="skip-link">Skip to main content</a>
  <div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>
  ${renderHeader(base, pageKey)}
  <main id="main">
    ${heroHtml}
    ${mainHtml}
  </main>
  ${renderFooter(base)}
  <script src="${base}assets/js/config.js" defer></script>
  <script src="${base}assets/js/data.js" defer></script>
  <script src="${base}assets/js/layout.js" defer></script>
  <script src="${base}assets/js/compare.js" defer></script>
  <script src="${base}assets/js/pages.js" defer></script>
  <script src="${base}assets/js/ollie-intel.js" defer></script>
  <script src="${base}assets/js/ollie-nlu.js" defer></script>
  <script src="${base}assets/js/companion.js" defer></script>
  <script src="${base}assets/js/telemetry.js" defer></script>
</body>
</html>
`;
}
