import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';
import { ENV, ROOT_DIR } from './env.mjs';
import { ensureInitialAdminPassword } from './auth.mjs';
import { initEduSchema } from './edu-schema.mjs';
import { BLOG_PAGES } from '../scripts/content-articles.mjs';

let dbInstance = null;

function loadBrandData() {
  const code = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.A360_DATA?.brand || {};
}

function defaultFooterConfig() {
  const B = loadBrandData();
  return {
    brandName: 'Admission360',
    brandTagline: 'Independent education guidance and admission counselling resource for Indian & study-abroad aspirants.',
    disclaimer: 'Admission-360 is an independent educational consultancy platform. We do not guarantee seats or ranks. Always verify critical dates, cutoffs, and fees on official university and exam portals before paying fees.',
    copyrightText: '© 2026 Admission 360. Independent Educational Guidance.',
    contact: {
      phone: B.phone || '+91 7500803666',
      phoneHref: B.phoneHref || 'tel:+917500803666',
      email: B.email || 'hello@admission-360.com',
      emailHref: B.emailHref || 'mailto:hello@admission-360.com',
      whatsappLabel: 'WhatsApp Counselling Desk',
      whatsappHref: B.whatsappHref || 'https://wa.me/917500803666?text=Hi%20Admission-360%2C%20I%20visited%20your%20website%20and%20need%20admission%20%26%20counselling%20guidance.',
      address: B.hq || 'C-240, Golden I - Techzone IV, Noida Extension, Uttar Pradesh - 201306',
      showPhone: true,
      showEmail: true,
      showWhatsapp: true,
      showAddress: true
    },
    socials: [
      { id: 'instagram', label: 'Instagram', url: B.socials?.instagram || 'https://www.instagram.com/admission360_?igsh=MW9qNzhnNHVzZ3g5NA==', visible: true },
      { id: 'youtube', label: 'YouTube', url: B.socials?.youtube || 'https://m.youtube.com/@directadmission360', visible: true },
      { id: 'linkedin', label: 'LinkedIn', url: B.socials?.linkedin || 'https://www.linkedin.com/company/admission-360/', visible: true }
    ],
    columns: [
      {
        id: 'explore',
        title: 'Explore',
        visible: true,
        links: [
          { label: 'Colleges', url: 'colleges.html', type: 'internal', visible: true },
          { label: 'Courses', url: 'courses.html', type: 'internal', visible: true },
          { label: 'Entrance Exams', url: 'exams.html', type: 'internal', visible: true },
          { label: 'NIRF Rankings', url: 'rankings.html', type: 'internal', visible: true },
          { label: 'Compare Colleges', url: 'compare-colleges/', type: 'internal', visible: true },
          { label: 'Online Degrees', url: 'online-degrees.html', type: 'internal', visible: true }
        ]
      },
      {
        id: 'counselling',
        title: 'Counselling',
        visible: true,
        links: [
          { label: 'Admissions & Pricing', url: 'admissions.html', type: 'internal', visible: true },
          { label: 'NEET UG Guidance', url: 'neet-guidance.html', type: 'internal', visible: true },
          { label: 'JoSAA & UPTAC', url: 'engineering-counselling/', type: 'internal', visible: true },
          { label: 'State Engineering CETs', url: 'state-engineering-counselling/', type: 'internal', visible: true },
          { label: 'CUET UG Counselling', url: 'cuet-ug-counselling/', type: 'internal', visible: true },
          { label: 'MBA Guidance', url: 'mba-admission-guidance/', type: 'internal', visible: true },
          { label: 'Private MBBS Fees', url: 'private-medical-college-fees/', type: 'internal', visible: true },
          { label: 'MBBS Abroad Rules', url: 'mbbs-abroad-vs-private-india/', type: 'internal', visible: true }
        ]
      },
      {
        id: 'resources',
        title: 'Resources & Info',
        visible: true,
        links: [
          { label: 'Study Abroad', url: 'study-abroad.html', type: 'internal', visible: true },
          { label: 'Scholarships & Loans', url: 'scholarships-education-loans/', type: 'internal', visible: true },
          { label: 'Application Forms', url: 'live-forms.html', type: 'internal', visible: true },
          { label: 'Blog & Guides', url: 'blog.html', type: 'internal', visible: true },
          { label: 'Checklists & Tools', url: 'resources.html', type: 'internal', visible: true },
          { label: 'Student Reviews', url: 'reviews.html', type: 'internal', visible: true },
          { label: 'About Us', url: 'about.html', type: 'internal', visible: true },
          { label: 'Contact & HQ', url: 'contact.html', type: 'internal', visible: true }
        ]
      },
      {
        id: 'legal',
        title: 'Legal',
        visible: true,
        links: [
          { label: 'Privacy Policy', url: 'legal.html#privacy', type: 'internal', visible: true },
          { label: 'Terms of Use', url: 'legal.html#terms', type: 'internal', visible: true },
          { label: 'Refund Policy', url: 'legal.html#refund', type: 'internal', visible: true },
          { label: 'Cookie Policy', url: 'legal.html#cookies', type: 'internal', visible: true },
          { label: 'Disclaimer', url: 'legal.html#disclaimer', type: 'internal', visible: true }
        ]
      }
    ]
  };
}

function seedBlogPostsIfEmpty(db) {
  const count = db.prepare('SELECT COUNT(*) AS c FROM blog_posts').get().c;
  if (count > 0) return;

  const dataJs = loadDataObject();
  const blogMetaBySlug = new Map((dataJs.blogs || []).map(b => [b.slug, b]));
  const ins = db.prepare(`
    INSERT INTO blog_posts (
      slug, title, subtitle, meta_description, seo_title, focus_keyword,
      canonical_url, og_image, featured_image, featured_caption, content_html,
      toc_json, sources_json, faqs_json, author, category, tags_json,
      status, word_count, reading_minutes, scheduled_for, published_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, NULL, ?, ?, ?)
  `);
  const insRev = db.prepare(`
    INSERT INTO blog_revisions (post_id, title, subtitle, slug, snapshot_json, summary, created_at)
    VALUES (?, ?, ?, ?, ?, 'Initial import from site articles', ?)
  `);

  for (const b of BLOG_PAGES) {
    const meta = blogMetaBySlug.get(b.slug) || {};
    const words = String(b.body || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
    const readMin = Math.max(1, Math.round(words / 200));
    const pubTs = Date.parse(`${b.updated || b.date || '2026-12-05'}T10:00:00+05:30`) || Date.now();
    const crtTs = Date.parse(`${b.date || '2026-03-05'}T10:00:00+05:30`) || pubTs;
    const img = meta.img || 'assets/img/og-admission-360.jpg';
    const canonical = `${ENV.PUBLIC_SITE_URL}/blog/${b.slug}/`;
    const tocArr = Array.isArray(b.toc) ? b.toc : [];
    const srcArr = Array.isArray(b.sources) ? b.sources : [];
    const faqArr = Array.isArray(b.faqs) ? b.faqs : [];
    const tagsArr = [b.cat, 'Admission-360'];

    const res = ins.run(
      b.slug,
      b.h1,
      b.heroLead || '',
      b.description || '',
      b.title || b.h1,
      b.cat || 'Admissions',
      canonical,
      img,
      img,
      b.body || '',
      JSON.stringify(tocArr),
      JSON.stringify(srcArr),
      JSON.stringify(faqArr),
      'Dev Chitransh',
      b.cat || 'Admission Guide',
      JSON.stringify(tagsArr),
      words,
      readMin,
      pubTs,
      crtTs,
      pubTs
    );
    const snap = JSON.stringify({
      slug: b.slug,
      title: b.h1,
      subtitle: b.heroLead || '',
      seoTitle: b.title,
      metaDescription: b.description,
      category: b.cat,
      contentHtml: b.body || '',
      status: 'published'
    });
    insRev.run(res.lastInsertRowid, b.h1, b.heroLead || '', b.slug, snap, pubTs);
  }
}

function loadDataObject() {
  const code = fs.readFileSync(path.join(ROOT_DIR, 'assets/js/data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.A360_DATA || {};
}

function seedFooterIfEmpty(db) {
  const count = db.prepare('SELECT COUNT(*) AS c FROM footer_versions').get().c;
  if (count > 0) return;
  const cfg = defaultFooterConfig();
  const now = Date.now();
  db.prepare(`
    INSERT INTO footer_versions (config_json, status, note, created_at, published_at)
    VALUES (?, 'published', 'Initial website footer baseline', ?, ?)
  `).run(JSON.stringify(cfg), now, now);
}

export function getDb() {
  if (dbInstance) return dbInstance;
  fs.mkdirSync(path.dirname(ENV.DB_PATH), { recursive: true });
  const db = new DatabaseSync(ENV.DB_PATH);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admin_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      password_must_rotate INTEGER NOT NULL DEFAULT 1,
      reporting_timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
      live_active_seconds INTEGER NOT NULL DEFAULT 60,
      retention_days INTEGER NOT NULL DEFAULT 180,
      tracking_enabled INTEGER NOT NULL DEFAULT 1,
      consent_required INTEGER NOT NULL DEFAULT 1,
      heartbeat_seconds INTEGER NOT NULL DEFAULT 25,
      geo_mode TEXT NOT NULL DEFAULT 'headers_then_ipwho',
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      ip_hash TEXT NOT NULL,
      user_agent TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS login_attempts (
      ip_hash TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      first_attempt_at INTEGER NOT NULL,
      locked_until INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS visitors (
      visitor_id TEXT PRIMARY KEY,
      first_seen_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      first_ist_date TEXT NOT NULL,
      first_source TEXT NOT NULL,
      first_channel TEXT NOT NULL,
      first_medium TEXT NOT NULL,
      first_campaign TEXT NOT NULL,
      first_referrer TEXT NOT NULL,
      first_landing_page TEXT NOT NULL,
      country TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      locality TEXT NOT NULL,
      device_category TEXT NOT NULL,
      browser_category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      session_id TEXT PRIMARY KEY,
      visitor_id TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      last_seen_at INTEGER NOT NULL,
      ist_date TEXT NOT NULL,
      entry_page TEXT NOT NULL,
      current_page TEXT NOT NULL,
      exit_page TEXT NOT NULL,
      pageviews_count INTEGER NOT NULL DEFAULT 0,
      engaged_ms INTEGER NOT NULL DEFAULT 0,
      max_scroll_pct INTEGER NOT NULL DEFAULT 0,
      last_source TEXT NOT NULL,
      last_channel TEXT NOT NULL,
      last_medium TEXT NOT NULL,
      last_campaign TEXT NOT NULL,
      last_referrer TEXT NOT NULL,
      country TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      locality TEXT NOT NULL,
      device_category TEXT NOT NULL,
      browser_category TEXT NOT NULL,
      geo_provider TEXT NOT NULL DEFAULT 'unknown'
    );

    CREATE TABLE IF NOT EXISTS events (
      event_id TEXT PRIMARY KEY,
      visitor_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      ts INTEGER NOT NULL,
      ist_date TEXT NOT NULL,
      page_url TEXT NOT NULL,
      page_title TEXT NOT NULL DEFAULT '',
      section_id TEXT NOT NULL DEFAULT '',
      section_name TEXT NOT NULL DEFAULT '',
      dwell_ms INTEGER NOT NULL DEFAULT 0,
      scroll_pct INTEGER NOT NULL DEFAULT 0,
      cta_label TEXT NOT NULL DEFAULT '',
      referrer TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT '',
      channel TEXT NOT NULL DEFAULT '',
      utm_source TEXT NOT NULL DEFAULT '',
      utm_medium TEXT NOT NULL DEFAULT '',
      utm_campaign TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT 'Unknown',
      region TEXT NOT NULL DEFAULT 'Unknown',
      city TEXT NOT NULL DEFAULT 'Unknown',
      locality TEXT NOT NULL DEFAULT 'Not available',
      device_category TEXT NOT NULL DEFAULT 'Unknown',
      browser_category TEXT NOT NULL DEFAULT 'Unknown'
    );

    CREATE TABLE IF NOT EXISTS daily_page_stats (
      ist_date TEXT NOT NULL,
      page_url TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      engaged_ms_total INTEGER NOT NULL DEFAULT 0,
      engaged_samples INTEGER NOT NULL DEFAULT 0,
      scroll_total INTEGER NOT NULL DEFAULT 0,
      scroll_samples INTEGER NOT NULL DEFAULT 0,
      cta_clicks INTEGER NOT NULL DEFAULT 0,
      leads_count INTEGER NOT NULL DEFAULT 0,
      exits_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (ist_date, page_url)
    );

    CREATE TABLE IF NOT EXISTS daily_section_stats (
      ist_date TEXT NOT NULL,
      page_url TEXT NOT NULL,
      section_id TEXT NOT NULL,
      section_name TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      dwell_ms_total INTEGER NOT NULL DEFAULT 0,
      dwell_samples INTEGER NOT NULL DEFAULT 0,
      cta_clicks INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (ist_date, page_url, section_id)
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_id TEXT NOT NULL DEFAULT '',
      session_id TEXT NOT NULL DEFAULT '',
      dedupe_hash TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      interest TEXT NOT NULL DEFAULT '',
      college_interest TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      source_page TEXT NOT NULL,
      source_section TEXT NOT NULL DEFAULT '',
      campaign TEXT NOT NULL DEFAULT '',
      utm_source TEXT NOT NULL DEFAULT '',
      utm_medium TEXT NOT NULL DEFAULT '',
      utm_campaign TEXT NOT NULL DEFAULT '',
      referrer TEXT NOT NULL DEFAULT '',
      first_source TEXT NOT NULL DEFAULT 'Direct',
      last_source TEXT NOT NULL DEFAULT 'Direct',
      country TEXT NOT NULL DEFAULT 'Unknown',
      region TEXT NOT NULL DEFAULT 'Unknown',
      city TEXT NOT NULL DEFAULT 'Unknown',
      locality TEXT NOT NULL DEFAULT 'Not available',
      device_category TEXT NOT NULL DEFAULT 'Unknown',
      status TEXT NOT NULL DEFAULT 'New',
      notes TEXT NOT NULL DEFAULT '',
      ist_date TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      seo_title TEXT NOT NULL DEFAULT '',
      focus_keyword TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      featured_image TEXT NOT NULL DEFAULT '',
      featured_caption TEXT NOT NULL DEFAULT '',
      content_html TEXT NOT NULL DEFAULT '',
      toc_json TEXT NOT NULL DEFAULT '[]',
      sources_json TEXT NOT NULL DEFAULT '[]',
      faqs_json TEXT NOT NULL DEFAULT '[]',
      author TEXT NOT NULL DEFAULT 'Dev Chitransh',
      category TEXT NOT NULL DEFAULT 'Admission Guide',
      tags_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'draft',
      word_count INTEGER NOT NULL DEFAULT 0,
      reading_minutes INTEGER NOT NULL DEFAULT 1,
      scheduled_for INTEGER,
      published_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blog_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      slug TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS footer_versions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      config_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      note TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL,
      published_at INTEGER
    );

    -- Ollie Privacy-First Aggregated Intelligence (zero conversations/messages/user IDs)
    CREATE TABLE IF NOT EXISTS ollie_daily_summary (
      ist_date TEXT PRIMARY KEY,
      qualifying_interactions INTEGER NOT NULL DEFAULT 0,
      total_signals INTEGER NOT NULL DEFAULT 0,
      voice_interactions INTEGER NOT NULL DEFAULT 0,
      text_interactions INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ollie_daily_signals (
      ist_date TEXT NOT NULL,
      kind TEXT NOT NULL,
      entity_key TEXT NOT NULL,
      entity_label TEXT NOT NULL,
      qualifying_mentions INTEGER NOT NULL DEFAULT 0,
      positive_count INTEGER NOT NULL DEFAULT 0,
      info_count INTEGER NOT NULL DEFAULT 0,
      comparison_count INTEGER NOT NULL DEFAULT 0,
      eligibility_count INTEGER NOT NULL DEFAULT 0,
      career_count INTEGER NOT NULL DEFAULT 0,
      negative_count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (ist_date, kind, entity_key)
    );

    CREATE TABLE IF NOT EXISTS ollie_daily_uni_courses (
      ist_date TEXT NOT NULL,
      university_label TEXT NOT NULL,
      course_label TEXT NOT NULL,
      co_mentions INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (ist_date, university_label, course_label)
    );

    CREATE TABLE IF NOT EXISTS ollie_daily_geo_signals (
      ist_date TEXT NOT NULL,
      country TEXT NOT NULL,
      region TEXT NOT NULL,
      city TEXT NOT NULL,
      kind TEXT NOT NULL,
      entity_label TEXT NOT NULL,
      mentions INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (ist_date, country, region, city, kind, entity_label)
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_last_seen ON sessions(last_seen_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_ist ON sessions(ist_date, visitor_id);
    CREATE INDEX IF NOT EXISTS idx_events_ist_type ON events(ist_date, event_type);
    CREATE INDEX IF NOT EXISTS idx_events_page_ist ON events(page_url, ist_date);
    CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id, ts);
    CREATE INDEX IF NOT EXISTS idx_leads_ist_status ON leads(ist_date, status);
    CREATE INDEX IF NOT EXISTS idx_leads_dedupe ON leads(dedupe_hash, created_at);
    CREATE INDEX IF NOT EXISTS idx_blog_status ON blog_posts(status, updated_at);
    CREATE INDEX IF NOT EXISTS idx_ollie_sig_ist ON ollie_daily_signals(ist_date, kind);
    CREATE INDEX IF NOT EXISTS idx_ollie_geo_ist ON ollie_daily_geo_signals(ist_date, country, region, city);
  `);

  ensureInitialAdminPassword(db);
  initEduSchema(db);
  seedBlogPostsIfEmpty(db);
  seedFooterIfEmpty(db);
  dbInstance = db;
  return dbInstance;
}

export function resetDbHandleForTests() {
  if (dbInstance) {
    try { dbInstance.close(); } catch { }
    dbInstance = null;
  }
}
