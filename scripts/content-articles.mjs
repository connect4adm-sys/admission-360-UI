import { DATA } from './data-extract.mjs';
import { faqJsonLd, renderFaqsHtml } from './templates.mjs';

export const BLOG_PAGES = [
  {
    slug: 'college-admission-after-12th-guide',
    title: 'College Admission After 12th: 5 Decisions First | Admission-360',
    description: 'Confused about college admission after Class 12? Follow this 5-step decision guide on courses, UGC/AICTE checks, total fees, entrance exams & backups.',
    h1: 'Confused About College Admission After 12th? Start With These 5 Decisions',
    heroLead: 'A practical roadmap for Class 12 students and parents before paying any registration or seat-blocking fee.',
    cat: 'Admission Guide',
    date: '2026-03-05',
    updated: '2026-12-04',
    read: '6 min read',
    toc: [
      ['#direct-answer', 'Quick Answer Summary'],
      ['#step-1', '1. Separate Stream Fit From Peer Pressure'],
      ['#step-2', '2. Verify Recognition (UGC / AICTE / NMC / BCI)'],
      ['#step-3', '3. Calculate Total Cost, Not Year-1 Tuition'],
      ['#step-4', '4. Run Entrance & Backup Tracks in Parallel'],
      ['#step-5', '5. Keep Documents Verification-Ready Early'],
      ['#faqs', 'Common Student & Parent FAQs']
    ],
    sources: [
      { label: 'University Grants Commission (UGC)', url: 'https://www.ugc.gov.in/' },
      { label: 'AICTE Approved Institutes Portal', url: 'https://www.aicte-india.org/' },
      { label: 'National Testing Agency (NTA)', url: 'https://www.nta.ac.in/' },
      { label: 'JoSAA Centralized Seat Allocation', url: 'https://josaa.nic.in/' }
    ],
    faqs: [
      { q: 'Should students wait for JEE/NEET/CUET results before applying to private universities?', a: 'No. Many private universities close early scholarship or admission rounds between February and May. Keeping 2–3 verified parallel applications prevents last-minute rush if central scores fall short.' },
      { q: 'How do parents check if a private college degree is valid for government jobs?', a: 'Verify whether a university is listed under UGC Sections 2(f)/3 at ugc.gov.in and whether technical/medical/law courses hold active AICTE, NMC, PCI, or BCI approval.' },
      { q: 'Is B.Tech always better than BCA after Class 12?', a: 'Not automatically. B.Tech suits students with 10+2 PCM seeking core engineering, GATE, or deeper systems roles; BCA suits Commerce/Arts or non-PCM students targeting software development, often paired with MCA or strong projects.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: What Should You Finalise First After Class 12?</h2>
        <p>Before submitting college forms, finalise five essentials in order: <strong>(1) degree eligibility &amp; subject requirements</strong>, <strong>(2) active UGC/AICTE/NMC recognition</strong>, <strong>(3) full 3–5 year total cost including hostel</strong>, <strong>(4) your primary entrance portal (JoSAA/MCC/CUET) plus 2–3 verified backups</strong>, and <strong>(5) scanned original documents &amp; valid category certificates</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../courses.html">Open Course Finder →</a></div>
      </div>

      <h2 id="step-1">1. Separate Career Eligibility From Trend Hype</h2>
      <p>Choosing a degree solely because a branch or college looks popular often creates regret in Year 2. Start with what your Class 12 subjects qualify you for and how much time you want to spend in study before entering the job market.</p>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Pathway After 12th</th><th>Minimum Subject Requirement</th><th>Typical Duration</th><th>Main Entrance Routes</th><th>Explore Deeper</th></tr></thead><tbody>
        <tr><td><strong>B.Tech / B.E.</strong></td><td>10+2 Physics, Chemistry, Maths (PCM)</td><td>4 Years</td><td>JEE Main, State CETs, SRMJEEE</td><td><a href="../../courses/btech/">B.Tech Guide →</a></td></tr>
        <tr><td><strong>MBBS</strong></td><td>10+2 PCB + English</td><td>5.5 Years</td><td>NEET UG (MCC &amp; State DMEs)</td><td><a href="../../courses/mbbs/">MBBS Guide →</a></td></tr>
        <tr><td><strong>BBA / BCA</strong></td><td>10+2 Any Stream (Maths helps for BCA)</td><td>3–4 Years</td><td>CUET UG, IPU CET, Direct Merit</td><td><a href="../../courses/bba-bca/">BBA vs BCA →</a></td></tr>
        <tr><td><strong>BA LLB / BBA LLB</strong></td><td>10+2 Any Stream (45%+ typical)</td><td>5 Years</td><td>CLAT, AILET, MH-CET Law</td><td><a href="../../courses.html?stream=Law">Law Courses →</a></td></tr>
      </tbody></table></div>

      <h2 id="step-2">2. Verify Institutional Recognition Before Paying Registration Fees</h2>
      <p>Every Indian university or autonomous institute must hold proper statutory authority for the specific academic session you apply to. Always verify approvals independently on <a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">ugc.gov.in</a>, <a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">aicte-india.org</a>, or <a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer">deb.ugc.ac.in</a> (for online degrees).</p>
      <ul>
        <li>Confirm whether the college awards its own degree (Central/State/Private/Deemed University) or is affiliated to a State University such as AKTU or Mumbai University.</li>
        <li>Cross-check UGC refund rules before paying any provisional admission deposit.</li>
      </ul>

      <h2 id="step-3">3. Calculate Full Multi-Year Costs, Not Only Year-1 Tuition</h2>
      <p>Brochures frequently highlight one-semester tuition while omitting hostel fees, refundable caution deposits, exam fees, and annual fee escalations. Compare institutions side by side in our <a href="../../compare-colleges/">College Comparison Tool</a> by checking total 3- or 4-year outlay alongside loan affordability.</p>

      <h2 id="step-4">4. Run Central Counselling &amp; Verified Backups in Parallel</h2>
      <p>Central counselling cycles (JoSAA, CSAB, MCC NEET UG, DU CSAS, UPTAC) unfold through summer. Holding 2–3 evaluated private or online backups early prevents panic decisions after final results.</p>

      <h2 id="step-5">5. Prepare Category &amp; Academic Documents Early</h2>
      <p>Seat cancellations during online verification commonly happen due to outdated EWS/OBC-NCL certificates or missing Class 10/12 marksheets. Review our <a href="../../resources.html#checklists">Admission Document Checklists</a> before portals open.</p>`
  },
  {
    slug: 'engineering-cutoff-analysis-josaa-uptac',
    title: 'JoSAA, CSAB & UPTAC Cutoff Analysis Guide | Admission-360',
    description: 'Understand how opening and closing ranks move across JoSAA, CSAB special rounds, and UPTAC (AKTU) counselling — plus safe choice-filling rules.',
    h1: 'JoSAA, CSAB & UPTAC Cutoff Analysis: How Choice Filling Works Across Rounds',
    heroLead: 'Why Round 1 closing ranks do not tell the full story, and how to sequence ambitious, target, and safe choices.',
    cat: 'Cutoff Analysis',
    date: '2026-03-01',
    updated: '2026-12-04',
    read: '7 min read',
    toc: [
      ['#direct-answer', 'Quick Summary'],
      ['#round-movement', 'How Closing Ranks Shift Round-by-Round'],
      ['#freeze-float-slide', 'Freeze, Float & Slide Explained'],
      ['#uptac-parallel', 'Pairing JoSAA/CSAB With UPTAC & Backups'],
      ['#faqs', 'Engineering Counselling FAQs']
    ],
    sources: [
      { label: 'JoSAA Official Portal (josaa.nic.in)', url: 'https://josaa.nic.in/' },
      { label: 'CSAB Special Rounds (csab.nic.in)', url: 'https://csab.nic.in/' },
      { label: 'UPTAC AKTU Portal', url: 'https://uptac.admissions.nic.in/' },
      { label: 'JEE Main NTA Portal', url: 'https://jeemain.nta.nic.in/' }
    ],
    faqs: [
      { q: 'Does putting a lower-cutoff branch at Choice #1 hurt my chances for Choice #2?', a: 'No, provided Choice #1 is actually your highest priority. Centralized allotment systems check preferences strictly top-down (1, 2, 3...) — never put a lower-priority option at the top just because its cutoff looks easy.' },
      { q: 'What is the difference between JoSAA and CSAB?', a: 'JoSAA allocates IIT, NIT, IIIT, and GFTI seats over multiple regular rounds. CSAB conducts special rounds specifically for remaining vacant seats in the NIT+ system (NITs, IIITs, GFTIs — excluding IITs) after JoSAA concludes.' },
      { q: 'Are Round 1 UPTAC cutoffs final for private colleges like ABES?', a: 'No. In UPTAC (AKTU), internal sliding and later rounds see significant seat movement as candidates withdraw for NITs/IIITs or other state colleges.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: How Should Students Use Engineering Cutoff Tables?</h2>
        <p>Never judge your B.Tech admission chance using Round 1 cutoffs alone. Always inspect <strong>last-round closing ranks (CRL for All-India / Category rank for JoSAA)</strong> across the previous 2 cycles, verify <strong>Home State vs. Other State</strong> quotas, and order preferences strictly by genuine desire — top choice #1 down to safe choices #25+.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../engineering-counselling/">Explore Engineering Counselling →</a></div>
      </div>

      <h2 id="round-movement">Why Ranks Move Significantly After Round 1</h2>
      <p>Many top JEE Main rank holders also qualify for JEE Advanced, BITSAT, or state merit seats. Until they withdraw from JoSAA or state portals (like UPTAC or MHT-CET), seats appear temporarily blocked in Round 1. By Rounds 4–5 and CSAB Special Rounds, withdrawn seats cascade downward.</p>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Portal</th><th>Institutions Covered</th><th>Rank Used</th><th>Official Website</th></tr></thead><tbody>
        <tr><td><strong>JoSAA</strong></td><td>IITs, NITs, IIITs, GFTIs</td><td>JEE Advanced (IITs) &amp; JEE Main CRL/Category</td><td><a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">josaa.nic.in</a></td></tr>
        <tr><td><strong>CSAB</strong></td><td>Vacant seats in NITs, IIITs, GFTIs</td><td>JEE Main CRL Rank</td><td><a href="https://csab.nic.in/" target="_blank" rel="noopener noreferrer">csab.nic.in</a></td></tr>
        <tr><td><strong>UPTAC (AKTU)</strong></td><td>UP Govt &amp; AKTU Private Colleges (e.g. <a href="../../colleges/abes-engineering-college/">ABES</a>)</td><td>JEE Main Rank (check current brochure)</td><td><a href="https://uptac.admissions.nic.in/" target="_blank" rel="noopener noreferrer">uptac.admissions.nic.in</a></td></tr>
      </tbody></table></div>

      <h2 id="freeze-float-slide">Freeze vs. Float vs. Slide: Choose Carefully</h2>
      <ul>
        <li><strong>Freeze:</strong> You accept the allotted seat &amp; institute and exit further upward movement.</li>
        <li><strong>Float:</strong> You hold your current allotted seat while staying eligible for any higher-listed choice (across any college/branch) above your current row.</li>
        <li><strong>Slide:</strong> You stay within the same allotted institute while remaining eligible only for higher-listed branches at that same college.</li>
      </ul>

      <h2 id="uptac-parallel">Building a Three-Tier Preference List</h2>
      <p>Split every counselling list into 25% aspirational (just above your rank), 50% realistic target (around last year's Round 3–5 closing), and 25% confirmed safe backups. See our <a href="../../colleges/abes-engineering-college/">ABES Engineering College profile</a> and <a href="../../colleges/bennett-university/">Bennett University profile</a> or <a href="../../compare-colleges/">compare shortlisted colleges</a> before locking choices.</p>`
  },
  {
    slug: 'jee-main-neet-counselling-documents-updates',
    title: 'JEE Main & NEET Counselling Document Checklist | Admission-360',
    description: 'Avoid seat cancellation during JoSAA, UPTAC & MCC NEET UG counselling. Check mandatory academic, category, medical & domicile document requirements.',
    h1: 'JEE Main & NEET Counselling Document Checklist: Avoid Verification Rejections',
    heroLead: 'Most online document-verification objections come from expired category certificates or mismatched names — check everything in advance.',
    cat: 'Counselling Updates',
    date: '2026-02-28',
    updated: '2026-12-04',
    read: '6 min read',
    toc: [
      ['#direct-answer', 'Quick Verification Rule'],
      ['#mandatory-docs', 'Core Academic & Identity Documents'],
      ['#category-docs', 'OBC-NCL, EWS & PwD Validity Rules'],
      ['#faqs', 'Before Counselling Portals Open']
    ],
    sources: [
      { label: 'Medical Counselling Committee (mcc.nic.in)', url: 'https://mcc.nic.in/' },
      { label: 'JoSAA Official Documents Guide', url: 'https://josaa.nic.in/' },
      { label: 'NTA Official Notices', url: 'https://www.nta.ac.in/' }
    ],
    faqs: [
      { q: 'Can I upload an old OBC-NCL or EWS certificate issued last year?', a: 'Usually no. Both JoSAA and MCC require central-format OBC-NCL / EWS certificates issued on or after the authority-specified cutoff date (often April 1 of the admission year). Verify the exact cutoff date in the current bulletin.' },
      { q: 'What happens if Class 10 marksheet and Aadhaar spelling differ slightly?', a: 'Update Aadhaar to match your Class 10 Board Certificate well before registration, or check if an affidavit is permitted by the counselling body.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: Which Documents Cause Most Counselling Objections?</h2>
        <p>Three items cause the highest rate of online verification queries during JoSAA, UPTAC, and MCC NEET UG: <strong>(1) OBC-NCL / EWS certificates issued before the current financial-year cutoff date</strong>, <strong>(2) state-format certificates instead of Central Government proforma</strong> (for AIQ/JoSAA), and <strong>(3) blurred or cropped mark sheets</strong>. Always check the official <a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a> or <a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">josaa.nic.in</a> Information Bulletin proformas.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../resources.html#checklists">All Checklists →</a></div>
      </div>

      <h2 id="mandatory-docs">Core Academic &amp; Identity Documents</h2>
      <ul>
        <li>NTA Admit Card &amp; Final Scorecard / Rank Letter (JEE Main / NEET UG / CUET).</li>
        <li>Class 10 Board Certificate &amp; Marksheet (Date of Birth &amp; name verification).</li>
        <li>Class 12 / 10+2 Passing Certificate &amp; Marksheet showing subject-wise scores.</li>
        <li>Valid Government Photo ID (Aadhaar / Passport / Voter ID matching admit card name).</li>
        <li>Transfer Certificate (TC) / Migration Certificate &amp; Character Certificate for physical reporting.</li>
        <li>Medical Fitness Certificate in the exact format printed in the counselling brochure.</li>
      </ul>

      <h2 id="category-docs">Category, PwD &amp; State Domicile Rules</h2>
      <p>Central counselling portals (JoSAA &amp; MCC AIQ) require Central Government caste/EWS formats rather than state-only formats, whereas state portals (UPTAC, KEA, UPDGME) enforce state-specific domicile and sub-category proformas. Always read our <a href="../../neet-guidance.html">NEET UG Counselling Hub</a> and <a href="../../engineering-counselling/">Engineering Counselling Hub</a> before uploading files.</p>`
  },
  {
    slug: 'college-application-forms-deadlines-guide',
    title: 'Private University Admission Forms & Scholarships | Admission-360',
    description: 'How to evaluate private university admission forms, application fees, scholarship terms, and UGC refund rules before paying any deposit.',
    h1: 'Private University Admission Forms & Early Scholarships: What to Verify Before Applying',
    heroLead: 'Do not pay multiple ₹1,500–₹3,500 application fees blindly — verify cycle dates, total costs, and refund rules first.',
    cat: 'Admission Deadlines',
    date: '2026-02-25',
    updated: '2026-12-04',
    read: '5 min read',
    toc: [
      ['#direct-answer', 'Quick Checklist'],
      ['#timing', 'When Private University Forms Open'],
      ['#scholarships', 'Checking Real vs Marketing Scholarships'],
      ['#refund', 'UGC Fee Refund Protection']
    ],
    sources: [
      { label: 'UGC Fee Refund & Public Notices', url: 'https://www.ugc.gov.in/' },
      { label: 'Bennett University Official Admissions', url: 'https://www.bennett.edu.in/admissions/' },
      { label: 'Woxsen University Admissions', url: 'https://woxsen.edu.in/admissions/' }
    ],
    faqs: [
      { q: 'Why do private universities advertise "early bird" deadlines?', a: 'Rolling admission cohorts tie merit scholarship slabs or preferred campus housing to earlier application phases. However, always confirm final admission dates directly on the university’s official portal rather than reacting to pushy calls.' },
      { q: 'Are merit scholarships guaranteed for all 4 years?', a: 'Often no. Many universities require maintaining a minimum CGPA (such as 7.5 or 8.0) and zero backlogs each year to continue a Year-1 fee waiver. Read the renewal policy carefully.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: How Many Backup Private Forms Should You Fill?</h2>
        <p>Most Class 12 students only need <strong>2–3 well-matched backup private universities</strong> in addition to central portals (JoSAA/MCC/CUET). Check three items before paying an application fee: <strong>(1) official portal closing date &amp; exam accepted</strong>, <strong>(2) Year-1 AND renewal terms for scholarships</strong>, and <strong>(3) UGC refund rules</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../live-forms.html">Browse 27 Form Portals →</a></div>
      </div>

      <h2 id="timing">Plan Around Central Exam Results</h2>
      <p>Institutions listed on our <a href="../../live-forms.html">Application Forms Directory</a> (including <a href="../../colleges/bennett-university/">Bennett University</a>, <a href="../../colleges/woxsen-university/">Woxsen University</a>, <a href="../../colleges/srm-ist-chennai/">SRM IST</a>, and <a href="../../colleges/graphic-era-university/">Graphic Era</a>) operate multi-phase application portals. Map your shortlists cleanly before peak May–July dates.</p>

      <h2 id="scholarships">Verify Scholarship Continuation Conditions</h2>
      <p>Ask for the written scholarship ordinance: check whether a 30%–50% tuition waiver applies only to Year 1 or across all years, and what CGPA threshold triggers revocation.</p>

      <h2 id="refund">Always Confirm Refund Timelines Before Paying Seat Deposits</h2>
      <p>The University Grants Commission (<a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">ugc.gov.in</a>) publishes annual refund-policy circulars governing withdrawal timelines. Keep official fee receipts and refund policies downloaded before transferring any seat-blocking amount.</p>`
  },
  {
    slug: 'how-to-compare-colleges-beyond-placements',
    title: 'Choosing a College? Compare Total Fees & Recognition | Admission-360',
    description: 'How Indian students & parents should compare colleges using total 4-year fees, median vs highest CTC, UGC/AICTE status, and batch size.',
    h1: 'Choosing a College? Compare Total Fees & Recognition, Not Just Highest Packages',
    heroLead: 'Headline "₹50 LPA highest package" banners often hide batch-size reality and multi-year tuition + hostel costs.',
    cat: 'University Comparison',
    date: '2026-02-20',
    updated: '2026-12-04',
    read: '7 min read',
    toc: [
      ['#direct-answer', '5-Point Comparison Framework'],
      ['#ctc-myth', 'Median CTC vs. Highest Package'],
      ['#total-cost', 'Full Cost Worksheet for Parents'],
      ['#tools', 'Use Side-by-Side Comparison']
    ],
    sources: [
      { label: 'NIRF Data Disclosures (nirfindia.org)', url: 'https://www.nirfindia.org/' },
      { label: 'AICTE Approval Verification', url: 'https://www.aicte-india.org/' },
      { label: 'UGC University List', url: 'https://www.ugc.gov.in/' }
    ],
    faqs: [
      { q: 'Where can parents verify unbiased median salary figures in India?', a: 'Check the institution’s submitted NIRF Data PDF on nirfindia.org — NIRF disclosures report official batch size, total students placed, and median annual salary rather than selective marketing outliers.' },
      { q: 'Should hostel and mess costs be included in college comparison?', a: 'Yes. Across 4 years, residential hostel + mess fees in metro cities add ₹5L–₹8L+ to tuition fees and frequently decide true affordability.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: What 5 Metrics Actually Matter When Comparing Colleges?</h2>
        <p>Compare institutions on <strong>(1) Active UGC/AICTE/statutory recognition</strong>, <strong>(2) 4-year total cost (tuition + hostel + exam fees)</strong>, <strong>(3) NIRF-disclosed median salary &amp; placement percentage</strong> (never highest outlier CTC), <strong>(4) intake batch size vs. lab capacity</strong>, and <strong>(5) location &amp; industry ecosystem</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../compare-colleges/">Compare Colleges Tool →</a></div>
      </div>

      <h2 id="ctc-myth">Why "Highest Package" Alone Misleads Families</h2>
      <p>One off-campus international offer or top 1% role does not reflect the typical student outcome. In a 1,500-student CSE batch, median salary (50th percentile) from official NIRF disclosures shows what an average graduate actually earns.</p>

      <h2 id="total-cost">Build a 4-Year Total Cost Comparison</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Cost Line Item</th><th>What Brochures Highlight</th><th>What Families Should Verify</th></tr></thead><tbody>
        <tr><td><strong>Tuition Fee</strong></td><td>Annual or per-semester rate</td><td>Fixed vs. annual percentage hike + total duration</td></tr>
        <tr><td><strong>Hostel &amp; Mess</strong></td><td>Starting non-AC shared fee</td><td>AC/single room cost, laundry, mandatory vs optional</td></tr>
        <tr><td><strong>Caution &amp; Exam Fees</strong></td><td>Often omitted from headline ads</td><td>One-time admission fee, exam fee, refundable deposit</td></tr>
      </tbody></table></div>

      <h2 id="tools">Run Your Side-by-Side Matrix</h2>
      <p>Compare up to three Indian colleges instantly on our <a href="../../compare-colleges/">Compare Colleges page</a>, or read individual verified breakdowns such as <a href="../../colleges/abes-engineering-college/">ABES Engineering College</a>, <a href="../../colleges/bennett-university/">Bennett University</a>, and <a href="../../colleges/graphic-era-university/">Graphic Era Deemed University</a>.</p>`
  },
  {
    slug: 'neet-ug-counselling-round-strategy-mcc-state',
    title: 'NEET UG Counselling: MCC 15% AIQ vs 85% State Rules | Admission-360',
    description: 'Understand MCC 15% AIQ, Deemed universities, 85% State Quota MBBS counselling, security deposits, free exit, and forfeiture rules.',
    h1: 'NEET UG Counselling Process: MCC 15% AIQ vs 85% State Quota & Security Deposit Rules',
    heroLead: 'Clear guidance for medical aspirants and parents on avoiding costly security-deposit forfeiture during NEET UG counselling.',
    cat: 'Round Strategy',
    date: '2026-02-15',
    updated: '2026-12-04',
    read: '8 min read',
    toc: [
      ['#direct-answer', 'Direct Summary'],
      ['#aiq-vs-state', 'MCC 15% AIQ & Deemed vs 85% State Quota'],
      ['#round-rules', 'Round 1 Free Exit vs Round 2/3 Rules'],
      ['#faqs', 'MCC & State Counselling FAQs']
    ],
    sources: [
      { label: 'Medical Counselling Committee (mcc.nic.in)', url: 'https://mcc.nic.in/' },
      { label: 'National Medical Commission (nmc.org.in)', url: 'https://www.nmc.org.in/' },
      { label: 'NTA NEET Portal', url: 'https://neet.nta.nic.in/' }
    ],
    faqs: [
      { q: 'Who conducts Deemed University MBBS counselling across India?', a: 'MCC (mcc.nic.in) conducts centralized counselling for 100% of seats in Deemed Universities (open to all Indian states, generally without state domicile restrictions).' },
      { q: 'When does security deposit forfeiture usually occur?', a: 'Verify the latest MCC Information Bulletin each year — traditionally, Round 1 allows free exit without forfeiture, whereas resigning after joining/non-joining in Round 2 or Round 3 carries strict security-deposit forfeiture rules.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: How Do MCC and State NEET Counselling Portals Work Together?</h2>
        <p><strong>MCC (<a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a>)</strong> fills <strong>15% All India Quota (AIQ)</strong> in Government colleges plus <strong>100% seats in AIIMS, JIPMER, Central Universities, ESIC, and Deemed Universities</strong>. Individual <strong>State DME portals</strong> fill the remaining <strong>85% State Government seats</strong> and State Private Medical College seats based on domicile/open-state rules.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../neet-guidance.html">Open NEET Cutoff Explorer →</a></div>
      </div>

      <h2 id="aiq-vs-state">15% AIQ / Deemed vs. 85% State Quota</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Portal / Quota</th><th>Who Can Apply</th><th>Seats Covered</th><th>Typical Deposit &amp; Verification</th></tr></thead><tbody>
        <tr><td><strong>MCC 15% AIQ + AIIMS/JIPMER</strong></td><td>All NEET-qualified Indian candidates</td><td>AIIMS, JIPMER, 15% Govt MBBS, BHU, AMU, DU</td><td>Check exact Gen/Reserved deposit in latest MCC Bulletin</td></tr>
        <tr><td><strong>MCC Deemed Quota</strong></td><td>All India (no state domicile needed)</td><td>100% Management &amp; NRI seats in Deemed Med Colleges</td><td>Higher Deemed security deposit — verify affordability before locking</td></tr>
        <tr><td><strong>State 85% DME Counselling</strong></td><td>State domicile (Govt) + Open State (varies for Pvt)</td><td>85% Govt seats &amp; State Private Medical Colleges</td><td>Check UP (UPDGME), Karnataka (KEA), Rajasthan (RUHS) notices</td></tr>
      </tbody></table></div>

      <h2 id="round-rules">Why Round 1 vs. Round 2 &amp; Round 3 Strategy Matters</h2>
      <p>Students frequently add ultra-high-fee Deemed universities to Round 2/3 choice lists "just to test options" — risking security deposit forfeiture if allotted and not joined. Always finalize your maximum family budget using our <a href="../../private-medical-college-fees/">Private Medical College Fees Guide</a> before clicking Lock Choices, and explore sample closing ranks on our <a href="../../neet-guidance.html">NEET UG Counselling page</a>.</p>`
  }
];

export const VERTICAL_HUBS = [
  {
    dir: 'engineering-counselling',
    pageKey: 'engineering-counselling',
    title: 'Engineering Counselling: JoSAA, CSAB & UPTAC | Admission-360',
    description: 'Guided B.Tech counselling support for JoSAA, CSAB special rounds, UPTAC (AKTU), MHT-CET & KCET. Check choice-filling strategy, rules & fees.',
    h1: 'B.Tech Engineering Counselling: JoSAA, CSAB & UPTAC Strategy',
    heroLead: 'Navigate central NIT/IIIT seat allocation and state engineering rounds with transparent preference ordering and verified official links.',
    pills: `<a href="#packages" class="ph-pill"><strong>₹5,000–₹15,000</strong> Transparent Fee</a><a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official JoSAA Portal ↗</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Admissions', href: '../admissions.html', url: '/admissions.html' },
      { name: 'Engineering Counselling', href: './', url: '/engineering-counselling/' }
    ],
    faqs: [
      { q: 'Does engineering counselling support guarantee an NIT or specific branch seat?', a: 'No. Seat allotment is decided strictly by official JEE Main / CET rank, category rules, and seat availability on JoSAA, CSAB, or state portals. Admission-360 provides structured choice-order optimization and documentation tracking.' },
      { q: 'What is included in the ₹5,000 UPTAC (AKTU) package vs ₹15,000 JoSAA?', a: 'Both include personalized college-branch preference list construction, round-wise Freeze/Float/Slide guidance, and verification checklist review aligned with your rank and budget.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: How Does Engineering Counselling Work in India?</h2>
        <p>Most B.Tech admissions run through two tracks in parallel: <strong>Central Counselling</strong> (<a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">JoSAA</a> &amp; <a href="https://csab.nic.in/" target="_blank" rel="noopener noreferrer">CSAB</a> for IITs, NITs, IIITs, GFTIs) and <strong>State/University Portals</strong> (<a href="https://uptac.admissions.nic.in/" target="_blank" rel="noopener noreferrer">UPTAC AKTU</a>, MHT-CET Maharashtra, KCET Karnataka, HSTES, REAP). Strong rank-to-branch mapping avoids missing open seats in Rounds 3–5 and CSAB special rounds.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../blog/engineering-cutoff-analysis-josaa-uptac/">Read JoSAA Cutoff Analysis Guide →</a></div>
      </div>

      <div class="section-header"><div><p class="section-eyebrow" id="packages">Counselling Scope</p><h2 class="section-title">Engineering Counselling Support Options</h2><p class="section-sub">Clear, upfront packages with zero hidden capitation or fake seat guarantees.</p></div></div>
      <div class="pricing-grid" style="margin-bottom:44px">
        ${DATA.services.govPricing.filter(g => g.group === 'Engineering').map(g => `
          <article class="pricing-card">
            <div style="display:flex;justify-content:space-between;align-items:center"><span class="badge badge-sage">${g.group}</span><span class="pricing-price">${g.price}</span></div>
            <h3>${g.title}</h3>
            <p>${g.desc}</p>
            <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Engineering" data-consult-note="${g.title}">Enquire About ${g.title}</button>
          </article>`).join('')}
      </div>

      <div class="section-header"><div><p class="section-eyebrow">Featured Profiles</p><h2 class="section-title">Explore Engineering Institutions &amp; Tools</h2></div></div>
      <div class="portal-grid" style="margin-bottom:40px">
        <div class="portal-card"><strong>ABES Engineering College (AKTU)</strong><span>Ghaziabad, Delhi NCR · JEE Main &amp; UPTAC</span><a href="../colleges/abes-engineering-college/">View Profile →</a></div>
        <div class="portal-card"><strong>Bennett University</strong><span>Greater Noida · B.Tech CSE &amp; Engineering</span><a href="../colleges/bennett-university/">View Profile →</a></div>
        <div class="portal-card"><strong>Compare Engineering Colleges</strong><span>Compare tuition, exams &amp; approvals side by side</span><a href="../compare-colleges/?ids=abes,bennett,graphicera">Open Compare Tool →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Engineering Counselling FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Does engineering counselling support guarantee an NIT or specific branch seat?', a: 'No. Seat allotment is decided strictly by official JEE Main / CET rank, category rules, and seat availability on JoSAA, CSAB, or state portals. Admission-360 provides structured choice-order optimization and documentation tracking.' },
        { q: 'What is included in the ₹5,000 UPTAC (AKTU) package vs ₹15,000 JoSAA?', a: 'Both include personalized college-branch preference list construction, round-wise Freeze/Float/Slide guidance, and verification checklist review aligned with your rank and budget.' }
      ])}
    </div></section>`
  },
  {
    dir: 'mba-admission-guidance',
    pageKey: 'mba-admission-guidance',
    title: 'MBA & PGDM Admission Guidance (CAT, XAT, CMAT) | Admission-360',
    description: 'Plan MBA & PGDM admissions via CAT, XAT, CMAT, NMAT & state CETs — understand fee vs ROI, GD-PI prep & UGC-approved Online MBA options.',
    h1: 'MBA & PGDM Admission Guidance: Exam Routes, Fees & GD-PI Prep',
    heroLead: 'Compare regular MBA/PGDM programmes, profile-based B-schools, GD-PI coaching, and UGC-DEB Online MBA tracks honestly.',
    pills: `<a href="../courses/mba/" class="ph-pill">MBA vs PGDM Guide →</a><a href="../online-degrees.html" class="ph-pill">Online MBA Options →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Admissions', href: '../admissions.html', url: '/admissions.html' },
      { name: 'MBA & PGDM Guidance', href: './', url: '/mba-admission-guidance/' }
    ],
    faqs: [
      { q: 'Should I choose a regular MBA/PGDM or an Online MBA?', a: 'Fresh graduates seeking full-time campus networking and summer internships benefit from accredited regular MBA/PGDM programmes. Working professionals needing schedule flexibility should evaluate Online MBAs verified on deb.ugc.ac.in.' },
      { q: 'What is the difference between MBA and AICTE-approved PGDM?', a: 'MBA degrees are awarded by UGC-recognized universities; PGDM diplomas are awarded by AICTE-approved autonomous institutes (e.g. IIMs historically awarded PGDM/PGP, and many top private B-schools award PGDM with AIU equivalence).' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: How Do MBA &amp; PGDM Admissions Work in India?</h2>
        <p>Indian management admissions operate via <strong>national tests (<a href="https://iimcat.ac.in/" target="_blank" rel="noopener noreferrer">CAT</a>, <a href="https://xatonline.in/" target="_blank" rel="noopener noreferrer">XAT</a>, CMAT, NMAT)</strong>, <strong>state CAP rounds (MAH-MBA-CET, Karnataka PGCET, CUET PG)</strong>, and <strong>profile-based private B-school selection</strong> involving SOPs, Case Discussions, and Personal Interviews.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../courses/mba/">Read Full MBA Course Overview →</a></div>
      </div>

      <div class="pricing-grid" style="margin-bottom:44px">
        <article class="pricing-card"><span class="badge badge-sage">MBA CAP Rounds</span><div class="pricing-price">₹15,000</div><h3>State CET MBA Counselling</h3><p>Preference ordering &amp; round assistance for MAH-MBA-CET, UPCET/CUET PG, and state B-school counselling.</p><button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Management & MBA" data-consult-note="State CET MBA Counselling">Book Initial Call</button></article>
        <article class="pricing-card"><span class="badge badge-sky">B-School Shortlist</span><div class="pricing-price">₹15,000</div><h3>MBA Profile &amp; Direct Support</h3><p>Shortlist B-schools aligned with percentile, total tuition budget &amp; placement disclosures.</p><button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Management & MBA" data-consult-note="MBA Direct Support">Book Initial Call</button></article>
        <article class="pricing-card"><span class="badge badge-terra">Interview &amp; SOP</span><div class="pricing-price">₹5,000</div><h3>GD-PI Prep &amp; Resume/SOP</h3><p>1-on-1 mock Personal Interview + WAT/GD prep and ATS academic CV review.</p><button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Premium Services" data-consult-note="MBA Interview Preparation">Book Mock Prep</button></article>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">MBA Admission FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Should I choose a regular MBA/PGDM or an Online MBA?', a: 'Fresh graduates seeking full-time campus networking and summer internships benefit from accredited regular MBA/PGDM programmes. Working professionals needing schedule flexibility should evaluate Online MBAs verified on deb.ugc.ac.in.' },
        { q: 'What is the difference between MBA and AICTE-approved PGDM?', a: 'MBA degrees are awarded by UGC-recognized universities; PGDM diplomas are awarded by AICTE-approved autonomous institutes.' }
      ])}
    </div></section>`
  },
  {
    dir: 'private-medical-college-fees',
    pageKey: 'private-medical-college-fees',
    title: 'Private Medical College Fees in India | MBBS Guide | Admission-360',
    description: 'Before applying for Private or Deemed MBBS in India, calculate tuition, hostel, refundable security deposits, bond rules & NRI/Management differences.',
    h1: 'Private MBBS Fees in India: What Parents Should Calculate Before Applying',
    heroLead: 'Published annual tuition is only part of private or deemed MBBS expenses — check total 4.5-year fee liability, bond conditions, and MCC deposit rules first.',
    pills: `<a href="../neet-guidance.html" class="ph-pill">MCC &amp; State NEET Cutoffs →</a><a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official MCC Portal ↗</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'NEET Guidance', href: '../neet-guidance.html', url: '/neet-guidance.html' },
      { name: 'Private Medical College Fees', href: './', url: '/private-medical-college-fees/' }
    ],
    faqs: [
      { q: 'Do Private and Deemed MBBS colleges charge tuition for 4.5 years or 5 years?', a: 'Tuition charging structures vary by state fee committee (AFRCs) and Deemed university policies — most charge 4.5 years of academic tuition while some charge 5 annual installments. Always verify the exact fee schedule in the state/deemed prospectus before Round 1.' },
      { q: 'What happens if I am allotted a Deemed University seat in Round 2 and cannot afford it?', a: 'Verify MCC rules each cycle: historically, failing to join a seat allotted in Round 2 or Round 3 leads to forfeiture of the hefty Deemed University security deposit. Never list colleges you cannot afford to pay for.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: What Is the Real Cost of Private vs. Deemed MBBS in India?</h2>
        <p>Across India, private medical college tuition ranges widely depending on quota and state: <strong>State-regulated private MBBS quotas</strong> (for example in Karnataka, UP, or Rajasthan) differ substantially from <strong>MCC Deemed University Management seats</strong> (often ₹16L–₹25L+/year) and <strong>NRI quota seats</strong>. Always calculate <strong>(Annual Tuition × Billing Years) + Mandatory Hostel/Mess + Caution Deposits + Rural Service Bond Terms</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><a href="../neet-guidance.html">Compare Reference MBBS Cutoffs →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:14px">Quota &amp; Cost Comparison Matrix for Parents</h2>
      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>MBBS Seat Category</th><th>Counselling Authority</th><th>Eligibility &amp; Domicile</th><th>Fee Structure Governance</th></tr></thead><tbody>
        <tr><td><strong>Govt Medical (AIQ / State)</strong></td><td>MCC (15%) &amp; State DMEs (85%)</td><td>Highest NEET rank tiers; state domicile for 85%</td><td>Subsidized state/central fees (₹5k–₹1L/yr typical)</td></tr>
        <tr><td><strong>State Private MBBS (Open / Pvt)</strong></td><td>Respective State DME (e.g. UPDGME, KEA)</td><td>Open states (UP, Karnataka, Rajasthan, etc.) allow out-of-state students</td><td>Regulated by State Fee Fixation Committees (confirm annual notices)</td></tr>
        <tr><td><strong>Deemed University (Management)</strong></td><td>MCC (<a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a>)</td><td>100% All-India NEET qualifiers (no domicile barrier)</td><td>Set by Deemed University disclosures (~₹16L–₹25L+/yr illustrative; verify college)</td></tr>
        <tr><td><strong>NRI Quota</strong></td><td>MCC (Deemed) &amp; State DMEs</td><td>Verified NRI status / sponsorship rules</td><td>Quoted typically in USD (e.g. $40,000–$55,000/yr; verify prospectus)</td></tr>
      </tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Parent Cost Verification Checklist &amp; FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Do Private and Deemed MBBS colleges charge tuition for 4.5 years or 5 years?', a: 'Tuition charging structures vary by state fee committee (AFRCs) and Deemed university policies — most charge 4.5 years of academic tuition while some charge 5 annual installments. Always verify the exact fee schedule in the state/deemed prospectus before Round 1.' },
        { q: 'What happens if I am allotted a Deemed University seat in Round 2 and cannot afford it?', a: 'Verify MCC rules each cycle: historically, failing to join a seat allotted in Round 2 or Round 3 leads to forfeiture of the hefty Deemed University security deposit. Never list colleges you cannot afford to pay for.' }
      ])}
    </div></section>`
  },
  {
    dir: 'compare-colleges',
    pageKey: 'compare',
    title: 'Compare Colleges in India Side by Side | Admission-360',
    description: 'Compare up to 3 Indian colleges side by side on indicative annual tuition, total fee notes, accepted entrance exams, city, and recognition.',
    h1: 'Compare Colleges Side by Side: Tuition, Exams & Recognition',
    heroLead: 'Pick up to three institutions below to compare annual fees, total cost notes, accepted entrance exams, and statutory approvals — with shareable links.',
    pills: `<a href="../colleges.html" class="ph-pill">Browse All 18 Curated Colleges →</a><a href="../rankings.html" class="ph-pill">NIRF 2025 Rankings →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Colleges', href: '../colleges.html', url: '/colleges.html' },
      { name: 'Compare Colleges', href: './', url: '/compare-colleges/' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="compare-shell">
        <div class="compare-select-bar">
          <div class="filter-group"><label for="cmp1">College 1</label><select id="cmp1"></select></div>
          <div class="filter-group"><label for="cmp2">College 2</label><select id="cmp2"></select></div>
          <div class="filter-group"><label for="cmp3">College 3 (optional)</label><select id="cmp3"></select></div>
          <button class="btn btn-primary" id="cmpRunBtn">Update Comparison</button>
        </div>
        <p id="cmpShareUrl" style="font-size:.78rem;color:var(--sapphire-deep);font-weight:700;margin-bottom:14px">Pre-loaded: ABES Engineering College vs. Bennett University vs. Graphic Era</p>
        <div class="data-table-wrap">
          <table class="data-table" id="cmpFullTable">
            <thead><tr><th>Comparison Parameter</th><th>ABES Engineering College</th><th>Bennett University</th><th>Graphic Era Deemed University</th></tr></thead>
            <tbody>
              <tr><td>Location</td><td>Ghaziabad, Delhi NCR</td><td>Greater Noida, Delhi NCR</td><td>Dehradun, Uttarakhand</td></tr>
              <tr><td>Institution Type</td><td>Private</td><td>Private</td><td>Deemed</td></tr>
              <tr><td>Indicative Annual Tuition</td><td><strong>₹1,22,400 / yr</strong></td><td><strong>₹3,95,000 / yr</strong></td><td><strong>₹2,50,000 / yr</strong></td></tr>
              <tr><td>Accepted Exams</td><td>JEE Main, UPTAC (AKTU)</td><td>JEE Main, CUET, CLAT, PI</td><td>JEE Main, CUET, CAT</td></tr>
            </tbody>
          </table>
        </div>
        <p class="compare-note" style="margin-top:14px">Note: Indicative fees shown from our curated directory. Always verify exact programme-wise tuition, hostel fees, and scholarship renewal rules on official university portals.</p>
      </div>
    </div></section>`
  }
];
