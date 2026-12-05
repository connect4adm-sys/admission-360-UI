import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ENV, ROOT_DIR } from './env.mjs';
import { esc, faqJsonLd, ICONS, renderFaqsHtml, renderPage } from '../scripts/templates.mjs';

const SITE_URL = ENV.PUBLIC_SITE_URL;

export function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);
}

export function sanitizeRichHtml(html) {
  let out = String(html || '');
  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  out = out.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  out = out.replace(/href\s*=\s*(['"])\s*javascript:[\s\S]*?\1/gi, 'href="#"');
  out = out.replace(/src\s*=\s*(['"])\s*javascript:[\s\S]*?\1/gi, '');
  return out;
}

export function computeWordAndReadStats(html) {
  const plain = String(html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = plain ? plain.split(' ').length : 0;
  return { wordCount: words, readingMinutes: Math.max(1, Math.round(words / 200)) };
}

export function evaluateSeoStatus(post) {
  const issues = [];
  const titleLen = (post.seo_title || post.title || '').length;
  const descLen = (post.meta_description || '').length;
  if (!post.slug) issues.push('Missing slug');
  if (titleLen < 20 || titleLen > 72) issues.push(`SEO title ${titleLen} chars (target 25–72)`);
  if (descLen < 110 || descLen > 175) issues.push(`Meta desc ${descLen} chars (target 110–175)`);
  if (!post.focus_keyword) issues.push('No focus keyword');
  if ((post.word_count || 0) < 350) issues.push(`Word count ${post.word_count || 0} (< 350)`);
  return {
    status: issues.length === 0 ? 'Good' : (issues.length <= 2 ? 'Needs Review' : 'Incomplete'),
    issues
  };
}

function buildTocFromHtml(html) {
  const toc = [];
  let idx = 1;
  const updatedHtml = String(html || '').replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (full, lvl, attrs, inner) => {
    const idMatch = attrs.match(/\bid="([^"]+)"/i);
    const id = idMatch ? idMatch[1] : `sec-${idx++}`;
    const text = inner.replace(/<[^>]+>/g, '').trim();
    if (text && lvl === '2') toc.push([`#${id}`, text]);
    if (idMatch) return full;
    return `<h${lvl}${attrs} id="${id}">${inner}</h${lvl}>`;
  });
  return { html: updatedHtml, toc };
}

export function promoteScheduledPosts(db) {
  const now = Date.now();
  const res = db.prepare(`
    UPDATE blog_posts
    SET status = 'published', published_at = COALESCE(published_at, scheduled_for, ?), updated_at = ?
    WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= ?
  `).run(now, now, now);
  return res.changes || 0;
}

function parseJsonSafe(raw, fallback) {
  try { return JSON.parse(raw); } catch { return fallback; }
}

function decoratePost(row) {
  if (!row) return null;
  const seo = evaluateSeoStatus(row);
  return {
    ...row,
    toc: parseJsonSafe(row.toc_json, []),
    sources: parseJsonSafe(row.sources_json, []),
    faqs: parseJsonSafe(row.faqs_json, []),
    tags: parseJsonSafe(row.tags_json, []),
    seoStatus: seo.status,
    seoIssues: seo.issues
  };
}

export function listPosts(db, query = {}) {
  if (promoteScheduledPosts(db) > 0) {
    try { syncPublicBlogs(db); } catch { }
  }
  const where = [];
  const params = [];
  if (query.status && query.status !== 'All') {
    where.push('status = ?');
    params.push(String(query.status));
  }
  if (query.category && query.category !== 'All') {
    where.push('category = ?');
    params.push(String(query.category));
  }
  if (query.search) {
    const q = `%${String(query.search).trim().toLowerCase()}%`;
    where.push('(LOWER(title) LIKE ? OR LOWER(slug) LIKE ? OR LOWER(author) LIKE ? OR LOWER(category) LIKE ?)');
    params.push(q, q, q, q);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sortMap = {
    updated: 'updated_at DESC',
    created: 'created_at DESC',
    published: 'COALESCE(published_at, updated_at) DESC',
    title: 'title ASC'
  };
  const orderBy = sortMap[String(query.sort || 'updated')] || 'updated_at DESC';
  const rows = db.prepare(`SELECT * FROM blog_posts ${whereSql} ORDER BY ${orderBy}`).all(...params).map(decoratePost);

  const allStats = db.prepare('SELECT status, category FROM blog_posts').all();
  const counts = { total: allStats.length, published: 0, draft: 0, scheduled: 0 };
  const catMap = {};
  for (const r of allStats) {
    if (r.status in counts) counts[r.status]++;
    catMap[r.category] = (catMap[r.category] || 0) + 1;
  }

  return {
    counts,
    categories: Object.entries(catMap).map(([category, count]) => ({ category, count })),
    posts: rows
  };
}

export function getPost(db, id) {
  const row = db.prepare('SELECT * FROM blog_posts WHERE id = ?').get(id);
  return decoratePost(row);
}

export function savePost(db, input = {}, editId = null) {
  const existing = editId ? getPost(db, editId) : null;
  if (editId && !existing) return { ok: false, status: 404, error: 'Article not found' };

  const title = String(input.title || existing?.title || '').trim().slice(0, 180);
  if (!title) return { ok: false, status: 400, error: 'Article title is required.' };

  let slug = slugify(input.slug || existing?.slug || title);
  if (!slug) slug = `article-${Date.now()}`;
  const slugConflict = db.prepare('SELECT id FROM blog_posts WHERE slug = ? AND id != ?').get(slug, editId || -1);
  if (slugConflict) {
    slug = `${slug}-${Math.floor(Math.random() * 900 + 100)}`;
  }

  const rawContent = typeof input.content_html === 'string'
    ? input.content_html
    : (typeof input.contentHtml === 'string' ? input.contentHtml : (existing?.content_html || ''));
  const sanitized = sanitizeRichHtml(rawContent);
  const { html: withIds, toc: autoToc } = buildTocFromHtml(sanitized);
  const finalToc = Array.isArray(input.toc) && input.toc.length ? input.toc : autoToc;
  const { wordCount, readingMinutes } = computeWordAndReadStats(withIds);

  const allowedStatus = ['draft', 'published', 'scheduled'];
  const status = allowedStatus.includes(input.status) ? input.status : (existing?.status || 'draft');
  const subtitle = String(input.subtitle ?? existing?.subtitle ?? '').trim().slice(0, 320);
  const metaDesc = String(input.meta_description ?? input.metaDescription ?? existing?.meta_description ?? subtitle).trim().slice(0, 260);
  const seoTitle = String(input.seo_title ?? input.seoTitle ?? existing?.seo_title ?? `${title} | Admission-360`).trim().slice(0, 160);
  const focusKeyword = String(input.focus_keyword ?? input.focusKeyword ?? existing?.focus_keyword ?? '').trim().slice(0, 80);
  const canonicalUrl = String(input.canonical_url ?? input.canonicalUrl ?? existing?.canonical_url ?? `${SITE_URL}/blog/${slug}/`).trim().slice(0, 240);
  const ogImage = String(input.og_image ?? input.ogImage ?? input.featured_image ?? existing?.og_image ?? `${SITE_URL}/assets/img/og-admission-360.jpg`).trim().slice(0, 360);
  const featuredImage = String(input.featured_image ?? input.featuredImage ?? existing?.featured_image ?? ogImage).trim().slice(0, 360);
  const featuredCaption = String(input.featured_caption ?? input.featuredCaption ?? existing?.featured_caption ?? '').trim().slice(0, 240);
  const author = String(input.author ?? existing?.author ?? 'Dev Chitransh').trim().slice(0, 80) || 'Dev Chitransh';
  const category = String(input.category ?? existing?.category ?? 'Admission Guide').trim().slice(0, 60) || 'Admission Guide';
  const tags = Array.isArray(input.tags) ? input.tags.map(t => String(t).trim()).filter(Boolean).slice(0, 15) : (existing?.tags || [category]);
  const sources = Array.isArray(input.sources) ? input.sources.filter(s => s && s.label && s.url).slice(0, 12) : (existing?.sources || []);
  const faqs = Array.isArray(input.faqs) ? input.faqs.filter(f => f && f.q && f.a).slice(0, 12) : (existing?.faqs || []);

  const now = Date.now();
  const scheduledFor = status === 'scheduled' && input.scheduled_for ? Number(input.scheduled_for) : (status === 'scheduled' ? existing?.scheduled_for || (now + 3600000) : null);
  const publishedAt = status === 'published' ? (existing?.published_at || now) : (status === 'draft' ? existing?.published_at || null : null);

  let postId = editId;
  if (!existing) {
    const res = db.prepare(`
      INSERT INTO blog_posts (
        slug, title, subtitle, meta_description, seo_title, focus_keyword,
        canonical_url, og_image, featured_image, featured_caption, content_html,
        toc_json, sources_json, faqs_json, author, category, tags_json,
        status, word_count, reading_minutes, scheduled_for, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      slug, title, subtitle, metaDesc, seoTitle, focusKeyword,
      canonicalUrl, ogImage, featuredImage, featuredCaption, withIds,
      JSON.stringify(finalToc), JSON.stringify(sources), JSON.stringify(faqs),
      author, category, JSON.stringify(tags), status, wordCount, readingMinutes,
      scheduledFor, publishedAt, now, now
    );
    postId = Number(res.lastInsertRowid);
  } else {
    if (existing.slug !== slug) {
      removePublishedBlogDir(existing.slug);
    }
    db.prepare(`
      UPDATE blog_posts SET
        slug = ?, title = ?, subtitle = ?, meta_description = ?, seo_title = ?, focus_keyword = ?,
        canonical_url = ?, og_image = ?, featured_image = ?, featured_caption = ?, content_html = ?,
        toc_json = ?, sources_json = ?, faqs_json = ?, author = ?, category = ?, tags_json = ?,
        status = ?, word_count = ?, reading_minutes = ?, scheduled_for = ?, published_at = ?, updated_at = ?
      WHERE id = ?
    `).run(
      slug, title, subtitle, metaDesc, seoTitle, focusKeyword,
      canonicalUrl, ogImage, featuredImage, featuredCaption, withIds,
      JSON.stringify(finalToc), JSON.stringify(sources), JSON.stringify(faqs),
      author, category, JSON.stringify(tags), status, wordCount, readingMinutes,
      scheduledFor, publishedAt, now, postId
    );
  }

  const saved = getPost(db, postId);
  const snapshot = JSON.stringify({
    title: saved.title,
    subtitle: saved.subtitle,
    slug: saved.slug,
    meta_description: saved.meta_description,
    seo_title: saved.seo_title,
    focus_keyword: saved.focus_keyword,
    canonical_url: saved.canonical_url,
    og_image: saved.og_image,
    featured_image: saved.featured_image,
    featured_caption: saved.featured_caption,
    content_html: saved.content_html,
    toc: saved.toc,
    sources: saved.sources,
    faqs: saved.faqs,
    author: saved.author,
    category: saved.category,
    tags: saved.tags,
    status: saved.status
  });
  db.prepare(`
    INSERT INTO blog_revisions (post_id, title, subtitle, slug, snapshot_json, summary, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(postId, saved.title, saved.subtitle, saved.slug, snapshot, String(input.revisionNote || (input.isAutosave ? 'Auto-save snapshot' : 'Saved edit')).slice(0, 120), now);

  // Keep latest 30 revisions per post
  db.prepare(`
    DELETE FROM blog_revisions WHERE post_id = ? AND id NOT IN (
      SELECT id FROM blog_revisions WHERE post_id = ? ORDER BY created_at DESC LIMIT 30
    )
  `).run(postId, postId);

  syncPublicBlogs(db);
  return { ok: true, post: saved };
}

export function bulkUpdatePosts(db, { ids = [], status = '', category = '' }) {
  const cleanIds = ids.map(n => parseInt(n, 10)).filter(n => Number.isFinite(n) && n > 0);
  if (!cleanIds.length) return { updated: 0 };
  const now = Date.now();
  let updated = 0;
  for (const id of cleanIds) {
    const cur = getPost(db, id);
    if (!cur) continue;
    const nextStatus = ['draft', 'published', 'scheduled'].includes(status) ? status : cur.status;
    const nextCat = category ? String(category).trim().slice(0, 60) : cur.category;
    const pubAt = nextStatus === 'published' ? (cur.published_at || now) : cur.published_at;
    db.prepare('UPDATE blog_posts SET status = ?, category = ?, published_at = ?, updated_at = ? WHERE id = ?')
      .run(nextStatus, nextCat, pubAt, now, id);
    updated++;
  }
  syncPublicBlogs(db);
  return { updated };
}

export function listRevisions(db, postId) {
  return db.prepare('SELECT id, post_id, title, subtitle, slug, summary, created_at FROM blog_revisions WHERE post_id = ? ORDER BY created_at DESC LIMIT 30').all(postId);
}

export function restoreRevision(db, postId, revId) {
  const rev = db.prepare('SELECT * FROM blog_revisions WHERE id = ? AND post_id = ?').get(revId, postId);
  if (!rev) return null;
  const snap = parseJsonSafe(rev.snapshot_json, null);
  if (!snap) return null;
  return savePost(db, { ...snap, revisionNote: `Restored revision #${revId}` }, postId);
}

function removePublishedBlogDir(slug) {
  if (!slug || /[\\/.]/.test(slug)) return;
  const dir = path.join(ROOT_DIR, 'blog', slug);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export function deletePost(db, id) {
  const cur = getPost(db, id);
  if (!cur) return false;
  removePublishedBlogDir(cur.slug);
  db.prepare('DELETE FROM blog_revisions WHERE post_id = ?').run(id);
  db.prepare('DELETE FROM blog_posts WHERE id = ?').run(id);
  syncPublicBlogs(db);
  return true;
}

export function buildArticleHtml(post, relatedPosts = [], footerCfg = null) {
  const dateStr = new Date(post.created_at).toISOString().slice(0, 10);
  const updatedStr = new Date(post.updated_at).toISOString().slice(0, 10);
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.meta_description || post.subtitle,
    datePublished: dateStr,
    dateModified: updatedStr,
    image: post.og_image || post.featured_image,
    author: { '@type': 'Person', name: post.author || 'Dev Chitransh', url: `${SITE_URL}/about.html` },
    publisher: { '@type': 'Organization', name: 'Admission-360', url: SITE_URL },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_URL}/blog/${post.slug}/` }
  };

  const featuredImgHtml = post.featured_image
    ? `<figure style="margin:0 0 24px"><img src="${esc(post.featured_image.startsWith('assets/') ? `../../${post.featured_image}` : post.featured_image)}" alt="${esc(post.title)}" style="width:100%;max-height:380px;object-fit:cover;border-radius:14px" loading="lazy" decoding="async">${post.featured_caption ? `<figcaption style="font-size:.82rem;color:var(--muted);margin-top:8px">${esc(post.featured_caption)}</figcaption>` : ''}</figure>`
    : '';

  const mainHtml = `<section class="section"><div class="container">
    <div class="article-shell">
      <article class="article-main">
        ${featuredImgHtml}
        ${post.content_html}
        ${post.faqs.length ? `<h2 id="faqs">Frequently Asked Questions</h2>${renderFaqsHtml(post.faqs)}` : ''}
        ${post.sources.length ? `<div class="source-box"><strong>Official Reference Portals</strong><ul>${post.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a></li>`).join('')}</ul></div>` : ''}
        <div class="author-card">
          <div class="author-avatar">${esc((post.author || 'DC').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</div>
          <div><strong>Written &amp; Maintained by ${esc(post.author || 'Dev Chitransh')}</strong><p>Counselling &amp; Editorial Operations, Admission-360 · Updated ${esc(updatedStr)} · Report corrections to <a href="mailto:hello@admission-360.com" style="color:var(--sapphire-deep);text-decoration:underline">hello@admission-360.com</a> · <a href="../../about.html" style="color:var(--sapphire-deep);text-decoration:underline">Editorial Policy →</a></p></div>
        </div>
        <div class="section-header" style="margin-top:40px"><div><h2 class="section-title" style="font-size:1.45rem">Related Admission Guides</h2></div></div>
        <div class="portal-grid">${relatedPosts.map(r => `<div class="portal-card"><strong>${esc(r.title)}</strong><span>${esc(r.category)} · ${r.reading_minutes} min read</span><a href="../${esc(r.slug)}/">Read Guide →</a></div>`).join('')}</div>
      </article>
      <aside class="article-aside">
        <div class="article-toc">
          <h3>On This Guide</h3>
          ${post.toc.map(([href, label]) => `<a href="${esc(href)}">${esc(label)}</a>`).join('')}
        </div>
        <div class="compare-shell">
          <h3 style="font-family:var(--font-display);font-size:1.15rem;margin-bottom:8px">Need Personalised Help?</h3>
          <p style="font-size:.84rem;color:var(--muted);line-height:1.55;margin-bottom:14px">Speak with an Admission-360 counsellor for shortlist clarity, fee comparisons, and choice filling.</p>
          <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-note="Guide: ${esc(post.slug)}">Book 1-on-1 Session</button>
          <a href="https://wa.me/917500803666?text=Hi%20Admission-360%2C%20I%20visited%20your%20website%20and%20need%20admission%20%26%20counselling%20guidance." target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm btn-block" style="margin-top:8px">${ICONS.wa} Ask on WhatsApp</a>
        </div>
      </aside>
    </div>
  </div></section>`;

  const schemas = post.faqs.length ? [articleSchema, faqJsonLd(post.faqs)] : [articleSchema];
  let html = renderPage({
    base: '../../',
    pageKey: 'blog-post',
    slugPath: `/blog/${post.slug}/`,
    title: post.seo_title || `${post.title} | Admission-360`,
    description: (post.meta_description || post.subtitle || post.title).slice(0, 175),
    ogType: 'article',
    ogImage: post.og_image,
    schemas,
    breadcrumbs: [
      { name: 'Home', href: '../../index.html', url: '/index.html' },
      { name: 'Blog & Guides', href: '../../blog.html', url: '/blog.html' },
      { name: post.category, href: './', url: `/blog/${post.slug}/` }
    ],
    h1: post.title,
    heroLead: post.subtitle,
    heroPills: `<span class="ph-pill">${esc(post.category)}</span><span class="ph-pill">${post.reading_minutes} min read</span><span class="ph-pill">Updated: ${esc(updatedStr)}</span>`,
    mainHtml
  });

  if (footerCfg) {
    html = html.replace(/<footer\b[^>]*class="site-footer"[\s\S]*?<\/footer>/i, renderFooterHtml(footerCfg, '../../'));
  }
  return html;
}

export function syncPublicBlogs(db) {
  const all = db.prepare('SELECT * FROM blog_posts ORDER BY COALESCE(published_at, updated_at) DESC').all().map(decoratePost);
  const published = all.filter(p => p.status === 'published');
  const drafts = all.filter(p => p.status !== 'published');

  for (const d of drafts) {
    removePublishedBlogDir(d.slug);
  }

  const footerState = getFooterState(db);
  const pubFooter = footerState.published?.config || null;

  for (const post of published) {
    const related = published.filter(x => x.slug !== post.slug).slice(0, 3);
    const outDir = path.join(ROOT_DIR, 'blog', post.slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), buildArticleHtml(post, related, pubFooter), 'utf8');
  }

  // Update public blog.html cards cleanly while keeping exact shell structure
  const blogHtmlPath = path.join(ROOT_DIR, 'blog.html');
  if (fs.existsSync(blogHtmlPath)) {
    let blogHtml = fs.readFileSync(blogHtmlPath, 'utf8');
    const cats = [...new Set(published.map(p => p.category))];
    const tabsHtml = `<button class="tab active" data-blog-cat="All">All Guides (${published.length})</button>${cats.map(c => `<button class="tab" data-blog-cat="${esc(c)}">${esc(c)}</button>`).join('')}`;
    blogHtml = blogHtml.replace(/(<div class="tabs" role="tablist" aria-label="Article categories">)[\s\S]*?(<\/div>)/i, `$1\n        ${tabsHtml}\n      $2`);

    const cardsHtml = published.map(b => {
      const imgUrl = b.featured_image || b.og_image || 'assets/img/og-admission-360.jpg';
      const updatedStr = new Date(b.updated_at).toISOString().slice(0, 10);
      return `<article class="blog-card"><img src="${esc(imgUrl)}" alt="${esc(b.title)}" loading="lazy" decoding="async"><div class="blog-body"><div class="blog-meta"><span class="badge badge-sage">${esc(b.category)}</span><span>${b.reading_minutes} min read</span><span>Updated ${esc(updatedStr)}</span></div><h3>${esc(b.title)}</h3><p>${esc(b.meta_description || b.subtitle)}</p><a href="blog/${esc(b.slug)}/" class="btn btn-primary btn-sm">Read Full Guide →</a></div></article>`;
    }).join('');
    blogHtml = blogHtml.replace(/(<div class="blog-grid" id="blogGrid">)[\s\S]*?(<\/div>\s*<\/div><\/section>)/i, `$1${cardsHtml}$2`);
    fs.writeFileSync(blogHtmlPath, blogHtml, 'utf8');
  }

  // Update sitemap.xml cleanly keeping non-blog URLs + published blogs only (no duplicates, no drafts)
  const smPath = path.join(ROOT_DIR, 'sitemap.xml');
  if (fs.existsSync(smPath)) {
    const existingSm = fs.readFileSync(smPath, 'utf8');
    const nonBlogLocs = [...existingSm.matchAll(/<loc>(.*?)<\/loc>/g)]
      .map(m => m[1].trim())
      .filter(u => !/\/blog\/[^/]+\/?$/.test(u));
    const blogLocs = published.map(p => `${SITE_URL}/blog/${p.slug}/`);
    const merged = [...new Set([...nonBlogLocs, ...blogLocs])];
    const today = new Date().toISOString().slice(0, 10);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${merged.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`).join('\n')}\n</urlset>\n`;
    fs.writeFileSync(smPath, xml, 'utf8');
  }

  return { publishedCount: published.length, draftCount: drafts.length };
}

export function saveBlogImage(buffer, origName = 'upload') {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    return { ok: false, error: 'Image must be non-empty and under 5 MB.' };
  }
  let ext = '';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) ext = '.png';
  else if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) ext = '.jpg';
  else if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') ext = '.webp';
  else return { ok: false, error: 'Unsupported format. Upload PNG, JPEG, or WebP.' };

  const base = slugify(path.basename(origName, path.extname(origName))) || 'blog-img';
  const fileName = `${base}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const outDir = path.join(ROOT_DIR, 'assets', 'img', 'blog');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, fileName), buffer);
  return { ok: true, url: `assets/img/blog/${fileName}` };
}

/* ==================== FOOTER CMS ==================== */

function socialSvg(id) {
  if (id === 'instagram') return '<svg class="icon" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>';
  if (id === 'youtube') return '<svg class="icon" viewBox="0 0 24 24"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>';
  if (id === 'linkedin') return '<svg class="icon" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>';
  return '<svg class="icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>';
}

function resolveFooterHref(rawUrl, base) {
  const u = String(rawUrl || '').trim();
  if (!u) return '#';
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  return `${base}${u.replace(/^\/+/, '')}`;
}

export function renderFooterHtml(cfg, base = '') {
  const ct = cfg.contact || {};
  const cols = (cfg.columns || []).filter(c => c.visible !== false);
  const socials = (cfg.socials || []).filter(s => s.visible !== false && s.url);
  const gridColsStyle = cols.length !== 4 ? ` style="grid-template-columns:1.5fr repeat(${Math.max(1, cols.length)},minmax(0,1fr))"` : '';

  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-grid"${gridColsStyle}>
      <div class="footer-brand">
        <a href="${base}index.html" class="logo" aria-label="Admission360 home">
          <img src="${base}assets/img/admission-360-logo.jpg" alt="Admission-360 Official Logo" class="logo-img" width="44" height="44" loading="lazy" decoding="async">
          <span>Admission<em>360</em></span>
        </a>
        <p>${esc(cfg.brandTagline || '')}</p>
        <div class="footer-contact-meta">
          ${ct.showPhone !== false ? `<a href="${esc(ct.phoneHref || `tel:${ct.phone}`)}" data-track="call_click">📞 ${esc(ct.phone)}</a>` : ''}
          ${ct.showEmail !== false ? `<a href="${esc(ct.emailHref || `mailto:${ct.email}`)}">✉ ${esc(ct.email)}</a>` : ''}
          ${ct.showWhatsapp !== false ? `<a href="${esc(ct.whatsappHref)}" target="_blank" rel="noopener noreferrer" data-track="whatsapp_click">💬 ${esc(ct.whatsappLabel || 'WhatsApp Counselling Desk')}</a>` : ''}
          ${ct.showAddress !== false ? `<span>📍 ${esc(ct.address)}</span>` : ''}
        </div>
        ${cfg.disclaimer ? `<p class="footer-disclaimer">${esc(cfg.disclaimer)}</p>` : ''}
      </div>
      ${cols.map(col => `<div class="footer-col"><h3>${esc(col.title)}</h3>${(col.links || []).filter(l => l.visible !== false).map(l => {
        const href = resolveFooterHref(l.url, base);
        const isExt = /^https?:/i.test(href);
        return `<a href="${esc(href)}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(l.label)}</a>`;
      }).join('')}</div>`).join('')}
    </div>
    <div class="footer-bottom">
      <span>${esc(cfg.copyrightText || '')}</span>
      <div class="social-row" aria-label="Social links">
        ${socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}">${socialSvg(s.id)}</a>`).join('')}
      </div>
    </div>
  </div>
</footer>`;
}

export function getFooterState(db) {
  const published = db.prepare(`SELECT * FROM footer_versions WHERE status = 'published' ORDER BY published_at DESC, id DESC LIMIT 1`).get();
  const latest = db.prepare('SELECT * FROM footer_versions ORDER BY id DESC LIMIT 1').get();
  const versions = db.prepare('SELECT id, status, note, created_at, published_at FROM footer_versions ORDER BY id DESC LIMIT 20').all();
  return {
    published: published ? { ...published, config: parseJsonSafe(published.config_json, {}) } : null,
    draft: latest ? { ...latest, config: parseJsonSafe(latest.config_json, {}) } : null,
    versions
  };
}

export function saveFooterDraft(db, config, note = 'Saved footer draft') {
  const now = Date.now();
  const res = db.prepare(`INSERT INTO footer_versions (config_json, status, note, created_at, published_at) VALUES (?, 'draft', ?, ?, NULL)`)
    .run(JSON.stringify(config), String(note).slice(0, 140), now);
  return getFooterState(db);
}

export function publishFooter(db, config, note = 'Published footer update') {
  const now = Date.now();
  const res = db.prepare(`INSERT INTO footer_versions (config_json, status, note, created_at, published_at) VALUES (?, 'published', ?, ?, ?)`)
    .run(JSON.stringify(config), String(note).slice(0, 140), now, now);
  const versionId = Number(res.lastInsertRowid);
  syncPublicFooter(config, versionId);
  return getFooterState(db);
}

export function restoreFooterVersion(db, versionId, publishImmediately = false) {
  const row = db.prepare('SELECT * FROM footer_versions WHERE id = ?').get(versionId);
  if (!row) return null;
  const cfg = parseJsonSafe(row.config_json, null);
  if (!cfg) return null;
  return publishImmediately
    ? publishFooter(db, cfg, `Restored & published version #${versionId}`)
    : saveFooterDraft(db, cfg, `Restored draft from version #${versionId}`);
}

export function syncPublicFooter(config, versionId = Date.now()) {
  const outPath = path.join(ROOT_DIR, 'assets', 'data', 'footer-config.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({ versionId, config }, null, 2), 'utf8');

  // Also rewrite <footer class="site-footer">...</footer> across public static HTML files
  const walk = (dir, acc = []) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (['.git', 'archive', 'scripts', 'server', 'node_modules', 'docs'].includes(ent.name)) continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p, acc);
      else if (ent.name.endsWith('.html') && ent.name !== 'services.html') acc.push(p);
    }
    return acc;
  };
  for (const full of walk(ROOT_DIR)) {
    const rel = path.relative(ROOT_DIR, full).replace(/\\/g, '/');
    const depth = rel.split('/').length - 1;
    const base = rel === '404.html' ? '/' : (depth === 0 ? '' : '../'.repeat(depth));
    let html = fs.readFileSync(full, 'utf8');
    if (/<footer\b[^>]*class="site-footer"/i.test(html)) {
      html = html.replace(/<footer\b[^>]*class="site-footer"[\s\S]*?<\/footer>/i, renderFooterHtml(config, base));
      fs.writeFileSync(full, html, 'utf8');
    }
  }
}
