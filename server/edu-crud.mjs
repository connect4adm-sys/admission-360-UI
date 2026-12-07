import { ENV } from './env.mjs';
import { recordAudit, saveEntityVersion, listEntityVersions, getEntityVersion } from './rbac.mjs';

export function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 96);
}

const VALID_STATUSES = new Set(['draft', 'published', 'archived']);
const VALID_VERIF = new Set(['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']);
const VALID_FEE_LABELS = new Set(['verified', 'estimated', 'unavailable']);

const ENTITY_CONFIG = {
  colleges: {
    table: 'colleges',
    labelField: 'name',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '/colleges',
    versioned: true,
    searchCols: ['name', 'official_name', 'short_name', 'city', 'state', 'primary_stream', 'slug', 'external_code'],
    sortCols: { id: 'id', name: 'name', updated_at: 'updated_at', created_at: 'created_at', fee_annual_min: 'fee_annual_min', city: 'city', state: 'state', status: 'status', verification_status: 'verification_status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['external_code', 'slug', 'name', 'official_name', 'short_name', 'logo_url', 'cover_image', 'description', 'institution_type', 'ownership_type', 'primary_stream', 'degree_levels', 'country', 'state', 'city', 'district', 'region_cluster', 'address', 'pin_code', 'accreditation', 'recognition', 'approvals', 'nirf_rank', 'official_website', 'admissions_url', 'contact_email', 'contact_phone', 'courses_summary', 'admission_process', 'exams_summary', 'eligibility_summary', 'duration_summary', 'education_mode', 'fees_display', 'total_fee_display', 'hostel_fee_display', 'placement_report', 'median_salary', 'average_salary', 'highest_salary', 'internship_info', 'data_source', 'academic_year', 'internal_notes', 'seo_title', 'meta_description', 'canonical_url', 'og_image'],
    intFields: ['university_id', 'establishment_year', 'fee_annual_min', 'fee_annual_max', 'is_featured', 'has_dedicated_page', 'robots_index'],
    floatFields: ['latitude', 'longitude'],
    jsonFields: ['gallery_json', 'specialisations_json', 'recruiters_json', 'extra_json', 'schema_json'],
    requiredFields: ['name'],
    publishRequired: ['name', 'city', 'primary_stream']
  },
  universities: {
    table: 'universities',
    labelField: 'name',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '/universities',
    versioned: true,
    searchCols: ['name', 'short_name', 'city', 'state', 'university_type', 'slug', 'external_code'],
    sortCols: { id: 'id', name: 'name', updated_at: 'updated_at', created_at: 'created_at', state: 'state', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['external_code', 'slug', 'name', 'short_name', 'university_type', 'ownership_type', 'country', 'state', 'city', 'address', 'accreditation', 'recognition', 'nirf_rank', 'official_website', 'contact_email', 'contact_phone', 'logo_url', 'cover_image', 'description', 'data_source', 'academic_year', 'internal_notes', 'seo_title', 'meta_description', 'canonical_url', 'og_image'],
    intFields: ['established_year', 'robots_index'],
    floatFields: [],
    jsonFields: ['campuses_json', 'highlights_json', 'schema_json'],
    requiredFields: ['name'],
    publishRequired: ['name']
  },
  courses: {
    table: 'courses',
    labelField: 'name',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '/courses',
    versioned: true,
    searchCols: ['name', 'short_name', 'stream', 'category', 'education_level', 'exams_summary', 'slug'],
    sortCols: { id: 'id', name: 'name', updated_at: 'updated_at', stream: 'stream', education_level: 'education_level', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['external_code', 'slug', 'name', 'short_name', 'category', 'stream', 'education_level', 'degree_type', 'duration', 'education_mode', 'eligibility_criteria', 'admission_requirements', 'fee_range_display', 'exams_summary', 'career_goal', 'career_opportunities', 'description', 'cover_image', 'data_source', 'academic_year', 'internal_notes', 'seo_title', 'meta_description', 'canonical_url', 'og_image'],
    intFields: ['has_dedicated_page', 'robots_index'],
    floatFields: [],
    jsonFields: ['specialisations_json', 'extra_json', 'schema_json'],
    requiredFields: ['name'],
    publishRequired: ['name', 'stream']
  },
  exams: {
    table: 'exams',
    labelField: 'name',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '/exams',
    versioned: true,
    searchCols: ['name', 'short_name', 'stream', 'exam_level', 'conducting_authority', 'slug'],
    sortCols: { id: 'id', name: 'name', updated_at: 'updated_at', stream: 'stream', exam_level: 'exam_level', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['external_code', 'slug', 'name', 'short_name', 'exam_category', 'exam_level', 'stream', 'conducting_authority', 'exam_mode', 'description', 'eligibility', 'exam_pattern', 'syllabus_summary', 'important_dates', 'application_process', 'application_fee', 'official_website', 'counselling_path', 'preparation_resources', 'cover_image', 'data_source', 'academic_year', 'internal_notes', 'seo_title', 'meta_description', 'canonical_url', 'og_image'],
    intFields: ['robots_index'],
    floatFields: [],
    jsonFields: ['schema_json'],
    requiredFields: ['name'],
    publishRequired: ['name', 'stream']
  },
  admissions: {
    table: 'admissions',
    labelField: 'title',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '',
    versioned: true,
    searchCols: ['title', 'city', 'streams_summary', 'academic_session', 'cycle_status', 'slug'],
    sortCols: { id: 'id', title: 'title', updated_at: 'updated_at', academic_session: 'academic_session', application_fee_num: 'application_fee_num', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['slug', 'title', 'academic_session', 'city', 'streams_summary', 'application_start_date', 'application_end_date', 'application_fee', 'cycle_status', 'eligibility_rules', 'entrance_requirements', 'counselling_process', 'seat_intake_info', 'documents_required', 'admission_instructions', 'official_portal_url', 'data_source', 'internal_notes'],
    intFields: ['college_id', 'university_id', 'course_id', 'exam_id', 'is_current_session', 'application_fee_num'],
    floatFields: [],
    jsonFields: [],
    requiredFields: ['title'],
    publishRequired: ['title', 'academic_session']
  },
  fees: {
    table: 'fee_structures',
    labelField: 'title',
    hasDeletedAt: false,
    hasSlug: false,
    routePrefix: '',
    versioned: false,
    searchCols: ['title', 'programme_label', 'academic_session', 'display_text'],
    sortCols: { id: 'id', title: 'title', updated_at: 'updated_at', annual_fee: 'annual_fee', total_fee: 'total_fee', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['title', 'programme_label', 'academic_session', 'additional_charges', 'display_text', 'applicable_conditions', 'verification_label', 'data_source'],
    intFields: ['college_id', 'university_id', 'course_id', 'annual_fee', 'semester_fee', 'total_fee', 'hostel_fee'],
    floatFields: [],
    jsonFields: [],
    requiredFields: ['title'],
    publishRequired: ['title']
  },
  scholarships: {
    table: 'scholarships',
    labelField: 'name',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '/scholarships',
    versioned: true,
    searchCols: ['name', 'provider', 'category', 'benefit_amount', 'slug'],
    sortCols: { id: 'id', name: 'name', updated_at: 'updated_at', category: 'category', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['slug', 'name', 'provider', 'category', 'benefit_amount', 'eligibility', 'application_dates', 'required_documents', 'application_procedure', 'official_url', 'academic_year', 'data_source', 'internal_notes', 'seo_title', 'meta_description', 'canonical_url', 'og_image'],
    intFields: ['robots_index'],
    floatFields: [],
    jsonFields: [],
    requiredFields: ['name'],
    publishRequired: ['name']
  },
  careers: {
    table: 'careers',
    labelField: 'title',
    hasDeletedAt: true,
    hasSlug: true,
    routePrefix: '/careers',
    versioned: true,
    searchCols: ['title', 'category', 'required_skills', 'top_recruiters', 'slug'],
    sortCols: { id: 'id', title: 'title', updated_at: 'updated_at', category: 'category', status: 'status' },
    defaultSort: 'updated_at DESC, id DESC',
    textFields: ['slug', 'title', 'category', 'salary_range', 'required_skills', 'top_recruiters', 'growth_outlook', 'description', 'data_source', 'seo_title', 'meta_description', 'canonical_url'],
    intFields: ['robots_index'],
    floatFields: [],
    jsonFields: [],
    requiredFields: ['title'],
    publishRequired: ['title']
  },
  taxonomies: {
    table: 'taxonomies',
    labelField: 'name',
    hasDeletedAt: false,
    hasSlug: true,
    routePrefix: '',
    versioned: false,
    searchCols: ['kind', 'slug', 'name', 'description'],
    sortCols: { id: 'id', kind: 'kind', sort_order: 'sort_order', name: 'name', updated_at: 'updated_at' },
    defaultSort: 'kind ASC, sort_order ASC, name ASC',
    textFields: ['kind', 'slug', 'name', 'description'],
    intFields: ['parent_id', 'sort_order'],
    floatFields: [],
    jsonFields: ['meta_json'],
    requiredFields: ['kind', 'name'],
    publishRequired: ['kind', 'name']
  }
};

export function getEntityConfig(entityType) {
  return ENTITY_CONFIG[String(entityType || '').toLowerCase()] || null;
}

export function createRedirectSafe(db, fromPathRaw, toPathRaw, entityType = '', entityId = null, actorName = 'system') {
  const norm = p => {
    let s = String(p || '').trim();
    if (!s.startsWith('/')) s = `/${s}`;
    return s;
  };
  const fromPath = norm(fromPathRaw);
  const toPath = norm(toPathRaw);
  if (fromPath === toPath) return { ok: false, error: 'Redirect source and target cannot be identical.' };

  // Detect redirect cycles up to 10 hops
  let cursor = toPath;
  const seen = new Set([fromPath]);
  for (let i = 0; i < 10; i++) {
    if (seen.has(cursor)) {
      return { ok: false, error: 'Redirect would create a redirect loop.' };
    }
    seen.add(cursor);
    const next = db.prepare('SELECT to_path FROM url_redirects WHERE from_path = ? AND is_active = 1').get(cursor);
    if (!next) break;
    cursor = norm(next.to_path);
  }

  db.prepare(`
    INSERT INTO url_redirects (from_path, to_path, http_status, entity_type, entity_id, is_active, created_by, created_at)
    VALUES (?, ?, 301, ?, ?, 1, ?, ?)
    ON CONFLICT(from_path) DO UPDATE SET to_path = excluded.to_path, is_active = 1, entity_type = excluded.entity_type, entity_id = excluded.entity_id
  `).run(fromPath, toPath, entityType, entityId, actorName, Date.now());
  return { ok: true, fromPath, toPath };
}

export function listEntities(db, entityType, query = {}) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: `Unknown entity type: ${entityType}` };

  const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize || '25', 10) || 25));
  const where = [];
  const params = [];

  if (cfg.hasDeletedAt && query.includeDeleted !== '1') {
    where.push('deleted_at IS NULL');
  }
  if (query.status && query.status !== 'All') {
    where.push('status = ?');
    params.push(String(query.status));
  }
  if (query.verificationStatus && query.verificationStatus !== 'All' && entityType !== 'fees' && entityType !== 'taxonomies') {
    where.push('verification_status = ?');
    params.push(String(query.verificationStatus));
  }
  if (query.stream && query.stream !== 'All') {
    const col = entityType === 'colleges' ? 'primary_stream' : (entityType === 'admissions' ? 'streams_summary' : 'stream');
    if (col === 'streams_summary') {
      where.push('LOWER(streams_summary) LIKE ?');
      params.push(`%${String(query.stream).toLowerCase()}%`);
    } else if (['colleges', 'courses', 'exams'].includes(entityType)) {
      where.push(`${col} = ?`);
      params.push(String(query.stream));
    }
  }
  if (query.state && query.state !== 'All' && ['colleges', 'universities'].includes(entityType)) {
    where.push('state = ?');
    params.push(String(query.state));
  }
  if (query.city && query.city !== 'All' && ['colleges', 'universities', 'admissions'].includes(entityType)) {
    where.push('city = ?');
    params.push(String(query.city));
  }
  if (query.ownershipType && query.ownershipType !== 'All' && ['colleges', 'universities'].includes(entityType)) {
    where.push('ownership_type = ?');
    params.push(String(query.ownershipType));
  }
  if (query.educationLevel && query.educationLevel !== 'All' && entityType === 'courses') {
    where.push('education_level = ?');
    params.push(String(query.educationLevel));
  }
  if (query.examLevel && query.examLevel !== 'All' && entityType === 'exams') {
    where.push('exam_level = ?');
    params.push(String(query.examLevel));
  }
  if (query.category && query.category !== 'All' && ['courses', 'scholarships', 'careers'].includes(entityType)) {
    where.push('category = ?');
    params.push(String(query.category));
  }
  if (query.kind && query.kind !== 'All' && entityType === 'taxonomies') {
    where.push('kind = ?');
    params.push(String(query.kind));
  }
  if (query.universityId && ['colleges', 'admissions', 'fees'].includes(entityType)) {
    where.push('university_id = ?');
    params.push(parseInt(query.universityId, 10));
  }
  if (query.collegeId && ['admissions', 'fees'].includes(entityType)) {
    where.push('college_id = ?');
    params.push(parseInt(query.collegeId, 10));
  }
  if (query.search) {
    const rawQ = String(query.search).trim();
    const q = `%${rawQ.toLowerCase()}%`;
    const parts = cfg.searchCols.map(c => `LOWER(${c}) LIKE ?`);
    const qParams = cfg.searchCols.map(() => q);
    if (/^\d+$/.test(rawQ)) {
      parts.push('id = ?');
      qParams.push(parseInt(rawQ, 10));
    }
    where.push(`(${parts.join(' OR ')})`);
    params.push(...qParams);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sortCol = cfg.sortCols[String(query.sortBy || '')] || null;
  const sortDir = String(query.sortDir || '').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const orderSql = sortCol ? `${sortCol} ${sortDir}, id DESC` : cfg.defaultSort;

  const total = db.prepare(`SELECT COUNT(*) AS c FROM ${cfg.table} ${whereSql}`).get(...params).c;
  const items = db.prepare(`SELECT * FROM ${cfg.table} ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`)
    .all(...params, pageSize, (page - 1) * pageSize);

  return {
    ok: true,
    entityType,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    items
  };
}

export function lookupEntities(db, { type = 'colleges', q = '', page = 1, pageSize = 20 }) {
  const cleanType = String(type || 'colleges').toLowerCase();
  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeSize = Math.min(50, Math.max(5, parseInt(pageSize, 10) || 20));
  const search = String(q || '').trim().toLowerCase();

  let table = cleanType;
  let labelCol = 'name';
  let subCol = `''`;
  let extraWhere = 'deleted_at IS NULL';

  if (cleanType === 'colleges') subCol = `city || ', ' || state`;
  else if (cleanType === 'universities') subCol = `university_type || ' · ' || state`;
  else if (cleanType === 'courses') subCol = `stream || ' · ' || education_level`;
  else if (cleanType === 'exams') subCol = `stream || ' · ' || exam_level`;
  else if (cleanType === 'scholarships') subCol = `provider`;
  else if (cleanType === 'careers') { labelCol = 'title'; subCol = `category`; }
  else if (cleanType === 'blogs' || cleanType === 'articles') { table = 'blog_posts'; labelCol = 'title'; subCol = `category`; extraWhere = '1=1'; }
  else return { ok: false, error: `Unsupported lookup type: ${cleanType}` };

  const where = [extraWhere];
  const params = [];
  if (search) {
    where.push(`(LOWER(${labelCol}) LIKE ? OR LOWER(slug) LIKE ?)`);
    params.push(`%${search}%`, `%${search}%`);
  }
  const whereSql = `WHERE ${where.join(' AND ')}`;
  const total = db.prepare(`SELECT COUNT(*) AS c FROM ${table} ${whereSql}`).get(...params).c;
  const rows = db.prepare(`
    SELECT id, ${labelCol} AS label, ${subCol} AS sublabel, slug, status
    FROM ${table} ${whereSql}
    ORDER BY ${labelCol} ASC
    LIMIT ? OFFSET ?
  `).all(...params, safeSize, (safePage - 1) * safeSize);

  return { ok: true, total, page: safePage, pageSize: safeSize, hasMore: safePage * safeSize < total, items: rows };
}

export function getEntity(db, entityType, id) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return null;
  const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
  if (!row) return null;
  return {
    ...row,
    relations: getEntityRelations(db, entityType, id),
    versions: cfg.versioned ? listEntityVersions(db, entityType, id) : []
  };
}

function buildUniqueSlug(db, cfg, rawSlug, editId) {
  let base = slugify(rawSlug) || `${cfg.table}-${Date.now()}`;
  if (cfg.table === 'taxonomies') return base;
  const row = db.prepare(`SELECT id FROM ${cfg.table} WHERE slug = ? AND id != ?`).get(base, editId || -1);
  if (!row) return base;
  for (let i = 2; i <= 50; i++) {
    const candidate = `${base.slice(0, 86)}-${i}`;
    if (!db.prepare(`SELECT id FROM ${cfg.table} WHERE slug = ? AND id != ?`).get(candidate, editId || -1)) {
      return candidate;
    }
  }
  return `${base.slice(0, 80)}-${Date.now()}`;
}

export function saveEntity(db, entityType, input = {}, editId = null, session = null) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: `Unknown entity type: ${entityType}` };

  const actor = session?.username || 'admin';
  const existing = editId ? db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(editId) : null;
  if (editId && !existing) return { ok: false, status: 404, error: `${entityType} record not found.` };

  const next = {};
  for (const f of cfg.textFields) {
    const val = input[f] !== undefined ? input[f] : (existing ? existing[f] : '');
    next[f] = val === null || val === undefined ? '' : String(val).trim();
  }
  const NULLABLE_INT_FIELDS = new Set(['university_id', 'college_id', 'course_id', 'exam_id', 'establishment_year', 'established_year', 'parent_id', 'annual_fee', 'semester_fee', 'total_fee', 'hostel_fee']);
  for (const f of cfg.intFields) {
    const fallback = (f === 'robots_index' || f === 'is_current_session') ? 1 : (NULLABLE_INT_FIELDS.has(f) ? null : 0);
    if (input[f] !== undefined) {
      if (input[f] === '' || input[f] === null) {
        next[f] = NULLABLE_INT_FIELDS.has(f) ? null : fallback;
      } else {
        const parsed = parseInt(input[f], 10);
        next[f] = Number.isFinite(parsed) ? parsed : fallback;
      }
    } else if (existing) {
      next[f] = existing[f];
    } else {
      next[f] = fallback;
    }
  }
  for (const f of cfg.floatFields) {
    if (input[f] !== undefined) {
      next[f] = (input[f] === '' || input[f] === null) ? null : (Number.isFinite(Number(input[f])) ? Number(input[f]) : null);
    } else {
      next[f] = existing ? existing[f] : null;
    }
  }
  for (const f of cfg.jsonFields) {
    const raw = input[f] !== undefined ? input[f] : (existing ? existing[f] : (f.endsWith('schema_json') || f.endsWith('extra_json') || f.endsWith('meta_json') ? '{}' : '[]'));
    if (typeof raw === 'string') {
      try { JSON.parse(raw || '{}'); next[f] = raw || '{}'; }
      catch { next[f] = f.endsWith('schema_json') || f.endsWith('extra_json') || f.endsWith('meta_json') ? '{}' : '[]'; }
    } else {
      next[f] = JSON.stringify(raw ?? {});
    }
  }

  for (const reqField of cfg.requiredFields) {
    if (!next[reqField]) {
      return { ok: false, status: 400, error: `Missing required field: ${reqField}` };
    }
  }

  const nextStatus = input.status !== undefined ? String(input.status) : (existing?.status || 'draft');
  if (!VALID_STATUSES.has(nextStatus)) {
    return { ok: false, status: 400, error: `Invalid status "${nextStatus}".` };
  }
  next.status = nextStatus;

  if (nextStatus === 'published') {
    for (const reqPub of cfg.publishRequired) {
      if (!next[reqPub]) {
        return { ok: false, status: 400, error: `Cannot publish: required field "${reqPub}" is empty.` };
      }
    }
  }

  if (entityType !== 'fees' && entityType !== 'taxonomies') {
    const nextVerif = input.verification_status !== undefined ? String(input.verification_status) : (existing?.verification_status || 'unverified');
    if (!VALID_VERIF.has(nextVerif)) {
      return { ok: false, status: 400, error: `Invalid verification_status "${nextVerif}".` };
    }
    next.verification_status = nextVerif;
    if (input.last_verified_at !== undefined) next.last_verified_at = input.last_verified_at;
    else if (nextVerif === 'verified' && existing?.verification_status !== 'verified') next.last_verified_at = Date.now();
    else next.last_verified_at = existing?.last_verified_at || null;
  }

  if (entityType === 'fees') {
    const lbl = next.verification_label || 'estimated';
    next.verification_label = VALID_FEE_LABELS.has(lbl) ? lbl : 'estimated';
    if (next.verification_label === 'verified' && !existing?.last_verified_at) next.last_verified_at = Date.now();
    else next.last_verified_at = existing?.last_verified_at || null;
  }

  if (cfg.hasSlug) {
    if (entityType === 'taxonomies') {
      next.slug = slugify(next.slug || next.name);
      const dupTax = db.prepare('SELECT id FROM taxonomies WHERE kind = ? AND slug = ? AND id != ?').get(next.kind, next.slug, editId || -1);
      if (dupTax) return { ok: false, status: 409, error: `Taxonomy "${next.name}" already exists under ${next.kind}.` };
    } else {
      const requestedSlug = input.slug || (existing ? existing.slug : '') || next[cfg.labelField];
      if (input.strictUniqueSlug && requestedSlug) {
        const cleanSlug = slugify(requestedSlug);
        const dup = db.prepare(`SELECT id FROM ${cfg.table} WHERE slug = ? AND id != ?`).get(cleanSlug, editId || -1);
        if (dup) return { ok: false, status: 409, error: `Slug "${cleanSlug}" already exists.` };
        next.slug = cleanSlug;
      } else {
        next.slug = buildUniqueSlug(db, cfg, requestedSlug, editId);
      }
    }
  }

  if ('canonical_url' in next && cfg.routePrefix && (!next.canonical_url || (existing && existing.slug !== next.slug && next.canonical_url.includes(existing.slug)))) {
    next.canonical_url = `${ENV.PUBLIC_SITE_URL}${cfg.routePrefix}/${next.slug}/`;
  }
  if ('external_code' in next && !next.external_code) next.external_code = null;

  const now = Date.now();
  next.updated_at = now;
  if ('updated_by' in (existing || {}) || cfg.textFields.includes('data_source') || entityType === 'fees') {
    if (entityType !== 'taxonomies') next.updated_by = actor;
  }

  const allCols = Object.keys(next);
  if (!existing) {
    next.created_at = now;
    if (entityType !== 'taxonomies') next.created_by = actor;
    const cols = Object.keys(next);
    const placeholders = cols.map(() => '?').join(', ');
    const res = db.prepare(`INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${placeholders})`).run(...cols.map(c => next[c]));
    const newId = Number(res.lastInsertRowid);
    const saved = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(newId);
    if (cfg.versioned) saveEntityVersion(db, entityType, newId, saved, 'Created record', actor);
    recordAudit(db, session, {
      action: 'create',
      entityType,
      entityId: newId,
      entityLabel: saved[cfg.labelField],
      after: saved
    });
    return { ok: true, id: newId, item: getEntity(db, entityType, newId) };
  }

  // Handle safe 301 redirect if published slug changed
  let redirectCreated = null;
  if (cfg.hasSlug && cfg.routePrefix && existing.status === 'published' && existing.slug && existing.slug !== next.slug) {
    const rd = createRedirectSafe(db, `${cfg.routePrefix}/${existing.slug}/`, `${cfg.routePrefix}/${next.slug}/`, entityType, editId, actor);
    if (rd.ok) redirectCreated = rd;
  }

  const setSql = allCols.map(c => `${c} = ?`).join(', ');
  db.prepare(`UPDATE ${cfg.table} SET ${setSql} WHERE id = ?`).run(...allCols.map(c => next[c]), editId);
  const saved = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(editId);

  if (cfg.versioned) {
    saveEntityVersion(db, entityType, editId, saved, input.versionSummary || 'Updated record', actor);
  }
  recordAudit(db, session, {
    action: nextStatus !== existing.status ? `status:${nextStatus}` : 'update',
    entityType,
    entityId: editId,
    entityLabel: saved[cfg.labelField],
    before: existing,
    after: saved,
    meta: redirectCreated ? { redirectCreated } : undefined
  });

  return { ok: true, id: editId, item: getEntity(db, entityType, editId), redirectCreated };
}

export function restoreSavedEntityVersion(db, entityType, entityId, versionId, session) {
  const cfg = getEntityConfig(entityType);
  if (!cfg || !cfg.versioned) return { ok: false, status: 400, error: 'Versioning not supported for this entity.' };
  const ver = getEntityVersion(db, entityType, entityId, versionId);
  if (!ver) return { ok: false, status: 404, error: 'Saved version not found.' };
  const snap = JSON.parse(ver.snapshot_json);
  return saveEntity(db, entityType, { ...snap, versionSummary: `Restored v${ver.version_num}` }, entityId, session);
}

export function duplicateEntity(db, entityType, id, session) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: 'Unknown entity type' };
  const src = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
  if (!src) return { ok: false, status: 404, error: 'Record not found.' };

  const copy = { ...src };
  delete copy.id;
  delete copy.created_at;
  delete copy.updated_at;
  copy[cfg.labelField] = `${src[cfg.labelField]} (Copy)`;
  if (cfg.hasSlug) copy.slug = `${src.slug}-copy`;
  if ('external_code' in copy) copy.external_code = null;
  if ('status' in copy) copy.status = 'draft';
  if ('verification_status' in copy) copy.verification_status = 'unverified';
  return saveEntity(db, entityType, copy, null, session);
}

export function deleteOrArchiveEntity(db, entityType, id, { hardDelete = false } = {}, session = null) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: 'Unknown entity type' };
  const existing = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id);
  if (!existing) return { ok: false, status: 404, error: 'Record not found.' };

  const now = Date.now();
  if (!hardDelete && cfg.hasDeletedAt) {
    db.prepare(`UPDATE ${cfg.table} SET status = 'archived', deleted_at = ?, updated_at = ? WHERE id = ?`).run(now, now, id);
    recordAudit(db, session, { action: 'archive', entityType, entityId: id, entityLabel: existing[cfg.labelField], before: existing });
    return { ok: true, mode: 'archived', id };
  }

  // Dependency check before hard delete on core relational entities
  if (entityType === 'universities') {
    const colDeps = db.prepare('SELECT COUNT(*) AS c FROM colleges WHERE university_id = ? AND deleted_at IS NULL').get(id).c;
    if (colDeps > 0) {
      return { ok: false, status: 409, error: `Cannot hard-delete university with ${colDeps} linked colleges. Archive it or unlink colleges first.` };
    }
  } else if (entityType === 'courses') {
    const relDeps = db.prepare('SELECT COUNT(*) AS c FROM college_courses WHERE course_id = ?').get(id).c;
    if (relDeps > 0 && hardDelete) {
      return { ok: false, status: 409, error: `Cannot hard-delete course connected to ${relDeps} colleges. Archive it or disconnect relations first.` };
    }
  } else if (entityType === 'exams') {
    const relDeps = db.prepare('SELECT COUNT(*) AS c FROM college_exams WHERE exam_id = ?').get(id).c + db.prepare('SELECT COUNT(*) AS c FROM course_exams WHERE exam_id = ?').get(id).c;
    if (relDeps > 0 && hardDelete) {
      return { ok: false, status: 409, error: `Cannot hard-delete exam connected to ${relDeps} college/course records. Archive it or disconnect relations first.` };
    }
  }

  db.prepare(`DELETE FROM ${cfg.table} WHERE id = ?`).run(id);
  recordAudit(db, session, { action: 'hard_delete', entityType, entityId: id, entityLabel: existing[cfg.labelField], before: existing });
  return { ok: true, mode: 'deleted', id };
}

export function bulkEntityAction(db, entityType, { ids = [], action = '', value = '' }, session = null) {
  const cfg = getEntityConfig(entityType);
  if (!cfg) return { ok: false, status: 400, error: 'Unknown entity type' };
  const cleanIds = [...new Set((ids || []).map(x => parseInt(x, 10)).filter(n => Number.isFinite(n) && n > 0))];
  if (!cleanIds.length) return { ok: false, status: 400, error: 'No records selected.' };

  const now = Date.now();
  const actor = session?.username || 'admin';
  let affected = 0;

  db.exec('BEGIN');
  try {
    if (['publish', 'unpublish', 'archive'].includes(action)) {
      const targetStatus = action === 'publish' ? 'published' : (action === 'unpublish' ? 'draft' : 'archived');
      const stmt = cfg.hasDeletedAt
        ? db.prepare(`UPDATE ${cfg.table} SET status = ?, deleted_at = ?, updated_at = ? WHERE id = ?`)
        : db.prepare(`UPDATE ${cfg.table} SET status = ?, updated_at = ? WHERE id = ?`);
      for (const id of cleanIds) {
        const res = cfg.hasDeletedAt
          ? stmt.run(targetStatus, action === 'archive' ? now : null, now, id)
          : stmt.run(targetStatus, now, id);
        affected += res.changes || 0;
      }
    } else if (action === 'set_verification' && entityType !== 'fees' && entityType !== 'taxonomies') {
      if (!VALID_VERIF.has(value)) throw new Error(`Invalid verification status: ${value}`);
      const stmt = db.prepare(`UPDATE ${cfg.table} SET verification_status = ?, last_verified_at = COALESCE(?, last_verified_at), updated_at = ? WHERE id = ?`);
      for (const id of cleanIds) {
        const res = stmt.run(value, value === 'verified' ? now : null, now, id);
        affected += res.changes || 0;
      }
    } else if (action === 'update_field' && value && typeof value === 'object') {
      const field = String(value.field || '');
      if (!cfg.textFields.includes(field) && !cfg.intFields.includes(field)) {
        throw new Error(`Field "${field}" cannot be bulk-updated.`);
      }
      const stmt = db.prepare(`UPDATE ${cfg.table} SET ${field} = ?, updated_at = ? WHERE id = ?`);
      for (const id of cleanIds) {
        const res = stmt.run(value.val ?? '', now, id);
        affected += res.changes || 0;
      }
    } else if (action === 'assign_relation' && value && typeof value === 'object') {
      const relType = String(value.relationType || '');
      const targetId = parseInt(value.targetId, 10);
      for (const id of cleanIds) {
        const out = connectRelation(db, relType, id, targetId, {});
        if (out.ok) affected++;
      }
    } else if (action === 'delete') {
      for (const id of cleanIds) {
        const out = deleteOrArchiveEntity(db, entityType, id, { hardDelete: Boolean(value === 'hard') }, session);
        if (out.ok) affected++;
      }
    } else {
      throw new Error(`Unsupported bulk action: ${action}`);
    }
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { }
    return { ok: false, status: 400, error: err.message };
  }

  recordAudit(db, session, {
    action: `bulk_${action}`,
    entityType,
    entityId: cleanIds.slice(0, 20).join(','),
    entityLabel: `${affected} records`,
    meta: { count: affected, action, value, actor }
  });
  return { ok: true, affected };
}

/* ==================== EXAM YEAR VERSIONS ==================== */

export function listExamVersions(db, examId) {
  return db.prepare('SELECT * FROM exam_year_versions WHERE exam_id = ? ORDER BY is_current DESC, academic_year DESC').all(examId);
}

export function saveExamVersion(db, examId, input = {}, session = null) {
  const exam = db.prepare('SELECT * FROM exams WHERE id = ? AND deleted_at IS NULL').get(examId);
  if (!exam) return { ok: false, status: 404, error: 'Exam not found.' };
  const year = String(input.academic_year || '').trim();
  if (!year) return { ok: false, status: 400, error: 'academic_year is required (e.g. 2027-28).' };
  const now = Date.now();
  const isCurrent = input.is_current ? 1 : 0;

  db.exec('BEGIN');
  try {
    if (isCurrent) {
      db.prepare('UPDATE exam_year_versions SET is_current = 0 WHERE exam_id = ?').run(examId);
      db.prepare(`
        UPDATE exams SET academic_year = ?, important_dates = ?, eligibility = ?, exam_pattern = ?, updated_at = ?
        WHERE id = ?
      `).run(
        year,
        String(input.important_dates ?? exam.important_dates),
        String(input.eligibility ?? exam.eligibility),
        String(input.exam_pattern ?? exam.exam_pattern),
        now,
        examId
      );
    }
    db.prepare(`
      INSERT INTO exam_year_versions (
        exam_id, academic_year, is_current, important_dates, application_window,
        exam_dates, result_date, eligibility, exam_pattern, syllabus_notes,
        application_fee, official_notice_url, verification_status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(exam_id, academic_year) DO UPDATE SET
        is_current = excluded.is_current,
        important_dates = excluded.important_dates,
        application_window = excluded.application_window,
        exam_dates = excluded.exam_dates,
        result_date = excluded.result_date,
        eligibility = excluded.eligibility,
        exam_pattern = excluded.exam_pattern,
        syllabus_notes = excluded.syllabus_notes,
        application_fee = excluded.application_fee,
        official_notice_url = excluded.official_notice_url,
        verification_status = excluded.verification_status,
        updated_at = excluded.updated_at
    `).run(
      examId, year, isCurrent,
      String(input.important_dates || ''), String(input.application_window || ''),
      String(input.exam_dates || ''), String(input.result_date || ''),
      String(input.eligibility || ''), String(input.exam_pattern || ''),
      String(input.syllabus_notes || ''), String(input.application_fee || ''),
      String(input.official_notice_url || exam.official_website || ''),
      String(input.verification_status || 'pending_review'),
      now, now
    );
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch { }
    return { ok: false, status: 400, error: err.message };
  }

  recordAudit(db, session, { action: 'save_exam_year', entityType: 'exams', entityId: examId, entityLabel: `${exam.name} (${year})` });
  return { ok: true, versions: listExamVersions(db, examId) };
}

/* ==================== CENTRAL RELATIONSHIP SYSTEM ==================== */

const RELATION_SPECS = {
  college_course: { table: 'college_courses', leftCol: 'college_id', rightCol: 'course_id' },
  university_course: { table: 'university_courses', leftCol: 'university_id', rightCol: 'course_id' },
  course_exam: { table: 'course_exams', leftCol: 'course_id', rightCol: 'exam_id' },
  college_exam: { table: 'college_exams', leftCol: 'college_id', rightCol: 'exam_id' },
  university_exam: { table: 'university_exams', leftCol: 'university_id', rightCol: 'exam_id' },
  course_career: { table: 'course_careers', leftCol: 'course_id', rightCol: 'career_id' },
  college_scholarship: { table: 'college_scholarships', leftCol: 'college_id', rightCol: 'scholarship_id' },
  course_scholarship: { table: 'course_scholarships', leftCol: 'course_id', rightCol: 'scholarship_id' }
};

export function connectRelation(db, relType, leftId, rightId, meta = {}, session = null) {
  const l = parseInt(leftId, 10);
  const r = parseInt(rightId, 10);
  if (!Number.isFinite(l) || !Number.isFinite(r) || l <= 0 || r <= 0) {
    return { ok: false, status: 400, error: 'Valid leftId and rightId required.' };
  }
  const now = Date.now();
  if (relType === 'article_relation') {
    const tType = String(meta.targetType || '');
    if (!['college', 'university', 'course', 'exam', 'scholarship', 'career'].includes(tType)) {
      return { ok: false, status: 400, error: 'Invalid targetType for article_relation.' };
    }
    db.prepare('INSERT OR IGNORE INTO article_relations (article_id, target_type, target_id, created_at) VALUES (?, ?, ?, ?)').run(l, tType, r, now);
    recordAudit(db, session, { action: 'connect_relation', entityType: relType, entityId: `${l}:${tType}:${r}` });
    return { ok: true };
  }
  if (relType === 'page_relation') {
    const tType = String(meta.targetType || '');
    if (!['college', 'university', 'course', 'exam', 'scholarship', 'career', 'article'].includes(tType)) {
      return { ok: false, status: 400, error: 'Invalid targetType for page_relation.' };
    }
    db.prepare('INSERT OR IGNORE INTO page_relations (page_id, target_type, target_id, slot_key, sort_order) VALUES (?, ?, ?, ?, ?)').run(l, tType, r, String(meta.slotKey || 'related'), parseInt(meta.sortOrder || '0', 10) || 0);
    return { ok: true };
  }
  const spec = RELATION_SPECS[relType];
  if (!spec) return { ok: false, status: 400, error: `Unknown relationType: ${relType}` };

  try {
    db.prepare(`INSERT OR IGNORE INTO ${spec.table} (${spec.leftCol}, ${spec.rightCol}, created_at) VALUES (?, ?, ?)`).run(l, r, now);
    recordAudit(db, session, { action: 'connect_relation', entityType: relType, entityId: `${l}:${r}` });
    return { ok: true };
  } catch (err) {
    return { ok: false, status: 400, error: err.message };
  }
}

export function disconnectRelation(db, relType, leftId, rightId, meta = {}, session = null) {
  const l = parseInt(leftId, 10);
  const r = parseInt(rightId, 10);
  if (relType === 'article_relation') {
    db.prepare('DELETE FROM article_relations WHERE article_id = ? AND target_type = ? AND target_id = ?').run(l, String(meta.targetType || ''), r);
    recordAudit(db, session, { action: 'disconnect_relation', entityType: relType, entityId: `${l}:${r}` });
    return { ok: true };
  }
  if (relType === 'page_relation') {
    db.prepare('DELETE FROM page_relations WHERE page_id = ? AND target_type = ? AND target_id = ?').run(l, String(meta.targetType || ''), r);
    return { ok: true };
  }
  const spec = RELATION_SPECS[relType];
  if (!spec) return { ok: false, status: 400, error: `Unknown relationType: ${relType}` };
  db.prepare(`DELETE FROM ${spec.table} WHERE ${spec.leftCol} = ? AND ${spec.rightCol} = ?`).run(l, r);
  recordAudit(db, session, { action: 'disconnect_relation', entityType: relType, entityId: `${l}:${r}` });
  return { ok: true };
}

export function getEntityRelations(db, entityType, id, publishedOnly = false) {
  const pubClause = prefix => publishedOnly ? ` AND ${prefix}.status = 'published' AND ${prefix}.deleted_at IS NULL` : ` AND ${prefix}.deleted_at IS NULL`;
  if (entityType === 'colleges') {
    const col = db.prepare('SELECT university_id FROM colleges WHERE id = ?').get(id);
    const university = col?.university_id
      ? db.prepare(`SELECT id, slug, name, short_name, city, state, status FROM universities WHERE id = ? AND deleted_at IS NULL${publishedOnly ? " AND status='published'" : ''}`).get(col.university_id)
      : null;
    const courses = db.prepare(`SELECT cr.id, cr.slug, cr.name, cr.stream, cr.education_level, cr.fee_range_display, cr.status FROM college_courses cc JOIN courses cr ON cr.id = cc.course_id WHERE cc.college_id = ?${pubClause('cr')} ORDER BY cr.name`).all(id);
    const exams = db.prepare(`SELECT ex.id, ex.slug, ex.name, ex.short_name, ex.stream, ex.status FROM college_exams ce JOIN exams ex ON ex.id = ce.exam_id WHERE ce.college_id = ?${pubClause('ex')} ORDER BY ex.name`).all(id);
    const scholarships = db.prepare(`SELECT sc.id, sc.slug, sc.name, sc.provider, sc.benefit_amount, sc.status FROM college_scholarships cs JOIN scholarships sc ON sc.id = cs.scholarship_id WHERE cs.college_id = ?${pubClause('sc')} ORDER BY sc.name`).all(id);
    const fees = db.prepare(`SELECT * FROM fee_structures WHERE college_id = ?${publishedOnly ? " AND status='published'" : ''} ORDER BY id ASC`).all(id);
    const admissions = db.prepare(`SELECT id, slug, title, academic_session, cycle_status, application_fee, official_portal_url, status FROM admissions WHERE college_id = ? AND deleted_at IS NULL${publishedOnly ? " AND status='published'" : ''}`).all(id);
    const articles = db.prepare(`SELECT bp.id, bp.slug, bp.title, bp.category, bp.status FROM article_relations ar JOIN blog_posts bp ON bp.id = ar.article_id WHERE ar.target_type = 'college' AND ar.target_id = ?${publishedOnly ? " AND bp.status='published'" : ''}`).all(id);
    return { university, courses, exams, scholarships, fees, admissions, articles };
  }
  if (entityType === 'universities') {
    const colleges = db.prepare(`SELECT id, slug, name, short_name, city, state, primary_stream, fees_display, status FROM colleges WHERE university_id = ? AND deleted_at IS NULL${publishedOnly ? " AND status='published'" : ''} ORDER BY name`).all(id);
    const courses = db.prepare(`SELECT cr.id, cr.slug, cr.name, cr.stream, cr.education_level, cr.status FROM university_courses uc JOIN courses cr ON cr.id = uc.course_id WHERE uc.university_id = ?${pubClause('cr')} ORDER BY cr.name`).all(id);
    const exams = db.prepare(`SELECT ex.id, ex.slug, ex.name, ex.stream, ex.status FROM university_exams ue JOIN exams ex ON ex.id = ue.exam_id WHERE ue.university_id = ?${pubClause('ex')} ORDER BY ex.name`).all(id);
    const articles = db.prepare(`SELECT bp.id, bp.slug, bp.title, bp.category, bp.status FROM article_relations ar JOIN blog_posts bp ON bp.id = ar.article_id WHERE ar.target_type = 'university' AND ar.target_id = ?${publishedOnly ? " AND bp.status='published'" : ''}`).all(id);
    return { colleges, courses, exams, articles };
  }
  if (entityType === 'courses') {
    const colleges = db.prepare(`SELECT c.id, c.slug, c.name, c.short_name, c.city, c.state, c.fees_display, c.ownership_type, c.status FROM college_courses cc JOIN colleges c ON c.id = cc.college_id WHERE cc.course_id = ?${pubClause('c')} ORDER BY c.is_featured DESC, c.name LIMIT 40`).all(id);
    const universities = db.prepare(`SELECT u.id, u.slug, u.name, u.city, u.state, u.status FROM university_courses uc JOIN universities u ON u.id = uc.university_id WHERE uc.course_id = ?${pubClause('u')} ORDER BY u.name LIMIT 40`).all(id);
    const exams = db.prepare(`SELECT ex.id, ex.slug, ex.name, ex.short_name, ex.important_dates, ex.official_website, ex.status FROM course_exams ce JOIN exams ex ON ex.id = ce.exam_id WHERE ce.course_id = ?${pubClause('ex')} ORDER BY ex.name`).all(id);
    const careers = db.prepare(`SELECT cr.id, cr.slug, cr.title, cr.category, cr.salary_range, cr.status FROM course_careers cc JOIN careers cr ON cr.id = cc.career_id WHERE cc.course_id = ?${pubClause('cr')} ORDER BY cr.title`).all(id);
    const scholarships = db.prepare(`SELECT sc.id, sc.slug, sc.name, sc.provider, sc.benefit_amount, sc.status FROM course_scholarships cs JOIN scholarships sc ON sc.id = cs.scholarship_id WHERE cs.course_id = ?${pubClause('sc')} ORDER BY sc.name`).all(id);
    const articles = db.prepare(`SELECT bp.id, bp.slug, bp.title, bp.category, bp.status FROM article_relations ar JOIN blog_posts bp ON bp.id = ar.article_id WHERE ar.target_type = 'course' AND ar.target_id = ?${publishedOnly ? " AND bp.status='published'" : ''}`).all(id);
    return { colleges, universities, exams, careers, scholarships, articles };
  }
  if (entityType === 'exams') {
    const courses = db.prepare(`SELECT cr.id, cr.slug, cr.name, cr.stream, cr.education_level, cr.status FROM course_exams ce JOIN courses cr ON cr.id = ce.course_id WHERE ce.exam_id = ?${pubClause('cr')} ORDER BY cr.name`).all(id);
    const colleges = db.prepare(`SELECT c.id, c.slug, c.name, c.short_name, c.city, c.state, c.fees_display, c.status FROM college_exams ce JOIN colleges c ON c.id = ce.college_id WHERE ce.exam_id = ?${pubClause('c')} ORDER BY c.name LIMIT 40`).all(id);
    const universities = db.prepare(`SELECT u.id, u.slug, u.name, u.city, u.state, u.status FROM university_exams ue JOIN universities u ON u.id = ue.university_id WHERE ue.exam_id = ?${pubClause('u')} ORDER BY u.name LIMIT 40`).all(id);
    const yearVersions = listExamVersions(db, id);
    const articles = db.prepare(`SELECT bp.id, bp.slug, bp.title, bp.category, bp.status FROM article_relations ar JOIN blog_posts bp ON bp.id = ar.article_id WHERE ar.target_type = 'exam' AND ar.target_id = ?${publishedOnly ? " AND bp.status='published'" : ''}`).all(id);
    return { courses, colleges, universities, yearVersions, articles };
  }
  if (entityType === 'scholarships') {
    const colleges = db.prepare(`SELECT c.id, c.slug, c.name, c.city, c.state, c.status FROM college_scholarships cs JOIN colleges c ON c.id = cs.college_id WHERE cs.scholarship_id = ?${pubClause('c')} ORDER BY c.name`).all(id);
    const courses = db.prepare(`SELECT cr.id, cr.slug, cr.name, cr.stream, cr.status FROM course_scholarships cs JOIN courses cr ON cr.id = cs.course_id WHERE cs.scholarship_id = ?${pubClause('cr')} ORDER BY cr.name`).all(id);
    return { colleges, courses };
  }
  if (entityType === 'careers') {
    const courses = db.prepare(`SELECT cr.id, cr.slug, cr.name, cr.stream, cr.education_level, cr.status FROM course_careers cc JOIN courses cr ON cr.id = cc.course_id WHERE cc.career_id = ?${pubClause('cr')} ORDER BY cr.name`).all(id);
    return { courses };
  }
  return {};
}

/* ==================== DASHBOARD & DATA QUALITY ==================== */

export function getPlatformDashboard(db) {
  const count = (sql, ...args) => db.prepare(sql).get(...args).c;
  const totals = {
    colleges: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL"),
    collegesPublished: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND status='published'"),
    universities: count("SELECT COUNT(*) AS c FROM universities WHERE deleted_at IS NULL"),
    courses: count("SELECT COUNT(*) AS c FROM courses WHERE deleted_at IS NULL"),
    exams: count("SELECT COUNT(*) AS c FROM exams WHERE deleted_at IS NULL"),
    admissions: count("SELECT COUNT(*) AS c FROM admissions WHERE deleted_at IS NULL"),
    scholarships: count("SELECT COUNT(*) AS c FROM scholarships WHERE deleted_at IS NULL"),
    careers: count("SELECT COUNT(*) AS c FROM careers WHERE deleted_at IS NULL"),
    feeStructures: count("SELECT COUNT(*) AS c FROM fee_structures"),
    publishedPages: count("SELECT COUNT(*) AS c FROM website_pages WHERE status='published'"),
    blogArticles: count("SELECT COUNT(*) AS c FROM blog_posts"),
    publishedBlogs: count("SELECT COUNT(*) AS c FROM blog_posts WHERE status='published'"),
    draftContent:
      count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND status='draft'") +
      count("SELECT COUNT(*) AS c FROM universities WHERE deleted_at IS NULL AND status='draft'") +
      count("SELECT COUNT(*) AS c FROM courses WHERE deleted_at IS NULL AND status='draft'") +
      count("SELECT COUNT(*) AS c FROM exams WHERE deleted_at IS NULL AND status='draft'") +
      count("SELECT COUNT(*) AS c FROM blog_posts WHERE status='draft'"),
    pendingVerification:
      count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND verification_status IN ('unverified','pending_review','needs_update','outdated')") +
      count("SELECT COUNT(*) AS c FROM universities WHERE deleted_at IS NULL AND verification_status IN ('unverified','pending_review','needs_update','outdated')") +
      count("SELECT COUNT(*) AS c FROM admissions WHERE deleted_at IS NULL AND verification_status IN ('unverified','pending_review','needs_update','outdated')"),
    failedImports: count("SELECT COUNT(*) AS c FROM background_jobs WHERE job_type='import' AND status IN ('failed','partial')"),
    mediaAssets: count("SELECT COUNT(*) AS c FROM media_assets"),
    redirects: count("SELECT COUNT(*) AS c FROM url_redirects WHERE is_active=1"),
    totalLeads: count("SELECT COUNT(*) AS c FROM leads")
  };

  const missingInfo = {
    missingLogo: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND (logo_url='' OR logo_url IS NULL)"),
    missingWebsite: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND (official_website='' OR official_website IS NULL)"),
    missingFees: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND (fees_display='' OR fees_display IS NULL) AND fee_annual_min = 0"),
    missingAccreditation: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND (accreditation='' OR accreditation IS NULL)"),
    missingSeo: count("SELECT COUNT(*) AS c FROM colleges WHERE deleted_at IS NULL AND (seo_title='' OR meta_description='')"),
    missingCourseDesc: count("SELECT COUNT(*) AS c FROM courses WHERE deleted_at IS NULL AND (description='' OR eligibility_criteria='')")
  };
  totals.recordsWithMissingInfo =
    missingInfo.missingLogo + missingInfo.missingWebsite + missingInfo.missingFees + missingInfo.missingAccreditation + missingInfo.missingSeo;

  const lastPublish = db.prepare('SELECT * FROM publish_events ORDER BY id DESC LIMIT 1').get() || null;
  const maxContentUpdated = Math.max(
    db.prepare('SELECT COALESCE(MAX(updated_at),0) AS t FROM colleges').get().t,
    db.prepare('SELECT COALESCE(MAX(updated_at),0) AS t FROM courses').get().t,
    db.prepare('SELECT COALESCE(MAX(updated_at),0) AS t FROM exams').get().t,
    db.prepare('SELECT COALESCE(MAX(updated_at),0) AS t FROM universities').get().t
  );
  const pendingPublishingTasks = !lastPublish || maxContentUpdated > lastPublish.created_at ? 1 : 0;

  const recentlyUpdated = db.prepare(`
    SELECT 'colleges' AS entityType, id, name AS label, status, verification_status, updated_at FROM colleges WHERE deleted_at IS NULL
    UNION ALL
    SELECT 'courses' AS entityType, id, name AS label, status, verification_status, updated_at FROM courses WHERE deleted_at IS NULL
    UNION ALL
    SELECT 'exams' AS entityType, id, name AS label, status, verification_status, updated_at FROM exams WHERE deleted_at IS NULL
    ORDER BY updated_at DESC LIMIT 10
  `).all();

  const recentlyAdded = db.prepare(`
    SELECT 'colleges' AS entityType, id, name AS label, status, created_at FROM colleges WHERE deleted_at IS NULL
    UNION ALL
    SELECT 'universities' AS entityType, id, name AS label, status, created_at FROM universities WHERE deleted_at IS NULL
    UNION ALL
    SELECT 'courses' AS entityType, id, name AS label, status, created_at FROM courses WHERE deleted_at IS NULL
    ORDER BY created_at DESC LIMIT 10
  `).all();

  const recentAudit = db.prepare('SELECT id, actor_username, action, entity_type, entity_label, created_at FROM audit_logs ORDER BY id DESC LIMIT 12').all();

  return {
    totals: { ...totals, pendingPublishingTasks, brokenInternalLinks: 0 },
    missingInfo,
    lastPublish,
    recentlyUpdated,
    recentlyAdded,
    recentAudit
  };
}

export function getDataQualityReport(db, query = {}) {
  const category = String(query.category || 'all');
  const limit = Math.min(200, Math.max(20, parseInt(query.limit || '60', 10) || 60));

  const issues = [];
  const pushIssue = (type, severity, entityType, id, label, detail) => {
    issues.push({ issueType: type, severity, entityType, id, label, detail });
  };

  if (category === 'all' || category === 'missing_logos') {
    db.prepare("SELECT id, name, city FROM colleges WHERE deleted_at IS NULL AND (logo_url='' OR logo_url IS NULL) LIMIT ?").all(limit)
      .forEach(r => pushIssue('missing_logos', 'warning', 'colleges', r.id, r.name, `Missing logo image (${r.city || 'No city'})`));
  }
  if (category === 'all' || category === 'missing_websites') {
    db.prepare("SELECT id, name, city FROM colleges WHERE deleted_at IS NULL AND (official_website='' OR official_website IS NULL) LIMIT ?").all(limit)
      .forEach(r => pushIssue('missing_websites', 'high', 'colleges', r.id, r.name, 'Missing official website URL'));
  }
  if (category === 'all' || category === 'missing_fees') {
    db.prepare("SELECT id, name, city FROM colleges WHERE deleted_at IS NULL AND (fees_display='' OR fees_display IS NULL) AND fee_annual_min = 0 LIMIT ?").all(limit)
      .forEach(r => pushIssue('missing_fees', 'high', 'colleges', r.id, r.name, 'Missing fee structure'));
  }
  if (category === 'all' || category === 'missing_accreditation') {
    db.prepare("SELECT id, name FROM colleges WHERE deleted_at IS NULL AND (accreditation='' OR accreditation IS NULL) LIMIT ?").all(limit)
      .forEach(r => pushIssue('missing_accreditation', 'warning', 'colleges', r.id, r.name, 'Missing accreditation / statutory recognition'));
  }
  if (category === 'all' || category === 'missing_seo') {
    db.prepare("SELECT id, name FROM colleges WHERE deleted_at IS NULL AND (seo_title='' OR meta_description='') LIMIT ?").all(limit)
      .forEach(r => pushIssue('missing_seo', 'warning', 'colleges', r.id, r.name, 'Missing SEO title or meta description'));
  }
  if (category === 'all' || category === 'missing_courses') {
    db.prepare(`
      SELECT c.id, c.name FROM colleges c
      LEFT JOIN college_courses cc ON cc.college_id = c.id
      WHERE c.deleted_at IS NULL AND cc.course_id IS NULL LIMIT ?
    `).all(limit).forEach(r => pushIssue('missing_courses', 'warning', 'colleges', r.id, r.name, 'College has no connected courses in relationship table'));
  }
  if (category === 'all' || category === 'missing_eligibility') {
    db.prepare("SELECT id, name FROM courses WHERE deleted_at IS NULL AND (eligibility_criteria='' OR eligibility_criteria IS NULL) LIMIT ?").all(limit)
      .forEach(r => pushIssue('missing_eligibility', 'high', 'courses', r.id, r.name, 'Course missing eligibility criteria'));
  }
  if (category === 'all' || category === 'duplicates') {
    db.prepare(`
      SELECT LOWER(name) AS lname, city, COUNT(*) AS c, MIN(id) AS firstId, MAX(name) AS sampleName
      FROM colleges WHERE deleted_at IS NULL
      GROUP BY LOWER(name), LOWER(city) HAVING c > 1 LIMIT ?
    `).all(limit).forEach(r => pushIssue('duplicates', 'high', 'colleges', r.firstId, r.sampleName, `${r.c} duplicate records in ${r.city || 'same city'}`));
  }
  if (category === 'all' || category === 'outdated') {
    db.prepare("SELECT id, name, academic_year FROM exams WHERE deleted_at IS NULL AND (academic_year < '2026-27' OR verification_status = 'outdated') LIMIT ?").all(limit)
      .forEach(r => pushIssue('outdated', 'high', 'exams', r.id, r.name, `Academic year "${r.academic_year}" needs update`));
  }
  if (category === 'all' || category === 'unverified') {
    db.prepare("SELECT id, name, verification_status FROM colleges WHERE deleted_at IS NULL AND verification_status IN ('unverified','pending_review','needs_update') LIMIT ?").all(limit)
      .forEach(r => pushIssue('unverified', 'info', 'colleges', r.id, r.name, `Verification state: ${r.verification_status}`));
  }

  return { ok: true, count: issues.length, issues };
}
