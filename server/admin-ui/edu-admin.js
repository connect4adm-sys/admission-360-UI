/* ============================================================
   ADMISSION-360 — CENTRALIZED 22-MODULE ADMIN UI CONTROLLER
   Handles Education DB CRUD, 10,000+ Pagination, Relationships,
   Bulk CSV/XLSX Import & Export, Data Quality, Website Pages,
   Media Library, Global Settings, Redirects, RBAC, Audit & Backups
   ============================================================ */
(function () {
  function ctx() { return window.A360_ADMIN_CTX || {}; }
  const esc = s => ctx().esc ? ctx().esc(s) : String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const fmtTime = ts => ctx().fmtTime ? ctx().fmtTime(ts) : (ts ? new Date(ts).toLocaleString() : '—');
  const api = (u, o) => ctx().api(u, o);

  const badgeStatus = s => {
    const cls = s === 'published' ? 'badge-green' : (s === 'archived' ? 'badge-red' : 'badge-warn');
    return `<span class="badge ${cls}">${esc(s)}</span>`;
  };
  const badgeVerif = v => {
    if (!v) return '';
    const cls = v === 'verified' ? 'badge-green' : (v === 'outdated' || v === 'needs_update' ? 'badge-red' : 'badge-blue');
    return `<span class="badge ${cls}">${esc(v)}</span>`;
  };

  /* ==================== ENTITY FIELD DEFINITIONS ==================== */
  const ENTITY_DEFS = {
    colleges: {
      title: 'Colleges',
      mountId: 'pane_colleges',
      labelCol: 'name',
      subCol: r => `${r.city || '—'}, ${r.state || ''}`,
      extraCols: [
        { key: 'primary_stream', label: 'Stream' },
        { key: 'ownership_type', label: 'Ownership' },
        { key: 'fees_display', label: 'Fees' }
      ],
      relDefs: [
        { relType: 'college_course', lookupType: 'courses', listKey: 'courses', label: 'Connected Courses' },
        { relType: 'college_exam', lookupType: 'exams', listKey: 'exams', label: 'Accepted Exams' },
        { relType: 'college_scholarship', lookupType: 'scholarships', listKey: 'scholarships', label: 'Scholarships' }
      ],
      tabs: {
        basic: [
          ['name', 'College Name *', 'text'], ['official_name', 'Official Legal Name', 'text'],
          ['short_name', 'Short Name', 'text'], ['slug', 'URL Slug (auto if blank)', 'text'],
          ['university_id', 'Parent University ID (lookup)', 'number'], ['institution_type', 'Institution Type', 'select', ['College', 'University Campus', 'Institute of National Importance', 'Autonomous Institute']],
          ['ownership_type', 'Ownership Type', 'select', ['Private', 'Government', 'Deemed', 'Autonomous', 'Semi-Government']],
          ['establishment_year', 'Establishment Year', 'number'], ['logo_url', 'Logo Path / URL', 'text'],
          ['cover_image', 'Cover Image Path / URL', 'text'], ['description', 'Overview Description', 'textarea']
        ],
        location: [
          ['country', 'Country', 'text'], ['state', 'State', 'text'], ['city', 'City *', 'text'],
          ['district', 'District', 'text'], ['region_cluster', 'Region Cluster', 'text'],
          ['pin_code', 'PIN Code', 'text'], ['address', 'Street Address', 'textarea'],
          ['official_website', 'Official Website URL', 'text'], ['admissions_url', 'Admissions Portal URL', 'text'],
          ['contact_email', 'Contact Email', 'text'], ['contact_phone', 'Contact Phone', 'text']
        ],
        academic: [
          ['primary_stream', 'Primary Stream *', 'text'], ['degree_levels', 'Degree Levels', 'text'],
          ['accreditation', 'Accreditation / Affiliation', 'text'], ['recognition', 'Statutory Recognition', 'text'],
          ['approvals', 'Approvals (AICTE/UGC/NMC/BCI)', 'text'], ['nirf_rank', 'NIRF Rank / Band', 'text'],
          ['courses_summary', 'Courses Summary', 'textarea'], ['exams_summary', 'Accepted Exams Summary', 'text'],
          ['admission_process', 'Admission Process', 'textarea'], ['eligibility_summary', 'Eligibility Summary', 'textarea'],
          ['education_mode', 'Education Mode', 'text'], ['fees_display', 'Display Fee (e.g. ₹1.2L / yr)', 'text'],
          ['total_fee_display', 'Total Fee Note', 'text'], ['fee_annual_min', 'Annual Fee Numeric (₹)', 'number'],
          ['fee_annual_max', 'Annual Fee Max (₹)', 'number'], ['hostel_fee_display', 'Hostel Fee Info', 'text'],
          ['median_salary', 'Median Salary', 'text'], ['average_salary', 'Average Salary', 'text'],
          ['highest_salary', 'Highest Salary', 'text'], ['placement_report', 'Placement Report Note', 'textarea']
        ],
        seo: [
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']],
          ['academic_year', 'Academic Year', 'text'], ['data_source', 'Verification Source URL', 'text'],
          ['seo_title', 'SEO Title', 'text'], ['meta_description', 'Meta Description', 'textarea'],
          ['canonical_url', 'Canonical URL', 'text'], ['og_image', 'OG Image URL', 'text'],
          ['robots_index', 'Search Engine Index (1=Yes, 0=Noindex)', 'number'],
          ['is_featured', 'Featured on Homepage (1=Yes, 0=No)', 'number'],
          ['internal_notes', 'Internal Reviewer Notes (Admin Only)', 'textarea']
        ]
      }
    },
    universities: {
      title: 'Universities',
      mountId: 'pane_universities',
      labelCol: 'name',
      subCol: r => `${r.university_type || ''} · ${r.city || r.state || 'India'}`,
      extraCols: [
        { key: 'ownership_type', label: 'Ownership' },
        { key: 'state', label: 'State' }
      ],
      relDefs: [
        { relType: 'university_course', lookupType: 'courses', listKey: 'courses', label: 'Connected Courses' },
        { relType: 'university_exam', lookupType: 'exams', listKey: 'exams', label: 'Connected Exams' }
      ],
      tabs: {
        basic: [
          ['name', 'University Name *', 'text'], ['short_name', 'Short Name', 'text'], ['slug', 'URL Slug', 'text'],
          ['university_type', 'University Type', 'text'], ['ownership_type', 'Ownership Type', 'select', ['Government', 'Private', 'Deemed', 'UGC-DEB Entitled']],
          ['established_year', 'Established Year', 'number'], ['country', 'Country', 'text'], ['state', 'State', 'text'], ['city', 'City', 'text'],
          ['accreditation', 'Accreditation', 'text'], ['recognition', 'Recognition', 'text'], ['nirf_rank', 'NIRF Rank', 'text'],
          ['official_website', 'Official Website', 'text'], ['logo_url', 'Logo Path', 'text'], ['description', 'Profile Description', 'textarea']
        ],
        seo: [
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']],
          ['academic_year', 'Academic Year', 'text'], ['seo_title', 'SEO Title', 'text'], ['meta_description', 'Meta Description', 'textarea'],
          ['canonical_url', 'Canonical URL', 'text'], ['robots_index', 'Robots Index (1/0)', 'number'], ['internal_notes', 'Internal Notes', 'textarea']
        ]
      }
    },
    courses: {
      title: 'Courses & Programmes',
      mountId: 'pane_courses',
      labelCol: 'name',
      subCol: r => `${r.stream || ''} · ${r.education_level || ''}`,
      extraCols: [
        { key: 'duration', label: 'Duration' },
        { key: 'fee_range_display', label: 'Fee Range' }
      ],
      relDefs: [
        { relType: 'college_course', lookupType: 'colleges', listKey: 'colleges', label: 'Connected Colleges', reverseSide: 'right' },
        { relType: 'university_course', lookupType: 'universities', listKey: 'universities', label: 'Connected Universities', reverseSide: 'right' },
        { relType: 'course_exam', lookupType: 'exams', listKey: 'exams', label: 'Relevant Entrance Exams' },
        { relType: 'course_career', lookupType: 'careers', listKey: 'careers', label: 'Career Opportunities' },
        { relType: 'course_scholarship', lookupType: 'scholarships', listKey: 'scholarships', label: 'Scholarships' }
      ],
      tabs: {
        basic: [
          ['name', 'Course / Programme Title *', 'text'], ['short_name', 'Short Name', 'text'], ['slug', 'URL Slug', 'text'],
          ['stream', 'Stream *', 'text'], ['category', 'Category', 'text'],
          ['education_level', 'Education Level', 'select', ['UG', 'PG', 'Diploma', 'Doctorate', 'Online Degree', 'Certificate']],
          ['duration', 'Duration', 'text'], ['education_mode', 'Education Mode', 'text'],
          ['eligibility_criteria', 'Eligibility Criteria', 'textarea'], ['admission_requirements', 'Admission Requirements', 'textarea'],
          ['fee_range_display', 'Indicative Fee Range', 'text'], ['exams_summary', 'Accepted Exams Summary', 'text'],
          ['career_goal', 'Career Goal', 'text'], ['career_opportunities', 'Career Opportunities', 'textarea'], ['description', 'Description', 'textarea']
        ],
        seo: [
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']],
          ['academic_year', 'Academic Year', 'text'], ['seo_title', 'SEO Title', 'text'], ['meta_description', 'Meta Description', 'textarea'],
          ['canonical_url', 'Canonical URL', 'text'], ['robots_index', 'Robots Index (1/0)', 'number']
        ]
      }
    },
    exams: {
      title: 'Examinations',
      mountId: 'pane_exams',
      labelCol: 'name',
      subCol: r => `${r.exam_level || ''} · ${r.stream || ''}`,
      extraCols: [
        { key: 'academic_year', label: 'Year' },
        { key: 'conducting_authority', label: 'Authority' }
      ],
      hasYearVersions: true,
      relDefs: [
        { relType: 'course_exam', lookupType: 'courses', listKey: 'courses', label: 'Related Courses', reverseSide: 'right' },
        { relType: 'college_exam', lookupType: 'colleges', listKey: 'colleges', label: 'Accepting Colleges', reverseSide: 'right' }
      ],
      tabs: {
        basic: [
          ['name', 'Exam Name *', 'text'], ['short_name', 'Short Name', 'text'], ['slug', 'URL Slug', 'text'],
          ['exam_level', 'Level', 'select', ['National', 'State', 'University', 'International']],
          ['exam_category', 'Category', 'text'], ['stream', 'Stream *', 'text'],
          ['conducting_authority', 'Conducting Authority', 'text'], ['exam_mode', 'Exam Mode', 'text'],
          ['important_dates', 'Important Dates Summary', 'textarea'], ['eligibility', 'Eligibility', 'textarea'],
          ['exam_pattern', 'Exam Pattern', 'textarea'], ['syllabus_summary', 'Syllabus Highlights', 'textarea'],
          ['application_fee', 'Application Fee', 'text'], ['application_process', 'Application Process', 'textarea'],
          ['official_website', 'Official Portal URL', 'text'], ['counselling_path', 'Internal Counselling Guide Path', 'text']
        ],
        seo: [
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']],
          ['academic_year', 'Current Exam Year', 'text'], ['seo_title', 'SEO Title', 'text'], ['meta_description', 'Meta Description', 'textarea'],
          ['canonical_url', 'Canonical URL', 'text'], ['robots_index', 'Robots Index (1/0)', 'number']
        ]
      }
    },
    admissions: {
      title: 'Admissions & Eligibility Cycles',
      mountId: 'pane_admissions',
      labelCol: 'title',
      subCol: r => `${r.academic_session || '2026-27'} · ${r.city || ''}`,
      extraCols: [
        { key: 'cycle_status', label: 'Cycle' },
        { key: 'application_fee', label: 'App Fee' }
      ],
      tabs: {
        basic: [
          ['title', 'Admission Cycle Title *', 'text'], ['slug', 'URL Slug', 'text'],
          ['academic_session', 'Academic Session *', 'text'], ['is_current_session', 'Current Active Session (1/0)', 'number'],
          ['college_id', 'Linked College ID', 'number'], ['university_id', 'Linked University ID', 'number'],
          ['city', 'City', 'text'], ['streams_summary', 'Streams Covered', 'text'],
          ['cycle_status', 'Cycle Status / Dates Note', 'text'], ['application_start_date', 'Start Date', 'text'],
          ['application_end_date', 'End Date', 'text'], ['application_fee', 'Application Fee Text', 'text'],
          ['eligibility_rules', 'Eligibility Rules', 'textarea'], ['counselling_process', 'Counselling Process', 'textarea'],
          ['seat_intake_info', 'Seat Intake Info', 'text'], ['documents_required', 'Documents Required', 'textarea'],
          ['official_portal_url', 'Official Portal URL', 'text'],
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']]
        ]
      }
    },
    fees: {
      title: 'Fee Structures',
      labelCol: 'title',
      subCol: r => `${r.programme_label || ''} (${r.academic_session || '2026-27'})`,
      extraCols: [
        { key: 'annual_fee', label: 'Annual ₹' },
        { key: 'total_fee', label: 'Total ₹' },
        { key: 'verification_label', label: 'Label' }
      ],
      tabs: {
        basic: [
          ['title', 'Fee Record Title *', 'text'], ['college_id', 'College ID', 'number'], ['course_id', 'Course ID', 'number'],
          ['programme_label', 'Programme Label', 'text'], ['academic_session', 'Academic Session', 'text'],
          ['annual_fee', 'Annual Tuition (₹)', 'number'], ['semester_fee', 'Semester Fee (₹)', 'number'],
          ['total_fee', 'Total Programme Fee (₹)', 'number'], ['hostel_fee', 'Hostel Fee (₹)', 'number'],
          ['display_text', 'Formatted Display Text', 'text'], ['additional_charges', 'Additional Charges', 'text'],
          ['applicable_conditions', 'Applicable Conditions', 'textarea'],
          ['verification_label', 'Verification Label', 'select', ['verified', 'estimated', 'unavailable']],
          ['status', 'Status', 'select', ['draft', 'published', 'archived']], ['data_source', 'Official Fee Source URL', 'text']
        ]
      }
    },
    scholarships: {
      title: 'Scholarships',
      labelCol: 'name',
      subCol: r => `${r.provider || ''} · ${r.category || ''}`,
      extraCols: [
        { key: 'benefit_amount', label: 'Benefit' },
        { key: 'academic_year', label: 'Session' }
      ],
      relDefs: [
        { relType: 'college_scholarship', lookupType: 'colleges', listKey: 'colleges', label: 'Eligible Colleges', reverseSide: 'right' },
        { relType: 'course_scholarship', lookupType: 'courses', listKey: 'courses', label: 'Eligible Courses', reverseSide: 'right' }
      ],
      tabs: {
        basic: [
          ['name', 'Scholarship Name *', 'text'], ['slug', 'URL Slug', 'text'], ['provider', 'Provider / Ministry', 'text'],
          ['category', 'Category', 'text'], ['benefit_amount', 'Benefit Amount', 'text'],
          ['eligibility', 'Eligibility Rules', 'textarea'], ['application_dates', 'Application Dates', 'text'],
          ['required_documents', 'Required Documents', 'textarea'], ['application_procedure', 'Application Procedure', 'textarea'],
          ['official_url', 'Official Portal URL', 'text'], ['academic_year', 'Academic Year', 'text'],
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']]
        ]
      }
    },
    careers: {
      title: 'Career Information',
      mountId: 'pane_careers',
      labelCol: 'title',
      subCol: r => r.category || '',
      extraCols: [
        { key: 'salary_range', label: 'Salary Range' },
        { key: 'growth_outlook', label: 'Outlook' }
      ],
      relDefs: [
        { relType: 'course_career', lookupType: 'courses', listKey: 'courses', label: 'Connected Courses', reverseSide: 'right' }
      ],
      tabs: {
        basic: [
          ['title', 'Career Path Title *', 'text'], ['slug', 'URL Slug', 'text'], ['category', 'Category', 'text'],
          ['salary_range', 'Salary Range', 'text'], ['required_skills', 'Required Skills', 'textarea'],
          ['top_recruiters', 'Top Recruiters', 'text'], ['growth_outlook', 'Growth Outlook', 'text'],
          ['description', 'Detailed Description', 'textarea'],
          ['status', 'Publish Status', 'select', ['draft', 'published', 'archived']],
          ['verification_status', 'Verification Status', 'select', ['unverified', 'pending_review', 'verified', 'needs_update', 'outdated']]
        ]
      }
    },
    taxonomies: {
      title: 'Categories, Streams & Taxonomies',
      mountId: 'pane_taxonomies',
      labelCol: 'name',
      subCol: r => `${r.kind || ''} · ${r.slug || ''}`,
      extraCols: [
        { key: 'kind', label: 'Taxonomy Kind' },
        { key: 'sort_order', label: 'Order' }
      ],
      tabs: {
        basic: [
          ['kind', 'Kind (stream, education_level, ownership_type, exam_level, content_category, career_category) *', 'text'],
          ['name', 'Display Name *', 'text'], ['slug', 'Slug', 'text'],
          ['sort_order', 'Sort Order', 'number'], ['description', 'Description', 'textarea'],
          ['status', 'Status', 'select', ['published', 'draft', 'archived']]
        ]
      }
    }
  };

  /* ==================== 1. PLATFORM OVERVIEW BANNER ==================== */
  async function loadPlatformOverview() {
    const mount = document.getElementById('platformOverviewStrip');
    if (!mount) return;
    try {
      const d = await api('/api/admin/platform/dashboard');
      const t = d.totals || {};
      mount.innerHTML = `
        <div class="panel" style="margin-bottom:14px">
          <div class="panel-head">
            <h2>Centralized Education Database Overview</h2>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
              ${t.pendingPublishingTasks ? '<span class="badge badge-warn">Unpublished DB Changes Pending Sync</span>' : '<span class="badge badge-green">Public Website Synchronized</span>'}
              <button type="button" class="btn btn-primary btn-sm" id="ovSyncNowBtn">Publish &amp; Sync All Public Data</button>
              <button type="button" class="btn btn-secondary btn-sm" id="ovOpenQualityBtn">Inspect Data Quality (${t.recordsWithMissingInfo})</button>
            </div>
          </div>
          <div class="kpi-grid">
            <div class="kpi-card"><div class="kpi-label">Colleges</div><div class="kpi-val">${t.colleges}</div><div class="kpi-sub">${t.collegesPublished} published</div></div>
            <div class="kpi-card"><div class="kpi-label">Universities</div><div class="kpi-val">${t.universities}</div><div class="kpi-sub">Connected parents</div></div>
            <div class="kpi-card"><div class="kpi-label">Courses</div><div class="kpi-val">${t.courses}</div><div class="kpi-sub">Linked to exams &amp; colleges</div></div>
            <div class="kpi-card"><div class="kpi-label">Examinations</div><div class="kpi-val">${t.exams}</div><div class="kpi-sub">Year-versioned schedules</div></div>
            <div class="kpi-card"><div class="kpi-label">Published Pages &amp; Blogs</div><div class="kpi-val">${(t.publishedPages || 0) + (t.publishedBlogs || 0)}</div><div class="kpi-sub">${t.publishedPages} CMS pages · ${t.publishedBlogs}/${t.blogArticles} blogs</div></div>
            <div class="kpi-card"><div class="kpi-label">Drafts / Pending Verify</div><div class="kpi-val">${t.draftContent} / ${t.pendingVerification}</div><div class="kpi-sub">Failed imports: ${t.failedImports}</div></div>
          </div>
        </div>
        <div class="grid-3">
          <article class="panel"><h2>Recently Updated Records</h2><div class="table-wrap">${renderMiniList(d.recentlyUpdated, 'updated_at')}</div></article>
          <article class="panel"><h2>Recently Added Records</h2><div class="table-wrap">${renderMiniList(d.recentlyAdded, 'created_at')}</div></article>
          <article class="panel"><h2>Recent Audit Activity</h2><div class="table-wrap">${d.recentAudit?.length ? `<table class="adm-table"><thead><tr><th>Actor</th><th>Action</th><th>Entity</th></tr></thead><tbody>${d.recentAudit.slice(0, 6).map(a => `<tr><td>${esc(a.actor_username)}</td><td>${esc(a.action)}</td><td>${esc(a.entity_label || a.entity_type)}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">No audit logs yet.</p>'}</div></article>
        </div>`;
      document.getElementById('ovSyncNowBtn')?.addEventListener('click', () => document.getElementById('globalPublishSyncBtn')?.click());
      document.getElementById('ovOpenQualityBtn')?.addEventListener('click', () => ctx().loadView('quality'));
    } catch (err) {
      mount.innerHTML = `<div class="info-banner">${esc(err.message)}</div>`;
    }
  }

  function renderMiniList(rows, tsKey) {
    if (!rows || !rows.length) return '<p class="muted">No records yet.</p>';
    return `<table class="adm-table"><thead><tr><th>Name</th><th>Type</th><th>Status</th><th>When</th></tr></thead><tbody>${rows.slice(0, 6).map(r => `<tr><td><strong>${esc(r.label)}</strong></td><td>${esc(r.entityType)}</td><td>${badgeStatus(r.status)}</td><td>${fmtTime(r[tsKey])}</td></tr>`).join('')}</tbody></table>`;
  }

  /* ==================== 2. REUSABLE HIGH-SCALE ENTITY MANAGER ==================== */
  const tableState = {};

  async function loadEduEntity(entityType, explicitMountEl = null) {
    const def = ENTITY_DEFS[entityType];
    if (!def) return;
    const mount = explicitMountEl || document.getElementById(def.mountId);
    if (!mount) return;

    if (!tableState[entityType]) {
      tableState[entityType] = { page: 1, pageSize: 25, search: '', status: 'All', verificationStatus: 'All', sortBy: 'updated_at', sortDir: 'DESC', selected: new Set() };
    }
    const st = tableState[entityType];

    mount.innerHTML = `
      <div class="filter-toolbar">
        <input type="search" id="eduSearch_${entityType}" value="${esc(st.search)}" placeholder="Search ${esc(def.title)} by name, slug, city, stream, ID...">
        <select id="eduStatus_${entityType}">
          <option value="All">All Statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="archived">Archived</option>
        </select>
        ${entityType !== 'fees' && entityType !== 'taxonomies' ? `<select id="eduVerif_${entityType}">
          <option value="All">All Verification</option><option value="verified">Verified</option><option value="pending_review">Pending Review</option><option value="unverified">Unverified</option><option value="needs_update">Needs Update</option><option value="outdated">Outdated</option>
        </select>` : ''}
        <select id="eduPageSize_${entityType}">
          <option value="25">25 / page</option><option value="50">50 / page</option><option value="100">100 / page</option>
        </select>
        <div class="spacer"></div>
        <button type="button" class="btn btn-secondary btn-sm" id="eduExportCsv_${entityType}">Export CSV</button>
        <button type="button" class="btn btn-secondary btn-sm" id="eduExportXlsx_${entityType}">Export XLSX</button>
        <button type="button" class="btn btn-primary btn-sm" id="eduCreateBtn_${entityType}">+ Add ${esc(def.title.replace(/s$/, ''))}</button>
      </div>
      <div class="bulk-bar" id="eduBulkBar_${entityType}" hidden>
        <strong id="eduSelCount_${entityType}">0 selected</strong>
        <select id="eduBulkAction_${entityType}">
          <option value="">Bulk Action...</option>
          <option value="publish">Bulk Publish</option>
          <option value="unpublish">Bulk Unpublish (Draft)</option>
          <option value="archive">Bulk Archive</option>
          ${entityType !== 'fees' && entityType !== 'taxonomies' ? '<option value="set_verification:verified">Mark Verified</option><option value="set_verification:needs_update">Mark Needs Update</option>' : ''}
          <option value="delete">Archive / Delete Selected</option>
        </select>
        <button type="button" class="btn btn-primary btn-sm" id="eduBulkApply_${entityType}">Apply</button>
        <button type="button" class="btn btn-ghost btn-sm" id="eduBulkClear_${entityType}">Clear</button>
      </div>
      <article class="panel">
        <div class="panel-head"><h2 id="eduTotalLbl_${entityType}">Loading ${esc(def.title)}...</h2></div>
        <div class="table-wrap" id="eduTableWrap_${entityType}"></div>
        <div class="pagination-bar" id="eduPager_${entityType}"></div>
      </article>`;

    document.getElementById(`eduStatus_${entityType}`).value = st.status;
    if (document.getElementById(`eduVerif_${entityType}`)) document.getElementById(`eduVerif_${entityType}`).value = st.verificationStatus;
    document.getElementById(`eduPageSize_${entityType}`).value = String(st.pageSize);

    const refresh = async () => {
      const qs = new URLSearchParams({
        page: st.page, pageSize: st.pageSize, search: st.search,
        status: st.status, sortBy: st.sortBy, sortDir: st.sortDir
      });
      if (st.verificationStatus !== 'All') qs.set('verificationStatus', st.verificationStatus);

      const res = await api(`/api/admin/edu/${entityType}?${qs.toString()}`);
      document.getElementById(`eduTotalLbl_${entityType}`).textContent = `${def.title} (${res.total.toLocaleString()} total · Page ${res.page}/${res.totalPages})`;

      const wrap = document.getElementById(`eduTableWrap_${entityType}`);
      if (!res.items.length) {
        wrap.innerHTML = '<div class="empty-box">No matching records found. Adjust filters or create a new record.</div>';
      } else {
        wrap.innerHTML = `<table class="adm-table">
          <thead><tr>
            <th><input type="checkbox" id="eduChkAll_${entityType}"></th>
            <th>ID</th><th>Name / Title</th>
            ${def.extraCols.map(c => `<th>${esc(c.label)}</th>`).join('')}
            <th>Status</th><th>Updated</th><th>Actions</th>
          </tr></thead>
          <tbody>${res.items.map(r => `<tr>
            <td><input type="checkbox" class="eduRowChk" data-id="${r.id}" ${st.selected.has(r.id) ? 'checked' : ''}></td>
            <td>#${r.id}</td>
            <td><strong>${esc(r[def.labelCol])}</strong><br><small class="muted">${esc(def.subCol(r))}</small></td>
            ${def.extraCols.map(c => `<td>${esc(r[c.key] ?? '—')}</td>`).join('')}
            <td>${badgeStatus(r.status)} ${badgeVerif(r.verification_status)}</td>
            <td>${fmtTime(r.updated_at)}</td>
            <td style="white-space:nowrap">
              <button type="button" class="btn btn-secondary btn-sm" data-edu-edit="${r.id}">Edit</button>
              <button type="button" class="btn btn-ghost btn-sm" data-edu-dup="${r.id}">Duplicate</button>
              <button type="button" class="btn btn-danger btn-sm" data-edu-del="${r.id}">Archive</button>
            </td>
          </tr>`).join('')}</tbody>
        </table>`;
      }

      const syncBulkBar = () => {
        const bar = document.getElementById(`eduBulkBar_${entityType}`);
        bar.hidden = st.selected.size === 0;
        document.getElementById(`eduSelCount_${entityType}`).textContent = `${st.selected.size} selected`;
      };
      syncBulkBar();

      document.getElementById(`eduChkAll_${entityType}`)?.addEventListener('change', e => {
        res.items.forEach(r => e.target.checked ? st.selected.add(r.id) : st.selected.delete(r.id));
        wrap.querySelectorAll('.eduRowChk').forEach(ch => { ch.checked = e.target.checked; });
        syncBulkBar();
      });
      wrap.querySelectorAll('.eduRowChk').forEach(ch => ch.addEventListener('change', () => {
        const id = Number(ch.dataset.id);
        if (ch.checked) st.selected.add(id); else st.selected.delete(id);
        syncBulkBar();
      }));
      wrap.querySelectorAll('[data-edu-edit]').forEach(b => b.addEventListener('click', () => openEduModal(entityType, Number(b.dataset.eduEdit), refresh)));
      wrap.querySelectorAll('[data-edu-dup]').forEach(b => b.addEventListener('click', async () => {
        await api(`/api/admin/edu/${entityType}/${b.dataset.eduDup}/duplicate`, { method: 'POST', body: '{}' });
        refresh();
      }));
      wrap.querySelectorAll('[data-edu-del]').forEach(b => b.addEventListener('click', async () => {
        if (!confirm(`Archive record #${b.dataset.eduDel}? It will be hidden from public discovery.`)) return;
        await api(`/api/admin/edu/${entityType}/${b.dataset.eduDel}`, { method: 'DELETE' });
        refresh();
      }));

      const pager = document.getElementById(`eduPager_${entityType}`);
      pager.innerHTML = res.totalPages > 1
        ? `<button type="button" class="btn btn-secondary btn-sm" id="eduPrev_${entityType}" ${res.page <= 1 ? 'disabled' : ''}>← Prev</button>
           <span class="muted">Page ${res.page} of ${res.totalPages}</span>
           <button type="button" class="btn btn-secondary btn-sm" id="eduNext_${entityType}" ${res.page >= res.totalPages ? 'disabled' : ''}>Next →</button>`
        : '';
      document.getElementById(`eduPrev_${entityType}`)?.addEventListener('click', () => { st.page = Math.max(1, st.page - 1); refresh(); });
      document.getElementById(`eduNext_${entityType}`)?.addEventListener('click', () => { st.page = Math.min(res.totalPages, st.page + 1); refresh(); });
    };

    let searchTimer = null;
    document.getElementById(`eduSearch_${entityType}`).addEventListener('input', e => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { st.search = e.target.value; st.page = 1; refresh(); }, 200);
    });
    document.getElementById(`eduStatus_${entityType}`).addEventListener('change', e => { st.status = e.target.value; st.page = 1; refresh(); });
    document.getElementById(`eduVerif_${entityType}`)?.addEventListener('change', e => { st.verificationStatus = e.target.value; st.page = 1; refresh(); });
    document.getElementById(`eduPageSize_${entityType}`).addEventListener('change', e => { st.pageSize = Number(e.target.value); st.page = 1; refresh(); });
    document.getElementById(`eduCreateBtn_${entityType}`).addEventListener('click', () => openEduModal(entityType, null, refresh));
    document.getElementById(`eduBulkClear_${entityType}`).addEventListener('click', () => { st.selected.clear(); refresh(); });
    document.getElementById(`eduBulkApply_${entityType}`).addEventListener('click', async () => {
      const actRaw = document.getElementById(`eduBulkAction_${entityType}`).value;
      if (!actRaw || !st.selected.size) return;
      const [action, val] = actRaw.split(':');
      if ((action === 'delete' || action === 'archive') && !confirm(`${action.toUpperCase()} ${st.selected.size} selected records?`)) return;
      await api(`/api/admin/edu/${entityType}/bulk`, { method: 'POST', body: JSON.stringify({ ids: [...st.selected], action, value: val || '' }) });
      st.selected.clear();
      refresh();
    });
    document.getElementById(`eduExportCsv_${entityType}`).addEventListener('click', () => {
      const ids = st.selected.size ? `&ids=${[...st.selected].join(',')}` : '';
      window.location.href = `/api/admin/jobs/export/${entityType}?format=csv&status=${encodeURIComponent(st.status)}&search=${encodeURIComponent(st.search)}${ids}`;
    });
    document.getElementById(`eduExportXlsx_${entityType}`).addEventListener('click', () => {
      const ids = st.selected.size ? `&ids=${[...st.selected].join(',')}` : '';
      window.location.href = `/api/admin/jobs/export/${entityType}?format=xlsx&status=${encodeURIComponent(st.status)}&search=${encodeURIComponent(st.search)}${ids}`;
    });

    await refresh();
  }

  /* ==================== TABBED RECORD MODAL EDITOR ==================== */
  async function openEduModal(entityType, id, onSaved) {
    const def = ENTITY_DEFS[entityType];
    let item = {
      country: 'India',
      academic_year: '2026-27',
      academic_session: '2026-27',
      robots_index: 1,
      is_featured: 0,
      is_current_session: 1,
      fee_annual_min: 0,
      fee_annual_max: 0,
      application_fee_num: 0,
      sort_order: 0,
      status: 'draft',
      verification_status: 'unverified',
      verification_label: 'estimated',
    };
    if (id) {
      const res = await api(`/api/admin/edu/${entityType}/${id}`);
      item = res.item || {};
    }

    const tabNames = Object.keys(def.tabs);
    if (id && def.relDefs?.length) tabNames.push('relationships');
    if (id && def.hasYearVersions) tabNames.push('examYears');
    if (id && item.versions) tabNames.push('versions');

    const renderField = ([name, label, type, opts]) => {
      const val = item[name] ?? '';
      if (type === 'textarea') return `<div class="field" style="grid-column:1/-1"><label>${esc(label)}</label><textarea data-f="${name}" rows="3">${esc(val)}</textarea></div>`;
      if (type === 'select') return `<div class="field"><label>${esc(label)}</label><select data-f="${name}">${opts.map(o => `<option value="${esc(o)}" ${String(val) === String(o) ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
      return `<div class="field"><label>${esc(label)}</label><input type="${type === 'number' ? 'number' : 'text'}" data-f="${name}" value="${esc(val)}"></div>`;
    };

    const modalHtml = `
      <div class="tab-strip" id="eduModalTabs">
        ${tabNames.map((t, idx) => `<button type="button" data-mtab="${t}" class="${idx === 0 ? 'active' : ''}">${esc(t.toUpperCase())}</button>`).join('')}
      </div>
      <form id="eduModalForm">
        ${Object.entries(def.tabs).map(([tKey, fields], idx) => `
          <div data-mpane="${tKey}" ${idx !== 0 ? 'hidden' : ''}>
            <div class="grid-2-tight">${fields.map(renderField).join('')}</div>
          </div>
        `).join('')}
        ${id && def.relDefs?.length ? `<div data-mpane="relationships" hidden id="eduRelPane"></div>` : ''}
        ${id && def.hasYearVersions ? `<div data-mpane="examYears" hidden id="eduYearsPane"></div>` : ''}
        ${id && item.versions ? `<div data-mpane="versions" hidden>${renderVersionsHtml(entityType, id, item.versions)}</div>` : ''}
        <div class="form-actions" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);justify-content:space-between">
          <div id="eduModalErr" style="color:var(--danger);font-size:12px;font-weight:700"></div>
          <div style="display:flex;gap:8px">
            <button type="submit" class="btn btn-primary">${id ? 'Save Changes' : 'Create Record'}</button>
          </div>
        </div>
      </form>`;

    ctx().openModal(id ? `Edit ${def.title}: #${id}` : `Create ${def.title}`, modalHtml);
    document.querySelector('.modal-card')?.classList.add('wide');

    document.getElementById('eduModalTabs')?.addEventListener('click', e => {
      const btn = e.target.closest('[data-mtab]');
      if (!btn) return;
      document.querySelectorAll('#eduModalTabs button').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('#eduModalForm [data-mpane]').forEach(p => { p.hidden = p.dataset.mpane !== btn.dataset.mtab; });
    });

    if (id && def.relDefs?.length) renderRelationsPane(entityType, id, item, def.relDefs, () => openEduModal(entityType, id, onSaved));
    if (id && def.hasYearVersions) renderExamYearsPane(id, item.relations?.yearVersions || [], () => openEduModal(entityType, id, onSaved));
    document.querySelectorAll('[data-restore-ver]').forEach(btn => btn.addEventListener('click', async () => {
      await api(`/api/admin/edu/${entityType}/${id}/restore/${btn.dataset.restoreVer}`, { method: 'POST', body: '{}' });
      await openEduModal(entityType, id, onSaved);
      if (onSaved) onSaved();
    }));

    document.getElementById('eduModalForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const payload = {};
      e.target.querySelectorAll('[data-f]').forEach(el => { payload[el.dataset.f] = el.value; });
      const errBox = document.getElementById('eduModalErr');
      errBox.textContent = '';
      try {
        const res = await api(id ? `/api/admin/edu/${entityType}/${id}` : `/api/admin/edu/${entityType}`, {
          method: id ? 'PUT' : 'POST',
          body: JSON.stringify(payload)
        });
        if (res.redirectCreated) alert(`Published slug updated — automatic 301 redirect created: ${res.redirectCreated.fromPath} → ${res.redirectCreated.toPath}`);
        ctx().closeModal();
        document.querySelector('.modal-card')?.classList.remove('wide');
        if (onSaved) onSaved();
      } catch (err) {
        errBox.textContent = err.message;
      }
    });
  }

  function renderVersionsHtml(entityType, id, versions) {
    if (!versions?.length) return '<p class="muted">No saved versions yet.</p>';
    return `<table class="adm-table"><thead><tr><th>Version</th><th>Summary</th><th>By</th><th>Date</th><th>Action</th></tr></thead><tbody>${versions.map(v => `<tr><td>v${v.version_num}</td><td>${esc(v.summary)}</td><td>${esc(v.created_by)}</td><td>${fmtTime(v.created_at)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-restore-ver="${v.id}">Restore</button></td></tr>`).join('')}</tbody></table>`;
  }

  async function renderRelationsPane(entityType, id, item, relDefs, reloadFn) {
    const pane = document.getElementById('eduRelPane');
    if (!pane) return;
    const rels = item.relations || {};
    pane.innerHTML = relDefs.map((rd, idx) => {
      const connected = rels[rd.listKey] || [];
      return `
        <div class="panel" style="margin-bottom:12px">
          <h3>${esc(rd.label)} (${connected.length})</h3>
          <div class="rel-chip-list">
            ${connected.length ? connected.map(c => `<span class="rel-chip">${esc(c.name || c.title)} <button type="button" data-disc-idx="${idx}" data-tid="${c.id}" title="Disconnect">&times;</button></span>`).join('') : '<span class="muted">None connected</span>'}
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
            <input type="search" placeholder="Search ${esc(rd.lookupType)} to connect..." data-lkp-q="${idx}" style="flex:1;min-width:180px;border:1px solid var(--border);border-radius:8px;padding:6px 9px">
            <select data-lkp-sel="${idx}" style="flex:1;min-width:200px;border:1px solid var(--border);border-radius:8px;padding:6px 9px"><option value="">Type to search ${esc(rd.lookupType)}...</option></select>
            <button type="button" class="btn btn-primary btn-sm" data-conn-idx="${idx}">Connect</button>
          </div>
        </div>`;
    }).join('');

    relDefs.forEach((rd, idx) => {
      const sel = pane.querySelector(`[data-lkp-sel="${idx}"]`);
      const qInp = pane.querySelector(`[data-lkp-q="${idx}"]`);
      const loadOpts = async (q = '') => {
        const res = await api(`/api/admin/edu/lookup?type=${encodeURIComponent(rd.lookupType)}&q=${encodeURIComponent(q)}&pageSize=20`);
        sel.innerHTML = `<option value="">Select ${esc(rd.lookupType)} (${res.total} total)...</option>` + res.items.map(it => `<option value="${it.id}">${esc(it.label)} (${esc(it.sublabel || it.status)})</option>`).join('');
      };
      loadOpts('');
      let tmr = null;
      qInp.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => loadOpts(qInp.value), 200); });

      pane.querySelector(`[data-conn-idx="${idx}"]`).addEventListener('click', async () => {
        const tid = Number(sel.value);
        if (!tid) return;
        const leftId = rd.reverseSide === 'right' ? tid : id;
        const rightId = rd.reverseSide === 'right' ? id : tid;
        await api('/api/admin/edu/relations', { method: 'POST', body: JSON.stringify({ relationType: rd.relType, leftId, rightId }) });
        reloadFn();
      });
    });

    pane.querySelectorAll('[data-disc-idx]').forEach(btn => btn.addEventListener('click', async () => {
      const rd = relDefs[Number(btn.dataset.discIdx)];
      const tid = Number(btn.dataset.tid);
      const leftId = rd.reverseSide === 'right' ? tid : id;
      const rightId = rd.reverseSide === 'right' ? id : tid;
      await api('/api/admin/edu/relations', { method: 'DELETE', body: JSON.stringify({ relationType: rd.relType, leftId, rightId }) });
      reloadFn();
    }));
  }

  function renderExamYearsPane(examId, versions, reloadFn) {
    const pane = document.getElementById('eduYearsPane');
    if (!pane) return;
    pane.innerHTML = `
      <div class="panel" style="margin-bottom:12px">
        <h3>Add / Update Academic Year Schedule</h3>
        <div class="grid-2-tight">
          <div class="field"><label>Academic Year (e.g. 2027-28)</label><input type="text" id="eyYear" value="2027-28"></div>
          <div class="field"><label>Set as Active Exam Year</label><select id="eyCurrent"><option value="1">Yes (Current)</option><option value="0">Historical Only</option></select></div>
          <div class="field"><label>Important Dates</label><input type="text" id="eyDates" placeholder="Session 1 / Session 2 window"></div>
          <div class="field"><label>Application Fee</label><input type="text" id="eyFee" placeholder="e.g. ₹1,000"></div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="eySaveBtn" style="margin-top:8px">Save Year Version</button>
      </div>
      <table class="adm-table"><thead><tr><th>Year</th><th>Current</th><th>Dates</th><th>Status</th></tr></thead>
      <tbody>${versions.map(v => `<tr><td><strong>${esc(v.academic_year)}</strong></td><td>${v.is_current ? '<span class="badge badge-green">Current</span>' : 'Archive'}</td><td>${esc(v.important_dates)}</td><td>${badgeVerif(v.verification_status)}</td></tr>`).join('')}</tbody></table>`;
    document.getElementById('eySaveBtn')?.addEventListener('click', async () => {
      await api(`/api/admin/edu/exams/${examId}/versions`, {
        method: 'POST',
        body: JSON.stringify({
          academic_year: document.getElementById('eyYear').value,
          is_current: document.getElementById('eyCurrent').value === '1',
          important_dates: document.getElementById('eyDates').value,
          application_fee: document.getElementById('eyFee').value
        })
      });
      reloadFn();
    });
  }

  /* ==================== 3. FEES & SCHOLARSHIPS ==================== */
  async function loadFeesAndScholarships() {
    const mount = document.getElementById('pane_fees_scholarships');
    mount.innerHTML = `
      <div class="tab-strip"><button type="button" class="active" id="fsTabFees">Course &amp; College Fees</button><button type="button" id="fsTabSchol">Scholarships</button></div>
      <div id="fsSubMount"></div>`;
    const sub = document.getElementById('fsSubMount');
    document.getElementById('fsTabFees').onclick = e => { e.target.classList.add('active'); document.getElementById('fsTabSchol').classList.remove('active'); loadEduEntity('fees', sub); };
    document.getElementById('fsTabSchol').onclick = e => { e.target.classList.add('active'); document.getElementById('fsTabFees').classList.remove('active'); loadEduEntity('scholarships', sub); };
    loadEduEntity('fees', sub);
  }

  /* ==================== 4. DATA IMPORT & EXPORT (10,000+ READY) ==================== */
  let previewCache = null;

  async function loadImportExport() {
    const mount = document.getElementById('pane_import_export');
    const jobsRes = await api('/api/admin/jobs?limit=25');
    mount.innerHTML = `
      <div class="grid-2">
        <article class="panel">
          <h2>Bulk CSV / XLSX Import</h2>
          <p class="muted" style="margin-bottom:10px">Supports 10,000+ records in controlled 250-row transactional batches with column mapping, duplicate detection, and retryable error reports.</p>
          <div class="grid-2-tight">
            <div class="field"><label>Target Entity</label>
              <select id="impEntity"><option value="colleges">Colleges</option><option value="universities">Universities</option><option value="courses">Courses</option><option value="exams">Examinations</option><option value="admissions">Admissions</option><option value="fees">Fee Structures</option><option value="scholarships">Scholarships</option><option value="careers">Careers</option></select>
            </div>
            <div class="field"><label>Import Mode</label>
              <select id="impMode"><option value="upsert">Upsert (Insert + Update matching)</option><option value="insert">Insert New Only</option><option value="update">Update Existing Only</option><option value="preview">Preview Validation Only</option></select>
            </div>
          </div>
          <div class="field"><label>Select CSV or XLSX File</label><input type="file" id="impFile" accept=".csv,.xlsx"></div>
          <div style="display:flex;gap:8px;margin-top:8px">
            <button type="button" class="btn btn-secondary btn-sm" id="impPreviewBtn">1. Parse &amp; Preview Validation</button>
            <button type="button" class="btn btn-primary btn-sm" id="impExecuteBtn" disabled>2. Confirm &amp; Run Import</button>
          </div>
          <div id="impPreviewBox" style="margin-top:14px"></div>
        </article>

        <article class="panel">
          <h2>Filtered &amp; Full Export</h2>
          <p class="muted" style="margin-bottom:10px">Export verified records in UTF-8 CSV or native Microsoft Excel (.xlsx) format.</p>
          <div class="grid-2-tight">
            <div class="field"><label>Entity</label>
              <select id="expEntity"><option value="colleges">Colleges</option><option value="universities">Universities</option><option value="courses">Courses</option><option value="exams">Examinations</option><option value="admissions">Admissions</option><option value="fees">Fee Structures</option><option value="scholarships">Scholarships</option><option value="careers">Careers</option></select>
            </div>
            <div class="field"><label>Filter Status</label>
              <select id="expStatus"><option value="All">All Records</option><option value="published">Published Only</option><option value="draft">Drafts Only</option></select>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px">
            <button type="button" class="btn btn-secondary btn-sm" id="expCsvGo">Download CSV</button>
            <button type="button" class="btn btn-primary btn-sm" id="expXlsxGo">Download Excel (.xlsx)</button>
          </div>
        </article>
      </div>
      <article class="panel" style="margin-top:16px">
        <div class="panel-head"><h2>Import &amp; Background Job History</h2><button type="button" class="btn btn-ghost btn-sm" id="refreshJobsBtn">Refresh</button></div>
        <div class="table-wrap">
          <table class="adm-table"><thead><tr><th>Job ID</th><th>Entity</th><th>File</th><th>Mode</th><th>Status</th><th>Success / Failed / Total</th><th>Actions</th></tr></thead>
          <tbody>${jobsRes.jobs.map(j => `<tr>
            <td>#${j.id}</td><td>${esc(j.entity_type)}</td><td>${esc(j.filename)}</td><td>${esc(j.mode)}</td>
            <td>${badgeStatus(j.status === 'completed' ? 'published' : (j.status === 'failed' ? 'archived' : 'draft'))} <small>${esc(j.status)}</small></td>
            <td><strong>${j.success_rows}</strong> ok · ${j.failed_rows} failed (${j.skipped_rows} dup) / ${j.total_rows}</td>
            <td>
              ${j.failed_rows > 0 ? `<a class="btn btn-secondary btn-sm" href="/api/admin/jobs/${j.id}/errors.csv">Error CSV</a> <button type="button" class="btn btn-primary btn-sm" data-retry-job="${j.id}">Retry Failed</button>` : 'Clean'}
            </td>
          </tr>`).join('')}</tbody></table>
        </div>
      </article>`;

    let uploadedPayload = null;
    document.getElementById('impFile').addEventListener('change', e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedPayload = { filename: f.name, format: f.name.endsWith('.xlsx') ? 'xlsx' : 'csv', contentBase64: reader.result };
      };
      reader.readAsDataURL(f);
    });

    document.getElementById('impPreviewBtn').addEventListener('click', async () => {
      if (!uploadedPayload) { alert('Choose a CSV or XLSX file first.'); return; }
      const box = document.getElementById('impPreviewBox');
      box.innerHTML = '<p class="muted">Validating rows...</p>';
      const res = await api('/api/admin/jobs/import/preview', {
        method: 'POST',
        body: JSON.stringify({ ...uploadedPayload, entity: document.getElementById('impEntity').value, mode: document.getElementById('impMode').value })
      });
      previewCache = res;
      document.getElementById('impExecuteBtn').disabled = res.validCount === 0 || res.mode === 'preview';
      box.innerHTML = `
        <div class="info-banner">Rows: <strong>${res.totalRows}</strong> · Valid: <strong>${res.validCount}</strong> (${res.insertCount} insert, ${res.updateCount} update) · Invalid: <strong>${res.invalidCount}</strong> (Duplicates: ${res.duplicateCount})</div>
        <h4 style="margin:10px 0 6px">Column Mapping</h4>
        <div class="grid-2-tight" id="impColMapGrid">${res.headers.map(h => `<div class="field"><label>${esc(h)}</label><select data-map-src="${esc(h)}"><option value="__ignore__">— Ignore —</option>${res.availableFields.map(f => `<option value="${esc(f)}" ${res.columnMap[h] === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select></div>`).join('')}</div>
        ${res.sampleErrors.length ? `<h4 style="margin:10px 0 6px;color:var(--danger)">Sample Validation Errors</h4><ul>${res.sampleErrors.slice(0, 5).map(er => `<li>Row ${er.rowNum}: ${esc(er.error)}</li>`).join('')}</ul>` : ''}`;
    });

    document.getElementById('impExecuteBtn').addEventListener('click', async () => {
      if (!uploadedPayload || !previewCache) return;
      const columnMap = {};
      document.querySelectorAll('#impColMapGrid [data-map-src]').forEach(s => { columnMap[s.dataset.mapSrc] = s.value; });
      const btn = document.getElementById('impExecuteBtn');
      btn.disabled = true; btn.textContent = 'Processing Batches...';
      try {
        const res = await api('/api/admin/jobs/import/execute', {
          method: 'POST',
          body: JSON.stringify({ ...uploadedPayload, entity: document.getElementById('impEntity').value, mode: document.getElementById('impMode').value, columnMap })
        });
        alert(`Import ${res.status}: ${res.summary.inserted} inserted, ${res.summary.updated} updated, ${res.summary.failed} failed.`);
        loadImportExport();
      } catch (err) {
        alert(err.message);
      } finally {
        btn.disabled = false; btn.textContent = '2. Confirm & Run Import';
      }
    });

    document.getElementById('expCsvGo').onclick = () => {
      window.location.href = `/api/admin/jobs/export/${document.getElementById('expEntity').value}?format=csv&status=${document.getElementById('expStatus').value}`;
    };
    document.getElementById('expXlsxGo').onclick = () => {
      window.location.href = `/api/admin/jobs/export/${document.getElementById('expEntity').value}?format=xlsx&status=${document.getElementById('expStatus').value}`;
    };
    document.getElementById('refreshJobsBtn').onclick = loadImportExport;
    mount.querySelectorAll('[data-retry-job]').forEach(b => b.addEventListener('click', async () => {
      const r = await api(`/api/admin/jobs/${b.dataset.retryJob}/retry`, { method: 'POST', body: '{}' });
      alert(`Retry ${r.status}: ${r.summary?.inserted + r.summary?.updated || 0} succeeded.`);
      loadImportExport();
    }));
  }

  /* ==================== 5. DATA QUALITY ==================== */
  async function loadDataQuality(cat = 'all') {
    const mount = document.getElementById('pane_quality');
    const res = await api(`/api/admin/platform/quality?category=${encodeURIComponent(cat)}&limit=80`);
    const cats = [
      ['all', 'All Checks'], ['missing_logos', 'Missing Logos'], ['missing_websites', 'Missing Websites'],
      ['missing_fees', 'Missing Fees'], ['missing_accreditation', 'Missing Accreditation'], ['missing_seo', 'Missing SEO'],
      ['missing_courses', 'Missing Courses Link'], ['missing_eligibility', 'Missing Eligibility'],
      ['duplicates', 'Duplicate Records'], ['outdated', 'Outdated Exams'], ['unverified', 'Unverified Records']
    ];
    mount.innerHTML = `
      <div class="filter-toolbar">
        <select id="dqCatSel">${cats.map(([k, l]) => `<option value="${k}" ${cat === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
        <span class="muted">Showing ${res.count} detected quality alerts (live database scan)</span>
      </div>
      <article class="panel"><div class="table-wrap">
        ${res.issues.length ? `<table class="adm-table"><thead><tr><th>Severity</th><th>Issue Type</th><th>Entity</th><th>Record</th><th>Detail</th><th>Fix</th></tr></thead><tbody>
          ${res.issues.map(i => `<tr>
            <td><span class="badge ${i.severity === 'high' ? 'badge-red' : (i.severity === 'warning' ? 'badge-warn' : 'badge-blue')}">${esc(i.severity)}</span></td>
            <td>${esc(i.issueType)}</td><td>${esc(i.entityType)} #${i.id}</td><td><strong>${esc(i.label)}</strong></td><td>${esc(i.detail)}</td>
            <td><button type="button" class="btn btn-secondary btn-sm" data-dq-fix="${i.entityType}:${i.id}">Fix Record</button></td>
          </tr>`).join('')}
        </tbody></table>` : '<div class="empty-box">Zero issues detected in this category!</div>'}
      </div></article>`;
    document.getElementById('dqCatSel').onchange = e => loadDataQuality(e.target.value);
    mount.querySelectorAll('[data-dq-fix]').forEach(b => b.onclick = () => {
      const [et, id] = b.dataset.dqFix.split(':');
      openEduModal(et, Number(id), () => loadDataQuality(cat));
    });
  }

  /* ==================== 6. WEBSITE PAGES CMS ==================== */
  async function loadWebsitePages() {
    const mount = document.getElementById('pane_website_pages');
    const res = await api('/api/admin/website-pages');
    mount.innerHTML = `
      <div class="filter-toolbar">
        <span class="muted">Manage structured landing page headlines, hero copy, CTAs, FAQs &amp; SEO safely without breaking page templates.</span>
        <div class="spacer"></div>
        <button type="button" class="btn btn-primary btn-sm" id="wpAddBtn">+ Add Page Config</button>
      </div>
      <article class="panel"><div class="table-wrap"><table class="adm-table"><thead><tr><th>Key</th><th>Route</th><th>Title / H1</th><th>Status</th><th>Updated</th><th>Action</th></tr></thead>
      <tbody>${res.pages.map(p => `<tr><td><code>${esc(p.page_key)}</code></td><td>${esc(p.route_path)}</td><td><strong>${esc(p.title)}</strong></td><td>${badgeStatus(p.status)}</td><td>${fmtTime(p.updated_at)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wp-edit="${p.id}">Edit Sections &amp; SEO</button></td></tr>`).join('')}</tbody></table></div></article>`;
    document.getElementById('wpAddBtn').onclick = () => openPageModal(null);
    mount.querySelectorAll('[data-wp-edit]').forEach(b => b.onclick = () => openPageModal(Number(b.dataset.wpEdit)));
  }

  async function openPageModal(id) {
    let p = { status: 'published', hero: {}, ctas: [], faqs: [], sections: [] };
    if (id) p = (await api(`/api/admin/website-pages/${id}`)).page;
    ctx().openModal(id ? `Edit Page: ${p.page_key}` : 'Add Website Page', `
      <form id="wpForm">
        <div class="grid-2-tight">
          <div class="field"><label>Page Key</label><input id="wpKey" value="${esc(p.page_key || '')}" ${id ? 'readonly' : 'required'}></div>
          <div class="field"><label>Route Path</label><input id="wpRoute" value="${esc(p.route_path || '')}" required></div>
          <div class="field" style="grid-column:1/-1"><label>Page Title / H1 *</label><input id="wpTitle" value="${esc(p.title || '')}" required></div>
          <div class="field" style="grid-column:1/-1"><label>Lead Description</label><textarea id="wpDesc" rows="2">${esc(p.description || '')}</textarea></div>
          <div class="field"><label>SEO Title</label><input id="wpSeo" value="${esc(p.seo_title || '')}"></div>
          <div class="field"><label>Status</label><select id="wpStatus"><option value="published" ${p.status === 'published' ? 'selected' : ''}>Published</option><option value="draft" ${p.status === 'draft' ? 'selected' : ''}>Draft</option></select></div>
          <div class="field" style="grid-column:1/-1"><label>Meta Description</label><textarea id="wpMeta" rows="2">${esc(p.meta_description || '')}</textarea></div>
          <div class="field" style="grid-column:1/-1"><label>Hero Config (JSON)</label><textarea id="wpHeroJson" rows="3">${esc(JSON.stringify(p.hero || {}, null, 2))}</textarea></div>
          <div class="field" style="grid-column:1/-1"><label>FAQs (JSON Array)</label><textarea id="wpFaqsJson" rows="3">${esc(JSON.stringify(p.faqs || [], null, 2))}</textarea></div>
        </div>
        <div class="form-actions" style="margin-top:12px"><button type="submit" class="btn btn-primary">Save Page Configuration</button></div>
      </form>
      ${p.versions?.length ? `<h3 style="margin-top:16px">Version History</h3><table class="adm-table"><tbody>${p.versions.map(v => `<tr><td>v${v.version_num}</td><td>${esc(v.summary)}</td><td>${fmtTime(v.created_at)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wp-rest="${v.id}">Restore</button></td></tr>`).join('')}</tbody></table>` : ''}`);
    document.getElementById('wpForm').onsubmit = async e => {
      e.preventDefault();
      await api(id ? `/api/admin/website-pages/${id}` : '/api/admin/website-pages', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify({
          page_key: document.getElementById('wpKey').value,
          route_path: document.getElementById('wpRoute').value,
          title: document.getElementById('wpTitle').value,
          description: document.getElementById('wpDesc').value,
          seo_title: document.getElementById('wpSeo').value,
          meta_description: document.getElementById('wpMeta').value,
          status: document.getElementById('wpStatus').value,
          hero_json: document.getElementById('wpHeroJson').value,
          faqs_json: document.getElementById('wpFaqsJson').value
        })
      });
      ctx().closeModal();
      loadWebsitePages();
    };
    document.querySelectorAll('[data-wp-rest]').forEach(b => b.onclick = async () => {
      await api(`/api/admin/website-pages/${id}/restore/${b.dataset.wpRest}`, { method: 'POST', body: '{}' });
      openPageModal(id);
    });
  }

  /* ==================== 7. MEDIA LIBRARY ==================== */
  let mediaPage = 1;
  async function loadMediaLibrary(q = '', cat = 'All') {
    const mount = document.getElementById('pane_media');
    const res = await api(`/api/admin/media?page=${mediaPage}&pageSize=24&search=${encodeURIComponent(q)}&category=${encodeURIComponent(cat)}`);
    mount.innerHTML = `
      <div class="filter-toolbar">
        <input type="search" id="medSearch" value="${esc(q)}" placeholder="Search filename, alt text, path...">
        <select id="medCat"><option value="All">All Categories</option>${res.categories.map(c => `<option value="${esc(c.category)}" ${c.category === cat ? 'selected' : ''}>${esc(c.category)} (${c.count})</option>`).join('')}</select>
        <div class="spacer"></div>
        <input type="file" id="medUploadFile" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>
        <button type="button" class="btn btn-primary btn-sm" id="medUploadBtn">+ Upload Media</button>
      </div>
      <div class="media-grid">
        ${res.items.map(m => `<div class="media-card">
          <img src="/${esc(m.file_path)}" alt="${esc(m.alt_text)}" loading="lazy">
          <div class="media-card-body">
            <strong>${esc(m.filename)}</strong>
            <small class="muted">${esc(m.category)} · ${(m.size_bytes / 1024).toFixed(1)} KB</small>
            <div style="display:flex;gap:4px;margin-top:auto;padding-top:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-secondary btn-sm" data-med-use="${m.id}">Usage</button>
              <button type="button" class="btn btn-ghost btn-sm" data-med-edit="${m.id}">Alt/Replace</button>
              <button type="button" class="btn btn-danger btn-sm" data-med-del="${m.id}">Del</button>
            </div>
          </div>
        </div>`).join('')}
      </div>
      <div class="pagination-bar" style="margin-top:14px">
        <button type="button" class="btn btn-secondary btn-sm" id="medPrev" ${res.page <= 1 ? 'disabled' : ''}>← Prev</button>
        <span class="muted">Page ${res.page}/${res.totalPages} (${res.total} files)</span>
        <button type="button" class="btn btn-secondary btn-sm" id="medNext" ${res.page >= res.totalPages ? 'disabled' : ''}>Next →</button>
      </div>`;

    document.getElementById('medPrev').onclick = () => { mediaPage = Math.max(1, mediaPage - 1); loadMediaLibrary(q, cat); };
    document.getElementById('medNext').onclick = () => { mediaPage = Math.min(res.totalPages, mediaPage + 1); loadMediaLibrary(q, cat); };
    document.getElementById('medCat').onchange = e => { mediaPage = 1; loadMediaLibrary(q, e.target.value); };
    let t = null;
    document.getElementById('medSearch').oninput = e => { clearTimeout(t); t = setTimeout(() => { mediaPage = 1; loadMediaLibrary(e.target.value, cat); }, 220); };

    document.getElementById('medUploadBtn').onclick = () => document.getElementById('medUploadFile').click();
    document.getElementById('medUploadFile').onchange = e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        const up = await api('/api/admin/media', { method: 'POST', body: JSON.stringify({ filename: f.name, category: cat === 'All' ? 'general' : cat, dataUrl: r.result }) });
        alert(up.deduplicated ? `Reused existing identical image: ${up.asset.file_path}` : `Uploaded: ${up.asset.file_path}`);
        loadMediaLibrary(q, cat);
      };
      r.readAsDataURL(f);
    };
    mount.querySelectorAll('[data-med-use]').forEach(b => b.onclick = async () => {
      const u = await api(`/api/admin/media/${b.dataset.medUse}/usage`);
      ctx().openModal('Media Usage References', `<p>Path: <code>${esc(u.filePath)}</code></p>${u.usage.length ? `<ul>${u.usage.map(x => `<li>${esc(x.entityType)}: <strong>${esc(x.label)}</strong> (${esc(x.status)})</li>`).join('')}</ul>` : '<p class="muted">Not referenced by any database entity.</p>'}`);
    });
    mount.querySelectorAll('[data-med-edit]').forEach(b => b.onclick = () => {
      const item = res.items.find(x => x.id === Number(b.dataset.medEdit));
      ctx().openModal(`Edit Media: ${item.filename}`, `<form id="medMetaForm">
        <div class="field"><label>File Path (copy to use)</label><input value="${esc(item.file_path)}" readonly></div>
        <div class="field"><label>Alt Text</label><input id="mmAlt" value="${esc(item.alt_text)}"></div>
        <div class="field"><label>Caption</label><input id="mmCap" value="${esc(item.caption)}"></div>
        <div class="field"><label>Category</label><input id="mmCat" value="${esc(item.category)}"></div>
        <button type="submit" class="btn btn-primary" style="margin-top:10px">Save Metadata</button>
      </form>`);
      document.getElementById('medMetaForm').onsubmit = async ev => {
        ev.preventDefault();
        await api(`/api/admin/media/${item.id}`, { method: 'PATCH', body: JSON.stringify({ alt_text: document.getElementById('mmAlt').value, caption: document.getElementById('mmCap').value, category: document.getElementById('mmCat').value }) });
        ctx().closeModal();
        loadMediaLibrary(q, cat);
      };
    });
    mount.querySelectorAll('[data-med-del]').forEach(b => b.onclick = async () => {
      try {
        await api(`/api/admin/media/${b.dataset.medDel}`, { method: 'DELETE' });
        loadMediaLibrary(q, cat);
      } catch (err) {
        if (confirm(`${err.message}\n\nForce delete anyway?`)) {
          await api(`/api/admin/media/${b.dataset.medDel}?force=1`, { method: 'DELETE' });
          loadMediaLibrary(q, cat);
        }
      }
    });
  }

  /* ==================== 8. WEBSITE SETTINGS, REDIRECTS & OLLIE KB ==================== */
  async function loadSiteSettings() {
    const mount = document.getElementById('pane_site_settings');
    const res = await api('/api/admin/site-settings');
    const keys = Object.keys(res.settings);
    mount.innerHTML = `<div class="grid-2">${keys.map(k => {
      const s = res.settings[k];
      return `<article class="panel">
        <div class="panel-head"><h2>${esc(k)}</h2><span class="badge ${s.isPublic ? 'badge-green' : 'badge-neutral'}">${s.isPublic ? 'Public Config' : 'Server-Only'}</span></div>
        <textarea data-set-key="${esc(k)}" rows="7" style="width:100%;font-family:monospace;font-size:12px;border:1px solid var(--border);border-radius:8px;padding:8px">${esc(JSON.stringify(s.value, null, 2))}</textarea>
        <div style="margin-top:8px"><button type="button" class="btn btn-primary btn-sm" data-save-set="${esc(k)}">Save ${esc(k)}</button></div>
      </article>`;
    }).join('')}</div>`;
    mount.querySelectorAll('[data-save-set]').forEach(b => b.onclick = async () => {
      const k = b.dataset.saveSet;
      const val = JSON.parse(mount.querySelector(`[data-set-key="${k}"]`).value);
      await api(`/api/admin/site-settings/${k}`, { method: 'PUT', body: JSON.stringify({ value: val }) });
      alert(`Saved "${k}". Click "Publish & Sync Website" in topbar to push to public JSON.`);
    });
  }

  async function loadRedirectsPanel() {
    const mount = document.getElementById('footerRedirectsMount');
    if (!mount) return;
    const res = await api('/api/admin/redirects');
    mount.innerHTML = `<article class="panel">
      <div class="panel-head"><h2>Permanent URL Redirects (301/302 — Slug Change Safety)</h2></div>
      <div class="filter-toolbar">
        <input type="text" id="rdFrom" placeholder="From path e.g. /old-slug/">
        <input type="text" id="rdTo" placeholder="To path e.g. /colleges/new-slug/">
        <button type="button" class="btn btn-primary btn-sm" id="rdAddBtn">+ Add 301 Redirect</button>
      </div>
      <div class="table-wrap"><table class="adm-table"><thead><tr><th>From</th><th>To</th><th>Code</th><th>Entity</th><th>Action</th></tr></thead>
      <tbody>${res.redirects.length ? res.redirects.map(r => `<tr><td><code>${esc(r.from_path)}</code></td><td><code>${esc(r.to_path)}</code></td><td>${r.http_status}</td><td>${esc(r.entity_type)}</td><td><button type="button" class="btn btn-danger btn-sm" data-rd-del="${r.id}">Delete</button></td></tr>`).join('') : '<tr><td colspan="5" class="muted">No redirects created yet. Changing any published college/course/exam slug creates one automatically.</td></tr>'}</tbody></table></div>
    </article>`;
    document.getElementById('rdAddBtn').onclick = async () => {
      try {
        await api('/api/admin/redirects', { method: 'POST', body: JSON.stringify({ fromPath: document.getElementById('rdFrom').value, toPath: document.getElementById('rdTo').value }) });
        loadRedirectsPanel();
      } catch (err) { alert(err.message); }
    };
    mount.querySelectorAll('[data-rd-del]').forEach(b => b.onclick = async () => {
      await api(`/api/admin/redirects/${b.dataset.rdDel}`, { method: 'DELETE' });
      loadRedirectsPanel();
    });
  }

  async function loadOllieKbBanner() {
    const mount = document.getElementById('ollieKbStatusBar');
    if (!mount) return;
    try {
      const st = await api('/api/admin/ollie/kb-status');
      const c = st.counts || {};
      mount.innerHTML = `<div class="panel"><div class="panel-head"><h2>Ollie Knowledge Sync (Published &amp; Verified Records Only)</h2><button type="button" class="btn btn-primary btn-sm" id="syncOllieBtn">Sync Ollie KB Now</button></div><p class="muted">Live Knowledge Index: <strong>${c.colleges}</strong> Colleges · <strong>${c.universities}</strong> Universities · <strong>${c.courses}</strong> Courses · <strong>${c.exams}</strong> Exams · <strong>${c.scholarships}</strong> Scholarships · <strong>${c.blogs}</strong> Blogs</p></div>`;
      document.getElementById('syncOllieBtn').onclick = () => document.getElementById('globalPublishSyncBtn')?.click();
    } catch { }
  }

  /* ==================== 9. RBAC USERS, AUDIT LOGS & SYSTEM HEALTH ==================== */
  async function loadUsersAndPermissions() {
    const mount = document.getElementById('pane_users');
    const res = await api('/api/admin/users');
    const roles = res.roles || {};
    mount.innerHTML = `
      <div class="grid-2">
        <article class="panel">
          <div class="panel-head"><h2>Administrator Accounts</h2><button type="button" class="btn btn-primary btn-sm" id="addAdmUserBtn">+ Create Admin User</button></div>
          <div class="table-wrap"><table class="adm-table"><thead><tr><th>Username</th><th>Display Name</th><th>Role</th><th>Status</th><th>Last Login</th><th>Edit</th></tr></thead>
          <tbody>${res.users.map(u => `<tr><td><strong>${esc(u.username)}</strong></td><td>${esc(u.display_name)}</td><td><span class="badge badge-blue">${esc(u.roleLabel)}</span></td><td>${u.is_active ? '<span class="badge badge-green">Active</span>' : '<span class="badge badge-red">Disabled</span>'}</td><td>${fmtTime(u.last_login_at)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-usr-edit="${u.id}">Manage</button></td></tr>`).join('')}</tbody></table></div>
        </article>
        <article class="panel">
          <h2>Role Permission Matrix (Enforced on Backend)</h2>
          <table class="adm-table"><thead><tr><th>Role</th><th>Capabilities</th></tr></thead><tbody>
            ${Object.entries(roles).map(([k, r]) => `<tr><td><strong>${esc(r.label)}</strong><br><code>${esc(k)}</code></td><td><small>${esc(r.description)}</small></td></tr>`).join('')}
          </tbody></table>
        </article>
      </div>`;

    const openUsr = u => {
      ctx().openModal(u ? `Manage User: ${u.username}` : 'Create Admin User', `<form id="usrForm">
        <div class="field"><label>Username *</label><input id="ufName" value="${esc(u?.username || '')}" ${u ? 'readonly' : 'required'}></div>
        <div class="field"><label>Display Name</label><input id="ufDisp" value="${esc(u?.display_name || '')}"></div>
        <div class="field"><label>Role</label><select id="ufRole">${Object.entries(roles).map(([k, r]) => `<option value="${k}" ${u?.role === k ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}</select></div>
        <div class="field"><label>Active</label><select id="ufActive"><option value="1" ${u?.is_active !== false ? 'selected' : ''}>Active</option><option value="0" ${u?.is_active === false ? 'selected' : ''}>Disabled</option></select></div>
        <div class="field"><label>${u ? 'Reset Password (optional, min 8 chars)' : 'Initial Password (min 8 chars) *'}</label><input type="password" id="ufPw" ${u ? '' : 'required minlength="8"'}></div>
        <button type="submit" class="btn btn-primary" style="margin-top:10px">${u ? 'Update User' : 'Create User'}</button>
      </form>`);
      document.getElementById('usrForm').onsubmit = async e => {
        e.preventDefault();
        try {
          await api(u ? `/api/admin/users/${u.id}` : '/api/admin/users', {
            method: u ? 'PUT' : 'POST',
            body: JSON.stringify({ username: document.getElementById('ufName').value, display_name: document.getElementById('ufDisp').value, role: document.getElementById('ufRole').value, is_active: document.getElementById('ufActive').value === '1', password: document.getElementById('ufPw').value })
          });
          ctx().closeModal();
          loadUsersAndPermissions();
        } catch (err) { alert(err.message); }
      };
    };
    document.getElementById('addAdmUserBtn').onclick = () => openUsr(null);
    mount.querySelectorAll('[data-usr-edit]').forEach(b => b.onclick = () => openUsr(res.users.find(x => x.id === Number(b.dataset.usrEdit))));
  }

  let auditPage = 1;
  async function loadAuditLogs(entityType = 'All', search = '') {
    const mount = document.getElementById('pane_audit_logs');
    const res = await api(`/api/admin/audit-logs?page=${auditPage}&pageSize=30&entityType=${encodeURIComponent(entityType)}&search=${encodeURIComponent(search)}`);
    mount.innerHTML = `
      <div class="filter-toolbar">
        <input type="search" id="audSearch" value="${esc(search)}" placeholder="Search action, label, ID...">
        <select id="audEnt"><option value="All">All Entity Types</option>${['colleges', 'universities', 'courses', 'exams', 'admissions', 'fees', 'scholarships', 'website_pages', 'media_assets', 'admin_users', 'auth', 'platform'].map(e => `<option value="${e}" ${entityType === e ? 'selected' : ''}>${e}</option>`).join('')}</select>
      </div>
      <article class="panel"><div class="table-wrap"><table class="adm-table"><thead><tr><th>Time</th><th>Actor</th><th>Role</th><th>Action</th><th>Entity</th><th>Label</th><th>Diff</th></tr></thead>
      <tbody>${res.logs.map(l => `<tr><td>${fmtTime(l.created_at)}</td><td><strong>${esc(l.actor_username)}</strong></td><td>${esc(l.actor_role)}</td><td>${esc(l.action)}</td><td>${esc(l.entity_type)} #${esc(l.entity_id)}</td><td>${esc(l.entity_label)}</td><td>${l.before_json || l.after_json ? `<button type="button" class="btn btn-ghost btn-sm" data-aud-diff="${l.id}">Inspect</button>` : '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="pagination-bar"><button type="button" class="btn btn-secondary btn-sm" id="audPrev" ${res.page <= 1 ? 'disabled' : ''}>← Prev</button><span class="muted">Page ${res.page}/${res.totalPages} (${res.total})</span><button type="button" class="btn btn-secondary btn-sm" id="audNext" ${res.page >= res.totalPages ? 'disabled' : ''}>Next →</button></div></article>`;
    document.getElementById('audPrev').onclick = () => { auditPage = Math.max(1, auditPage - 1); loadAuditLogs(entityType, search); };
    document.getElementById('audNext').onclick = () => { auditPage = Math.min(res.totalPages, auditPage + 1); loadAuditLogs(entityType, search); };
    document.getElementById('audEnt').onchange = e => { auditPage = 1; loadAuditLogs(e.target.value, search); };
    let t = null;
    document.getElementById('audSearch').oninput = e => { clearTimeout(t); t = setTimeout(() => { auditPage = 1; loadAuditLogs(entityType, e.target.value); }, 220); };
    mount.querySelectorAll('[data-aud-diff]').forEach(b => b.onclick = () => {
      const log = res.logs.find(x => x.id === Number(b.dataset.audDiff));
      ctx().openModal(`Audit #${log.id}: ${log.action}`, `<h4>Before</h4><pre class="diff-pre">${esc(log.before_json || 'null')}</pre><h4 style="margin-top:12px">After</h4><pre class="diff-pre">${esc(log.after_json || 'null')}</pre>`);
    });
  }

  async function loadSystemHealth() {
    const mount = document.getElementById('pane_system_health');
    const [h, b, p] = await Promise.all([
      api('/api/admin/system/health'),
      api('/api/admin/system/backups').catch(() => ({ backups: [] })),
      api('/api/admin/publish/history')
    ]);
    mount.innerHTML = `
      <div class="kpi-grid" style="margin-bottom:16px">
        <div class="kpi-card"><div class="kpi-label">SQLite Integrity</div><div class="kpi-val">${esc(h.dbIntegrity)}</div><div class="kpi-sub">Size: ${(h.dbSizeBytes / 1024).toFixed(1)} KB</div></div>
        <div class="kpi-card"><div class="kpi-label">Server Runtime</div><div class="kpi-val">${esc(h.nodeVersion)}</div><div class="kpi-sub">Uptime: ${Math.round(h.uptimeSeconds / 60)}m</div></div>
        <div class="kpi-card"><div class="kpi-label">Verified Backups</div><div class="kpi-val">${h.backupsCount}</div><div class="kpi-sub">${h.latestBackup ? fmtTime(h.latestBackup.createdAt) : 'None yet'}</div></div>
        <div class="kpi-card"><div class="kpi-label">Last Publish Sync</div><div class="kpi-val">${esc(h.lastPublishSync?.status || 'Pending')}</div><div class="kpi-sub">${h.lastPublishSync ? fmtTime(h.lastPublishSync.created_at) : 'Run sync'}</div></div>
      </div>
      <div class="grid-2">
        <article class="panel">
          <div class="panel-head"><h2>SQLite Backups &amp; Verified Recovery</h2><button type="button" class="btn btn-primary btn-sm" id="createBkBtn">+ Create Backup Now</button></div>
          <div class="table-wrap"><table class="adm-table"><thead><tr><th>Snapshot File</th><th>Size</th><th>Created</th><th>Restore</th></tr></thead>
          <tbody>${(b.backups || []).length ? b.backups.map(bk => `<tr><td><code>${esc(bk.filename)}</code></td><td>${(bk.sizeBytes / 1024).toFixed(1)} KB</td><td>${fmtTime(bk.createdAt)}</td><td><button type="button" class="btn btn-danger btn-sm" data-restore-bk="${esc(bk.filename)}">Restore</button></td></tr>`).join('') : '<tr><td colspan="4" class="muted">No backups yet.</td></tr>'}</tbody></table></div>
        </article>
        <article class="panel">
          <h2>Recent Publish &amp; Sync Runs</h2>
          <div class="table-wrap"><table class="adm-table"><thead><tr><th>Trigger</th><th>By</th><th>Status</th><th>Duration</th><th>Time</th></tr></thead>
          <tbody>${(p.history || []).map(ev => `<tr><td>${esc(ev.trigger_type)}</td><td>${esc(ev.actor_username)}</td><td>${badgeStatus(ev.status === 'success' ? 'published' : 'archived')}</td><td>${ev.duration_ms}ms</td><td>${fmtTime(ev.created_at)}</td></tr>`).join('')}</tbody></table></div>
        </article>
      </div>`;

    document.getElementById('createBkBtn').onclick = async () => {
      const r = await api('/api/admin/system/backup', { method: 'POST', body: '{}' });
      alert(`Backup verified (${r.backup.integrity}): ${r.backup.filename}`);
      loadSystemHealth();
    };
    mount.querySelectorAll('[data-restore-bk]').forEach(btn => btn.onclick = async () => {
      const fn = btn.dataset.restoreBk;
      if (prompt(`Type RESTORE to restore database from ${fn} (a pre-restore safety snapshot will be created automatically):`) !== 'RESTORE') return;
      const r = await api('/api/admin/system/restore', { method: 'POST', body: JSON.stringify({ filename: fn }) });
      alert(`Restored from ${r.restoredFrom}! Safety backup: ${r.safetySnapshot}`);
      loadSystemHealth();
    });
  }

  /* ==================== MODULE ROUTER EXPORT ==================== */
  window.A360_EDU_ADMIN = {
    loadPlatformOverview,
    loadOllieKbBanner,
    loadRedirectsPanel,
    async loadModule(view) {
      if (ENTITY_DEFS[view]) return loadEduEntity(view);
      if (view === 'fees-scholarships') return loadFeesAndScholarships();
      if (view === 'website-pages') return loadWebsitePages();
      if (view === 'media') return loadMediaLibrary();
      if (view === 'site-settings') return loadSiteSettings();
      if (view === 'import-export') return loadImportExport();
      if (view === 'quality') return loadDataQuality();
      if (view === 'users') return loadUsersAndPermissions();
      if (view === 'audit-logs') return loadAuditLogs();
      if (view === 'system-health') return loadSystemHealth();
    }
  };
})();
