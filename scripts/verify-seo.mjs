import fs from 'fs';
import path from 'path';
import { ROOT, SITE_URL } from './data-extract.mjs';

const errors = [];
const warnings = [];

function walkHtml(dir, list = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'archive' || ent.name === 'scripts' || ent.name === 'node_modules' || ent.name === 'server' || ent.name === 'docs' || ent.name === 'superadmin') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walkHtml(p, list);
    else if (ent.name.endsWith('.html')) list.push(p);
  }
  return list;
}

const files = walkHtml(ROOT).sort();
console.log(`Auditing ${files.length} HTML files...`);

const htmlByRel = new Map();
for (const f of files) {
  const rel = path.relative(ROOT, f).replace(/\\/g, '/');
  htmlByRel.set(rel, fs.readFileSync(f, 'utf8'));
}

// 1. Strict 16-section check on index.html
const idxHtml = htmlByRel.get('index.html');
if (!idxHtml) {
  errors.push('Missing index.html');
} else {
  const secs = [...idxHtml.matchAll(/<section\b([^>]*)>/g)].map(m => m[1]);
  const expectedOrder = [
    'hero', 'goals', 'programmes', 'colleges', 'universities', 'compare',
    'rankings', 'predictor', 'exams', 'admissions', 'destinations',
    'news', 'reviews', 'resources', 'enquiry', 'section-no-top'
  ];
  if (secs.length !== 16) {
    errors.push(`index.html section count mismatch: expected 16, got ${secs.length}`);
  } else {
    expectedOrder.forEach((token, i) => {
      if (!secs[i].includes(token)) {
        errors.push(`index.html section[${i}] expected token "${token}", got: <section${secs[i]}>`);
      }
    });
  }
}

const seenTitles = new Map();
const seenDescs = new Map();
const indexableSlugUrls = new Set();

function resolveLocalTarget(fromRel, rawHref) {
  const clean = rawHref.split('#')[0].split('?')[0];
  if (!clean) return fromRel;
  if (clean.startsWith('/')) {
    const trimmed = clean.slice(1);
    return trimmed === '' ? 'index.html' : (trimmed.endsWith('/') ? `${trimmed}index.html` : trimmed);
  }
  const baseDir = path.posix.dirname(fromRel);
  let joined = baseDir === '.' ? clean : path.posix.normalize(`${baseDir}/${clean}`);
  if (joined.endsWith('/')) joined += 'index.html';
  return joined;
}

for (const [rel, html] of htmlByRel.entries()) {
  const isStub = rel === 'services.html';
  const is404 = rel === '404.html';
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const robots = robotsMatch ? robotsMatch[1] : '';
  const isIndexable = !robots.includes('noindex');

  // Header, sibling mobileNav & footer check
  const headers = (html.match(/<header\b[^>]*id="header"/g) || []).length;
  const mobileNavs = (html.match(/<nav\b[^>]*id="mobileNav"/g) || []).length;
  const footers = (html.match(/<footer\b[^>]*class="site-footer"/g) || []).length;
  if (!isStub) {
    if (headers !== 1) errors.push(`${rel}: expected 1 <header id="header">, found ${headers}`);
    if (mobileNavs !== 1) errors.push(`${rel}: expected 1 <nav id="mobileNav">, found ${mobileNavs}`);
    if (html.match(/<header\b[^>]*>[\s\S]*?<nav\b[^>]*id="mobileNav"[\s\S]*?<\/header>/)) {
      errors.push(`${rel}: #mobileNav must be a sibling after </header>, not nested inside <header>`);
    }
    if (footers !== 1) errors.push(`${rel}: expected 1 <footer class="site-footer">, found ${footers}`);
    for (const tag of ['div', 'section', 'article', 'main', 'header', 'footer', 'nav', 'table', 'ul']) {
      const opens = (html.match(new RegExp(`<${tag}(\\s|>)`, 'gi')) || []).length;
      const closes = (html.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
      if (opens !== closes) errors.push(`${rel}: unbalanced <${tag}> tags (${opens} open / ${closes} close)`);
    }
    const cfgIdx = html.indexOf('assets/js/config.js');
    const dataIdx = html.indexOf('assets/js/data.js');
    if (cfgIdx === -1) errors.push(`${rel}: missing config.js script`);
    if (dataIdx === -1) errors.push(`${rel}: missing data.js script`);
    if (cfgIdx > -1 && dataIdx > -1 && cfgIdx > dataIdx) errors.push(`${rel}: config.js must load before data.js`);
  }

  // Title & meta description
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/&amp;/g, '&').trim() : '';
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const desc = descMatch ? descMatch[1].replace(/&amp;/g, '&').trim() : '';

  if (!title) errors.push(`${rel}: empty <title>`);
  if (!desc && !isStub) errors.push(`${rel}: empty <meta description>`);

  if (isIndexable) {
    if (title.length > 72) warnings.push(`${rel}: long <title> (${title.length} chars): ${title}`);
    if (desc.length < 110 || desc.length > 175) warnings.push(`${rel}: <meta description> length ${desc.length} chars`);
    if (seenTitles.has(title)) errors.push(`${rel}: duplicate <title> with ${seenTitles.get(title)} ("${title}")`);
    else seenTitles.set(title, rel);
    if (seenDescs.has(desc)) errors.push(`${rel}: duplicate description with ${seenDescs.get(desc)}`);
    else seenDescs.set(desc, rel);
  }

  // Canonical check
  const canMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  if (!canMatch) errors.push(`${rel}: missing <link rel="canonical">`);
  else if (isIndexable) {
    indexableSlugUrls.add(canMatch[1]);
    const expectedSlug = rel === 'index.html'
      ? `${SITE_URL}/`
      : rel.endsWith('/index.html')
        ? `${SITE_URL}/${rel.slice(0, -'index.html'.length)}`
        : `${SITE_URL}/${rel}`;
    if (canMatch[1] !== expectedSlug) {
      errors.push(`${rel}: canonical mismatch -> got ${canMatch[1]}, expected ${expectedSlug}`);
    }
  }

  // H1 & OG & JSON-LD
  if (!isStub) {
    const h1Count = (html.match(/<h1\b/g) || []).length;
    if (h1Count !== 1) errors.push(`${rel}: expected 1 <h1>, found ${h1Count}`);
    if (isIndexable) {
      for (const og of ['og:title', 'og:description', 'og:url']) {
        if (!html.includes(`property="${og}"`)) errors.push(`${rel}: missing meta property="${og}"`);
      }
    }
    const schemas = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    for (const m of schemas) {
      try {
        JSON.parse(m[1]);
      } catch (e) {
        errors.push(`${rel}: invalid JSON-LD (${e.message})`);
      }
    }
  }

  // Anti-fabrication sanity check
  if (isIndexable) {
    for (const bad of ['AggregateRating', '10,000+ Colleges', '15,000+ Students', '500+ Universities', '95% Admission']) {
      if (html.includes(bad)) errors.push(`${rel}: unverified/prohibited string found -> "${bad}"`);
    }
  }

  // Internal link, anchor & asset target validation
  const refs = [
    ...html.matchAll(/\bhref="([^"]+)"/g),
    ...html.matchAll(/\bsrc="([^"]+)"/g)
  ];
  for (const m of refs) {
    const raw = m[1].trim();
    if (!raw || raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('data:') || raw.startsWith('javascript:')) continue;

    if (raw.startsWith('#')) {
      const frag = raw.slice(1);
      if (frag && !html.includes(`id="${frag}"`)) {
        errors.push(`${rel}: broken in-page anchor "${raw}" (missing id="${frag}")`);
      }
      continue;
    }

    const [pathPart, frag] = raw.split('#');
    const targetRel = resolveLocalTarget(rel, pathPart);
    const targetFull = path.join(ROOT, targetRel);
    if (!fs.existsSync(targetFull)) {
      errors.push(`${rel}: broken local target "${raw}" -> resolved "${targetRel}"`);
      continue;
    }
      if (frag && htmlByRel.has(targetRel)) {
      const targetHtml = htmlByRel.get(targetRel);
      if (!targetHtml.includes(`id="${frag}"`)) {
        errors.push(`${rel}: broken cross-page anchor "${raw}" -> target "${targetRel}" lacks id="${frag}"`);
      }
    }
  }

  // Content depth guard on indexable pages (at least 1 H2 + 300+ main words)
  if (isIndexable) {
    const mainTxt = (html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const wc = mainTxt ? mainTxt.split(' ').length : 0;
    const h2Count = (html.match(/<h2\b/gi) || []).length;
    if (h2Count < 1) errors.push(`${rel}: missing <h2> subheading inside indexable page`);
    if ((rel.startsWith('colleges/') || rel.startsWith('courses/') || rel.startsWith('study-abroad/') || rel.startsWith('blog/')) && wc < 400) {
      errors.push(`${rel}: thin content (${wc} main words < 400 minimum)`);
    }
  }
}

// 2. Validate robots.txt & sitemap.xml
const robotsPath = path.join(ROOT, 'robots.txt');
const sitemapPath = path.join(ROOT, 'sitemap.xml');
if (!fs.existsSync(robotsPath)) errors.push('Missing robots.txt');
if (!fs.existsSync(sitemapPath)) errors.push('Missing sitemap.xml');
else {
  const sm = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].trim());
  console.log(`sitemap.xml contains ${locs.length} URLs (indexable canonical set: ${indexableSlugUrls.size})`);
  if (locs.length !== indexableSlugUrls.size) {
    errors.push(`sitemap.xml count (${locs.length}) != indexable page count (${indexableSlugUrls.size})`);
  }
  for (const u of locs) {
    if (!indexableSlugUrls.has(u)) errors.push(`sitemap.xml URL not found among indexable canonical pages: ${u}`);
  }
  for (const u of indexableSlugUrls) {
    if (!locs.includes(u)) errors.push(`Indexable canonical page missing from sitemap.xml: ${u}`);
  }
}

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach(w => console.log(`  ⚠ ${w}`));
}
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`);
  errors.forEach(e => console.error(`  ✗ ${e}`));
  process.exit(1);
}
console.log(`\n✓ PASS: All ${files.length} HTML files, sitemap.xml, schemas, metadata, anchors, and 16-section homepage guardrails passed with 0 errors!`);
