import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createAdminServer } from '../server/admin-server.mjs';
import { getDb, resetDbHandleForTests } from '../server/db.mjs';
import { parseXlsx } from '../server/bulk-io.mjs';

const SCRATCH_DB = process.env.ADMIN_DB_PATH || path.resolve('server/data/test-platform-scratch.sqlite');
process.env.ADMIN_DB_PATH = SCRATCH_DB;
process.env.ADMIN_INITIAL_PASSWORD = process.env.ADMIN_INITIAL_PASSWORD || 'SuperSecretAdmin!2026';

for (const suf of ['', '-wal', '-shm']) {
  if (fs.existsSync(SCRATCH_DB + suf)) fs.unlinkSync(SCRATCH_DB + suf);
}
const backupDir = path.join(path.dirname(SCRATCH_DB), 'backups');
if (fs.existsSync(backupDir)) fs.rmSync(backupDir, { recursive: true, force: true });

const server = createAdminServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const BASE = `http://127.0.0.1:${port}`;

async function req(p, { method = 'GET', body = undefined, cookie = '', headers = {} } = {}) {
  const h = { ...headers };
  if (cookie) h.Cookie = cookie;
  let payload = body;
  if (body !== undefined && typeof body === 'object' && !(body instanceof Buffer)) {
    h['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`${BASE}${p}`, { method, headers: h, body: payload, redirect: 'manual' });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { }
  const setCookie = res.headers.get('set-cookie') || '';
  return { status: res.status, headers: res.headers, text, json, cookie: setCookie.split(';')[0] };
}

async function loginAs(username, password) {
  const r = await req('/api/admin/auth/login', { method: 'POST', body: { username, password } });
  assert.equal(r.status, 200, `Login failed for ${username}: ${r.text}`);
  assert.ok(r.cookie.includes('a360_admin_sid='), 'Expected HttpOnly session cookie');
  return r.cookie;
}

try {
  console.log('1. Testing Unauthenticated Rejection & Super Admin Login...');
  const unauth = await req('/api/admin/platform/dashboard');
  assert.equal(unauth.status, 401);
  const superCookie = await loginAs('superadmin', process.env.ADMIN_INITIAL_PASSWORD);

  console.log('2. Testing RBAC User Creation & 5-Role Permission Matrix...');
  const roleUsers = [
    ['content_mgr', 'content_admin', 'PassContent!23'],
    ['edu_mgr', 'education_data_admin', 'PassEduData!23'],
    ['rev_mgr', 'reviewer', 'PassReview!23'],
    ['viewer_ro', 'read_only', 'PassReadOnly!23']
  ];
  for (const [u, role, pw] of roleUsers) {
    const cr = await req('/api/admin/users', { method: 'POST', cookie: superCookie, body: { username: u, role, password: pw, display_name: role } });
    assert.equal(cr.status, 201);
    assert.ok(!('password_hash' in cr.json.user), 'password_hash must never be returned');
  }
  const cCookie = await loginAs('content_mgr', 'PassContent!23');
  const eCookie = await loginAs('edu_mgr', 'PassEduData!23');
  const rCookie = await loginAs('rev_mgr', 'PassReview!23');
  const roCookie = await loginAs('viewer_ro', 'PassReadOnly!23');

  // Read-only blocked from writes
  assert.equal((await req('/api/admin/edu/colleges', { cookie: roCookie })).status, 200);
  assert.equal((await req('/api/admin/edu/colleges', { method: 'POST', cookie: roCookie, body: { name: 'X' } })).status, 403);
  // Content admin allowed blogs/pages, blocked from colleges write & user admin
  assert.equal((await req('/api/admin/website-pages', { cookie: cCookie })).status, 200);
  assert.equal((await req('/api/admin/edu/colleges', { method: 'POST', cookie: cCookie, body: { name: 'X' } })).status, 403);
  assert.equal((await req('/api/admin/users', { cookie: cCookie })).status, 403);
  // Education data admin allowed colleges, blocked from users
  assert.equal((await req('/api/admin/users', { cookie: eCookie })).status, 403);
  // Reviewer allowed verify/publish PUT, blocked from delete
  const tmpCol = await req('/api/admin/edu/colleges', { method: 'POST', cookie: eCookie, body: { name: 'RBAC Verify College', city: 'Pune', primary_stream: 'Engineering', status: 'draft' } });
  assert.equal(tmpCol.status, 201);
  assert.equal((await req(`/api/admin/edu/colleges/${tmpCol.json.id}`, { method: 'PUT', cookie: rCookie, body: { verification_status: 'verified' } })).status, 200);
  assert.equal((await req(`/api/admin/edu/colleges/${tmpCol.json.id}`, { method: 'DELETE', cookie: rCookie })).status, 403);

  console.log('3. Testing Full Education CRUD, Versioning, Relations, Year-Versions & Dependency Guards...');
  const uniRes = await req('/api/admin/edu/universities', { method: 'POST', cookie: eCookie, body: { name: 'Central Test University', state: 'Delhi', city: 'New Delhi', status: 'published' } });
  assert.equal(uniRes.status, 201);
  const colRes = await req('/api/admin/edu/colleges', {
    method: 'POST',
    cookie: eCookie,
    body: {
      name: 'Apex Connected Institute', city: 'New Delhi', state: 'Delhi',
      primary_stream: 'Engineering', ownership_type: 'Private', university_id: uniRes.json.id,
      fees_display: '₹1,40,000 / yr', fee_annual_min: 140000, status: 'published', verification_status: 'verified'
    }
  });
  assert.equal(colRes.status, 201);
  const colId = colRes.json.id;
  // Regression guard: blank optional integer inputs ("") from UI modals must coerce cleanly on NOT NULL columns
  const blankIntColRes = await req('/api/admin/edu/colleges', {
    method: 'POST',
    cookie: eCookie,
    body: {
      name: 'Blank Int Modal College', city: 'Jaipur', state: 'Rajasthan', primary_stream: 'Engineering',
      university_id: '', establishment_year: '', fee_annual_min: '', fee_annual_max: '', robots_index: '', is_featured: '', status: 'draft'
    }
  });
  assert.equal(blankIntColRes.status, 201, `Blank int create failed: ${blankIntColRes.text}`);
  assert.equal(blankIntColRes.json.item.robots_index, 1);
  assert.equal(blankIntColRes.json.item.fee_annual_max, 0);
  assert.equal(blankIntColRes.json.item.establishment_year, null);
  const courseList = await req('/api/admin/edu/lookup?type=courses&q=B.Tech', { cookie: eCookie });
  assert.ok(courseList.json.items.length > 0);
  const examList = await req('/api/admin/edu/lookup?type=exams&q=JEE', { cookie: eCookie });
  assert.ok(examList.json.items.length > 0);

  // Connect & test duplicate prevention + University hard-delete dependency guard
  assert.equal((await req('/api/admin/edu/relations', { method: 'POST', cookie: eCookie, body: { relationType: 'college_course', leftId: colId, rightId: courseList.json.items[0].id } })).status, 200);
  assert.equal((await req('/api/admin/edu/relations', { method: 'POST', cookie: eCookie, body: { relationType: 'college_exam', leftId: colId, rightId: examList.json.items[0].id } })).status, 200);
  assert.equal((await req(`/api/admin/edu/universities/${uniRes.json.id}?hard=1`, { method: 'DELETE', cookie: eCookie })).status, 409);

  // Fee update reflects immediately in Compare, Detail API, and Ollie KB
  const feeRes = await req('/api/admin/edu/fees', {
    method: 'POST', cookie: eCookie,
    body: { title: 'Apex B.Tech Fee', college_id: colId, programme_label: 'B.Tech', annual_fee: 175000, total_fee: 700000, verification_label: 'verified', status: 'published' }
  });
  assert.equal(feeRes.status, 201);
  const cmpRes = await req(`/api/public/compare?ids=${encodeURIComponent(colRes.json.item.slug)}`);
  assert.equal(cmpRes.json.colleges[0].fees.feeNum, 175000);
  const ollieKb = await req('/api/public/ollie-kb');
  assert.ok(ollieKb.json.colleges.some(c => c.slug === colRes.json.item.slug));

  // Exam Year Versioning
  const exVer = await req(`/api/admin/edu/exams/${examList.json.items[0].id}/versions`, {
    method: 'POST', cookie: eCookie,
    body: { academic_year: '2027-28', is_current: false, important_dates: 'Jan & Apr 2028 tentative' }
  });
  assert.equal(exVer.status, 200);
  assert.ok(exVer.json.versions.some(v => v.academic_year === '2027-28'));

  console.log('4. Testing Slug Change 301 Redirect, Loop Prevention, SSR & Draft Exclusion...');
  const oldSlug = colRes.json.item.slug;
  const slugUpd = await req(`/api/admin/edu/colleges/${colId}`, { method: 'PUT', cookie: eCookie, body: { slug: 'apex-connected-delhi' } });
  assert.equal(slugUpd.status, 200);
  assert.equal(slugUpd.json.redirectCreated.fromPath, `/colleges/${oldSlug}/`);
  const redirHit = await req(`/colleges/${oldSlug}/`);
  assert.equal(redirHit.status, 301);
  assert.equal(redirHit.headers.get('location'), '/colleges/apex-connected-delhi/');
  const loopAttempt = await req('/api/admin/redirects', { method: 'POST', cookie: superCookie, body: { fromPath: '/colleges/apex-connected-delhi/', toPath: `/colleges/${oldSlug}/` } });
  assert.equal(loopAttempt.status, 400);

  const ssrPage = await req('/colleges/apex-connected-delhi/');
  assert.equal(ssrPage.status, 200);
  assert.ok(ssrPage.text.includes('Apex Connected Institute') && ssrPage.text.includes('1,75,000'));

  // Unpublish hides college from SSR, public API & dynamic sitemap
  await req(`/api/admin/edu/colleges/${tmpCol.json.id}`, { method: 'PUT', cookie: eCookie, body: { status: 'draft' } });
  assert.equal((await req(`/colleges/${tmpCol.json.json?.item?.slug || tmpCol.json.item.slug}/`)).status, 404);
  const liveSm = await req('/sitemap.xml');
  assert.equal(liveSm.status, 200);
  assert.ok(liveSm.text.includes('/colleges/apex-connected-delhi/'));
  assert.ok(!liveSm.text.includes(tmpCol.json.item.slug));

  console.log('5. Testing Media Reference Protection (409)...');
  const medList = await req('/api/admin/media?search=acpatil', { cookie: superCookie });
  assert.ok(medList.json.items.length > 0);
  assert.equal((await req(`/api/admin/media/${medList.json.items[0].id}`, { method: 'DELETE', cookie: superCookie })).status, 409);

  console.log('6. Running 10,000+ Record Bulk Import, Pagination, Filter & Export Benchmark...');
  const states = ['Maharashtra', 'Karnataka', 'Uttar Pradesh', 'Delhi', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Rajasthan'];
  const streams = ['Engineering', 'Management', 'Medical', 'Law', 'Computer Applications'];
  const csvLines = ['external_code,name,short_name,city,state,primary_stream,ownership_type,fee_annual_min,status,verification_status'];
  for (let i = 1; i <= 10000; i++) {
    csvLines.push(`SCALE-${i},Scale Test College ${i},STC-${i},City-${(i % 40) + 1},${states[i % states.length]},${streams[i % streams.length]},${i % 2 === 0 ? 'Private' : 'Government'},${50000 + (i % 20) * 10000},published,verified`);
  }
  // 3 invalid rows + 2 duplicates
  csvLines.push('BAD-1,,NO-NAME,Pune,Maharashtra,Engineering,Private,100000,draft,unverified');
  csvLines.push('BAD-2,Bad Status Inst,BSI,Pune,Maharashtra,Engineering,Private,100000,invalid_status,unverified');
  csvLines.push('BAD-3,Bad Fee Inst,BFI,Pune,Maharashtra,Engineering,Private,not_a_number,draft,unverified');
  csvLines.push('SCALE-1,Scale Test College 1 Dup,STC-1,City-2,Karnataka,Engineering,Government,60000,published,verified');
  csvLines.push('SCALE-2,Scale Test College 2 Dup,STC-2,City-3,Uttar Pradesh,Management,Private,70000,published,verified');
  const scaleCsv = csvLines.join('\n');

  const prevRes = await req('/api/admin/jobs/import/preview', { method: 'POST', cookie: eCookie, body: { entity: 'colleges', text: scaleCsv, mode: 'upsert' } });
  assert.equal(prevRes.status, 200);
  assert.equal(prevRes.json.validCount, 10000);
  assert.equal(prevRes.json.invalidCount, 5);
  assert.equal(prevRes.json.duplicateCount, 2);

  const t0 = Date.now();
  const impRes = await req('/api/admin/jobs/import/execute', { method: 'POST', cookie: eCookie, body: { entity: 'colleges', filename: 'scale-10005.csv', text: scaleCsv, mode: 'upsert' } });
  const importMs = Date.now() - t0;
  assert.equal(impRes.status, 200);
  assert.equal(impRes.json.summary.inserted, 10000);
  assert.equal(impRes.json.summary.failed, 5);

  const errCsv = await req(`/api/admin/jobs/${impRes.json.jobId}/errors.csv`, { cookie: eCookie });
  assert.equal(errCsv.status, 200);
  assert.ok(errCsv.text.includes('BAD-1') && errCsv.text.includes('SCALE-1'));

  const q0 = Date.now();
  const pagedAdmin = await req('/api/admin/edu/colleges?page=200&pageSize=25&stream=Engineering', { cookie: eCookie });
  const pubFiltered = await req('/api/public/colleges?page=5&pageSize=24&stream=Engineering&state=Maharashtra&search=Scale');
  const lookupPaged = await req('/api/admin/edu/lookup?type=colleges&q=Scale&page=1&pageSize=20', { cookie: eCookie });
  const queryMs = Date.now() - q0;
  assert.equal(pagedAdmin.status, 200);
  assert.ok(pagedAdmin.json.total > 2000);
  assert.equal(pubFiltered.status, 200);
  assert.equal(pubFiltered.json.items.length, 24);
  assert.equal(lookupPaged.json.items.length, 20);
  assert.equal(lookupPaged.json.hasMore, true);
  console.log(`   -> 10,000-row import took ${importMs}ms; 3 concurrent paginated queries across 10,055 rows took ${queryMs}ms!`);

  // Filtered CSV & XLSX Export
  const xlsxExp = await fetch(`${BASE}/api/admin/jobs/export/colleges?format=xlsx&stream=Law&state=Gujarat`, { headers: { Cookie: eCookie } });
  assert.equal(xlsxExp.status, 200);
  const xlsxBuf = Buffer.from(await xlsxExp.arrayBuffer());
  const parsedBack = parseXlsx(xlsxBuf);
  assert.ok(parsedBack.records.length >= 200);

  console.log('7. Testing Verified Backup & Restore Recovery...');
  const bk = await req('/api/admin/system/backup', { method: 'POST', cookie: superCookie, body: {} });
  assert.equal(bk.status, 201);
  assert.equal(bk.json.backup.integrity, 'ok');

  // Hard-delete Apex college, verify gone, then restore backup & verify recovered
  await req(`/api/admin/edu/colleges/${colId}?hard=1`, { method: 'DELETE', cookie: superCookie });
  assert.equal((await req(`/api/admin/edu/colleges/${colId}`, { cookie: superCookie })).status, 404);

  const rest = await req('/api/admin/system/restore', { method: 'POST', cookie: superCookie, body: { filename: bk.json.backup.filename } });
  assert.equal(rest.status, 200);
  assert.equal(rest.json.ok, true);
  const recovered = await req(`/api/public/colleges/apex-connected-delhi`);
  assert.equal(recovered.status, 200);
  assert.equal(recovered.json.college.name, 'Apex Connected Institute');

  console.log('8. Checking Audit Logs...');
  const aud = await req('/api/admin/audit-logs?pageSize=20', { cookie: superCookie });
  assert.equal(aud.status, 200);
  assert.ok(aud.json.total > 5);

  console.log('\n✓ ALL AUTOMATED PLATFORM & 10,000+ SCALE TESTS PASSED!');
} finally {
  server.close();
  resetDbHandleForTests();
  for (const suf of ['', '-wal', '-shm']) {
    if (fs.existsSync(SCRATCH_DB + suf)) try { fs.unlinkSync(SCRATCH_DB + suf); } catch { }
  }
  if (fs.existsSync(backupDir)) try { fs.rmSync(backupDir, { recursive: true, force: true }); } catch { }
}
