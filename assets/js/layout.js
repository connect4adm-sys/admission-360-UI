/* ============================================================
   ADMISSION-360 — SHARED LAYOUT, HEADER, FOOTER, MODAL & MOTION
   ============================================================ */
(function () {
  const D = window.A360_DATA;
  const page = document.body.dataset.page || 'home';

  const ICONS = {
    cap: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>',
    search: '<svg class="icon" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    phone: '<svg class="icon" viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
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

  /* 1. Inject Scroll Progress Bar */
  if (!document.querySelector('.scroll-progress')) {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
  }

  /* 2. Render Shared Header */
  const headerMount = document.getElementById('siteHeader');
  if (headerMount) {
    headerMount.outerHTML = `
<header class="site-header" id="header">
  <div class="container nav-inner">
    <a href="index.html" class="logo" aria-label="Admission360 home">
      <span class="logo-mark">${ICONS.cap}</span>
      <span>Admission<em>360</em></span>
    </a>

    <nav class="main-nav" aria-label="Primary">
      <div class="nav-item">
        <a href="colleges.html" class="nav-link"${isActive('colleges')}>Colleges ${ICONS.chev}</a>
        <div class="mega">
          <div class="mega-grid">
            <div class="mega-col"><h4>By Stream</h4>
              <a href="colleges.html?stream=Engineering">${ICONS.cog}Engineering</a>
              <a href="colleges.html?stream=Management%20%26%20MBA">${ICONS.chart}Management</a>
              <a href="colleges.html?stream=Medical">${ICONS.steth}Medical</a>
              <a href="colleges.html?stream=Law">${ICONS.scale}Law</a>
              <a href="colleges.html?stream=Design%20%26%20Arts">${ICONS.palette}Design</a>
              <a href="colleges.html?stream=Computer%20Applications">${ICONS.code}Computer Apps</a>
            </div>
            <div class="mega-col"><h4>By Location</h4>
              <a href="colleges.html?city=Delhi%20NCR">${ICONS.pin}Delhi NCR</a>
              <a href="colleges.html?city=Bangalore">${ICONS.pin}Bangalore</a>
              <a href="colleges.html?city=Mumbai">${ICONS.pin}Mumbai</a>
              <a href="colleges.html?city=Pune">${ICONS.pin}Pune</a>
              <a href="colleges.html?city=Hyderabad">${ICONS.pin}Hyderabad</a>
              <a href="colleges.html?city=Chennai">${ICONS.pin}Chennai</a>
            </div>
            <div class="mega-col"><h4>By Type</h4>
              <a href="colleges.html?type=Government">${ICONS.building}Government</a>
              <a href="colleges.html?type=Private">${ICONS.briefcase}Private</a>
              <a href="colleges.html?type=Deemed">${ICONS.cap}Deemed</a>
              <a href="colleges.html?type=Autonomous">${ICONS.trophy}Autonomous</a>
            </div>
            <div class="mega-feature">
              <img src="https://images.unsplash.com/photo-1680084521816-cc1ad0433ceb?w=240&q=75&auto=format&fit=crop" alt="Indian university campus">
              <div><strong>How to verify a college's UGC recognition</strong><p>10,000+ Indian institutions indexed with verified fees &amp; entrance exams.</p></div>
            </div>
          </div>
        </div>
      </div>
      <div class="nav-item">
        <a href="courses.html" class="nav-link"${isActive('courses')}>Courses ${ICONS.chev}</a>
        <div class="mega">
          <div class="mega-grid">
            <div class="mega-col"><h4>Popular</h4>
              <a href="courses.html?q=B.Tech">${ICONS.book}B.Tech</a>
              <a href="courses.html?q=MBA">${ICONS.chart}MBA</a>
              <a href="courses.html?q=MBBS">${ICONS.steth}MBBS</a>
              <a href="courses.html?q=BBA">${ICONS.briefcase}BBA</a>
              <a href="courses.html?q=BCA">${ICONS.code}BCA</a>
              <a href="courses.html?q=B.Com">${ICONS.book}B.Com</a>
            </div>
            <div class="mega-col"><h4>By Level</h4>
              <a href="courses.html?level=UG">${ICONS.book}Undergraduate</a>
              <a href="courses.html?level=PG">${ICONS.gradCap}Postgraduate</a>
              <a href="courses.html?level=Diploma">${ICONS.briefcase}Diploma</a>
              <a href="online-degrees.html">${ICONS.code}Online Degrees (17)</a>
            </div>
            <div class="mega-col"><h4>By Goal</h4>
              <a href="courses.html?goal=High-placement">${ICONS.chart}High-placement courses</a>
              <a href="courses.html?goal=Government-exam">${ICONS.building}Government-exam pathways</a>
              <a href="courses.html?goal=Research">${ICONS.search}Research-oriented</a>
            </div>
          </div>
        </div>
      </div>
      <div class="nav-item"><a href="exams.html" class="nav-link"${isActive('exams')}>Exams</a></div>
      <div class="nav-item"><a href="admissions.html" class="nav-link"${isActive('admissions')}>Admissions</a></div>
      <div class="nav-item"><a href="rankings.html" class="nav-link"${isActive('rankings')}>Rankings</a></div>
      <div class="nav-item"><a href="reviews.html" class="nav-link"${isActive('reviews')}>Reviews</a></div>
      <div class="nav-item"><a href="study-abroad.html" class="nav-link"${isActive('study-abroad')}>Study Abroad</a></div>
      <div class="nav-item"><a href="resources.html" class="nav-link"${isActive('resources')}>Resources</a></div>
    </nav>

    <div class="nav-actions">
      <button class="search-trigger" aria-label="Search" onclick="const el=document.getElementById('searchInput');if(el){el.focus();}else{window.location.href='colleges.html';}">${ICONS.search}</button>
      <button class="btn btn-primary btn-sm consult-cta" data-open-consult aria-label="Book 1-on-1 Counselling">
        ${ICONS.phone}<span>1-on-1 Counselling</span>
      </button>
      <button class="mobile-toggle" aria-label="Open menu" aria-expanded="false" id="mobileToggle">${ICONS.menu}</button>
    </div>
  </div>
  <nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation">
    <details><summary>Colleges ${ICONS.chevDown}</summary><a href="colleges.html">All India Colleges</a><a href="colleges.html?stream=Engineering">Engineering</a><a href="colleges.html?stream=Management%20%26%20MBA">Management</a><a href="colleges.html?stream=Medical">Medical</a><a href="colleges.html?stream=Law">Law</a><a href="colleges.html?city=Delhi%20NCR">Delhi NCR</a><a href="colleges.html?city=Bangalore">Bangalore</a></details>
    <details><summary>Courses ${ICONS.chevDown}</summary><a href="courses.html">All Courses</a><a href="courses.html?q=B.Tech">B.Tech</a><a href="courses.html?q=MBA">MBA</a><a href="courses.html?q=MBBS">MBBS</a><a href="courses.html?q=BBA">BBA</a><a href="online-degrees.html">Online Degrees (17)</a></details>
    <details><summary>Exams ${ICONS.chevDown}</summary><a href="exams.html">All Entrance Exams</a><a href="neet-guidance.html">NEET UG Cutoffs</a><a href="exams.html#jee">JEE Main</a><a href="exams.html#cat">CAT</a><a href="exams.html#clat">CLAT</a></details>
    <details><summary>Admissions ${ICONS.chevDown}</summary><a href="admissions.html">Admissions &amp; Pricing</a><a href="live-forms.html">Live Forms (28)</a><a href="services.html">Counselling Packages</a></details>
    <a href="rankings.html" class="mobile-link"${isActive('rankings')}>Rankings</a>
    <a href="reviews.html" class="mobile-link"${isActive('reviews')}>Reviews</a>
    <a href="study-abroad.html" class="mobile-link"${isActive('study-abroad')}>Study Abroad</a>
    <a href="resources.html" class="mobile-link"${isActive('resources')}>Resources &amp; Blog</a>
    <a href="about.html" class="mobile-link"${isActive('about')}>About Us</a>
    <a href="contact.html" class="mobile-link"${isActive('contact')}>Contact &amp; Offices</a>
    <button class="btn btn-primary btn-block" data-open-consult>Book 1-on-1 Counselling</button>
  </nav>
</header>`;
  }

  /* 3. Render Shared Footer */
  const footerMount = document.getElementById('siteFooter');
  if (footerMount) {
    footerMount.outerHTML = `
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="index.html" class="logo" aria-label="Admission360 home">
          <span class="logo-mark">${ICONS.cap}</span>
          <span>Admission<em>360</em></span>
        </a>
        <p>India’s trusted education portal providing free career counselling and expert admission guidance across 10,000+ colleges in India and abroad.</p>
        <div class="footer-contact-meta">
          <a href="${D.brand.phoneHref}">📞 ${D.brand.phone}</a>
          <a href="${D.brand.emailHref}">✉ ${D.brand.email}</a>
          <span>📍 ${D.brand.hq}</span>
          <span>🏢 Patna · Kota · Indore · Dehradun · Kolkata</span>
        </div>
        <p class="footer-disclaimer">Admission-360 is an independent educational consultancy platform. Always verify critical dates and fees on the official institution or examination portal before applying.</p>
      </div>
      <div class="footer-col"><h3>Explore</h3><a href="colleges.html">Colleges</a><a href="courses.html">Courses</a><a href="exams.html">Entrance Exams</a><a href="rankings.html">Rankings</a><a href="colleges.html#compare">Compare</a><a href="index.html#predictor">Predictor</a></div>
      <div class="footer-col"><h3>Study</h3><a href="admissions.html">Admissions</a><a href="study-abroad.html">Study Abroad</a><a href="resources.html">Resources</a><a href="reviews.html">Reviews</a><a href="live-forms.html">Live Forms (28)</a><a href="online-degrees.html">Online Degrees (17)</a></div>
      <div class="footer-col"><h3>Company</h3><a href="about.html">About</a><a href="contact.html">Contact</a><a href="services.html">Services &amp; Pricing</a><a href="blog.html">Blog &amp; Guides</a></div>
      <div class="footer-col"><h3>Legal</h3><a href="legal.html#privacy">Privacy Policy</a><a href="legal.html#terms">Terms of Use</a><a href="legal.html#cookies">Cookie Policy</a><a href="legal.html#disclaimer">Disclaimer</a></div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 Admission 360. All rights reserved.</span>
      <div class="social-row" aria-label="Social links">
        <a href="${D.brand.socials.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg class="icon" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg></a>
        <a href="${D.brand.socials.youtube}" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><svg class="icon" viewBox="0 0 24 24"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg></a>
        <a href="${D.brand.socials.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg class="icon" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg></a>
      </div>
    </div>
  </div>
</footer>`;
  }

  /* 4. Inject Shared Consultation Modal, Toast & Mobile Sticky Bar */
  if (!document.getElementById('consultModal')) {
    document.body.insertAdjacentHTML('beforeend', `
<div class="consult-modal" id="consultModal" role="dialog" aria-modal="true" aria-labelledby="consultTitle" aria-hidden="true">
  <div class="consult-backdrop" data-close></div>
  <div class="consult-dialog">
    <button class="consult-close" data-close aria-label="Close">×</button>
    <div class="consult-media">
      <img src="assets/img/counsellor-portrait.jpg" alt="Admission-360 Indian education counsellor" loading="eager">
      <div class="consult-live"><span class="live-dot"></span><span>Counsellors Online</span></div>
      <div class="consult-media-caption">
        <h3>Your Personal Admission Roadmap</h3>
        <div class="consult-media-pills">
          <span>Free 15-min call</span>
          <span>Reply in 2 hrs</span>
          <span>6 Cities</span>
        </div>
      </div>
    </div>
    <div class="consult-body">
      <span class="consult-badge">${ICONS.check}Free 1-on-1 Session</span>
      <h2 id="consultTitle">Talk to an Admission Expert</h2>
      <p>Get personalized college shortlisting, JoSAA / NEET support, or Study Abroad guidance.</p>
      <form id="consultForm">
        <div class="consult-row">
          <div class="consult-field"><label for="cName">Full name</label><input type="text" id="cName" placeholder="e.g. Aarav Sharma" autocomplete="name" required></div>
          <div class="consult-field"><label for="cPhone">Phone number</label><div class="phone-input"><span class="prefix">+91</span><input type="tel" id="cPhone" placeholder="10-digit mobile" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="tel-national" required></div></div>
        </div>
        <div class="consult-field"><label for="cGoal">Service / Stream</label>
          <select id="cGoal">
            <option value="">Select stream or service</option>
            <option>Engineering (B.Tech / JoSAA / AKTU)</option>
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
      </form>
      <div class="consult-alt-row">
        <a class="consult-zoho" href="${D.brand.bookingUrl}" target="_blank" rel="noopener noreferrer">Book slot on Zoho ${ICONS.external}</a>
        <span aria-hidden="true">·</span>
        <a href="${D.brand.phoneHref}">${D.brand.phone}</a>
      </div>
      <div class="consult-micro-trust">✓ Verified counsellors &nbsp;·&nbsp; ✓ 100% private &nbsp;·&nbsp; ✓ Zero spam</div>
    </div>
  </div>
</div>
<div class="mobile-cta-bar" id="mobileCtaBar">
  <div class="mobile-cta-bar__copy"><strong>Free Expert Consultation</strong><small>Call ${D.brand.phone} · Callback in 2 hrs</small></div>
  <button class="btn btn-primary" data-open-consult>Book Free</button>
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

  /* 6. Header Scroll & Fallback Scroll Progress */
  const header = document.getElementById('header');
  const supportsScrollTimeline = CSS.supports && CSS.supports('animation-timeline', 'scroll()');
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    if (!supportsScrollTimeline) {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      doc.style.setProperty('--scroll-p', p.toFixed(4));
    }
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

  /* Count-up numbers */
  const countEls = document.querySelectorAll('[data-count]');
  if (countEls.length) {
    const animateCount = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || '';
      if (reducedMotion) { el.textContent = target.toLocaleString('en-IN') + suffix; return; }
      const start = performance.now();
      const dur = 1100;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-IN') + suffix;
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!reducedMotion && 'IntersectionObserver' in window) {
      const cio = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); } });
      }, { threshold: 0.25 });
      countEls.forEach(el => cio.observe(el));
    } else {
      countEls.forEach(animateCount);
    }
  }

  /* 9. Consultation Modal Open/Close with Pre-filled Topic & Safe Focus */
  const consultModal = document.getElementById('consultModal');
  let lastConsultTrigger = null;

  window.openConsult = function (topic, note) {
    if (!consultModal) return;
    lastConsultTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const sel = document.getElementById('cGoal');
    if (sel) {
      const raw = `${topic || ''} ${note || ''}`.toLowerCase();
      let targetKey = topic || '';
      if (/josaa|csab|aktu|mht-cet|kcet|reap|hstes|engineering/.test(raw)) targetKey = 'Engineering (B.Tech / JoSAA / AKTU)';
      else if (/neet|mcc|medical/.test(raw)) targetKey = 'Medical (MBBS / NEET MCC / State)';
      else if (/mba|pgdm|management/.test(raw) && !/quota/.test(raw)) targetKey = 'Management & MBA / PGDM';
      else if (/quota|nri|lateral/.test(raw)) targetKey = 'Management / NRI / LE Quota';
      else if (/online/.test(raw)) targetKey = 'Online Degree Program';
      else if (/abroad/.test(raw)) targetKey = 'Study Abroad';
      else if (/premium|sop|lor|resume|interview/.test(raw)) targetKey = 'Premium Services (SOP / LOR / PI)';
      else if (/direct|cuet|du csas|ipu|ug counselling|form/.test(raw)) targetKey = 'Private University Direct Admission';

      const match = Array.from(sel.options).find(o => o.text.toLowerCase() === targetKey.toLowerCase() || (topic && o.text.toLowerCase().includes(topic.toLowerCase())));
      if (match) sel.value = match.value || match.text;
    }
    const badgeEl = consultModal.querySelector('.consult-badge');
    if (badgeEl) {
      const label = note || topic;
      badgeEl.innerHTML = `${ICONS.check}${label ? `Selected: ${label}` : 'Free 1-on-1 Session'}`;
    }
    consultModal.classList.add('open');
    consultModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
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
    document.getElementById('consultForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl = document.getElementById('cName');
      const phoneEl = document.getElementById('cPhone');
      const goalEl = document.getElementById('cGoal');
      const name = nameEl.value.trim();
      const phone = phoneEl.value.trim();
      if (!name) { nameEl.focus(); return; }
      if (!/^\d{10}$/.test(phone)) { phoneEl.focus(); window.showToast('Please enter a valid 10-digit mobile number.'); return; }
      const first = name.split(' ')[0];
      const goal = goalEl?.value || '';
      const body = consultModal.querySelector('.consult-body');
      body.innerHTML = `<div class="consult-success"><h3>✓ Consultation Scheduled</h3><p>Thanks, ${first}. An Admission-360 counselor will call you on <strong>+91 ${phone}</strong> within 2 hours${goal ? ` for ${goal}` : ''}.</p><small>Need immediate help? Call ${D.brand.phone} or book directly via Zoho Bookings.</small></div><button class="consult-skip" data-close style="margin-top:16px">Close this window</button>`;
      body.querySelector('[data-close]').addEventListener('click', window.closeConsult);
      window.showToast(`Callback requested for +91 ${phone}`);
    });
  }
})();
