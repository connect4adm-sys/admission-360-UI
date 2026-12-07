import { getEntityRelations } from './edu-crud.mjs';
import { getPublicSiteSettings, getWebsitePage } from './media-cms.mjs';
import { buildCompareProfileFromDb, buildOllieKbFromDb } from './sync-engine.mjs';

function send(res, status, data, cacheSec = 60) {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  if (cacheSec > 0) headers['Cache-Control'] = `public, max-age=${cacheSec}`;
  else headers['Cache-Control'] = 'no-store';
  res.writeHead(status, headers);
  res.end(JSON.stringify(data));
}

export function handlePublicCompareFromDb(db, query, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (query.list === '1') {
    const qStr = String(query.search || query.q || '').trim().toLowerCase();
    const where = ["status = 'published'", 'deleted_at IS NULL'];
    const params = [];
    if (qStr) {
      where.push('(LOWER(name) LIKE ? OR LOWER(short_name) LIKE ? OR LOWER(city) LIKE ? OR LOWER(primary_stream) LIKE ?)');
      params.push(`%${qStr}%`, `%${qStr}%`, `%${qStr}%`, `%${qStr}%`);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const total = db.prepare(`SELECT COUNT(*) AS c FROM colleges ${whereSql}`).get(...params).c;
    const rows = db.prepare(`
      SELECT COALESCE(NULLIF(external_code,''), slug) AS id, slug, name, short_name AS short,
             city, state, primary_stream AS stream, ownership_type AS type, fees_display AS fees
      FROM colleges ${whereSql}
      ORDER BY is_featured DESC, id ASC
      LIMIT 150
    `).all(...params);
    send(res, 200, { ok: true, limit: 3, totalDirectory: total, source: 'database-api', colleges: rows }, 0);
    return true;
  }

  const rawIds = String(query.ids || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  const deduped = [];
  const invalidIds = [];
  const seen = new Set();

  for (const id of rawIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const row = db.prepare(`
      SELECT * FROM colleges
      WHERE status = 'published' AND deleted_at IS NULL
        AND (LOWER(external_code) = ? OR LOWER(slug) = ?)
      LIMIT 1
    `).get(id, id);
    if (row) {
      if (deduped.length < 3) deduped.push(buildCompareProfileFromDb(db, row));
    } else {
      invalidIds.push(id);
    }
  }
  const totalDir = db.prepare("SELECT COUNT(*) AS c FROM colleges WHERE status='published' AND deleted_at IS NULL").get().c;
  send(res, 200, {
    ok: true,
    limit: 3,
    colleges: deduped,
    invalidIds,
    totalDirectory: totalDir,
    methodologyNote: 'All fees, approvals and dates are sourced directly from the live Admission-360 verified database.',
    source: 'database-api'
  }, 0);
  return true;
}

export function handlePublicEduRoute(db, pathname, query, res) {
  /* 1. Public Colleges List (paginated, multi-facet filtered) */
  if (pathname === '/api/public/colleges') {
    const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize || '24', 10) || 24));
    const where = ["c.status = 'published'", 'c.deleted_at IS NULL'];
    const params = [];

    if (query.stream && query.stream !== 'All') { where.push('LOWER(c.primary_stream) = ?'); params.push(String(query.stream).toLowerCase()); }
    if (query.city && query.city !== 'All') { where.push('(LOWER(c.city) LIKE ? OR LOWER(c.region_cluster) LIKE ?)'); params.push(`%${String(query.city).toLowerCase()}%`, `%${String(query.city).toLowerCase()}%`); }
    if (query.state && query.state !== 'All') { where.push('LOWER(c.state) = ?'); params.push(String(query.state).toLowerCase()); }
    if (query.type && query.type !== 'All') { where.push('LOWER(c.ownership_type) = ?'); params.push(String(query.type).toLowerCase()); }
    if (query.degree && query.degree !== 'All') { where.push('LOWER(c.degree_levels) LIKE ?'); params.push(`%${String(query.degree).toLowerCase()}%`); }
    if (query.maxFee && Number(query.maxFee) > 0) { where.push('(c.fee_annual_min = 0 OR c.fee_annual_min <= ?)'); params.push(Number(query.maxFee)); }
    if (query.search) {
      const q = `%${String(query.search).trim().toLowerCase()}%`;
      where.push('(LOWER(c.name) LIKE ? OR LOWER(c.short_name) LIKE ? OR LOWER(c.city) LIKE ? OR LOWER(c.state) LIKE ? OR LOWER(c.courses_summary) LIKE ? OR LOWER(c.exams_summary) LIKE ?)');
      params.push(q, q, q, q, q, q);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const sortMap = {
      featured: 'c.is_featured DESC, c.id ASC',
      fee_asc: 'c.fee_annual_min ASC, c.name ASC',
      fee_desc: 'c.fee_annual_min DESC, c.name ASC',
      name: 'c.name ASC',
      newest: 'c.created_at DESC'
    };
    const orderSql = sortMap[String(query.sort || 'featured')] || sortMap.featured;
    const total = db.prepare(`SELECT COUNT(*) AS c FROM colleges c ${whereSql}`).get(...params).c;
    const rows = db.prepare(`
      SELECT c.id, COALESCE(NULLIF(c.external_code,''), c.slug) AS compareId, c.slug, c.name, c.short_name AS short,
             c.city, c.state, c.region_cluster AS regionCluster, c.primary_stream AS stream,
             c.degree_levels AS degree, c.ownership_type AS type, c.establishment_year AS est,
             c.courses_summary AS courses, c.fees_display AS fees, c.total_fee_display AS totalFee,
             c.fee_annual_min AS feeNum, c.exams_summary AS exams, c.accreditation, c.nirf_rank AS nirf2025,
             c.official_website AS officialUrl, c.admissions_url AS admissionsUrl,
             c.verification_status AS verificationStatus, c.logo_url AS img, c.is_featured AS featured,
             u.name AS universityName, u.slug AS universitySlug
      FROM colleges c LEFT JOIN universities u ON u.id = c.university_id
      ${whereSql}
      ORDER BY ${orderSql}
      LIMIT ? OFFSET ?
    `).all(...params, pageSize, (page - 1) * pageSize);

    send(res, 200, { ok: true, total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)), items: rows }, 0);
    return true;
  }

  /* 2. Public College Detail by Slug */
  const colSlugM = pathname.match(/^\/api\/public\/colleges\/([^/]+)$/);
  if (colSlugM) {
    const slug = colSlugM[1];
    const row = db.prepare("SELECT * FROM colleges WHERE slug = ? AND status = 'published' AND deleted_at IS NULL").get(slug);
    if (!row) { send(res, 404, { error: 'College not found' }, 0); return true; }
    const { internal_notes, ...publicFields } = row;
    send(res, 200, { ok: true, college: publicFields, relations: getEntityRelations(db, 'colleges', row.id, true) }, 0);
    return true;
  }

  /* 3. Public Universities */
  if (pathname === '/api/public/universities') {
    const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize || '24', 10) || 24));
    const where = ["status = 'published'", 'deleted_at IS NULL'];
    const params = [];
    if (query.search) {
      const q = `%${String(query.search).trim().toLowerCase()}%`;
      where.push('(LOWER(name) LIKE ? OR LOWER(city) LIKE ? OR LOWER(state) LIKE ?)');
      params.push(q, q, q);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const total = db.prepare(`SELECT COUNT(*) AS c FROM universities ${whereSql}`).get(...params).c;
    const items = db.prepare(`
      SELECT id, slug, name, short_name, university_type, ownership_type, country, state, city, accreditation, nirf_rank, official_website, logo_url
      FROM universities ${whereSql} ORDER BY name ASC LIMIT ? OFFSET ?
    `).all(...params, pageSize, (page - 1) * pageSize);
    send(res, 200, { ok: true, total, page, pageSize, items }, 0);
    return true;
  }
  const uniSlugM = pathname.match(/^\/api\/public\/universities\/([^/]+)$/);
  if (uniSlugM) {
    const row = db.prepare("SELECT * FROM universities WHERE slug = ? AND status = 'published' AND deleted_at IS NULL").get(uniSlugM[1]);
    if (!row) { send(res, 404, { error: 'University not found' }, 0); return true; }
    const { internal_notes, ...publicFields } = row;
    send(res, 200, { ok: true, university: publicFields, relations: getEntityRelations(db, 'universities', row.id, true) }, 0);
    return true;
  }

  /* 4. Public Courses */
  if (pathname === '/api/public/courses') {
    const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize || '30', 10) || 30));
    const where = ["status = 'published'", 'deleted_at IS NULL'];
    const params = [];
    if (query.stream && query.stream !== 'All') { where.push('LOWER(stream) = ?'); params.push(String(query.stream).toLowerCase()); }
    if (query.level && query.level !== 'All') { where.push('LOWER(education_level) = ?'); params.push(String(query.level).toLowerCase()); }
    if (query.search) {
      const q = `%${String(query.search).trim().toLowerCase()}%`;
      where.push('(LOWER(name) LIKE ? OR LOWER(stream) LIKE ? OR LOWER(exams_summary) LIKE ?)');
      params.push(q, q, q);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const total = db.prepare(`SELECT COUNT(*) AS c FROM courses ${whereSql}`).get(...params).c;
    const items = db.prepare(`
      SELECT id, slug, name, category, stream, education_level, duration, eligibility_criteria, fee_range_display, exams_summary, career_goal, extra_json, has_dedicated_page
      FROM courses ${whereSql} ORDER BY id ASC LIMIT ? OFFSET ?
    `).all(...params, pageSize, (page - 1) * pageSize);
    send(res, 200, { ok: true, total, page, pageSize, items }, 0);
    return true;
  }
  const courseSlugM = pathname.match(/^\/api\/public\/courses\/([^/]+)$/);
  if (courseSlugM) {
    const row = db.prepare("SELECT * FROM courses WHERE slug = ? AND status = 'published' AND deleted_at IS NULL").get(courseSlugM[1]);
    if (!row) { send(res, 404, { error: 'Course not found' }, 0); return true; }
    const { internal_notes, ...publicFields } = row;
    send(res, 200, { ok: true, course: publicFields, relations: getEntityRelations(db, 'courses', row.id, true) }, 0);
    return true;
  }

  /* 5. Public Exams */
  if (pathname === '/api/public/exams') {
    const where = ["status = 'published'", 'deleted_at IS NULL'];
    const params = [];
    if (query.stream && query.stream !== 'All') { where.push('LOWER(stream) = ?'); params.push(String(query.stream).toLowerCase()); }
    if (query.search) {
      const q = `%${String(query.search).trim().toLowerCase()}%`;
      where.push('(LOWER(name) LIKE ? OR LOWER(conducting_authority) LIKE ? OR LOWER(stream) LIKE ?)');
      params.push(q, q, q);
    }
    const items = db.prepare(`
      SELECT id, external_code, slug, name, short_name, exam_level, stream, conducting_authority,
             eligibility, exam_pattern, important_dates, official_website, counselling_path, academic_year
      FROM exams WHERE ${where.join(' AND ')} ORDER BY id ASC LIMIT 100
    `).all(...params);
    send(res, 200, { ok: true, total: items.length, items }, 0);
    return true;
  }
  const examSlugM = pathname.match(/^\/api\/public\/exams\/([^/]+)$/);
  if (examSlugM) {
    const row = db.prepare("SELECT * FROM exams WHERE slug = ? AND status = 'published' AND deleted_at IS NULL").get(examSlugM[1]);
    if (!row) { send(res, 404, { error: 'Exam not found' }, 0); return true; }
    const { internal_notes, ...publicFields } = row;
    send(res, 200, { ok: true, exam: publicFields, relations: getEntityRelations(db, 'exams', row.id, true) }, 0);
    return true;
  }

  /* 6. Public Scholarships, Admissions & Careers */
  if (pathname === '/api/public/scholarships') {
    const items = db.prepare("SELECT id, slug, name, provider, category, benefit_amount, eligibility, application_dates, official_url, academic_year FROM scholarships WHERE status='published' AND deleted_at IS NULL ORDER BY id ASC LIMIT 100").all();
    send(res, 200, { ok: true, items }, 0);
    return true;
  }
  if (pathname === '/api/public/admissions') {
    const items = db.prepare("SELECT id, slug, title, college_id, academic_session, city, streams_summary, application_fee, cycle_status, eligibility_rules, official_portal_url FROM admissions WHERE status='published' AND deleted_at IS NULL ORDER BY id ASC LIMIT 100").all();
    send(res, 200, { ok: true, items }, 0);
    return true;
  }
  if (pathname === '/api/public/careers') {
    const items = db.prepare("SELECT id, slug, title, category, salary_range, required_skills, top_recruiters, growth_outlook, description FROM careers WHERE status='published' AND deleted_at IS NULL ORDER BY id ASC LIMIT 100").all();
    send(res, 200, { ok: true, items }, 0);
    return true;
  }

  /* 7. Unified Public Search */
  if (pathname === '/api/public/search') {
    const raw = String(query.q || '').trim().toLowerCase();
    if (!raw) { send(res, 200, { ok: true, results: [] }, 0); return true; }
    const q = `%${raw}%`;
    const type = String(query.type || 'all').toLowerCase();
    const results = [];

    if (type === 'all' || type === 'colleges') {
      db.prepare("SELECT name, short_name, city, primary_stream, slug FROM colleges WHERE status='published' AND deleted_at IS NULL AND (LOWER(name) LIKE ? OR LOWER(short_name) LIKE ? OR LOWER(city) LIKE ?) LIMIT 8")
        .all(q, q, q)
        .forEach(c => results.push({ type: 'College', label: `${c.name} (${c.city})`, href: `colleges/${c.slug}/`, stream: c.primary_stream }));
    }
    if (type === 'all' || type === 'courses') {
      db.prepare("SELECT name, stream, slug, extra_json, has_dedicated_page FROM courses WHERE status='published' AND deleted_at IS NULL AND (LOWER(name) LIKE ? OR LOWER(stream) LIKE ?) LIMIT 6")
        .all(q, q)
        .forEach(cr => {
          let gs = null; try { gs = JSON.parse(cr.extra_json || '{}').guideSlug; } catch { }
          results.push({ type: 'Course', label: cr.name, href: cr.has_dedicated_page && gs ? `courses/${gs}/` : `courses/${cr.slug}/`, stream: cr.stream });
        });
    }
    if (type === 'all' || type === 'exams') {
      db.prepare("SELECT name, stream, slug, counselling_path FROM exams WHERE status='published' AND deleted_at IS NULL AND (LOWER(name) LIKE ? OR LOWER(stream) LIKE ?) LIMIT 6")
        .all(q, q)
        .forEach(ex => results.push({ type: 'Exam', label: ex.name, href: ex.counselling_path || `exams/${ex.slug}/`, stream: ex.stream }));
    }
    if (type === 'all' || type === 'universities') {
      db.prepare("SELECT name, city, slug FROM universities WHERE status='published' AND deleted_at IS NULL AND (LOWER(name) LIKE ? OR LOWER(city) LIKE ?) LIMIT 5")
        .all(q, q)
        .forEach(u => results.push({ type: 'University', label: `${u.name}${u.city ? ` (${u.city})` : ''}`, href: `universities/${u.slug}/` }));
    }
    if (type === 'all' || type === 'blogs') {
      db.prepare("SELECT title, category, slug FROM blog_posts WHERE status='published' AND LOWER(title) LIKE ? LIMIT 5")
        .all(q)
        .forEach(b => results.push({ type: 'Guide', label: b.title, href: `blog/${b.slug}/` }));
    }
    send(res, 200, { ok: true, results }, 0);
    return true;
  }

  /* 8. Public Settings, Managed Pages & Live Ollie Knowledge Base */
  if (pathname === '/api/public/settings') {
    send(res, 200, { ok: true, settings: getPublicSiteSettings(db) }, 0);
    return true;
  }
  const pageM = pathname.match(/^\/api\/public\/pages\/([^/]+)$/);
  if (pageM) {
    const p = getWebsitePage(db, pageM[1]);
    if (!p || p.status !== 'published') { send(res, 404, { error: 'Page config not found' }, 0); return true; }
    send(res, 200, { ok: true, page: p }, 0);
    return true;
  }
  if (pathname === '/api/public/ollie-kb') {
    send(res, 200, buildOllieKbFromDb(db), 0);
    return true;
  }

  return false;
}
