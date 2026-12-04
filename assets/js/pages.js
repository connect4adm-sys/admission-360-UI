/* ============================================================
   ADMISSION-360 — PER-PAGE CONTROLLERS
   ============================================================ */
(function(){
  const D = window.A360_DATA;
  const I = window.A360_ICONS;
  const page = document.body.dataset.page || 'home';

  function renderCollegeCard(c, isChecked, showCompare){
    return `
      <article class="college-card">
        <div class="college-img">
          <img src="${c.img}" alt="${c.name}" loading="lazy" onerror="this.style.display='none'">
          <span class="badge badge-sage">${c.type}</span>
        </div>
        <div class="college-body">
          <div class="college-title-row">
            <div class="college-logo">${c.short}</div>
            <div style="flex:1;min-width:0">
              <div class="college-name">${c.name}</div>
              <div class="college-loc">${I.pin} ${c.city}, ${c.state}</div>
            </div>
          </div>
          <div class="college-tags"><span class="tag">${c.stream}</span><span class="tag">${c.courses}</span></div>
          <div class="college-facts">
            <div class="fact"><label>Fees</label><span>${c.fees}</span></div>
            <div class="fact"><label>Exams</label><span class="muted">${c.exams}</span></div>
          </div>
          <div class="college-actions">
            <button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="${c.stream}">Enquire</button>
            ${showCompare
              ? `<label class="compare-check ${isChecked ? 'checked' : ''}"><input type="checkbox" data-compare-id="${c.id}" ${isChecked ? 'checked' : ''}>Compare</label>`
              : `<a href="colleges.html?search=${encodeURIComponent(c.name)}" class="btn btn-secondary btn-sm">Details<span class="sr-only"> for ${c.name}</span></a>`}
          </div>
        </div>
      </article>`;
  }

  /* ==================== 1. HOME (EXACT new-adm-page.html UI + REAL DATA) ==================== */
  if(page === 'home'){
    /* Programmes */
    let progFilter = 'all';
    function renderProgrammes(){
      const grid = document.getElementById('programmeGrid');
      if(!grid) return;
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
          <a href="courses.html?q=${encodeURIComponent(p.title)}" class="link">Explore programme<span class="sr-only">: ${p.title}</span> ${I.arrow}</a>
        </div>`).join('');
    }
    document.querySelectorAll('[data-prog-level]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-prog-level]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected','true');
        progFilter = btn.dataset.progLevel;
        renderProgrammes();
      });
    });

    /* Colleges & Compare Tray */
    let collegeFilter = 'all';
    const compareSelected = [];
    function renderHomeColleges(){
      const grid = document.getElementById('collegeGrid');
      if(!grid) return;
      const items = collegeFilter === 'all'
        ? D.colleges.filter(c => c.featured).slice(0, 12)
        : D.colleges.filter(c => `${c.city} ${c.state}`.toLowerCase().includes(collegeFilter.toLowerCase()));
      grid.innerHTML = items.map(c => renderCollegeCard(c, compareSelected.includes(c.id), true)).join('');
      grid.querySelectorAll('[data-compare-id]').forEach(cb => {
        cb.addEventListener('change', e => {
          const id = e.target.dataset.compareId;
          const lbl = e.target.closest('.compare-check');
          if(e.target.checked){
            if(compareSelected.length >= 3){ e.target.checked = false; window.showToast('Select up to 3 colleges to compare.'); return; }
            compareSelected.push(id); lbl.classList.add('checked');
          } else {
            const pos = compareSelected.indexOf(id);
            if(pos > -1) compareSelected.splice(pos, 1);
            lbl.classList.remove('checked');
          }
          updateCompareTray();
        });
      });
    }

    function updateCompareTray(){
      const tray = document.getElementById('compareTray');
      if(!tray) return;
      tray.querySelectorAll('.compare-slot').forEach((slot, i) => {
        const c = D.colleges.find(x => x.id === compareSelected[i]);
        if(c){
          slot.classList.add('filled');
          slot.innerHTML = `${c.short} · ${c.name}<button class="remove" data-remove-slot="${i}" aria-label="Remove">×</button>`;
        } else {
          slot.classList.remove('filled');
          slot.innerHTML = `<svg class="icon" viewBox="0 0 24 24"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg> Select a college above`;
        }
      });
      tray.querySelectorAll('[data-remove-slot]').forEach(btn => {
        btn.addEventListener('click', () => { compareSelected.splice(parseInt(btn.dataset.removeSlot,10), 1); updateCompareTray(); renderHomeColleges(); });
      });
      const hint = document.getElementById('compareHint');
      if(hint){
        hint.style.color = '';
        hint.textContent = compareSelected.length === 0
          ? 'Tick "Compare" on any college card above to populate this tray.'
          : `${compareSelected.length} of 3 selected. ${compareSelected.length >= 2 ? 'Click "Compare now" to see them side by side.' : 'Select at least 2 to compare.'}`;
      }
    }

    window.renderComparison = function(){
      if(compareSelected.length < 2){
        const hint = document.getElementById('compareHint');
        if(hint){ hint.textContent = 'Please select at least 2 colleges above to compare side by side.'; hint.style.color = 'var(--sapphire-deep)'; }
        return;
      }
      const cols = compareSelected.map(id => D.colleges.find(c => c.id === id)).filter(Boolean);
      const wrap = document.getElementById('compareTableWrap'), table = document.getElementById('compareTable');
      if(!wrap || !table) return;
      table.querySelector('thead').innerHTML = `<tr><th>Attribute</th>${cols.map(c => `<th>${c.short}</th>`).join('')}</tr>`;
      table.querySelector('tbody').innerHTML = [
        ['Name', ...cols.map(c => c.name)], ['City / State', ...cols.map(c => `${c.city}, ${c.state}`)],
        ['Stream', ...cols.map(c => c.stream)], ['Type', ...cols.map(c => c.type)],
        ['Fees', ...cols.map(c => c.fees)], ['Exams', ...cols.map(c => c.exams)]
      ].map(row => `<tr><td>${row[0]}</td>${row.slice(1).map(v => `<td>${v || '—'}</td>`).join('')}</tr>`).join('');
      wrap.classList.add('show');
      wrap.scrollIntoView({ behavior:'smooth', block:'nearest' });
    };

    document.querySelectorAll('[data-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
        btn.classList.add('active'); btn.setAttribute('aria-selected','true');
        collegeFilter = btn.dataset.filter;
        renderHomeColleges();
      });
    });

    /* Rankings */
    const rankStreamSel = document.getElementById('rankStream');
    function renderRankings(){
      const body = document.getElementById('rankingBody');
      if(!body) return;
      const stream = rankStreamSel?.value || 'Engineering';
      const rows = D.rankingsByStream[stream] || D.rankingsByStream.Engineering;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="rank-num">#${r.rank}</span></td>
          <td><strong>${r.name}</strong></td>
          <td>${r.score.toFixed(2)}</td>
          <td>${r.loc}</td>
          <td><span class="badge badge-sage">${I.check}NIRF 2025</span></td>
        </tr>`).join('');
    }
    rankStreamSel?.addEventListener('change', renderRankings);

    /* Exams */
    function renderExams(){
      const grid = document.getElementById('examGrid');
      if(!grid) return;
      grid.innerHTML = D.exams.map(e => `
        <div class="exam-card">
          <div class="exam-head"><h3>${I[e.icon] || I.book}${e.name}</h3><span class="badge badge-neutral">${e.stream}</span></div>
          <p class="exam-detail"><strong>${e.full}</strong></p>
          <div class="exam-footer"><span>${e.date}</span><a href="exams.html">View details<span class="sr-only"> for ${e.name}</span> ${I.arrow}</a></div>
        </div>`).join('');
    }

    /* Search */
    const searchInput = document.getElementById('searchInput'), suggestions = document.getElementById('suggestions');
    let activeSearchCat = 'all';
    const SEARCH_INDEX = [
      ...D.programmes.map(p => ({ label:p.title, type:'Course', href:`courses.html?q=${encodeURIComponent(p.title)}` })),
      ...D.colleges.map(c => ({ label:c.name, type:'College', href:`colleges.html?search=${encodeURIComponent(c.name)}` })),
      ...D.exams.map(e => ({ label:e.name, type:'Exam', href:'exams.html' })),
      { label:'Delhi NCR', type:'Location', href:'colleges.html?city=Delhi%20NCR' },
      { label:'Bangalore', type:'Location', href:'colleges.html?city=Bangalore' },
      { label:'Mumbai', type:'Location', href:'colleges.html?city=Mumbai' },
      { label:'Pune', type:'Location', href:'colleges.html?city=Pune' },
      { label:'Hyderabad', type:'Location', href:'colleges.html?city=Hyderabad' },
      { label:'Chennai', type:'Location', href:'colleges.html?city=Chennai' }
    ];

    document.querySelectorAll('.search-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.search-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected','true');
        activeSearchCat = tab.dataset.cat;
        if(searchInput?.value.trim()) showSuggestions(searchInput.value);
      });
    });

    function showSuggestions(query){
      if(!suggestions) return;
      const q = query.toLowerCase().trim();
      if(!q){ suggestions.classList.remove('open'); suggestions.innerHTML = ''; return; }
      const catMap = { college:'College', course:'Course', exam:'Exam', location:'Location' };
      const filtered = SEARCH_INDEX.filter(item => {
        if(activeSearchCat !== 'all' && catMap[activeSearchCat] && item.type !== catMap[activeSearchCat]) return false;
        return item.label.toLowerCase().includes(q);
      }).slice(0, 6);
      if(!filtered.length){ suggestions.classList.remove('open'); return; }
      suggestions.innerHTML = filtered.map(item => `<a href="${item.href}" class="suggestion-item"><span class="type">${item.type}</span><span>${item.label}</span></a>`).join('');
      suggestions.classList.add('open');
    }

    if(searchInput){
      searchInput.addEventListener('input', e => showSuggestions(e.target.value));
      searchInput.addEventListener('focus', e => { if(e.target.value.trim()) showSuggestions(e.target.value); });
      searchInput.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); suggestions?.classList.remove('open'); window.handleSearch(); } });
      document.addEventListener('click', e => { if(!e.target.closest('.search-shell')) suggestions?.classList.remove('open'); });
    }

    window.handleSearch = function(){
      const q = (searchInput?.value || '').trim();
      const goal = document.getElementById('goalSelect')?.value || '';
      const city = document.getElementById('citySelect')?.value || '';
      if(!q && !goal && !city){ document.getElementById('colleges')?.scrollIntoView({behavior:'smooth'}); return; }
      if(city && !q && !goal){
        collegeFilter = city;
        document.querySelectorAll('[data-filter]').forEach(b => { const m = b.dataset.filter === city; b.classList.toggle('active', m); b.setAttribute('aria-selected', m ? 'true' : 'false'); });
        renderHomeColleges();
        document.getElementById('colleges')?.scrollIntoView({behavior:'smooth'});
        return;
      }
      const params = new URLSearchParams();
      if(q) params.set('search', q);
      if(goal) params.set('stream', goal);
      if(city) params.set('city', city);
      window.location.href = 'colleges.html?' + params.toString();
    };

    /* News Tabs */
    document.querySelectorAll('[data-news-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-news-tab]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected','true');
        const cat = tab.dataset.newsTab, grid = document.getElementById('newsGrid');
        if(!grid) return;
        const feature = grid.querySelector('.news-feature'), sideCards = grid.querySelectorAll('.news-small'), sideWrap = grid.querySelector('.news-side');
        if(feature){
          const cats = (feature.dataset.newsCat || '').split(' ');
          feature.style.display = (cat === 'all' || cats.includes(cat)) ? '' : 'none';
        }
        let visibleSide = 0;
        sideCards.forEach(card => {
          const cats = (card.dataset.newsCat || '').split(' ');
          const show = cat === 'all' || cats.includes(cat);
          card.style.display = show ? '' : 'none';
          if(show) visibleSide++;
        });
        if(sideWrap) sideWrap.style.display = visibleSide ? '' : 'none';
        grid.style.gridTemplateColumns = (feature && feature.style.display === 'none') || !visibleSide ? '1fr' : '';
      });
    });

    /* Home Enquiry Form */
    window.handleEnquiry = function(e){
      e.preventDefault();
      const form = e.target, name = form.querySelector('#enqName'), email = form.querySelector('#enqEmail'), interest = form.querySelector('#enqInterest');
      let ok = true;
      [name, email, interest].forEach(f => {
        const wrap = f.closest('.form-field');
        if(!f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value))){ wrap.classList.add('invalid'); ok = false; }
        else { wrap.classList.remove('invalid'); }
      });
      if(!ok) return;
      const status = document.getElementById('enquiryStatus');
      status.textContent = `Thanks, ${name.value.trim().split(' ')[0]} — an Admission-360 counselor will call you within 2 hours (${D.brand.phone}).`;
      status.classList.add('show');
      window.showToast('Counselling request received!');
      form.reset();
    };

    renderProgrammes(); renderHomeColleges(); renderRankings(); renderExams(); updateCompareTray();
    window.observeReveals();
  }

  /* ==================== 2. COLLEGES DIRECTORY & COMPARE ==================== */
  if(page === 'colleges'){
    const params = new URLSearchParams(window.location.search);
    const fSearch = document.getElementById('colSearch');
    const fCity = document.getElementById('colCity');
    const fStream = document.getElementById('colStream');
    const fType = document.getElementById('colType');
    const fDegree = document.getElementById('colDegree');
    const fFee = document.getElementById('colMaxFee');
    const fFeeLabel = document.getElementById('colMaxFeeVal');
    const grid = document.getElementById('collegeGrid');
    const countEl = document.getElementById('colCount');
    const compareSelected = [];

    if(params.get('search') || params.get('q')) fSearch.value = params.get('search') || params.get('q');
    if(params.get('city')) fCity.value = params.get('city');
    if(params.get('stream')) fStream.value = params.get('stream');
    if(params.get('type')) fType.value = params.get('type');

    function updateFeeLabel(){
      const v = parseInt(fFee.value, 10);
      fFeeLabel.textContent = v >= 2000000 ? 'Any (up to ₹20L)' : `Up to ₹${(v/100000).toFixed(1)}L`;
    }

    function applyFilters(){
      const q = fSearch.value.trim().toLowerCase();
      const city = fCity.value;
      const stream = fStream.value;
      const type = fType.value;
      const degree = fDegree.value;
      const maxFee = parseInt(fFee.value, 10);

      const items = D.colleges.filter(c => {
        if(q && !(`${c.name} ${c.city} ${c.state} ${c.stream} ${c.courses} ${c.exams}`.toLowerCase().includes(q))) return false;
        if(city && !(`${c.city} ${c.state}`.toLowerCase().includes(city.toLowerCase()))) return false;
        if(stream && !c.stream.toLowerCase().includes(stream.toLowerCase())) return false;
        if(type && c.type !== type) return false;
        if(degree && c.degree !== degree) return false;
        if(c.feeNum > maxFee) return false;
        return true;
      });

      countEl.textContent = `Showing ${items.length} of ${D.colleges.length} featured colleges (from 10,000+ indexed on Admission-360)`;
      grid.innerHTML = items.length
        ? items.map(c => renderCollegeCard(c, compareSelected.includes(c.id), true)).join('')
        : `<div class="review-empty" style="grid-column:1/-1"><h3>No colleges match those filters</h3><p>Try resetting filters or broadening your fee budget.</p><button class="btn btn-primary" id="resetCollegesEmpty">Reset filters</button></div>`;

      document.getElementById('resetCollegesEmpty')?.addEventListener('click', resetAll);
      grid.querySelectorAll('[data-compare-id]').forEach(cb => {
        cb.addEventListener('change', e => {
          const id = e.target.dataset.compareId;
          const lbl = e.target.closest('.compare-check');
          if(e.target.checked){
            if(compareSelected.length >= 3){ e.target.checked = false; window.showToast('You can compare up to 3 colleges at once.'); return; }
            compareSelected.push(id); lbl.classList.add('checked');
          } else {
            const idx = compareSelected.indexOf(id);
            if(idx > -1) compareSelected.splice(idx, 1);
            lbl.classList.remove('checked');
          }
          updateCompareTray();
        });
      });
      window.observeReveals(grid);
    }

    function updateCompareTray(){
      const tray = document.getElementById('compareTray');
      if(!tray) return;
      tray.querySelectorAll('.compare-slot').forEach((slot, i) => {
        const c = D.colleges.find(x => x.id === compareSelected[i]);
        if(c){
          slot.classList.add('filled');
          slot.innerHTML = `${c.short} · ${c.name}<button class="remove" data-remove-slot="${i}" aria-label="Remove">×</button>`;
        } else {
          slot.classList.remove('filled');
          slot.innerHTML = `<svg class="icon" viewBox="0 0 24 24"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg> Select a college above`;
        }
      });
      tray.querySelectorAll('[data-remove-slot]').forEach(btn => {
        btn.addEventListener('click', () => { compareSelected.splice(parseInt(btn.dataset.removeSlot,10), 1); updateCompareTray(); applyFilters(); });
      });
      const hint = document.getElementById('compareHint');
      if(hint){
        hint.style.color = '';
        hint.textContent = compareSelected.length === 0 ? 'Tick "Compare" on any college card above to populate this tray.' : `${compareSelected.length} of 3 selected. ${compareSelected.length >= 2 ? 'Click "Compare now" to view side by side.' : 'Select at least 2 to compare.'}`;
      }
    }

    window.renderComparison = function(){
      if(compareSelected.length < 2){
        const hint = document.getElementById('compareHint');
        if(hint){ hint.textContent = 'Please select at least 2 colleges above to compare side by side.'; hint.style.color = 'var(--sapphire-deep)'; }
        return;
      }
      const cols = compareSelected.map(id => D.colleges.find(c => c.id === id)).filter(Boolean);
      const wrap = document.getElementById('compareTableWrap'), table = document.getElementById('compareTable');
      table.querySelector('thead').innerHTML = `<tr><th>Attribute</th>${cols.map(c => `<th>${c.short}</th>`).join('')}</tr>`;
      table.querySelector('tbody').innerHTML = [
        ['Institution', ...cols.map(c => c.name)], ['City / State', ...cols.map(c => `${c.city}, ${c.state}`)],
        ['Stream', ...cols.map(c => c.stream)], ['Type', ...cols.map(c => c.type)],
        ['Courses', ...cols.map(c => c.courses)], ['Fees', ...cols.map(c => c.fees)], ['Accepted Exams', ...cols.map(c => c.exams)]
      ].map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
      wrap.classList.add('show');
      wrap.scrollIntoView({ behavior:'smooth', block:'nearest' });
    };

    function resetAll(){
      fSearch.value = ''; fCity.value = ''; fStream.value = ''; fType.value = ''; fDegree.value = ''; fFee.value = 2000000;
      updateFeeLabel(); applyFilters();
    }

    [fSearch, fCity, fStream, fType, fDegree].forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', applyFilters));
    fFee.addEventListener('input', () => { updateFeeLabel(); applyFilters(); });
    document.getElementById('resetColleges')?.addEventListener('click', resetAll);
    updateFeeLabel(); applyFilters(); updateCompareTray();
  }

  /* ==================== 3. COURSES PAGE ==================== */
  if(page === 'courses'){
    const params = new URLSearchParams(window.location.search);
    const search = document.getElementById('crsSearch');
    const goalSel = document.getElementById('crsGoal');
    const grid = document.getElementById('crsGrid');
    const onlineGrid = document.getElementById('crsOnlineGrid');
    let level = params.get('level') || 'all';

    if(params.get('q')) search.value = params.get('q');
    if(params.get('goal')) goalSel.value = params.get('goal');

    document.querySelectorAll('[data-crs-level]').forEach(t => {
      const active = t.dataset.crsLevel === level;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
      t.addEventListener('click', () => {
        document.querySelectorAll('[data-crs-level]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected','false'); });
        t.classList.add('active'); t.setAttribute('aria-selected','true');
        level = t.dataset.crsLevel;
        renderCourses();
      });
    });

    function renderCourses(){
      const q = search.value.trim().toLowerCase();
      const goal = goalSel.value;
      const items = D.programmes.filter(p => {
        if(level !== 'all' && p.level !== level) return false;
        if(goal && p.goal !== goal) return false;
        if(q && !(`${p.title} ${p.tags.join(' ')} ${p.goal}`.toLowerCase().includes(q))) return false;
        return true;
      });
      grid.innerHTML = items.length ? items.map(p => `
        <div class="programme-card">
          <div class="pc-head">
            <span class="icon-box ${p.colorClass}">${I[p.icon] || I.book}</span>
            <div style="flex:1;min-width:0"><h3>${p.title}</h3><span class="duration">${I.calendar} ${p.duration} · ${p.level}</span></div>
          </div>
          <div class="meta">${p.tags.map(t => `<span class="tag">${t}</span>`).join('')}<span class="tag">${p.goal}</span></div>
          <a href="colleges.html?search=${encodeURIComponent(p.title.split(' ')[0])}" class="link">Find colleges offering ${p.title} ${I.arrow}</a>
        </div>`).join('') : `<div class="review-empty" style="grid-column:1/-1"><h3>No matching courses</h3><p>Try clearing the search or level filter.</p></div>`;
    }

    if(onlineGrid){
      onlineGrid.innerHTML = D.onlineUniversities.slice(0, 6).map(u => `
        <article class="uni-partner-card reveal">
          <div class="up-head"><div><h3>${u.name}</h3><p style="font-size:.78rem;color:var(--muted);margin-top:3px">${u.city}</p></div><span class="badge badge-sage">${u.level}</span></div>
          <div class="up-meta"><span class="tag">${u.programs} Programs</span><span class="tag">${u.specs} Specializations</span>${u.courses.map(c => `<span class="tag">${c}</span>`).join('')}</div>
          <div class="up-foot"><span class="up-fee">Reg. ${u.fee}</span><button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Online Degree">Enquire</button></div>
        </article>`).join('');
    }
    search.addEventListener('input', renderCourses);
    goalSel.addEventListener('change', renderCourses);
    renderCourses();
    window.observeReveals();
  }

  /* ==================== 4. EXAMS & NEET CUTOFFS ==================== */
  if(page === 'exams' || page === 'neet'){
    const examCardsEl = document.getElementById('examsListGrid');
    if(examCardsEl){
      let exStream = 'All';
      function renderExamList(){
        const list = D.exams.filter(e => exStream === 'All' || e.stream.toLowerCase().includes(exStream.toLowerCase()));
        examCardsEl.innerHTML = list.map(e => `
          <div class="exam-card">
            <div class="exam-head"><h3>${I[e.icon] || I.book}${e.name}</h3><span class="badge badge-neutral">${e.stream}</span></div>
            <p class="exam-detail"><strong>${e.full}</strong></p>
            <div class="exam-footer"><span>${e.date}</span><a href="#" data-open-consult data-consult-topic="${e.stream}" data-consult-note="${e.name}">Get exam help ${I.arrow}</a></div>
          </div>`).join('');
      }
      document.querySelectorAll('[data-exam-stream]').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('[data-exam-stream]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
          tab.classList.add('active'); tab.setAttribute('aria-selected','true');
          exStream = tab.dataset.examStream;
          renderExamList();
        });
      });
      renderExamList();
    }

    const tbody = document.getElementById('neetBody');
    if(tbody){
      let scope = 'All India';
      const nSearch = document.getElementById('neetSearch');
      const nQuota = document.getElementById('neetQuota');
      const nCat = document.getElementById('neetCat');
      const nCount = document.getElementById('neetCount');

      document.querySelectorAll('[data-neet-scope]').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('[data-neet-scope]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
          tab.classList.add('active'); tab.setAttribute('aria-selected','true');
          scope = tab.dataset.neetScope;
          renderNeet();
        });
      });

      function renderNeet(){
        const q = nSearch.value.trim().toLowerCase();
        const quota = nQuota.value;
        const cat = nCat.value;
        const rows = D.neetCutoffs.filter(r => {
          if(scope !== 'All' && r.scope !== scope) return false;
          if(q && !r.institute.toLowerCase().includes(q)) return false;
          if(quota && r.quota !== quota) return false;
          if(cat && r.category !== cat) return false;
          return true;
        });
        nCount.textContent = `Showing ${rows.length} sample institute records (from 1,000+ MCC & State NEET database)`;
        tbody.innerHTML = rows.length ? rows.map(r => `
          <tr>
            <td><strong>${r.institute}</strong></td><td>${r.est}</td><td><span class="badge badge-sage">${r.quota}</span></td>
            <td>${r.course}</td><td>${r.category}</td><td>${r.r1}</td><td>${r.r2}</td><td>${r.r3}</td>
            <td><strong>${r.fees}</strong></td><td>${r.bond}</td><td>${r.stipend}</td>
          </tr>`).join('') : `<tr><td colspan="11" style="text-align:center;padding:28px;color:var(--muted)">No NEET cutoff records match your filter.</td></tr>`;
      }

      [nSearch, nQuota, nCat].forEach(el => el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', renderNeet));
      renderNeet();
    }
  }

  /* ==================== 5. ADMISSIONS & SERVICES ==================== */
  if(page === 'admissions' || page === 'services'){
    const govGrid = document.getElementById('govPricingGrid');
    const quotaGrid = document.getElementById('quotaGrid');
    const premGrid = document.getElementById('premiumPricingGrid');
    let govGroup = 'All';

    function renderGov(){
      if(!govGrid) return;
      const items = D.services.govPricing.filter(g => govGroup === 'All' || g.group === govGroup);
      govGrid.innerHTML = items.map(g => `
        <article class="pricing-card reveal">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <span class="badge badge-sage">${g.group}</span>
            <span class="pricing-price">${g.price}</span>
          </div>
          <h3>${g.title}</h3>
          <p>${g.desc}</p>
          <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="${g.group}" data-consult-note="${g.title}">Book Counselling Package</button>
        </article>`).join('');
      window.observeReveals(govGrid);
    }

    document.querySelectorAll('[data-gov-group]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-gov-group]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected','true');
        govGroup = tab.dataset.govGroup;
        renderGov();
      });
    });

    if(quotaGrid){
      quotaGrid.innerHTML = D.services.quotaStreams.map(q => `
        <article class="process-card reveal">
          <span class="badge badge-sky">${q.count}</span>
          <h3>${q.stream}</h3>
          <p>Seat matrix check, transparent fee negotiation &amp; direct institution liaison.</p>
          <button class="btn btn-secondary btn-sm" data-open-consult data-consult-topic="Management / NRI / LE Quota" data-consult-note="${q.stream} Quota">Check Quota Seats</button>
        </article>`).join('');
    }

    if(premGrid){
      premGrid.innerHTML = D.services.premiumPricing.map(p => `
        <article class="pricing-card reveal">
          <div class="pricing-price">${p.price} <small>${p.unit}</small></div>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <button class="btn btn-primary btn-sm btn-block" data-open-consult data-consult-topic="Premium Services" data-consult-note="${p.title}">Book ${p.title}</button>
        </article>`).join('');
    }
    renderGov();
    window.observeReveals();
  }

  /* ==================== 6. RANKINGS PAGE ==================== */
  if(page === 'rankings'){
    const selStream = document.getElementById('rkStream');
    const body = document.getElementById('rkBody');
    const caption = document.getElementById('rkCaption');
    function renderRk(){
      const st = selStream.value;
      const rows = D.rankingsByStream[st] || D.rankingsByStream.Engineering;
      caption.textContent = `NIRF 2025 — ${st} Category Rankings (${rows.length} listed)`;
      body.innerHTML = rows.map(r => `
        <tr>
          <td><span class="rank-num">#${r.rank}</span></td>
          <td><strong>${r.name}</strong></td>
          <td>${r.score.toFixed(2)}</td>
          <td>${r.loc}</td>
          <td><span class="badge badge-sage">${I.check}NIRF 2025</span></td>
        </tr>`).join('');
    }
    selStream.addEventListener('change', renderRk);
    renderRk();
  }

  /* ==================== 7. REVIEWS PAGE ==================== */
  if(page === 'reviews'){
    const grid = document.getElementById('reviewsGrid');
    let streamF = 'All';
    const customReviews = [];

    function renderReviews(){
      const all = [...customReviews, ...D.testimonials];
      const items = all.filter(t => streamF === 'All' || t.course.toLowerCase().includes(streamF.toLowerCase()));
      grid.innerHTML = items.map(t => {
        const ini = t.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
        return `
          <article class="testimonial-card reveal">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div class="t-stars" aria-label="5 out of 5 stars">★★★★★</div>
              <span class="badge ${t.pending ? 'badge-sample' : 'badge-sage'}">${t.pending ? 'Submitted (Pending Verification)' : 'Verified Student'}</span>
            </div>
            <p class="t-quote">“${t.quote}”</p>
            <div class="t-author"><div class="t-avatar">${ini}</div><div><strong>${t.name}</strong><span>${t.course}</span></div></div>
          </article>`;
      }).join('');
      window.observeReveals(grid);
    }

    document.querySelectorAll('[data-rev-filter]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-rev-filter]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected','true');
        streamF = tab.dataset.revFilter;
        renderReviews();
      });
    });

    document.getElementById('reviewForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('revName').value.trim();
      const course = document.getElementById('revCourse').value.trim();
      const quote = document.getElementById('revQuote').value.trim();
      if(!name || !course || !quote){ window.showToast('Please fill your name, college/course, and review.'); return; }
      customReviews.unshift({ name, course, quote, pending: true });
      e.target.reset();
      renderReviews();
      window.showToast('Thank you! Your review is added below for verification.');
    });
    renderReviews();
  }

  /* ==================== 8. LIVE FORMS (28 UNIVERSITIES) ==================== */
  if(page === 'live-forms'){
    const search = document.getElementById('lfSearch'), feeFilter = document.getElementById('lfFee'), grid = document.getElementById('lfGrid'), count = document.getElementById('lfCount');
    function renderForms(){
      const q = search.value.trim().toLowerCase(), ff = feeFilter.value;
      const items = D.liveForms.filter(u => (!q || `${u.name} ${u.city} ${u.streams}`.toLowerCase().includes(q)) && (ff !== 'priced' || u.feeVal > 0) && (ff !== 'under1500' || (u.feeVal > 0 && u.feeVal <= 1500)));
      count.textContent = `Showing ${items.length} of ${D.liveForms.length} live partner university forms`;
      grid.innerHTML = items.map(u => {
        const initials = u.name.replace(/[^A-Z]/g,'').slice(0,3) || u.name.slice(0,2).toUpperCase();
        return `
          <article class="uni-partner-card reveal">
            <div class="up-head"><div><h3>${u.name}</h3><p style="font-size:.78rem;color:var(--muted);margin-top:3px">${u.city}</p></div><div class="up-code">${initials}</div></div>
            <div class="up-meta"><span class="badge badge-success">Form Live 2026</span><span class="tag">${u.streams}</span></div>
            <div class="up-foot"><div><small style="display:block;font-size:.68rem;color:var(--muted);text-transform:uppercase">Application Fee</small><span class="up-fee">${u.fee}</span></div><button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Private University Direct Admission" data-consult-note="${u.name}">Apply with Guidance</button></div>
          </article>`;
      }).join('');
      window.observeReveals(grid);
    }
    search.addEventListener('input', renderForms); feeFilter.addEventListener('change', renderForms); renderForms();
  }

  /* ==================== 9. ONLINE DEGREES (17 UNIVERSITIES) ==================== */
  if(page === 'online-degrees'){
    const search = document.getElementById('odSearch'), level = document.getElementById('odLevel'), grid = document.getElementById('odGrid'), count = document.getElementById('odCount');
    function renderOnline(){
      const q = search.value.trim().toLowerCase(), lv = level.value;
      const items = D.onlineUniversities.filter(u => (!q || `${u.name} ${u.city} ${u.courses.join(' ')}`.toLowerCase().includes(q)) && (!lv || u.level.includes(lv)));
      count.textContent = `Showing ${items.length} of ${D.onlineUniversities.length} accredited online universities`;
      grid.innerHTML = items.map(u => `
        <article class="uni-partner-card reveal">
          <div class="up-head"><div><h3>${u.name}</h3><p style="font-size:.78rem;color:var(--muted);margin-top:3px">${u.city} · UGC-DEB Accredited</p></div><span class="badge badge-sage">${u.level}</span></div>
          <div class="up-meta"><span class="tag">${u.programs} Programs</span><span class="tag">${u.specs} Specializations</span>${u.courses.map(c => `<span class="tag">${c}</span>`).join('')}</div>
          <div class="up-foot"><div><small style="display:block;font-size:.68rem;color:var(--muted);text-transform:uppercase">Registration Fee</small><span class="up-fee">${u.fee}</span></div><button class="btn btn-primary btn-sm" data-open-consult data-consult-topic="Online Degree" data-consult-note="${u.name}">Enquire Now</button></div>
        </article>`).join('');
      window.observeReveals(grid);
    }
    search.addEventListener('input', renderOnline); level.addEventListener('change', renderOnline); renderOnline();
  }

  /* ==================== 10. STUDY ABROAD (28 DESTINATIONS) ==================== */
  if(page === 'study-abroad'){
    const featGrid = document.getElementById('saFeaturedGrid'), allWrap = document.getElementById('saAllRegions');
    let activeRegion = 'All';
    function renderAbroad(){
      const feat = D.studyAbroad.featured.filter(d => activeRegion === 'All' || d.region === activeRegion);
      featGrid.innerHTML = (feat.length ? feat : D.studyAbroad.featured).map(d => `
        <a href="#" class="dest-card reveal" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${d.name}">
          <img src="${d.img}" alt="${d.name}" loading="lazy" onerror="this.style.display='none'">
          <span class="badge badge-sky">${d.badge}</span>
          <div class="overlay"><h3>${d.name}</h3><p>${d.univs} · ${d.programs}</p><p style="color:var(--sky);font-weight:600">${d.highlight}</p></div>
        </a>`).join('');
      const list = D.studyAbroad.allRegions.filter(d => activeRegion === 'All' || d.region === activeRegion);
      allWrap.innerHTML = list.map(d => `<button class="country-chip" data-open-consult data-consult-topic="Study Abroad" data-consult-note="Study in ${d.name}">${d.name} <small style="color:var(--muted);font-weight:500">· ${d.region}</small></button>`).join('');
      window.observeReveals();
    }
    document.querySelectorAll('[data-sa-region]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-sa-region]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected','true');
        activeRegion = tab.dataset.saRegion; renderAbroad();
      });
    });
    renderAbroad();
  }

  /* ==================== 11. RESOURCES & BLOG READER ==================== */
  if(page === 'blog' || page === 'resources'){
    const grid = document.getElementById('blogGrid'), search = document.getElementById('blogSearch'), modal = document.getElementById('articleModal');
    let cat = 'All', lastBtn = null;
    function renderBlogs(){
      if(!grid) return;
      const q = (search?.value || '').trim().toLowerCase();
      const items = D.blogs.filter(b => (cat === 'All' || b.cat === cat) && (!q || `${b.title} ${b.summary} ${b.cat}`.toLowerCase().includes(q)));
      grid.innerHTML = items.length ? items.map(b => `
        <article class="blog-card reveal" id="${b.id}">
          <img src="${b.img}" alt="${b.title}" loading="lazy" onerror="this.style.display='none'">
          <div class="blog-body">
            <div class="blog-meta"><span class="badge badge-sage">${b.cat}</span><span>${b.date}</span><span>·</span><span>${b.read}</span></div>
            <h3>${b.title}</h3><p>${b.summary}</p>
            <button class="btn btn-primary btn-sm" data-read-blog="${b.id}">Read Full Guide ${I.arrow}</button>
          </div>
        </article>`).join('') : `<div class="review-empty" style="grid-column:1/-1"><h3>No matching articles</h3><p>Try another category or clear your search.</p></div>`;
      window.observeReveals(grid);
    }
    function openArticle(id){
      const b = D.blogs.find(x => x.id === id);
      if(!b || !modal) return;
      lastBtn = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      modal.querySelector('#artCat').textContent = b.cat;
      modal.querySelector('#artMeta').textContent = `${b.date} · ${b.read}`;
      modal.querySelector('#artTitle').textContent = b.title;
      modal.querySelector('#artBody').innerHTML = b.body;
      modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      modal.querySelector('[data-art-close]')?.focus();
    }
    function closeArticle(){
      if(!modal) return;
      if(modal.contains(document.activeElement)){ lastBtn?.focus(); if(modal.contains(document.activeElement)) document.activeElement?.blur?.(); }
      modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow = '';
    }
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-read-blog]'); if(btn) openArticle(btn.dataset.readBlog);
      if(e.target.closest('[data-art-close]')) closeArticle();
    });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && modal?.classList.contains('open')) closeArticle(); });
    document.querySelectorAll('[data-blog-cat]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-blog-cat]').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
        tab.classList.add('active'); tab.setAttribute('aria-selected','true');
        cat = tab.dataset.blogCat; renderBlogs();
      });
    });
    search?.addEventListener('input', renderBlogs);
    renderBlogs();
    if(window.location.hash){
      const hid = window.location.hash.slice(1);
      if(D.blogs.some(b => b.id === hid)) openArticle(hid);
    }
  }

  /* ==================== 12. ABOUT, CONTACT & LEGAL ==================== */
  if(page === 'about'){
    const tGrid = document.getElementById('teamGrid'), oGrid = document.getElementById('officeGrid');
    if(tGrid) tGrid.innerHTML = D.team.map(m => `<article class="team-card reveal"><div class="team-avatar">${m.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div><h3>${m.name}</h3><div class="team-role">${m.role}</div><p>${m.bio}</p></article>`).join('');
    if(oGrid) oGrid.innerHTML = D.brand.regionalOffices.map(o => `<article class="office-card reveal"><span class="badge badge-sage" style="width:fit-content">${o.badge}</span><h3>${o.city}</h3><p>${o.address}</p><p style="color:var(--sapphire-deep);font-weight:600;font-size:.8rem">${o.focus}</p></article>`).join('');
    window.observeReveals();
  }

  if(page === 'contact'){
    const oGrid = document.getElementById('contactOffices'), faqWrap = document.getElementById('faqWrap');
    if(oGrid) oGrid.innerHTML = D.brand.regionalOffices.map(o => `<article class="office-card reveal"><span class="badge badge-sage" style="width:fit-content">${o.badge}</span><h3>${o.city}</h3><p>${o.address}</p><p style="color:var(--sapphire-deep);font-weight:600;font-size:.8rem">${o.focus}</p></article>`).join('');
    if(faqWrap){
      faqWrap.innerHTML = D.faqs.map(f => `<div class="faq-item"><button class="faq-q" aria-expanded="false">${f.q}${I.chevDown}</button><div class="faq-a"><p>${f.a}</p></div></div>`).join('');
      faqWrap.querySelectorAll('.faq-q').forEach(btn => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.faq-item'), open = item.classList.toggle('open');
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          item.querySelector('.faq-a').style.maxHeight = open ? item.querySelector('.faq-a').scrollHeight + 'px' : null;
        });
      });
    }
    document.getElementById('contactForm')?.addEventListener('submit', e => {
      e.preventDefault();
      const form = e.target, name = form.querySelector('#ctName'), phone = form.querySelector('#ctPhone'), email = form.querySelector('#ctEmail'), topic = form.querySelector('#ctTopic');
      let ok = true;
      [name, phone, email, topic].forEach(f => {
        const wrap = f.closest('.form-field');
        const valid = f.id === 'ctEmail' ? /^\S+@\S+\.\S+$/.test(f.value) : (f.id === 'ctPhone' ? /^\d{10}$/.test(f.value.trim()) : !!f.value.trim());
        wrap.classList.toggle('invalid', !valid); if(!valid) ok = false;
      });
      if(!ok) return;
      const st = document.getElementById('contactStatus');
      st.textContent = `Thanks, ${name.value.trim().split(' ')[0]}! Our Noida/regional counseling desk will reach out on +91 ${phone.value.trim()} within 2 hours.`;
      st.classList.add('show'); window.showToast('Enquiry submitted — counselor callback queued!'); form.reset();
    });
    window.observeReveals();
  }

  if(page === 'legal'){
    const tabs = document.querySelectorAll('[data-legal-tab]'), panels = document.querySelectorAll('[data-legal-panel]');
    function activate(id){
      tabs.forEach(t => { const m = t.dataset.legalTab === id; t.classList.toggle('active', m); t.setAttribute('aria-selected', m ? 'true' : 'false'); });
      panels.forEach(p => { p.style.display = p.dataset.legalPanel === id ? '' : 'none'; });
    }
    tabs.forEach(t => t.addEventListener('click', () => { activate(t.dataset.legalTab); history.replaceState(null,'','#'+t.dataset.legalTab); }));
    const hash = window.location.hash.replace('#','');
    activate(['terms','privacy','cookies','disclaimer'].includes(hash) ? hash : 'terms');
  }
})();
