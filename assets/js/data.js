/* ============================================================
   ADMISSION-360 — VERIFIED & QUALIFIED CONTENT DATA STORE
   Last reviewed: December 2026
   ============================================================ */
window.A360_DATA = {
  brand: {
    name: 'Admission360',
    displayName: 'Admission 360',
    tagline: 'Transparent Higher-Education & Admission Counselling in India',
    subtitle: 'Compare Indian & global colleges, understand official exam & counselling rules, check fee disclosures, and speak with a counsellor.',
    phone: '+91 7500803666',
    phoneHref: 'tel:+917500803666',
    whatsappHref: 'https://wa.me/917500803666?text=Hi%20Admission-360%2C%20I%20need%20admission%20%26%20counselling%20guidance.',
    email: 'hello@admission-360.com',
    emailHref: 'mailto:hello@admission-360.com',
    bookingUrl: 'https://admission360.zohobookings.in/#/counseling',
    hq: 'C-240, Golden I - Techzone IV, Noida Extension, Uttar Pradesh - 201306',
    regionalOffices: [
      { city: 'Noida Extension (Head Office)', badge: 'Verified HQ', address: 'C-240, Golden I - Techzone IV, Noida Extension, UP - 201306', focus: 'Central Counselling, JEE/NEET & Direct Admissions (Call +91 7500803666 for visiting hours)' },
      { city: 'Patna', badge: 'Regional Support Desk', address: 'Appointment-based counselling support — confirm exact desk details on +91 7500803666', focus: 'Engineering, Medical & UG Admission Guidance' },
      { city: 'Kota', badge: 'Regional Support Desk', address: 'Appointment-based counselling support — confirm exact desk details on +91 7500803666', focus: 'JEE Main / JoSAA & NEET UG Choice Filling' },
      { city: 'Indore', badge: 'Regional Support Desk', address: 'Appointment-based counselling support — confirm exact desk details on +91 7500803666', focus: 'Management, Law & Central India Colleges' },
      { city: 'Dehradun', badge: 'Regional Support Desk', address: 'Appointment-based counselling support — confirm exact desk details on +91 7500803666', focus: 'North Campus Private & Online Universities' },
      { city: 'Kolkata', badge: 'Regional Support Desk', address: 'Appointment-based counselling support — confirm exact desk details on +91 7500803666', focus: 'East India Engineering, Medical & Study Abroad' }
    ],
    socials: {
      instagram: 'https://www.instagram.com/admission360_?igsh=MW9qNzhnNHVzZ3g5NA==',
      youtube: 'https://m.youtube.com/@directadmission360',
      linkedin: 'https://www.linkedin.com/company/admission-360/'
    }
  },

  streams: [
    { name: 'Engineering', courses: 'B.Tech, M.Tech, Diploma', count: 'JoSAA, CSAB & State CETs', icon: 'cog', img: 'https://images.unsplash.com/photo-1581094271901-8022df4466f9?w=600&q=75&auto=format&fit=crop' },
    { name: 'Medical', courses: 'MBBS, BDS, BAMS, BHMS', count: 'MCC AIQ & State NEET', icon: 'steth', img: 'https://images.unsplash.com/photo-1659353888906-adb3e0041693?w=600&q=75&auto=format&fit=crop' },
    { name: 'Management & MBA', courses: 'BBA, MBA, PGDM', count: 'CAT, XAT, CMAT & Direct', icon: 'chart', img: 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=600&q=75&auto=format&fit=crop' },
    { name: 'Computer Applications', courses: 'BCA, MCA, B.Sc IT', count: 'Campus & Online Tracks', icon: 'code', img: 'https://images.unsplash.com/photo-1637589308599-3478cc55510d?w=600&q=75&auto=format&fit=crop' },
    { name: 'Law', courses: 'BA LLB, BBA LLB, LLB, LLM', count: 'CLAT, AILET & University Tests', icon: 'scale', img: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&q=75&auto=format&fit=crop' },
    { name: 'Pharmacy', courses: 'B.Pharm, M.Pharm, D.Pharm', count: 'PCI-Approved Pathways', icon: 'pill', img: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&q=75&auto=format&fit=crop' },
    { name: 'Architecture', courses: 'B.Arch, M.Arch', count: 'NATA & JEE Paper 2', icon: 'building', img: 'https://images.unsplash.com/photo-1640456516695-7c017212c3e8?w=600&q=75&auto=format&fit=crop' },
    { name: 'Design & Arts', courses: 'B.Des, M.Des, BFA', count: 'UCEED, NID, Portfolio Entry', icon: 'palette', img: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&q=75&auto=format&fit=crop' }
  ],

  colleges: [
    {
      id: 'acpatil', slug: '', name: 'A. C. Patil College of Engineering', short: 'ACPCE',
      city: 'Navi Mumbai', state: 'Mumbai', stream: 'Engineering', degree: 'UG Degree', type: 'Private',
      courses: 'B.E. / M.E. Engineering', fees: '₹1,15,000 / yr', totalFee: 'Approx. ₹4,60,000 (4 yrs tuition; verify current FRA fee)',
      feeNum: 115000, exams: 'JEE Main, MHT-CET', accreditation: 'University of Mumbai affiliated · AICTE approved',
      officialUrl: 'https://www.acpce.org/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1640456516695-7c017212c3e8?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'apshah', slug: '', name: 'A. P. Shah Institute of Technology', short: 'APSIT',
      city: 'Thane', state: 'Mumbai', stream: 'Engineering', degree: 'UG Degree', type: 'Private',
      courses: 'B.E. / B.Tech Engineering', fees: '₹1,02,876 / yr (avg.)', totalFee: '₹4,11,504 approx. 4 yrs (check Maharashtra FRA notice)',
      feeNum: 102876, exams: 'JEE Main, MHT-CET', accreditation: 'University of Mumbai affiliated · AICTE approved',
      officialUrl: 'https://www.apsit.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1680084521816-cc1ad0433ceb?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'ajim', slug: '', name: 'A.J. Institute of Management', short: 'AJIM',
      city: 'Mangalore', state: 'Karnataka', stream: 'Management & MBA', degree: 'PG Degree', type: 'Private',
      courses: 'MBA', fees: '₹1,45,000 / yr', totalFee: 'Approx. ₹2,90,000 (2 yrs; confirm PGCET/Management split)',
      feeNum: 145000, exams: 'KMAT, Karnataka PGCET, MAT', accreditation: 'Mangalore University affiliated · AICTE approved',
      officialUrl: 'https://www.ajim.ac.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'abes', slug: 'abes-engineering-college', name: 'ABES Engineering College', short: 'ABES',
      city: 'Ghaziabad', state: 'Delhi NCR', stream: 'Engineering', degree: 'UG Degree', type: 'Private',
      courses: 'B.Tech, MCA, MBA', fees: '₹1,22,400 / yr (indicative tuition)', totalFee: 'Approx. ₹4.9L–₹5.5L tuition + hostel (verify on AKTU/ABES portal)',
      feeNum: 122400, exams: 'JEE Main, UPTAC (AKTU)', accreditation: 'Dr. A.P.J. Abdul Kalam Technical University (AKTU) affiliated · AICTE approved',
      officialUrl: 'https://www.abes.ac.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1680084521631-e4e6d77704d8?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'abesit', slug: '', name: 'ABES Institute of Technology (ABESIT)', short: 'ABESIT',
      city: 'Ghaziabad', state: 'Delhi NCR', stream: 'Engineering', degree: 'UG Degree', type: 'Private',
      courses: 'B.Tech, MCA', fees: '₹1,18,000 / yr (indicative tuition)', totalFee: 'Approx. ₹4.7L+ tuition (verify latest AKTU fee order)',
      feeNum: 118000, exams: 'JEE Main, UPTAC (AKTU)', accreditation: 'AKTU affiliated · AICTE approved',
      officialUrl: 'https://www.abesit.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1756755599512-59a28cb5f93a?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'ace', slug: '', name: 'ACE Engineering College', short: 'ACE',
      city: 'Hyderabad', state: 'Telangana', stream: 'Engineering', degree: 'UG Degree', type: 'Autonomous',
      courses: 'B.Tech Engineering', fees: '₹1,10,000 / yr (indicative)', totalFee: '₹4,40,000 approx. 4 yrs (check TS AFRC fee order)',
      feeNum: 110000, exams: 'TG EAPCET, JEE Main', accreditation: 'JNTUH Autonomous · AICTE approved',
      officialUrl: 'https://www.aceec.ac.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1695205846379-70ca8519b716?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'bennett', slug: 'bennett-university', name: 'Bennett University', short: 'BU',
      city: 'Greater Noida', state: 'Delhi NCR', stream: 'Engineering', degree: 'UG Degree', type: 'Private',
      courses: 'B.Tech, BBA, MBA, BA LLB', fees: '₹3,95,000 / yr (indicative base tuition)', totalFee: 'Approx. ₹15.8L+ tuition over 4 yrs (excl. hostel/mess)',
      feeNum: 395000, exams: 'JEE Main, CUET, CLAT, Personal Interview', accreditation: 'UP State Private University (Times Group) · UGC recognized',
      officialUrl: 'https://www.bennett.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1680084521738-87a53d7a50d8?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'woxsen', slug: 'woxsen-university', name: 'Woxsen University', short: 'WU',
      city: 'Hyderabad', state: 'Telangana', stream: 'Management & MBA', degree: 'PG Degree', type: 'Private',
      courses: 'MBA, BBA, B.Des, B.Tech, B.Arch', fees: '₹4,20,000 / yr (programme-dependent)', totalFee: 'Varies by UG vs MBA residential package; verify official schedule',
      feeNum: 420000, exams: 'CAT, NMAT, GMAT, WAT', accreditation: 'Telangana State Private University · UGC listed',
      officialUrl: 'https://woxsen.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1754531976828-69e42ce4e0d9?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'srmchennai', slug: 'srm-ist-chennai', name: 'SRM Institute of Science & Technology', short: 'SRM',
      city: 'Chennai', state: 'Tamil Nadu', stream: 'Engineering', degree: 'UG Degree', type: 'Deemed',
      courses: 'B.Tech, M.Tech, MBA, MBBS', fees: '₹2,75,000 / yr (varies by branch)', totalFee: '₹11L–₹19L approx. 4 yrs B.Tech depending on specialization',
      feeNum: 275000, exams: 'SRMJEEE, JEE Main, NEET UG (for MBBS)', accreditation: 'Deemed-to-be University (Sec. 3 UGC Act)',
      officialUrl: 'https://www.srmist.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1656298015901-f7e7e6c5d8ba?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'dypatilpune', slug: '', name: 'Dr. D. Y. Patil Vidyapeeth', short: 'DPU',
      city: 'Pune', state: 'Maharashtra', stream: 'Management & MBA', degree: 'UG Degree', type: 'Deemed',
      courses: 'MBBS, B.Tech, BBA, MBA, Online Degrees', fees: '₹2,60,000 / yr (varies widely by course)', totalFee: 'Verify separate fee structure for MBBS vs Management vs Tech',
      feeNum: 260000, exams: 'NEET UG, MHT-CET, CAT', accreditation: 'Deemed-to-be University · UGC-DEB listed for online programmes',
      officialUrl: 'https://dpu.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1659292862395-2ded345088df?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'alliance', slug: 'alliance-university', name: 'Alliance University', short: 'AU',
      city: 'Bangalore', state: 'Karnataka', stream: 'Law', degree: 'UG Degree', type: 'Private',
      courses: 'BA LLB, BBA LLB, LLB, MBA, B.Tech', fees: '₹3,25,000 / yr (programme-dependent)', totalFee: 'Approx. ₹15L+ for 5-yr Law (confirm latest official prospectus)',
      feeNum: 325000, exams: 'CLAT, LSAT, AUSAT, CAT', accreditation: 'Karnataka State Private University · BCI approved Law',
      officialUrl: 'https://www.alliance.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1635403981075-f639da783aac?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'madrasmed', slug: '', name: 'Madras Medical College', short: 'MMC',
      city: 'Chennai', state: 'Tamil Nadu', stream: 'Medical', degree: 'UG Degree', type: 'Government',
      courses: 'MBBS, MD, MS, B.Pharm', fees: '₹18,073 / yr (subsidized govt tuition)', totalFee: 'Govt subsidized MBBS tuition; hostel/mess separate',
      feeNum: 18073, exams: 'NEET UG (MCC 15% AIQ & TN 85% State)', accreditation: 'State Government Medical College · NMC recognized',
      officialUrl: 'https://www.mmc.ac.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=700&q=75&auto=format&fit=crop', featured: true
    },
    {
      id: 'srmap', slug: '', name: 'SRM University AP', short: 'SRM-AP',
      city: 'Amaravati', state: 'Andhra Pradesh', stream: 'Engineering', degree: 'UG Degree', type: 'Private',
      courses: 'B.Tech, B.Sc, BBA, MBA', fees: '₹3,60,000 / yr', totalFee: 'Approx. ₹14.4L tuition (merit scholarships available)',
      feeNum: 360000, exams: 'SRMJEEE, JEE Main', accreditation: 'AP State Private University · UGC recognized',
      officialUrl: 'https://srmap.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1656298015901-f7e7e6c5d8ba?w=700&q=75&auto=format&fit=crop'
    },
    {
      id: 'lpu', slug: '', name: 'Lovely Professional University (LPU)', short: 'LPU',
      city: 'Phagwara', state: 'Punjab', stream: 'Computer Applications', degree: 'UG Degree', type: 'Private',
      courses: 'B.Tech, BCA, MCA, B.Pharm, MBA', fees: '₹2,40,000 / yr (varies by stream)', totalFee: 'Scholarship tiers reduce fee via LPUNEST/board percentage',
      feeNum: 240000, exams: 'LPUNEST, JEE Main, CUET', accreditation: 'Punjab State Private University · UGC recognized',
      officialUrl: 'https://www.lpu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1659292862395-2ded345088df?w=700&q=75&auto=format&fit=crop'
    },
    {
      id: 'chitkara', slug: '', name: 'Chitkara University', short: 'CU',
      city: 'Chandigarh', state: 'Punjab', stream: 'Pharmacy', degree: 'UG Degree', type: 'Private',
      courses: 'B.Pharm, B.Tech, B.Arch, MBA', fees: '₹2,10,000 / yr', totalFee: 'Varies by 3-yr / 4-yr degree; verify official brochure',
      feeNum: 210000, exams: 'JEE Main, GPAT, CAT', accreditation: 'Punjab/HP State Private University · PCI/AICTE approved',
      officialUrl: 'https://www.chitkara.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=700&q=75&auto=format&fit=crop'
    },
    {
      id: 'snu', slug: '', name: 'Shiv Nadar University', short: 'SNU',
      city: 'Greater Noida', state: 'Delhi NCR', stream: 'Computer Applications', degree: 'UG Degree', type: 'Deemed',
      courses: 'B.Tech, BMS, B.Sc, B.Des', fees: '₹4,00,000 / yr (indicative)', totalFee: 'Approx. ₹16L+ tuition + residential living',
      feeNum: 400000, exams: 'SNUSAT, JEE Main, SAT', accreditation: 'Institution of Eminence (Deemed) · UGC recognized',
      officialUrl: 'https://snu.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1637589308599-3478cc55510d?w=700&q=75&auto=format&fit=crop'
    },
    {
      id: 'graphicera', slug: 'graphic-era-university', name: 'Graphic Era Deemed University', short: 'GEU',
      city: 'Dehradun', state: 'Uttarakhand', stream: 'Engineering', degree: 'UG Degree', type: 'Deemed',
      courses: 'B.Tech, BCA, BBA, MBA, BHM', fees: '₹2,50,000 / yr (branch-dependent)', totalFee: 'Approx. ₹10L+ B.Tech tuition (merit waivers available)',
      feeNum: 250000, exams: 'JEE Main, CUET, CAT', accreditation: 'Deemed-to-be University · UGC recognized',
      officialUrl: 'https://geu.ac.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1758270705518-b61b40527e76?w=700&q=75&auto=format&fit=crop'
    },
    {
      id: 'bml', slug: '', name: 'BML Munjal University', short: 'BMU',
      city: 'Gurugram', state: 'Delhi NCR', stream: 'Management & MBA', degree: 'PG Degree', type: 'Private',
      courses: 'MBA, BBA, B.Tech, BA LLB', fees: '₹5,20,000 / yr (indicative MBA)', totalFee: 'Approx. ₹10.4L+ MBA / ₹14L+ B.Tech tuition',
      feeNum: 520000, exams: 'CAT, GMAT, NMAT, JEE', accreditation: 'Haryana State Private University · UGC recognized',
      officialUrl: 'https://www.bmu.edu.in/', lastVerified: 'December 2026 (2026–27 indicative)',
      img: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=700&q=75&auto=format&fit=crop'
    }
  ],

  programmes: [
    { slug: 'btech', title: 'B.Tech Computer Science', level: 'UG', stream: 'Engineering', duration: '4 years', icon: 'code', tags: ['Engineering', 'Popular'], goal: 'High-placement', eligibility: '10+2 PCM (usually 50%–75% aggregate depending on institute)', exams: 'JEE Main, UPTAC, MHT-CET, KCET, SRMJEEE', feeRange: '₹1.0L–₹4.5L / yr private · lower in govt NITs/IITs', colorClass: 'terracotta' },
    { slug: 'btech', title: 'B.Tech Mechanical Engineering', level: 'UG', stream: 'Engineering', duration: '4 years', icon: 'cog', tags: ['Engineering'], goal: 'Government-exam', eligibility: '10+2 PCM', exams: 'JEE Main, JoSAA, State CETs', feeRange: '₹1.0L–₹3.5L / yr indicative private', colorClass: 'sage' },
    { slug: 'btech', title: 'B.Tech Civil Engineering', level: 'UG', stream: 'Engineering', duration: '4 years', icon: 'building', tags: ['Engineering'], goal: 'Government-exam', eligibility: '10+2 PCM', exams: 'JEE Main, JoSAA, State CETs', feeRange: '₹0.9L–₹3.0L / yr indicative private', colorClass: 'sky' },
    { slug: 'mba', title: 'MBA / PGDM', level: 'PG', stream: 'Management', duration: '2 years', icon: 'chart', tags: ['Management', 'Popular'], goal: 'High-placement', eligibility: 'Bachelor degree (50% min; 45% reserved categories)', exams: 'CAT, XAT, CMAT, NMAT, MAH-CET', feeRange: '₹1.5L–₹12L+ / yr depending on tier', colorClass: 'terracotta' },
    { slug: 'mbbs', title: 'MBBS (Bachelor of Medicine)', level: 'UG', stream: 'Medical', duration: '5.5 years (incl. internship)', icon: 'steth', tags: ['Medical', 'Popular'], goal: 'Government-exam', eligibility: '10+2 PCB (50% UR / 40% reserved) + NEET UG qualify', exams: 'NEET UG via MCC AIQ & State DMEs', feeRange: '₹5k–₹1L/yr govt · ₹8L–₹25L+/yr private & deemed', colorClass: 'sage' },
    { slug: 'bba-bca', title: 'BBA (Business Administration)', level: 'UG', stream: 'Management', duration: '3–4 years (NEP)', icon: 'briefcase', tags: ['Management'], goal: 'High-placement', eligibility: '10+2 any stream (45%–50%+)', exams: 'CUET UG, IPMAT, IPU CET, Direct merit', feeRange: '₹60k–₹3.5L / yr indicative', colorClass: 'sky' },
    { slug: 'bba-bca', title: 'BCA (Computer Applications)', level: 'UG', stream: 'IT', duration: '3–4 years (NEP)', icon: 'code', tags: ['Computer Applications'], goal: 'High-placement', eligibility: '10+2 any stream (Maths/CS preferred at some univs)', exams: 'CUET UG, IPU CET, Direct merit', feeRange: '₹65k–₹2.5L / yr indicative', colorClass: 'terracotta' },
    { slug: '', title: 'B.Com (Hons) / Finance', level: 'UG', stream: 'Commerce', duration: '3–4 years', icon: 'book', tags: ['Commerce'], goal: 'Government-exam', eligibility: '10+2 Commerce / Maths', exams: 'CUET UG (DU CSAS), Direct merit', feeRange: '₹15k–₹2.0L / yr', colorClass: 'sage' },
    { slug: '', title: 'B.Sc (Physics / Biotech / Data)', level: 'UG', stream: 'Science', duration: '3–4 years', icon: 'cog', tags: ['Science'], goal: 'Research', eligibility: '10+2 Science (PCM/PCB)', exams: 'CUET UG, IISER IAT, Direct merit', feeRange: '₹15k–₹2.2L / yr', colorClass: 'sky' },
    { slug: '', title: 'BA / Liberal Arts & Humanities', level: 'UG', stream: 'Arts', duration: '3–4 years', icon: 'palette', tags: ['Arts & Humanities'], goal: 'Government-exam', eligibility: '10+2 any stream', exams: 'CUET UG, Ashoka/Symbiosis tests', feeRange: '₹15k–₹3.5L / yr', colorClass: 'terracotta' },
    { slug: '', title: 'BHM (Hotel Management)', level: 'UG', stream: 'Hotel', duration: '3–4 years', icon: 'building', tags: ['Hospitality'], goal: 'High-placement', eligibility: '10+2 any stream + English', exams: 'NCHMCT JEE, University tests', feeRange: '₹1.0L–₹3.0L / yr', colorClass: 'sage' },
    { slug: '', title: 'M.Tech / M.E.', level: 'PG', stream: 'Engineering', duration: '2 years', icon: 'cog', tags: ['Engineering'], goal: 'Research', eligibility: 'B.Tech / B.E. in relevant branch', exams: 'GATE, CUET PG, State PGCET', feeRange: '₹50k–₹2.5L / yr', colorClass: 'sky' },
    { slug: '', title: 'BA LLB / LLB', level: 'UG', stream: 'Law', duration: '3–5 years', icon: 'scale', tags: ['Law'], goal: 'Government-exam', eligibility: '10+2 (5-yr integrated) or Graduation (3-yr LLB)', exams: 'CLAT, AILET, MH-CET Law, AUSAT', feeRange: '₹80k–₹4.5L / yr', colorClass: 'terracotta' },
    { slug: '', title: 'B.Pharm / D.Pharm', level: 'UG', stream: 'Pharmacy', duration: '2–4 years', icon: 'pill', tags: ['Pharmacy'], goal: 'Research', eligibility: '10+2 PCM or PCB', exams: 'MHT-CET, CUET, State Pharmacy counselling', feeRange: '₹80k–₹2.2L / yr', colorClass: 'sage' },
    { slug: '', title: 'Diploma in UI/UX & Product Design', level: 'Diploma', stream: 'Design', duration: '1 year', icon: 'palette', tags: ['Design'], goal: 'High-placement', eligibility: '10+2 or Portfolio review', exams: 'Portfolio + Interview', feeRange: '₹1.0L–₹3.0L total', colorClass: 'sky' },
    { slug: '', title: 'Certificate in Data Science & Analytics', level: 'Cert', stream: 'IT', duration: '6 months', icon: 'chart', tags: ['Short course'], goal: 'High-placement', eligibility: 'Class 12 or Graduates with basic maths', exams: 'Direct Skill Assessment', feeRange: '₹35k–₹1.2L total', colorClass: 'terracotta' }
  ],

  rankingsByStream: {
    Engineering: [
      { rank: 1, name: 'IIT Madras', score: 90.19, loc: 'Chennai, Tamil Nadu', id: '' },
      { rank: 2, name: 'IIT Delhi', score: 88.65, loc: 'New Delhi, Delhi', id: '' },
      { rank: 3, name: 'IIT Bombay', score: 87.84, loc: 'Mumbai, Maharashtra', id: '' },
      { rank: 4, name: 'IIT Kanpur', score: 85.32, loc: 'Kanpur, Uttar Pradesh', id: '' },
      { rank: 5, name: 'IIT Kharagpur', score: 84.10, loc: 'Kharagpur, West Bengal', id: '' },
      { rank: 6, name: 'IIT Roorkee', score: 82.30, loc: 'Roorkee, Uttarakhand', id: '' },
      { rank: 7, name: 'NIT Tiruchirappalli', score: 80.50, loc: 'Tiruchirappalli, Tamil Nadu', id: '' },
      { rank: 8, name: 'IIT Hyderabad', score: 79.20, loc: 'Hyderabad, Telangana', id: '' },
      { rank: 9, name: 'Jadavpur University', score: 77.30, loc: 'Kolkata, West Bengal', id: '' },
      { rank: 10, name: 'VIT Vellore', score: 76.20, loc: 'Vellore, Tamil Nadu', id: '' }
    ],
    Management: [
      { rank: 1, name: 'IIM Ahmedabad', score: 83.32, loc: 'Ahmedabad, Gujarat', id: '' },
      { rank: 2, name: 'IIM Bangalore', score: 81.20, loc: 'Bengaluru, Karnataka', id: '' },
      { rank: 3, name: 'IIM Kozhikode', score: 77.90, loc: 'Kozhikode, Kerala', id: '' },
      { rank: 4, name: 'IIT Delhi (DMS)', score: 75.80, loc: 'New Delhi, Delhi', id: '' },
      { rank: 5, name: 'IIM Calcutta', score: 75.10, loc: 'Kolkata, West Bengal', id: '' },
      { rank: 6, name: 'IIM Mumbai (NITIE)', score: 74.05, loc: 'Mumbai, Maharashtra', id: '' }
    ],
    Medical: [
      { rank: 1, name: 'AIIMS New Delhi', score: 94.46, loc: 'New Delhi, Delhi', id: '' },
      { rank: 2, name: 'PGIMER Chandigarh', score: 80.83, loc: 'Chandigarh', id: '' },
      { rank: 3, name: 'Christian Medical College (CMC)', score: 75.11, loc: 'Vellore, Tamil Nadu', id: '' },
      { rank: 4, name: 'NIMHANS Bengaluru', score: 71.92, loc: 'Bengaluru, Karnataka', id: '' },
      { rank: 5, name: 'JIPMER Puducherry', score: 70.96, loc: 'Puducherry', id: '' },
      { rank: 6, name: 'SGPGIMS Lucknow', score: 68.40, loc: 'Lucknow, Uttar Pradesh', id: '' }
    ],
    Law: [
      { rank: 1, name: 'NLSIU Bengaluru', score: 83.83, loc: 'Bengaluru, Karnataka', id: '' },
      { rank: 2, name: 'NLU Delhi', score: 77.96, loc: 'New Delhi, Delhi', id: '' },
      { rank: 3, name: 'NALSAR University of Law', score: 76.19, loc: 'Hyderabad, Telangana', id: '' },
      { rank: 4, name: 'WBNUJS Kolkata', score: 74.08, loc: 'Kolkata, West Bengal', id: '' },
      { rank: 5, name: 'Symbiosis Law School', score: 71.25, loc: 'Pune, Maharashtra', id: '' }
    ]
  },

  exams: [
    { id: 'jee', name: 'JEE Main', full: 'Joint Entrance Examination (NTA)', stream: 'Engineering', date: 'Session 1: Jan 20–24 & Jan 28, 2027 · Session 2: Apr 2–7, 2027 (verify live buffer days at jeemain.nta.nic.in)', eligibility: 'Class 12 PCM (2025, 2026, or appearing 2027)', pattern: 'CBT · 75 Qs (PCM) · 300 marks (+4 / -1)', officialUrl: 'https://jeemain.nta.nic.in/', counsellingPath: 'engineering-counselling/', icon: 'cog' },
    { id: 'jee-adv', name: 'JEE Advanced', full: 'IIT Entrance Examination', stream: 'Engineering', date: 'Conducted May/June post JEE Main results (verify jeeadv.ac.in)', eligibility: 'Top 2,50,000 qualifiers of JEE Main Paper 1', pattern: 'Paper 1 & Paper 2 CBT (3 hrs each)', officialUrl: 'https://jeeadv.ac.in/', counsellingPath: 'engineering-counselling/', icon: 'cog' },
    { id: 'neet', name: 'NEET UG', full: 'National Eligibility cum Entrance Test (NTA / MCC)', stream: 'Medical', date: '2027 exact exam dates awaiting official NTA Information Bulletin (verify at neet.nta.nic.in)', eligibility: '10+2 PCB + English, min age 17 yrs', pattern: 'Pen & Paper · 180 compulsory Qs · 720 marks', officialUrl: 'https://neet.nta.nic.in/', counsellingPath: 'neet-guidance.html', icon: 'steth' },
    { id: 'cuet-ug', name: 'CUET UG', full: 'Common University Entrance Test (DU, BHU, Central Univs)', stream: 'UG Central & Private', date: '2027 exact exam dates awaiting official NTA Information Bulletin (verify at cuet.nta.nic.in)', eligibility: '10+2 pass or appearing', pattern: 'CBT · Languages + Domain Subjects + General Test', officialUrl: 'https://exams.nta.ac.in/CUET-UG/', counsellingPath: 'cuet-ug-counselling/', icon: 'gradCap' },
    { id: 'cuet-pg', name: 'CUET PG', full: 'Central University PG Admissions', stream: 'PG & Management', date: 'Mar 2–31, 2027 (NTA 2027 calendar; verify final admit bulletin at nta.ac.in)', eligibility: 'Bachelor degree in relevant discipline', pattern: 'CBT · 75 domain/general Qs · 300 marks', officialUrl: 'https://exams.nta.ac.in/CUET-PG/', counsellingPath: 'admissions.html', icon: 'gradCap' },
    { id: 'cat', name: 'CAT', full: 'Common Admission Test (IIMs & Top B-Schools)', stream: 'Management', date: 'Conducted annually in late Nov (verify iimcat.ac.in)', eligibility: 'Bachelor degree (50% Gen / 45% reserved)', pattern: 'CBT 120 mins · VARC, DILR, QA', officialUrl: 'https://iimcat.ac.in/', counsellingPath: 'mba-admission-guidance/', icon: 'chart' },
    { id: 'xat', name: 'XAT', full: 'Xavier Aptitude Test (XLRI & 250+ B-Schools)', stream: 'Management', date: 'Typically 1st Sunday of January (verify xatonline.in)', eligibility: 'Recognized Bachelor degree (3 yrs min)', pattern: 'VALR, Decision Making, QADI + GK', officialUrl: 'https://xatonline.in/', counsellingPath: 'mba-admission-guidance/', icon: 'chart' },
    { id: 'cmat', name: 'CMAT', full: 'Common Management Admission Test (NTA)', stream: 'Management', date: 'Feb 7, 2027 (NTA 2027 calendar; verify bulletin at nta.ac.in)', eligibility: 'Graduate in any discipline', pattern: '100 Qs (QT, LR, Language, GK, Innovation)', officialUrl: 'https://exams.nta.ac.in/CMAT/', counsellingPath: 'mba-admission-guidance/', icon: 'chart' },
    { id: 'clat', name: 'CLAT', full: 'Common Law Admission Test (24 NLUs)', stream: 'Law', date: 'Conducted annually in Dec (verify consortiumofnlus.ac.in)', eligibility: '10+2 (45% UR / 40% SC-ST) for UG; LLB for LLM', pattern: '120 Qs comprehension-based · +1 / -0.25', officialUrl: 'https://consortiumofnlus.ac.in/', counsellingPath: 'admissions.html', icon: 'scale' },
    { id: 'gate', name: 'GATE', full: 'Graduate Aptitude Test in Engineering (M.Tech / PSUs)', stream: 'Engineering PG', date: 'Conducted annually in Feb (verify organizing IIT portal)', eligibility: '3rd-year or completed B.Tech / B.E. / M.Sc', pattern: '65 Qs · 100 marks (GA + Subject)', officialUrl: 'https://gate2026.iitg.ac.in/', counsellingPath: 'courses.html?level=PG', icon: 'cog' },
    { id: 'uptac', name: 'UPTAC (AKTU)', full: 'UP Technical Admission Counselling (via JEE Main / CUET)', stream: 'Engineering State', date: 'Post JEE Main results (~June–Aug; check uptac.admissions.nic.in)', eligibility: 'JEE Main rank / 10+2 PCM + UP/Open eligibility', pattern: 'Centralized online counselling for UP Govt & Private colleges', officialUrl: 'https://uptac.admissions.nic.in/', counsellingPath: 'engineering-counselling/', icon: 'building' },
    { id: 'mht-cet', name: 'MHT-CET', full: 'Maharashtra State Common Entrance Test (Engineering / Pharm)', stream: 'Engineering State', date: 'Typically Apr–May (verify cetcell.mahacet.org)', eligibility: '10+2 PCM/PCB', pattern: 'CBT · 80% Class 12 + 20% Class 11 syllabus (Maharashtra board)', officialUrl: 'https://cetcell.mahacet.org/', counsellingPath: 'state-engineering-counselling/', icon: 'cog' }
  ],

  liveForms: [
    { name: 'Bennett University', city: 'Greater Noida, Delhi NCR', streams: 'B.Tech, BBA, MBA, BA LLB, Media', eligibility: '10+2 merit / JEE / CUET / CLAT', fee: '₹1,500', feeVal: 1500, status: 'Check official 2027 cycle', officialUrl: 'https://www.bennett.edu.in/admissions/' },
    { name: 'Woxsen University', city: 'Hyderabad, Telangana', streams: 'MBA, B.Des, B.Arch, B.Tech, BBA', eligibility: '10+2 or Grad + WAT/CAT/NMAT', fee: '₹2,000', feeVal: 2000, status: 'Check official rolling round', officialUrl: 'https://woxsen.edu.in/admissions/' },
    { name: 'SRM Institute / SRM AP', city: 'Chennai & Amaravati', streams: 'B.Tech, BBA, MBA, Sciences', eligibility: '10+2 PCM (60% avg) + SRMJEEE / JEE', fee: '₹1,400', feeVal: 1400, status: 'Verify SRMJEEE phase date', officialUrl: 'https://applications.srmist.edu.in/' },
    { name: 'Graphic Era Deemed University', city: 'Dehradun, Uttarakhand', streams: 'B.Tech, BCA, BBA, MBA, BHM', eligibility: '10+2 merit / JEE / CUET', fee: '₹1,100', feeVal: 1100, status: 'Verify admission window', officialUrl: 'https://geu.ac.in/' },
    { name: 'Graphic Era Hill University', city: 'Dehradun / Bhimtal', streams: 'B.Tech, BCA, BBA, Pharmacy', eligibility: '10+2 merit / CUET', fee: '₹1,100', feeVal: 1100, status: 'Verify admission window', officialUrl: 'https://gehu.ac.in/' },
    { name: 'Alliance University', city: 'Bangalore, Karnataka', streams: 'BA LLB, MBA, B.Tech, BBA', eligibility: 'CLAT / CAT / AUSAT + PI', fee: '₹1,000 (verify)', feeVal: 1000, status: 'Rolling rounds — verify portal', officialUrl: 'https://www.alliance.edu.in/' },
    { name: 'BML Munjal University', city: 'Gurugram, Delhi NCR', streams: 'B.Tech, BBA, MBA, BA LLB', eligibility: 'JEE / CAT / CLAT + Case discussion', fee: 'Verify on portal', feeVal: 0, status: 'Check round schedule', officialUrl: 'https://www.bmu.edu.in/' },
    { name: 'IILM University', city: 'Greater Noida & Gurugram', streams: 'MBA, BBA, Law, B.Tech', eligibility: '10+2 / Grad + Interview', fee: '₹1,100', feeVal: 1100, status: 'Check round schedule', officialUrl: 'https://iilm.edu.in/' },
    { name: 'ATLAS SkillTech University', city: 'Mumbai, Maharashtra', streams: 'Design, Management, Tech', eligibility: '10+2 + Aptitude & Portfolio/PI', fee: '₹3,500', feeVal: 3500, status: 'Check admission cohort', officialUrl: 'https://atlasuniversity.edu.in/' },
    { name: 'Pearl Academy', city: 'Delhi / Mumbai / Jaipur / Bengaluru', streams: 'Fashion, Interior & Communication Design', eligibility: '10+2 + Design Aptitude Test', fee: '₹2,000', feeVal: 2000, status: 'Cycle dates on portal', officialUrl: 'https://pearlacademy.com/' },
    { name: 'SRM University Sonipat', city: 'Sonipat, Delhi NCR', streams: 'B.Tech, Law, Management', eligibility: '10+2 + SRMJEEE / CLAT / JEE', fee: '₹1,400', feeVal: 1400, status: 'Check official window', officialUrl: 'https://srmuniversity.ac.in/' },
    { name: 'Rishihood University', city: 'Sonipat, Delhi NCR', streams: 'Design, Entrepreneurship, Tech, Psychology', eligibility: '10+2 + RSAT / Interview', fee: '₹1,000', feeVal: 1000, status: 'Check scholarship round', officialUrl: 'https://rishihood.edu.in/' },
    { name: 'Karnawati University', city: 'Gandhinagar, Gujarat', streams: 'Design (UID), Law, Liberal Arts', eligibility: '10+2 + UID DAT / CLAT', fee: '₹3,000', feeVal: 3000, status: 'Check exam dates on portal', officialUrl: 'https://karnawatiuniversity.edu.in/' },
    { name: 'Lovely Professional University (LPU)', city: 'Phagwara, Punjab', streams: 'B.Tech, MBA, Pharmacy, Design', eligibility: '10+2 / LPUNEST', fee: 'Verify LPUNEST fee', feeVal: 0, status: 'Multi-phase LPUNEST schedule', officialUrl: 'https://admission.lpu.in/' },
    { name: 'Chitkara University', city: 'Chandigarh / Punjab & HP', streams: 'Engineering, Healthcare, MBA', eligibility: '10+2 / JEE / CAT', fee: 'Verify on portal', feeVal: 0, status: 'Check session notice', officialUrl: 'https://www.chitkara.edu.in/' },
    { name: 'GD Goenka University', city: 'Gurugram, Delhi NCR', streams: 'Engineering, Architecture, Hospitality', eligibility: '10+2 + Goenka Aptitude Test', fee: '₹1,100', feeVal: 1100, status: 'Rolling admissions', officialUrl: 'https://www.gdgoenkauniversity.com/' },
    { name: 'Quantum University', city: 'Roorkee, Uttarakhand', streams: 'B.Tech, MBA, BCA, Journalism', eligibility: '10+2 / Q-Care scholarship test', fee: '₹1,200', feeVal: 1200, status: 'Check current cycle', officialUrl: 'https://quantumuniversity.edu.in/' },
    { name: 'Sushant University', city: 'Gurugram, Delhi NCR', streams: 'Architecture, Design, Law, Engineering', eligibility: '10+2 + NATA / JEE / CLAT', fee: 'Verify on portal', feeVal: 0, status: 'Verify portal', officialUrl: 'https://sushantuniversity.edu.in/' },
    { name: 'SGT University', city: 'Gurugram, Delhi NCR', streams: 'Medical, Dental, Pharmacy, Engineering', eligibility: 'NEET (Med/Dental) / 10+2', fee: 'Verify on portal', feeVal: 0, status: 'Medical via MCC Deemed/Haryana', officialUrl: 'https://sgtuniversity.ac.in/' },
    { name: 'NIMS University', city: 'Jaipur, Rajasthan', streams: 'Medical, Paramedical, Engineering, Law', eligibility: 'NEET (Med) / 10+2 merit', fee: 'Verify on portal', feeVal: 0, status: 'Check university notice', officialUrl: 'https://www.nimsuniversity.org/' },
    { name: 'JK Lakshmipat University (JKLU)', city: 'Jaipur, Rajasthan', streams: 'B.Tech, B.Des, BBA', eligibility: '10+2 + Portfolio / Interaction', fee: 'Verify on portal', feeVal: 0, status: 'Check round schedule', officialUrl: 'https://jklu.edu.in/' },
    { name: 'K.R. Mangalam University', city: 'Gurugram, Delhi NCR', streams: 'Engineering, Pharmacy, Law, BBA', eligibility: '10+2 + KREE test', fee: 'Verify on portal', feeVal: 0, status: 'Check session schedule', officialUrl: 'https://www.krmangalam.edu.in/' },
    { name: 'Ganpat University', city: 'Mehsana, Gujarat & Goa', streams: 'Engineering, Pharmacy, Management, IT', eligibility: '10+2 / GUJCET / ACPC', fee: 'Verify on portal', feeVal: 0, status: 'Check ACPC & direct window', officialUrl: 'https://www.ganpatuniversity.ac.in/' },
    { name: 'Amity University Mohali', city: 'Mohali, Punjab', streams: 'B.Tech, MBA, Law, Journalism', eligibility: '10+2 / Interview', fee: 'Verify on portal', feeVal: 0, status: 'Check round deadline', officialUrl: 'https://www.amity.edu/mohali/' },
    { name: 'Doon Business School (DBS)', city: 'Dehradun, Uttarakhand', streams: 'PGDM, MBA, BBA, B.Com', eligibility: 'CAT / MAT / CMAT + GD-PI', fee: 'Verify on portal', feeVal: 0, status: 'Check PGDM round', officialUrl: 'https://www.doonbusinessschool.com/' },
    { name: 'Universal AI University', city: 'Karjat, Mumbai', streams: 'AI, Management, Liberal Arts', eligibility: '10+2 / UBSAT / CAT', fee: 'Verify on portal', feeVal: 0, status: 'Check round dates', officialUrl: 'https://www.universalai.in/' },
    { name: 'Galgotias University', city: 'Greater Noida, Delhi NCR', streams: 'B.Tech, BCA, Law, Pharmacy', eligibility: '10+2 merit / CUET / JEE', fee: 'Verify on portal', feeVal: 0, status: 'Check university portal', officialUrl: 'https://www.galgotiasuniversity.edu.in/' }
  ],

  onlineUniversities: [
    { name: 'NMIMS Global (CDOE)', city: 'Mumbai', programs: 3, specs: 8, courses: ['BBA', 'B.Com', 'MBA'], fee: 'Reg. ₹1,200 · verify semester fee', level: 'UG & PG', totalFeeNote: 'Check current semester fee on online.nmims.edu', examMode: 'Online Proctored / Exam Centres (verify notice)', officialUrl: 'https://online.nmims.edu/' },
    { name: 'Manipal Academy of Higher Education (MAHE)', city: 'Manipal', programs: 5, specs: 14, courses: ['MBA', 'M.Sc'], fee: 'Reg. ₹100 · verify tuition', level: 'PG', totalFeeNote: 'Approx. ₹2.6L–₹2.8L total MBA (check online.manipal.edu)', examMode: 'Online remote-proctored', officialUrl: 'https://www.onlinemanipal.com/' },
    { name: 'Jain (Deemed-to-be) University Online', city: 'Bangalore', programs: 6, specs: 31, courses: ['B.Com', 'BBA', 'M.Com', 'MBA'], fee: 'Reg. ₹2,500 · verify tuition', level: 'UG & PG', totalFeeNote: 'Check semester schedule at onlinejain.com', examMode: 'Online proctored', officialUrl: 'https://onlinejain.com/' },
    { name: 'Amity University Online', city: 'Noida', programs: 9, specs: 28, courses: ['BCA', 'BBA', 'B.Com', 'MBA'], fee: 'Verify reg. fee', level: 'UG & PG', totalFeeNote: 'Check exact semester tuition on amityonline.com', examMode: 'Online proctored', officialUrl: 'https://amityonline.com/' },
    { name: 'Manipal University Jaipur (MUJ Online)', city: 'Jaipur', programs: 8, specs: 22, courses: ['BBA', 'BCA', 'B.Com', 'MBA'], fee: 'Reg. ₹600 · verify tuition', level: 'UG & PG', totalFeeNote: 'Approx. ₹1.35L–₹1.75L total (verify current batch)', examMode: 'Online remote-proctored', officialUrl: 'https://www.onlinemanipal.com/' },
    { name: 'Dr. D. Y. Patil Vidyapeeth Online (DPU-COL)', city: 'Pune', programs: 3, specs: 22, courses: ['BBA', 'MBA', 'Certificate'], fee: 'Verify reg. fee', level: 'UG & PG', totalFeeNote: 'Check semester fee on dpuonline.com', examMode: 'Online proctored', officialUrl: 'https://dpuonline.com/' },
    { name: 'Chandigarh University Online', city: 'Punjab', programs: 8, specs: 18, courses: ['BA', 'BBA', 'BCA', 'MBA'], fee: 'Reg. ₹500 · verify tuition', level: 'UG & PG', totalFeeNote: 'Check onlinecu.in fee table', examMode: 'Online proctored', officialUrl: 'https://www.onlinecu.in/' },
    { name: 'LPU Online (Lovely Professional University)', city: 'Phagwara, Punjab', programs: 7, specs: 18, courses: ['BA', 'BCA', 'MBA', 'MCA'], fee: 'Reg. ₹600 · verify tuition', level: 'UG & PG', totalFeeNote: 'Check lpuonline.com current fee', examMode: 'Online proctored', officialUrl: 'https://www.lpuonline.com/' },
    { name: 'Amrita Ahead (Amrita Vishwa Vidyapeetham)', city: 'Coimbatore', programs: 7, specs: 14, courses: ['B.Com', 'BBA', 'BCA', 'MBA'], fee: 'Verify on portal', level: 'UG & PG', totalFeeNote: 'Check amrita.edu/ahead', examMode: 'Online proctored', officialUrl: 'https://www.amrita.edu/ahead/' },
    { name: 'Uttaranchal University Online', city: 'Dehradun', programs: 5, specs: 11, courses: ['BA', 'BBA', 'BCA', 'MBA'], fee: 'Verify on portal', level: 'UG & PG', totalFeeNote: 'Check onlineuu.in fee structure', examMode: 'Online proctored', officialUrl: 'https://www.onlineuu.in/' },
    { name: 'UPES Online (ON)', city: 'Dehradun', programs: 3, specs: 18, courses: ['BBA', 'BCA', 'MBA'], fee: 'Verify on portal', level: 'UG & PG', totalFeeNote: 'Check upes.ac.in/online', examMode: 'Online proctored', officialUrl: 'https://www.upes.ac.in/online' },
    { name: 'Shoolini University Online', city: 'Solan, HP', programs: 4, specs: 19, courses: ['MBA', 'BBA', 'BA'], fee: 'Reg. ₹500 · verify tuition', level: 'UG & PG', totalFeeNote: 'Check shooliniuniversity.com/online', examMode: 'Online proctored', officialUrl: 'https://shooliniuniversity.com/' },
    { name: 'Vignan Online', city: 'Guntur, AP', programs: 4, specs: 13, courses: ['BBA', 'BCA', 'MCA', 'MBA'], fee: 'Reg. ₹2,500 · verify tuition', level: 'UG & PG', totalFeeNote: 'Check vignanonline.com', examMode: 'Online proctored', officialUrl: 'https://vignanonline.com/' },
    { name: 'GLA University Online', city: 'Mathura, UP', programs: 7, specs: 16, courses: ['BBA', 'BCA', 'B.Com', 'MBA'], fee: 'Reg. ₹1,000 · verify tuition', level: 'UG & PG', totalFeeNote: 'Check online.gla.ac.in', examMode: 'Online proctored', officialUrl: 'https://online.gla.ac.in/' },
    { name: 'Kurukshetra University (CDOE)', city: 'Kurukshetra, Haryana', programs: 7, specs: 13, courses: ['BA', 'B.Com', 'BBA'], fee: 'Reg. ₹1,000 · verify tuition', level: 'UG', totalFeeNote: 'Check kuk.ac.in DEB list', examMode: 'University schedule', officialUrl: 'https://www.kuk.ac.in/' },
    { name: 'Andhra University Online', city: 'Visakhapatnam', programs: 3, specs: 7, courses: ['MBA', 'MCA', 'MA'], fee: 'Reg. ₹1,000 · verify tuition', level: 'PG', totalFeeNote: 'Check andhrauniversity.edu.in', examMode: 'University schedule', officialUrl: 'https://www.andhrauniversity.edu.in/' },
    { name: 'Maharishi Markandeshwar University Online', city: 'Mullana, Haryana', programs: 6, specs: 14, courses: ['BBA', 'BCA', 'B.Com Hons'], fee: 'Reg. ₹500 · verify tuition', level: 'UG', totalFeeNote: 'Check mmumullana.org', examMode: 'Online / University exam', officialUrl: 'https://www.mmumullana.org/' }
  ],

  neetCutoffs: [
    { institute: 'AIIMS New Delhi', scope: 'All India', est: 1956, quota: 'AIQ', course: 'MBBS', category: 'GEN', r1: '47', r2: '—', r3: '—', fees: '₹5,856', bond: 'No Bond', stipend: '₹26,300/mo' },
    { institute: 'Maulana Azad Medical College (MAMC), New Delhi', scope: 'All India', est: 1959, quota: 'DU Quota', course: 'MBBS', category: 'GEN', r1: '145', r2: '162', r3: '—', fees: '₹15,450', bond: 'No Bond', stipend: '₹26,300/mo' },
    { institute: 'AIIMS Jodhpur', scope: 'All India', est: 2012, quota: 'AIQ', course: 'MBBS', category: 'GEN', r1: '374', r2: '412', r3: '—', fees: '₹5,856', bond: 'No Bond', stipend: '₹26,300/mo' },
    { institute: 'AIIMS Bhopal', scope: 'All India', est: 2012, quota: 'AIQ', course: 'MBBS', category: 'OBC', r1: '1,120', r2: '1,245', r3: '—', fees: '₹5,856', bond: 'No Bond', stipend: '₹26,300/mo' },
    { institute: 'University College of Medical Sciences (UCMS), Delhi', scope: 'All India', est: 1971, quota: 'DU Quota', course: 'MBBS', category: 'GEN', r1: '559', r2: '608', r3: '—', fees: '₹30,500', bond: 'No Bond', stipend: '₹26,300/mo' },
    { institute: 'Armed Forces Medical College (AFMC), Pune', scope: 'All India', est: 1948, quota: 'AFMC', course: 'MBBS', category: 'GEN', r1: 'Qualified + ToELR', r2: '—', r3: '—', fees: 'Subsidized', bond: 'Service Bond', stipend: 'Cadet Allowance' },
    { institute: 'IMS-BHU, Varanasi', scope: 'All India', est: 1960, quota: 'AIQ', course: 'MBBS', category: 'OBC', r1: '1,685', r2: '1,840', r3: '—', fees: '₹29,820', bond: 'No Bond', stipend: '₹23,500/mo' },
    { institute: 'Amrita School of Medicine, Kochi', scope: 'All India', est: 2002, quota: 'MNG', course: 'MBBS', category: 'GEN', r1: '68,420', r2: '79,110', r3: '85,200', fees: '₹19,00,000/yr', bond: 'No Bond', stipend: '₹15,000/mo' },
    { institute: 'Kasturba Medical College (KMC), Manipal', scope: 'All India', est: 1953, quota: 'NRI', course: 'MBBS', category: 'GEN', r1: '1,42,500', r2: '1,88,200', r3: '2,10,400', fees: '$50,000/yr', bond: 'No Bond', stipend: '₹22,000/mo' },
    { institute: 'ESI-PGIMSR & Medical College, Basaidarapur', scope: 'All India', est: 2016, quota: 'ESI/IP', course: 'MBBS', category: 'OBC', r1: '14,200', r2: '16,540', r3: '18,120', fees: '₹24,000/yr', bond: '1 yr / ₹5L', stipend: '₹26,300/mo' },
    { institute: 'Government Medical College & Hospital, Chandigarh', scope: 'State', est: 1991, quota: 'Govt Quota', course: 'MBBS', category: 'GEN', r1: '612', r2: '745', r3: '—', fees: '₹25,000/yr', bond: 'No Bond', stipend: '₹21,000/mo' },
    { institute: 'Government Medical College, Patiala', scope: 'State', est: 1953, quota: 'Govt Quota', course: 'MBBS', category: 'GEN', r1: '6,840', r2: '8,110', r3: '9,250', fees: '₹78,000/yr', bond: 'No Bond', stipend: '₹15,000/mo' },
    { institute: 'King George’s Medical University (KGMU), Lucknow', scope: 'State', est: 1905, quota: 'Govt Quota', course: 'MBBS', category: 'GEN', r1: '2,140', r2: '2,490', r3: '—', fees: '₹54,900/yr', bond: '2 yr / ₹10L', stipend: '₹12,000/mo' },
    { institute: 'Autonomous State Medical College (ASMC), Etah', scope: 'State', est: 2021, quota: 'Govt Quota', course: 'MBBS', category: 'OBC', r1: '16,850', r2: '19,420', r3: '21,150', fees: '₹36,000/yr', bond: '2 yr / ₹10L', stipend: '₹12,000/mo' },
    { institute: 'Autonomous State Medical College (ASMC), Pratapgarh', scope: 'State', est: 2021, quota: 'Govt Quota', course: 'MBBS', category: 'SC', r1: '89,400', r2: '98,650', r3: '1,05,200', fees: '₹36,000/yr', bond: '2 yr / ₹10L', stipend: '₹12,000/mo' },
    { institute: 'SMS Medical College, Jaipur', scope: 'State', est: 1947, quota: 'Govt Quota', course: 'MBBS', category: 'GEN', r1: '1,820', r2: '2,150', r3: '—', fees: '₹62,400/yr', bond: '2 yr / ₹5L', stipend: '₹16,000/mo' },
    { institute: 'Bangalore Medical College & Research Institute (BMCRI)', scope: 'State', est: 1955, quota: 'Govt Quota', course: 'MBBS', category: 'GEN', r1: '2,410', r2: '2,980', r3: '3,340', fees: '₹64,350/yr', bond: '1 yr Rural', stipend: '₹30,000/mo' },
    { institute: 'Dr. Baba Saheb Ambedkar Medical College, Delhi', scope: 'State', est: 2016, quota: 'IPU Quota', course: 'MBBS', category: 'GEN', r1: '1,890', r2: '2,140', r3: '2,320', fees: '₹99,000/yr', bond: 'No Bond', stipend: '₹26,300/mo' }
  ],

  studyAbroad: {
    featured: [
        {
              "slug": "canada",
              "name": "Canada",
              "region": "North America",
              "badge": "Top Guide",
              "highlight": "World-class education in a safe, multicultural environment.",
              "img": "assets/img/countries/canada.jpg"
        },
        {
              "slug": "usa",
              "name": "USA",
              "region": "North America",
              "badge": "Most Popular",
              "highlight": "Unleash your potential in the land of innovation.",
              "img": "assets/img/countries/us.jpg"
        },
        {
              "slug": "uk",
              "name": "United Kingdom",
              "region": "Europe",
              "badge": "Top Guide",
              "highlight": "Study at iconic institutions with global recognition.",
              "img": "assets/img/countries/uk.jpg"
        },
        {
              "slug": "australia",
              "name": "Australia",
              "region": "Oceania",
              "badge": "Top Choice",
              "highlight": "A sunny study destination with strong global rankings.",
              "img": "assets/img/countries/australia.jpg"
        },
        {
              "slug": "germany",
              "name": "Germany",
              "region": "Europe",
              "badge": "Top Guide",
              "highlight": "Engineering excellence with low tuition fees.",
              "img": "assets/img/countries/germany.jpg"
        },
        {
              "slug": "new-zealand",
              "name": "New Zealand",
              "region": "Oceania",
              "badge": "OCEANIA",
              "highlight": "Adventure and excellence in a stunning landscape.",
              "img": "assets/img/countries/newzealand.jpg"
        },
        {
              "slug": "france",
              "name": "France",
              "region": "Europe",
              "badge": "EUROPE",
              "highlight": "Creative learning in a world-famous cultural destination.",
              "img": "assets/img/countries/france.jpg"
        },
        {
              "slug": "singapore",
              "name": "Singapore",
              "region": "Asia",
              "badge": "ASIA",
              "highlight": "Singapore blends high-quality education with strong business connections, safe campuses and global career opportunities.",
              "img": "assets/img/countries/singapore.jpg"
        }
  ],
    allRegions: [
        {
              "slug": "canada",
              "name": "Canada",
              "region": "North America",
              "img": "assets/img/countries/canada.jpg",
              "featured": true,
              "badge": "Top Guide",
              "highlight": "World-class education in a safe, multicultural environment.",
              "tagline": "World-class education in a safe, multicultural environment.",
              "universities": "90+",
              "permit": "3 Years"
        },
        {
              "slug": "usa",
              "name": "USA",
              "region": "North America",
              "img": "assets/img/countries/us.jpg",
              "featured": true,
              "badge": "Most Popular",
              "highlight": "Unleash your potential in the land of innovation.",
              "tagline": "Unleash your potential in the land of innovation.",
              "universities": "120+",
              "permit": "12-36 Months"
        },
        {
              "slug": "uk",
              "name": "United Kingdom",
              "region": "Europe",
              "img": "assets/img/countries/uk.jpg",
              "featured": true,
              "badge": "Top Guide",
              "highlight": "Study at iconic institutions with global recognition.",
              "tagline": "Study at iconic institutions with global recognition.",
              "universities": "80+",
              "permit": "2 Years"
        },
        {
              "slug": "australia",
              "name": "Australia",
              "region": "Oceania",
              "img": "assets/img/countries/australia.jpg",
              "featured": true,
              "badge": "Top Choice",
              "highlight": "A sunny study destination with strong global rankings.",
              "tagline": "A sunny study destination with strong global rankings.",
              "universities": "75+",
              "permit": "2-3 Years"
        },
        {
              "slug": "germany",
              "name": "Germany",
              "region": "Europe",
              "img": "assets/img/countries/germany.jpg",
              "featured": true,
              "badge": "Top Guide",
              "highlight": "Engineering excellence with low tuition fees.",
              "tagline": "Engineering excellence with low tuition fees.",
              "universities": "65+",
              "permit": "18 Months"
        },
        {
              "slug": "new-zealand",
              "name": "New Zealand",
              "region": "Oceania",
              "img": "assets/img/countries/newzealand.jpg",
              "featured": false,
              "badge": "OCEANIA",
              "highlight": "Adventure and excellence in a stunning landscape.",
              "tagline": "Adventure and excellence in a stunning landscape.",
              "universities": "8+",
              "permit": "3 Years"
        },
        {
              "slug": "uae",
              "name": "UAE",
              "region": "Asia",
              "img": "assets/img/countries/uae.jpg",
              "featured": false,
              "badge": "ASIA",
              "highlight": "Modern campuses in a global business hub.",
              "tagline": "Modern campuses in a global business hub.",
              "universities": "15+",
              "permit": "2 Years"
        },
        {
              "slug": "france",
              "name": "France",
              "region": "Europe",
              "img": "assets/img/countries/france.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Creative learning in a world-famous cultural destination.",
              "tagline": "Creative learning in a world-famous cultural destination.",
              "universities": "55+",
              "permit": "1 Year"
        },
        {
              "slug": "netherlands",
              "name": "Netherlands",
              "region": "Europe",
              "img": "assets/img/countries/netherlands.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "English-friendly education in a progressive country.",
              "tagline": "English-friendly education in a progressive country.",
              "universities": "13+",
              "permit": "1 Year"
        },
        {
              "slug": "switzerland",
              "name": "Switzerland",
              "region": "Europe",
              "img": "assets/img/countries/switzerland.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Premium education in the heart of Europe.",
              "tagline": "Premium education in the heart of Europe.",
              "universities": "12+",
              "permit": "1 Year"
        },
        {
              "slug": "ireland",
              "name": "Ireland",
              "region": "Europe",
              "img": "assets/img/countries/ireland.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Ireland combines high-quality education with a friendly English-speaking community and strong tech industry links.",
              "tagline": "Ireland combines high-quality education with a friendly English-speaking community and strong tech industry links.",
              "universities": "7+",
              "permit": "2 Years"
        },
        {
              "slug": "sweden",
              "name": "Sweden",
              "region": "Europe",
              "img": "assets/img/countries/sweden.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Sweden is recognized for innovation, sustainable technology, and strong support for English-speaking international students.",
              "tagline": "Sweden is recognized for innovation, sustainable technology, and strong support for English-speaking international students.",
              "universities": "14+",
              "permit": "2 Years"
        },
        {
              "slug": "finland",
              "name": "Finland",
              "region": "Europe",
              "img": "assets/img/countries/finland.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Finland offers world-leading education methods, a high standard of living, and strong support for student wellbeing.",
              "tagline": "Finland offers world-leading education methods, a high standard of living, and strong support for student wellbeing.",
              "universities": "13+",
              "permit": "2 Years"
        },
        {
              "slug": "singapore",
              "name": "Singapore",
              "region": "Asia",
              "img": "assets/img/countries/singapore.jpg",
              "featured": false,
              "badge": "ASIA",
              "highlight": "Singapore blends high-quality education with strong business connections, safe campuses and global career opportunities.",
              "tagline": "Singapore blends high-quality education with strong business connections, safe campuses and global career opportunities.",
              "universities": "6+",
              "permit": "1 Year"
        },
        {
              "slug": "cyprus",
              "name": "Cyprus",
              "region": "Europe",
              "img": "assets/img/countries/cyprus.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Cyprus provides affordable English-medium programs in a Mediterranean study destination with a relaxed island lifestyle.",
              "tagline": "Cyprus provides affordable English-medium programs in a Mediterranean study destination with a relaxed island lifestyle.",
              "universities": "4+",
              "permit": "1 Year"
        },
        {
              "slug": "japan",
              "name": "Japan",
              "region": "Asia",
              "img": "assets/img/countries/japan.jpg",
              "featured": false,
              "badge": "ASIA",
              "highlight": "Japan blends traditional culture with cutting-edge technology and a strong reputation in engineering, business and design.",
              "tagline": "Japan blends traditional culture with cutting-edge technology and a strong reputation in engineering, business and design.",
              "universities": "100+",
              "permit": "1 Year"
        },
        {
              "slug": "south-korea",
              "name": "South Korea",
              "region": "Asia",
              "img": "assets/img/countries/southkorea.jpg",
              "featured": false,
              "badge": "ASIA",
              "highlight": "South Korea is a hub for technology, design and innovation, offering strong industry links and a dynamic student culture.",
              "tagline": "South Korea is a hub for technology, design and innovation, offering strong industry links and a dynamic student culture.",
              "universities": "50+",
              "permit": "1 Year"
        },
        {
              "slug": "latvia",
              "name": "Latvia",
              "region": "Europe",
              "img": "assets/img/countries/latvia.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Latvia offers affordable English-medium degrees in a historic Baltic setting with growing research and technology programs.",
              "tagline": "Latvia offers affordable English-medium degrees in a historic Baltic setting with growing research and technology programs.",
              "universities": "5+",
              "permit": "1 Year"
        },
        {
              "slug": "malta",
              "name": "Malta",
              "region": "Europe",
              "img": "assets/img/countries/malta.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Malta is a fast-growing study destination with English-medium programs, Mediterranean climate, and affordable living.",
              "tagline": "Malta is a fast-growing study destination with English-medium programs, Mediterranean climate, and affordable living.",
              "universities": "3+",
              "permit": "1 Year"
        },
        {
              "slug": "denmark",
              "name": "Denmark",
              "region": "Europe",
              "img": "assets/img/countries/denmark.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Denmark is known for creative learning, sustainability, and strong English-language programs in welcoming cities.",
              "tagline": "Denmark is known for creative learning, sustainability, and strong English-language programs in welcoming cities.",
              "universities": "8+",
              "permit": "2 Years"
        },
        {
              "slug": "turkey",
              "name": "Turkey",
              "region": "Europe",
              "img": "assets/img/countries/turkey.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Turkey offers affordable international education with strong medicine, engineering and business programs in historic city settings.",
              "tagline": "Turkey offers affordable international education with strong medicine, engineering and business programs in historic city settings.",
              "universities": "200+",
              "permit": "1 Year"
        },
        {
              "slug": "czech-republic",
              "name": "Czech Republic",
              "region": "Europe",
              "img": "assets/img/countries/czech.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "The Czech Republic delivers affordable, high-quality education in historic cities with strong programs in engineering, medicine and business.",
              "tagline": "The Czech Republic delivers affordable, high-quality education in historic cities with strong programs in engineering, medicine and business.",
              "universities": "26+",
              "permit": "1 Year"
        },
        {
              "slug": "spain",
              "name": "Spain",
              "region": "Europe",
              "img": "assets/img/countries/spain.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Spain offers vibrant city campuses, affordable living and programs strong in business, hospitality, and the arts.",
              "tagline": "Spain offers vibrant city campuses, affordable living and programs strong in business, hospitality, and the arts.",
              "universities": "80+",
              "permit": "1 Year"
        },
        {
              "slug": "hungary",
              "name": "Hungary",
              "region": "Europe",
              "img": "assets/img/countries/hungary.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Hungary provides affordable, internationally recognized programs with strong medical and technical education offerings.",
              "tagline": "Hungary provides affordable, internationally recognized programs with strong medical and technical education offerings.",
              "universities": "18+",
              "permit": "1 Year"
        },
        {
              "slug": "italy",
              "name": "Italy",
              "region": "Europe",
              "img": "assets/img/countries/italy.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Italy combines world-renowned arts and design education with historic campuses and modern international degree programs.",
              "tagline": "Italy combines world-renowned arts and design education with historic campuses and modern international degree programs.",
              "universities": "90+",
              "permit": "1 Year"
        },
        {
              "slug": "lithuania",
              "name": "Lithuania",
              "region": "Europe",
              "img": "assets/img/countries/lithuania.jpg",
              "featured": false,
              "badge": "EUROPE",
              "highlight": "Lithuania offers affordable international education in a growing Baltic hub with strong modern university programs.",
              "tagline": "Lithuania offers affordable international education in a growing Baltic hub with strong modern university programs.",
              "universities": "14+",
              "permit": "1 Year"
        },
        {
              "slug": "malaysia",
              "name": "Malaysia",
              "region": "Asia",
              "img": "assets/img/countries/malaysia.jpg",
              "featured": false,
              "badge": "ASIA",
              "highlight": "Malaysia provides value-for-money education in a multicultural environment, with growing international partnerships.",
              "tagline": "Malaysia provides value-for-money education in a multicultural environment, with growing international partnerships.",
              "universities": "20+",
              "permit": "1 Year"
        },
        {
              "slug": "mauritius",
              "name": "Mauritius",
              "region": "Africa",
              "img": "assets/img/countries/mauritius.jpg",
              "featured": false,
              "badge": "AFRICA",
              "highlight": "Mauritius offers an island study experience with international programs, English-medium education and a relaxed lifestyle.",
              "tagline": "Mauritius offers an island study experience with international programs, English-medium education and a relaxed lifestyle.",
              "universities": "3+",
              "permit": "1 Year"
        },
        {
              "slug": "europe",
              "name": "Europe",
              "region": "Europe",
              "img": "assets/img/countries/europe.avif",
              "featured": true,
              "badge": "EUROPE",
              "highlight": "Discover broad academic choice across historic and modern campuses.",
              "tagline": "Discover broad academic choice across historic and modern campuses.",
              "universities": "500+",
              "permit": "1-2 Years"
        },
        {
              "slug": "asia",
              "name": "Asia",
              "region": "Asia",
              "img": "assets/img/countries/asia.jpg",
              "featured": false,
              "badge": "ASIA",
              "highlight": "Study in the fastest-growing education region in the world.",
              "tagline": "Study in the fastest-growing education region in the world.",
              "universities": "1000+",
              "permit": "1-2 Years"
        }
  ]
  },

  services: {
    govPricing: [
      { group: 'Engineering', title: 'JoSAA Counselling', price: '₹15,000', desc: 'IITs, NITs, IIITs & GFTIs choice filling & mock round strategy (does not guarantee seat allotment).' },
      { group: 'Engineering', title: 'CSAB Special Rounds', price: '₹5,000', desc: 'Vacant seat targeting in NIT+ system after JoSAA based on historical closing ranks.' },
      { group: 'Engineering', title: 'AKTU (UPTAC) Counselling', price: '₹5,000', desc: 'UP government & top private engineering college preference order & round tracking.' },
      { group: 'Engineering', title: 'MHT-CET Maharashtra', price: '₹5,000', desc: 'CAP round preference order & document prep for Mumbai & Pune colleges.' },
      { group: 'Engineering', title: 'KCET Karnataka', price: '₹5,000', desc: 'Bangalore & Karnataka engineering merit option entry guidance.' },
      { group: 'Engineering', title: 'REAP Rajasthan', price: '₹5,000', desc: 'State engineering counselling & branch shortlisting support.' },
      { group: 'Engineering', title: 'HSTES Haryana', price: '₹5,000', desc: 'Haryana & Delhi NCR state engineering seat counselling assistance.' },
      { group: 'UG Central/State', title: 'CUET UG Counselling', price: '₹20,000', desc: 'Central university preference mapping & portal tracking.' },
      { group: 'UG Central/State', title: 'DU CSAS Portal', price: '₹25,000', desc: 'Delhi University college-course matrix & simulated rank upgrade strategy.' },
      { group: 'UG Central/State', title: 'IPU Delhi Counselling', price: '₹20,000', desc: 'GGSIPU B.Tech, BBA, BCA, BJMC & Law round support.' },
      { group: 'UG Central/State', title: 'Other State UG Counselling', price: '₹15,000', desc: 'State-level central merit admissions guidance across India.' },
      { group: 'Medical', title: 'MCC All India NEET', price: '₹30,000', desc: 'AIQ 15%, AIIMS, JIPMER, Deemed, DU & IPU choice preference & forfeiture-risk awareness.' },
      { group: 'Medical', title: 'UP State NEET Counselling', price: '₹25,000', desc: 'UPDGME Government & Private medical college choice filling.' },
      { group: 'Medical', title: 'Rajasthan State NEET', price: '₹25,000', desc: 'RUHS medical & dental merit/management round tracking.' },
      { group: 'Medical', title: 'Karnataka State NEET', price: '₹25,000', desc: 'KEA Karnataka open & private medical seat counselling guidance.' },
      { group: 'MBA', title: 'State CET MBA Counselling', price: '₹15,000', desc: 'MAH-MBA-CET, UPCET & state MBA/PGDM CAP round assistance.' },
      { group: 'MBA', title: 'MBA Direct & Profile Support', price: '₹15,000', desc: 'Guided B-school application shortlisting & interview readiness.' }
    ],
    quotaStreams: [
      { stream: 'Engineering', scope: 'Institutional & Lateral Entry Advisory' },
      { stream: 'Medical', scope: 'MCC Deemed, State Management & NRI Quota Eligibility' },
      { stream: 'Management & MBA', scope: 'Institute-Level Seat Guidelines & Fee Verification' },
      { stream: 'Computer Applications', scope: 'BCA / MCA Direct & Merit Eligibility Review' },
      { stream: 'Pharmacy', scope: 'B.Pharm / D.Pharm Direct & State Counselling Support' },
      { stream: 'Law', scope: 'CLAT / Direct LLB Institutional Seat Rules' },
      { stream: 'Architecture', scope: 'NATA Eligibility & Institutional Intake Guidance' },
      { stream: 'Design & Arts', scope: 'Portfolio & Direct Application Guidance' }
    ],
    premiumPricing: [
      { title: 'Personal Admission Manager', price: '₹25,000', unit: 'complete cycle', desc: 'Dedicated counsellor managing shortlisting, forms, deadlines & documentation checklists.' },
      { title: 'SOP Drafting', price: '₹5,000', unit: 'per SOP', desc: 'Tailored Statement of Purpose aligned with Indian & global university selection criteria.' },
      { title: 'LOR Drafting', price: '₹2,500', unit: 'per LOR', desc: 'Structured Letter of Recommendation outlines for academic or employer referees.' },
      { title: 'Resume Building', price: '₹2,500', unit: 'complete CV', desc: 'ATS-readable academic & MBA/MS admissions CV highlighting projects & internships.' },
      { title: 'Interview Preparation', price: '₹5,000', unit: 'per session', desc: '1-on-1 mock PI / GD sessions with structured feedback.' },
      { title: 'Study Abroad Profile Evaluation', price: '₹2,500', unit: 'full report', desc: 'Shortlist tier mapping (Ambitious, Target, Safe), budget estimate & test requirements.' }
    ]
  },

  team: [
    { name: 'Vishal Bhalla', role: 'Senior Admission Counselor', bio: 'Strategic guidance, institutional partnerships & senior admission mentorship. (Detailed credentials pending profile update)' },
    { name: 'Manish', role: 'Academic & Career Counselor', bio: 'UG/PG engineering & management course shortlisting. (Full surname & credentials pending profile update)' },
    { name: 'Ravi Kumar Singh', role: 'Counselling Operations Lead', bio: 'Counselling workflow tracking & document verification readiness.' },
    { name: 'Shishir Chakravarti', role: 'Institutional Liaison Advisor', bio: 'North India university coordination & campus admission updates.' },
    { name: 'Pulkit Oberoi', role: 'Senior Admission Advisor', bio: 'Academic profile mapping, direct admissions & fee comparison support.' },
    { name: 'Priyanka Bhandari', role: 'Study Abroad Counselor', bio: 'International university shortlisting, SOP strategy & visa checklist guidance.' },
    { name: 'Sonal', role: 'UG Admissions Counselor', bio: 'CUET & private university application support. (Full surname & credentials pending profile update)' },
    { name: 'Dev Chitransh', role: 'Head of Content & Editorial Research', bio: 'Exam cutoff analysis, counselling rule explainers & official notice verification.' },
    { name: 'Manjeet Singh Sodhi', role: 'Head of Platform Development', bio: 'College comparison tools, NEET cutoff explorer & web architecture.' },
    { name: 'Niharika', role: 'HR & Quality Lead', bio: 'Counsellor training & service quality standards. (Full surname & credentials pending profile update)' },
    { name: 'Mansi', role: 'Finance & Transparency Lead', bio: 'Billing clarity, fee verification & refund desk operations. (Full surname & credentials pending profile update)' }
  ],

  testimonials: [
    { name: 'Sneha Reddy', course: 'BCA Admission Guidance', date: '2025 Cycle', quote: 'Admission-360 helped me compare private universities for BCA and keep track of application deadlines without guesswork.' },
    { name: 'Arjun Mehta', course: 'M.Tech PG Guidance', date: '2025 Cycle', quote: 'The counsellors gave transparent clarity on tuition vs hostel fees and helped organize my PG admission documents smoothly.' },
    { name: 'Ishita Gupta', course: 'B.Des & Design Entrance Prep', date: '2025 Cycle', quote: 'Portfolio feedback and clear timeline planning kept my preparation structured throughout the design admission season.' },
    { name: 'Aditya Singh', course: 'Class 12 UG Guidance', date: '2025 Cycle', quote: 'Clear explanation of eligibility and parallel university deadlines saved weeks of confusion after board exams.' },
    { name: 'Kavya Nair', course: 'B.Tech JoSAA & Backup Planning', date: '2025 Cycle', quote: 'Pairing JoSAA choice filling with a realistic private-university backup plan helped our family decide calmly.' },
    { name: 'Rohan Das', course: 'CUET / DU CSAS Guidance', date: '2025 Cycle', quote: 'DU CSAS preference ordering felt overwhelming until the team helped organize courses by realistic score tiers.' }
  ],

  blogs: [
    {
      slug: 'college-admission-after-12th-guide',
      cat: 'Admission Guide',
      title: 'Confused About College Admission After 12th? Start With These 5 Decisions',
      date: 'March 5, 2026',
      updated: 'December 2026',
      read: '6 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1680084521816-cc1ad0433ceb?w=700&q=75&auto=format&fit=crop',
      summary: 'A step-by-step framework for Class 12 students and parents: stream fit, UGC/AICTE recognition checks, total 4-year cost calculation, entrance vs merit tracks, and backup timelines.'
    },
    {
      slug: 'engineering-cutoff-analysis-josaa-uptac',
      cat: 'Cutoff Analysis',
      title: 'JoSAA, CSAB & UPTAC Cutoff Analysis: How Choice Filling Works Across Rounds',
      date: 'March 1, 2026',
      updated: 'December 2026',
      read: '7 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1640456516695-7c017212c3e8?w=700&q=75&auto=format&fit=crop',
      summary: 'Why Round 1 closing ranks mislead applicants, how Freeze/Float/Slide rules work, and how to balance aspirational vs safe branches.'
    },
    {
      slug: 'jee-main-neet-counselling-documents-updates',
      cat: 'Counselling Updates',
      title: 'JEE Main & NEET Counselling Document Checklist: Avoid Verification Rejections',
      date: 'February 28, 2026',
      updated: 'December 2026',
      read: '6 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1686624386665-4cd01b96d0f6?w=700&q=75&auto=format&fit=crop',
      summary: 'Exact document verification checklist for JoSAA, UPTAC, and MCC NEET UG — including category certificate cut-off rules, migration, gap affidavit, and scan specs.'
    },
    {
      slug: 'college-application-forms-deadlines-guide',
      cat: 'Admission Deadlines',
      title: 'Private University Admission Forms & Early Scholarships: What to Verify Before Applying',
      date: 'February 25, 2026',
      updated: 'December 2026',
      read: '5 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1758270705067-0d7edee57af0?w=700&q=75&auto=format&fit=crop',
      summary: 'How to track private university form windows alongside central exams without overpaying application fees or missing UGC refund timelines.'
    },
    {
      slug: 'how-to-compare-colleges-beyond-placements',
      cat: 'University Comparison',
      title: 'Choosing a College? Compare Total Fees & Recognition, Not Just Highest Packages',
      date: 'February 20, 2026',
      updated: 'December 2026',
      read: '7 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?w=700&q=75&auto=format&fit=crop',
      summary: 'How Indian families should verify UGC/AICTE/NIRF disclosures, separate median from highest CTC, and calculate 4-year tuition + hostel + exam charges.'
    },
    {
      slug: 'neet-ug-counselling-round-strategy-mcc-state',
      cat: 'Round Strategy',
      title: 'NEET UG Counselling Process: MCC 15% AIQ vs 85% State Quota & Security Deposit Rules',
      date: 'February 15, 2026',
      updated: 'December 2026',
      read: '8 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1659353888906-adb3e0041693?w=700&q=75&auto=format&fit=crop',
      summary: 'Clear walkthrough of MCC Round 1 free exit, Round 2 upgradation, Deemed vs State MBBS quotas, and how to avoid forfeiting security deposits.'
    },
    {
      slug: 'avoid-admission-counselling-scams-india',
      cat: 'Fraud Prevention',
      title: 'How to Spot Fake Admission Agents & Protect Yourself From Seat-Guarantee Scams',
      date: 'December 4, 2026',
      updated: 'December 2026',
      read: '6 min read',
      author: 'Dev Chitransh',
      img: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=700&q=75&auto=format&fit=crop',
      summary: 'Eight concrete red flags of fraudulent college agents, how to verify official portals vs lookalike domains, and how families should verify payments and UGC refund rules.'
    }
  ],

  officialPortals: [
    { name: 'National Testing Agency (NTA)', scope: 'JEE Main, NEET UG, CUET UG/PG, CMAT bulletins', url: 'https://www.nta.ac.in/' },
    { name: 'Medical Counselling Committee (MCC)', scope: '15% AIQ, AIIMS, JIPMER & Deemed MBBS/BDS rounds', url: 'https://mcc.nic.in/' },
    { name: 'National Medical Commission (NMC)', scope: 'Indian medical college approvals & FMGL 2021 MBBS-abroad rules', url: 'https://www.nmc.org.in/' },
    { name: 'JoSAA Portal', scope: 'IITs, NITs, IIITs & GFTIs centralized seat allocation', url: 'https://josaa.nic.in/' },
    { name: 'CSAB Portal', scope: 'Special rounds for vacant NIT+ engineering seats', url: 'https://csab.nic.in/' },
    { name: 'UPTAC (AKTU Counselling)', scope: 'Uttar Pradesh B.Tech, MBA, MCA & B.Pharm counselling', url: 'https://uptac.admissions.nic.in/' },
    { name: 'CUET UG Official Portal', scope: 'DU, BHU & Central University domain-subject UG exams', url: 'https://exams.nta.ac.in/CUET-UG/' },
    { name: 'National Scholarship Portal (NSP)', scope: 'Central & State post-matric and merit scholarship applications', url: 'https://scholarships.gov.in/' },
    { name: 'NIRF India Rankings', scope: 'Ministry of Education institutional rankings & PDF data', url: 'https://www.nirfindia.org/' },
    { name: 'UGC Approved Universities', scope: 'Verify Central, State, Private & Deemed university status', url: 'https://www.ugc.gov.in/' },
    { name: 'UGC-DEB Online Entitlement', scope: 'Verify session-wise online degree approvals & DEB-ID', url: 'https://deb.ugc.ac.in/' },
    { name: 'AICTE Approved Institutes', scope: 'Verify Engineering & Management programme approvals', url: 'https://www.aicte-india.org/' },
    { name: 'APS India (Germany)', scope: 'Mandatory academic document verification for Indian applicants to Germany', url: 'https://aps-india.de/' }
  ],

  faqs: [
    { q: 'What does Admission-360 actually help students and parents with?', a: 'Admission-360 provides structured college comparison, entrance exam timelines, MCC/State NEET & JoSAA/UPTAC counselling support, UGC-DEB online degree guidance, and study-abroad profile evaluation. We never promise guaranteed seats or ranks.' },
    { q: 'Is the initial 1-on-1 counselling call free?', a: 'Yes. Your initial 15-minute discovery call is free. Optional paid counselling packages (₹2,500–₹30,000) apply only if you choose dedicated round management, SOP/LOR drafting, or personal admission management.' },
    { q: 'How should students verify NEET UG cutoffs and counselling rules?', a: 'Use our NEET Guidance page for historical reference cutoffs across AIQ, DU, IPU, Govt, Management, and NRI seats, and always cross-check current-cycle bulletins directly on mcc.nic.in and your respective state DME portal.' },
    { q: 'How do I check if an Online Degree university is officially entitled?', a: 'Always check the institution name, exact programme, and specific academic session on the official UGC Distance Education Bureau portal (deb.ugc.ac.in) before paying fees.' },
    { q: 'Where is Admission-360 located?', a: 'Our Head Office is at C-240, Golden I - Techzone IV, Noida Extension, UP - 201306. Appointment-based counselling support is available across Patna, Kota, Indore, Dehradun, and Kolkata via +91 7500803666.' },
    { q: 'How can I contact a counsellor right away?', a: 'Click "1-on-1 Counselling", chat via WhatsApp (+91 7500803666), email hello@admission-360.com, or book a slot on Zoho Bookings.' }
  ]
};
