# Admission-360 Research, Official Verification & Gap Log

**Repository Branch:** `feat/product-transformation`  
**Audit & Build Cycle:** December 2026 (`2026-12-05`)  
**Policy:** Every factual claim published across `scripts/verified-india-db.mjs`, `assets/js/data.js`, `assets/data/companion-kb.json`, and generated HTML pages is separated into (1) Verified Official Sources, (2) Search-Demand Observations, and (3) Explicitly Pending / Unverified Fields marked honestly in the UI.

---

## 1. Search-Demand & Curriculum Research Matrix (India + Abroad)

> **Methodology Note:** Google Trends reports **relative search interest (0–100 normalised index)** across timeframes rather than raw monthly keyword volumes. Any expansion below targets structural high-friction gaps identified across Indian admission stages (`7d`, `30d`, `90d`, and `12m` seasonality patterns):

| Horizon | Observed Indian Student Demand Pattern | Content / Tool Added in This Transformation |
|---|---|---|
| **7d / 30d** (Immediate Cycle Peaks) | Post-notification surge for NTA 2027 dates (`JEE Main S1`, `CUET UG`, `CMAT`, `CUET PG`), NLU `CLAT/AILET` December testing, private university early-round deadlines | Updated 29-exam registry (`exams.html`), explicit JEE Main S1 notice conflict note, dedicated [`/courses/law-clat/`](../courses/law-clat/index.html) hub, and `CLAT Law` track inside `resources.html` document checklist |
| **90d** (Shortlisting & Visa Season) | Outbound Fall/Spring visa threshold queries (`Germany APS + €11,904`, `Canada CAD 22,895`, `UK 18-month Jan 2027 change`, `Australia AUD 29,710`) + total fee anxiety | Interactive **Study Abroad Total Cost Calculator in INR** on `study-abroad.html`, UK Jan 2027 post-study stay update, Canada `CAD 22,895` update, Europe/Asia real flagship university lists |
| **12m** (Evergreen Foundation) | Class 10 & Class 12 stream anxiety, low-budget govt vs private ROI comparisons, Commerce Maths vs non-Maths rules, B.Tech/Medical/Law/Design shortlisting | New hub [`/courses/bcom-commerce/`](../courses/bcom-commerce/index.html), [`/courses/polytechnic-after-10th/`](../courses/polytechnic-after-10th/index.html), 2 long-form guides (`government-vs-private-college-total-cost-india`, `after-10th-stream-selection-polytechnic-guide`), Class 10 + 12 Stream Eligibility Matcher, 53 institutions across 16+ states, 11 NIRF 2025 categories |

---

## 2. Verified Official Primary Sources

| Domain / Entity | Official Portal | Verified Facts Recorded |
|---|---|---|
| **NTA National Calendar (2027 Cycle)** | `nta.ac.in`, `jeemain.nta.nic.in`, `neet.nta.nic.in`, `exams.nta.ac.in` | CMAT 2027 (`Feb 7, 2027`), CUET PG 2027 (`Mar 1–25, 2027`, buffer `Mar 30–31`), JEE Main S2 (`Apr 2–7, 2027`), NIFT 2027 (`Jan 10, 2027`), CUET UG 2027 notice (`Dec 1, 2026`, registration `Dec 10–Jan 31`), NEET UG 2027 notice (`Oct 23, 2026`). **Documented Conflict Note:** JEE Main Session 1 notice states `Jan 20–24 & 28, 2027`, whereas NTA's earlier calendar also showed `Jan 22–24, 28–30 (buffer Jan 31)` — surfaced explicitly in UI and docs so students verify admit cards. |
| **Engineering, Law & Design Entrances** | `consortiumofnlus.ac.in`, `nationallawuniversitydelhi.in`, `gate2027.iitk.ac.in`, `jam2027.iitb.ac.in`, `uceed.iitb.ac.in`, `admissions.nid.edu`, `xlri.ac.in` | CLAT 2027 (`Dec 6, 2026`), AILET 2027 (`Dec 13, 2026`), NID DAT Prelims (`Dec 20, 2026`), XAT 2027 (`Jan 3, 2027`), UCEED 2027 (`Jan 17, 2027`), GATE 2027 (`Feb 6–7, 13–14, 20–21, 2027`), JAM 2027 (`Feb 14, 2027`). |
| **NIRF India Rankings 2025** | `nirfindia.org` | Released Sep 4, 2025. Expanded dataset to **all 11 categories** (`Overall`, `Universities`, `Colleges`, `Engineering`, `Management`, `Medical`, `Law`, `Pharmacy`, `Architecture`, `Agriculture`, `Research`). |
| **Regulatory & Scholarship Portals** | `ugc.gov.in`, `deb.ugc.ac.in`, `aicte-india.org`, `nmc.org.in`, `mcc.nic.in`, `josaa.nic.in`, `scholarships.gov.in` | Linked directly across directory cards, courses, checklists, and articles. |
| **UK Graduate Route** | `gov.uk` | 2 years for applications on/before `Dec 31, 2026`; **18 months** starting `Jan 1, 2027` (`3 years` for PhD). No maintenance bank funds for Graduate Route (initial Student visa requires 28-day funds). |
| **Canada IRCC Study Permit** | `canada.ca` | Living financial proof threshold updated to **`CAD 22,895`** (effective `Sep 1, 2025`), plus Year-1 tuition and Provincial Attestation Letter (PAL) where applicable. |
| **Germany, Australia & Finland** | `diplo.de`, `aps-india.de`, `homeaffairs.gov.au`, `migri.fi` | Germany `€11,904/yr` Blocked Account + APS India; Australia `AUD 29,710/yr` living capacity; Finland `€800/mo (€9,600/yr)`. |

---

## 3. Institutional Verification & Unverified Information Register

Rather than backfilling uncertain numbers or inventing placement figures, this build applies the following strict honesty rules:

1. **College Compare & Directory Fields:** Entries in `verified-india-db.mjs` without a published figure display `"Not published / Verify on official portal"` in `/compare-colleges/` instead of placeholder fees or synthetic scores.
2. **NIRF Categories Beyond Quantitative Score Copy:** Where exact decimal score copy was not ingested per row (e.g., Architecture / Agriculture / Research / Colleges tables), the table renders `"See NIRF 2025 PDF"` with a direct verification badge/link to `nirfindia.org`.
3. **2027 Entrance Windows Awaited (`KCET`, `COMEDK`, `WBJEE`, `BITSAT`):** Marked explicitly as `"2027 schedule awaited — verify official portal"` rather than guessing dates from 2026.
4. **Live External Endpoints (`companionEndpoint`, `leadEndpoint`, `ga4MeasurementId`):** Intentionally left empty (`""`) in `assets/js/config.js` so static deployment never pretends an automated webhook succeeded or leaks API keys client-side.
