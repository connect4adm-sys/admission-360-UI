import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { ENV, ROOT_DIR } from './env.mjs';

function loadSiteData() {
  const code = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.A360_DATA || {};
}

function slugifyStr(str) {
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

function hasColumn(db, table, col) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  return cols.some(c => c.name === col);
}

function inferUniversityName(college) {
  const acc = String(college.accreditation || '');
  const name = String(college.name || '');
  if (/^IIT\b/i.test(college.short || '') || /Indian Institute of Technology/i.test(name)) return name;
  if (/^IIM\b/i.test(college.short || '') || /Indian Institute of Management/i.test(name)) return name;
  if (/^AIIMS\b/i.test(college.short || '') || /All India Institute of Medical Sciences/i.test(name)) return name;
  if (/^NLSIU\b/i.test(college.short || '')) return 'National Law School of India University (NLSIU)';
  if (/^NIFT\b/i.test(college.short || '')) return 'National Institute of Fashion Technology (NIFT)';
  if (/Deemed/i.test(acc) || /\bUniversity\b/i.test(name)) return name;
  const aff = acc.match(/([A-Za-z\s.&()]+?\bUniversity(?:\s*\([^)]+\))?)\s+affiliated/i);
  if (aff) return aff[1].trim();
  if (/AKTU/i.test(acc)) return 'Dr. A.P.J. Abdul Kalam Technical University (AKTU)';
  if (/GGSIPU/i.test(acc)) return 'Guru Gobind Singh Indraprastha University (GGSIPU)';
  if (/University of Mumbai/i.test(acc)) return 'University of Mumbai';
  if (/Anna University/i.test(acc)) return 'Anna University, Chennai';
  if (/Savitribai Phule Pune University|SPPU/i.test(acc)) return 'Savitribai Phule Pune University (SPPU)';
  if (/VTU/i.test(acc)) return 'Visvesvaraya Technological University (VTU)';
  if (/MAKAUT/i.test(acc)) return 'Maulana Abul Kalam Azad University of Technology (MAKAUT)';
  if (/Rajasthan Technical University|RTU/i.test(acc)) return 'Rajasthan Technical University (RTU)';
  if (/RGPV/i.test(acc)) return 'Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)';
  if (/PTU/i.test(acc)) return 'I.K. Gujral Punjab Technical University (IKGPTU)';
  if (/GTU/i.test(acc)) return 'Gujarat Technological University (GTU)';
  if (/DBATU/i.test(acc)) return 'Dr. Babasaheb Ambedkar Technological University (DBATU)';
  if (/Delhi University|DU\b/i.test(acc)) return 'University of Delhi';
  if (/CCS University/i.test(acc)) return 'Chaudhary Charan Singh University (CCSU)';
  return '';
}

function mapVerification(raw) {
  const s = String(raw || '').toLowerCase();
  if (s.includes('requires') || s.includes('pending')) return 'pending_review';
  if (s.includes('verified') && !s.includes('unverified')) return 'verified';
  if (s.includes('needs')) return 'needs_update';
  if (s.includes('outdated')) return 'outdated';
  return 'unverified';
}

function parseFeeMax(str, minVal) {
  const nums = [...String(str || '').matchAll(/([\d,]+(?:\.\d+)?)\s*(L|Lakh|Lakhs|k)?/gi)].map(m => {
    const base = parseFloat(m[1].replace(/,/g, '')) || 0;
    const unit = (m[2] || '').toLowerCase();
    if (unit.startsWith('l')) return Math.round(base * 100000);
    if (unit === 'k') return Math.round(base * 1000);
    return Math.round(base);
  }).filter(n => n >= 1000);
  if (!nums.length) return minVal || 0;
  return Math.max(minVal || 0, ...nums);
}

export function initEduSchema(db) {
  db.exec(`
    /* 1. Multi-user RBAC, Audit Logs & Entity Version History */
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL DEFAULT '',
      display_name TEXT NOT NULL DEFAULT 'Administrator',
      role TEXT NOT NULL DEFAULT 'read_only' CHECK (role IN ('super_admin','content_admin','education_data_admin','reviewer','read_only')),
      password_hash TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_id INTEGER,
      actor_username TEXT NOT NULL DEFAULT 'system',
      actor_role TEXT NOT NULL DEFAULT 'system',
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL DEFAULT '',
      entity_label TEXT NOT NULL DEFAULT '',
      before_json TEXT,
      after_json TEXT,
      meta_json TEXT,
      ip_hash TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS entity_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL,
      entity_id INTEGER NOT NULL,
      version_num INTEGER NOT NULL DEFAULT 1,
      snapshot_json TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL DEFAULT 'admin',
      created_at INTEGER NOT NULL
    );

    /* 2. Centralized Taxonomies */
    CREATE TABLE IF NOT EXISTS taxonomies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kind TEXT NOT NULL,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      parent_id INTEGER,
      description TEXT NOT NULL DEFAULT '',
      meta_json TEXT NOT NULL DEFAULT '{}',
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived')),
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      UNIQUE(kind, slug)
    );

    /* 3. Universities */
    CREATE TABLE IF NOT EXISTS universities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_code TEXT UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL DEFAULT '',
      university_type TEXT NOT NULL DEFAULT 'State Public',
      ownership_type TEXT NOT NULL DEFAULT 'Government',
      established_year INTEGER,
      country TEXT NOT NULL DEFAULT 'India',
      state TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      accreditation TEXT NOT NULL DEFAULT '',
      recognition TEXT NOT NULL DEFAULT '',
      nirf_rank TEXT NOT NULL DEFAULT '',
      official_website TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL DEFAULT '',
      logo_url TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      campuses_json TEXT NOT NULL DEFAULT '[]',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      academic_year TEXT NOT NULL DEFAULT '2026-27',
      internal_notes TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      schema_json TEXT NOT NULL DEFAULT '{}',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    /* 4. Colleges (10,000+ Scale Ready) */
    CREATE TABLE IF NOT EXISTS colleges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_code TEXT UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      official_name TEXT NOT NULL DEFAULT '',
      short_name TEXT NOT NULL DEFAULT '',
      university_id INTEGER REFERENCES universities(id) ON DELETE SET NULL,
      logo_url TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      institution_type TEXT NOT NULL DEFAULT 'College',
      ownership_type TEXT NOT NULL DEFAULT 'Private',
      establishment_year INTEGER,
      primary_stream TEXT NOT NULL DEFAULT 'Engineering',
      degree_levels TEXT NOT NULL DEFAULT 'UG Degree',
      country TEXT NOT NULL DEFAULT 'India',
      state TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      district TEXT NOT NULL DEFAULT '',
      region_cluster TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      pin_code TEXT NOT NULL DEFAULT '',
      latitude REAL,
      longitude REAL,
      accreditation TEXT NOT NULL DEFAULT '',
      recognition TEXT NOT NULL DEFAULT '',
      approvals TEXT NOT NULL DEFAULT '',
      nirf_rank TEXT NOT NULL DEFAULT '',
      official_website TEXT NOT NULL DEFAULT '',
      admissions_url TEXT NOT NULL DEFAULT '',
      contact_email TEXT NOT NULL DEFAULT '',
      contact_phone TEXT NOT NULL DEFAULT '',
      courses_summary TEXT NOT NULL DEFAULT '',
      specialisations_json TEXT NOT NULL DEFAULT '[]',
      admission_process TEXT NOT NULL DEFAULT '',
      exams_summary TEXT NOT NULL DEFAULT '',
      eligibility_summary TEXT NOT NULL DEFAULT '',
      duration_summary TEXT NOT NULL DEFAULT '',
      education_mode TEXT NOT NULL DEFAULT 'Full-time Offline',
      fees_display TEXT NOT NULL DEFAULT '',
      total_fee_display TEXT NOT NULL DEFAULT '',
      fee_annual_min INTEGER NOT NULL DEFAULT 0,
      fee_annual_max INTEGER NOT NULL DEFAULT 0,
      hostel_fee_display TEXT NOT NULL DEFAULT '',
      placement_report TEXT NOT NULL DEFAULT '',
      median_salary TEXT NOT NULL DEFAULT '',
      average_salary TEXT NOT NULL DEFAULT '',
      highest_salary TEXT NOT NULL DEFAULT '',
      internship_info TEXT NOT NULL DEFAULT '',
      recruiters_json TEXT NOT NULL DEFAULT '[]',
      is_featured INTEGER NOT NULL DEFAULT 0,
      has_dedicated_page INTEGER NOT NULL DEFAULT 0,
      extra_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      academic_year TEXT NOT NULL DEFAULT '2026-27',
      internal_notes TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      schema_json TEXT NOT NULL DEFAULT '{}',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    /* 5. Courses & Programmes */
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_code TEXT UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Engineering',
      stream TEXT NOT NULL DEFAULT 'Engineering',
      education_level TEXT NOT NULL DEFAULT 'UG',
      degree_type TEXT NOT NULL DEFAULT 'Degree',
      duration TEXT NOT NULL DEFAULT '',
      education_mode TEXT NOT NULL DEFAULT 'Full-time',
      specialisations_json TEXT NOT NULL DEFAULT '[]',
      eligibility_criteria TEXT NOT NULL DEFAULT '',
      admission_requirements TEXT NOT NULL DEFAULT '',
      fee_range_display TEXT NOT NULL DEFAULT '',
      exams_summary TEXT NOT NULL DEFAULT '',
      career_goal TEXT NOT NULL DEFAULT '',
      career_opportunities TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      has_dedicated_page INTEGER NOT NULL DEFAULT 0,
      extra_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      academic_year TEXT NOT NULL DEFAULT '2026-27',
      internal_notes TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      schema_json TEXT NOT NULL DEFAULT '{}',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    /* 6. Examinations & Year-Versioned Schedules */
    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      external_code TEXT UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL DEFAULT '',
      exam_category TEXT NOT NULL DEFAULT 'Entrance',
      exam_level TEXT NOT NULL DEFAULT 'National',
      stream TEXT NOT NULL DEFAULT 'Engineering',
      conducting_authority TEXT NOT NULL DEFAULT '',
      exam_mode TEXT NOT NULL DEFAULT 'CBT (Online)',
      description TEXT NOT NULL DEFAULT '',
      eligibility TEXT NOT NULL DEFAULT '',
      exam_pattern TEXT NOT NULL DEFAULT '',
      syllabus_summary TEXT NOT NULL DEFAULT '',
      important_dates TEXT NOT NULL DEFAULT '',
      application_process TEXT NOT NULL DEFAULT '',
      application_fee TEXT NOT NULL DEFAULT '',
      official_website TEXT NOT NULL DEFAULT '',
      counselling_path TEXT NOT NULL DEFAULT '',
      preparation_resources TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      academic_year TEXT NOT NULL DEFAULT '2026-27',
      internal_notes TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      schema_json TEXT NOT NULL DEFAULT '{}',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS exam_year_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      academic_year TEXT NOT NULL,
      is_current INTEGER NOT NULL DEFAULT 0,
      important_dates TEXT NOT NULL DEFAULT '',
      application_window TEXT NOT NULL DEFAULT '',
      exam_dates TEXT NOT NULL DEFAULT '',
      result_date TEXT NOT NULL DEFAULT '',
      eligibility TEXT NOT NULL DEFAULT '',
      exam_pattern TEXT NOT NULL DEFAULT '',
      syllabus_notes TEXT NOT NULL DEFAULT '',
      application_fee TEXT NOT NULL DEFAULT '',
      official_notice_url TEXT NOT NULL DEFAULT '',
      verification_status TEXT NOT NULL DEFAULT 'pending_review',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      UNIQUE(exam_id, academic_year)
    );

    /* 7. Admissions & Eligibility Cycles */
    CREATE TABLE IF NOT EXISTS admissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      college_id INTEGER REFERENCES colleges(id) ON DELETE SET NULL,
      university_id INTEGER REFERENCES universities(id) ON DELETE SET NULL,
      course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL,
      exam_id INTEGER REFERENCES exams(id) ON DELETE SET NULL,
      academic_session TEXT NOT NULL DEFAULT '2026-27',
      is_current_session INTEGER NOT NULL DEFAULT 1,
      city TEXT NOT NULL DEFAULT '',
      streams_summary TEXT NOT NULL DEFAULT '',
      application_start_date TEXT NOT NULL DEFAULT '',
      application_end_date TEXT NOT NULL DEFAULT '',
      application_fee TEXT NOT NULL DEFAULT '',
      application_fee_num INTEGER NOT NULL DEFAULT 0,
      cycle_status TEXT NOT NULL DEFAULT 'Open',
      eligibility_rules TEXT NOT NULL DEFAULT '',
      entrance_requirements TEXT NOT NULL DEFAULT '',
      counselling_process TEXT NOT NULL DEFAULT '',
      seat_intake_info TEXT NOT NULL DEFAULT '',
      documents_required TEXT NOT NULL DEFAULT '',
      admission_instructions TEXT NOT NULL DEFAULT '',
      official_portal_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      internal_notes TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    /* 8. Fee Structures & Scholarships */
    CREATE TABLE IF NOT EXISTS fee_structures (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      college_id INTEGER REFERENCES colleges(id) ON DELETE CASCADE,
      university_id INTEGER REFERENCES universities(id) ON DELETE SET NULL,
      course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL,
      programme_label TEXT NOT NULL DEFAULT '',
      academic_session TEXT NOT NULL DEFAULT '2026-27',
      annual_fee INTEGER,
      semester_fee INTEGER,
      total_fee INTEGER,
      hostel_fee INTEGER,
      additional_charges TEXT NOT NULL DEFAULT '',
      display_text TEXT NOT NULL DEFAULT '',
      applicable_conditions TEXT NOT NULL DEFAULT '',
      verification_label TEXT NOT NULL DEFAULT 'estimated' CHECK (verification_label IN ('verified','estimated','unavailable')),
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS scholarships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      provider TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Government',
      benefit_amount TEXT NOT NULL DEFAULT '',
      eligibility TEXT NOT NULL DEFAULT '',
      application_dates TEXT NOT NULL DEFAULT '',
      required_documents TEXT NOT NULL DEFAULT '',
      application_procedure TEXT NOT NULL DEFAULT '',
      official_url TEXT NOT NULL DEFAULT '',
      academic_year TEXT NOT NULL DEFAULT '2026-27',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      internal_notes TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    /* 9. Career Information */
    CREATE TABLE IF NOT EXISTS careers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Technology',
      salary_range TEXT NOT NULL DEFAULT '',
      required_skills TEXT NOT NULL DEFAULT '',
      top_recruiters TEXT NOT NULL DEFAULT '',
      growth_outlook TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
      verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified','pending_review','verified','needs_update','outdated')),
      data_source TEXT NOT NULL DEFAULT '',
      last_verified_at INTEGER,
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      deleted_at INTEGER
    );

    /* 10. Central Relationship Junction Tables */
    CREATE TABLE IF NOT EXISTS college_courses (
      college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      intake_seats INTEGER,
      annual_fee_override INTEGER,
      duration_override TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      PRIMARY KEY (college_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS university_courses (
      university_id INTEGER NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      notes TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      PRIMARY KEY (university_id, course_id)
    );

    CREATE TABLE IF NOT EXISTS course_exams (
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      is_primary INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (course_id, exam_id)
    );

    CREATE TABLE IF NOT EXISTS college_exams (
      college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      cutoff_note TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      PRIMARY KEY (college_id, exam_id)
    );

    CREATE TABLE IF NOT EXISTS university_exams (
      university_id INTEGER NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
      exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (university_id, exam_id)
    );

    CREATE TABLE IF NOT EXISTS course_careers (
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      career_id INTEGER NOT NULL REFERENCES careers(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (course_id, career_id)
    );

    CREATE TABLE IF NOT EXISTS college_scholarships (
      college_id INTEGER NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
      scholarship_id INTEGER NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (college_id, scholarship_id)
    );

    CREATE TABLE IF NOT EXISTS course_scholarships (
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      scholarship_id INTEGER NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (course_id, scholarship_id)
    );

    CREATE TABLE IF NOT EXISTS article_relations (
      article_id INTEGER NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL CHECK (target_type IN ('college','university','course','exam','scholarship','career')),
      target_id INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (article_id, target_type, target_id)
    );

    /* 11. Website Pages CMS & Page Relations */
    CREATE TABLE IF NOT EXISTS website_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_key TEXT NOT NULL UNIQUE,
      route_path TEXT NOT NULL UNIQUE,
      page_type TEXT NOT NULL DEFAULT 'landing',
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      hero_json TEXT NOT NULL DEFAULT '{}',
      sections_json TEXT NOT NULL DEFAULT '[]',
      banners_json TEXT NOT NULL DEFAULT '[]',
      ctas_json TEXT NOT NULL DEFAULT '[]',
      featured_json TEXT NOT NULL DEFAULT '{}',
      faqs_json TEXT NOT NULL DEFAULT '[]',
      internal_links_json TEXT NOT NULL DEFAULT '[]',
      seo_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      schema_json TEXT NOT NULL DEFAULT '{}',
      robots_index INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft','published','archived')),
      updated_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS page_relations (
      page_id INTEGER NOT NULL REFERENCES website_pages(id) ON DELETE CASCADE,
      target_type TEXT NOT NULL CHECK (target_type IN ('college','university','course','exam','scholarship','career','article')),
      target_id INTEGER NOT NULL,
      slot_key TEXT NOT NULL DEFAULT 'related',
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (page_id, target_type, target_id, slot_key)
    );

    /* 12. Media Library, Redirects, Site Settings, Background Jobs & Publish Log */
    CREATE TABLE IF NOT EXISTS media_assets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      file_path TEXT NOT NULL UNIQUE,
      filename TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      size_bytes INTEGER NOT NULL DEFAULT 0,
      sha256 TEXT NOT NULL DEFAULT '',
      alt_text TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL DEFAULT '',
      uploaded_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS url_redirects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      from_path TEXT NOT NULL UNIQUE,
      to_path TEXT NOT NULL,
      http_status INTEGER NOT NULL DEFAULT 301 CHECK (http_status IN (301, 302)),
      entity_type TEXT NOT NULL DEFAULT '',
      entity_id INTEGER,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      setting_key TEXT PRIMARY KEY,
      group_name TEXT NOT NULL DEFAULT 'general',
      value_json TEXT NOT NULL DEFAULT '{}',
      is_public INTEGER NOT NULL DEFAULT 1,
      updated_by TEXT NOT NULL DEFAULT 'system',
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS background_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_type TEXT NOT NULL,
      entity_type TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','partial','failed')),
      total_rows INTEGER NOT NULL DEFAULT 0,
      processed_rows INTEGER NOT NULL DEFAULT 0,
      success_rows INTEGER NOT NULL DEFAULT 0,
      failed_rows INTEGER NOT NULL DEFAULT 0,
      skipped_rows INTEGER NOT NULL DEFAULT 0,
      mode TEXT NOT NULL DEFAULT 'upsert',
      filename TEXT NOT NULL DEFAULT '',
      params_json TEXT NOT NULL DEFAULT '{}',
      summary_json TEXT NOT NULL DEFAULT '{}',
      errors_json TEXT NOT NULL DEFAULT '[]',
      payload_text TEXT,
      created_by TEXT NOT NULL DEFAULT 'system',
      created_at INTEGER NOT NULL,
      started_at INTEGER,
      finished_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS publish_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trigger_type TEXT NOT NULL DEFAULT 'manual',
      actor_username TEXT NOT NULL DEFAULT 'system',
      status TEXT NOT NULL DEFAULT 'success',
      summary_json TEXT NOT NULL DEFAULT '{}',
      error_message TEXT NOT NULL DEFAULT '',
      duration_ms INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    /* 13. High-Scale Performance Indexes */
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_logs(entity_type, entity_id);
    CREATE INDEX IF NOT EXISTS idx_ver_entity ON entity_versions(entity_type, entity_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_tax_kind ON taxonomies(kind, status, sort_order);

    CREATE INDEX IF NOT EXISTS idx_uni_status_state ON universities(status, state, city);
    CREATE INDEX IF NOT EXISTS idx_uni_deleted ON universities(deleted_at);

    CREATE INDEX IF NOT EXISTS idx_col_status_facet ON colleges(status, primary_stream, state, city);
    CREATE INDEX IF NOT EXISTS idx_col_status_type_fee ON colleges(status, ownership_type, fee_annual_min);
    CREATE INDEX IF NOT EXISTS idx_col_name ON colleges(name);
    CREATE INDEX IF NOT EXISTS idx_col_univ ON colleges(university_id);
    CREATE INDEX IF NOT EXISTS idx_col_verif ON colleges(verification_status);
    CREATE INDEX IF NOT EXISTS idx_col_deleted ON colleges(deleted_at);

    CREATE INDEX IF NOT EXISTS idx_course_facet ON courses(status, stream, education_level);
    CREATE INDEX IF NOT EXISTS idx_course_deleted ON courses(deleted_at);

    CREATE INDEX IF NOT EXISTS idx_exam_facet ON exams(status, stream, exam_level);
    CREATE INDEX IF NOT EXISTS idx_exam_deleted ON exams(deleted_at);

    CREATE INDEX IF NOT EXISTS idx_adm_status_sess ON admissions(status, academic_session, is_current_session);
    CREATE INDEX IF NOT EXISTS idx_fee_col_course ON fee_structures(college_id, course_id);
    CREATE INDEX IF NOT EXISTS idx_schol_status ON scholarships(status, category);
    CREATE INDEX IF NOT EXISTS idx_careers_status ON careers(status, category);

    CREATE INDEX IF NOT EXISTS idx_media_cat ON media_assets(category);
    CREATE INDEX IF NOT EXISTS idx_redir_active ON url_redirects(from_path, is_active);
    CREATE INDEX IF NOT EXISTS idx_jobs_created ON background_jobs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_pub_created ON publish_events(created_at DESC);
  `);

  /* Safely extend admin_sessions with user_id, username, role columns */
  if (!hasColumn(db, 'admin_sessions', 'user_id')) {
    db.exec(`ALTER TABLE admin_sessions ADD COLUMN user_id INTEGER;`);
  }
  if (!hasColumn(db, 'admin_sessions', 'username')) {
    db.exec(`ALTER TABLE admin_sessions ADD COLUMN username TEXT NOT NULL DEFAULT 'superadmin';`);
  }
  if (!hasColumn(db, 'admin_sessions', 'role')) {
    db.exec(`ALTER TABLE admin_sessions ADD COLUMN role TEXT NOT NULL DEFAULT 'super_admin';`);
  }

  seedInitialData(db);
}

function seedInitialData(db) {
  const now = Date.now();

  /* A. Seed Primary Super Admin user synced with admin_config */
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM admin_users').get().c;
  if (userCount === 0) {
    const cfg = db.prepare('SELECT password_hash FROM admin_config WHERE id = 1').get();
    if (cfg) {
      db.prepare(`
        INSERT INTO admin_users (username, email, display_name, role, password_hash, is_active, created_at, updated_at)
        VALUES ('superadmin', 'hello@admission-360.com', 'Primary Super Admin', 'super_admin', ?, 1, ?, ?)
      `).run(cfg.password_hash, now, now);
    }
  }

  /* B. Seed Taxonomies */
  const taxCount = db.prepare('SELECT COUNT(*) AS c FROM taxonomies').get().c;
  if (taxCount === 0) {
    const insTax = db.prepare(`
      INSERT OR IGNORE INTO taxonomies (kind, slug, name, description, sort_order, status, created_at, updated_at)
      VALUES (?, ?, ?, '', ?, 'published', ?, ?)
    `);
    const defs = [
      ['stream', ['Engineering', 'Management', 'Medical', 'Law', 'Design', 'Commerce', 'Computer Applications', 'Study Abroad', 'After 10th']],
      ['education_level', ['UG', 'PG', 'Diploma', 'Doctorate', 'Online Degree', 'Certificate']],
      ['ownership_type', ['Government', 'Private', 'Deemed', 'Autonomous', 'Semi-Government']],
      ['institution_type', ['University', 'College', 'Institute of National Importance', 'Autonomous Institute']],
      ['exam_level', ['National', 'State', 'University', 'International']],
      ['content_category', ['Admission Guide', 'Engineering', 'NEET & Medical', 'Counselling Guide', 'Exam Documents', 'Cost & Finance', 'Consumer Alert', 'After 10th']],
      ['career_category', ['Software & AI', 'Management & Consulting', 'Healthcare & Clinical', 'Corporate & Constitutional Law', 'Product & Design', 'Finance & Accounting']]
    ];
    for (const [kind, items] of defs) {
      items.forEach((name, idx) => insTax.run(kind, slugifyStr(name), name, idx + 1, now, now));
    }
  }

  /* C. Seed Core Education Database from A360_DATA if colleges table is empty */
  const colCount = db.prepare('SELECT COUNT(*) AS c FROM colleges').get().c;
  if (colCount === 0) {
    const data = loadSiteData();
    const colleges = Array.isArray(data.colleges) ? data.colleges : [];
    const programmes = Array.isArray(data.programmes) ? data.programmes : [];
    const exams = Array.isArray(data.exams) ? data.exams : [];
    const liveForms = Array.isArray(data.liveForms) ? data.liveForms : [];
    const onlineUnis = Array.isArray(data.onlineUniversities) ? data.onlineUniversities : [];

    db.exec('BEGIN');
    try {
      const uniMap = new Map();
      const insUni = db.prepare(`
        INSERT OR IGNORE INTO universities (
          external_code, slug, name, short_name, university_type, ownership_type,
          country, state, city, accreditation, official_website, status,
          verification_status, data_source, academic_year, seo_title, meta_description,
          canonical_url, created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'India', ?, ?, ?, ?, 'published', ?, 'Verified Site Catalog', '2026-27', ?, ?, ?, 'seed', 'seed', ?, ?)
      `);

      const ensureUni = (uniName, defaults = {}) => {
        const cleanName = String(uniName || '').trim();
        if (!cleanName) return null;
        const slug = slugifyStr(cleanName);
        if (uniMap.has(slug)) return uniMap.get(slug);
        const existing = db.prepare('SELECT id FROM universities WHERE slug = ?').get(slug);
        if (existing) {
          uniMap.set(slug, existing.id);
          return existing.id;
        }
        const own = /Government|IIT|IIM|AIIMS|Delhi|Mumbai|Anna|SPPU|VTU|AKTU|GGSIPU|NLSIU|NIFT|MAKAUT|RGPV|RTU|GTU|PTU|DBATU/i.test(cleanName) ? 'Government' : (defaults.ownership || 'Private');
        const uType = /Deemed/i.test(defaults.accreditation || '') ? 'Deemed University' : (own === 'Government' ? 'Public University' : 'Private University');
        const seoTitle = `${cleanName} — Admissions, Courses & Affiliated Colleges | Admission-360`;
        const metaDesc = `Explore ${cleanName} programmes, affiliated colleges, entrance exams, approvals, and official portals on Admission-360.`;
        const res = insUni.run(
          `uni-${slug.slice(0, 40)}`,
          slug,
          cleanName,
          defaults.short || cleanName.slice(0, 18),
          uType,
          own,
          defaults.state || '',
          defaults.city || '',
          defaults.accreditation || '',
          defaults.url || '',
          defaults.verif || 'pending_review',
          seoTitle.slice(0, 160),
          metaDesc.slice(0, 240),
          `${ENV.PUBLIC_SITE_URL}/universities/${slug}/`,
          now,
          now
        );
        const id = Number(res.lastInsertRowid);
        uniMap.set(slug, id);
        return id;
      };

      /* Seed online universities as well */
      for (const ou of onlineUnis) {
        ensureUni(ou.name, {
          city: ou.city || '',
          ownership: 'UGC-DEB Entitled',
          accreditation: `${ou.level || 'UG & PG'} · ${ou.examMode || ''}`,
          url: ou.officialUrl || '',
          verif: 'verified'
        });
      }

      /* Seed 53 Real Colleges */
      const insCol = db.prepare(`
        INSERT OR IGNORE INTO colleges (
          external_code, slug, name, official_name, short_name, university_id,
          logo_url, cover_image, description, institution_type, ownership_type,
          establishment_year, primary_stream, degree_levels, country, state, city,
          region_cluster, accreditation, approvals, nirf_rank, official_website,
          admissions_url, courses_summary, exams_summary, fees_display,
          total_fee_display, fee_annual_min, fee_annual_max, is_featured,
          has_dedicated_page, status, verification_status, data_source,
          last_verified_at, academic_year, seo_title, meta_description,
          canonical_url, og_image, created_by, updated_by, created_at, updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, 'India', ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, 'published', ?, ?,
          ?, '2026-27', ?, ?,
          ?, ?, 'seed', 'seed', ?, ?
        )
      `);

      const insFee = db.prepare(`
        INSERT INTO fee_structures (
          title, college_id, university_id, programme_label, academic_session,
          annual_fee, total_fee, display_text, applicable_conditions,
          verification_label, status, data_source, last_verified_at, created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, '2026-27', ?, ?, ?, ?, ?, 'published', ?, ?, 'seed', 'seed', ?, ?)
      `);

      const collegeBySlugOrName = [];
      for (const c of colleges) {
        const slug = c.slug ? String(c.slug).trim() : slugifyStr(c.name);
        const inferredUni = inferUniversityName(c);
        const verif = mapVerification(c.verificationStatus);
        const uniId = inferredUni ? ensureUni(inferredUni, {
          state: c.state || '',
          city: c.city || '',
          accreditation: c.accreditation || '',
          url: c.officialUrl || '',
          short: c.short || '',
          verif
        }) : null;
        const annualMin = Number(c.feeNum) || 0;
        const annualMax = parseFeeMax(c.fees, annualMin);
        const feeTotalParsed = parseFeeMax(c.totalFee, 0);
        const instType = /University/i.test(c.name) ? 'University Campus' : (/IIT|IIM|AIIMS|NLSIU|NIFT/i.test(c.short || '') ? 'Institute of National Importance' : 'College');
        const seoTitle = `${c.name} (${c.short || c.city}) — Fees, Admissions & Cutoffs | Admission-360`.slice(0, 160);
        const metaDesc = `${c.name} in ${c.city}, ${c.state}: ${c.fees || 'Verify official fees'}, ${c.exams || 'Entrance details'}, ${c.accreditation || 'approvals'}.`.slice(0, 240);
        const canonical = `${ENV.PUBLIC_SITE_URL}/colleges/${slug}/`;
        const imgPath = c.img || 'assets/img/og-admission-360.jpg';
        const desc = `${c.name} (${c.short || ''}) is a ${c.type || 'recognized'} institution located in ${c.city}, ${c.state}${c.est ? ` established in ${c.est}` : ''}. Programmes include ${c.courses || c.stream}. Accreditation & approvals: ${c.accreditation || 'Verify official statutory disclosures'}.`;

        const res = insCol.run(
          c.id, slug, c.name, c.name, c.short || '', uniId,
          imgPath, imgPath, desc, instType, c.type || 'Private',
          c.est || null, c.stream || 'Engineering', c.degree || 'UG Degree', c.state || '', c.city || '',
          c.regionCluster || '', c.accreditation || '', c.accreditation || '', c.nirf2025 || '', c.officialUrl || '',
          c.admissionsUrl || c.officialUrl || '', c.courses || '', c.exams || '', c.fees || '',
          c.totalFee || '', annualMin, annualMax, c.featured ? 1 : 0,
          c.slug ? 1 : 0, verif, c.sourceUrl || c.officialUrl || 'Official Portal',
          now, seoTitle, metaDesc, canonical, imgPath, now, now
        );
        const colId = Number(res.lastInsertRowid);
        collegeBySlugOrName.push({ id: colId, slug, raw: c, uniId });

        if (c.fees || annualMin > 0) {
          const verifLabel = verif === 'verified' ? 'verified' : (annualMin > 0 ? 'estimated' : 'unavailable');
          insFee.run(
            `${c.short || c.name} Indicative Fee`,
            colId,
            uniId,
            c.courses || c.stream || 'Primary Programme',
            annualMin > 0 ? annualMin : null,
            feeTotalParsed > 0 ? feeTotalParsed : null,
            c.fees || '',
            c.totalFee || 'Confirm exact semester & hostel breakdown on official college portal.',
            verifLabel,
            c.sourceUrl || c.officialUrl || '',
            now,
            now,
            now
          );
        }
      }

      /* Seed 27 Real Courses */
      const insCourse = db.prepare(`
        INSERT OR IGNORE INTO courses (
          external_code, slug, name, category, stream, education_level,
          duration, eligibility_criteria, fee_range_display, exams_summary,
          career_goal, description, has_dedicated_page, extra_json, status,
          verification_status, data_source, academic_year, seo_title,
          meta_description, canonical_url, created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'verified', 'Admission-360 Programme Catalog', '2026-27', ?, ?, ?, 'seed', 'seed', ?, ?)
      `);
      const courseRows = [];
      for (const p of programmes) {
        const slug = slugifyStr(p.title);
        const guideSlug = String(p.slug || '').trim();
        const hasDedicated = guideSlug && ['btech', 'mba', 'mbbs', 'bba-bca', 'law-clat', 'bcom-commerce', 'polytechnic-after-10th'].includes(guideSlug) ? 1 : 0;
        const seoTitle = `${p.title} — Eligibility, Fees, Entrance Exams & Top Colleges | Admission-360`.slice(0, 160);
        const metaDesc = `${p.title} (${p.duration}, ${p.level}): Eligibility ${p.eligibility}. Entrance exams: ${p.exams}.`.slice(0, 240);
        const desc = `${p.title} is a ${p.duration} ${p.level} programme in the ${p.stream} stream. Typical eligibility: ${p.eligibility}. Accepted exams: ${p.exams}. Fee range: ${p.feeRange}.`;
        const extraJson = JSON.stringify({ guideSlug: guideSlug || null, tags: p.tags || [], colorClass: p.colorClass || '' });
        const res = insCourse.run(
          slug, slug, p.title, p.stream || 'General', p.stream || 'Engineering', p.level || 'UG',
          p.duration || '', p.eligibility || '', p.feeRange || '', p.exams || '',
          p.goal || '', desc, hasDedicated, extraJson, seoTitle, metaDesc,
          `${ENV.PUBLIC_SITE_URL}/courses/${guideSlug || slug}/`, now, now
        );
        courseRows.push({ id: Number(res.lastInsertRowid), slug, raw: p });
      }

      /* Seed 29 Real Exams + Current Academic Year Versions */
      const insExam = db.prepare(`
        INSERT OR IGNORE INTO exams (
          external_code, slug, name, short_name, exam_category, exam_level,
          stream, conducting_authority, eligibility, exam_pattern, important_dates,
          official_website, counselling_path, status, verification_status,
          data_source, academic_year, seo_title, meta_description, canonical_url,
          created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, 'Entrance', ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'verified', ?, '2026-27', ?, ?, ?, 'seed', 'seed', ?, ?)
      `);
      const insExamVer = db.prepare(`
        INSERT OR IGNORE INTO exam_year_versions (
          exam_id, academic_year, is_current, important_dates, eligibility,
          exam_pattern, official_notice_url, verification_status, created_at, updated_at
        ) VALUES (?, '2026-27', 1, ?, ?, ?, ?, 'verified', ?, ?)
      `);
      const examRows = [];
      for (const ex of exams) {
        const slug = slugifyStr(ex.id || ex.name);
        const eLevel = /UPTAC|MHT-CET|KCET|WBJEE|REAP|HSTES|MP-DTE/i.test(ex.name) ? 'State' : (/BITSAT|VITEEE|SRMJEEE|MET/i.test(ex.name) ? 'University' : 'National');
        const seoTitle = `${ex.name} — Exam Dates, Eligibility, Pattern & Official Portal | Admission-360`.slice(0, 160);
        const metaDesc = `${ex.full || ex.name}: Eligibility ${ex.eligibility}. Pattern: ${ex.pattern}.`.slice(0, 240);
        const res = insExam.run(
          ex.id || slug, slug, ex.name, ex.name.replace(/\s+20\d\d.*/, ''), eLevel,
          ex.stream || 'General', ex.full || '', ex.eligibility || '', ex.pattern || '',
          ex.date || '', ex.officialUrl || '', ex.counsellingPath || '', ex.officialUrl || 'Official Portal',
          seoTitle, metaDesc, `${ENV.PUBLIC_SITE_URL}/exams/${slug}/`, now, now
        );
        const examId = Number(res.lastInsertRowid);
        insExamVer.run(examId, ex.date || '', ex.eligibility || '', ex.pattern || '', ex.officialUrl || '', now, now);
        examRows.push({ id: examId, slug, raw: ex });
      }

      /* Seed 27 Admissions Cycles from liveForms */
      const insAdm = db.prepare(`
        INSERT OR IGNORE INTO admissions (
          slug, title, college_id, academic_session, is_current_session, city,
          streams_summary, application_fee, application_fee_num, cycle_status,
          eligibility_rules, official_portal_url, status, verification_status,
          data_source, last_verified_at, created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, '2026-27', 1, ?, ?, ?, ?, ?, ?, ?, 'published', 'pending_review', ?, ?, 'seed', 'seed', ?, ?)
      `);
      for (const lf of liveForms) {
        const slug = slugifyStr(`${lf.name}-2026-27`);
        const matchedCol = collegeBySlugOrName.find(c =>
          c.raw.name.toLowerCase().includes(lf.name.toLowerCase().split('(')[0].trim()) ||
          lf.name.toLowerCase().includes(c.raw.name.toLowerCase())
        );
        insAdm.run(
          slug,
          `${lf.name} — Application & Admission Portal`,
          matchedCol ? matchedCol.id : null,
          lf.city || '',
          lf.streams || '',
          lf.fee || '',
          Number(lf.feeVal) || 0,
          lf.status || 'Verify official schedule',
          lf.eligibility || '',
          lf.officialUrl || '',
          lf.officialUrl || '',
          now, now, now
        );
      }

      /* Seed Real Scholarships (Public Indian Government & Merit Schemes) */
      const insSchol = db.prepare(`
        INSERT OR IGNORE INTO scholarships (
          slug, name, provider, category, benefit_amount, eligibility,
          application_dates, required_documents, official_url, academic_year,
          status, verification_status, data_source, last_verified_at,
          seo_title, meta_description, canonical_url, created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '2026-27', 'published', 'verified', ?, ?, ?, ?, ?, 'seed', 'seed', ?, ?)
      `);
      const seedScholarships = [
        ['nsp-central-sector-scholarship', 'PM-USP Central Sector Scheme of Scholarship (CSSS)', 'Ministry of Education, Govt. of India', 'Government', '₹12,000/yr (UG) · ₹20,000/yr (PG)', 'Top 20th percentile in Class 12 board exam; annual parental income below ₹4.5 Lakh', 'Check scholarships.gov.in session calendar', 'Class 12 marksheet, Income certificate, Aadhaar, Bank passbook, Institute verification', 'https://scholarships.gov.in/'],
        ['aicte-pragati-scholarship-girls', 'AICTE Pragati Scholarship for Girl Students', 'All India Council for Technical Education (AICTE)', 'Government', '₹50,000 per annum', 'Girl students admitted to AICTE-approved Degree/Diploma courses (up to 2 girls per family, family income <= ₹8 Lakh)', 'National Scholarship Portal (NSP) annual window', 'Admission letter, Income certificate, Tuition receipt, Aadhaar, Bank passbook', 'https://www.aicte-india.org/schemes/students-development-schemes'],
        ['up-post-matric-scholarship', 'UP Post-Matric Scholarship & Fee Reimbursement Scheme', 'Social Welfare Department, Govt. of Uttar Pradesh', 'State Government', 'Full/partial tuition reimbursement per state norms', 'Domicile of Uttar Pradesh enrolled in recognized UG/PG institutions within family income limits', 'Check scholarship.up.gov.in annual schedule', 'Domicile certificate, Income & Caste certificates, Fee receipt, Aadhar-seeded bank account', 'https://scholarship.up.gov.in/'],
        ['pm-vidyalaxmi-education-loan', 'PM-Vidyalaxmi & Vidya Lakshmi Education Loan Portal', 'Department of Higher Education, Govt. of India', 'Education Loan & Subsidy', 'Interest subvention (3% on loans up to ₹10 Lakh for eligible QHEIs)', 'Admitted to Quality Higher Education Institutions (QHEIs) within income slab norms', 'Open year-round on pmvidyalaxmi.co.in', 'Offer letter, Fee schedule, KYC & Guardian income proof', 'https://pmvidyalaxmi.co.in/']
      ];
      for (const s of seedScholarships) {
        insSchol.run(
          s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[8], now,
          `${s[1]} | Admission-360`.slice(0, 160),
          `${s[1]} by ${s[2]}: ${s[4]}. Eligibility: ${s[5]}`.slice(0, 240),
          `${ENV.PUBLIC_SITE_URL}/scholarships/${s[0]}/`,
          now, now
        );
      }

      /* Seed Core Careers */
      const insCareer = db.prepare(`
        INSERT OR IGNORE INTO careers (
          slug, title, category, salary_range, required_skills, top_recruiters,
          growth_outlook, description, status, verification_status,
          data_source, seo_title, meta_description, canonical_url,
          created_by, updated_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', 'verified', 'Verified Industry Career Guides', ?, ?, ?, 'seed', 'seed', ?, ?)
      `);
      const seedCareers = [
        ['software-engineering-ai', 'Software Engineer & AI/ML Developer', 'Software & AI', '₹6L–₹24L+ entry (varies widely by college tier & role)', 'Data structures, system design, Python/Java/TypeScript, cloud & ML fundamentals', 'Product tech firms, GCCs, fintech, SaaS & IT services', 'Strong demand across engineering & MCA pathways', 'Careers for B.Tech CSE, IT, and BCA/MCA graduates across product engineering, cloud platforms, and applied AI.', `${ENV.PUBLIC_SITE_URL}/careers/software-engineering-ai/`],
        ['management-strategy-product', 'Management Consultant, Product & Finance Analyst', 'Management & Consulting', '₹7L–₹28L+ post-MBA (varies by B-School tier)', 'Financial modelling, analytics, structured problem solving, SQL/Excel', 'Consulting firms, banks, FMCG, e-commerce & tech PM teams', 'Steady hiring for Tier-1/Tier-2 MBA & BBA analytics graduates', 'Career tracks across product management, corporate strategy, corporate finance, and marketing after MBA/PGDM or BBA.', `${ENV.PUBLIC_SITE_URL}/careers/management-strategy-product/`],
        ['clinical-medicine-mbbs', 'Clinical Physician, Surgeon & Specialist (MBBS / MD / MS)', 'Healthcare & Clinical', 'Internship stipend + Residency ₹70k–₹1.1L/mo in govt setups', 'Clinical diagnostics, patient care, NEET PG specialization', 'AIIMS, govt medical hospitals, corporate healthcare networks', 'Consistent national demand for licensed NMC practitioners', 'Medical practice, postgraduate residency (MD/MS), and public health leadership following MBBS + CRMI.', `${ENV.PUBLIC_SITE_URL}/careers/clinical-medicine-mbbs/`],
        ['corporate-law-litigation', 'Corporate Counsel, Advocate & Judicial Services (LLB / LLM)', 'Corporate & Constitutional Law', '₹6L–₹18L+ in law firms; variable in independent litigation', 'Legal drafting, constitutional & corporate compliance, mooting, CLAT/AILET foundation', 'Tier-1 law firms, corporate legal teams, High Courts, judicial services', 'Expanding corporate regulatory & arbitration demand', 'Legal careers for BA LLB, BBA LLB, and 3-year LLB graduates across firms, compliance, and judiciary.', `${ENV.PUBLIC_SITE_URL}/careers/corporate-law-litigation/`]
      ];
      const careerRows = [];
      for (const cr of seedCareers) {
        const res = insCareer.run(
          cr[0], cr[1], cr[2], cr[3], cr[4], cr[5], cr[6], cr[7],
          `${cr[1]} — Skills, Pay & Courses | Admission-360`.slice(0, 160),
          cr[7].slice(0, 240), cr[8], now, now
        );
        careerRows.push({ id: Number(res.lastInsertRowid), slug: cr[0], cat: cr[2] });
      }

      /* Wire Relational Junctions Automatically from Real Data */
      const insCC = db.prepare('INSERT OR IGNORE INTO college_courses (college_id, course_id, created_at) VALUES (?, ?, ?)');
      const insUC = db.prepare('INSERT OR IGNORE INTO university_courses (university_id, course_id, created_at) VALUES (?, ?, ?)');
      const insCE = db.prepare('INSERT OR IGNORE INTO college_exams (college_id, exam_id, created_at) VALUES (?, ?, ?)');
      const insCrEx = db.prepare('INSERT OR IGNORE INTO course_exams (course_id, exam_id, is_primary, created_at) VALUES (?, ?, 1, ?)');
      const insCrCar = db.prepare('INSERT OR IGNORE INTO course_careers (course_id, career_id, created_at) VALUES (?, ?, ?)');

      for (const col of collegeBySlugOrName) {
        const cStream = (col.raw.stream || '').toLowerCase();
        const cCoursesTxt = `${col.raw.courses || ''} ${col.raw.stream || ''}`.toLowerCase();
        for (const cr of courseRows) {
          const pStream = (cr.raw.stream || '').toLowerCase();
          const token = cr.slug.split('-')[0];
          if (cStream === pStream || (token.length >= 3 && cCoursesTxt.includes(token))) {
            insCC.run(col.id, cr.id, now);
            if (col.uniId) insUC.run(col.uniId, cr.id, now);
          }
        }
        const exText = (col.raw.exams || '').toLowerCase();
        for (const ex of examRows) {
          const eShort = ex.raw.name.replace(/\s+20\d\d.*/, '').toLowerCase();
          if (exText.includes(eShort) || exText.includes(ex.slug)) {
            insCE.run(col.id, ex.id, now);
          }
        }
      }

      for (const cr of courseRows) {
        const exText = (cr.raw.exams || '').toLowerCase();
        for (const ex of examRows) {
          const eShort = ex.raw.name.replace(/\s+20\d\d.*/, '').toLowerCase();
          if (exText.includes(eShort) || (cr.raw.stream || '').toLowerCase() === (ex.raw.stream || '').toLowerCase()) {
            insCrEx.run(cr.id, ex.id, now);
          }
        }
        const sLower = (cr.raw.stream || '').toLowerCase();
        for (const car of careerRows) {
          if ((sLower.includes('engineering') || sLower.includes('computer')) && car.slug === 'software-engineering-ai') insCrCar.run(cr.id, car.id, now);
          if ((sLower.includes('management') || sLower.includes('commerce')) && car.slug === 'management-strategy-product') insCrCar.run(cr.id, car.id, now);
          if (sLower.includes('medical') && car.slug === 'clinical-medicine-mbbs') insCrCar.run(cr.id, car.id, now);
          if (sLower.includes('law') && car.slug === 'corporate-law-litigation') insCrCar.run(cr.id, car.id, now);
        }
      }

      db.exec('COMMIT');
    } catch (err) {
      try { db.exec('ROLLBACK'); } catch { }
      throw err;
    }
  }

  /* D. Seed Website Pages CMS */
  const pageCount = db.prepare('SELECT COUNT(*) AS c FROM website_pages').get().c;
  if (pageCount === 0) {
    const insPage = db.prepare(`
      INSERT OR IGNORE INTO website_pages (
        page_key, route_path, page_type, title, description, hero_json,
        sections_json, banners_json, ctas_json, seo_title, meta_description,
        canonical_url, og_image, status, updated_by, created_at, updated_at
      ) VALUES (?, ?, 'landing', ?, ?, ?, '[]', '[]', ?, ?, ?, ?, ?, 'published', 'seed', ?, ?)
    `);
    const pages = [
      ['home', '/index.html', 'Find the Right College. Decide With Clarity.', 'Evaluate Indian and study-abroad programmes, annual vs. total fees, entrance timelines, NIRF 2025 disclosures, and MCC/JoSAA counselling rules in one transparent resource.', JSON.stringify({ pill: 'Transparent College & Admission Guidance for India', headline: 'Find the Right College. Decide With Clarity.', subline: 'Evaluate Indian and study-abroad programmes, annual vs. total fees, entrance timelines, NIRF 2025 disclosures, and MCC/JoSAA counselling rules in one transparent resource.', primaryCta: 'Book Free Call', primaryAction: 'consult' }), JSON.stringify([{ label: 'Explore All Courses', href: 'courses.html' }, { label: 'Book Free Call', action: 'consult' }]), 'Admission-360 — Transparent College, Course & Admission Guidance for India', 'Compare Indian colleges, courses, entrance exams, NIRF rankings, annual vs total fees, and official admission counselling timelines in one resource.', `${ENV.PUBLIC_SITE_URL}/`, 'assets/img/og-admission-360.jpg'],
      ['colleges', '/colleges.html', 'Colleges & Universities in India: Fees, Exams & Approvals', 'Filter verified government, private and deemed institutions across India by city, stream, degree level, and annual tuition.', JSON.stringify({ pill: 'Curated College Directory', headline: 'Colleges & Universities in India' }), JSON.stringify([{ label: 'Compare Colleges', href: 'compare-colleges/' }]), 'Top Colleges in India — Fees, Exams & Approvals | Admission-360', 'Browse and filter Indian engineering, medical, MBA, law and design colleges with verified fee structures, entrance exams, and accreditations.', `${ENV.PUBLIC_SITE_URL}/colleges.html`, 'assets/img/og-admission-360.jpg'],
      ['courses', '/courses.html', 'Courses & Career Pathways in India', 'Explore UG, PG and Diploma programmes with duration, eligibility, accepted entrance exams, and indicative tuition ranges.', JSON.stringify({ pill: 'Courses & Degrees', headline: 'Courses & Programmes Across India' }), JSON.stringify([]), 'Courses After 12th & Graduation — B.Tech, MBA, MBBS, BBA, BCA | Admission-360', 'Compare undergraduate, postgraduate and diploma courses in India with eligibility criteria, accepted entrance tests, and career pathways.', `${ENV.PUBLIC_SITE_URL}/courses.html`, 'assets/img/og-admission-360.jpg'],
      ['exams', '/exams.html', 'Entrance Examinations Calendar & Counselling Portals', 'Track national, state and university entrance exams, syllabus highlights, eligibility, and official portal links.', JSON.stringify({ pill: 'Exam Calendar 2026–27', headline: 'Entrance Examinations & Schedules' }), JSON.stringify([]), 'Entrance Exams in India — JEE, NEET, CAT, CUET, CLAT | Admission-360', 'Check dates, eligibility, exam pattern, and official counselling portals for major Indian engineering, medical, MBA, and law entrance exams.', `${ENV.PUBLIC_SITE_URL}/exams.html`, 'assets/img/og-admission-360.jpg'],
      ['admissions', '/admissions.html', 'Transparent Admission Guidance & Counselling Desk', 'Clear fee disclosure, official portal guidance, and 1-on-1 counselling with zero guaranteed-seat claims.', JSON.stringify({ pill: 'Counselling & Services', headline: 'Admission Counselling Without Guesswork' }), JSON.stringify([]), 'Admission Guidance & Counselling Services | Admission-360', 'Get structured 1-on-1 admission shortlisting, counselling choice-filling support, and fee verification across Indian and global universities.', `${ENV.PUBLIC_SITE_URL}/admissions.html`, 'assets/img/og-admission-360.jpg']
    ];
    for (const p of pages) {
      insPage.run(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7], p[8], p[9], now, now);
    }
  }

  /* E. Seed Public Site Settings */
  const setCount = db.prepare('SELECT COUNT(*) AS c FROM site_settings').get().c;
  if (setCount === 0) {
    const insSet = db.prepare(`
      INSERT OR IGNORE INTO site_settings (setting_key, group_name, value_json, is_public, updated_by, updated_at)
      VALUES (?, ?, ?, ?, 'seed', ?)
    `);
    const data = loadSiteData();
    const B = data.brand || {};
    insSet.run('brand', 'identity', JSON.stringify({
      websiteName: 'Admission-360',
      tagline: 'COLLEGE • COURSE • ADMISSION • CAREER',
      navbarLogo: 'assets/img/admission-360-wordmark.png',
      footerLogo: 'assets/img/admission-360-logo.jpg',
      favicon: 'assets/img/admission-360-logo.jpg'
    }), 1, now);
    insSet.run('contact', 'contact', JSON.stringify({
      phone: B.phone || '+91 7500803666',
      phoneHref: B.phoneHref || 'tel:+917500803666',
      email: B.email || 'hello@admission-360.com',
      whatsappNumber: '917500803666',
      whatsappDefaultText: 'Hi Admission-360, I visited your website and need admission & counselling guidance.',
      hqAddress: B.hq || 'C-240, Golden I - Techzone IV, Noida Extension, UP - 201306',
      zohoBookingUrl: 'https://admission360.zohobookings.in/counseling'
    }), 1, now);
    insSet.run('seo_defaults', 'seo', JSON.stringify({
      defaultSeoTitle: 'Admission-360 — Transparent College & Admission Guidance for India',
      defaultMetaDescription: 'Evaluate Indian and study-abroad colleges, courses, entrance exams, NIRF rankings, annual vs total fees, and official counselling portals.',
      defaultOgImage: 'assets/img/og-admission-360.jpg',
      canonicalBaseUrl: ENV.PUBLIC_SITE_URL
    }), 1, now);
    insSet.run('announcements', 'banners', JSON.stringify({
      enabled: false,
      text: '',
      ctaLabel: 'Book Free Call',
      ctaAction: 'consult'
    }), 1, now);
    insSet.run('features', 'features', JSON.stringify({
      enableCompare: true,
      enableOllie: true,
      enableDynamicDirectory: true,
      archiveVisibilityMode: 'redirect_or_404'
    }), 1, now);
    insSet.run('header_navigation', 'navigation', JSON.stringify({
      topLinks: [
        { label: 'Colleges', href: 'colleges.html' },
        { label: 'Courses', href: 'courses.html' },
        { label: 'Exams', href: 'exams.html' },
        { label: 'Admissions', href: 'admissions.html' },
        { label: 'Rankings', href: 'rankings.html' },
        { label: 'Reviews', href: 'reviews.html' },
        { label: 'Study Abroad', href: 'study-abroad.html' },
        { label: 'Resources', href: 'resources.html' }
      ],
      primaryCtaLabel: '1-on-1 Counselling'
    }), 1, now);
  }

  /* F. Seed Media Assets by Scanning assets/img/ */
  const mediaCount = db.prepare('SELECT COUNT(*) AS c FROM media_assets').get().c;
  if (mediaCount === 0) {
    const imgRoot = path.join(ROOT_DIR, 'assets', 'img');
    if (fs.existsSync(imgRoot)) {
      const insMedia = db.prepare(`
        INSERT OR IGNORE INTO media_assets (
          file_path, filename, category, mime_type, size_bytes, sha256,
          alt_text, caption, uploaded_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, '', 'seed', ?, ?)
      `);
      const walk = (dir) => {
        for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) walk(full);
          else if (/\.(png|jpe?g|webp|svg)$/i.test(ent.name)) {
            const rel = path.relative(ROOT_DIR, full).replace(/\\/g, '/');
            const parts = rel.split('/');
            const cat = parts.length >= 4 ? parts[2] : 'brand';
            const ext = path.extname(ent.name).toLowerCase();
            const mime = ext === '.png' ? 'image/png' : (ext === '.webp' ? 'image/webp' : (ext === '.svg' ? 'image/svg+xml' : 'image/jpeg'));
            const buf = fs.readFileSync(full);
            const hash = crypto.createHash('sha256').update(buf).digest('hex');
            const alt = ent.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
            insMedia.run(rel, ent.name, cat, mime, buf.length, hash, alt, now, now);
          }
        }
      };
      walk(imgRoot);
    }
  }
}
