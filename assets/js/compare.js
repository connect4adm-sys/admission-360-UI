/* ============================================================
   ADMISSION-360 — UNIFIED COLLEGE & COURSE COMPARISON ENGINE
   - Persistent shortlist across all pages (localStorage, max 3, zero duplicates)
   - Global event delegation + bottom-left floating comparison dock
   - First-party API hydration (/api/public/compare) with static JSON fallback
   - 7-factor structured matrix, fee discrepancy & provenance checks,
     factor filters, differences toggle, intelligent summary & Help Me Choose
   ============================================================ */
(function () {
  if (window.A360_COMPARE) return;

  const D = window.A360_DATA || { colleges: [], rankingsByStream: {}, exams: [] };
  const STORAGE_KEY = 'a360_compare_ids_v1';
  const SAVED_KEY = 'a360_compare_saved_v1';
  const MAX_COMPARE = 3;
  const BASE = (typeof document !== 'undefined' && document.body?.dataset?.base) || '';
  const PAGE = (typeof document !== 'undefined' && document.body?.dataset?.page) || '';
  const VALID_MAP = new Map((D.colleges || []).map(c => [String(c.id).toLowerCase(), c]));

  const recordCache = new Map();
  let bundlePromise = null;

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  function comparePageHref(ids) {
    const baseHref = `${BASE}compare-colleges/`;
    return ids && ids.length ? `${baseHref}?ids=${ids.map(encodeURIComponent).join(',')}` : baseHref;
  }

  function sanitizeIds(list) {
    const out = [];
    const invalid = [];
    const seen = new Set();
    for (const raw of list || []) {
      const id = String(raw || '').trim().toLowerCase();
      if (!id) continue;
      if (seen.has(id)) continue;
      seen.add(id);
      if (VALID_MAP.has(id)) {
        if (out.length < MAX_COMPARE) out.push(id);
      } else {
        invalid.push(raw);
      }
    }
    return { valid: out, invalid };
  }

  function readStorageIds() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return sanitizeIds(raw).valid;
    } catch {
      return [];
    }
  }

  let selectedIds = readStorageIds();

  function writeStorageIds(next) {
    selectedIds = sanitizeIds(next).valid;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds)); } catch { }
    syncAllUi();
  }

  function hasId(id) {
    return selectedIds.includes(String(id || '').toLowerCase());
  }

  function addId(rawId) {
    const id = String(rawId || '').trim().toLowerCase();
    const col = VALID_MAP.get(id);
    if (!col) {
      toast('Selected college record is unavailable.');
      return false;
    }
    if (selectedIds.includes(id)) {
      toast(`${col.short} is already in your comparison list.`);
      return true;
    }
    if (selectedIds.length >= MAX_COMPARE) {
      toast(`Limit reached (${MAX_COMPARE} colleges max). Remove one to add ${col.short}.`);
      return false;
    }
    writeStorageIds([...selectedIds, id]);
    toast(`Added ${col.short} to comparison (${selectedIds.length}/${MAX_COMPARE}).`);
    window.A360_TRACK?.('compare_add', { id });
    return true;
  }

  function removeId(rawId) {
    const id = String(rawId || '').trim().toLowerCase();
    if (!selectedIds.includes(id)) return false;
    const col = VALID_MAP.get(id);
    writeStorageIds(selectedIds.filter(x => x !== id));
    if (col) toast(`Removed ${col.short} from comparison.`);
    return true;
  }

  function toggleId(rawId) {
    const id = String(rawId || '').trim().toLowerCase();
    return hasId(id) ? (removeId(id), false) : addId(id);
  }

  function clearAll() {
    writeStorageIds([]);
    const wrap = document.getElementById('compareTableWrap');
    if (wrap) wrap.classList.remove('show');
    toast('Comparison list cleared.');
  }

  function setAtSlot(slotIndex, rawId) {
    const id = String(rawId || '').trim().toLowerCase();
    const col = VALID_MAP.get(id);
    if (!col) {
      toast('Selected college record is unavailable.');
      return false;
    }
    const idx = Number(slotIndex);
    if (selectedIds.includes(id) && selectedIds[idx] !== id) {
      toast(`${col.short} is already in your comparison list.`);
      return false;
    }
    if (!Number.isNaN(idx) && idx >= 0 && idx < selectedIds.length) {
      if (selectedIds[idx] === id) return true;
      const next = [...selectedIds];
      next[idx] = id;
      writeStorageIds(next);
      toast(`Selected ${col.short} for comparison (${selectedIds.length}/${MAX_COMPARE}).`);
      window.A360_TRACK?.('compare_add', { id });
      return true;
    }
    return addId(id);
  }

  /* ==================== FLOATING INLINE SLOT PICKER ==================== */
  let activePickerSlotEl = null;
  let activePickerSlotIndex = -1;

  function ensureSlotPicker() {
    let picker = document.getElementById('a360SlotPicker');
    if (picker) return picker;
    picker = document.createElement('div');
    picker.id = 'a360SlotPicker';
    picker.className = 'a360-slot-picker';
    picker.hidden = true;
    picker.setAttribute('role', 'dialog');
    picker.setAttribute('aria-label', 'Select a college to compare');
    picker.innerHTML = `
      <div class="a360-slot-picker-head">
        <input type="search" id="a360SlotSearch" class="a360-slot-search" placeholder="Search college, city, stream..." autocomplete="off" aria-label="Search colleges">
        <button type="button" class="a360-slot-close" aria-label="Close college list">&times;</button>
      </div>
      <div class="a360-slot-picker-list" id="a360SlotList" role="listbox"></div>
    `;
    document.body.appendChild(picker);

    const searchInput = picker.querySelector('#a360SlotSearch');
    const closeBtn = picker.querySelector('.a360-slot-close');
    const listEl = picker.querySelector('#a360SlotList');

    searchInput?.addEventListener('input', () => {
      renderSlotPickerList(searchInput.value);
    });
    closeBtn?.addEventListener('click', () => closeSlotPicker(true));
    listEl?.addEventListener('click', e => {
      const opt = e.target.closest('[data-slot-pick-id]');
      if (!opt || opt.disabled) return;
      const pickId = opt.dataset.slotPickId;
      setAtSlot(activePickerSlotIndex, pickId);
      closeSlotPicker(true);
    });
    return picker;
  }

  function renderSlotPickerList(query) {
    const picker = ensureSlotPicker();
    const listEl = picker.querySelector('#a360SlotList');
    if (!listEl) return;
    const q = String(query || '').trim().toLowerCase();
    const currentId = (activePickerSlotIndex >= 0 && activePickerSlotIndex < selectedIds.length)
      ? selectedIds[activePickerSlotIndex]
      : '';
    const cols = (D.colleges || []).filter(c => {
      if (!q) return true;
      const hay = [c.name, c.short, c.city, c.state, c.stream, c.type, c.courses, c.exams].join(' ').toLowerCase();
      return hay.includes(q);
    });
    if (!cols.length) {
      listEl.innerHTML = '<div class="a360-slot-empty">No matching colleges found.</div>';
      return;
    }
    listEl.innerHTML = cols.map(c => {
      const id = String(c.id || '').toLowerCase();
      const isCurrent = id === currentId;
      const isPickedElsewhere = !isCurrent && selectedIds.includes(id);
      const badge = isCurrent ? 'Current' : (isPickedElsewhere ? 'Selected' : (c.fees || ''));
      return `<button type="button" class="a360-slot-option${isCurrent ? ' is-current' : ''}${isPickedElsewhere ? ' is-picked' : ''}" role="option" aria-selected="${isCurrent ? 'true' : 'false'}" data-slot-pick-id="${esc(c.id)}"${isPickedElsewhere ? ' disabled' : ''}><span class="a360-slot-option-main"><strong>${esc(c.name)}</strong><span class="a360-slot-option-meta">${esc(c.city)} · ${esc(c.stream)} · ${esc(c.type)}</span></span>${badge ? `<span class="a360-slot-option-tag">${esc(badge)}</span>` : ''}</button>`;
    }).join('');
  }

  function positionSlotPicker(slotEl) {
    const picker = ensureSlotPicker();
    if (!slotEl || picker.hidden) return;
    const rect = slotEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobileBar = document.getElementById('mobileCtaBar');
    const mobileBarRect = (mobileBar && getComputedStyle(mobileBar).display !== 'none')
      ? mobileBar.getBoundingClientRect()
      : null;
    const bottomSafe = mobileBarRect ? Math.max(12, vh - mobileBarRect.top + 8) : 12;
    const desiredMin = vw >= 640 ? 340 : 280;
    const width = Math.min(Math.max(rect.width, desiredMin), Math.max(200, vw - 16));
    const left = Math.max(8, Math.min(rect.left, vw - width - 8));
    const availBelow = vh - bottomSafe - rect.bottom - 6;
    const availAbove = rect.top - 12;
    const openBelow = availBelow >= 210 || availBelow >= availAbove;
    const maxHeight = Math.max(120, Math.min(340, openBelow ? availBelow : availAbove));

    picker.style.width = `${Math.round(width)}px`;
    picker.style.left = `${Math.round(left)}px`;
    picker.style.maxHeight = `${Math.round(maxHeight)}px`;

    if (openBelow) {
      picker.style.top = `${Math.round(Math.max(8, rect.bottom + 6))}px`;
      picker.style.bottom = 'auto';
    } else {
      picker.style.top = 'auto';
      picker.style.bottom = `${Math.round(Math.max(bottomSafe, vh - rect.top + 6))}px`;
    }
  }

  function closeSlotPicker(restoreFocus) {
    const picker = document.getElementById('a360SlotPicker');
    if (picker) picker.hidden = true;
    const prevSlot = activePickerSlotEl;
    document.querySelectorAll('.compare-slot').forEach(el => {
      el.classList.remove('is-picker-open');
      el.setAttribute('aria-expanded', 'false');
    });
    activePickerSlotEl = null;
    activePickerSlotIndex = -1;
    if (restoreFocus && prevSlot && prevSlot.isConnected) {
      prevSlot.focus({ preventScroll: true });
    }
  }

  function openSlotPicker(slotEl) {
    if (!slotEl) return;
    const picker = ensureSlotPicker();
    const slotIdx = Number(slotEl.dataset.slot);
    if (!picker.hidden && activePickerSlotEl === slotEl) {
      closeSlotPicker(false);
      return;
    }
    closeSlotPicker(false);
    activePickerSlotEl = slotEl;
    activePickerSlotIndex = Number.isNaN(slotIdx) ? -1 : slotIdx;

    slotEl.classList.add('is-picker-open');
    slotEl.setAttribute('aria-expanded', 'true');

    const searchInput = picker.querySelector('#a360SlotSearch');
    if (searchInput) searchInput.value = '';
    renderSlotPickerList('');

    picker.hidden = false;
    positionSlotPicker(slotEl);

    if (searchInput && window.innerWidth >= 640) {
      searchInput.focus({ preventScroll: true });
    }
  }

  /* ==================== BASIC RECORD NORMALIZER (CLIENT FALLBACK) ==================== */
  function buildFallbackRecord(c) {
    const isTotalSubsidized = /total/i.test(c.fees) && c.id === 'aiimsd';
    const isInclusiveResidential = /inclusive of tuition, facilities & mandatory campus housing/i.test(c.fees);
    const feeBasis = isTotalSubsidized
      ? 'total_subsidized_course'
      : (isInclusiveResidential ? 'annual_inclusive_residential' : 'annual_tuition');

    const nirfRanks = [];
    for (const [category, rows] of Object.entries(D.rankingsByStream || {})) {
      const m = (rows || []).find(r => r.id === c.id);
      if (m) nirfRanks.push({ category, rank: m.rank, score: typeof m.score === 'number' ? m.score : null, scoreText: m.scoreText || '', year: 2025, sourceUrl: 'https://www.nirfindia.org/' });
    }

    const matchedExams = (D.exams || [])
      .filter(ex => c.exams.toLowerCase().includes(ex.name.split(/\s+/)[0].toLowerCase()) || c.exams.toLowerCase().includes(ex.id.toLowerCase()))
      .map(ex => ({ name: ex.name, calendarNote: ex.date, officialUrl: ex.officialUrl }));

    return {
      id: c.id,
      slug: c.slug || '',
      profileUrl: c.slug ? `colleges/${c.slug}/` : '',
      basic: {
        name: c.name,
        short: c.short,
        type: c.type,
        city: c.city,
        state: c.state,
        regionCluster: c.regionCluster || c.state,
        est: c.est || null,
        affiliation: /deemed|autonomous/i.test(c.type) ? `${c.type} University (Degree-awarding)` : (String(c.accreditation || '').match(/[^·]*affiliated[^·]*/i)?.[0]?.trim() || 'Statutory / University Governance'),
        officialUrl: c.officialUrl,
        admissionsUrl: c.admissionsUrl || c.officialUrl,
        campusSummary: `${c.type} institution in ${c.city}, ${c.state} covering ${c.courses}. Detailed campus facility breakdown unavailable offline — check official website.`
      },
      programmes: {
        stream: c.stream,
        degreeLevel: c.degree,
        catalogueSummary: c.courses,
        mode: 'Full-Time On-Campus (check prospectus for specific specializations)',
        structured: null,
        distinctionNote: ''
      },
      fees: {
        annualDisplay: c.fees,
        totalDisplay: c.totalFee || 'Information currently unavailable — verify on official portal.',
        feeNum: typeof c.feeNum === 'number' ? c.feeNum : null,
        feeBasis,
        hostelAndEscalationNote: isInclusiveResidential ? 'Includes mandatory campus housing/meals per published schedule.' : 'Hostel, mess & escalation charges are billed separately — confirm exact schedule on official portal.',
        scholarshipNote: 'Check Central NSP / State schemes and institutional merit waivers on official portal.',
        discrepancyNote: ''
      },
      accreditation: {
        summary: c.accreditation || 'Verify UGC/AICTE/statutory recognition on official portals',
        ugcStatus: 'Verify active status on ugc.gov.in',
        aicteStatus: /aicte/i.test(c.accreditation || '') ? 'AICTE approval noted' : 'Verify applicability on aicte-india.org',
        naacStatus: (c.accreditation || '').match(/NAAC[^·]*/i)?.[0]?.trim() || 'Check NAAC cycle on naac.gov.in',
        councilApproval: /medical/i.test(c.stream) ? 'Check NMC seat matrix' : (/law/i.test(c.stream) ? 'Check BCI approval' : 'Standard statutory purview'),
        nirf2025Display: c.nirf2025 || 'Information currently unavailable',
        nirfRanks
      },
      placements: {
        placementRatePct: null,
        medianSalaryLpa: null,
        averageSalaryLpa: null,
        highestSalaryLpa: null,
        topRecruiters: null,
        internshipNote: null,
        reportYear: null,
        statusNote: 'Audited placement %, median salary & batch counts are not stored locally to prevent unverified claims — inspect official NIRF PDFs (nirfindia.org).'
      },
      infrastructure: {
        campusSummary: null,
        labsAndLibrary: null,
        hostelAvailability: null,
        sportsAndSupport: null,
        statusNote: 'Verified itemized infrastructure details currently unavailable — check official institutional portal.'
      },
      admissions: {
        acceptedExams: c.exams,
        examCalendars: matchedExams,
        admissionSteps: null,
        verificationChecks: ['Verify current-session fee structure, statutory approval, and NIRF data directly on official portals.'],
        deadlineNote: 'Confirm institutional round deadlines directly on the university admissions portal.'
      },
      provenance: {
        verificationStatus: c.verificationStatus || 'REQUIRES OFFICIAL VERIFICATION',
        sourceUrl: c.sourceUrl || c.officialUrl,
        lastVerified: c.lastVerified || 'December 2026',
        academicCycle: '2026–27 (Indicative)'
      }
    };
  }

  async function loadCompareRecords(ids) {
    const clean = sanitizeIds(ids).valid;
    if (!clean.length) return { records: [], apiWarning: '' };

    const missing = clean.filter(id => !recordCache.has(id));
    let apiWarning = '';

    if (missing.length) {
      const canHitApi = location.protocol !== 'file:' && !location.hostname.endsWith('.github.io');
      let apiOk = false;

      if (canHitApi) {
        try {
          const res = await fetch(`/api/public/compare?ids=${missing.map(encodeURIComponent).join(',')}`, { cache: 'default' });
          if (res.ok) {
            const payload = await res.json();
            if (payload && Array.isArray(payload.colleges)) {
              payload.colleges.forEach(r => { if (r?.id) recordCache.set(r.id, r); });
              apiOk = true;
            }
          }
        } catch { }
      }

      if (!apiOk) {
        if (!bundlePromise) {
          bundlePromise = fetch(`${BASE}assets/data/compare-profiles.json`, { cache: 'default' })
            .then(r => (r.ok ? r.json() : null))
            .catch(() => null);
        }
        const jsonBundle = await bundlePromise;
        if (jsonBundle && Array.isArray(jsonBundle.colleges)) {
          jsonBundle.colleges.forEach(r => { if (r?.id) recordCache.set(r.id, r); });
          if (canHitApi) apiWarning = 'Live comparison API unavailable — loaded verified static snapshot.';
        } else {
          apiWarning = 'Detailed dataset unavailable — showing core verified college summary fields.';
        }
      }

      for (const id of missing) {
        if (!recordCache.has(id) && VALID_MAP.has(id)) {
          recordCache.set(id, buildFallbackRecord(VALID_MAP.get(id)));
        }
      }
    }

    return {
      records: clean.map(id => recordCache.get(id)).filter(Boolean),
      apiWarning
    };
  }

  /* ==================== PERSISTENT FLOATING TRAY & INLINE TRAY ==================== */
  function ensureFloatingDock() {
    if (PAGE === 'compare') return;
    let dock = document.getElementById('a360CompareDock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'a360CompareDock';
      dock.className = 'a360-compare-dock';
      dock.setAttribute('role', 'region');
      dock.setAttribute('aria-label', 'Selected Colleges Comparison Tray');
      dock.hidden = true;
      document.body.appendChild(dock);
    }

    const cols = selectedIds.map(id => VALID_MAP.get(id)).filter(Boolean);
    if (!cols.length) {
      dock.hidden = true;
      dock.innerHTML = '';
      return;
    }

    dock.hidden = false;
    dock.innerHTML = `
      <div class="a360-dock-head">
        <strong>Compare List (${cols.length}/${MAX_COMPARE})</strong>
        <button type="button" class="a360-dock-clear" data-cmp-clear-all aria-label="Clear all compared colleges">Clear All</button>
      </div>
      <div class="a360-dock-chips">
        ${cols.map(c => `<span class="a360-dock-chip"><span>${esc(c.short)}</span><button type="button" data-cmp-remove="${esc(c.id)}" aria-label="Remove ${esc(c.name)}">&times;</button></span>`).join('')}
      </div>
      <div class="a360-dock-actions">
        <a href="${esc(comparePageHref(selectedIds))}" class="btn btn-primary btn-sm a360-dock-go">${cols.length >= 2 ? `Compare Side by Side (${cols.length}) →` : `Open Compare & Pick Peer →`}</a>
      </div>
    `;
  }

  function syncCardControls() {
    document.querySelectorAll('[data-compare-id]').forEach(cb => {
      const checked = hasId(cb.dataset.compareId);
      if (cb.checked !== checked) cb.checked = checked;
      cb.closest('.compare-check')?.classList.toggle('checked', checked);
    });

    document.querySelectorAll('[data-compare-toggle]').forEach(btn => {
      const id = btn.dataset.compareToggle;
      const active = hasId(id);
      const col = VALID_MAP.get(String(id || '').toLowerCase());
      btn.classList.toggle('is-compared', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.textContent = active
        ? `✓ In Compare (${selectedIds.length}/${MAX_COMPARE})`
        : `+ Add ${col?.short || 'College'} to Compare`;
    });
  }

  function syncInlineTray() {
    const tray = document.getElementById('compareTray');
    if (!tray) return;
    const clearBtn = document.getElementById('clearCompareBtn');
    const openBtn = document.getElementById('openComparePageBtn');
    if (clearBtn) clearBtn.hidden = selectedIds.length === 0;
    if (openBtn) openBtn.href = comparePageHref(selectedIds);

    tray.querySelectorAll('.compare-slot').forEach((slot, i) => {
      slot.dataset.slot = String(i);
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.setAttribute('aria-haspopup', 'listbox');
      const isOpen = activePickerSlotEl === slot && !document.getElementById('a360SlotPicker')?.hidden;
      slot.classList.toggle('is-picker-open', Boolean(isOpen));
      slot.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      const c = VALID_MAP.get(selectedIds[i]);
      if (c) {
        slot.classList.add('filled');
        slot.innerHTML = `${esc(c.short)} · ${esc(c.name)} <button type="button" class="remove" data-cmp-remove="${esc(c.id)}" aria-label="Remove ${esc(c.name)}">×</button>`;
      } else {
        slot.classList.remove('filled');
        slot.innerHTML = `<svg class="icon" viewBox="0 0 24 24"><line x1="12" x2="12" y1="5" y2="19"/><line x1="5" x2="19" y1="12" y2="12"/></svg> Select a College`;
      }
    });

    const hint = document.getElementById('compareHint');
    if (hint) {
      hint.style.color = '';
      hint.textContent = selectedIds.length === 0
        ? 'Click "Select a College" above, tick "Compare" on any college card, or open our full Compare Colleges tool.'
        : `${selectedIds.length} of ${MAX_COMPARE} selected (${selectedIds.map(id => VALID_MAP.get(id)?.short).filter(Boolean).join(', ')}). ${selectedIds.length >= 2 ? 'Click "Compare now" or open the standalone comparison workspace.' : 'Select at least 1 more college to compare.'}`;
    }
  }

  function syncAllUi() {
    syncCardControls();
    syncInlineTray();
    ensureFloatingDock();
  }

  window.renderComparison = async function () {
    if (selectedIds.length < 2) {
      const hint = document.getElementById('compareHint');
      if (hint) {
        hint.textContent = 'Please select at least 2 colleges above to compare side by side.';
        hint.style.color = 'var(--sapphire-deep)';
      }
      toast('Select at least 2 colleges to compare.');
      return;
    }
    const wrap = document.getElementById('compareTableWrap');
    const table = document.getElementById('compareTable');
    if (!wrap || !table) {
      window.location.href = comparePageHref(selectedIds);
      return;
    }

    const { records } = await loadCompareRecords(selectedIds);
    table.querySelector('thead').innerHTML = `<tr><th>Comparison Factor</th>${records.map(r => `<th>${esc(r.basic.short)} <small style="display:block;font-weight:500;opacity:.8">${esc(r.basic.city)}</small></th>`).join('')}</tr>`;
    table.querySelector('tbody').innerHTML = [
      ['Institution', ...records.map(r => r.profileUrl ? `<a href="${esc(BASE + r.profileUrl)}" style="color:var(--sapphire-deep);text-decoration:underline;font-weight:700">${esc(r.basic.name)}</a>` : `<strong>${esc(r.basic.name)}</strong>`)],
      ['Location & Type', ...records.map(r => `${esc(r.basic.city)}, ${esc(r.basic.state)} · ${esc(r.basic.type)} (Est. ${esc(r.basic.est || 'N/A')})`)],
      ['Programmes & Level', ...records.map(r => `${esc(r.programmes.catalogueSummary)} (${esc(r.programmes.degreeLevel)})`)],
      ['Fees & Basis', ...records.map(r => `<strong>${esc(r.fees.annualDisplay)}</strong><br><small class="muted">${esc(r.fees.totalDisplay)}</small>`)],
      ['Accepted Exams', ...records.map(r => esc(r.admissions.acceptedExams))],
      ['NIRF 2025 Status', ...records.map(r => esc(r.accreditation.nirf2025Display))],
      ['Statutory Approvals', ...records.map(r => esc(r.accreditation.summary))],
      ['Placements (Verified)', ...records.map(() => '<span class="cmp-unavail">Information currently unavailable — inspect NIRF PDF</span>')],
      ['Full Analysis', ...records.map(r => `<a href="${esc(comparePageHref(selectedIds))}" class="btn btn-secondary btn-sm">Open 7-Factor Breakdown →</a>`)]
    ].map(row => `<tr><td>${row[0]}</td>${row.slice(1).map(v => `<td>${v}</td>`).join('')}</tr>`).join('');

    wrap.classList.add('show');
    wrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.A360_TRACK?.('compare_run', { ids: selectedIds.join(',') });
  };

  /* Global event delegation across all pages */
  document.addEventListener('change', e => {
    const cb = e.target.closest('[data-compare-id]');
    if (!cb) return;
    const id = cb.dataset.compareId;
    if (cb.checked) {
      if (!addId(id)) cb.checked = false;
    } else {
      removeId(id);
    }
  });

  document.addEventListener('click', e => {
    const tBtn = e.target.closest('[data-compare-toggle]');
    if (tBtn) {
      toggleId(tBtn.dataset.compareToggle);
      return;
    }
    const rm = e.target.closest('[data-cmp-remove]');
    if (rm) {
      removeId(rm.dataset.cmpRemove);
      return;
    }
    if (e.target.closest('[data-cmp-clear-all]') || e.target.closest('#clearCompareBtn')) {
      clearAll();
      return;
    }
    const slotEl = e.target.closest('.compare-slot');
    if (slotEl) {
      openSlotPicker(slotEl);
      return;
    }
    const picker = document.getElementById('a360SlotPicker');
    if (picker && !picker.hidden && !e.target.closest('#a360SlotPicker')) {
      closeSlotPicker(false);
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const picker = document.getElementById('a360SlotPicker');
      if (picker && !picker.hidden) {
        closeSlotPicker(true);
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('compare-slot')) {
      e.preventDefault();
      openSlotPicker(e.target);
    }
  });

  window.addEventListener('resize', () => {
    const picker = document.getElementById('a360SlotPicker');
    if (picker && !picker.hidden && activePickerSlotEl) {
      positionSlotPicker(activePickerSlotEl);
    }
  });

  window.addEventListener('scroll', e => {
    const picker = document.getElementById('a360SlotPicker');
    if (!picker || picker.hidden || !activePickerSlotEl) return;
    if (e.target && e.target.closest && e.target.closest('#a360SlotPicker')) return;
    const rect = activePickerSlotEl.getBoundingClientRect();
    if (!activePickerSlotEl.isConnected || rect.bottom < 0 || rect.top > window.innerHeight) {
      closeSlotPicker(false);
    } else {
      positionSlotPicker(activePickerSlotEl);
    }
  }, true);

  window.addEventListener('storage', e => {
    if (e.key === STORAGE_KEY) {
      selectedIds = readStorageIds();
      syncAllUi();
    }
  });

  /* ==================== DEDICATED COMPARE COLLEGES PAGE ==================== */
  function initComparePage() {
    if (PAGE !== 'compare') return;
    const s1 = document.getElementById('cmp1');
    const s2 = document.getElementById('cmp2');
    const s3 = document.getElementById('cmp3');
    const table = document.getElementById('cmpFullTable');
    const alertBar = document.getElementById('cmpAlertBar');
    const slotsCardsEl = document.getElementById('cmpSlotsCards');
    const intelEl = document.getElementById('cmpIntelligencePanel');
    const shareNote = document.getElementById('cmpShareUrl');
    const searchInput = document.getElementById('cmpSearchFilter');
    const diffChk = document.getElementById('cmpDiffOnlyChk');
    const savedBar = document.getElementById('cmpSavedBar');

    if (!s1 || !s2 || !s3 || !table) return;

    let activeFactor = 'all';
    let diffOnly = false;
    let activePriority = 'balanced';
    let lastLoadedRecords = [];
    let invalidUrlIds = [];

    function renderSelectOptions(filterText = '') {
      const q = filterText.trim().toLowerCase();
      const filtered = D.colleges.filter(c => !q || `${c.name} ${c.short} ${c.city} ${c.state} ${c.stream} ${c.courses} ${c.exams}`.toLowerCase().includes(q));
      [s1, s2, s3].forEach((sel, idx) => {
        const curVal = selectedIds[idx] || '';
        const list = [...filtered];
        if (curVal && !list.some(x => x.id === curVal) && VALID_MAP.has(curVal)) {
          list.unshift(VALID_MAP.get(curVal));
        }
        sel.innerHTML = '<option value="">Choose college...</option>' +
          list.map(c => `<option value="${esc(c.id)}">${esc(c.name)} (${esc(c.city)} · ${esc(c.stream)})</option>`).join('');
        sel.value = curVal;
      });
    }

    function syncUrl(ids, usePush = false) {
      const nextUrl = ids.length ? `${window.location.pathname}?ids=${ids.join(',')}` : window.location.pathname;
      const fn = usePush ? 'pushState' : 'replaceState';
      try {
        history[fn]({ cmpIds: ids }, '', nextUrl);
      } catch { }
      if (shareNote) {
        shareNote.textContent = ids.length
          ? `Shareable comparison link: ${window.location.origin}${nextUrl}`
          : 'Select 2 or 3 institutions to generate a shareable link.';
      }
    }

    function applyInitialSelection() {
      const params = new URLSearchParams(window.location.search);
      const rawParam = params.get('ids');
      if (rawParam !== null) {
        const parsed = sanitizeIds(rawParam.split(','));
        invalidUrlIds = parsed.invalid;
        selectedIds = parsed.valid;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds)); } catch { }
      } else if (selectedIds.length === 0) {
        selectedIds = sanitizeIds(['abes', 'bennett', 'graphicera']).valid;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds)); } catch { }
      }
    }

    function loadSavedListUi() {
      if (!savedBar) return;
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'); } catch { saved = []; }
      if (!Array.isArray(saved) || !saved.length) {
        savedBar.hidden = true;
        savedBar.innerHTML = '';
        return;
      }
      savedBar.hidden = false;
      savedBar.innerHTML = `
        <span style="font-size:.76rem;font-weight:800;color:var(--muted);text-transform:uppercase">Saved Comparisons:</span>
        ${saved.map((item, idx) => `<span class="cmp-saved-chip"><button type="button" class="link-btn" data-load-saved="${idx}">${esc(item.label)}</button><button type="button" data-del-saved="${idx}" aria-label="Delete saved comparison">&times;</button></span>`).join('')}
      `;
    }

    function showBanner(msgs, tone = 'warn') {
      if (!alertBar) return;
      if (!msgs.length) {
        alertBar.hidden = true;
        alertBar.innerHTML = '';
        return;
      }
      alertBar.hidden = false;
      alertBar.className = `cmp-alert cmp-alert-${tone}`;
      alertBar.innerHTML = msgs.map(m => `<div>${esc(m)}</div>`).join('');
    }

    function renderSlotCards(records) {
      if (!slotsCardsEl) return;
      slotsCardsEl.innerHTML = [0, 1, 2].map(idx => {
        const r = records[idx];
        if (!r) {
          return `<div class="cmp-slot-card empty"><span>Slot ${idx + 1} ${idx === 2 ? '(Optional)' : ''}</span><p>Choose an institution above to compare.</p></div>`;
        }
        return `
          <div class="cmp-slot-card filled">
            <div class="cmp-slot-top">
              <span class="badge badge-sage">${esc(r.basic.type)}</span>
              <button type="button" class="cmp-slot-rm" data-cmp-slot-remove="${esc(r.id)}" aria-label="Remove ${esc(r.basic.name)}">&times;</button>
            </div>
            <strong>${r.profileUrl ? `<a href="${esc(BASE + r.profileUrl)}">${esc(r.basic.name)}</a>` : esc(r.basic.name)}</strong>
            <small>${esc(r.basic.city)}, ${esc(r.basic.state)} · ${esc(r.programmes.stream)}</small>
            <div class="cmp-slot-fee">${esc(r.fees.annualDisplay)}</div>
          </div>
        `;
      }).join('');
    }

    function unavail(msg = 'Information currently unavailable') {
      return `<span class="cmp-unavail">${esc(msg)}</span>`;
    }

    function formatProgrammes(r) {
      if (Array.isArray(r.programmes.structured) && r.programmes.structured.length) {
        return `<ul class="cmp-cell-list">${r.programmes.structured.map(p => `<li><strong>${esc(p[0])}</strong> <small>(${esc(p[1])})</small><br><small class="muted">Eligibility: ${esc(p[2])} · Route: ${esc(p[3])}</small></li>`).join('')}</ul>`;
      }
      return `<strong>${esc(r.programmes.catalogueSummary)}</strong><br><small class="muted">${esc(r.programmes.degreeLevel)} · Verify specializations on official portal</small>`;
    }

    function formatNirfRanks(r) {
      if (!r.accreditation.nirfRanks || !r.accreditation.nirfRanks.length) {
        return esc(r.accreditation.nirf2025Display);
      }
      return `<ul class="cmp-cell-list">${r.accreditation.nirfRanks.map(nr => `<li><strong>#${nr.rank}</strong> in ${esc(nr.category)} (NIRF ${nr.year}${nr.score ? `, score ${nr.score}` : ''})</li>`).join('')}</ul>`;
    }

    function buildRows(records) {
      return [
        { section: 'A. Basic Information', factor: 'basic', isHeader: true },
        { factor: 'basic', label: 'Institution Name & Short Code', vals: records.map(r => `${esc(r.basic.name)} (${esc(r.basic.short)})`), rawVals: records.map(r => r.basic.name), html: records.map(r => (r.profileUrl ? `<a href="${esc(BASE + r.profileUrl)}" style="font-weight:800;color:var(--sapphire-deep);text-decoration:underline">${esc(r.basic.name)}</a>` : `<strong>${esc(r.basic.name)}</strong>`) + ` <small class="muted">(${esc(r.basic.short)})</small>`) },
        { factor: 'basic', label: 'Institution Type', rawVals: records.map(r => r.basic.type) },
        { factor: 'location', label: 'Location (City / State)', rawVals: records.map(r => `${r.basic.city}, ${r.basic.state}`) },
        { factor: 'basic', label: 'Establishment Year', rawVals: records.map(r => (r.basic.est ? String(r.basic.est) : 'Information currently unavailable')), html: records.map(r => r.basic.est ? esc(String(r.basic.est)) : unavail()) },
        { factor: 'basic', label: 'Affiliation / Governance', rawVals: records.map(r => r.basic.affiliation) },
        { factor: 'basic', label: 'Campus & Profile Overview', rawVals: records.map(r => r.basic.campusSummary), html: records.map(r => `<small>${esc(r.basic.campusSummary)}</small>`) },
        { factor: 'basic', label: 'Official Portal', rawVals: records.map(r => r.basic.officialUrl), html: records.map(r => `<a href="${esc(r.basic.officialUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--sapphire-deep);font-weight:700;text-decoration:underline">${esc(r.basic.officialUrl)} ↗</a>`) },

        { section: 'B. Courses & Programmes', factor: 'courses', isHeader: true },
        { factor: 'courses', label: 'Primary Academic Stream', rawVals: records.map(r => r.programmes.stream) },
        { factor: 'courses', label: 'Degree Level & Mode', rawVals: records.map(r => `${r.programmes.degreeLevel} · ${r.programmes.mode}`) },
        { factor: 'courses', label: 'Programmes, Duration & Specialisations', rawVals: records.map(r => Array.isArray(r.programmes.structured) ? r.programmes.structured.map(x => `${x[0]} (${x[1]})`).join('; ') : r.programmes.catalogueSummary), html: records.map(formatProgrammes) },
        { factor: 'courses', label: 'Programme & Campus Distinction', rawVals: records.map(r => r.programmes.distinctionNote || 'Verify campus-specific intake on portal'), html: records.map(r => r.programmes.distinctionNote ? `<small>${esc(r.programmes.distinctionNote)}</small>` : '<small class="muted">Confirm programme availability on target campus portal</small>') },

        { section: 'C. Fees & Affordability', factor: 'fees', isHeader: true },
        { factor: 'fees', label: 'Published Fee Benchmark', rawVals: records.map(r => `${r.fees.annualDisplay} [${r.fees.feeBasis}]`), html: records.map(r => {
          const basisLabel = r.fees.feeBasis === 'total_subsidized_course'
            ? 'Total Subsidized Full-Course Fee'
            : (r.fees.feeBasis === 'annual_inclusive_residential' ? 'Annual Fee (Incl. Mandatory Housing/Meals)' : 'Indicative Annual Tuition');
          const disc = r.fees.discrepancyNote ? `<div class="cmp-flag">⚠ ${esc(r.fees.discrepancyNote)}</div>` : '';
          const calcBtn = (r.fees.feeNum && r.fees.feeNum >= 20000) ? `<div style="margin-top:6px"><button type="button" class="link-btn" data-fill-calc="${r.fees.feeNum}" data-fill-years="${/MBA|PGDM|PG/i.test(r.programmes.degreeLevel) ? 2 : (/Medical|MBBS/i.test(r.programmes.stream) ? 4.5 : 4)}">Use in 4-Yr Cost Calculator ↓</button></div>` : '';
          return `<span class="cmp-basis-badge">${esc(basisLabel)}</span><br><strong>${esc(r.fees.annualDisplay)}</strong>${disc}${calcBtn}`;
        }) },
        { factor: 'fees', label: 'Multi-Year Total Programme Fees', rawVals: records.map(r => r.fees.totalDisplay), html: records.map(r => r.fees.totalDisplay ? esc(r.fees.totalDisplay) : unavail()) },
        { factor: 'fees', label: 'Hostel, Mess & Escalation Notes', rawVals: records.map(r => r.fees.hostelAndEscalationNote), html: records.map(r => `<small>${esc(r.fees.hostelAndEscalationNote)}</small>`) },
        { factor: 'fees', label: 'Scholarship & Aid Availability', rawVals: records.map(r => r.fees.scholarshipNote), html: records.map(r => `<small>${esc(r.fees.scholarshipNote)}</small>`) },

        { section: 'D. Accreditation & Recognition', factor: 'accreditation', isHeader: true },
        { factor: 'accreditation', label: 'UGC Status', rawVals: records.map(r => r.accreditation.ugcStatus) },
        { factor: 'accreditation', label: 'AICTE Applicability', rawVals: records.map(r => r.accreditation.aicteStatus) },
        { factor: 'accreditation', label: 'NAAC Accreditation', rawVals: records.map(r => r.accreditation.naacStatus) },
        { factor: 'accreditation', label: 'Statutory Council Approval', rawVals: records.map(r => r.accreditation.councilApproval) },
        { factor: 'accreditation', label: 'NIRF 2025 Ranking (Ministry of Education)', rawVals: records.map(r => r.accreditation.nirf2025Display), html: records.map(formatNirfRanks) },

        { section: 'E. Placements & Career Outcomes', factor: 'placements', isHeader: true },
        { factor: 'placements', label: 'Placement Rate (%)', rawVals: records.map(() => 'Information currently unavailable'), html: records.map(() => unavail()) },
        { factor: 'placements', label: 'Median Salary (NIRF 3-Yr Audited)', rawVals: records.map(() => 'Information currently unavailable'), html: records.map(r => `${unavail('Information currently unavailable')}<br><small class="muted">Inspect official <a href="https://www.nirfindia.org/" target="_blank" rel="noopener noreferrer">NIRF Data PDF ↗</a></small>`) },
        { factor: 'placements', label: 'Average / Highest Salary & Year', rawVals: records.map(() => 'Information currently unavailable'), html: records.map(() => unavail('Information currently unavailable — avoid unverified brochure claims')) },
        { factor: 'placements', label: 'Recruiters & Internships', rawVals: records.map(() => 'Information currently unavailable'), html: records.map(() => unavail()) },

        { section: 'F. Infrastructure & Student Experience', factor: 'infrastructure', isHeader: true },
        { factor: 'infrastructure', label: 'Labs, Library, Sports & Transport', rawVals: records.map(r => r.infrastructure.statusNote), html: records.map(r => `${unavail('Itemized facility audit currently unavailable')}<br><small class="muted">Verify directly on <a href="${esc(r.basic.officialUrl)}" target="_blank" rel="noopener noreferrer">${esc(r.basic.short)} portal ↗</a></small>`) },

        { section: 'G. Admission, Eligibility & Source Provenance', factor: 'admissions', isHeader: true },
        { factor: 'admissions', label: 'Accepted Entrance Exams', rawVals: records.map(r => r.admissions.acceptedExams) },
        { factor: 'admissions', label: 'Linked Exam Schedule (2026–27 / 2027)', rawVals: records.map(r => r.admissions.examCalendars.map(e => `${e.name}: ${e.calendarNote}`).join(' | ') || 'Confirm on official portal'), html: records.map(r => r.admissions.examCalendars.length ? `<ul class="cmp-cell-list">${r.admissions.examCalendars.map(ex => `<li><strong>${esc(ex.name)}:</strong> <small>${esc(ex.calendarNote)}</small></li>`).join('')}</ul>` : '<small class="muted">Confirm institutional entrance calendar on official admissions page.</small>') },
        { factor: 'admissions', label: 'Application Steps & Deadlines', rawVals: records.map(r => r.admissions.deadlineNote), html: records.map(r => (Array.isArray(r.admissions.admissionSteps) ? `<ol class="cmp-cell-list">${r.admissions.admissionSteps.slice(0, 3).map(st => `<li><small>${esc(st)}</small></li>`).join('')}</ol>` : '') + `<small class="muted">${esc(r.admissions.deadlineNote)}</small>`) },
        { factor: 'admissions', label: 'Source & Last Verified', rawVals: records.map(r => `${r.provenance.verificationStatus} (${r.provenance.lastVerified})`), html: records.map(r => `<span class="tag">${esc(r.provenance.verificationStatus)}</span><br><small class="muted">Verified: ${esc(r.provenance.lastVerified)} · Cycle: ${esc(r.provenance.academicCycle)}</small>`) },
        { factor: 'admissions', label: 'Counselling Guidance', rawVals: records.map(() => 'Action'), html: records.map(r => `<button type="button" class="btn btn-primary btn-sm" data-open-consult data-consult-topic="${esc(r.programmes.stream)}" data-consult-note="Compare: ${esc(r.basic.name)}">Ask Counsellor</button>`) }
      ];
    }

    function renderComparisonIntelligence(records) {
      if (!intelEl) return;
      if (records.length < 2) {
        intelEl.innerHTML = '';
        return;
      }

      const keyDiffs = [];
      const uniqueStreams = [...new Set(records.map(r => r.programmes.stream))];
      const uniqueTypes = [...new Set(records.map(r => r.basic.type))];
      const uniqueCities = [...new Set(records.map(r => `${r.basic.city} (${r.basic.state})`))];

      if (uniqueStreams.length > 1) {
        keyDiffs.push(`Cross-discipline comparison: These selections span distinct academic tracks (${uniqueStreams.join(' vs ')}). Programme duration, entrance route, and post-graduation outcomes differ structurally — compare aligned courses when shortlisting seriously.`);
      }
      if (uniqueTypes.length > 1) {
        keyDiffs.push(`Ownership mix: Includes ${records.map(r => `${r.basic.short} (${r.basic.type})`).join(', ')}. Public/INI institutions typically offer subsidized tuition backed by national entrance rank cutoffs.`);
      }
      if (uniqueCities.length > 1) {
        keyDiffs.push(`Location spread: Campuses sit across ${uniqueCities.join(' · ')}, affecting living expenses, state domicile scholarship eligibility, and nearby industry hubs.`);
      }

      // Fee math only when feeBasis matches and numeric annual fee exists
      const annualComparable = records.filter(r => r.fees.feeBasis === 'annual_tuition' && typeof r.fees.feeNum === 'number' && r.fees.feeNum > 0);
      let affordabilitySummary = '';
      if (annualComparable.length === records.length) {
        const sorted = [...annualComparable].sort((a, b) => a.fees.feeNum - b.fees.feeNum);
        const low = sorted[0];
        const high = sorted[sorted.length - 1];
        const diff = high.fees.feeNum - low.fees.feeNum;
        if (diff > 0) {
          const samePg = records.every(r => /PG|MBA|PGDM/i.test(r.programmes.degreeLevel));
          const mult = samePg ? 2 : 4;
          const totalEstDiff = diff * mult;
          affordabilitySummary = `${low.basic.short} has a lower indicative annual tuition (${low.fees.annualDisplay}) than ${high.basic.short} (${high.fees.annualDisplay}) — a difference of approx. ₹${diff.toLocaleString('en-IN')}/year (roughly ₹${totalEstDiff.toLocaleString('en-IN')} over ${mult} years before hostel, exam fees, or annual escalation). Consider whether the higher fee is justified by your target programme, city access, and audited NIRF outcomes.`;
        } else {
          affordabilitySummary = `Published annual base tuition benchmarks are identical across selected colleges — compare total multi-year hostel, exam fees, and merit scholarship renewal rules carefully.`;
        }
      } else {
        affordabilitySummary = `Fee basis differs across your selection (${records.map(r => `${r.basic.short}: ${r.fees.feeBasis.replace(/_/g, ' ')}`).join(' · ')}). Direct subtraction can mislead — compare total full-course net outlay using our Cost Calculator below.`;
      }

      const perCollegeCards = records.map(r => {
        const strengths = [];
        const considerations = [];

        if (/Government/i.test(r.basic.type)) strengths.push('Public/government fee governance with statutory reservations & subsidies where eligible.');
        if (r.accreditation.nirfRanks.length) strengths.push(`Featured in NIRF India Rankings 2025 (${r.accreditation.nirfRanks.map(n => `#${n.rank} ${n.category}`).join(', ')}).`);
        if (annualComparable.length >= 2 && annualComparable.every(x => x.fees.feeNum) && r.fees.feeNum === Math.min(...annualComparable.map(x => x.fees.feeNum))) {
          strengths.push('Lowest published indicative annual tuition in this comparison set.');
        }
        if (/merit|direct/i.test(r.admissions.acceptedExams) && !r.accreditation.nirfRanks.length) {
          strengths.push(`Accepts accessible pathways (${r.admissions.acceptedExams}).`);
        }
        if (!strengths.length) strengths.push(`Verified profile covering ${r.programmes.catalogueSummary} in ${r.basic.city}.`);

        if (r.fees.discrepancyNote) considerations.push(r.fees.discrepancyNote);
        if (/REQUIRES OFFICIAL VERIFICATION/i.test(r.provenance.verificationStatus)) {
          considerations.push('Directory status marks secondary verification needed — confirm fee schedule & current approvals on official portal.');
        }
        if (/hostel billed separately|billed separately/i.test(r.fees.hostelAndEscalationNote)) {
          considerations.push('Hostel & mess fees are excluded from base annual tuition — budget full residential cost separately.');
        }
        considerations.push('Audited branch-wise median package data unavailable in directory — verify directly in official NIRF Data PDF.');

        return `
          <article class="cmp-insight-card">
            <h4>${esc(r.basic.short)} — Pros &amp; Verification Notes</h4>
            <p class="cmp-sub-hd">Observed Advantages</p>
            <ul>${strengths.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
            <p class="cmp-sub-hd">Considerations &amp; Caveats</p>
            <ul>${considerations.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
          </article>
        `;
      }).join('');

      // Evidence-backed "Best suited for" recommendations
      const suitedBadges = [];
      if (annualComparable.length >= 2) {
        const lowest = [...annualComparable].sort((a, b) => a.fees.feeNum - b.fees.feeNum)[0];
        if (lowest.fees.feeNum < Math.max(...annualComparable.map(x => x.fees.feeNum))) {
          suitedBadges.push({ label: 'Lower Tuition Priority', text: `${lowest.basic.short} (${lowest.fees.annualDisplay})`, why: 'lowest indicative annual tuition in this group' });
        }
      }
      const subsid = records.find(r => r.fees.feeBasis === 'total_subsidized_course');
      if (subsid) suitedBadges.push({ label: 'Public Subsidized Medical Seat', text: subsid.basic.short, why: 'published heavily subsidized statutory course fee' });

      const topNirf = records
        .filter(r => r.accreditation.nirfRanks.length)
        .sort((a, b) => Math.min(...a.accreditation.nirfRanks.map(x => x.rank)) - Math.min(...b.accreditation.nirfRanks.map(x => x.rank)))[0];
      if (topNirf) {
        const bestRank = Math.min(...topNirf.accreditation.nirfRanks.map(x => x.rank));
        suitedBadges.push({ label: 'Highest NIRF 2025 Rank in Set', text: `${topNirf.basic.short} (#${bestRank})`, why: 'verified top Ministry of Education NIRF position' });
      }

      const ncrPick = records.find(r => /delhi|ncr|noida|ghaziabad|gurugram/i.test(`${r.basic.city} ${r.basic.state}`));
      if (ncrPick && uniqueCities.length > 1) {
        suitedBadges.push({ label: 'Delhi NCR Access', text: `${ncrPick.basic.short} (${ncrPick.basic.city})`, why: 'located inside NCR commuter/industry corridor' });
      }

      const directAlt = records.find(r => /10\+2|merit|sat/i.test(r.admissions.acceptedExams) && /Private|Deemed/i.test(r.basic.type));
      if (directAlt) {
        suitedBadges.push({ label: 'Multiple Entry Routes', text: directAlt.basic.short, why: `evaluates ${directAlt.admissions.acceptedExams}` });
      }

      const missingChecklist = [
        'Official audited 3-year median salary, placement %, and batch size per branch (check nirfindia.org PDFs).',
        'Exact 2026–27 AC/Non-AC hostel, mess, refundable caution deposit, and exam fee circular.',
        'Current academic-session approval status on ugc.gov.in / aicte-india.org / nmc.org.in / barcouncilofindia.org.',
        'Minimum CGPA required in Year 1 to renew merit scholarships without sudden Year-2 fee jumps.'
      ];

      function buildHelpMeChooseHtml() {
        let guidance = '';
        if (activePriority === 'affordability') {
          if (subsid) guidance = `${subsid.basic.short} shows heavily subsidized statutory pricing (${subsid.fees.annualDisplay}).`;
          else if (annualComparable.length) {
            const low = [...annualComparable].sort((a, b) => a.fees.feeNum - b.fees.feeNum)[0];
            guidance = `${low.basic.short} currently has the lowest indicative base tuition (${low.fees.annualDisplay}) in this comparison.`;
          } else guidance = 'Fee formats differ across selected institutions — compare multi-year net cost after scholarships.';
        } else if (activePriority === 'nirf') {
          guidance = topNirf
            ? `${topNirf.basic.short} holds the strongest verified NIRF 2025 rank in this selection (${topNirf.accreditation.nirfRanks.map(n => `#${n.rank} ${n.category}`).join(', ')}). Check branch-specific median packages before prioritizing rank alone.`
            : 'None of the selected institutions appear in the top NIRF bands included in our directory — check nirfindia.org Institutional Data PDFs directly.';
        } else if (activePriority === 'govt') {
          const govs = records.filter(r => /Government/i.test(r.basic.type));
          guidance = govs.length
            ? `Government / Public options in this shortlist: ${govs.map(g => g.basic.short).join(', ')} — verify exact entrance cutoff rank requirements.`
            : 'No Government institutions are currently in this shortlist — compare UGC/AICTE approvals and total 4-year private fee burden carefully.';
        } else if (activePriority === 'flex') {
          guidance = directAlt
            ? `${directAlt.basic.short} lists flexible admission routes (${directAlt.admissions.acceptedExams}), whereas rank-only institutes require qualifying centralized counselling cutoffs.`
            : 'All selected colleges prioritize national/state entrance exams — verify rank cutoffs for your target branch and category.';
        } else {
          guidance = `${affordabilitySummary} No single option fits every student — choose based on your target course eligibility, realistic exam rank, and 4-year family budget.`;
        }
        return `<p style="margin-top:8px;font-size:.86rem;line-height:1.55;color:var(--midnight)">${esc(guidance)}</p>`;
      }

      intelEl.innerHTML = `
        <div class="cmp-intel-head">
          <div>
            <h3>Intelligent Comparison Summary &amp; Decision Analysis</h3>
            <p class="muted">Generated strictly from verified Admission-360 facts — highlighting real differences, missing data, and verification steps without declaring a blind winner.</p>
          </div>
        </div>

        <div class="cmp-callout-grid">
          <div class="cmp-callout">
            <h4>Affordability &amp; Fee Structure Meaning</h4>
            <p>${esc(affordabilitySummary)}</p>
          </div>
          <div class="cmp-callout">
            <h4>Key Structural Differences</h4>
            <ul>${(keyDiffs.length ? keyDiffs : ['All selected institutions sit within the same academic track and fee basis — focus on branch specialization, accepted cutoffs, and NIRF outcomes.']).map(d => `<li>${esc(d)}</li>`).join('')}</ul>
          </div>
        </div>

        <div class="cmp-pros-grid">${perCollegeCards}</div>

        ${suitedBadges.length ? `
          <div class="cmp-suited-box">
            <h4>Best Suited For (Evidence-Supported Context Only)</h4>
            <div class="cmp-suited-list">
              ${suitedBadges.map(b => `<div class="cmp-suited-item"><span class="badge badge-sage">${esc(b.label)}</span> <strong>${esc(b.text)}</strong> <small class="muted">— ${esc(b.why)}</small></div>`).join('')}
            </div>
          </div>
        ` : ''}

        <div class="cmp-callout-grid" style="margin-top:16px">
          <div class="cmp-callout cmp-help-box">
            <h4>Help Me Choose (Based on Your Priority)</h4>
            <div class="cmp-priority-pills">
              ${[
                ['balanced', 'Balanced View'],
                ['affordability', 'Affordability Priority'],
                ['nirf', 'NIRF Ranked Profile'],
                ['govt', 'Government / Public Tier'],
                ['flex', 'Exam & Merit Flexibility']
              ].map(([k, lbl]) => `<button type="button" class="cmp-prio-btn ${activePriority === k ? 'active' : ''}" data-cmp-prio="${k}">${lbl}</button>`).join('')}
            </div>
            ${buildHelpMeChooseHtml()}
          </div>
          <div class="cmp-callout">
            <h4>Missing Information &amp; Verify Before Applying</h4>
            <ul>${missingChecklist.map(m => `<li>${esc(m)}</li>`).join('')}</ul>
          </div>
        </div>
      `;
    }

    function drawTableAndSummary() {
      const records = lastLoadedRecords;
      if (!records.length) {
        renderSlotCards([]);
        table.querySelector('thead').innerHTML = '';
        table.querySelector('tbody').innerHTML = `<tr><td colspan="4" style="padding:28px;text-align:center"><strong>No colleges selected.</strong><br><span class="muted">Pick 2 or 3 colleges from the dropdowns above or use a Quick Preset.</span></td></tr>`;
        if (intelEl) intelEl.innerHTML = '';
        return;
      }

      if (records.length === 1) {
        renderSlotCards(records);
        const r = records[0];
        const peerOpts = D.colleges.filter(c => c.id !== r.id && c.stream === r.programmes.stream).slice(0, 4);
        table.querySelector('thead').innerHTML = `<tr><th>Comparison Parameter</th><th>${esc(r.basic.name)}</th><th>Select College 2</th></tr>`;
        table.querySelector('tbody').innerHTML = `
          <tr><td>Selected Institution</td><td><strong>${esc(r.basic.name)}</strong> (${esc(r.basic.city)}, ${esc(r.basic.type)})</td><td rowspan="4" style="vertical-align:middle;background:var(--surface-alt)"><p style="margin-bottom:8px;font-weight:700">Pick a 2nd ${esc(r.programmes.stream)} peer to compare side by side:</p><div style="display:flex;gap:6px;flex-wrap:wrap">${peerOpts.map(p => `<button type="button" class="btn btn-secondary btn-sm" data-cmp-quick-add="${esc(p.id)}">+ Add ${esc(p.short)}</button>`).join('')}</div></td></tr>
          <tr><td>Programmes</td><td>${esc(r.programmes.catalogueSummary)}</td></tr>
          <tr><td>Indicative Tuition</td><td><strong>${esc(r.fees.annualDisplay)}</strong></td></tr>
          <tr><td>Exams &amp; NIRF</td><td>${esc(r.admissions.acceptedExams)} · ${esc(r.accreditation.nirf2025Display)}</td></tr>
        `;
        if (intelEl) intelEl.innerHTML = '';
        return;
      }

      renderSlotCards(records);
      const rows = buildRows(records);
      const visibleRows = [];
      let pendingHeader = null;

      for (const row of rows) {
        if (row.isHeader) {
          pendingHeader = (activeFactor === 'all' || row.factor === activeFactor || (activeFactor === 'location' && row.factor === 'location')) ? row : null;
          continue;
        }
        const matchesFactor = activeFactor === 'all' || row.factor === activeFactor;
        if (!matchesFactor) continue;
        const normSet = new Set((row.rawVals || []).map(v => String(v || '').trim().toLowerCase()));
        const isDifferent = normSet.size > 1;
        if (diffOnly && !isDifferent) continue;

        if (pendingHeader) {
          visibleRows.push(pendingHeader);
          pendingHeader = null;
        } else if (activeFactor === 'location' && !visibleRows.length) {
          visibleRows.push({ section: 'Location Filter', isHeader: true });
        }
        visibleRows.push({ ...row, isDifferent });
      }

      table.querySelector('thead').innerHTML = `<tr><th>Comparison Factor</th>${records.map(r => `<th>${esc(r.basic.name)}<small style="display:block;font-weight:500;opacity:.85">${esc(r.basic.city)} · ${esc(r.basic.type)}</small></th>`).join('')}</tr>`;
      table.querySelector('tbody').innerHTML = visibleRows.length
        ? visibleRows.map(row => {
          if (row.isHeader) {
            return `<tr class="cmp-sec-row"><td colspan="${records.length + 1}">${esc(row.section)}</td></tr>`;
          }
          const cells = (row.html || row.rawVals.map(v => esc(v)));
          const diffBadge = row.isDifferent ? '<span class="cmp-diff-dot" title="Differs across selections">●</span>' : '';
          return `<tr class="${row.isDifferent ? 'cmp-row-diff' : ''}"><td>${esc(row.label)} ${diffBadge}</td>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
        }).join('')
        : `<tr><td colspan="${records.length + 1}" style="padding:22px;text-align:center">All rows in this filter have identical values across your selected colleges. Untick "Highlight Differences Only" to view all parameters.</td></tr>`;

      renderComparisonIntelligence(records);
    }

    async function refreshComparePage(pushUrl = false) {
      renderSelectOptions(searchInput?.value || '');
      syncAllUi();
      syncUrl(selectedIds, pushUrl);

      const { records, apiWarning } = await loadCompareRecords(selectedIds);
      lastLoadedRecords = records;

      const banners = [];
      if (invalidUrlIds.length) {
        banners.push(`Ignored unknown/invalid college ID(s) in link: ${invalidUrlIds.join(', ')}. Showing valid selections below.`);
        invalidUrlIds = [];
      }
      if (apiWarning) banners.push(apiWarning);
      showBanner(banners, banners.length ? 'warn' : 'info');

      drawTableAndSummary();
      if (records.length >= 2) window.A360_TRACK?.('compare_run', { ids: selectedIds.join(',') });
    }

    /* Event Handlers on dedicated compare page */
    [s1, s2, s3].forEach((sel, slotIdx) => {
      sel.addEventListener('change', () => {
        const pickedVal = sel.value;
        const arr = [s1.value, s2.value, s3.value];
        if (pickedVal) {
          const dupCount = arr.filter(x => x === pickedVal).length;
          if (dupCount > 1) {
            toast('Duplicate college prevented — already in another slot.');
            sel.value = selectedIds[slotIdx] || '';
            return;
          }
        }
        writeStorageIds(arr.filter(Boolean));
        refreshComparePage(true);
      });
    });

    searchInput?.addEventListener('input', () => renderSelectOptions(searchInput.value));

    document.getElementById('cmpRunBtn')?.addEventListener('click', () => {
      writeStorageIds([s1.value, s2.value, s3.value].filter(Boolean));
      refreshComparePage(true);
    });

    document.getElementById('cmpClearBtn')?.addEventListener('click', () => {
      writeStorageIds([]);
      refreshComparePage(true);
    });

    document.querySelectorAll('[data-preset-ids]').forEach(btn => {
      btn.addEventListener('click', () => {
        const { valid, invalid } = sanitizeIds((btn.dataset.presetIds || '').split(','));
        invalidUrlIds = invalid;
        writeStorageIds(valid);
        refreshComparePage(true);
        table.closest('.compare-table-wrap')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    document.getElementById('cmpFactorToolbar')?.addEventListener('click', e => {
      const pill = e.target.closest('[data-cmp-factor]');
      if (!pill) return;
      activeFactor = pill.dataset.cmpFactor;
      document.querySelectorAll('[data-cmp-factor]').forEach(b => b.classList.toggle('active', b === pill));
      drawTableAndSummary();
    });

    diffChk?.addEventListener('change', () => {
      diffOnly = Boolean(diffChk.checked);
      drawTableAndSummary();
    });

    document.addEventListener('click', e => {
      const slotRm = e.target.closest('[data-cmp-slot-remove]');
      if (slotRm) {
        removeId(slotRm.dataset.cmpSlotRemove);
        refreshComparePage(true);
        return;
      }
      const qAdd = e.target.closest('[data-cmp-quick-add]');
      if (qAdd) {
        addId(qAdd.dataset.cmpQuickAdd);
        refreshComparePage(true);
        return;
      }
      const prioBtn = e.target.closest('[data-cmp-prio]');
      if (prioBtn) {
        activePriority = prioBtn.dataset.cmpPrio;
        renderComparisonIntelligence(lastLoadedRecords);
        return;
      }
      const calcBtn = e.target.closest('[data-fill-calc]');
      if (calcBtn) {
        const fee = Number(calcBtn.dataset.fillCalc);
        const yrs = Number(calcBtn.dataset.fillYears || 4);
        const tEl = document.getElementById('calcTuition');
        const yEl = document.getElementById('calcYears');
        if (tEl && yEl && fee > 0) {
          tEl.value = fee;
          yEl.value = yrs;
          document.getElementById('costCalcForm')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          document.getElementById('cost-calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      const loadSavedBtn = e.target.closest('[data-load-saved]');
      if (loadSavedBtn) {
        try {
          const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
          const item = saved[Number(loadSavedBtn.dataset.loadSaved)];
          if (item && Array.isArray(item.ids)) {
            writeStorageIds(item.ids);
            refreshComparePage(true);
          }
        } catch { }
        return;
      }
      const delSavedBtn = e.target.closest('[data-del-saved]');
      if (delSavedBtn) {
        try {
          const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
          saved.splice(Number(delSavedBtn.dataset.delSaved), 1);
          localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
          loadSavedListUi();
        } catch { }
      }
    });

    document.getElementById('cmpCopyUrlBtn')?.addEventListener('click', () => {
      const url = window.location.href;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).then(() => toast('Shareable comparison link copied!')).catch(() => toast(url));
      } else {
        toast('Copy link from your address bar.');
      }
    });

    document.getElementById('cmpSaveBtn')?.addEventListener('click', () => {
      if (selectedIds.length < 2) {
        toast('Select at least 2 colleges to save a shortlist.');
        return;
      }
      const label = selectedIds.map(id => VALID_MAP.get(id)?.short).filter(Boolean).join(' vs ');
      try {
        let saved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
        if (!Array.isArray(saved)) saved = [];
        saved = saved.filter(x => x.ids?.join(',') !== selectedIds.join(','));
        saved.unshift({ label, ids: [...selectedIds], savedAt: new Date().toISOString().slice(0, 10) });
        if (saved.length > 6) saved.length = 6;
        localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
        loadSavedListUi();
        toast(`Saved shortlist: ${label}`);
      } catch { }
    });

    document.getElementById('cmpExportBtn')?.addEventListener('click', () => {
      if (lastLoadedRecords.length < 2) {
        toast('Select at least 2 colleges to download a comparison report.');
        return;
      }
      const lines = [
        'ADMISSION-360 — SIDE-BY-SIDE COLLEGE COMPARISON REPORT',
        `Generated: ${new Date().toISOString().slice(0, 10)}`,
        `Share URL: ${window.location.href}`,
        '',
        ...lastLoadedRecords.map(r => [
          `=== ${r.basic.name} (${r.basic.short}) ===`,
          `City / State: ${r.basic.city}, ${r.basic.state} | Type: ${r.basic.type} | Est: ${r.basic.est || 'N/A'}`,
          `Stream & Programmes: ${r.programmes.stream} — ${r.programmes.catalogueSummary}`,
          `Fee Benchmark: ${r.fees.annualDisplay}`,
          `Total Outlay Note: ${r.fees.totalDisplay}`,
          `Accepted Exams: ${r.admissions.acceptedExams}`,
          `NIRF 2025: ${r.accreditation.nirf2025Display}`,
          `Approvals: ${r.accreditation.summary}`,
          `Placements: ${r.placements.statusNote}`,
          `Source Status: ${r.provenance.verificationStatus} (${r.provenance.lastVerified})`,
          `Official URL: ${r.basic.officialUrl}`,
          ''
        ].join('\n'))
      ];
      const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `admission360-compare-${selectedIds.join('-')}.txt`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 200);
    });

    document.getElementById('cmpPrintBtn')?.addEventListener('click', () => window.print());

    window.addEventListener('popstate', () => {
      applyInitialSelection();
      refreshComparePage(false);
    });

    applyInitialSelection();
    loadSavedListUi();
    refreshComparePage(false);
  }

  window.A360_COMPARE = {
    getIds: () => [...selectedIds],
    has: hasId,
    add: addId,
    remove: removeId,
    toggle: toggleId,
    clear: clearAll,
    syncPageControls: syncAllUi,
    openComparePage: () => { window.location.href = comparePageHref(selectedIds); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { syncAllUi(); initComparePage(); });
  } else {
    syncAllUi();
    initComparePage();
  }
})();
