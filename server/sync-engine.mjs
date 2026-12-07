import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ENV, ROOT_DIR } from './env.mjs';
import { esc, faqJsonLd, renderPage } from '../scripts/templates.mjs';
import { getEntityRelations } from './edu-crud.mjs';
import { getPublicSiteSettings } from './media-cms.mjs';
import { getFooterState, renderFooterHtml } from './cms.mjs';
import { recordAudit } from './rbac.mjs';

const SITE_URL = ENV.PUBLIC_SITE_URL;

function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, targetPath);
}

function loadStaticBaseData() {
  try {
    const code = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/data.js'), 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(code, sandbox);
    return sandbox.window.A360_DATA || {};
  } catch {
    return {};
  }
}

export function buildCompareProfileFromDb(db, col, examRowsByColId = null) {
  const id = col.external_code || col.slug;
  const feesDisplay = col.fees_display || (col.fee_annual_min > 0 ? `₹${Number(col.fee_annual_min).toLocaleString('en-IN')} / yr` : 'Check official portal');
  const examsArr = examRowsByColId ? (examRowsByColId.get(col.id) || []) : db.prepare(`
    SELECT ex.name, ex.important_dates, ex.official_website
    FROM college_exams ce JOIN exams ex ON ex.id = ce.exam_id
    WHERE ce.college_id = ? AND ex.status = 'published' AND ex.deleted_at IS NULL
  `).all(col.id);

  const uniRow = col.university_id ? db.prepare('SELECT name FROM universities WHERE id = ?').get(col.university_id) : null;
  const primaryFee = db.prepare(`
    SELECT * FROM fee_structures
    WHERE college_id = ? AND status = 'published'
    ORDER BY id ASC LIMIT 1
  `).get(col.id);

  const resolvedAnnual = primaryFee?.annual_fee ? `₹${Number(primaryFee.annual_fee).toLocaleString('en-IN')} / yr` : feesDisplay;
  const resolvedTotal = primaryFee?.total_fee ? `Approx. ₹${Number(primaryFee.total_fee).toLocaleString('en-IN')} total (${primaryFee.academic_session || col.academic_year || '2026-27'})` : (col.total_fee_display || '');
  const feeNumVal = Number(primaryFee?.annual_fee || col.fee_annual_min || 0);

  return {
    id,
    slug: col.slug,
    profileUrl: col.has_dedicated_page || col.slug ? `colleges/${col.slug}/` : '',
    basic: {
      name: col.name,
      short: col.short_name || col.name.slice(0, 12),
      type: col.ownership_type || 'Private',
      city: col.city || '',
      state: col.state || '',
      regionCluster: col.region_cluster || col.city || '',
      est: col.establishment_year || null,
      affiliation: uniRow?.name || col.accreditation || 'Verify statutory affiliation',
      officialUrl: col.official_website || '',
      admissionsUrl: col.admissions_url || col.official_website || '',
      campusSummary: col.description || `${col.ownership_type || 'Recognized'} institution in ${col.city || 'India'}, ${col.state || ''}.`
    },
    programmes: {
      stream: col.primary_stream || 'Engineering',
      degreeLevel: col.degree_levels || 'UG Degree',
      catalogueSummary: col.courses_summary || col.primary_stream || '',
      mode: col.education_mode || 'Full-Time On-Campus',
      structured: null,
      distinctionNote: ''
    },
    fees: {
      annualDisplay: resolvedAnnual,
      totalDisplay: resolvedTotal,
      feeNum: feeNumVal,
      feeBasis: 'annual_tuition',
      hostelAndEscalationNote: col.hostel_fee_display || 'Hostel, mess & caution deposit billed separately — verify on official portal.',
      scholarshipNote: 'Central NSP / State Domicile & institutional merit schemes may apply.',
      discrepancyNote: primaryFee?.verification_label ? `Fee label: ${primaryFee.verification_label}` : ''
    },
    accreditation: {
      summary: col.accreditation || 'Verify official approvals',
      ugcStatus: col.recognition || 'Operates under UGC / statutory norms',
      aicteStatus: col.approvals || col.accreditation || 'Verify official intake',
      naacStatus: 'Check active NAAC grade on naac.gov.in',
      councilApproval: 'Standard UGC / statutory purview',
      nirf2025Display: col.nirf_rank || 'Check nirfindia.org',
      nirfRanks: []
    },
    placements: {
      placementRatePct: null,
      medianSalaryLpa: col.median_salary || null,
      averageSalaryLpa: col.average_salary || null,
      highestSalaryLpa: col.highest_salary || null,
      topRecruiters: col.recruiters_json && col.recruiters_json !== '[]' ? col.recruiters_json : null,
      internshipNote: col.internship_info || null,
      reportYear: col.academic_year || null,
      statusNote: col.placement_report || 'Verify 3-year audited median outcomes on official NIRF Institutional Data PDFs (nirfindia.org).'
    },
    infrastructure: {
      campusSummary: null,
      labsAndLibrary: null,
      hostelAvailability: null,
      sportsAndSupport: null,
      statusNote: 'Verify itemized campus facilities on official institutional portal.'
    },
    admissions: {
      acceptedExams: col.exams_summary || examsArr.map(e => e.name).join(', '),
      examCalendars: examsArr.map(e => ({
        name: e.name,
        calendarNote: e.important_dates || '',
        officialUrl: e.official_website || ''
      })),
      admissionSteps: col.admission_process || null,
      verificationChecks: [
        `Confirm active ${col.academic_year || '2026-27'} fee breakup on official portal`,
        'Verify active statutory recognition on ugc.gov.in / aicte-india.org / nmc.org.in before fee deposit',
        'Check audited median salary outcomes on nirfindia.org'
      ],
      deadlineNote: 'Institutional deadlines change round-by-round — confirm live dates on official admissions portal.'
    },
    provenance: {
      verificationStatus: String(col.verification_status || 'pending_review').toUpperCase(),
      sourceUrl: col.data_source || col.official_website || '',
      lastVerified: col.last_verified_at ? new Date(col.last_verified_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'Pending Review',
      academicCycle: col.academic_year || '2026-27'
    }
  };
}

export function buildOllieKbFromDb(db) {
  const baseData = loadStaticBaseData();
  const settings = getPublicSiteSettings(db);

  const colleges = db.prepare(`
    SELECT c.*, u.name AS university_name
    FROM colleges c LEFT JOIN universities u ON u.id = c.university_id
    WHERE c.status = 'published' AND c.deleted_at IS NULL
    ORDER BY c.is_featured DESC, c.id ASC
  `).all().map(c => ({
    id: c.external_code || c.slug,
    slug: c.slug,
    short: c.short_name || c.name.slice(0, 12),
    name: c.name,
    university: c.university_name || '',
    city: c.city,
    state: c.state,
    type: c.ownership_type,
    stream: c.primary_stream,
    courses: c.courses_summary,
    fees: c.fees_display || (c.fee_annual_min > 0 ? `₹${Number(c.fee_annual_min).toLocaleString('en-IN')} / yr` : ''),
    exams: c.exams_summary,
    accreditation: c.accreditation,
    nirf2025: c.nirf_rank,
    officialUrl: c.official_website,
    status: String(c.verification_status || '').toUpperCase(),
    path: `colleges/${c.slug}/`
  }));

  const universities = db.prepare(`
    SELECT id, slug, name, short_name, university_type, ownership_type, city, state, accreditation, official_website
    FROM universities WHERE status = 'published' AND deleted_at IS NULL
    ORDER BY name ASC
  `).all().map(u => ({
    slug: u.slug,
    name: u.name,
    short: u.short_name,
    type: u.university_type,
    ownership: u.ownership_type,
    city: u.city,
    state: u.state,
    accreditation: u.accreditation,
    officialUrl: u.official_website,
    path: `universities/${u.slug}/`
  }));

  const courses = db.prepare(`
    SELECT * FROM courses WHERE status = 'published' AND deleted_at IS NULL
    ORDER BY id ASC
  `).all().map(cr => {
    let guideSlug = null;
    try { guideSlug = JSON.parse(cr.extra_json || '{}').guideSlug || null; } catch { }
    return {
      slug: guideSlug || cr.slug,
      courseSlug: cr.slug,
      title: cr.name,
      level: cr.education_level,
      stream: cr.stream,
      duration: cr.duration,
      eligibility: cr.eligibility_criteria,
      exams: cr.exams_summary,
      feeRange: cr.fee_range_display,
      path: cr.has_dedicated_page && guideSlug ? `courses/${guideSlug}/` : `courses/${cr.slug}/`
    };
  });

  const exams = db.prepare(`
    SELECT * FROM exams WHERE status = 'published' AND deleted_at IS NULL
    ORDER BY id ASC
  `).all().map(ex => ({
    id: ex.external_code || ex.slug,
    slug: ex.slug,
    name: ex.name,
    full: ex.conducting_authority || ex.name,
    stream: ex.stream,
    level: ex.exam_level,
    date: ex.important_dates,
    eligibility: ex.eligibility,
    officialUrl: ex.official_website,
    counsellingPath: ex.counselling_path || `exams/${ex.slug}/`,
    path: ex.counselling_path || `exams/${ex.slug}/`
  }));

  const scholarships = db.prepare(`
    SELECT slug, name, provider, category, benefit_amount, eligibility, official_url
    FROM scholarships WHERE status = 'published' AND deleted_at IS NULL ORDER BY id ASC
  `).all().map(s => ({ ...s, path: `scholarships/${s.slug}/` }));

  const admissions = db.prepare(`
    SELECT slug, title, academic_session, city, streams_summary, application_fee, cycle_status, official_portal_url
    FROM admissions WHERE status = 'published' AND deleted_at IS NULL ORDER BY id ASC LIMIT 60
  `).all();

  const blogs = db.prepare(`
    SELECT slug, title, category, meta_description
    FROM blog_posts WHERE status = 'published' ORDER BY COALESCE(published_at, updated_at) DESC LIMIT 40
  `).all().map(b => ({ ...b, path: `blog/${b.slug}/` }));

  return {
    generatedAt: new Date().toISOString(),
    brand: {
      ...(baseData.brand || {}),
      ...(settings.contact || {}),
      websiteName: settings.brand?.websiteName || 'Admission-360'
    },
    colleges,
    universities,
    courses,
    exams,
    scholarships,
    admissions,
    blogs,
    nirf2025Top5: baseData.nirf2025Top5 || {},
    studyAbroad: baseData.studyAbroad || {},
    services: baseData.services || {},
    officialPortals: baseData.officialPortals || []
  };
}

export function syncPublishedPlatform(db, { trigger = 'manual', actorName = 'system', session = null } = {}) {
  const started = Date.now();
  try {
    const pubColleges = db.prepare(`
      SELECT * FROM colleges WHERE status = 'published' AND deleted_at IS NULL ORDER BY is_featured DESC, id ASC
    `).all();

    // Batch-load college_exams to prevent N+1 queries on 10,000+ records
    const examRowsByColId = new Map();
    const ceAll = db.prepare(`
      SELECT ce.college_id, ex.name, ex.important_dates, ex.official_website
      FROM college_exams ce JOIN exams ex ON ex.id = ce.exam_id
      WHERE ex.status = 'published' AND ex.deleted_at IS NULL
    `).all();
    for (const r of ceAll) {
      if (!examRowsByColId.has(r.college_id)) examRowsByColId.set(r.college_id, []);
      examRowsByColId.get(r.college_id).push(r);
    }

    // Limit static compare bundle fallback cleanly while API handles live full DB queries
    const compareSlice = pubColleges.slice(0, 500).map(c => buildCompareProfileFromDb(db, c, examRowsByColId));
    const comparePayload = {
      generatedAt: new Date().toISOString(),
      total: pubColleges.length,
      methodologyNote: 'All fees, approvals and dates are sourced from Admission-360 central verified database and official institutional portals.',
      colleges: compareSlice
    };
    writeFileAtomic(path.join(ROOT_DIR, 'assets/data/compare-profiles.json'), JSON.stringify(comparePayload, null, 2));

    const kbPayload = buildOllieKbFromDb(db);
    writeFileAtomic(path.join(ROOT_DIR, 'assets/data/companion-kb.json'), JSON.stringify(kbPayload, null, 2));

    const settingsPayload = getPublicSiteSettings(db);
    writeFileAtomic(path.join(ROOT_DIR, 'assets/data/site-settings.json'), JSON.stringify({ generatedAt: new Date().toISOString(), settings: settingsPayload }, null, 2));

    // Update website-route-index.json keeping static entries + adding newly published dynamic entity routes
    const routeIdxPath = path.join(ROOT_DIR, 'assets/data/website-route-index.json');
    let baseRoutes = [];
    if (fs.existsSync(routeIdxPath)) {
      try { baseRoutes = JSON.parse(fs.readFileSync(routeIdxPath, 'utf8')).routes || []; } catch { }
    }
    const routeMap = new Map(baseRoutes.map(r => [r.path, r]));
    for (const c of pubColleges.slice(0, 1000)) {
      const p = `colleges/${c.slug}/`;
      if (!routeMap.has(p)) {
        routeMap.set(p, { path: p, title: c.name, type: 'college', stream: c.primary_stream, city: c.city });
      }
    }
    for (const u of kbPayload.universities.slice(0, 500)) {
      const p = `universities/${u.slug}/`;
      if (!routeMap.has(p)) routeMap.set(p, { path: p, title: u.name, type: 'university' });
    }
    for (const ex of kbPayload.exams) {
      const p = `exams/${ex.slug}/`;
      if (!routeMap.has(p)) routeMap.set(p, { path: p, title: ex.name, type: 'exam', stream: ex.stream });
    }
    for (const sc of kbPayload.scholarships) {
      const p = `scholarships/${sc.slug}/`;
      if (!routeMap.has(p)) routeMap.set(p, { path: p, title: sc.name, type: 'scholarship' });
    }
    const routesOut = [...routeMap.values()];
    writeFileAtomic(routeIdxPath, JSON.stringify({ generatedAt: new Date().toISOString(), totalRoutes: routesOut.length, routes: routesOut }, null, 2));

    const summary = {
      publishedColleges: pubColleges.length,
      publishedUniversities: kbPayload.universities.length,
      publishedCourses: kbPayload.courses.length,
      publishedExams: kbPayload.exams.length,
      publishedScholarships: kbPayload.scholarships.length,
      publishedBlogs: kbPayload.blogs.length,
      routesIndexed: routesOut.length
    };
    const duration = Date.now() - started;
    db.prepare(`
      INSERT INTO publish_events (trigger_type, actor_username, status, summary_json, duration_ms, created_at)
      VALUES (?, ?, 'success', ?, ?, ?)
    `).run(trigger, actorName, JSON.stringify(summary), duration, Date.now());

    if (session) {
      recordAudit(db, session, { action: 'publish_sync', entityType: 'platform', entityLabel: `Synced ${pubColleges.length} colleges & KB`, meta: summary });
    }
    return { ok: true, durationMs: duration, summary };
  } catch (err) {
    db.prepare(`
      INSERT INTO publish_events (trigger_type, actor_username, status, error_message, duration_ms, created_at)
      VALUES (?, ?, 'failed', ?, ?, ?)
    `).run(trigger, actorName, String(err.message || err).slice(0, 400), Date.now() - started, Date.now());
    return { ok: false, error: err.message };
  }
}

export function buildDynamicSitemapXml(db) {
  const staticPath = path.join(ROOT_DIR, 'sitemap.xml');
  const urlSet = new Set();
  if (fs.existsSync(staticPath)) {
    const raw = fs.readFileSync(staticPath, 'utf8');
    for (const m of raw.matchAll(/<loc>(.*?)<\/loc>/g)) {
      urlSet.add(m[1].trim());
    }
  }

  // Exclude any URL whose DB entity is explicitly draft, archived, deleted, or robots_index=0
  const removeInactive = (rows, prefix) => {
    for (const r of rows) {
      if (r.slug) urlSet.delete(`${SITE_URL}/${prefix}/${r.slug}/`);
    }
  };
  removeInactive(db.prepare("SELECT slug FROM colleges WHERE status != 'published' OR deleted_at IS NOT NULL OR robots_index = 0").all(), 'colleges');
  removeInactive(db.prepare("SELECT slug FROM universities WHERE status != 'published' OR deleted_at IS NOT NULL OR robots_index = 0").all(), 'universities');
  removeInactive(db.prepare("SELECT slug FROM courses WHERE status != 'published' OR deleted_at IS NOT NULL OR robots_index = 0").all(), 'courses');
  removeInactive(db.prepare("SELECT slug FROM exams WHERE status != 'published' OR deleted_at IS NOT NULL OR robots_index = 0").all(), 'exams');
  removeInactive(db.prepare("SELECT slug FROM scholarships WHERE status != 'published' OR deleted_at IS NOT NULL OR robots_index = 0").all(), 'scholarships');
  removeInactive(db.prepare("SELECT slug FROM blog_posts WHERE status != 'published'").all(), 'blog');

  // Add all published indexable DB records
  const addActive = (rows, prefix) => {
    for (const r of rows) {
      if (r.slug) urlSet.add(`${SITE_URL}/${prefix}/${r.slug}/`);
    }
  };
  addActive(db.prepare("SELECT slug FROM colleges WHERE status='published' AND deleted_at IS NULL AND robots_index=1").all(), 'colleges');
  addActive(db.prepare("SELECT slug FROM universities WHERE status='published' AND deleted_at IS NULL AND robots_index=1").all(), 'universities');
  addActive(db.prepare("SELECT slug FROM courses WHERE status='published' AND deleted_at IS NULL AND robots_index=1").all(), 'courses');
  addActive(db.prepare("SELECT slug FROM exams WHERE status='published' AND deleted_at IS NULL AND robots_index=1").all(), 'exams');
  addActive(db.prepare("SELECT slug FROM scholarships WHERE status='published' AND deleted_at IS NULL AND robots_index=1").all(), 'scholarships');
  addActive(db.prepare("SELECT slug FROM blog_posts WHERE status='published'").all(), 'blog');

  const today = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urlSet].map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}\n</urlset>\n`;
}

/* ==================== DYNAMIC CONNECTED SSR ENTITY RENDERER ==================== */

export function renderDynamicEntityPage(db, entityType, slug) {
  const cleanSlug = String(slug || '').replace(/^\/+|\/+$/g, '');
  if (!cleanSlug) return null;

  const tableMap = {
    colleges: 'colleges',
    universities: 'universities',
    courses: 'courses',
    exams: 'exams',
    scholarships: 'scholarships',
    careers: 'careers'
  };
  const tbl = tableMap[entityType];
  if (!tbl) return null;

  const row = db.prepare(`SELECT * FROM ${tbl} WHERE slug = ? AND status = 'published' AND deleted_at IS NULL`).get(cleanSlug);
  if (!row) return null;

  const rels = getEntityRelations(db, entityType, row.id, true);
  const footerCfg = getFooterState(db).published?.config || null;
  const label = row.name || row.title;
  const seoTitle = row.seo_title || `${label} | Admission-360`;
  const metaDesc = (row.meta_description || row.description || label).slice(0, 175);
  const robots = row.robots_index === 0 ? 'noindex, nofollow' : 'index, follow';

  let h1 = label;
  let lead = row.description || '';
  let heroPills = '';
  let mainHtml = '';
  let parentCrumb = { name: 'Colleges', href: '../../colleges.html', url: '/colleges.html' };
  let schemaObj = { '@context': 'https://schema.org', '@type': 'WebPage', name: label, url: `${SITE_URL}/${entityType}/${row.slug}/` };

  if (entityType === 'colleges') {
    parentCrumb = { name: 'Colleges', href: '../../colleges.html', url: '/colleges.html' };
    schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: row.name,
      url: row.official_website || `${SITE_URL}/colleges/${row.slug}/`,
      address: { '@type': 'PostalAddress', addressLocality: row.city || '', addressRegion: row.state || '', addressCountry: row.country || 'IN' }
    };
    heroPills = `<span class="ph-pill">${esc(row.ownership_type || 'Institution')}</span><span class="ph-pill">${esc(row.primary_stream || '')}</span><span class="ph-pill">${esc(row.city || '')}${row.state ? `, ${esc(row.state)}` : ''}</span>`;
    const coursesHtml = (rels.courses || []).length
      ? `<div class="portal-grid">${rels.courses.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.education_level)} · ${esc(c.stream)} · ${esc(c.fee_range_display || '')}</span><a href="../../courses/${esc(c.slug)}/">Explore Course →</a></div>`).join('')}</div>`
      : `<p class="muted">${esc(row.courses_summary || 'Refer to the official university portal for full programme catalogue.')}</p>`;
    const feesHtml = (rels.fees || []).length
      ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Programme</th><th>Session</th><th>Annual Fee</th><th>Total Fee</th><th>Status</th></tr></thead><tbody>${rels.fees.map(f => `<tr><td><strong>${esc(f.programme_label || f.title)}</strong></td><td>${esc(f.academic_session)}</td><td>${f.annual_fee ? `₹${Number(f.annual_fee).toLocaleString('en-IN')}` : esc(f.display_text || 'Check portal')}</td><td>${f.total_fee ? `₹${Number(f.total_fee).toLocaleString('en-IN')}` : 'See breakdown'}</td><td><span class="badge">${esc(f.verification_label)}</span></td></tr>`).join('')}</tbody></table></div>`
      : `<p>${esc(row.fees_display || 'Verify official tuition on portal')}</p>`;
    const examsHtml = (rels.exams || []).length
      ? `<div class="portal-grid">${rels.exams.map(e => `<div class="portal-card"><strong>${esc(e.name)}</strong><span>${esc(e.stream)}</span><a href="../../exams/${esc(e.slug)}/">View Exam Details →</a></div>`).join('')}</div>`
      : `<p>${esc(row.exams_summary || 'Refer to institutional admission portal.')}</p>`;

    mainHtml = `<section class="section"><div class="container">
      <div class="compare-shell" style="margin-bottom:28px">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
          <div><h2>Institution Overview</h2><p style="color:var(--muted)">${esc(row.accreditation || 'Verify UGC/AICTE approvals')} ${rels.university ? `· Affiliated / Part of <a href="../../universities/${esc(rels.university.slug)}/" style="text-decoration:underline">${esc(rels.university.name)}</a>` : ''}</p></div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${row.official_website ? `<a href="${esc(row.official_website)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Official Website ↗</a>` : ''}
            <a href="../../compare-colleges/?ids=${esc(row.external_code || row.slug)}" class="btn btn-primary btn-sm">Compare College →</a>
            <button class="btn btn-primary btn-sm" data-open-consult data-consult-note="${esc(row.name)}">Book 1-on-1 Call</button>
          </div>
        </div>
      </div>
      <h2>Programmes &amp; Connected Courses</h2>${coursesHtml}
      <h2 style="margin-top:32px">Fee Structure (${esc(row.academic_year || '2026-27')})</h2>${feesHtml}
      <h2 style="margin-top:32px">Accepted Entrance Examinations</h2>${examsHtml}
      ${(rels.scholarships || []).length ? `<h2 style="margin-top:32px">Connected Scholarships</h2><div class="portal-grid">${rels.scholarships.map(s => `<div class="portal-card"><strong>${esc(s.name)}</strong><span>${esc(s.benefit_amount)}</span><a href="../../scholarships/${esc(s.slug)}/">View Scholarship →</a></div>`).join('')}</div>` : ''}
    </div></section>`;
  } else if (entityType === 'universities') {
    parentCrumb = { name: 'Colleges & Universities', href: '../../colleges.html', url: '/colleges.html' };
    heroPills = `<span class="ph-pill">${esc(row.university_type)}</span><span class="ph-pill">${esc(row.ownership_type)}</span><span class="ph-pill">${esc(row.city || row.state || 'India')}</span>`;
    mainHtml = `<section class="section"><div class="container">
      <h2>University Overview &amp; Recognition</h2>
      <p>${esc(row.description || `${row.name} (${row.university_type}). Accreditation: ${row.accreditation || 'Verify official UGC disclosures.'}`)}</p>
      <h2 style="margin-top:30px">Affiliated &amp; Constituent Colleges (${(rels.colleges || []).length})</h2>
      ${(rels.colleges || []).length ? `<div class="portal-grid">${rels.colleges.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.city)}, ${esc(c.state)} · ${esc(c.fees_display || '')}</span><a href="../../colleges/${esc(c.slug)}/">View College →</a></div>`).join('')}</div>` : '<p class="muted">No colleges linked yet.</p>'}
      ${(rels.courses || []).length ? `<h2 style="margin-top:30px">Connected Courses (${rels.courses.length})</h2><div class="portal-grid">${rels.courses.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.stream)} · ${esc(c.education_level)}</span><a href="../../courses/${esc(c.slug)}/">View Course →</a></div>`).join('')}</div>` : ''}
    </div></section>`;
  } else if (entityType === 'courses') {
    parentCrumb = { name: 'Courses', href: '../../courses.html', url: '/courses.html' };
    heroPills = `<span class="ph-pill">${esc(row.stream)}</span><span class="ph-pill">${esc(row.education_level)}</span><span class="ph-pill">${esc(row.duration || 'Structured Duration')}</span>`;
    mainHtml = `<section class="section"><div class="container">
      <h2>Course Overview, Eligibility &amp; Fee Range</h2>
      <p><strong>Eligibility:</strong> ${esc(row.eligibility_criteria || 'Check official guidelines')} · <strong>Indicative Fees:</strong> ${esc(row.fee_range_display || 'Varies by institution')}</p>
      ${(rels.exams || []).length ? `<h2 style="margin-top:28px">Connected Entrance Examinations (${rels.exams.length})</h2><div class="portal-grid">${rels.exams.map(e => `<div class="portal-card"><strong>${esc(e.name)}</strong><span>${esc(e.important_dates || '')}</span><a href="../../exams/${esc(e.slug)}/">Exam Details →</a></div>`).join('')}</div>` : ''}
      ${(rels.colleges || []).length ? `<h2 style="margin-top:28px">Colleges Offering ${esc(row.name)} (${rels.colleges.length})</h2><div class="portal-grid">${rels.colleges.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.city)}, ${esc(c.state)} · ${esc(c.fees_display || '')}</span><a href="../../colleges/${esc(c.slug)}/">View College →</a></div>`).join('')}</div>` : ''}
      ${(rels.universities || []).length ? `<h2 style="margin-top:28px">Connected Universities (${rels.universities.length})</h2><div class="portal-grid">${rels.universities.map(u => `<div class="portal-card"><strong>${esc(u.name)}</strong><span>${esc(u.city || u.state)}</span><a href="../../universities/${esc(u.slug)}/">View University →</a></div>`).join('')}</div>` : ''}
      ${(rels.careers || []).length ? `<h2 style="margin-top:28px">Career Opportunities (${rels.careers.length})</h2><div class="portal-grid">${rels.careers.map(cr => `<div class="portal-card"><strong>${esc(cr.title)}</strong><span>${esc(cr.salary_range)}</span><a href="../../careers/${esc(cr.slug)}/">Career Track →</a></div>`).join('')}</div>` : ''}
    </div></section>`;
  } else if (entityType === 'exams') {
    parentCrumb = { name: 'Exams', href: '../../exams.html', url: '/exams.html' };
    heroPills = `<span class="ph-pill">${esc(row.exam_level)}</span><span class="ph-pill">${esc(row.stream)}</span><span class="ph-pill">Session ${esc(row.academic_year || '2026-27')}</span>`;
    mainHtml = `<section class="section"><div class="container">
      <h2>Exam Overview, Pattern &amp; Eligibility (${esc(row.academic_year || '2026-27')})</h2>
      <p><strong>Conducting Authority:</strong> ${esc(row.conducting_authority)}<br><strong>Dates:</strong> ${esc(row.important_dates)}<br><strong>Eligibility:</strong> ${esc(row.eligibility)}<br><strong>Pattern:</strong> ${esc(row.exam_pattern)}</p>
      ${row.official_website ? `<p style="margin-top:14px"><a href="${esc(row.official_website)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Official Exam Portal ↗</a></p>` : ''}
      ${(rels.courses || []).length ? `<h2 style="margin-top:28px">Related Courses (${rels.courses.length})</h2><div class="portal-grid">${rels.courses.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.stream)}</span><a href="../../courses/${esc(c.slug)}/">Explore Course →</a></div>`).join('')}</div>` : ''}
      ${(rels.colleges || []).length ? `<h2 style="margin-top:28px">Participating Colleges (${rels.colleges.length})</h2><div class="portal-grid">${rels.colleges.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.city)} · ${esc(c.fees_display || '')}</span><a href="../../colleges/${esc(c.slug)}/">View College →</a></div>`).join('')}</div>` : ''}
    </div></section>`;
  } else if (entityType === 'scholarships') {
    parentCrumb = { name: 'Scholarships', href: '../../scholarships-education-loans/', url: '/scholarships-education-loans/' };
    heroPills = `<span class="ph-pill">${esc(row.category)}</span><span class="ph-pill">${esc(row.academic_year)}</span>`;
    mainHtml = `<section class="section"><div class="container">
      <h2>Benefit &amp; Eligibility Criteria</h2>
      <p><strong>Provider:</strong> ${esc(row.provider)}<br><strong>Benefit:</strong> ${esc(row.benefit_amount)}<br><strong>Eligibility:</strong> ${esc(row.eligibility)}<br><strong>Documents:</strong> ${esc(row.required_documents)}</p>
      ${row.official_url ? `<p style="margin-top:14px"><a href="${esc(row.official_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Apply on Official Portal ↗</a></p>` : ''}
    </div></section>`;
  } else {
    parentCrumb = { name: 'Careers', href: '../../courses.html', url: '/courses.html' };
    heroPills = `<span class="ph-pill">${esc(row.category)}</span>`;
    mainHtml = `<section class="section"><div class="container">
      <h2>Career Outlook &amp; Required Skills</h2>
      <p><strong>Salary Band:</strong> ${esc(row.salary_range)}<br><strong>Key Skills:</strong> ${esc(row.required_skills)}<br><strong>Top Recruiters:</strong> ${esc(row.top_recruiters)}</p>
      <p style="margin-top:12px">${esc(row.description)}</p>
      ${(rels.courses || []).length ? `<h2 style="margin-top:28px">Qualifying Courses</h2><div class="portal-grid">${rels.courses.map(c => `<div class="portal-card"><strong>${esc(c.name)}</strong><span>${esc(c.stream)}</span><a href="../../courses/${esc(c.slug)}/">Explore Course →</a></div>`).join('')}</div>` : ''}
    </div></section>`;
  }

  let html = renderPage({
    base: '../../',
    pageKey: `${entityType.replace(/ies$/, 'y').replace(/s$/, '')}-detail`,
    slugPath: `/${entityType}/${row.slug}/`,
    title: seoTitle,
    description: metaDesc,
    ogImage: row.og_image || 'assets/img/og-admission-360.jpg',
    robots,
    schemas: [schemaObj],
    breadcrumbs: [
      { name: 'Home', href: '../../index.html', url: '/index.html' },
      parentCrumb,
      { name: label, href: './', url: `/${entityType}/${row.slug}/` }
    ],
    h1,
    heroLead: lead,
    heroPills,
    mainHtml,
    entityType,
    entityLabel: label
  });

  if (footerCfg) {
    html = html.replace(/<footer\b[^>]*class="site-footer"[\s\S]*?<\/footer>/i, renderFooterHtml(footerCfg, '../../'));
  }
  return html;
}
