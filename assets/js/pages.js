/* ============================================================
   ADMISSION-360 — INTERACTIVE PAGE CONTROLLERS
   Progressive enhancement: upgrades static HTML views and
   wires real filters, comparison trays, and honest form handoff.
   ============================================================ */
(function () {
  const D = window.A360_DATA;
  const I = window.A360_ICONS;
  const page = document.body.dataset.page || 'home';
  const BASE = document.body.dataset.base || '';

  function normalizePhoneDigits(v) {
    return String(v || '').replace(/[^\d]/g, '');
  }

  function collegeDetailHref(c) {
    return c.slug ? `${BASE}colleges/${c.slug}/` : `${BASE}colleges.html?search=${encodeURIComponent(c.name)}`;
  }

  function courseDetailHref(p) {
    if (p.slug) return `${BASE}courses/${p.slug}/`;
    const streamMap = {
      Engineering: 'Engineering',
      Medical: 'Medical',
      Management: 'Management & MBA',
      IT: 'Computer Applications',
      Law: 'Law',
      Pharmacy: 'Pharmacy',
      Design: 'Design & Arts',
      Architecture: 'Engineering',
      Agriculture: 'Agriculture'
    };
    const mapped = streamMap[p.stream] || '';
    return mapped ? `${BASE}colleges.html?stream=${encodeURIComponent(mapped)}` : `${BASE}colleges.html?search=${encodeURIComponent(p.title.split(' ')[0])}`;
  }

  function matchesCityCluster(col, filterCity) {
    if (!filterCity) return true;
    const f = filterCity.toLowerCase();
    const hay = `${col.city} ${col.state} ${col.regionCluster || ''}`.toLowerCase();
    if (f === 'delhi ncr') return /delhi|noida|greater noida|ghaziabad|gurugram|faridabad/.test(hay);
    if (f === 'mumbai') return /mumbai|navi mumbai|thane/.test(hay);
    if (f === 'bangalore') return /bangalore|bengaluru/.test(hay);
    return hay.includes(f);
  }

  function normalizePhoneDigits(val) {
    return String(val || '').replace(/[^\d]/g, '');
  }

  function renderCollegeCard(c, isChecked, showCompare) {
    const detailUrl = collegeDetailHref(c);
    return `
      <article class="college-card">
        <div class="college-img">
          <img src="${c.img}" alt="${c.name} campus" loading="lazy" onerror="this.style.display='none'">
          <span class="badge badge-sage">${c.type}</span>
        </div>
        <div class="college-body">
          <div class="college-title-row">
            <div class="college-logo">${c.short}</div>
            <div style="flex:1;min-width:0">
              <div class="college-name">${c.slug ? `<a href="${detailUrl}">${c.name}</a>` : c.name}</div>
              <div class="college-loc">${I.pin} ${c.city}, ${c.state}</div>
            </div>
          </div>
          <div class="college-tags"><span class="tag">${c.stream}</span><span class="tag">${c.courses}</span></div>
          <div class="college-facts">
            <div class="fact"><label>Annual Tuition</label><span>${c.fees}</span></div>
            <div class="fact"><label>Exams</label><span class="muted">${c.exams}</span></div>
          </div>
          <div class="college-actions">
            <button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="${c.stream}" data-consult-note="${c.name}">Enquire</button>
            ${showCompare
              ? `<label class="compare-check ${isChecked ? 'checked' : ''}"><input type="checkbox" data-compare-id="${c.id}" ${isChecked ? 'checked' : ''}>Compare</label>`
              : `<a href="${detailUrl}" class="btn btn-secondary btn-sm">${c.slug ? 'Full Profile' : 'Details'}<span class="sr-only"> for ${c.name}</span></a>`}
          </div>
        </div>
      </article>`;
  }

  /* ==================== 1. HOME (EXACT 16-SECTION UI + REAL WORKFLOWS) ==================== */
  if (page === 'home') {
    let progFilter = 'all';
    function renderProgrammes() {
      const grid = document.getElementById('programmeGrid');
      if (!grid) return;
      const items = D.programmes.filter(p => progFilter === 'all' || p.level === progFilter);
      grid.innerHTML = items.map(p => `
        <div class="programme-card">
          <div class="pc-head">
            <span class="icon-box ${p.colorClass}">${I[p.icon] || I.book}</span>
            <div style="flex:1;min-width:0">
              <h3>${p.title}</h3>
              <span class="duration">${I.calendar} ${p.duration}</span>
            </div>
          </div>
          <div class="meta">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
          <a href="${courseDetailHref(p)}" class="link">Explore programme<span class="sr-only">: ${p.title}</span> ${I.arrow}</a>
        </div>`).join('');
    }
    document.querySelectorAll('[data-prog-level]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-prog-level]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        progFilter = btn.dataset.progLevel;
        renderProgrammes();
      });
    });

    /* Colleges & Compare Tray */
    let collegeFilter = 'all';
    const compareSelected = [];
    function renderHomeColleges() {
      const grid = document.getElementById('collegeGrid');
      if (!grid) return;
      const items = collegeFilter === 'all'
        ? D.colleges.filter(c => c.featured).slice(0, 12)
        : D.colleges.filter(c => matchesCityCluster(c, collegeFilter));
      grid.innerHTML = items.map(c => renderCollegeCard(c, compareSelected.includes(c.id), true)).join('');
      grid.querySelectorAll('[data-compare-id]').forEach(cb => {
        cb.addEventListener('change', e => {
          const id = e.target.dataset.compareId;
          const lbl = e.target.closest('.compare-check');
          if (e.target.checked) {
            if (compareSelected.length >= 3) { e.target.checked = false; window.showToast('Select up to 3 colleges to compare.'); return; }
            compareSelected.push(id); lbl.classList.add('checked');
          } else {
            const pos = compareSelected.indexOf(id);
            if (pos > -1) compareSelected.splice(pos, 1);
            lbl.classList.remove('checked');
          }
          updateCompareTray();
        });
      });
    }

    function updateCompareTray() {
      const tray = document.getElementById('compareTray');
      if (!tray) return;
      tray.querySelectorAll('.compare-slot').forEach((slot, i) => {
        const c = D.colleges.find(x => x.id === compareSelected[i]);
        if (c) {
          slot.classList.add('filled');
          slot.innerHTML = `${c.short} · ${c.name}<button class="remove" data-remove-slot="${i}" aria-label="Remove">×</button>`;
        } else {
          slot.classList.remove('filled');
          slot.innerHTML = `<svg class="icon" viewBox="0 0 24 24"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg> Select a college above`;
        }
      });
      tray.querySelectorAll('[data-remove-slot]').forEach(btn => {
        btn.addEventListener('click', () => { compareSelected.splice(parseInt(btn.dataset.removeSlot, 10), 1); updateCompareTray(); renderHomeColleges(); });
      });
      const hint = document.getElementById('compareHint');
      if (hint) {
        hint.style.color = '';
        hint.textContent = compareSelected.length === 0
          ? 'Tick "Compare" on any college card above, or open our full Compare Colleges tool.'
          : `${compareSelected.length} of 3 selected. ${compareSelected.length >= 2 ? 'Click "Compare now" to inspect fees and exams side by side.' : 'Select at least 2 to compare.'}`;
      }
    }

    window.renderComparison = function () {
      if (compareSelected.length < 2) {
        const hint = document.getElementById('compareHint');
        if (hint) { hint.textContent = 'Please select at least 2 colleges above to compare side by side.'; hint.style.color = 'var(--sapphire-deep)'; }
        return;
      }
      const cols = compareSelected.map(id => D.colleges.find(c => c.id === id)).filter(Boolean);
      const wrap = document.getElementById('compareTableWrap'), table = document.getElementById('compareTable');
      if (!wrap || !table) return;
      table.querySelector('thead').innerHTML = `<tr><th>Attribute</th>${cols.map(c => `<th>${c.short}</th>`).join('')}</tr>`;
      table.querySelector('tbody').innerHTML = [
        ['Institution', ...cols.map(c => c.slug ? `<a href="colleges/${c.slug}/" style="color:var(--sapphire-deep);text-decoration:underline">${c.name}</a>` : c.name)],
        ['City / State', ...cols.map(c => `${c.city}, ${c.state}`)],
        ['Stream & Ownership', ...cols.map(c => `${c.stream} (${c.type})`)],
        ['Annual Tuition (Indicative)', ...cols.map(c => c.fees)],
        ['Total Cost Note', ...cols.map(c => c.totalFee || '—')],
        ['Accepted Exams', ...cols.map(c => c.exams)],
        ['Recognition', ...cols.map(c => c.accreditation || '—')]
      ].map(row => `<tr><td>${row[0]}</td>${row.slice(1).map(v => `<td>${v || '—'}</td>`).join('')}</tr>`).join('');
      wrap.classList.add('show');
      wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      window.A360_TRACK?.('compare_run', { ids: compareSelected.join(',') });
    };

    document.querySelectorAll('[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected', 'true');
        collegeFilter = btn.dataset.filter;
        renderHomeColleges();
      });
    });

    /* Rankings */
    const rankStreamSel = document.getElementById('rankStream');
    function renderRankings() {
      const body = document.getElementById('rankingBody');
      if (!body) return;
      const stream = rankStreamSel?.value || 'Engineering';
      const rows = D.rankingsByStream[stream] || D.rankingsByStream.Engineering;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="rank-num">#${r.rank}</span></td>
          <td><strong>${r.name}</strong></td>
          <td>${typeof r.score === 'number' ? r.score.toFixed(2) : (r.scoreText || 'See NIRF 2025 PDF')}</td>
          <td>${r.loc}</td>
          <td><span class="badge badge-sage">${I.check}NIRF 2025</span></td>
        </tr>`).join('');
    }
    rankStreamSel?.addEventListener('change', renderRankings);

    /* Exams */
    function renderExams() {
      const grid = document.getElementById('examGrid');
      if (!grid) return;
      grid.innerHTML = D.exams.slice(0, 6).map(e => `
        <div class="exam-card">
          <div class="exam-head"><h3>${I[e.icon] || I.book}${e.name}</h3><span class="badge badge-neutral">${e.stream}</span></div>
          <p class="exam-detail"><strong>${e.full}</strong></p>
          <div class="exam-footer"><span>${e.date}</span><a href="exams.html#${e.id}">View details<span class="sr-only"> for ${e.name}</span> ${I.arrow}</a></div>
        </div>`).join('');
    }

    /* Search */
    const searchInput = document.getElementById('searchInput'), suggestions = document.getElementById('suggestions');
    let activeSearchCat = 'all';
    const SEARCH_INDEX = [
      ...D.programmes.map(p => ({ label: p.title, type: 'Course', href: courseDetailHref(p) })),
      ...D.colleges.map(c => ({ label: c.name, type: 'College', href: collegeDetailHref(c) })),
      ...D.exams.map(e => ({ label: e.name, type: 'Exam', href: `exams.html#${e.id}` })),
      { label: 'Delhi NCR', type: 'Location', href: 'colleges.html?city=Delhi%20NCR' },
      { label: 'Bangalore', type: 'Location', href: 'colleges.html?city=Bangalore' },
      { label: 'Mumbai', type: 'Location', href: 'colleges.html?city=Mumbai' },
      { label: 'Pune', type: 'Location', href: 'colleges.html?city=Pune' },
      { label: 'Hyderabad', type: 'Location', href: 'colleges.html?city=Hyderabad' },
      { label: 'Chennai', type: 'Location', href: 'colleges.html?city=Chennai' }
    ];

    document.querySelectorAll('.search-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.search-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        activeSearchCat = tab.dataset.cat;
        if (searchInput?.value.trim()) showSuggestions(searchInput.value);
      });
    });

    function showSuggestions(query) {
      if (!suggestions) return;
      const q = query.toLowerCase().trim();
      if (!q) { suggestions.classList.remove('open'); suggestions.innerHTML = ''; return; }
      const catMap = { college: 'College', course: 'Course', exam: 'Exam', location: 'Location' };
      const filtered = SEARCH_INDEX.filter(item => {
        if (activeSearchCat !== 'all' && catMap[activeSearchCat] && item.type !== catMap[activeSearchCat]) return false;
        return item.label.toLowerCase().includes(q);
      }).slice(0, 6);
      if (!filtered.length) { suggestions.classList.remove('open'); return; }
      suggestions.innerHTML = filtered.map(item => `<a href="${item.href}" class="suggestion-item"><span class="type">${item.type}</span><span>${item.label}</span></a>`).join('');
      suggestions.classList.add('open');
    }

    if (searchInput) {
      searchInput.addEventListener('input', e => showSuggestions(e.target.value));
      searchInput.addEventListener('focus', e => { if (e.target.value.trim()) showSuggestions(e.target.value); });
      searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); suggestions?.classList.remove('open'); window.handleSearch(); } });
      document.addEventListener('click', e => { if (!e.target.closest('.search-shell')) suggestions?.classList.remove('open'); });
    }

    window.handleSearch = function () {
      const q = (searchInput?.value || '').trim();
      const goal = document.getElementById('goalSelect')?.value || '';
      const city = document.getElementById('citySelect')?.value || '';
      if (!q && !goal && !city) { document.getElementById('colleges')?.scrollIntoView({ behavior: 'smooth' }); return; }
      const params = new URLSearchParams();
      if (q) params.set('search', q);
      if (goal) params.set('stream', goal);
      if (city) params.set('city', city);
      window.location.href = 'colleges.html?' + params.toString();
    };

    /* Honest Quick Admission Pathway Helper (replaces fake predictor) */
    const predForm = document.getElementById('pathwayHelperForm');
    predForm?.addEventListener('submit', e => {
      e.preventDefault();
      const ex = document.getElementById('predExam')?.value || '';
      const sc = (document.getElementById('predScore')?.value || '').trim();
      const course = document.getElementById('predCourse')?.value || '';
      const city = document.getElementById('predLocation')?.value || '';
      const note = document.getElementById('predNote');
      if (!note) return;

      let targetHref = 'colleges.html';
      let targetLabel = 'Browse Matching Colleges';
      if (ex === 'NEET UG' || course === 'MBBS') {
        targetHref = 'neet-guidance.html';
        targetLabel = 'Open MCC & State NEET Cutoffs';
      } else if (ex === 'JEE Main' || course === 'B.Tech') {
        targetHref = 'engineering-counselling/';
        targetLabel = 'Open JoSAA & UPTAC Guide';
      } else if (ex === 'CAT' || course === 'MBA') {
        targetHref = 'mba-admission-guidance/';
        targetLabel = 'Open MBA & PGDM Shortlist Guide';
      } else if (city && city !== 'Select location') {
        targetHref = `colleges.html?city=${encodeURIComponent(city)}`;
        targetLabel = `Filter Colleges in ${city}`;
      }
      const summary = [ex !== 'Select exam' ? ex : '', sc, course !== 'Select course' ? course : '', city !== 'Select location' ? city : ''].filter(Boolean).join(' · ');
      note.innerHTML = `Guidance route ready${summary ? ` for <strong>${summary}</strong>` : ''}: <a href="${targetHref}" style="color:#fff;text-decoration:underline;font-weight:700">${targetLabel} →</a> or <button type="button" data-open-consult data-consult-topic="${ex !== 'Select exam' ? ex : course}" data-consult-note="${summary}" style="color:#A8C4EC;text-decoration:underline;font-weight:700">request a manual counsellor shortlist</button>.`;
      window.A360_TRACK?.('pathway_helper_submit', { exam: ex, course, city });
    });

    /* News Tabs */
    document.querySelectorAll('[data-news-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-news-tab]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        const cat = tab.dataset.newsTab, grid = document.getElementById('newsGrid');
        if (!grid) return;
        const feature = grid.querySelector('.news-feature'), sideCards = grid.querySelectorAll('.news-small'), sideWrap = grid.querySelector('.news-side');
        if (feature) {
          const cats = (feature.dataset.newsCat || '').split(' ');
          feature.style.display = (cat === 'all' || cats.includes(cat)) ? '' : 'none';
        }
        let visibleSide = 0;
        sideCards.forEach(card => {
          const cats = (card.dataset.newsCat || '').split(' ');
          const show = cat === 'all' || cats.includes(cat);
          card.style.display = show ? '' : 'none';
          if (show) visibleSide++;
        });
        if (sideWrap) sideWrap.style.display = visibleSide ? '' : 'none';
        grid.style.gridTemplateColumns = (feature && feature.style.display === 'none') || !visibleSide ? '1fr' : '';
      });
    });

    /* Honest Home Enquiry & Newsletter Forms */
    window.handleEnquiry = async function (e) {
      e.preventDefault();
      const form = e.target;
      const name = form.querySelector('#enqName');
      const email = form.querySelector('#enqEmail');
      const phone = form.querySelector('#enqPhone');
      const interest = form.querySelector('#enqInterest');
      let ok = true;
      [name, email, interest].forEach(f => {
        const wrap = f.closest('.form-field');
        const invalid = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        wrap.classList.toggle('invalid', invalid);
        if (invalid) ok = false;
      });
      const phoneDigits = normalizePhoneDigits(phone?.value || '');
      if (phone && phone.value.trim()) {
        const invalidPhone = phoneDigits.length < 10 || phoneDigits.length > 15;
        phone.closest('.form-field')?.classList.toggle('invalid', invalidPhone);
        if (invalidPhone) ok = false;
      } else {
        phone?.closest('.form-field')?.classList.remove('invalid');
      }
      if (!ok) return;
      const statusEl = document.getElementById('enquiryStatus');
      const submitBtn = form.querySelector('button[type="submit"]');
      await window.A360_SUBMIT_LEAD?.({
        form,
        kind: 'Home Enquiry',
        payload: {
          name: name.value.trim(),
          email: email.value.trim(),
          phone: phoneDigits,
          goal: interest.value,
          sourceTopic: `Homepage Direct Enquiry: ${interest.value || 'General'}`,
          sourceCategory: 'Homepage Enquiry'
        },
        statusEl,
        submitBtn
      });
    };

    document.getElementById('newsletterForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const emailEl = form.querySelector('input[type="email"]');
      const statusEl = document.getElementById('newsletterStatus');
      if (!emailEl || !/^\S+@\S+\.\S+$/.test(emailEl.value.trim())) {
        window.showToast('Please enter a valid email address.');
        return;
      }
      await window.A360_SUBMIT_LEAD?.({
        form,
        kind: 'Newsletter Alerts',
        payload: { email: emailEl.value.trim(), goal: 'Weekly Exam & Admission Alerts' },
        statusEl,
        submitBtn: form.querySelector('button[type="submit"]')
      });
    });

    renderProgrammes(); renderHomeColleges(); renderRankings(); renderExams(); updateCompareTray();
    window.observeReveals();
  }

  /* ==================== 2. COLLEGES DIRECTORY & COMPARE ==================== */
  if (page === 'colleges') {
    const params = new URLSearchParams(window.location.search);
    const fSearch = document.getElementById('colSearch');
    const fCity = document.getElementById('colCity');
    const fStream = document.getElementById('colStream');
    const fType = document.getElementById('colType');
    const fDegree = document.getElementById('colDegree');
    const fFee = document.getElementById('colMaxFee');
    const fFeeLabel = document.getElementById('colMaxFeeVal');
    const fSort = document.getElementById('colSort');
    const grid = document.getElementById('collegeGrid');
    const countEl = document.getElementById('colCount');
    const compareSelected = [];

    if (params.get('search') || params.get('q')) fSearch.value = params.get('search') || params.get('q');
    if (params.get('city')) fCity.value = params.get('city');
    if (params.get('stream')) fStream.value = params.get('stream');
    if (params.get('type')) fType.value = params.get('type');

    function updateFeeLabel() {
      const v = parseInt(fFee.value, 10);
      fFeeLabel.textContent = v >= 600000 ? 'Any (up to ₹6.0L+/yr)' : `Up to ₹${(v / 100000).toFixed(1)}L / yr`;
    }

    function applyFilters() {
      const q = fSearch.value.trim().toLowerCase();
      const city = fCity.value;
      const stream = fStream.value;
      const type = fType.value;
      const degree = fDegree.value;
      const maxFee = parseInt(fFee.value, 10);
      const sortMode = fSort?.value || 'featured';

      const items = D.colleges.filter(c => {
        if (q && !(`${c.name} ${c.city} ${c.state} ${c.regionCluster || ''} ${c.stream} ${c.courses} ${c.exams}`.toLowerCase().includes(q))) return false;
        if (!matchesCityCluster(c, city)) return false;
        if (stream && !c.stream.toLowerCase().includes(stream.toLowerCase())) return false;
        if (type && c.type !== type) return false;
        if (degree && c.degree !== degree) return false;
        if (maxFee < 600000 && c.feeNum > maxFee) return false;
        return true;
      });

      if (sortMode === 'fee-asc') items.sort((a, b) => a.feeNum - b.feeNum);
      else if (sortMode === 'fee-desc') items.sort((a, b) => b.feeNum - a.feeNum);
      else if (sortMode === 'name') items.sort((a, b) => a.name.localeCompare(b.name));

      countEl.textContent = `Showing ${items.length} of ${D.colleges.length} curated institutions (verify latest prospectus fees on official college portals)`;
      grid.innerHTML = items.length
        ? items.map(c => renderCollegeCard(c, compareSelected.includes(c.id), true)).join('')
        : `<div class="review-empty" style="grid-column:1/-1"><h3>No colleges match those filters</h3><p>Try resetting filters or broadening your annual tuition range.</p><button class="btn btn-primary" id="resetCollegesEmpty">Reset filters</button></div>`;

      document.getElementById('resetCollegesEmpty')?.addEventListener('click', resetAll);
      grid.querySelectorAll('[data-compare-id]').forEach(cb => {
        cb.addEventListener('change', e => {
          const id = e.target.dataset.compareId;
          const lbl = e.target.closest('.compare-check');
          if (e.target.checked) {
            if (compareSelected.length >= 3) { e.target.checked = false; window.showToast('You can compare up to 3 colleges at once.'); return; }
            compareSelected.push(id); lbl.classList.add('checked');
          } else {
            const idx = compareSelected.indexOf(id);
            if (idx > -1) compareSelected.splice(idx, 1);
            lbl.classList.remove('checked');
          }
          updateCompareTray();
        });
      });
      window.observeReveals(grid);
    }

    function updateCompareTray() {
      const tray = document.getElementById('compareTray');
      if (!tray) return;
      tray.querySelectorAll('.compare-slot').forEach((slot, i) => {
        const c = D.colleges.find(x => x.id === compareSelected[i]);
        if (c) {
          slot.classList.add('filled');
          slot.innerHTML = `${c.short} · ${c.name}<button class="remove" data-remove-slot="${i}" aria-label="Remove">×</button>`;
        } else {
          slot.classList.remove('filled');
          slot.innerHTML = `<svg class="icon" viewBox="0 0 24 24"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg> Select a college above`;
        }
      });
      tray.querySelectorAll('[data-remove-slot]').forEach(btn => {
        btn.addEventListener('click', () => { compareSelected.splice(parseInt(btn.dataset.removeSlot, 10), 1); updateCompareTray(); applyFilters(); });
      });
      const hint = document.getElementById('compareHint');
      if (hint) {
        hint.style.color = '';
        hint.textContent = compareSelected.length === 0 ? 'Tick "Compare" on any college card above to populate this tray.' : `${compareSelected.length} of 3 selected. ${compareSelected.length >= 2 ? 'Click "Compare now" to view side by side.' : 'Select at least 2 to compare.'}`;
      }
    }

    window.renderComparison = function () {
      if (compareSelected.length < 2) {
        const hint = document.getElementById('compareHint');
        if (hint) { hint.textContent = 'Please select at least 2 colleges above to compare side by side.'; hint.style.color = 'var(--sapphire-deep)'; }
        return;
      }
      const cols = compareSelected.map(id => D.colleges.find(c => c.id === id)).filter(Boolean);
      const wrap = document.getElementById('compareTableWrap'), table = document.getElementById('compareTable');
      table.querySelector('thead').innerHTML = `<tr><th>Attribute</th>${cols.map(c => `<th>${c.short}</th>`).join('')}</tr>`;
      table.querySelector('tbody').innerHTML = [
        ['Institution', ...cols.map(c => c.slug ? `<a href="colleges/${c.slug}/" style="color:var(--sapphire-deep);text-decoration:underline">${c.name}</a>` : c.name)],
        ['City / State', ...cols.map(c => `${c.city}, ${c.state}`)],
        ['Stream & Ownership', ...cols.map(c => `${c.stream} (${c.type})`)],
        ['Courses', ...cols.map(c => c.courses)],
        ['Indicative Annual Fee', ...cols.map(c => c.fees)],
        ['Total Cost Note', ...cols.map(c => c.totalFee || '—')],
        ['Accepted Exams', ...cols.map(c => c.exams)],
        ['Recognition', ...cols.map(c => c.accreditation || '—')]
      ].map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
      wrap.classList.add('show');
      wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    function resetAll() {
      fSearch.value = ''; fCity.value = ''; fStream.value = ''; fType.value = ''; fDegree.value = ''; fFee.value = 600000;
      if (fSort) fSort.value = 'featured';
      updateFeeLabel(); applyFilters();
    }

    [fSearch, fCity, fStream, fType, fDegree, fSort].filter(Boolean).forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', applyFilters));
    fFee.addEventListener('input', () => { updateFeeLabel(); applyFilters(); });
    document.getElementById('resetColleges')?.addEventListener('click', resetAll);
    updateFeeLabel(); applyFilters(); updateCompareTray();
  }

  /* ==================== 2B. DEDICATED COMPARE COLLEGES PAGE ==================== */
  if (page === 'compare') {
    const params = new URLSearchParams(window.location.search);
    const s1 = document.getElementById('cmp1');
    const s2 = document.getElementById('cmp2');
    const s3 = document.getElementById('cmp3');
    const table = document.getElementById('cmpFullTable');
    const shareNote = document.getElementById('cmpShareUrl');

    if (s1 && s2 && s3) {
      const opts = '<option value="">Choose institution...</option>' + D.colleges.map(c => `<option value="${c.id}">${c.name} (${c.city})</option>`).join('');
      [s1, s2, s3].forEach(sel => { sel.innerHTML = opts; });
      const initIds = (params.get('ids') || 'abes,bennett,graphicera').split(',').filter(Boolean);
      if (initIds[0]) s1.value = initIds[0];
      if (initIds[1]) s2.value = initIds[1];
      if (initIds[2]) s3.value = initIds[2];

      function drawCompare() {
        const picked = [s1.value, s2.value, s3.value].filter(Boolean).map(id => D.colleges.find(c => c.id === id)).filter(Boolean);
        if (picked.length < 2) {
          table.querySelector('thead').innerHTML = '';
          table.querySelector('tbody').innerHTML = '<tr><td colspan="4" style="padding:24px;text-align:center">Select at least 2 institutions above to compare side by side.</td></tr>';
          return;
        }
        const idsStr = picked.map(c => c.id).join(',');
        const newUrl = `${window.location.pathname}?ids=${idsStr}`;
        history.replaceState(null, '', newUrl);
        if (shareNote) shareNote.textContent = `Shareable link updated: ?ids=${idsStr}`;

        table.querySelector('thead').innerHTML = `<tr><th>Comparison Parameter</th>${picked.map(c => `<th>${c.name}</th>`).join('')}</tr>`;
        table.querySelector('tbody').innerHTML = [
          ['City / State', ...picked.map(c => `${c.city}, ${c.state}`)],
          ['Institution Type', ...picked.map(c => c.type)],
          ['Primary Stream', ...picked.map(c => c.stream)],
          ['Programmes Offered', ...picked.map(c => c.courses)],
          ['Indicative Annual Tuition', ...picked.map(c => `<strong>${c.fees}</strong>`)],
          ['Total Cost Estimate', ...picked.map(c => c.totalFee || 'Not published — confirm on official portal')],
          ['Accepted Entrance Exams', ...picked.map(c => c.exams)],
          ['NIRF 2025 Status', ...picked.map(c => c.nirf2025 || 'Not published / See nirfindia.org')],
          ['Recognition / Affiliation', ...picked.map(c => c.accreditation || 'Verify on UGC/AICTE')],
          ['Data Verification Status', ...picked.map(c => `${c.verificationStatus || 'Verify official portal'} (${c.lastVerified || '2026'})`)],
          ['Official Website', ...picked.map(c => `<a href="${c.officialUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--sapphire-deep);text-decoration:underline">Visit Official Site ↗</a>`)],
          ['Counselling Action', ...picked.map(c => `<button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="${c.stream}" data-consult-note="Compare: ${c.name}">Ask Counsellor</button>`)]
        ].map(row => `<tr><td>${row[0]}</td>${row.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
      }
      [s1, s2, s3].forEach(sel => sel.addEventListener('change', drawCompare));
      document.getElementById('cmpRunBtn')?.addEventListener('click', drawCompare);
      document.querySelectorAll('[data-preset-ids]').forEach(btn => {
        btn.addEventListener('click', () => {
          const ids = (btn.dataset.presetIds || '').split(',');
          s1.value = ids[0] || '';
          s2.value = ids[1] || '';
          s3.value = ids[2] || '';
          drawCompare();
          table.closest('.compare-table-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      });
      drawCompare();
    }
  }

  /* ==================== 3. COURSES PAGE ==================== */
  if (page === 'courses') {
    const params = new URLSearchParams(window.location.search);
    const search = document.getElementById('crsSearch');
    const streamSel = document.getElementById('crsStream');
    const goalSel = document.getElementById('crsGoal');
    const grid = document.getElementById('crsGrid');
    let level = params.get('level') || 'all';

    if (params.get('q') && search) search.value = params.get('q');
    if (params.get('stream') && streamSel) streamSel.value = params.get('stream');
    if (params.get('goal') && goalSel) {
      const gParam = params.get('goal');
      const hasGoalOpt = Array.from(goalSel.options).some(o => o.value === gParam);
      if (hasGoalOpt) goalSel.value = gParam;
      else if (streamSel) {
        const hasStreamOpt = Array.from(streamSel.options).some(o => o.value.toLowerCase() === gParam.toLowerCase());
        if (hasStreamOpt) streamSel.value = Array.from(streamSel.options).find(o => o.value.toLowerCase() === gParam.toLowerCase()).value;
      }
    }

    document.querySelectorAll('[data-crs-level]').forEach(t => {
      const active = t.dataset.crsLevel === level;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      t.addEventListener('click', () => {
        document.querySelectorAll('[data-crs-level]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
        t.classList.add('active'); t.setAttribute('aria-selected', 'true');
        level = t.dataset.crsLevel;
        renderCourses();
      });
    });

    function renderCourses() {
      if (!grid) return;
      const q = (search?.value || '').trim().toLowerCase();
      const st = streamSel?.value || '';
      const goal = goalSel?.value || '';
      const items = D.programmes.filter(p => {
        if (level !== 'all' && p.level !== level) return false;
        if (st && p.stream.toLowerCase() !== st.toLowerCase()) return false;
        if (goal && p.goal !== goal) return false;
        if (q && !(`${p.title} ${p.stream} ${p.tags.join(' ')} ${p.exams} ${p.eligibility}`.toLowerCase().includes(q))) return false;
        return true;
      });
      grid.innerHTML = items.length ? items.map(p => `
        <div class="programme-card">
          <div class="pc-head">
            <span class="icon-box ${p.colorClass}">${I[p.icon] || I.book}</span>
            <div style="flex:1;min-width:0"><h3>${p.title}</h3><span class="duration">${I.calendar} ${p.duration} · ${p.level} · ${p.stream}</span></div>
          </div>
          <p style="font-size:.82rem;color:var(--muted);line-height:1.5;margin:6px 0"><strong>Eligibility:</strong> ${p.eligibility}<br><strong>Exams:</strong> ${p.exams}<br><strong>Indicative Fee:</strong> ${p.feeRange}</p>
          <div class="meta">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}<span class="tag">${p.goal}</span></div>
          <a href="${courseDetailHref(p)}" class="link">${p.slug ? `Full ${p.title.split(' ')[0]} Guide` : `Find colleges offering ${p.title}`} ${I.arrow}</a>
        </div>`).join('') : `<div class="review-empty" style="grid-column:1/-1"><h3>No matching courses</h3><p>Try clearing search, stream, or career goal filters.</p></div>`;
    }

    search?.addEventListener('input', renderCourses);
    streamSel?.addEventListener('change', renderCourses);
    goalSel?.addEventListener('change', renderCourses);
    renderCourses();
    window.observeReveals();
  }

  /* ==================== 4. EXAMS & NEET CUTOFFS ==================== */
  if (page === 'exams' || page === 'neet') {
    const examCardsEl = document.getElementById('examsListGrid');
    if (examCardsEl) {
      let exStream = 'All';
      function renderExamList() {
        const list = D.exams.filter(e => exStream === 'All' || e.stream.toLowerCase().includes(exStream.toLowerCase()));
        examCardsEl.innerHTML = list.map(e => `
          <div class="exam-card" id="${e.id}">
            <div class="exam-head"><h3>${I[e.icon] || I.book}${e.name}</h3><span class="badge badge-neutral">${e.stream}</span></div>
            <p class="exam-detail"><strong>${e.full}</strong></p>
            <p style="font-size:.8rem;color:var(--muted);line-height:1.5"><strong>Eligibility:</strong> ${e.eligibility}<br><strong>Pattern:</strong> ${e.pattern}</p>
            <div class="exam-footer"><span>${e.date}</span><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><a href="${e.officialUrl}" target="_blank" rel="noopener noreferrer">Official Site</a><a href="${e.counsellingPath}">Guide ${I.arrow}</a><button type="button" class="btn btn-primary btn-sm" data-open-consult data-consult-topic="${e.stream}" data-consult-note="Exam: ${e.name}">Enquire</button></div></div>
          </div>`).join('');
      }
      document.querySelectorAll('[data-exam-stream]').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('[data-exam-stream]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
          tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
          exStream = tab.dataset.examStream;
          renderExamList();
        });
      });
      renderExamList();
    }

    const tbody = document.getElementById('neetBody');
    if (tbody) {
      let scope = 'All';
      const nSearch = document.getElementById('neetSearch');
      const nQuota = document.getElementById('neetQuota');
      const nCat = document.getElementById('neetCat');
      const nCount = document.getElementById('neetCount');

      document.querySelectorAll('[data-neet-scope]').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('[data-neet-scope]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
          tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
          scope = tab.dataset.neetScope;
          renderNeet();
        });
      });

      function renderNeet() {
        const q = (nSearch?.value || '').trim().toLowerCase();
        const quota = nQuota?.value || '';
        const cat = nCat?.value || '';
        const rows = D.neetCutoffs.filter(r => {
          if (scope !== 'All' && r.scope !== scope) return false;
          if (q && !r.institute.toLowerCase().includes(q)) return false;
          if (quota && r.quota !== quota) return false;
          if (cat && r.category !== cat) return false;
          return true;
        });
        if (nCount) nCount.textContent = `Showing ${rows.length} of ${D.neetCutoffs.length} historical MBBS cutoff examples (verify current cycle cutoffs directly on mcc.nic.in and state DME portals)`;
        tbody.innerHTML = rows.length ? rows.map(r => `
          <tr>
            <td><strong>${r.institute}</strong></td><td><span class="badge badge-sage">${r.scope}</span></td><td>${r.est}</td>
            <td>${r.quota}</td><td>${r.category}</td><td>${r.r1}</td><td>${r.r2}</td><td>${r.r3}</td>
            <td><strong>${r.fees}</strong></td><td>${r.bond} · ${r.stipend}</td>
          </tr>`).join('') : `<tr><td colspan="10" style="text-align:center;padding:28px;color:var(--muted)">No sample NEET records match your filter.</td></tr>`;
      }

      [nSearch, nQuota, nCat].filter(Boolean).forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', renderNeet));
      renderNeet();
    }
  }

  /* ==================== 5. ADMISSIONS HUB (CANONICAL) ==================== */
  if (page === 'admissions' || page === 'services') {
    const govGrid = document.getElementById('govPricingGrid');
    const quotaGrid = document.getElementById('quotaGrid');
    const premGrid = document.getElementById('premiumPricingGrid');
    let govGroup = 'All';

    function renderGov() {
      if (!govGrid) return;
      const items = D.services.govPricing.filter(g => govGroup === 'All' || g.group === govGroup);
      govGrid.innerHTML = items.map(g => `
        <article class="pricing-card reveal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span class="badge badge-sage">${g.group}</span>
            <span class="pricing-price">${g.price}</span>
          </div>
          <h3>${g.title}</h3>
          <p>${g.desc}</p>
          <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="${g.group}" data-consult-note="${g.title}">Enquire Package</button>
        </article>`).join('');
      window.observeReveals(govGrid);
    }

    document.querySelectorAll('[data-gov-group]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-gov-group]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        govGroup = tab.dataset.govGroup;
        renderGov();
      });
    });

    if (quotaGrid) {
      quotaGrid.innerHTML = D.services.quotaStreams.map(q => `
        <article class="portal-card reveal">
          <strong>${q.stream}</strong>
          <span>${q.scope} — fee verification &amp; documented admission rules only.</span>
          <button type="button" class="btn btn-secondary btn-sm" style="margin-top:8px" data-open-consult data-consult-topic="Management / NRI / LE Quota" data-consult-note="${q.stream} Guidance">Check Eligibility Rules</button>
        </article>`).join('');
    }

    if (premGrid) {
      premGrid.innerHTML = D.services.premiumPricing.map(p => `
        <article class="pricing-card reveal">
          <div class="pricing-price">${p.price} <small>${p.unit}</small></div>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Premium Services" data-consult-note="${p.title}">Request Scope Details</button>
        </article>`).join('');
    }
    renderGov();
    window.observeReveals();
  }

  /* ==================== 6. RANKINGS PAGE ==================== */
  if (page === 'rankings') {
    const selStream = document.getElementById('rkStream');
    const body = document.getElementById('rkBody');
    const caption = document.getElementById('rkCaption');
    let currentStream = selStream?.value || 'Engineering';

    function renderRk(st) {
      currentStream = st || currentStream;
      if (selStream) selStream.value = currentStream;
      document.querySelectorAll('[data-rk-tab]').forEach(t => {
        const active = t.dataset.rkTab === currentStream;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      const rows = D.rankingsByStream[currentStream] || D.rankingsByStream.Engineering || [];
      if (caption) caption.textContent = `NIRF 2025 — ${currentStream} Rankings (${rows.length} listed from nirfindia.org)`;
      if (body) body.innerHTML = rows.map(r => {
        const scoreStr = typeof r.score === 'number' ? r.score.toFixed(2) : (r.scoreText || 'See NIRF 2025 PDF');
        const colMatch = r.id ? (D.colleges || []).find(c => c.id === r.id && c.slug) : null;
        const linkHtml = colMatch
          ? `<a href="${BASE}colleges/${colMatch.slug}/" class="badge badge-sage" style="text-decoration:none">Profile →</a>`
          : `<a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer" class="badge badge-sage" style="text-decoration:none">${I.check}NIRF 2025 ↗</a>`;
        return `
        <tr>
          <td><span class="rank-num">#${r.rank}</span></td>
          <td><strong>${r.name}</strong></td>
          <td>${scoreStr}</td>
          <td>${r.loc}</td>
          <td>${linkHtml}</td>
        </tr>`;
      }).join('');
    }
    document.querySelectorAll('[data-rk-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-rk-tab]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        renderRk(tab.dataset.rkTab);
      });
    });
    selStream?.addEventListener('change', () => renderRk(selStream.value));
    renderRk('Engineering');
  }

  /* ==================== 7. REVIEWS PAGE (HONEST SUBMISSION) ==================== */
  if (page === 'reviews') {
    const grid = document.getElementById('reviewsGrid');
    let streamF = 'All';

    function renderReviews() {
      if (!grid) return;
      const items = D.testimonials.filter(t => streamF === 'All' || t.course.toLowerCase().includes(streamF.toLowerCase()));
      grid.innerHTML = items.map(t => {
        const ini = t.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
        return `
          <article class="testimonial-card reveal">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="badge badge-sage">${t.date || 'Verified Feedback'}</span>
            </div>
            <p class="t-quote">“${t.quote}”</p>
            <div class="t-author"><div class="t-avatar">${ini}</div><div><strong>${t.name}</strong><span>${t.course}</span></div></div>
          </article>`;
      }).join('');
      window.observeReveals(grid);
    }

    document.querySelectorAll('[data-rev-filter]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-rev-filter]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        streamF = tab.dataset.revFilter;
        renderReviews();
      });
    });

    document.getElementById('reviewForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target;
      const name = document.getElementById('revName').value.trim();
      const course = document.getElementById('revCourse').value.trim();
      const quote = document.getElementById('revQuote').value.trim();
      const statusEl = document.getElementById('reviewStatus');
      if (!name || !course || !quote) { window.showToast('Please fill your name, programme, and honest experience.'); return; }
      await window.A360_SUBMIT_LEAD?.({
        form,
        kind: 'review',
        payload: { name, college: course, message: quote },
        statusEl,
        submitBtn: form.querySelector('button[type="submit"]')
      });
    });
    renderReviews();
  }

  /* ==================== 8. LIVE FORMS DIRECTORY ==================== */
  if (page === 'live-forms') {
    const search = document.getElementById('lfSearch'), feeFilter = document.getElementById('lfFee'), grid = document.getElementById('lfGrid'), count = document.getElementById('lfCount');
    function renderForms() {
      const q = (search?.value || '').trim().toLowerCase(), ff = feeFilter?.value || '';
      const items = D.liveForms.filter(u => (!q || `${u.name} ${u.city} ${u.streams} ${u.eligibility}`.toLowerCase().includes(q)) && (ff !== 'priced' || u.feeVal > 0) && (ff !== 'under1500' || (u.feeVal > 0 && u.feeVal <= 1500)));
      if (count) count.textContent = `Showing ${items.length} of ${D.liveForms.length} university application portals (verify cycle closing date on official site before paying)`;
      if (grid) {
        grid.innerHTML = items.map(u => {
          const initials = u.name.replace(/[^A-Z]/g, '').slice(0, 3) || u.name.slice(0, 2).toUpperCase();
          return `
            <article class="uni-partner-card reveal">
              <div class="up-head"><div><h3>${u.name}</h3><p style="font-size:.78rem;color:var(--muted);margin-top:3px">${u.city}</p></div><div class="up-code">${initials}</div></div>
              <div class="up-meta"><span class="badge badge-sage">${u.status}</span><span class="tag">${u.streams}</span></div>
              <p style="font-size:.78rem;color:var(--muted);line-height:1.45;margin:4px 0"><strong>Eligibility:</strong> ${u.eligibility}</p>
              <div class="up-foot">
                <div><small style="display:block;font-size:.68rem;color:var(--muted);text-transform:uppercase">Indicative App. Fee</small><span class="up-fee">${u.fee}</span></div>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <a href="${u.officialUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Official Portal ↗</a>
                  <button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Private University Direct Admission" data-consult-note="${u.name}">Guidance</button>
                </div>
              </div>
            </article>`;
        }).join('');
        window.observeReveals(grid);
      }
    }
    search?.addEventListener('input', renderForms); feeFilter?.addEventListener('change', renderForms); renderForms();
  }

  /* ==================== 9. ONLINE DEGREES (17 UNIVERSITIES) ==================== */
  if (page === 'online-degrees') {
    const search = document.getElementById('odSearch'), level = document.getElementById('odLevel'), courseSel = document.getElementById('odCourse'), grid = document.getElementById('odGrid'), count = document.getElementById('odCount');
    function renderOnline() {
      const q = (search?.value || '').trim().toLowerCase(), lv = level?.value || '', crs = courseSel?.value || '';
      const items = D.onlineUniversities.filter(u =>
        (!q || `${u.name} ${u.city} ${u.courses.join(' ')}`.toLowerCase().includes(q)) &&
        (!lv || u.level.includes(lv)) &&
        (!crs || u.courses.some(c => c.toLowerCase().includes(crs.toLowerCase())))
      );
      if (count) count.textContent = `Showing ${items.length} of ${D.onlineUniversities.length} universities offering online degree tracks (verify session-wise entitlement on deb.ugc.ac.in)`;
      if (grid) {
        grid.innerHTML = items.map(u => `
          <article class="uni-partner-card reveal">
            <div class="up-head"><div><h3>${u.name}</h3><p style="font-size:.78rem;color:var(--muted);margin-top:3px">${u.city}</p></div><span class="badge badge-sage">${u.level}</span></div>
            <div class="up-meta"><span class="tag">${u.programs} Programs</span><span class="tag">${u.specs} Specializations</span>${u.courses.map(c => `<span class="tag">${c}</span>`).join('')}</div>
            <p style="font-size:.78rem;color:var(--muted);line-height:1.45;margin:4px 0"><strong>Tuition &amp; Mode:</strong> ${u.totalFeeNote} · ${u.examMode}</p>
            <div class="up-foot">
              <div><small style="display:block;font-size:.68rem;color:var(--muted);text-transform:uppercase">Registration / Fees</small><span class="up-fee">${u.fee}</span></div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <a href="${u.officialUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Official Site ↗</a>
                <button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Online Degree" data-consult-note="${u.name}">Enquire</button>
              </div>
            </div>
          </article>`).join('');
        window.observeReveals(grid);
      }
    }
    search?.addEventListener('input', renderOnline); level?.addEventListener('change', renderOnline); courseSel?.addEventListener('change', renderOnline); renderOnline();
  }

  /* ==================== 10. STUDY ABROAD HUB (ALL 30 COUNTRIES) ==================== */
  if (page === 'study-abroad') {
    const featGrid = document.getElementById('saFeaturedGrid'), allWrap = document.getElementById('saAllRegions'), saSearch = document.getElementById('saSearch'), saCount = document.getElementById('saCount');
    let activeRegion = 'All';
    const allCountries = D.studyAbroad.allRegions || [];
    function renderAbroad() {
      const q = (saSearch?.value || '').trim().toLowerCase();
      const list = allCountries.filter(d => (activeRegion === 'All' || d.region === activeRegion) && (!q || `${d.name} ${d.region} ${d.highlight || ''} ${d.tagline || ''}`.toLowerCase().includes(q)));
      if (saCount) saCount.textContent = `Showing ${list.length} of ${allCountries.length} study destinations`;
      if (featGrid) {
        featGrid.innerHTML = list.length ? list.map(d => {
          const href = `${BASE}study-abroad/${d.slug}/`;
          const statsLine = [d.universities ? `${d.universities} Univs` : '', d.permit ? `${d.permit} Stay Back` : ''].filter(Boolean).join(' · ');
          return `
            <article class="sa-country-card reveal">
              <a href="${href}" class="sa-card-media">
                <img src="${BASE}${d.img}" alt="${d.name} universities and student guide" loading="lazy" onerror="this.style.display='none'">
                <span class="badge badge-sky">${d.region}</span>
                ${d.featured ? '<span class="badge badge-primary" style="right:12px;left:auto">POPULAR</span>' : ''}
              </a>
              <div class="sa-card-body">
                <h3><a href="${href}">${d.name}</a></h3>
                <p>${d.highlight || d.tagline || 'Explore universities, visas & living costs.'}</p>
                ${statsLine ? `<div class="sa-card-stats">${statsLine}</div>` : ''}
                <div class="sa-card-actions">
                  <a href="${href}" class="btn btn-primary btn-sm">Country Guide ${I.arrow}</a>
                  <button type="button" class="btn btn-secondary btn-sm" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${d.name}">Enquire</button>
                </div>
              </div>
            </article>`;
        }).join('') : `<div class="review-empty" style="grid-column:1/-1"><h3>No matching destinations</h3><p>Try clearing search keywords or switching region tabs.</p></div>`;
      }
      if (allWrap) {
        allWrap.innerHTML = allCountries.map(d => `<a href="${BASE}study-abroad/${d.slug}/" class="country-chip">${d.name} <small style="color:var(--muted);font-weight:500">· ${d.region}</small></a>`).join('');
      }
      window.observeReveals();
    }
    document.querySelectorAll('[data-sa-region]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-sa-region]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        activeRegion = tab.dataset.saRegion; renderAbroad();
      });
    });
    saSearch?.addEventListener('input', renderAbroad);
    renderAbroad();
  }

  /* ==================== 11. BLOG INDEX (STANDALONE ARTICLES) ==================== */
  if (page === 'blog') {
    const grid = document.getElementById('blogGrid'), search = document.getElementById('blogSearch');
    let cat = 'All';
    function renderBlogs() {
      if (!grid) return;
      const q = (search?.value || '').trim().toLowerCase();
      const items = D.blogs.filter(b => (cat === 'All' || b.cat === cat) && (!q || `${b.title} ${b.summary} ${b.cat}`.toLowerCase().includes(q)));
      grid.innerHTML = items.length ? items.map(b => `
        <article class="blog-card reveal" id="${b.slug}">
          <img src="${b.img}" alt="${b.title}" loading="lazy" onerror="this.style.display='none'">
          <div class="blog-body">
            <div class="blog-meta"><span class="badge badge-sage">${b.cat}</span><span>Updated ${b.updated}</span><span>·</span><span>${b.read}</span></div>
            <h3><a href="${BASE}blog/${b.slug}/">${b.title}</a></h3>
            <p>${b.summary}</p>
            <p style="font-size:.76rem;color:var(--muted);margin-bottom:10px">By <strong>${b.author}</strong> · Head of Content</p>
            <a href="${BASE}blog/${b.slug}/" class="btn btn-primary btn-sm">Read Full Guide ${I.arrow}</a>
          </div>
        </article>`).join('') : `<div class="review-empty" style="grid-column:1/-1"><h3>No matching articles</h3><p>Try another category or clear your search.</p></div>`;
      window.observeReveals(grid);
    }
    document.querySelectorAll('[data-blog-cat]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-blog-cat]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        cat = tab.dataset.blogCat; renderBlogs();
      });
    });
    search?.addEventListener('input', renderBlogs);
    renderBlogs();
  }

  /* ==================== 12. RESOURCES, ABOUT, CONTACT & LEGAL ==================== */
  if (page === 'resources') {
    const portalGrid = document.getElementById('officialPortalsGrid');
    if (portalGrid && D.officialPortals) {
      portalGrid.innerHTML = D.officialPortals.map(p => `
        <div class="portal-card">
          <strong>${p.name}</strong>
          <span>${p.scope}</span>
          <a href="${p.url}" target="_blank" rel="noopener noreferrer">${p.url.replace(/^https?:\/\//, '').replace(/\/$/, '')} ↗</a>
        </div>`).join('');
    }
    window.observeReveals();
  }

  if (page === 'about') {
    const tGrid = document.getElementById('teamGrid'), oGrid = document.getElementById('officeGrid');
    if (tGrid) tGrid.innerHTML = D.team.map(m => `<article class="team-card reveal"><div class="team-avatar">${m.name.split(' ').map(w => w[0]).join('').slice(0, 2)}</div><h3>${m.name}</h3><div class="team-role">${m.role}</div><p>${m.bio}</p></article>`).join('');
    if (oGrid) oGrid.innerHTML = D.brand.regionalOffices.map(o => `<article class="office-card reveal"><span class="badge badge-sage" style="width:fit-content">${o.badge}</span><h3>${o.city}</h3><p>${o.address}</p><p style="color:var(--sapphire-deep);font-weight:600;font-size:.8rem">${o.focus}</p></article>`).join('');
    window.observeReveals();
  }

  if (page === 'contact') {
    const cParams = new URLSearchParams(window.location.search);
    const urlSource = (cParams.get('source') || '').trim();
    const urlCat = (cParams.get('category') || '').trim();
    const srcInput = document.getElementById('ctSourceTopic');
    const topicSel = document.getElementById('ctTopic');
    if (srcInput) srcInput.value = urlSource || 'Direct Enquiry — Contact Page';
    if (topicSel && urlCat) {
      const m = Array.from(topicSel.options).find(o => o.text.toLowerCase().includes(urlCat.toLowerCase()));
      if (m) topicSel.value = m.text;
    }

    const oGrid = document.getElementById('contactOffices'), faqWrap = document.getElementById('faqWrap');
    if (oGrid) oGrid.innerHTML = D.brand.regionalOffices.map(o => `<article class="office-card reveal"><span class="badge badge-sage" style="width:fit-content">${o.badge}</span><h3>${o.city}</h3><p>${o.address}</p><p style="color:var(--sapphire-deep);font-weight:600;font-size:.8rem">${o.focus}</p></article>`).join('');
    if (faqWrap && !faqWrap.children.length) {
      faqWrap.innerHTML = D.faqs.map(f => `<div class="faq-item"><button class="faq-q" aria-expanded="false">${f.q}${I.chevDown}</button><div class="faq-a"><p>${f.a}</p></div></div>`).join('');
    }
    document.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item'), open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        item.querySelector('.faq-a').style.maxHeight = open ? item.querySelector('.faq-a').scrollHeight + 'px' : null;
      });
    });
    document.getElementById('contactForm')?.addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.target, name = form.querySelector('#ctName'), phone = form.querySelector('#ctPhone'), email = form.querySelector('#ctEmail'), topic = form.querySelector('#ctTopic'), msg = form.querySelector('#ctMsg'), srcEl = form.querySelector('#ctSourceTopic');
      let ok = true;
      [name, phone, topic].forEach(f => {
        const wrap = f.closest('.form-field');
        const d = f.id === 'ctPhone' ? normalizePhoneDigits(f.value) : '';
        const valid = f.id === 'ctPhone' ? (d.length >= 10 && d.length <= 15) : !!f.value.trim();
        wrap.classList.toggle('invalid', !valid); if (!valid) ok = false;
      });
      if (email && email.value.trim()) {
        const validEmail = /^\S+@\S+\.\S+$/.test(email.value.trim());
        email.closest('.form-field').classList.toggle('invalid', !validEmail);
        if (!validEmail) ok = false;
      }
      if (!ok) return;
      await window.A360_SUBMIT_LEAD?.({
        form,
        kind: 'Contact Page Enquiry',
        payload: {
          name: name.value.trim(),
          phone: phone.value.trim(),
          email: (email?.value || '').trim(),
          goal: topic.value,
          sourceTopic: (srcEl?.value || `Contact: ${topic.value}`).trim(),
          sourceCategory: urlCat || topic.value,
          message: (msg?.value || '').trim()
        },
        statusEl: document.getElementById('contactStatus'),
        submitBtn: form.querySelector('button[type="submit"]')
      });
    });
    window.observeReveals();
  }

  /* ==================== 12B. STUDY ABROAD INLINE COUNTRY ENQUIRY FORM ==================== */
  const saInlineForm = document.getElementById('saInlineForm');
  if (saInlineForm) {
    saInlineForm.addEventListener('submit', async e => {
      e.preventDefault();
      const name = document.getElementById('saName');
      const phone = document.getElementById('saPhone');
      const level = document.getElementById('saLevel');
      const intake = document.getElementById('saIntake');
      const countryTopic = (document.getElementById('saSourceTopic')?.value || document.body?.dataset?.entityLabel || 'Study Abroad Enquiry').trim();
      if (!name?.value.trim()) { name?.focus(); window.showToast('Please enter your name.'); return; }
      const saDigits = normalizePhoneDigits(phone?.value);
      if (saDigits.length < 10 || saDigits.length > 15) { phone?.focus(); window.showToast('Please enter a valid 10–15 digit WhatsApp/mobile number (country code allowed).'); return; }
      await window.A360_SUBMIT_LEAD?.({
        form: saInlineForm,
        kind: 'Country Counselling Enquiry',
        payload: {
          name: name.value.trim(),
          phone: phone.value.trim(),
          goal: `Study Abroad — ${level?.value || 'UG/PG'}`,
          sourceTopic: countryTopic,
          sourceCategory: 'Study Abroad',
          message: `Degree Level: ${level?.value || 'N/A'} | Target Intake: ${intake?.value || 'Flexible'}`
        },
        statusEl: document.getElementById('saInlineStatus'),
        submitBtn: saInlineForm.querySelector('button[type="submit"]')
      });
    });
  }

  if (page === 'legal') {
    const tabs = document.querySelectorAll('[data-legal-tab]');
    function activate(id) {
      tabs.forEach(t => { const m = t.dataset.legalTab === id; t.classList.toggle('active', m); t.setAttribute('aria-selected', m ? 'true' : 'false'); });
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    tabs.forEach(t => t.addEventListener('click', () => { activate(t.dataset.legalTab); history.replaceState(null, '', '#' + t.dataset.legalTab); }));
    const hash = window.location.hash.replace('#', '');
    if (['terms', 'privacy', 'cookies', 'disclaimer', 'refund'].includes(hash)) {
      tabs.forEach(t => { const m = t.dataset.legalTab === hash; t.classList.toggle('active', m); t.setAttribute('aria-selected', m ? 'true' : 'false'); });
    }
  }

  /* ==================== 13. SHARED MULTI-YEAR COST CALCULATOR ==================== */
  const costForm = document.getElementById('costCalcForm');
  const calcOut = document.getElementById('calcOut');
  if (costForm && calcOut) {
    const fmtINR = n => '₹' + Math.round(n).toLocaleString('en-IN');
    function runCostCalc() {
      const tuition = Math.max(0, parseFloat(document.getElementById('calcTuition')?.value || '0') || 0);
      const years = Math.min(8, Math.max(1, parseFloat(document.getElementById('calcYears')?.value || '4') || 4));
      const escPct = Math.min(25, Math.max(0, parseFloat(document.getElementById('calcEsc')?.value || '0') || 0)) / 100;
      const hostel = Math.max(0, parseFloat(document.getElementById('calcHostel')?.value || '0') || 0);
      const caution = Math.max(0, parseFloat(document.getElementById('calcCaution')?.value || '0') || 0);

      let totalTuition = 0;
      const wholeYears = Math.floor(years);
      const remFrac = years - wholeYears;
      for (let i = 0; i < wholeYears; i++) {
        totalTuition += tuition * Math.pow(1 + escPct, i);
      }
      if (remFrac > 0) {
        totalTuition += tuition * Math.pow(1 + escPct, wholeYears) * remFrac;
      }
      const hostelYears = Math.ceil(years);
      const totalHostel = hostel * hostelYears;
      const grandTotal = totalTuition + totalHostel + caution;

      calcOut.innerHTML = `
        <div class="calc-stat"><small>${years}-Yr Academic Tuition Total</small><strong>${fmtINR(totalTuition)}</strong></div>
        <div class="calc-stat"><small>${hostelYears}-Yr Hostel + Mess + Misc</small><strong>${fmtINR(totalHostel)}</strong></div>
        <div class="calc-stat"><small>One-Time Reg / Caution</small><strong>${fmtINR(caution)}</strong></div>
        <div class="calc-stat highlight"><small>Estimated Full Programme Outlay</small><strong>${fmtINR(grandTotal)}</strong></div>
      `;
    }
    costForm.addEventListener('submit', e => { e.preventDefault(); runCostCalc(); });
    costForm.querySelectorAll('input').forEach(inp => inp.addEventListener('input', runCostCalc));
    runCostCalc();
  }

  /* ==================== 13B. STUDY ABROAD TOTAL COST CALCULATOR (INR) ==================== */
  const saCostForm = document.getElementById('saCostCalcForm');
  const saCostOut = document.getElementById('saCostOut');
  if (saCostForm && saCostOut) {
    const SA_PRESETS = {
      usa: { currency: 'USD', fx: 85, tuition: 32000, living: 16000, years: 2, extra: 3000 },
      uk: { currency: 'GBP', fx: 108, tuition: 22000, living: 13500, years: 1, extra: 2200 },
      canada: { currency: 'CAD', fx: 62, tuition: 26000, living: 22895, years: 2, extra: 2500 },
      germany: { currency: 'EUR', fx: 92, tuition: 800, living: 11904, years: 2, extra: 1800 },
      australia: { currency: 'AUD', fx: 56, tuition: 36000, living: 29710, years: 2, extra: 3200 },
      ireland: { currency: 'EUR', fx: 92, tuition: 18000, living: 12000, years: 1, extra: 1800 },
      custom: null
    };
    const fmtINR = n => '₹' + Math.round(n).toLocaleString('en-IN');
    const cSel = document.getElementById('saCalcCountry');
    const tInp = document.getElementById('saCalcTuition');
    const lInp = document.getElementById('saCalcLiving');
    const yInp = document.getElementById('saCalcYears');
    const fxInp = document.getElementById('saCalcFx');
    const curBadge = document.getElementById('saCalcCurBadge');

    function applySaPreset() {
      const preset = SA_PRESETS[cSel?.value || 'germany'];
      if (!preset) return;
      if (tInp) tInp.value = String(preset.tuition);
      if (lInp) lInp.value = String(preset.living);
      if (yInp) yInp.value = String(preset.years);
      if (fxInp) fxInp.value = String(preset.fx);
      if (curBadge) curBadge.textContent = `Currency: ${preset.currency}`;
      runSaCostCalc();
    }

    function runSaCostCalc() {
      const preset = SA_PRESETS[cSel?.value || 'germany'];
      const extraFx = preset ? preset.extra : 2000;
      const currency = preset ? preset.currency : 'FX';
      const tuition = Math.max(0, parseFloat(tInp?.value || '0') || 0);
      const living = Math.max(0, parseFloat(lInp?.value || '0') || 0);
      const years = Math.min(6, Math.max(1, parseFloat(yInp?.value || '2') || 2));
      const fx = Math.max(1, parseFloat(fxInp?.value || '85') || 85);

      const annualOutlayINR = (tuition + living) * fx;
      const fullTuitionINR = tuition * years * fx;
      const fullLivingBufferINR = (living * years + extraFx) * fx;
      const grandTotalINR = fullTuitionINR + fullLivingBufferINR;

      saCostOut.innerHTML = `
        <div class="calc-stat"><small>Annual Outlay (Year 1 Estimate)</small><strong>${fmtINR(annualOutlayINR)}</strong></div>
        <div class="calc-stat"><small>${years}-Yr Tuition (${currency} → INR)</small><strong>${fmtINR(fullTuitionINR)}</strong></div>
        <div class="calc-stat"><small>${years}-Yr Living + Visa/Insurance Buffer</small><strong>${fmtINR(fullLivingBufferINR)}</strong></div>
        <div class="calc-stat highlight"><small>Estimated Total Budget (INR)</small><strong>${fmtINR(grandTotalINR)}</strong></div>
      `;
    }

    cSel?.addEventListener('change', () => {
      if (cSel.value !== 'custom') applySaPreset();
      else { if (curBadge) curBadge.textContent = 'Custom FX'; runSaCostCalc(); }
    });
    saCostForm.addEventListener('submit', e => { e.preventDefault(); runSaCostCalc(); });
    [tInp, lInp, yInp, fxInp].filter(Boolean).forEach(el => el.addEventListener('input', runSaCostCalc));
    applySaPreset();
  }

  /* ==================== 14. STREAM-TO-EXAM ELIGIBILITY MATCHER (COURSES) ==================== */
  const matcherForm = document.getElementById('streamMatcherForm');
  const matcherOut = document.getElementById('streamMatcherOut');
  if (matcherForm && matcherOut) {
    function runMatcher() {
      const stage = document.getElementById('matchStage')?.value || '12';
      const st = document.getElementById('matchStream')?.value || 'PCM';
      const maths = document.getElementById('matchMaths')?.value || 'yes';
      const goal = document.getElementById('matchGoal')?.value || 'tech';
      const cards = [];

      if (stage === '10') {
        cards.push({ title: 'After Class 10 Stream Decision Guide', desc: 'Compare Science (PCM/PCB), Commerce with Maths, Humanities & vocational tracks before Class 11.', href: `${BASE}blog/after-10th-stream-selection-polytechnic-guide/`, label: 'Class 10 Stream Guide →' });
        cards.push({ title: '3-Year Polytechnic Engineering Diploma', desc: 'Direct entry after Class 10 via JEECUP / state polytechnic tests; enables B.Tech Lateral Entry into Year 2.', href: `${BASE}courses/polytechnic-after-10th/`, label: 'Polytechnic Guide →' });
        cards.push({ title: '5-Year Integrated & CUET Planning', desc: maths === 'yes' ? 'Keeping Class 11–12 Mathematics unlocks B.Tech, BMS/BBA (FIA), B.Com Hons & Architecture.' : 'Without Class 11–12 Maths, Biology enables NEET UG while any stream qualifies for CLAT Law.', href: `${BASE}courses/law-clat/`, label: 'Explore CLAT & UG Paths →' });
      } else {
        if ((st === 'PCM' || st === 'PCMB') && maths === 'yes') {
          cards.push({ title: 'B.Tech / B.E. Engineering', desc: 'Eligible for JEE Main (JoSAA / CSAB), UPTAC, MHT-CET, COMEDK & SRMJEEE.', href: `${BASE}courses/btech/`, label: 'B.Tech Guide →' });
          cards.push({ title: 'BCA / B.Sc CS / Data Science', desc: 'Strong coding/CS degrees accepted by CUET UG (CSAS) and NIMCET (with Maths).', href: `${BASE}courses/bba-bca/`, label: 'BBA vs BCA →' });
        } else if (st === 'PCM' && maths === 'no') {
          cards.push({ title: 'Check Subject Rules Carefully', desc: 'B.Tech and B.Arch strictly require Class 12 Mathematics (and Physics). Review Commerce/Law/Management options.', href: `${BASE}courses/law-clat/`, label: 'Explore Law (CLAT) →' });
        }
        if (st === 'PCB' || st === 'PCMB') {
          cards.push({ title: 'MBBS / BDS / AYUSH (NEET UG)', desc: 'Requires qualifying NEET UG (neet.nta.nic.in) + MCC / State DME counselling.', href: `${BASE}courses/mbbs/`, label: 'MBBS Guide →' });
          if (maths === 'no' && st === 'PCB') {
            cards.push({ title: 'Allied Health / B.Pharm / Biotech (No Maths Needed)', desc: 'Without Class 12 Maths, B.Tech & NIMCET MCA stay closed — compare MBBS, B.Pharm & Design/Law.', href: `${BASE}neet-guidance.html`, label: 'NEET & Medical Explorer →' });
          }
        }
        if (st === 'Commerce' || st === 'Arts' || goal === 'mgmt') {
          cards.push({ title: 'B.Com / BBA / BMS via CUET & IPMAT', desc: maths === 'yes' ? 'Class 12 Mathematics keeps DU BMS/BBA (FIA), B.Com Hons & Eco Hons open alongside B.Com Programme.' : 'Without Class 12 Maths, focus on Accountancy-based B.Com Hons (check DU CSAS), general BBA, BA Hons & Journalism.', href: `${BASE}courses/bcom-commerce/`, label: 'B.Com & Commerce Hub →' });
        }
        if (goal === 'law' || st === 'Arts' || cards.length < 2) {
          cards.push({ title: '5-Year Integrated Law (BA LLB / BBA LLB)', desc: 'Eligible from ANY stream with 45%+ aggregate via CLAT, AILET & SLAT.', href: `${BASE}courses/law-clat/`, label: 'CLAT Law Guide →' });
        }
        if (goal === 'govt') {
          cards.push({ title: 'Central Universities & Scholarships', desc: 'Verify UGC-recognized Central/State degrees and National Scholarship Portal (scholarships.gov.in) eligibility.', href: `${BASE}scholarships-education-loans/`, label: 'Scholarships Guide →' });
        }
      }

      if (!cards.length) {
        cards.push({ title: `Explore All ${D.programmes.length} Courses & Degrees`, desc: 'Filter UG, PG and Diploma pathways matching your academic stream.', href: `${BASE}courses.html`, label: 'Browse Courses →' });
      }
      matcherOut.innerHTML = cards.slice(0, 3).map(c => `<div class="portal-card"><strong>${c.title}</strong><span>${c.desc}</span><a href="${c.href}">${c.label}</a></div>`).join('');
    }
    matcherForm.addEventListener('submit', e => { e.preventDefault(); runMatcher(); });
    matcherForm.querySelectorAll('select').forEach(s => s.addEventListener('change', runMatcher));
    runMatcher();
  }

  /* ==================== 15. INTERACTIVE TRACK CHECKLIST (RESOURCES) ==================== */
  const docApp = document.getElementById('docChecklistApp');
  if (docApp) {
    const CHECK_KEY = 'a360_doc_checks_v1';
    const DOC_ITEMS = [
      { id: 'nta-score', track: 'josaa neet cuet', title: 'NTA Admit Card & Final Rank/Scorecard PDF', note: 'Save multi-copy official PDF from jeemain/neet/cuet.nta.nic.in' },
      { id: 'clat-score', track: 'law', title: 'CLAT / AILET Scorecard, Admit Card & NLU Preference Printout', note: 'Keep consortiumofnlus.ac.in allotment & fee-freeze receipt ready' },
      { id: 'class10', track: 'josaa neet cuet law abroad', title: 'Class 10 Marksheet & Passing Certificate (DOB Proof)', note: 'Check exact spelling match with Aadhaar & passport' },
      { id: 'class12', track: 'josaa neet cuet law abroad', title: 'Class 12 Marksheet, Passing Cert, TC & Migration', note: 'Originals collected during physical reporting (keep scanned PDFs under size limits)' },
      { id: 'abc-id', track: 'josaa neet cuet law', title: 'ABC / APAAR ID created on DigiLocker (abc.gov.in)', note: 'Recommended across UGC-recognized universities prior to semester enrolment' },
      { id: 'cat-cert', track: 'josaa neet cuet law', title: 'Central OBC-NCL / EWS / SC-ST Certificate (Current Cycle)', note: 'Verify April 1 issue-date cutoff in latest Information Bulletin' },
      { id: 'med-fit', track: 'josaa neet', title: 'Medical Fitness Certificate (Prescribed Bulletin Format)', note: 'Signed by registered medical practitioner / civil surgeon per annexure' },
      { id: 'domicile', track: 'josaa neet', title: 'State Domicile & Income Certificate (for 85% State Quota / TFWS)', note: 'Crucial for State Govt MBBS, UPTAC TFWS & state scholarships' },
      { id: 'gap-aff', track: 'josaa neet cuet law', title: 'Notarized Gap Affidavit (if 12th passed prior to current year)', note: 'Verify exact Rs.10/Rs.100 stamp paper format from reporting college' },
      { id: 'abroad-pass', track: 'abroad', title: 'Valid Passport (12+ months remaining validity) + LORs + SOP', note: 'Start Germany APS India (~4–8 weeks) or US I-20 / UK CAS early' },
      { id: 'abroad-fin', track: 'abroad', title: 'Statutory Financial Proof (Sperrkonto €11,904 / GIC CAD 22,895 / AUD 29,710)', note: 'Match current embassy currency threshold prior to visa booking' }
    ];
    let activeTrack = 'all';
    let checked = {};
    try { checked = JSON.parse(localStorage.getItem(CHECK_KEY) || '{}') || {}; } catch { checked = {}; }
    const listEl = document.getElementById('docChecklistItems');
    const progEl = document.getElementById('docProgressCount');

    function renderDocList() {
      const visible = DOC_ITEMS.filter(it => activeTrack === 'all' || it.track.split(' ').includes(activeTrack));
      const doneCount = visible.filter(it => checked[it.id]).length;
      if (progEl) progEl.textContent = `${doneCount} of ${visible.length} ready in current view`;
      if (listEl) {
        listEl.innerHTML = visible.map(it => `
          <label class="check-item ${checked[it.id] ? 'done' : ''}">
            <input type="checkbox" class="doc-check-input" data-doc-id="${it.id}" ${checked[it.id] ? 'checked' : ''}>
            <span><strong>${it.title}</strong><small>${it.note}</small></span>
          </label>`).join('');
        listEl.querySelectorAll('.doc-check-input').forEach(cb => {
          cb.addEventListener('change', () => {
            checked[cb.dataset.docId] = cb.checked;
            try { localStorage.setItem(CHECK_KEY, JSON.stringify(checked)); } catch { }
            renderDocList();
          });
        });
      }
    }
    docApp.querySelectorAll('[data-doc-track]').forEach(tab => {
      tab.addEventListener('click', () => {
        docApp.querySelectorAll('[data-doc-track]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected', 'true');
        activeTrack = tab.dataset.docTrack;
        renderDocList();
      });
    });
    document.getElementById('printChecklistBtn')?.addEventListener('click', () => window.print());
    document.getElementById('resetChecklistBtn')?.addEventListener('click', () => {
      checked = {};
      try { localStorage.removeItem(CHECK_KEY); } catch { }
      renderDocList();
    });
    renderDocList();
  }
})();
