import { DATA } from './data-extract.mjs';
import { faqJsonLd, renderFaqsHtml } from './templates.mjs';

const COST_CALCULATOR_HTML = (defaults = { tuition: 165000, years: 4, esc: 5, hostel: 115000, caution: 20000 }) => `
  <div class="tool-card" id="cost-calculator" style="margin:28px 0">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <h3 style="margin:0">Interactive Multi-Year Total Cost Estimator (Tuition + Escalation + Hostel)</h3>
      <span class="badge badge-sage">100% Client-Side Math</span>
    </div>
    <p style="font-size:.86rem;color:var(--muted);margin-bottom:16px">Brochures highlight Year-1 tuition only. Enter your prospectus figures below to see realistic cumulative multi-year expenditure before committing.</p>
    <form id="costCalcForm" class="calc-grid">
      <div class="form-field"><label for="calcTuition">Year-1 Academic Tuition (₹)</label><input type="number" id="calcTuition" min="0" step="5000" value="${defaults.tuition}" required></div>
      <div class="form-field"><label for="calcYears">Billing Years (e.g. 4 or 4.5)</label><input type="number" id="calcYears" min="1" max="6" step="0.5" value="${defaults.years}" required></div>
      <div class="form-field"><label for="calcEsc">Annual Fee Escalation (%)</label><input type="number" id="calcEsc" min="0" max="20" step="1" value="${defaults.esc}" required></div>
      <div class="form-field"><label for="calcHostel">Annual Hostel + Mess + Misc (₹)</label><input type="number" id="calcHostel" min="0" step="5000" value="${defaults.hostel}" required></div>
      <div class="form-field"><label for="calcCaution">One-Time Reg / Caution Fees (₹)</label><input type="number" id="calcCaution" min="0" step="1000" value="${defaults.caution}" required></div>
      <div class="form-field" style="align-self:end"><button type="submit" class="btn btn-primary btn-block">Calculate Full Budget</button></div>
    </form>
    <div id="calcOut" class="calc-output" aria-live="polite"></div>
  </div>`;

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
    read: '8 min read',
    toc: [
      ['#direct-answer', 'Quick Answer Summary'],
      ['#step-1', '1. Stream Fit & Eligibility Matrix'],
      ['#step-2', '2. Verify Recognition (UGC / AICTE / NMC / BCI)'],
      ['#step-3', '3. Calculate 4-Year Total Cost (Worked Example)'],
      ['#step-4', '4. Run Central & Backup Tracks in Parallel'],
      ['#step-5', '5. 6 Mistakes That Cost Families Money'],
      ['#faqs', 'Common Student & Parent FAQs']
    ],
    sources: [
      { label: 'University Grants Commission (UGC)', url: 'https://www.ugc.gov.in/' },
      { label: 'AICTE Approved Institutes Portal', url: 'https://www.aicte-india.org/' },
      { label: 'National Testing Agency (NTA)', url: 'https://www.nta.ac.in/' },
      { label: 'JoSAA Centralized Seat Allocation', url: 'https://josaa.nic.in/' }
    ],
    faqs: [
      { q: 'Should students wait for JEE/NEET/CUET results before applying to private universities?', a: 'No. Many private universities close early merit or scholarship rounds between February and May. Keeping 2–3 verified parallel backup applications prevents panic compromises if central exam percentiles fall short.' },
      { q: 'How do parents check if a private college degree is valid for government jobs?', a: 'Confirm the university appears under UGC Sections 2(f)/3 at ugc.gov.in and verify programme-specific approvals on aicte-india.org (Tech/Mgmt), nmc.org.in (MBBS), or deb.ugc.ac.in (Online).' },
      { q: 'Is B.Tech always better than BCA after Class 12?', a: 'Not automatically. B.Tech requires 10+2 PCM and suits core engineering, GATE, and PSU paths; BCA suits non-PCM or coding-focused students targeting software roles, often paired with MCA or strong internship portfolios.' },
      { q: 'How does the NEP 2020 4-year Honours degree work after 12th?', a: 'Under UGC NEP guidelines, many Central and State universities allow UG students in BA/B.Sc/B.Com/BBA/BCA to complete a 3-year degree or continue into Year 4 for Honours with Research.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: What Should You Finalise First After Class 12?</h2>
        <p>Before submitting college forms, finalise five essentials in order: <strong>(1) degree eligibility &amp; subject requirements</strong>, <strong>(2) active UGC/AICTE/NMC recognition</strong>, <strong>(3) full 3–5.5 year total cost including hostel</strong>, <strong>(4) primary central portals (JoSAA/MCC/CUET) plus 2–3 verified backups</strong>, and <strong>(5) scanned original documents &amp; ABC/APAAR ID</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../courses.html">Open Stream Matcher &amp; Course Finder →</a></div>
      </div>

      <h2 id="step-1">1. Match Class 12 Stream Fit &amp; Minimum Eligibility</h2>
      <p>Choosing a degree solely from peer hype often causes second-year burnout. Map your Class 12 subjects directly to eligible pathways before purchasing application forms.</p>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Pathway After 12th</th><th>Minimum Subject Requirement</th><th>Duration</th><th>Main Entrance Routes</th><th>Explore Deeper</th></tr></thead><tbody>
        <tr><td><strong>B.Tech / B.E.</strong></td><td>10+2 Physics, Chemistry, Maths (PCM)</td><td>4 Years</td><td>JEE Main (JoSAA/UPTAC), MHT-CET, SRMJEEE</td><td><a href="../../courses/btech/">B.Tech Guide →</a></td></tr>
        <tr><td><strong>MBBS</strong></td><td>10+2 PCB + English</td><td>5.5 Years</td><td>NEET UG (MCC &amp; State DMEs)</td><td><a href="../../courses/mbbs/">MBBS Guide →</a></td></tr>
        <tr><td><strong>BBA / BCA / B.Com</strong></td><td>10+2 Any Stream (Maths helps for BCA/Eco)</td><td>3–4 Years</td><td>CUET UG (CSAS), IPMAT, IPU CET</td><td><a href="../../courses/bba-bca/">BBA vs BCA →</a></td></tr>
        <tr><td><strong>BA LLB / BBA LLB</strong></td><td>10+2 Any Stream (45% UR typical)</td><td>5 Years</td><td>CLAT, AILET, MH-CET Law</td><td><a href="../../courses.html?stream=Law">Law Courses →</a></td></tr>
      </tbody></table></div>

      <h2 id="step-2">2. Verify Institutional Recognition Before Paying Registration Fees</h2>
      <p>Never assume an aggressive social-media ad means a college holds valid degree-awarding powers. Verify every institution directly on <a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">ugc.gov.in</a>, <a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">aicte-india.org</a>, or <a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer">deb.ugc.ac.in</a>.</p>
      <ul>
        <li>Confirm whether the college is an autonomous/private university awarding its own degree, or affiliated to a State University (such as AKTU, Lucknow or University of Mumbai).</li>
        <li>Inspect written UGC Fee Refund terms before paying any seat-blocking or hostel advance.</li>
      </ul>

      <h2 id="step-3">3. Worked Cost Example: Why Year-1 Tuition Misleads Families</h2>
      <p>Marketing banners often highlight Year-1 tuition only. Below is an <strong>illustrative 4-year comparison</strong> showing why families must evaluate full multi-year cash flow:</p>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Illustrative Budget Component</th><th>State-Affiliated Day Scholar (Example)</th><th>Residential Private University (Example)</th></tr></thead><tbody>
        <tr><td>Annual Academic Tuition (Year 1)</td><td>₹1,45,000</td><td>₹3,25,000</td></tr>
        <tr><td>4-Year Tuition Total (with 5% escalation example)</td><td>~₹6,25,000</td><td>~₹14,00,790</td></tr>
        <tr><td>4-Year Hostel + Mess / Travel + Caution</td><td>~₹1,20,000 (local commute + exam fees)</td><td>~₹5,80,000 (hostel + mess + caution)</td></tr>
        <tr><td><strong>Estimated Full 4-Year Total Outlay</strong></td><td><strong>~₹7,45,000</strong></td><td><strong>~₹19,80,790</strong></td></tr>
      </tbody></table></div>
      <p>Model your exact prospectus numbers using our <a href="../../compare-colleges/#cost-calculator">4-Year Total Cost Calculator</a> and <a href="../../scholarships-education-loans/">Scholarships &amp; Education Loans Guide</a>.</p>

      <h2 id="step-4">4. Run Central Portals &amp; Backup Applications in Parallel</h2>
      <p>Central counselling (JoSAA, CSAB, MCC NEET, DU CSAS via CUET) finishes between July and September, while many private universities complete early rounds by May. Maintain a disciplined 3-tier shortlist: 1–2 Dream portals, 2 Target options, and 1 Safe affordable backup.</p>

      <h2 id="step-5">5. Six Mistakes That Cost Families Lakhs</h2>
      <ul>
        <li>Paying full "management seat reservation" cash to unverified third-party agents (<a href="../avoid-admission-counselling-scams-india/">read our fraud checklist</a>).</li>
        <li>Submitting outdated State-format OBC-NCL / EWS certificates instead of current-financial-year Central proformas.</li>
        <li>Choosing a campus solely by "Highest International Package" instead of median salary and total fee-to-ROI ratio.</li>
        <li>Skipping <a href="../../resources.html#docChecklistApp">DigiLocker &amp; ABC/APAAR ID creation</a> until seat-reporting week.</li>
      </ul>`
  },
  {
    slug: 'engineering-cutoff-analysis-josaa-uptac',
    title: 'JoSAA, CSAB & UPTAC Cutoff Analysis Guide | Admission-360',
    description: 'Understand JoSAA, CSAB special rounds, and UPTAC (AKTU) cutoff movement, CRL vs category ranks, Freeze/Float/Slide & choice filling.',
    h1: 'JoSAA, CSAB & UPTAC Cutoff Analysis: How Choice Filling Works Across Rounds',
    heroLead: 'Why Round 1 closing ranks do not predict Round 5/CSAB outcomes, and how to order preferences without locking yourself out of upgrades.',
    cat: 'Cutoff Analysis',
    date: '2026-03-01',
    updated: '2026-12-04',
    read: '8 min read',
    toc: [
      ['#direct-answer', 'Direct Summary'],
      ['#crl-vs-cat', 'CRL vs. Category Rank Confusion'],
      ['#freeze-float-slide', 'Freeze vs. Float vs. Slide Explained'],
      ['#tier-example', 'Illustrative 3-Tier Choice Ordering Example'],
      ['#josaa-vs-csab', 'JoSAA vs. CSAB vs. State Portals'],
      ['#faqs', 'Engineering Counselling FAQs']
    ],
    sources: [
      { label: 'JoSAA Official Portal (josaa.nic.in)', url: 'https://josaa.nic.in/' },
      { label: 'CSAB Special Rounds (csab.nic.in)', url: 'https://csab.nic.in/' },
      { label: 'UPTAC AKTU Counselling (uptac.admissions.nic.in)', url: 'https://uptac.admissions.nic.in/' }
    ],
    faqs: [
      { q: 'What is the biggest choice-filling mistake in JoSAA and UPTAC?', a: 'Placing a lower-priority "safe" college above a genuinely desired "dream" branch/college. Counselling algorithms scan top-to-bottom and stop at your first eligible match — you never get reconsidered for choices listed below an allotted seat.' },
      { q: 'What happens if I select Freeze vs Float in Round 1?', a: 'Freeze permanently locks your allotted seat with no further upgrades. Float keeps your allotted seat safe while allowing upward movement across ANY higher preference across all colleges in later rounds.' },
      { q: 'Does JoSAA use CRL rank or Category rank for OBC-NCL/EWS/SC/ST seats?', a: 'Verify official JoSAA Opening & Closing Rank tables carefully: Open/General seats use Common Rank List (CRL), whereas reserved category seats use category-specific ranks (which appear much smaller numerically than CRL).' },
      { q: 'When should I participate in CSAB Special Rounds?', a: 'CSAB fills seats remaining vacant in NITs, IIITs, and GFTIs after all JoSAA rounds using CRL rank. Note carefully that accepting a CSAB Round 1/2 seat can surrender your prior JoSAA seat — read official CSAB business rules every year.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: How Should Students Use Engineering Cutoff Tables?</h2>
        <p>Never treat Round 1 Opening &amp; Closing Ranks as final cutoffs. Dual-allotment withdrawals (IIT + NIT + BITSAT + State CET overlapping students) push closing ranks progressively later across JoSAA Rounds 1–5, <strong>CSAB Special Rounds</strong>, and state portals like <strong>UPTAC</strong>. Always sort your choice list strictly by <strong>true personal preference order</strong> — never by cutoff rank.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../engineering-counselling/">Engineering Counselling Hub →</a></div>
      </div>

      <h2 id="crl-vs-cat">CRL Rank vs. Category Rank: Read Cutoff Tables Carefully</h2>
      <p>Every year students misread previous-year JoSAA/UPTAC cutoff tables because Open/General seats use <strong>Common Rank List (CRL)</strong> whereas OBC-NCL, EWS, SC, and ST seats publish <strong>Category Rank</strong>. Meanwhile, CSAB Special Rounds allocate vacant NIT+ seats strictly via <strong>CRL</strong> while still honouring category reservation rules. Confirm which rank column you are reading on <a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">josaa.nic.in</a>.</p>

      <h2 id="freeze-float-slide">Freeze vs. Float vs. Slide Explained</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Willingness Option</th><th>Effect on Current Seat</th><th>Eligible for Higher Choices in Next Round?</th><th>When to Choose</th></tr></thead><tbody>
        <tr><td><strong>Freeze</strong></td><td>Confirmed &amp; locked</td><td>No further upgrade possible</td><td>Only when you received your genuinely top achievable option and want zero movement</td></tr>
        <tr><td><strong>Float</strong></td><td>Retained safely if un-upgraded</td><td>Yes — moves upward to ANY higher choice on your list (other colleges/branches)</td><td>Best default when better institutes/branches sit above your current allotment</td></tr>
        <tr><td><strong>Slide</strong></td><td>Retained safely if un-upgraded</td><td>Yes — only to a higher branch inside the SAME allotted institute</td><td>Only when you love the campus/city and only want an internal branch upgrade</td></tr>
      </tbody></table></div>

      <h2 id="tier-example">Worked Illustrative 3-Tier Preference List Example</h2>
      <p>Below is an illustrative preference sequence showing how a student builds an upward-only ladder (illustrative structure, not live cutoffs):</p>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Pref #</th><th>Tier</th><th>Choice Pattern</th><th>Why Placed Here</th></tr></thead><tbody>
        <tr><td>1–12</td><td>Tier 1: Reach / Dream</td><td>Top NITs/IIITs CSE &amp; ECE slightly above your rank</td><td>Zero downside if unfilled; captures unexpected R4/R5 rank drops</td></tr>
        <tr><td>13–35</td><td>Tier 2: Target Fit</td><td>Realistic Home-State &amp; Other-State NIT/IIIT CSE, IT, ECE, EE</td><td>Sweet spot where you expect allotment around Rounds 2–5</td></tr>
        <tr><td>36–50+</td><td>Tier 3: Safe Floor</td><td>High-probability branches / top UPTAC Govt &amp; AKTU institutes</td><td>Guarantees a fallback option without ever blocking Tier 1 or Tier 2 upgrades</td></tr>
      </tbody></table></div>

      <h2 id="josaa-vs-csab">Running Central &amp; State Portals Together</h2>
      <p>Also consider parallel state portals covered in our <a href="../../state-engineering-counselling/">State Engineering Counselling Guide (MHT-CET, KCET, WBJEE, HSTES)</a> alongside <a href="../../colleges/abes-engineering-college/">ABES Ghaziabad</a> or <a href="../../courses/btech/">B.Tech Overview</a>.</p>`
  },
  {
    slug: 'jee-main-neet-counselling-documents-updates',
    title: 'JEE Main & NEET Counselling Document Checklist | Admission-360',
    description: 'Complete 12-document verification checklist for JoSAA, UPTAC & MCC NEET UG — avoid OBC-NCL/EWS format rejections, name mismatches & PDF errors.',
    h1: 'JEE Main & NEET Counselling Document Checklist: Avoid Verification Rejections',
    heroLead: 'Most online verification objections come from outdated category certificates, state-only formats, or mismatched spelling — fix everything early.',
    cat: 'Counselling Updates',
    date: '2026-02-28',
    updated: '2026-12-04',
    read: '7 min read',
    toc: [
      ['#direct-answer', 'Quick Verification Rule'],
      ['#doc-table', '12-Document Verification Troubleshooting Table'],
      ['#category-docs', 'OBC-NCL, EWS & PwD Central Proforma Rules'],
      ['#faqs', 'Common Document FAQs']
    ],
    sources: [
      { label: 'Medical Counselling Committee (mcc.nic.in)', url: 'https://mcc.nic.in/' },
      { label: 'JoSAA Official Documents Guide', url: 'https://josaa.nic.in/' },
      { label: 'NTA Official Notices', url: 'https://www.nta.ac.in/' }
    ],
    faqs: [
      { q: 'Can I upload an old OBC-NCL or EWS certificate issued last year?', a: 'Usually no for centralized AIQ/JoSAA rounds. Both JoSAA and MCC require Central-format OBC-NCL / EWS certificates issued on or after the cutoff date specified in that year’s Information Bulletin (typically April 1 of the admission year).' },
      { q: 'What happens if Class 10 marksheet and Aadhaar spelling differ slightly?', a: 'Correct your Aadhaar to match your Class 10 Board Certificate well before registration, or verify whether an affidavit + gazette note is permitted during physical reporting.' },
      { q: 'Do I still need physical Migration/TC if I already submitted DigiLocker PDFs?', a: 'Yes for final physical college reporting! Online portals verify uploaded PDFs initially, but the allotted institute collects original Transfer/Migration & Character Certificates at campus reporting.' },
      { q: 'Should I verify ABC / APAAR ID before admission reporting?', a: 'Yes — UGC now recommends all Indian university entrants generate their Academic Bank of Credits (ABC) / APAAR ID via DigiLocker (abc.gov.in) ahead of semester registration.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: Which Documents Cause Most Counselling Objections?</h2>
        <p>Three errors trigger the highest rate of verification queries during JoSAA, UPTAC, and MCC NEET UG: <strong>(1) OBC-NCL / EWS certificates issued before the current-cycle cutoff date</strong>, <strong>(2) State-government format certificates instead of Central proformas</strong>, and <strong>(3) unreadable scans or missing both sides of marksheets</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../resources.html#docChecklistApp">Use Interactive Track Checklist →</a></div>
      </div>

      <h2 id="doc-table">12-Document Verification Troubleshooting Matrix</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Document</th><th>Issuing Body</th><th>Where Used</th><th>Common Mistake &amp; Fix</th></tr></thead><tbody>
        <tr><td>NTA Admit Card &amp; Scorecard / Rank Letter</td><td>NTA (<code>nta.ac.in</code>)</td><td>All rounds</td><td>Save high-res official PDF early before portal links expire</td></tr>
        <tr><td>Class 10 Marksheet &amp; Certificate</td><td>School Board (CBSE/ICSE/State)</td><td>DOB &amp; Name proof</td><td>Must match parent/student spelling across Aadhaar &amp; NTA application</td></tr>
        <tr><td>Class 12 Marksheet &amp; Passing Cert</td><td>School Board</td><td>PCM/PCB % eligibility</td><td>Verify both sides scanned if compartmental/improvement marks exist</td></tr>
        <tr><td>Aadhaar / Passport Photo ID</td><td>UIDAI / Govt</td><td>Identity &amp; Biometric</td><td>Ensure mobile OTP number is active for Aadhaar &amp; DigiLocker login</td></tr>
        <tr><td>Central OBC-NCL Certificate</td><td>Tehsildar / DM / SDM</td><td>JoSAA &amp; MCC AIQ</td><td>MUST follow Central Annexure format &amp; current FY issue-date cutoff</td></tr>
        <tr><td>Central EWS Income &amp; Asset Cert</td><td>Revenue Authority</td><td>JoSAA, MCC, CUET</td><td>Renew annually after April 1 per latest Information Bulletin</td></tr>
        <tr><td>Domicile / Residence Certificate</td><td>State Revenue Dept</td><td>85% State MBBS / UPTAC</td><td>Needed if claiming Home-State / State Quota when 12th passed elsewhere (check rule)</td></tr>
        <tr><td>Medical Fitness Certificate</td><td>Registered Med Practitioner / Civil Surgeon</td><td>JoSAA / State Tech</td><td>Print on the EXACT authority annexure format (check latest bulletin PDF)</td></tr>
        <tr><td>TC &amp; Migration Certificate</td><td>Last School / College</td><td>Physical Reporting</td><td>Take extra notarized copies if participating in multiple parallel counselling portals</td></tr>
        <tr><td>PwD / UDID Medical Board Cert</td><td>Designated Govt Medical Board</td><td>MCC / JoSAA PwD</td><td>General private hospital certificates are rejected — only authorized board certificates qualify</td></tr>
      </tbody></table></div>

      <h2 id="category-docs">Category &amp; Physical Reporting Deadlines</h2>
      <p>Keep crystal-clear PDFs under exact KB size limits ready using our <a href="../../resources.html#docChecklistApp">Interactive Document Checklist Tool</a>, and review <a href="../../neet-guidance.html">NEET UG Counselling</a> or <a href="../../engineering-counselling/">Engineering Counselling</a> timelines early.</p>`
  },
  {
    slug: 'college-application-forms-deadlines-guide',
    title: 'Private University Admission Forms & Scholarships | Admission-360',
    description: 'How to evaluate private university admission forms, application fees, scholarship terms, and UGC refund rules before paying any deposit.',
    h1: 'Private University Admission Forms & Early Scholarships: What to Verify Before Applying',
    heroLead: 'Do not pay multiple ₹1,500–₹3,500 application fees blindly — budget smartly around central exam timelines and check refund clauses.',
    cat: 'Admission Deadlines',
    date: '2026-02-25',
    updated: '2026-12-04',
    read: '6 min read',
    toc: [
      ['#direct-answer', 'Quick Strategy'],
      ['#form-budget', 'How Many Private Backup Forms Should You Submit?'],
      ['#scholarships', 'Scholarship Continuation Traps'],
      ['#refund', 'UGC Fee Refund Protection Rules'],
      ['#faqs', 'Common Application FAQs']
    ],
    sources: [
      { label: 'UGC Fee Refund & Public Notices', url: 'https://www.ugc.gov.in/' },
      { label: 'Bennett University Official Admissions', url: 'https://www.bennett.edu.in/admissions/' },
      { label: 'Woxsen University Admissions', url: 'https://woxsen.edu.in/admissions/' }
    ],
    faqs: [
      { q: 'Are university application form fees (₹1,000–₹2,500) refundable?', a: 'No — registration/application form fees are non-refundable across almost all institutions. However, tuition/seat-blocking admission fees paid after receiving an offer are governed by UGC Fee Refund notifications (verify current year circular).' },
      { q: 'Why do universities push short 7-day deadlines on provisional offer letters?', a: 'Early rounds run before JEE/CUET results finalize to manage seat yield. Never rush into paying non-verified tuition deposits without checking written withdrawal & refund dates against JoSAA/CUET counselling.' },
      { q: 'What is the biggest mistake students make with private merit scholarships?', a: 'Assuming a Year-1 25%–50% tuition waiver is guaranteed for all 4 years unconditionally. Almost all private scholarships enforce minimum CGPA renewals (plus zero backlogs) every year.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: How Many Backup Private Forms Should a Student Fill?</h2>
        <p>Most students only need <strong>2 to 3 carefully selected private/university portals</strong> alongside central exams (JEE Main, NEET, CUET, CAT) — spending ₹1,000–₹2,500 per form adds up quickly. Always confirm <strong>(1) exact exam accepted</strong>, <strong>(2) full 4-year cost</strong>, and <strong>(3) written UGC refund cutoff dates</strong> before paying any offer deposit.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../live-forms.html">Browse 27 University Official Forms →</a></div>
      </div>

      <h2 id="form-budget">Smart 3-Form Backup Strategy (Zero Over-Spending)</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Bucket</th><th>Count</th><th>Purpose</th><th>Example Check</th></tr></thead><tbody>
        <tr><td>1. Central / State Portals</td><td>1–2</td><td>Subsidized Govt / State merit seats (JoSAA, UPTAC, CSAS, MCC)</td><td>Track NTA 2027 dates &amp; category rules early</td></tr>
        <tr><td>2. National Private Entrances</td><td>1–2</td><td>Strong private universities running phased tests (<a href="../../colleges/srm-ist-chennai/">SRM</a>, VIT, Manipal)</td><td>Attempt Phase 1 while options remain wide</td></tr>
        <tr><td>3. Direct 10+2 / JEE / CAT Backups</td><td>1–2</td><td>Affordable safety options inside realistic family budget (<a href="../../colleges/abes-engineering-college/">ABES</a>, <a href="../../colleges/bennett-university/">Bennett</a>, <a href="../../colleges/graphic-era-university/">GEU</a>)</td><td>Verify UGC refund clause in writing before locking</td></tr>
      </tbody></table></div>

      <h2 id="scholarships">Verify Scholarship Continuation Conditions</h2>
      <p>Check three fine-print lines in any scholarship offer: <strong>(a)</strong> minimum CGPA/attendance required in Years 2–4, <strong>(b)</strong> whether the waiver covers tuition only or includes hostel/other fees, and <strong>(c)</strong> whether losing the scholarship once permanently cancels it for remaining years.</p>

      <h2 id="refund">Confirm Official UGC Fee Refund Circulars Before Paying Seat Deposits</h2>
      <p>Every UGC-recognized university is required to publish and follow annual UGC Fee Refund rules (confirm the exact current academic-cycle notification directly at <a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">ugc.gov.in</a> before transferring seat deposits). Always pay strictly into the official university portal — never to personal UPI accounts (<a href="../avoid-admission-counselling-scams-india/">read anti-scam rules</a>).</p>`
  },
  {
    slug: 'how-to-compare-colleges-beyond-placements',
    title: 'Choosing a College? Compare Total Fees & Recognition | Admission-360',
    description: 'Stop picking colleges from "Highest Package" banners. Learn to read NIRF institutional median data, statutory approvals & 4-year total costs.',
    h1: 'Choosing a College? Compare Total Fees & Recognition, Not Just Highest Packages',
    heroLead: 'A practical framework for families to verify approvals, separate median compensation from marketing outliers, and inspect NIRF PDFs.',
    cat: 'University Comparison',
    date: '2026-02-20',
    updated: '2026-12-04',
    read: '8 min read',
    toc: [
      ['#direct-answer', '5 Metrics That Actually Matter'],
      ['#median-math', 'Worked Math: Why Highest Package Misleads'],
      ['#nirf-pdf', 'How to Read Official NIRF Institutional Data PDFs'],
      ['#checklist-table', '5-Factor College Evaluation Matrix'],
      ['#faqs', 'Comparison FAQs']
    ],
    sources: [
      { label: 'NIRF India Rankings Official Portal', url: 'https://www.nirfindia.org/' },
      { label: 'AICTE Approved Institutes Portal', url: 'https://www.aicte-india.org/' },
      { label: 'UGC Approved Universities List', url: 'https://www.ugc.gov.in/' }
    ],
    faqs: [
      { q: 'Where can parents verify unbiased median salary and graduation data?', a: 'On nirfindia.org under Participating/Ranked Institutes -> click the PDF icon next to any institute to inspect official submitted Median Salary, Number of Students Placed, and Students Going for Higher Studies.' },
      { q: 'What is the difference between Highest, Average, and Median Package?', a: 'Highest is one outlier offer (often international or off-campus); Average gets skewed upward by top 5 offers; Median is the exact middle student salary — showing what half the placed batch actually earns.' },
      { q: 'Should accreditation (NAAC / NBA) matter for private engineering or MBA colleges?', a: 'Yes — UGC recognition validates the degree, AICTE validates technical capacity, and NBA/NAAC A/A+ indicates external academic quality audits (and helps students aiming for GATE/global credit transfers).' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: What 5 Metrics Actually Matter When Comparing Colleges?</h2>
        <p>Before selecting any college, compare five verifiable realities: <strong>(1) active statutory recognition</strong> (UGC/AICTE/NMC/BCI), <strong>(2) full multi-year out-of-pocket cost including hostel &amp; loan interest</strong>, <strong>(3) official NIRF median package &amp; percentage placed</strong> (not highest outlier CTC), <strong>(4) intake batch size vs. lab/faculty resources</strong>, and <strong>(5) transparent refund &amp; scholarship rules</strong>.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../compare-colleges/">Open Interactive Compare Tool &amp; Cost Calculator →</a></div>
      </div>

      <h2 id="median-math">Worked Illustrative Math: Highest vs. Average vs. Median Salary</h2>
      <p>Suppose 10 students graduate from a batch (illustrative example): one student secures an exceptional ₹45 LPA offer while nine receive ₹5 LPA offers. An advertisement highlighting <em>"Highest Package: ₹45 LPA | Average: ₹9.0 LPA"</em> sounds glamorous — yet the <strong>true Median Salary is ₹5.0 LPA</strong> (half the cohort earned ₹5 LPA or less). Always ask for <strong>batch size, eligible students vs. placed students, and median CTC</strong>.</p>

      <h2 id="nirf-pdf">How to Verify Real Numbers Using Official NIRF PDFs</h2>
      <ol>
        <li>Visit <a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer">nirfindia.org</a> and open the latest India Rankings category (Engineering, Management, Overall, etc.).</li>
        <li>Look for the PDF / Data icon beside your target university’s name (many ranked/participating private universities publish submitted NIRF institutional data sheets on both NIRF and their own websites).</li>
        <li>Inspect <strong>UG [4-Year Program] Placement &amp; Higher Studies</strong>: compare total intake admitted vs. graduated in minimum time vs. placed vs. Median Salary of placed graduates over the last 3 academic years.</li>
      </ol>

      <h2 id="checklist-table">5-Factor Family Evaluation Matrix</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Criterion</th><th>Reliable Verification Source</th><th>Red Flag to Question</th></tr></thead><tbody>
        <tr><td>Degree Validity</td><td><a href="https://www.ugc.gov.in/" target="_blank" rel="noopener noreferrer">ugc.gov.in</a> / <a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">aicte-india.org</a></td><td>Unrecognized diploma framed as "Autonomous MBA/Degree equivalent"</td></tr>
        <tr><td>Total Outlay</td><td>University fee circular + <a href="../../compare-colleges/#cost-calculator">Cost Calculator</a></td><td>Brochure omits compulsory hostel/mess/exam fees or annual escalation</td></tr>
        <tr><td>Outcomes</td><td>NIRF Institutional Data PDF + Alumni LinkedIn check</td><td>"100% placement" claim without denominator (total batch strength)</td></tr>
        <tr><td>Campus Size vs Batch</td><td>Compare CSE batch intake against faculty PhDs</td><td>Overcrowded 3,000+ first-year intake competing for the same recruiters</td></tr>
      </tbody></table></div>`
  },
  {
    slug: 'neet-ug-counselling-round-strategy-mcc-state',
    title: 'NEET UG Counselling: MCC 15% AIQ vs 85% State Rules | Admission-360',
    description: 'Understand MCC 15% AIQ, Deemed universities, 85% State Quota MBBS counselling, Round 1 free exit vs Round 2/3 forfeiture rules.',
    h1: 'NEET UG Counselling Process: MCC 15% AIQ vs 85% State Quota & Security Deposit Rules',
    heroLead: 'Clear guidance for medical aspirants and parents on MCC vs State portals and avoiding costly security-deposit forfeiture.',
    cat: 'Round Strategy',
    date: '2026-02-15',
    updated: '2026-12-04',
    read: '8 min read',
    toc: [
      ['#direct-answer', 'Direct Summary'],
      ['#aiq-vs-state', 'MCC 15% AIQ & Deemed vs 85% State Quota'],
      ['#round-matrix', 'Round 1, 2, 3 & Stray Vacancy Rule Matrix'],
      ['#budget-link', 'Verify Private/Deemed Budgets Early'],
      ['#faqs', 'MCC & State Counselling FAQs']
    ],
    sources: [
      { label: 'Medical Counselling Committee (mcc.nic.in)', url: 'https://mcc.nic.in/' },
      { label: 'National Medical Commission (nmc.org.in)', url: 'https://www.nmc.org.in/' },
      { label: 'NTA NEET Portal', url: 'https://neet.nta.nic.in/' }
    ],
    faqs: [
      { q: 'Who conducts Deemed University MBBS counselling across India?', a: 'MCC (mcc.nic.in) conducts centralized online counselling for 100% seats in Deemed Medical Universities nationwide, typically without state domicile restrictions.' },
      { q: 'When does security deposit forfeiture usually occur in MCC counselling?', a: 'Verify each year’s official MCC Information Bulletin — traditionally Round 1 permits Free Exit without losing deposit, whereas failing to join an allotted Round 2/Round 3 seat or resigning outside permitted windows triggers security-deposit forfeiture (up to ₹2,00,000 for Deemed quotas!).' },
      { q: 'Can I participate in both MCC 15% AIQ and my home State 85% counselling?', a: 'Yes — students routinely register on both MCC and State DME portals simultaneously, but must carefully track document submission and seat-resignation cutoffs if allotted on both portals.' },
      { q: 'Are private medical colleges in states like UP, Karnataka, or Haryana open to outside-state students?', a: 'Several "Open States" allow outside-domicile NEET qualifiers to compete for Private Medical College seats via the respective State DME counselling portal — check current state prospectus rules before applying.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: How Do MCC and State NEET Counselling Portals Work Together?</h2>
        <p><strong>MCC (<a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a>)</strong> allocates <strong>15% All India Quota (AIQ)</strong> government MBBS seats plus <strong>100% seats in AIIMS, JIPMER, Central Universities, ESIC, and Deemed Universities</strong>. Individual <strong>State DME portals</strong> allocate the remaining <strong>85% State Government seats</strong> and State Private Medical Colleges.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../neet-guidance.html">Open NEET Cutoff Explorer →</a></div>
      </div>

      <h2 id="aiq-vs-state">MCC 15% AIQ / Deemed vs. 85% State Quota</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Portal / Quota</th><th>Who Can Apply</th><th>Seats Covered</th><th>Key Deposit &amp; Verification Note</th></tr></thead><tbody>
        <tr><td><strong>MCC 15% AIQ + AIIMS/JIPMER</strong></td><td>All NEET-qualified Indian candidates</td><td>AIIMS, JIPMER, 15% Govt MBBS, BHU, AMU, DU</td><td>Check exact refundable registration &amp; security deposit on mcc.nic.in</td></tr>
        <tr><td><strong>MCC Deemed Quota</strong></td><td>All India (open across states)</td><td>100% Management &amp; NRI seats in Deemed Med Colleges</td><td>Substantially higher refundable security deposit — lock ONLY affordable colleges</td></tr>
        <tr><td><strong>State 85% DME Counselling</strong></td><td>State domicile (Govt) + Open State (varies for Pvt)</td><td>85% Govt seats &amp; State Private Medical Colleges</td><td>Track UPDGME (UP), KEA (Karnataka), FRA/CET (MH), RUHS (RJ) notices separately</td></tr>
      </tbody></table></div>

      <h2 id="round-matrix">Illustrative MCC Round Progression Rules (Always Verify Current Bulletin)</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>MCC Round</th><th>Typical Exit / Upgrade Behaviour</th><th>Major Parent Pitfall</th></tr></thead><tbody>
        <tr><td><strong>Round 1</strong></td><td>Traditionally Free Exit (if allotted seat not joined, security deposit stays intact; verify annual rule)</td><td>Missing State Round 1 while waiting passively</td></tr>
        <tr><td><strong>Round 2</strong></td><td>Strict reporting &amp; upgrade rules; non-joining / late resignation often triggers security deposit forfeiture</td><td>Adding ₹20L–₹25L/yr Deemed options "just to see" and losing up to ₹2L deposit</td></tr>
        <tr><td><strong>Round 3 / Stray Vacancy</strong></td><td>Strict debarment/forfeiture rules apply if an allotted seat is abandoned — verify exact current mcc.nic.in PDF</td><td>Keeping choices above real budget limit</td></tr>
      </tbody></table></div>

      <h2 id="budget-link">Finalise Your Private &amp; Deemed Budget First</h2>
      <p>Before locking choices on MCC or state portals, inspect true 5.5-year total costs in our <a href="../../private-medical-college-fees/">Private Medical College Fees Guide</a>, compare <a href="../../mbbs-abroad-vs-private-india/">MBBS Abroad NMC FMGL Rules</a>, and explore historical reference rows on our <a href="../../neet-guidance.html">NEET UG Counselling page</a>.</p>`
  },
  {
    slug: 'avoid-admission-counselling-scams-india',
    title: 'How to Spot Fake Admission Agents & Seat Scams | Admission-360',
    description: 'Protect students and parents from fake management-quota guarantees, lookalike counselling domains & illegal cash demands with 8 safety checks.',
    h1: 'How to Spot Fake Admission Agents & Protect Yourself From Seat-Guarantee Scams',
    heroLead: 'Every admission season, families lose lakhs to "guaranteed Govt/Private MBBS/NIT seat" middlemen — verify these 8 red flags first.',
    cat: 'Fraud Prevention',
    date: '2026-12-04',
    updated: '2026-12-04',
    read: '6 min read',
    toc: [
      ['#direct-answer', 'Core Golden Rule'],
      ['#red-flags', '8 Red Flags of Fraudulent Admission Agents'],
      ['#payment-safety', 'Official Payment & Domain Safety Checklist'],
      ['#faqs', 'Consumer Protection FAQs']
    ],
    sources: [
      { label: 'Medical Counselling Committee (mcc.nic.in)', url: 'https://mcc.nic.in/' },
      { label: 'JoSAA Official Portal (josaa.nic.in)', url: 'https://josaa.nic.in/' },
      { label: 'UGC Public Notices & Advisories', url: 'https://www.ugc.gov.in/' },
      { label: 'AICTE Official Portal', url: 'https://www.aicte-india.org/' }
    ],
    faqs: [
      { q: 'Can any agency legally guarantee an MBBS or NIT/IIT seat without merit or central portal allotment?', a: 'No. Every MBBS seat (including Management & NRI quotas) is allotted solely via official MCC (mcc.nic.in) or State DME portals, and NIT/IIT seats solely via JoSAA/CSAB (josaa.nic.in). Anyone promising "backdoor seat guarantees" is misleading you.' },
      { q: 'Should parents ever transfer college tuition or seat-blocking fees to a consultant’s personal account?', a: 'No. Tuition, security deposits, and university registration charges must ONLY be transferred via official university websites or verified State/Central counselling portal gateways (nic.in / university domain) in the university’s official institutional name.' },
      { q: 'How can families spot fake lookalike counselling websites?', a: 'Check the exact domain suffix: genuine Indian Central/State exam and counselling bodies end in .gov.in or .nic.in (e.g., nta.ac.in, mcc.nic.in, josaa.nic.in, uptac.admissions.nic.in). Avoid .com/.in lookalike clones collecting fees.' },
      { q: 'What is ethical admission counselling if seats are not guaranteed?', a: 'Ethical counselling saves students from costly portal mistakes: building rank-realistic preference orders, checking multi-year budgets, verifying UGC/AICTE/NMC approvals, tracking deadlines, and preparing complete documentation.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: The Golden Rule Against Admission Fraud</h2>
        <p><strong>No private consultancy can override NTA exam merit, NMC NEET rules, or JoSAA/MCC central algorithms.</strong> Never pay "capitation/donation", cash, or college tuition to an individual or third-party bank account for a "guaranteed seat" — pay institutional tuition ONLY through official university or <code>.nic.in</code> counselling portals.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../admissions.html">See Our Transparent Scope &amp; Ethics →</a></div>
      </div>

      <h2 id="red-flags">8 Red Flags of Fraudulent Admission Agents</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Red Flag Behaviour</th><th>Real Regulatory Reality</th></tr></thead><tbody>
        <tr><td>1. "100% Guaranteed MBBS / NIT / Govt Seat even with low score"</td><td>Illegal &amp; impossible — MCC/JoSAA/State DME seats are computer-allotted strictly by rank and rules.</td></tr>
        <tr><td>2. Asking you to pay college fees into a personal UPI/savings account</td><td>Universities accept tuition ONLY into institutional accounts via official portal receipts.</td></tr>
        <tr><td>3. Offering "Direct Private MBBS without NEET qualification"</td><td>NMC prohibits un-qualified MBBS admission anywhere in India or abroad (for Indian practice).</td></tr>
        <tr><td>4. Fake lookalike domain (e.g. <code>mcc-india-counselling.org</code>)</td><td>Real central portals use .nic.in / .gov.in / .ac.in — check our <a href="../../resources.html">Official Portals Directory</a>.</td></tr>
        <tr><td>5. Withholding your original Class 10/12 certificates as "collateral"</td><td>Only hand original documents to the allotted college during official physical reporting against a stamped receipt.</td></tr>
        <tr><td>6. Zero written invoice or vague "100% refundable if no seat" verbal promises</td><td>Require a clear written invoice detailing counselling deliverables and <a href="../../legal.html#refund">refund terms</a> before paying advisory fees.</td></tr>
      </tbody></table></div>

      <h2 id="payment-safety">Official Domain &amp; Approval Checklist Before Any Payment</h2>
      <ul>
        <li>Cross-verify the portal URL against our <a href="../../resources.html">Official Government &amp; Statutory Portals</a> list.</li>
        <li>Cross-check online degrees specifically on <a href="https://deb.ugc.ac.in/" target="_blank" rel="noopener noreferrer">deb.ugc.ac.in</a> before trusting "UGC approved" badges.</li>
        <li>Inspect our <a href="../../admissions.html">Admissions &amp; Counselling Ethics</a> and <a href="../../legal.html#disclaimer">Guidance Disclaimer</a> to see what ethical advisory includes.</li>
      </ul>`
  },
  {
    slug: 'government-vs-private-college-total-cost-india',
    cat: 'Cost & Comparison',
    title: 'Govt vs Private College: Total 4-Yr Cost & Fees | Admission-360',
    description: 'Compare 4-year B.Tech and 5.5-year MBBS costs between government INIs, state colleges & private universities — hidden fees, hostels & loans.',
    h1: 'Government vs. Private Engineering & Medical Colleges: Real Multi-Year Cost Comparison',
    heroLead: 'How Indian families should compare total degree outlay across IITs/NITs, State Govt universities, and private/deemed campuses beyond Year-1 tuition.',
    date: 'December 5, 2026',
    updated: 'December 2026',
    read: '6 min read',
    toc: [
      ['#direct-answer', 'Direct Total-Cost Comparison'],
      ['#engineering-split', '4-Year B.Tech Comparison'],
      ['#medical-split', '5.5-Year MBBS Comparison'],
      ['#faqs', 'Cost & Loan FAQs']
    ],
    sources: [
      { label: 'IIT Madras Official Fee Portal', url: 'https://fees.iitm.ac.in/' },
      { label: 'AIIMS New Delhi Official Website', url: 'https://www.aiims.edu/' },
      { label: 'Vidya Lakshmi Education Loan Portal', url: 'https://www.vidyalakshmi.co.in/' }
    ],
    faqs: [
      { q: 'Are NIT and IIT fees completely free for General-category students?', a: 'No — General/OBC B.Tech fees typically sit around ₹1.3L–₹2.5L/year depending on IIT vs NIT plus hostel/mess, though Central Govt income waivers waive 100% tuition below ₹1L family income and two-thirds between ₹1L–₹5L (check JoSAA institute portals).' },
      { q: 'Which state engineering universities offer nominal tuition?', a: 'Public institutions such as Jadavpur University (~₹2.4k–₹10k/yr regular B.E.), Anna University CEG regular seats, and state government medical colleges (AIIMS New Delhi ~₹5,856; JIPMER ~₹6,770 Yr-1) keep tuition dramatically below private fees.' },
      { q: 'What expenses do private university brochures frequently exclude from "Annual Tuition"?', a: 'Hostel + mess fees (₹1.0L–₹2.2L/yr), annual 5%–10% tuition escalation clauses, examination fees, one-time admission/caution deposits, and CGPA cutoffs required to keep Year-1 merit scholarships.' },
      { q: 'Where can families calculate a realistic 4-year or 5.5-year total budget?', a: 'Use our standalone Total Cost Calculator inside Compare Colleges for Engineering or Private Medical College Fees for MBBS.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: Compare Multi-Year Total Outlay, Not Year-1 Tuition Alone</h2>
        <p><strong>A realistic college comparison adds (Tuition × Years) + Hostel &amp; Mess + Exam/Caution Fees + Annual Escalation.</strong> Subsidized central/state universities (e.g., <a href="../../colleges/aiims-new-delhi/">AIIMS New Delhi</a>, <a href="../../colleges/iit-madras/">IIT Madras</a>, Jadavpur University) dramatically lower loan stress compared with private campuses — even when both show good placements.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../compare-colleges/#cost-calculator">Open 4-Yr Total Cost Calculator →</a></div>
      </div>

      <h2 id="engineering-split">4-Year B.Tech Cost Spectrum (Public vs. Private Indicative)</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Institution Category</th><th>Typical Annual Tuition</th><th>Hostel + Mess / Yr</th><th>Key Financial Factor</th></tr></thead><tbody>
        <tr><td>State Public Hubs (e.g., Jadavpur Univ / State Govt)</td><td>₹2,400–₹1,20,000</td><td>₹45,000–₹90,000</td><td>State domicile / CET rank; minimal debt</td></tr>
        <tr><td>IITs / NITs (<a href="../../colleges/iit-delhi/">IIT Delhi</a>, NIT Trichy)</td><td>₹1.35L–₹2.50L (excl. income/SC-ST waivers)</td><td>₹70,000–₹1,10,000</td><td>Family income &lt; ₹1L–₹5L fee remission rules</td></tr>
        <tr><td>AKTU / State Pvt (e.g., <a href="../../colleges/abes-engineering-college/">ABES Ghaziabad</a>)</td><td>₹1.10L–₹1.60L</td><td>₹1.00L–₹1.40L</td><td>UPTAC TFWS seats &amp; UP Post-Matric scholarships</td></tr>
        <tr><td>Deemed / Tier-1 Pvt (<a href="../../colleges/bennett-university/">Bennett</a>, <a href="../../colleges/srm-ist-chennai/">SRM IST</a>, IIIT-H)</td><td>₹2.75L–₹5.00L</td><td>₹1.40L–₹2.20L</td><td>Check scholarship CGPA renewal clause carefully</td></tr>
      </tbody></table></div>

      <h2 id="medical-split">5.5-Year MBBS: Govt vs. Private Reality</h2>
      <p>Central medical institutes (<a href="../../colleges/aiims-new-delhi/">AIIMS New Delhi</a> ~₹5,856 total initial dues; JIPMER ~₹6,770 Year-1) and State Govt colleges keep 5.5-year education nearly debt-free, whereas Indian Deemed/Private medical seats commonly total ₹45L–₹1.25 Cr+. Compare exact multi-year outlays on our <a href="../../private-medical-college-fees/">Private MBBS Cost Calculator</a> and <a href="../../scholarships-education-loans/">Education Loans Guide</a>.</p>`
  },
  {
    slug: 'after-10th-stream-selection-polytechnic-guide',
    cat: 'After 10th Guide',
    title: 'After Class 10 in India: Stream Selection & Polytechnic | Admission-360',
    description: 'Decide after Class 10 board results — Class 11–12 Science (PCM/PCB), Commerce, Humanities or 3-year Polytechnic Diploma & Lateral B.Tech.',
    h1: 'After Class 10 in India: Science, Commerce, Arts or Polytechnic Diploma?',
    heroLead: 'A calm, pressure-free guide for Class 10 students and parents weighing 10+2 stream rules against 3-year AICTE Polytechnic tracks.',
    date: 'December 5, 2026',
    updated: 'December 2026',
    read: '6 min read',
    toc: [
      ['#direct-answer', 'Direct Comparison After 10th'],
      ['#streams-table', 'What Each 10+2 Stream Keeps Open'],
      ['#polytechnic-note', 'When Polytechnic Makes Sense'],
      ['#faqs', 'Class 10 Decision FAQs']
    ],
    sources: [
      { label: 'AICTE Official Diploma Approvals', url: 'https://www.aicte-india.org/' },
      { label: 'JEECUP Polytechnic Portal', url: 'https://jeecup.admissions.nic.in/' },
      { label: 'NTA Official Portals', url: 'https://www.nta.ac.in/' }
    ],
    faqs: [
      { q: 'Should I take PCM if I dislike Physics and Maths just for career safety?', a: 'Never pick PCM purely from peer or family pressure if core Math/Physics causes burnout — Commerce with Applied Maths or Humanities with Economics/Law/Design still opens high-growth careers (IIM IPM, CLAT Law, CA/CFA, NID/NIFT Design, DU CUET).' },
      { q: 'What does dropping Mathematics after Class 10 actually close?', a: 'Dropping Class 11–12 Mathematics closes B.Tech/B.E., B.Arch (NATA/JEE P2), commercial aviation, DU B.A. (Hons) Economics, and DU BMS — whereas BBA, BA LLB (CLAT), B.Des, B.Com Hons (Accountancy option at DU), and MBBS (if PCB) remain open.' },
      { q: 'Can Polytechnic students join IITs or NITs through Lateral Entry?', a: 'No — 3-year Polytechnic graduates can enter 2nd-year B.Tech via Lateral Entry at State & Private technical universities (e.g., AKTU UPTAC, State CETs), while IITs/NITs via JoSAA require Class 12 PCM into Year 1.' },
      { q: 'How can I explore courses matching my interest right now?', a: 'Use our Stream-to-Exam Eligibility Matcher on the Courses page (supporting both Class 10 and Class 12 decisions) or chat calmly with our Student Companion.' }
    ],
    body: `
      <div class="aeo-box" id="direct-answer">
        <h2>Direct Answer: Pick Class 11–12 Subjects by What Keeps Your Real Strengths Open</h2>
        <p><strong>Class 10 marks do not lock your entire career — subject choices do.</strong> Before selecting Science (PCM/PCB/PCMB), Commerce, Humanities/Arts, or a <a href="../../courses/polytechnic-after-10th/">3-Year Polytechnic Diploma</a>, check which degrees mandate Class 12 Mathematics or Biology so neither interest nor eligibility gets blocked accidentally.</p>
        <div class="aeo-meta"><span>Last updated: December 2026</span><span>Author: Dev Chitransh</span><a href="../../courses.html#streamMatcherForm">Try Class 10 / 12 Stream Matcher →</a></div>
      </div>

      <h2 id="streams-table">What Each Class 10 Choice Unlocks at Graduation</h2>
      <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Pathway After Class 10</th><th>Core Subjects</th><th>Major Degrees &amp; Careers Unlocked</th></tr></thead><tbody>
        <tr><td><strong>Science (PCM / PCMB)</strong></td><td>Physics, Chem, Maths (+ Bio if PCMB)</td><td>B.Tech/B.E. (JEE), B.Arch (NATA), NDA, Aviation, B.Des/B.Com/BA LLB (+ MBBS if PCMB)</td></tr>
        <tr><td><strong>Science (PCB)</strong></td><td>Physics, Chem, Biology</td><td>MBBS, BDS, BAMS/BHMS (NEET UG), Nursing, Pharmacy, Allied Health, Biotech, Law, BBA/Design</td></tr>
        <tr><td><strong>Commerce (+ / − Maths)</strong></td><td>Accounts, BST, Eco (+ Maths ideal)</td><td>B.Com Hons (DU CUET), CA/CS/CMA, Finance, IPMAT/BBA, CLAT Law; Maths unlocks BMS &amp; Eco Hons</td></tr>
        <tr><td><strong>Humanities / Arts</strong></td><td>History, Pol Sci, Psych, Eco, Soc</td><td>BA Hons (DU/JNU/CUET), <a href="../../courses/law-clat/">CLAT 5-Yr Law</a>, Journalism, Civil Services, UI/UX &amp; NIFT/NID Design</td></tr>
        <tr><td><strong>3-Yr Polytechnic Diploma</strong></td><td>Applied Trade Engg (Govt/Pvt)</td><td>SSC JE / RRB JE Tech roles after 3 yrs OR direct Year-2 B.Tech Lateral Entry (State/Pvt)</td></tr>
      </tbody></table></div>

      <h2 id="polytechnic-note">When Polytechnic Makes Practical Sense</h2>
      <p>Choose an AICTE-approved <a href="../../courses/polytechnic-after-10th/">Polytechnic Diploma</a> only if you enjoy hands-on mechanical, electrical, civil, or computer shop work and prefer low govt tuition (₹10k–₹35k/yr) leading to early technician/JE jobs — remember IITs/NITs do not offer 2nd-year Lateral Entry.</p>`
  }
];

export const VERTICAL_HUBS = [
  {
    dir: 'engineering-counselling',
    pageKey: 'engineering-counselling',
    title: 'Engineering Counselling: JoSAA, CSAB & UPTAC | Admission-360',
    description: 'Guided B.Tech counselling support for JoSAA, CSAB special rounds & UPTAC (AKTU) — choice-filling matrix, Freeze/Float/Slide & withdrawal rules.',
    h1: 'B.Tech Engineering Counselling: JoSAA, CSAB & UPTAC Strategy',
    heroLead: 'Navigate central NIT/IIIT seat allocation and state engineering rounds with transparent preference ordering and verified official links.',
    pills: `<a href="#comparison" class="ph-pill">JoSAA vs CSAB vs UPTAC ↓</a><a href="#packages" class="ph-pill">Counselling Scope</a><a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official JoSAA Portal ↗</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Admissions', href: '../admissions.html', url: '/admissions.html' },
      { name: 'Engineering Counselling', href: './', url: '/engineering-counselling/' }
    ],
    faqs: [
      { q: 'Does engineering counselling support guarantee an NIT or specific branch seat?', a: 'No. Seat allotment is decided strictly by official JEE Main / CET rank, category rules, and seat availability on JoSAA, CSAB, or state portals. Admission-360 provides structured choice-order optimization and documentation tracking.' },
      { q: 'What is the difference between JoSAA and CSAB Special Rounds?', a: 'JoSAA runs Rounds 1–5 for IITs, NITs, IIITs & GFTIs using CRL/category ranks. CSAB conducts 2 special rounds afterward ONLY for vacant NIT, IIIT & GFTI seats (non-IITs) using CRL ranks.' },
      { q: 'Can non-UP students participate in UPTAC (AKTU) B.Tech counselling?', a: 'Verify the current UPTAC Information Brochure on uptac.admissions.nic.in — UP Govt colleges reserve major Home-State seats for UP domicile candidates, while Other-State JEE Main qualifiers remain eligible for specified seats and UP private AKTU institutes.' },
      { q: 'When is Seat Acceptance Fee / Partial Admission Fee forfeited?', a: 'Read each year’s official JoSAA/UPTAC withdrawal deadline carefully — withdrawing before the last withdrawal round refunds deposits after processing deduction, whereas abandoning after final freeze deadlines forfeits the fee.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: How Does Engineering Counselling Work in India?</h2>
        <p>Most B.Tech admissions run across parallel portals: <strong>Central Counselling</strong> (<a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">JoSAA</a> &amp; <a href="https://csab.nic.in/" target="_blank" rel="noopener noreferrer">CSAB</a> for IITs, NITs, IIITs, GFTIs) and <strong>State Portals</strong> (<a href="https://uptac.admissions.nic.in/" target="_blank" rel="noopener noreferrer">UPTAC AKTU</a>, plus <a href="../state-engineering-counselling/">MHT-CET, KCET, WBJEE &amp; HSTES</a>). Ordered choice filling ensures better branches above do not get blocked by premature safe selections.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../blog/engineering-cutoff-analysis-josaa-uptac/">Read Cutoff &amp; Choice-Filling Deep Dive →</a></div>
      </div>

      <h2 id="comparison" style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">JoSAA vs. CSAB Special Rounds vs. UPTAC (AKTU) Compared</h2>
      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>Portal</th><th>Institutes Covered</th><th>Exam Used</th><th>Home State vs All-India Rule</th><th>Key Deposit Rule (Verify Bulletin)</th></tr></thead><tbody>
        <tr><td><strong>JoSAA</strong> (<a href="https://josaa.nic.in/" target="_blank" rel="noopener noreferrer">josaa.nic.in</a>)</td><td>IITs, NITs, IIITs, GFTIs</td><td>JEE Main + JEE Adv (IITs)</td><td>NITs split 50% Home State / 50% Other State; IIITs/IITs 100% All India</td><td>SAF + PAF within round window; check withdrawal cutoff before final round</td></tr>
        <tr><td><strong>CSAB Special</strong> (<a href="https://csab.nic.in/" target="_blank" rel="noopener noreferrer">csab.nic.in</a>)</td><td>Vacant NIT+, IIIT, GFTI seats</td><td>JEE Main (CRL Rank)</td><td>Separate Special Round registration &amp; fresh choice filling</td><td>Confirm forfeiture consequences on previously held JoSAA seat</td></tr>
        <tr><td><strong>UPTAC</strong> (<a href="https://uptac.admissions.nic.in/" target="_blank" rel="noopener noreferrer">uptac.admissions.nic.in</a>)</td><td>UP Govt Engineering &amp; AKTU Pvt Colleges</td><td>JEE Main (B.Tech) / CUET UG</td><td>UP domicile preference in Govt; Open eligibility in AKTU Private (<a href="../colleges/abes-engineering-college/">ABES</a> etc.)</td><td>Online verification + seat confirmation + Freeze/Float window</td></tr>
      </tbody></table></div>

      <div class="section-header" id="packages"><div><p class="section-eyebrow">Counselling Scope</p><h2 class="section-title">Engineering Counselling Support Options</h2><p class="section-sub">Clear, upfront packages with zero hidden capitation or fake seat guarantees.</p></div></div>
      <div class="pricing-grid" style="margin-bottom:44px">
        ${DATA.services.govPricing.filter(g => g.group === 'Engineering').map(g => `
          <article class="pricing-card">
            <div style="display:flex;justify-content:space-between;align-items:center"><span class="badge badge-sage">${g.group}</span><span class="pricing-price">${g.price}</span></div>
            <h3>${g.title}</h3>
            <p>${g.desc}</p>
            <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Engineering" data-consult-note="${g.title}">Enquire About ${g.title}</button>
          </article>`).join('')}
      </div>

      <div class="section-header"><div><p class="section-eyebrow">Cluster Connections</p><h2 class="section-title">Explore Profiles, State CETs &amp; Tools</h2></div></div>
      <div class="portal-grid" style="margin-bottom:40px">
        <div class="portal-card"><strong>State Engineering Counselling</strong><span>MHT-CET, KCET, WBJEE &amp; HSTES outside-state rules</span><a href="../state-engineering-counselling/">Open State CET Guide →</a></div>
        <div class="portal-card"><strong>B.Tech Complete Course Guide</strong><span>B.Tech vs B.E. vs BCA &amp; 4-yr career outcomes</span><a href="../courses/btech/">Read B.Tech Guide →</a></div>
        <div class="portal-card"><strong>Compare Engineering Colleges</strong><span>Compare ABES, Bennett, SRM &amp; cost calculator</span><a href="../compare-colleges/?ids=abes,bennett,srm">Open Compare Tool →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Engineering Counselling FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Does engineering counselling support guarantee an NIT or specific branch seat?', a: 'No. Seat allotment is decided strictly by official JEE Main / CET rank, category rules, and seat availability on JoSAA, CSAB, or state portals. Admission-360 provides structured choice-order optimization and documentation tracking.' },
        { q: 'What is the difference between JoSAA and CSAB Special Rounds?', a: 'JoSAA runs Rounds 1–5 for IITs, NITs, IIITs & GFTIs using CRL/category ranks. CSAB conducts 2 special rounds afterward ONLY for vacant NIT, IIIT & GFTI seats (non-IITs) using CRL ranks.' },
        { q: 'Can non-UP students participate in UPTAC (AKTU) B.Tech counselling?', a: 'Verify the current UPTAC Information Brochure on uptac.admissions.nic.in — UP Govt colleges reserve major Home-State seats for UP domicile candidates, while Other-State JEE Main qualifiers remain eligible for specified seats and UP private AKTU institutes.' },
        { q: 'When is Seat Acceptance Fee / Partial Admission Fee forfeited?', a: 'Read each year’s official JoSAA/UPTAC withdrawal deadline carefully — withdrawing before the last withdrawal round refunds deposits after processing deduction, whereas abandoning after final freeze deadlines forfeits the fee.' }
      ])}
    </div></section>`
  },
  {
    dir: 'mba-admission-guidance',
    pageKey: 'mba-admission-guidance',
    title: 'MBA & PGDM Admission Guidance (CAT, XAT, CMAT) | Admission-360',
    description: 'Plan MBA & PGDM admissions via CAT, XAT, CMAT (Feb 7, 2027), NMAT & SNAP — understand MBA vs PGDM, fee vs ROI, GD-PI & Online MBA options.',
    h1: 'MBA & PGDM Admission Guidance: Exam Routes, Fees & GD-PI Prep',
    heroLead: 'Structured guidance across national B-school exams, AICTE-approved PGDM ROI comparison, and WAT-GD-PI preparation.',
    pills: `<a href="#mba-exams" class="ph-pill">6 MBA Exams Compared ↓</a><a href="../courses/mba/" class="ph-pill">MBA vs PGDM Guide →</a><a href="../online-degrees.html" class="ph-pill">Online MBA Hub →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Admissions', href: '../admissions.html', url: '/admissions.html' },
      { name: 'MBA Admission Guidance', href: './', url: '/mba-admission-guidance/' }
    ],
    faqs: [
      { q: 'Is CAT mandatory for MBA admission in India?', a: 'No. While IIMs and top MBA schools require CAT, over 250+ leading management institutes accept XAT, NMAT, SNAP, CMAT (scheduled Feb 7, 2027 on NTA calendar), MAH-MBA-CET, or CUET PG.' },
      { q: 'What matters after scoring a good MBA entrance percentile?', a: 'Top B-schools assign 30%–50% selection weight to Written Ability Test (WAT), Group Discussion (GD), Personal Interview (PI), Class 10/12/Grad academic consistency, and work experience.' },
      { q: 'Should working professionals choose Full-Time MBA or UGC-DEB Online MBA?', a: 'Choose a Full-Time MBA/PGDM when seeking structured campus placement and career pivot; choose a UGC-DEB Online MBA (deb.ugc.ac.in) when upgrading credentials without leaving an existing job.' },
      { q: 'How do I judge whether a ₹12–20L PGDM fee delivers reasonable ROI?', a: 'Inspect audited NIRF median package figures (nirfindia.org) and compare 2-year total cost + hostel + loan interest against conservative realistic post-MBA take-home pay.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: How Do MBA &amp; PGDM Admissions Work in India?</h2>
        <p>Indian management admissions evaluate two stages: <strong>(1) National/State Entrance Score</strong> (<a href="https://iimcat.ac.in/" target="_blank" rel="noopener noreferrer">CAT</a>, <a href="https://xatonline.in/" target="_blank" rel="noopener noreferrer">XAT</a>, NTA CMAT, NMAT, SNAP, MAH-MBA-CET, CUET PG) and <strong>(2) Profile + GD-PI / WAT Round</strong>. Always verify UGC degree or AICTE PGDM status (<a href="https://www.aicte-india.org/" target="_blank" rel="noopener noreferrer">aicte-india.org</a>) before paying application or seat fees.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../courses/mba/">Read Full MBA vs PGDM Guide →</a></div>
      </div>

      <h2 id="mba-exams" style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Major MBA Entrance Exams Compared (2026–27 / 2027–28 Cycle)</h2>
      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>Exam</th><th>Conducting Body</th><th>Cycle Window</th><th>Primary B-Schools Accepted</th></tr></thead><tbody>
        <tr><td><strong>CAT</strong></td><td>IIMs (Rotational)</td><td>Late November annually (<a href="https://iimcat.ac.in/" target="_blank" rel="noopener noreferrer">iimcat.ac.in</a>)</td><td>All 21 IIMs, FMS, MDI, SPJIMR, IIT DoMS, IMT</td></tr>
        <tr><td><strong>XAT</strong></td><td>XLRI Jamshedpur</td><td>Early January annually (<a href="https://xatonline.in/" target="_blank" rel="noopener noreferrer">xatonline.in</a>)</td><td>XLRI, XIMB, IMT, GIM, TAPMI, Woxsen</td></tr>
        <tr><td><strong>CMAT 2027</strong></td><td>NTA</td><td><strong>Feb 7, 2027</strong> (NTA official calendar)</td><td>JBIMS (All-India), SIMSREE, Welingkar, KJ Somaiya, Tier-2 AICTE PGDMs</td></tr>
        <tr><td><strong>NMAT / SNAP</strong></td><td>GMAC / Symbiosis</td><td>Oct–Dec annually</td><td>NMIMS campuses (NMAT); SIBM Pune, SCMHRD (SNAP)</td></tr>
        <tr><td><strong>CUET PG</strong></td><td>NTA</td><td><strong>Mar 1–25, 2027</strong> (buffer Mar 30–31 — NTA calendar)</td><td>TISS, BHU MBA, DU/Central University Management Tracks</td></tr>
      </tbody></table></div>

      <div class="section-header"><div><p class="section-eyebrow">Compare &amp; Explore</p><h2 class="section-title">Featured Management Profiles &amp; Guides</h2></div></div>
      <div class="portal-grid" style="margin-bottom:40px">
        <div class="portal-card"><strong>Woxsen University (Hyderabad)</strong><span>AICTE/UGC Private Univ MBA · CAT / XAT / NMAT / WAT</span><a href="../colleges/woxsen-university/">View Profile →</a></div>
        <div class="portal-card"><strong>Alliance University (Bangalore)</strong><span>Alliance School of Business · MBA via CAT/XAT/CMAT/AMAT</span><a href="../colleges/alliance-university/">View Profile →</a></div>
        <div class="portal-card"><strong>UGC-DEB Online MBA Hub</strong><span>Compare 17 working-professional online MBA providers</span><a href="../online-degrees.html">Explore Online Degrees →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">MBA Admission FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Is CAT mandatory for MBA admission in India?', a: 'No. While IIMs and top MBA schools require CAT, over 250+ leading management institutes accept XAT, NMAT, SNAP, CMAT (scheduled Feb 7, 2027 on NTA calendar), MAH-MBA-CET, or CUET PG.' },
        { q: 'What matters after scoring a good MBA entrance percentile?', a: 'Top B-schools assign 30%–50% selection weight to Written Ability Test (WAT), Group Discussion (GD), Personal Interview (PI), Class 10/12/Grad academic consistency, and work experience.' },
        { q: 'Should working professionals choose Full-Time MBA or UGC-DEB Online MBA?', a: 'Choose a Full-Time MBA/PGDM when seeking structured campus placement and career pivot; choose a UGC-DEB Online MBA (deb.ugc.ac.in) when upgrading credentials without leaving an existing job.' },
        { q: 'How do I judge whether a ₹12–20L PGDM fee delivers reasonable ROI?', a: 'Inspect audited NIRF median package figures (nirfindia.org) and compare 2-year total cost + hostel + loan interest against conservative realistic post-MBA take-home pay.' }
      ])}
    </div></section>`
  },
  {
    dir: 'private-medical-college-fees',
    pageKey: 'private-medical-college-fees',
    title: 'Private Medical College Fees in India | MBBS Guide | Admission-360',
    description: 'Calculate real 5.5-year Private & Deemed MBBS fees in India — 4.5 vs 5 yr tuition billing, annual hostel, bank guarantees, open states & MCC bonds.',
    h1: 'Private MBBS Fees in India: What Parents Should Calculate Before Applying',
    heroLead: 'Go beyond headline Year-1 tuition banners — evaluate 4.5 vs 5-year billing, compulsory hostel, caution deposits, and Open-State rules.',
    pills: `<a href="#cost-calculator" class="ph-pill">Calculate 5-Year Outlay ↓</a><a href="../neet-guidance.html" class="ph-pill">NEET UG Cutoff Explorer →</a><a href="../mbbs-abroad-vs-private-india/" class="ph-pill">MBBS Abroad Rules →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'NEET Guidance', href: '../neet-guidance.html', url: '/neet-guidance.html' },
      { name: 'Private MBBS Fees', href: './', url: '/private-medical-college-fees/' }
    ],
    faqs: [
      { q: 'Why do private medical colleges say 4.5-year tuition while some Deemed universities charge 5 full years?', a: 'Academically MBBS runs 4.5 years (9 semesters) followed by 1 year internship. State fee committees frequently regulate tuition for 4.5 years, whereas many Deemed universities bill 5 annual instalments plus annual 5–10% escalation — confirm written fee schedules before locking.' },
      { q: 'Which states allow outside-domicile NEET qualifiers into Private MBBS colleges?', a: 'Several "Open States" (such as Uttar Pradesh, Karnataka, Rajasthan, Bihar, Haryana — subject to annual state prospectus rules) permit out-of-state students for Private MBBS Management/Open quota seats via their State DME portal.' },
      { q: 'What is a Bank Guarantee in private MBBS counselling?', a: 'Certain Deemed or private colleges require an additional Bank Guarantee covering remaining years of tuition against dropout risk. Confirm whether Bank Guarantee applies before locking that college.' },
      { q: 'Does qualifying NEET UG guarantee a low-fee seat in Karnataka or UP private colleges?', a: 'No — relatively lower-fee state private MBBS seats attract very high NEET competition. Check official State DME & MCC previous-year allotments honestly before budgeting.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: What Is the Real Cost of Private vs. Deemed MBBS in India?</h2>
        <p>Do NOT multiply annual tuition by 4 blindly. Total family outlay over <strong>5.5 years</strong> combines <strong>tuition for 4.5 or 5 billed years + mandatory hostel &amp; mess (₹1.5L–₹3.5L/yr) + refundable caution deposit (₹2L–₹5L) + university exam/clinical charges + annual fee escalation</strong>. Every MBBS seat still requires qualifying NEET UG and applying strictly via <a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a> or State DME portals.</p>
        <div class="aeo-meta"><span>Last verified: December 2026 · Always verify official State FRA orders</span><a href="../blog/neet-ug-counselling-round-strategy-mcc-state/">Read MCC Round Strategy →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Quota &amp; Cost Comparison Matrix for Medical Parents</h2>
      <div class="data-table-wrap" style="margin-bottom:28px"><table class="data-table"><thead><tr><th>Quota Category</th><th>Counselling Authority</th><th>Indicative Annual Tuition Range</th><th>Common Extra Charges &amp; Verification Rule</th></tr></thead><tbody>
        <tr><td><strong>State Private Medical College (Open/State Seat)</strong></td><td>State DME Portal (e.g., UPDGME, KEA)</td><td>₹8,00,000 – ₹18,00,000 / yr (varies by State FRA)</td><td>4.5-yr vs 5-yr billing + mandatory hostel/mess + refundable security; verify Open-State rules</td></tr>
        <tr><td><strong>Deemed University Management Quota</strong></td><td>MCC (<a href="https://mcc.nic.in/" target="_blank" rel="noopener noreferrer">mcc.nic.in</a>)</td><td>₹16,00,000 – ₹28,00,000+ / yr</td><td>Higher MCC Deemed security deposit (up to ₹2L forfeited if allotted in R2/R3 &amp; not joined!)</td></tr>
        <tr><td><strong>NRI Quota (Private / Deemed)</strong></td><td>MCC / State DME</td><td>Usually USD-linked ($35,000–$55,000+ / yr)</td><td>Strict embassy/NRI sponsorship &amp; relationship affidavits verified prior to choice filling</td></tr>
      </tbody></table></div>

      ${COST_CALCULATOR_HTML({ tuition: 1450000, years: 4.5, esc: 0, hostel: 200000, caution: 300000 })}

      <div class="portal-grid" style="margin:32px 0">
        <div class="portal-card"><strong>NEET UG Cutoff Reference</strong><span>Explore 18 historical AIQ, Deemed &amp; State rows</span><a href="../neet-guidance.html">Open Cutoff Table →</a></div>
        <div class="portal-card"><strong>MBBS Abroad vs Private India</strong><span>Compare NMC FMGL 2021 rules before deciding</span><a href="../mbbs-abroad-vs-private-india/">Read MBBS Abroad Guide →</a></div>
        <div class="portal-card"><strong>Fake Agent Fraud Check</strong><span>Never pay cash or third-party seat guarantees</span><a href="../blog/avoid-admission-counselling-scams-india/">Read Safety Rules →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Private MBBS Budgeting FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Why do private medical colleges say 4.5-year tuition while some Deemed universities charge 5 full years?', a: 'Academically MBBS runs 4.5 years (9 semesters) followed by 1 year internship. State fee committees frequently regulate tuition for 4.5 years, whereas many Deemed universities bill 5 annual instalments plus annual 5–10% escalation — confirm written fee schedules before locking.' },
        { q: 'Which states allow outside-domicile NEET qualifiers into Private MBBS colleges?', a: 'Several "Open States" (such as Uttar Pradesh, Karnataka, Rajasthan, Bihar, Haryana — subject to annual state prospectus rules) permit out-of-state students for Private MBBS Management/Open quota seats via their State DME portal.' },
        { q: 'What is a Bank Guarantee in private MBBS counselling?', a: 'Certain Deemed or private colleges require an additional Bank Guarantee covering remaining years of tuition against dropout risk. Confirm whether Bank Guarantee applies before locking that college.' },
        { q: 'Does qualifying NEET UG guarantee a low-fee seat in Karnataka or UP private colleges?', a: 'No — relatively lower-fee state private MBBS seats attract very high NEET competition. Check official State DME & MCC previous-year allotments honestly before budgeting.' }
      ])}
    </div></section>`
  },
  {
    dir: 'compare-colleges',
    pageKey: 'compare',
    title: 'Compare Colleges in India Side by Side | Admission-360',
    description: 'Compare up to 3 Indian colleges side by side on annual tuition, multi-year budget, entrance exams, approvals, and use our 4-year total cost calculator.',
    h1: 'Compare Colleges Side by Side: Tuition, Exams & Recognition',
    heroLead: 'Pick 2 or 3 institutions, load preset peer comparisons, and calculate true 4-year expenditure including hostel and fee escalation.',
    pills: `<a href="#cost-calculator" class="ph-pill">4-Year Cost Calculator ↓</a><a href="../rankings.html" class="ph-pill">NIRF Methodology →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Colleges', href: '../colleges.html', url: '/colleges.html' },
      { name: 'Compare Colleges', href: './', url: '/compare-colleges/' }
    ],
    faqs: [
      { q: 'Why compare annual tuition separately from multi-year total fees?', a: 'Some colleges quote 1-semester or Year-1 tuition excluding exam fees, hostel charges, and annual escalation. Comparing annual base fee alongside total 4-year outlay gives families an honest apples-to-apples budget view.' },
      { q: 'Can I share a pre-filled 3-college comparison with my parents?', a: 'Yes — clicking Compare updates the page URL with ?ids=... so you can bookmark or share your exact shortlist.' },
      { q: 'What official checks should follow a shortlisting comparison?', a: 'After shortlisting 2–3 finalists, confirm active UGC/AICTE recognition and inspect audited 3-year median salary data in official NIRF Institutional PDFs (nirfindia.org).' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>How to Score Two Colleges Objectively (7-Point Parent Rubric)</h2>
        <p>Move beyond campus tour impressions by comparing <strong>(1) statutory UGC/AICTE/BCI approvals</strong>, <strong>(2) total 4-year tuition + hostel cost</strong>, <strong>(3) official NIRF median package vs batch size</strong>, <strong>(4) accepted exam cutoffs</strong>, <strong>(5) city/internship access</strong>, <strong>(6) scholarship CGPA traps</strong>, and <strong>(7) UGC fee refund rules</strong>.</p>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:10px">Interactive 3-College Matrix</h2>
      <div class="preset-row" style="margin-bottom:16px">
        <span style="font-size:.78rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.05em">Quick Presets:</span>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-ids="iitm,iitd,iitb">IITs: Madras vs Delhi vs Bombay</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-ids="aiimsd,jipmer,cmc">Medical: AIIMS vs JIPMER vs CMC</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-ids="nlsiu,alliance,bennett">Law: NLSIU vs Alliance vs Bennett</button>
        <button type="button" class="btn btn-secondary btn-sm" data-preset-ids="abes,bennett,srmchennai">Private B.Tech: ABES vs Bennett vs SRM</button>
      </div>
      <div class="compare-shell">
        <div id="cmpAlertBar" class="cmp-alert" hidden></div>

        <div class="cmp-search-row">
          <div class="form-field" style="margin:0;flex:1;min-width:220px"><label for="cmpSearchFilter">Filter College Dropdowns (${DATA.colleges.length} Verified Institutions)</label><input type="search" id="cmpSearchFilter" placeholder="Type name, city, exam or stream to narrow dropdowns..."></div>
          <div class="cmp-action-btns">
            <button type="button" class="btn btn-secondary btn-sm" id="cmpClearBtn">Clear All</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cmpCopyUrlBtn">Copy Share Link</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cmpSaveBtn">Save Shortlist</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cmpExportBtn">Download Report</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cmpPrintBtn">Print</button>
          </div>
        </div>

        <div id="cmpSavedBar" class="cmp-saved-bar" hidden></div>

        <div class="compare-select-bar">
          <div class="form-field" style="margin:0"><label for="cmp1">College 1</label><select id="cmp1"><option value="">Choose college...</option>${DATA.colleges.map(c => `<option value="${c.id}">${c.name} (${c.city})</option>`).join('')}</select></div>
          <div class="form-field" style="margin:0"><label for="cmp2">College 2</label><select id="cmp2"><option value="">Choose college...</option>${DATA.colleges.map(c => `<option value="${c.id}">${c.name} (${c.city})</option>`).join('')}</select></div>
          <div class="form-field" style="margin:0"><label for="cmp3">College 3 (Optional)</label><select id="cmp3"><option value="">Choose college...</option>${DATA.colleges.map(c => `<option value="${c.id}">${c.name} (${c.city})</option>`).join('')}</select></div>
          <button type="button" class="btn btn-primary" id="cmpRunBtn">Compare Selected</button>
        </div>

        <div id="cmpSlotsCards" class="cmp-slots-cards"></div>

        <div class="cmp-filter-toolbar" id="cmpFactorToolbar">
          <div class="cmp-factor-pills" role="tablist" aria-label="Filter comparison factors">
            <button type="button" class="cmp-pill active" data-cmp-factor="all">All Factors</button>
            <button type="button" class="cmp-pill" data-cmp-factor="basic">Basic Info</button>
            <button type="button" class="cmp-pill" data-cmp-factor="courses">Courses</button>
            <button type="button" class="cmp-pill" data-cmp-factor="fees">Fees</button>
            <button type="button" class="cmp-pill" data-cmp-factor="accreditation">Accreditation &amp; NIRF</button>
            <button type="button" class="cmp-pill" data-cmp-factor="placements">Placements</button>
            <button type="button" class="cmp-pill" data-cmp-factor="infrastructure">Infrastructure</button>
            <button type="button" class="cmp-pill" data-cmp-factor="admissions">Admissions</button>
            <button type="button" class="cmp-pill" data-cmp-factor="location">Location</button>
          </div>
          <label class="cmp-diff-toggle"><input type="checkbox" id="cmpDiffOnlyChk"> Highlight Differences Only</label>
        </div>

        <div class="compare-table-wrap show"><table class="compare-table" id="cmpFullTable"><thead></thead><tbody></tbody></table></div>
        <div id="cmpIntelligencePanel" class="cmp-intel-panel"></div>
        <p id="cmpShareUrl" style="font-size:.78rem;color:var(--muted);margin-top:14px"></p>
      </div>

      ${COST_CALCULATOR_HTML({ tuition: 165000, years: 4, esc: 5, hostel: 115000, caution: 20000 })}

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">College Comparison FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Why compare annual tuition separately from multi-year total fees?', a: 'Some colleges quote 1-semester or Year-1 tuition excluding exam fees, hostel charges, and annual escalation. Comparing annual base fee alongside total 4-year outlay gives families an honest apples-to-apples budget view.' },
        { q: 'Can I share a pre-filled 3-college comparison with my parents?', a: 'Yes — clicking Compare updates the page URL with ?ids=... so you can bookmark or share your exact shortlist.' },
        { q: 'What official checks should follow a shortlisting comparison?', a: 'After shortlisting 2–3 finalists, confirm active UGC/AICTE recognition and inspect audited 3-year median salary data in official NIRF Institutional PDFs (nirfindia.org).' }
      ])}
    </div></section>`
  },
  {
    dir: 'cuet-ug-counselling',
    pageKey: 'cuet-ug-counselling',
    title: 'CUET UG Counselling: DU CSAS, BHU & Subject Mapping | Admission-360',
    description: 'Plan CUET UG admissions cleanly — NTA domain-subject mapping rules, DU CSAS portal rounds, normalization & participating Central Universities.',
    h1: 'CUET UG Counselling Guide: Subject Mapping, DU CSAS & Central Universities',
    heroLead: 'Avoid disqualification from Delhi University, BHU, and Central Universities by aligning Class 12 board subjects with CUET UG test papers.',
    pills: `<a href="https://exams.nta.ac.in/CUET-UG/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official CUET UG Portal ↗</a><a href="../courses/bba-bca/" class="ph-pill">BBA vs BCA Guide →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Exams', href: '../exams.html', url: '/exams.html' },
      { name: 'CUET UG Counselling', href: './', url: '/cuet-ug-counselling/' }
    ],
    faqs: [
      { q: 'Why is CUET UG conducted by NTA while CSAS handles DU admission separately?', a: 'NTA ONLY conducts the CUET UG entrance test and declares normalized scores (exams.nta.ac.in/CUET-UG). Individual participating universities — such as University of Delhi (CSAS), BHU, Allahabad University, and JNU — run separate counselling & seat-allocation portals.' },
      { q: 'What is Delhi University’s biggest subject-mapping disqualification rule?', a: 'Delhi University generally requires candidates to appear in CUET UG ONLY in subjects they actually studied and passed in Class 12. Appearing in an unstudied domain subject can disqualify you from DU CSAS.' },
      { q: 'Do Central Universities still use Class 12 board percentage for admissions?', a: 'CUET UG score forms the primary merit basis across Central Universities, though minimum Class 12 pass/subject requirements still apply and Class 12 marks break tie-breakers.' },
      { q: 'Are CUET UG 2027 dates released yet?', a: 'Verify cuet.nta.nic.in / nta.ac.in — CUET UG 2027 official schedule awaits NTA Information Bulletin release (note CUET PG 2027 is already scheduled Mar 2–31, 2027).' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: How Does CUET UG Admission Actually Work After the Exam?</h2>
        <p>Scoring well in CUET UG is only Step 1. Unlike JoSAA/MCC where one portal handles everything, <strong>CUET UG has no single centralized counselling portal</strong> — you must apply separately on target university portals (such as <strong>DU CSAS</strong> at <code>admission.uod.ac.in</code>, <strong>BHU CAP-UG</strong>, <strong>JNU</strong>, and state universities) using your NTA CUET score and mapped Class 12 subjects.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../courses.html">Open Stream-to-Exam Matcher →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Step-by-Step CUET UG Process &amp; Subject Mapping Check</h2>
      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>Target Degree Stream</th><th>Typical CUET Subject Combination Check</th><th>Common Disqualification Trap</th></tr></thead><tbody>
        <tr><td><strong>BA (Hons) / B.Com (Hons) — DU CSAS</strong></td><td>1 Language (List A) + Maths/Accountancy + Domain Subjects</td><td>Not picking Maths/Applied Maths or Accountancy in CUET for B.Com (Hons) / Eco (Hons)</td></tr>
        <tr><td><strong>B.Sc (Physics/Chem/CS/Bio)</strong></td><td>PCB or PCM domain papers (plus Language passing check per university)</td><td>Taking General Test alone without required Science domain papers</td></tr>
        <tr><td><strong>BBA / BMS (DU / Central Univs)</strong></td><td>1 Language + Mathematics / Applied Maths + General Test</td><td>Missing Mathematics at 10+2 or skipping General Test for BMS/BBA (FIA)</td></tr>
      </tbody></table></div>

      <div class="portal-grid" style="margin-bottom:40px">
        <div class="portal-card"><strong>Official CUET UG Portal</strong><span>Verify latest 2027 Information Bulletin &amp; subject lists</span><a href="https://exams.nta.ac.in/CUET-UG/" target="_blank" rel="noopener noreferrer">Open NTA CUET Portal ↗</a></div>
        <div class="portal-card"><strong>University of Delhi Admissions</strong><span>Official DU CSAS portal &amp; Bulletin of Information</span><a href="https://admission.uod.ac.in/" target="_blank" rel="noopener noreferrer">Open DU Admissions ↗</a></div>
        <div class="portal-card"><strong>Document Readiness Tool</strong><span>Keep Class 12, Central OBC-NCL/EWS &amp; ABC ID ready</span><a href="../resources.html#docChecklistApp">Open Checklist →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">CUET UG Counselling FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Why is CUET UG conducted by NTA while CSAS handles DU admission separately?', a: 'NTA ONLY conducts the CUET UG entrance test and declares normalized scores (exams.nta.ac.in/CUET-UG). Individual participating universities — such as University of Delhi (CSAS), BHU, Allahabad University, and JNU — run separate counselling & seat-allocation portals.' },
        { q: 'What is Delhi University’s biggest subject-mapping disqualification rule?', a: 'Delhi University generally requires candidates to appear in CUET UG ONLY in subjects they actually studied and passed in Class 12. Appearing in an unstudied domain subject can disqualify you from DU CSAS.' },
        { q: 'Do Central Universities still use Class 12 board percentage for admissions?', a: 'CUET UG score forms the primary merit basis across Central Universities, though minimum Class 12 pass/subject requirements still apply and Class 12 marks break tie-breakers.' },
        { q: 'Are CUET UG 2027 dates released yet?', a: 'Verify cuet.nta.nic.in / nta.ac.in — CUET UG 2027 official schedule awaits NTA Information Bulletin release (note CUET PG 2027 is already scheduled Mar 2–31, 2027).' }
      ])}
    </div></section>`
  },
  {
    dir: 'scholarships-education-loans',
    pageKey: 'scholarships-education-loans',
    title: 'College Scholarships & Education Loans Guide India | Admission-360',
    description: 'Explore Central & State college scholarships via NSP (scholarships.gov.in), education loan rules (PM-Vidyalaxmi) & private fee-waiver checks.',
    h1: 'Scholarships & Education Loans for College Students in India',
    heroLead: 'Evaluate National Scholarship Portal (NSP) schemes, state student-credit programmes, and bank education-loan terms before committing to high-fee degrees.',
    pills: `<a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">National Scholarship Portal ↗</a><a href="../compare-colleges/#cost-calculator" class="ph-pill">Total Cost Calculator →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Resources', href: '../resources.html', url: '/resources.html' },
      { name: 'Scholarships & Loans', href: './', url: '/scholarships-education-loans/' }
    ],
    faqs: [
      { q: 'How do students apply safely for Government Central/State Scholarships?', a: 'Only apply through the official National Scholarship Portal (scholarships.gov.in) or verified State Scholarship websites (e.g., UP Scholarship scholarship.up.gov.in) using your Aadhaar-linked bank account and OTR (One Time Registration).' },
      { q: 'Should families check collateral requirements before accepting a high-fee B.Tech or MBA offer?', a: 'Yes — education loan interest, collateral rules above bank non-collateral limits, and moratorium interest accumulation significantly raise total repayment over 7–10 years. Compare loan cost vs conservative median starting salary.' },
      { q: 'What common mistake causes students to lose private university scholarships?', a: 'Failing Year-1 CGPA renewal requirements (commonly 7.5–8.5 CGPA) or receiving a single backlog paper frequently terminates multi-year tuition waivers permanently.' },
      { q: 'Do study-abroad education loans cover living expenses like Germany’s Blocked Account or Canada’s GIC?', a: 'Many public and private Indian banks issue education loan sanction letters covering both tuition AND overseas living deposits (Blocked Account / GIC) — verify forex disbursement lead times 2 months ahead.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: Three Financing Tracks Every Student Should Check First</h2>
        <p>Before declining a college over fees or over-borrowing, check three legitimate funding pillars: <strong>(1) Central &amp; State Merit/Income Scholarships via <a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer">scholarships.gov.in</a></strong> (requires OTR + current income/category certificates), <strong>(2) AICTE/State Tuition Fee Waiver (TFWS)</strong> during UPTAC/MHT-CET counselling, and <strong>(3) Education Loans comparing total 7-year EMI burden against conservative median earnings</strong>.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../compare-colleges/#cost-calculator">Calculate Multi-Year College Outlay →</a></div>
      </div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Verified Scholarship &amp; Loan Categories to Inspect</h2>
      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>Funding Option</th><th>Who Typically Qualifies</th><th>Official Verification Check</th></tr></thead><tbody>
        <tr><td><strong>National Scholarship Portal (NSP)</strong></td><td>Central Sector Scheme (CSSS), Merit-cum-Means, SC/ST/Minority/PwD &amp; AICTE Pragati (girls) / Saksham</td><td>Register via OTR at <a href="https://scholarships.gov.in/" target="_blank" rel="noopener noreferrer">scholarships.gov.in</a> &amp; complete institute bio/KYC verification</td></tr>
        <tr><td><strong>State Schemes &amp; TFWS Seats</strong></td><td>State-domicile students meeting income limits (e.g., UP Post-Matric, Bihar Student Credit Card, MP Medhavi)</td><td>Check official state portals &amp; upload Income Certificate during UPTAC/State counselling</td></tr>
        <tr><td><strong>Institutional Merit Waivers</strong></td><td>High JEE / CAT / 10+2 % scorers at <a href="../colleges/bennett-university/">Bennett</a>, <a href="../colleges/graphic-era-university/">GEU</a>, <a href="../colleges/srm-ist-chennai/">SRM</a>, <a href="../colleges/woxsen-university/">Woxsen</a></td><td>Confirm Year 2–4 CGPA continuation criteria in writing before accepting</td></tr>
        <tr><td><strong>Indian &amp; Study Abroad Education Loans</strong></td><td>Confirmed admission into UGC/AICTE/recognized foreign institutions</td><td>Check PM-Vidyalaxmi portal / public &amp; private bank sanction terms, collateral cap &amp; moratorium rate</td></tr>
      </tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">Scholarships &amp; Education Loans FAQs</h2>
      ${renderFaqsHtml([
        { q: 'How do students apply safely for Government Central/State Scholarships?', a: 'Only apply through the official National Scholarship Portal (scholarships.gov.in) or verified State Scholarship websites (e.g., UP Scholarship scholarship.up.gov.in`) using your Aadhaar-linked bank account and OTR (One Time Registration).' },
        { q: 'Should families check collateral requirements before accepting a high-fee B.Tech or MBA offer?', a: 'Yes — education loan interest, collateral rules above bank non-collateral limits, and moratorium interest accumulation significantly raise total repayment over 7–10 years. Compare loan cost vs conservative median starting salary.' },
        { q: 'What common mistake causes students to lose private university scholarships?', a: 'Failing Year-1 CGPA renewal requirements (commonly 7.5–8.5 CGPA) or receiving a single backlog paper frequently terminates multi-year tuition waivers permanently.' },
        { q: 'Do study-abroad education loans cover living expenses like Germany’s Blocked Account or Canada’s GIC?', a: 'Many public and private Indian banks issue education loan sanction letters covering both tuition AND overseas living deposits (Blocked Account / GIC) — verify forex disbursement lead times 2 months ahead.' }
      ])}
    </div></section>`
  },
  {
    dir: 'state-engineering-counselling',
    pageKey: 'state-engineering-counselling',
    title: 'State Engineering Counselling: MHT-CET, KCET & WBJEE | Admission-360',
    description: 'Understand state B.Tech counselling beyond JoSAA — MHT-CET Maharashtra CAP, KCET/COMEDK Karnataka, WBJEE & HSTES Haryana rules.',
    h1: 'State Engineering Counselling: MHT-CET, KCET, WBJEE & HSTES Rules',
    heroLead: 'Key eligibility, Home-State vs All-India JEE Main quota rules, and official portals across India’s largest state engineering ecosystems.',
    pills: `<a href="../engineering-counselling/" class="ph-pill">JoSAA &amp; UPTAC Guide →</a><a href="../courses/btech/" class="ph-pill">B.Tech Course Guide →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'Engineering Counselling', href: '../engineering-counselling/', url: '/engineering-counselling/' },
      { name: 'State Engineering CETs', href: './', url: '/state-engineering-counselling/' }
    ],
    faqs: [
      { q: 'Can non-Maharashtra students apply through MHT-CET CAP rounds?', a: 'Yes — All-India candidates (OMS) generally compete for All-India Quota seats in private unaided Maharashtra colleges using JEE Main percentile (often preferred over MHT-CET score for OMS seats — verify current State CET Cell CAP rulebook).' },
      { q: 'What is the difference between KCET and COMEDK in Karnataka?', a: 'KCET is restricted primarily to eligible Karnataka-domicile/study-clause candidates for government & aided/private CET quota seats, whereas COMEDK UGET is open nationwide across India for private engineering colleges in Karnataka.' },
      { q: 'How does WBJEE handle non-West Bengal domicile candidates?', a: 'WBJEE is open to all Indian citizens, though West Bengal domicile is generally required for State Government colleges and tuition waivers; non-domicile candidates compete for open seats in select private West Bengal colleges & Jadavpur general quotas (check current WBJEEB rulebook).' },
      { q: 'How does HSTES Haryana allocate B.Tech seats?', a: 'HSTES (techadmissionshry.gov.in) conducts centralized online B.Tech counselling in Haryana using JEE Main CRL rank (85% Haryana resident quota vs 15% All-India quota in State/Private universities).' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: Which State Engineering Portals Open Seats to Outside-State Students?</h2>
        <p>Beyond <a href="../engineering-counselling/">JoSAA, CSAB, and UPTAC</a>, major engineering seats are filled via <strong>MHT-CET CAP (Maharashtra)</strong>, <strong>COMEDK / KCET (Karnataka)</strong>, <strong>WBJEE (West Bengal)</strong>, and <strong>HSTES (Haryana)</strong>. Non-domicile students typically qualify via JEE Main (MHT-CET OMS / HSTES) or open national tests (COMEDK / WBJEE) — always verify exact State Quota domicile clauses first.</p>
      </div>

      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>State Portal</th><th>Entrance Exam Used</th><th>Outside-State Student Eligibility</th><th>Official Website</th></tr></thead><tbody>
        <tr><td><strong>MHT-CET CAP (Maharashtra)</strong></td><td>MHT-CET &amp; JEE Main</td><td>All-India (OMS) eligible for All-India seats in unaided colleges via JEE Main/CET (verify CAP brochure)</td><td><a href="https://cetcell.mahacet.org/" target="_blank" rel="noopener noreferrer">cetcell.mahacet.org ↗</a></td></tr>
        <tr><td><strong>COMEDK UGET / KCET (Karnataka)</strong></td><td>COMEDK UGET / KCET</td><td>COMEDK open all-India for Karnataka private colleges (e.g. <a href="../colleges/alliance-university/">Alliance</a>/VTU); KCET requires domicile clauses</td><td><a href="https://www.comedk.org/" target="_blank" rel="noopener noreferrer">comedk.org ↗</a></td></tr>
        <tr><td><strong>WBJEEB (West Bengal)</strong></td><td>WBJEE / JEE Main</td><td>Open to All-India; Govt seats largely WB domicile (verify Jadavpur/Private percentages)</td><td><a href="https://wbjeeb.nic.in/" target="_blank" rel="noopener noreferrer">wbjeeb.nic.in ↗</a></td></tr>
        <tr><td><strong>HSTES (Haryana)</strong></td><td>JEE Main CRL Rank</td><td>15% All-India Quota across Haryana State/Private institutes (YMCA, DCRUST, etc.)</td><td><a href="https://techadmissionshry.gov.in/" target="_blank" rel="noopener noreferrer">techadmissionshry.gov.in ↗</a></td></tr>
      </tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">State Engineering Counselling FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Can non-Maharashtra students apply through MHT-CET CAP rounds?', a: 'Yes — All-India candidates (OMS) generally compete for All-India Quota seats in private unaided Maharashtra colleges using JEE Main percentile (often preferred over MHT-CET score for OMS seats — verify current State CET Cell CAP rulebook).' },
        { q: 'What is the difference between KCET and COMEDK in Karnataka?', a: 'KCET is restricted primarily to eligible Karnataka-domicile/study-clause candidates for government & aided/private CET quota seats, whereas COMEDK UGET is open nationwide across India for private engineering colleges in Karnataka.' },
        { q: 'How does WBJEE handle non-West Bengal domicile candidates?', a: 'WBJEE is open to all Indian citizens, though West Bengal domicile is generally required for State Government colleges and tuition waivers; non-domicile candidates compete for open seats in select private West Bengal colleges & Jadavpur general quotas (check current WBJEEB rulebook).' },
        { q: 'How does HSTES Haryana allocate B.Tech seats?', a: 'HSTES (techadmissionshry.gov.in) conducts centralized online B.Tech counselling in Haryana using JEE Main CRL rank (85% Haryana resident quota vs 15% All-India quota in State/Private universities).' }
      ])}
    </div></section>`
  },
  {
    dir: 'mbbs-abroad-vs-private-india',
    pageKey: 'mbbs-abroad-vs-private-india',
    title: 'MBBS Abroad vs Private MBBS India (NMC FMGL Rules) | Admission-360',
    description: 'Compare MBBS Abroad vs Private Indian MBBS safely — NMC FMGL 2021 54+12 month rules, foreign licensing requirement & FMGE/NExT reality.',
    h1: 'MBBS Abroad vs. Private MBBS in India: NMC FMGL Rules & Cost Reality',
    heroLead: 'Essential regulatory warning for NEET-qualified students considering Russia, Georgia, Kazakhstan, Uzbekistan, or Nepal before paying overseas consultants.',
    pills: `<a href="https://www.nmc.org.in/" target="_blank" rel="noopener noreferrer" class="ph-pill">Official NMC Portal ↗</a><a href="../private-medical-college-fees/" class="ph-pill">Private MBBS Fees India →</a>`,
    breadcrumbs: [
      { name: 'Home', href: '../index.html', url: '/index.html' },
      { name: 'NEET Guidance', href: '../neet-guidance.html', url: '/neet-guidance.html' },
      { name: 'MBBS Abroad Rules', href: './', url: '/mbbs-abroad-vs-private-india/' }
    ],
    faqs: [
      { q: 'Is qualifying NEET UG mandatory even if I study MBBS outside India?', a: 'Yes. Under NMC regulations, any Indian student taking admission in a foreign primary medical qualification and intending to practice medicine in India MUST hold a valid qualifying NEET UG score at the time of admission.' },
      { q: 'What are the core NMC FMGL Regulations (2021) parents must verify?', a: 'Check nmc.org.in: minimum 54 months academic study + minimum 12 months compulsory internship IN THE SAME FOREIGN INSTITUTION, 100% English medium instruction, and registration/license to practice in that foreign country before returning for Indian FMGE/NExT screening + Indian internship.' },
      { q: 'Why do many students fail to clear licensing after MBBS abroad?', a: 'Students frequently get admitted to universities teaching mixed local-language clinicals, poor clinical patient volume, or non-compliant dual-campus transfer programmes that violate NMC FMGL 2021 rules.' },
      { q: 'When does Private/Deemed MBBS in India stay safer despite higher tuition?', a: 'If the family budget comfortably permits ₹55L–₹1.1 Cr without extreme debt stress, studying in an NMC-recognized Indian hospital avoids foreign language barriers, overseas licensing exams, and extra Indian internship years.' }
    ],
    mainHtml: `<section class="section"><div class="container">
      <div class="aeo-box">
        <h2>Direct Answer: Check NMC FMGL 2021 Compliance Before Picking Any Foreign University</h2>
        <p>MBBS Abroad often looks attractive because total costs sit lower than Indian Private/Deemed colleges — yet thousands of foreign graduates face registration delays because their university violated <strong>NMC Foreign Medical Graduate Licentiate (FMGL) Regulations</strong>. Verify NEET qualification, <strong>54+12 months same-campus clinical training in English</strong>, and <strong>host-country license eligibility</strong> on <a href="https://www.nmc.org.in/" target="_blank" rel="noopener noreferrer">nmc.org.in</a> before paying any consultant.</p>
        <div class="aeo-meta"><span>Last verified: December 2026</span><a href="../courses/mbbs/">Read Complete MBBS Overview →</a></div>
      </div>

      <div class="data-table-wrap" style="margin-bottom:36px"><table class="data-table"><thead><tr><th>Comparison Dimension</th><th>Private / Deemed MBBS (India)</th><th>MBBS Abroad (NMC FMGL Compliant Only)</th></tr></thead><tbody>
        <tr><td>Mandatory NEET UG Score</td><td>Required (for MCC / State DME allotment)</td><td>Required by NMC to practice in India later</td></tr>
        <tr><td>Course + Internship Timeline</td><td>5.5 Years total (4.5 study + 1 yr CRMI in India)</td><td>Minimum 54 months + 12 months foreign internship + Foreign License + Indian FMGE/NExT + 1 yr Indian CRMI (~7–8 yrs realistic)</td></tr>
        <tr><td>Indicative Total Financial Outlay</td><td>Approx. ₹45L – ₹1.25 Cr+ (varies widely by State vs Deemed)</td><td>Lower upfront tuition, but budget 6 yrs living/flights/forex + extra exam prep time</td></tr>
        <tr><td>Clinical &amp; Language Environment</td><td>High Indian patient volume in English/local clinical setting</td><td>Must confirm genuine hospital bed exposure &amp; English-medium bedside instruction</td></tr>
      </tbody></table></div>

      <h2 style="font-family:var(--font-display);font-size:1.45rem;margin-bottom:12px">MBBS Abroad vs. Private MBBS FAQs</h2>
      ${renderFaqsHtml([
        { q: 'Is qualifying NEET UG mandatory even if I study MBBS outside India?', a: 'Yes. Under NMC regulations, any Indian student taking admission in a foreign primary medical qualification and intending to practice medicine in India MUST hold a valid qualifying NEET UG score at the time of admission.' },
        { q: 'What are the core NMC FMGL Regulations (2021) parents must verify?', a: 'Check nmc.org.in`: minimum 54 months academic study + minimum 12 months compulsory internship IN THE SAME FOREIGN INSTITUTION, 100% English medium instruction, and registration/license to practice in that foreign country before returning for Indian FMGE/NExT screening + Indian internship.' },
        { q: 'Why do many students fail to clear licensing after MBBS abroad?', a: 'Students frequently get admitted to universities teaching mixed local-language clinicals, poor clinical patient volume, or non-compliant dual-campus transfer programmes that violate NMC FMGL 2021 rules.' },
        { q: 'When does Private/Deemed MBBS in India stay safer despite higher tuition?', a: 'If the family budget comfortably permits ₹55L–₹1.1 Cr without extreme debt stress, studying in an NMC-recognized Indian hospital avoids foreign language barriers, overseas licensing exams, and extra Indian internship years.' }
      ])}
    </div></section>`
  }
];
