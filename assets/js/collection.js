/* ==========================================================================
   Mom Made Rasoi · version 3 · collection page
   Collections, filters, sorting and the product grid. Data comes from products.js
   (the live store's products, categories and orders); cards, quick view and drawers from main.js.
   ========================================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const UI = window.MMR_UI || {};
  const BY = window.MMR_BY_ID || {};
  const ORDER = window.MMR_ORDER || {};
  const COLLS = window.MMR_COLLECTIONS || [];
  const rs = UI.rs || ((n) => `₹${n}`);
  const esc = UI.esc || ((s) => String(s));
  const PAGE = 16, MORE = 12;
  const SORTS = { featured: 'Featured', best: 'Best selling', relevant: 'Most relevant', newest: 'Newest first', low: 'Price: low to high', high: 'Price: high to low' };
  const PRICES = [
    { key: 'u200', label: 'Under ₹200', test: (p) => p.price < 200 },
    { key: '200-300', label: '₹200 to ₹300', test: (p) => p.price >= 200 && p.price <= 300 },
  ];
  // tastes as printed on the jar labels; a product matches when its taste is exactly this combination
  const TASTE_ROW = [
    { key: 'khatta', label: 'Khatta', parts: ['khatta'] },
    { key: 'khatta-meetha', label: 'Khatta &amp; Meetha', parts: ['khatta', 'meetha'] },
    { key: 'khatta-teekha', label: 'Khatta &amp; Teekha', parts: ['khatta', 'teekha'] },
  ];
  const DOT = { khatta: '#F2C230', meetha: '#E8891A', teekha: '#D2412C' };
  const tasteKey = (p) => (p.taste || []).join('-');
  const rank = (list) => { const m = {}; (list || []).forEach((id, i) => { m[id] = i; }); return (id) => (id in m ? m[id] : 999); };
  const rFeat = rank(ORDER.featured), rBest = rank(ORDER.best), rNew = rank(ORDER.newest);

  const params = new URLSearchParams(location.search);
  const state = {
    coll: COLLS.find((c) => c.slug === params.get('c')) || COLLS[0],
    sort: SORTS[params.get('sort')] ? params.get('sort') : 'featured',
    price: new Set(), oil: false, shown: PAGE,
    taste: TASTE_ROW.some((t) => t.key === params.get('taste')) ? params.get('taste') : '',
  };

  const els = {
    img: $('#collImg'), title: $('#collTitle'), text: $('#collText'), crumb: $('#crumbName'),
    feat: $('#collFeat'), featImg: $('#featImg'), featName: $('#featName'), featPrice: $('#featPrice'),
    pills: $('#collPills'), grid: $('#collGrid'), count: $('#collCount'), empty: $('#collEmpty'),
    more: $('#collMore'), moreNote: $('#moreNote'), moreBar: $('#moreBar'), loadMore: $('#loadMore'),
    body: $('#shopBody'), filters: $('#filters'), fToggle: $('#filterToggle'), fLabel: $('#filterLabel'),
    fColl: $('#filterColl'), fPrice: $('#filterPrice'), fOil: $('#filterOilFree'), oilN: $('#oilFreeN'),
    sortBtn: $('#sortBtn'), sortMenu: $('#sortMenu'), sortLabel: $('#sortLabel'),
    tasteRow: $('#tasteRow'), tastes: $('#tastePills'),
  };
  const productsOf = (c) => c.ids.map((id) => BY[id]).filter(Boolean);
  const bestOf = (c) => productsOf(c).sort((a, b) => rBest(a.id) - rBest(b.id))[0];

  /* ---------- Sorting and filtering ---------- */
  const sorters = {
    featured: (a, b) => rFeat(a.id) - rFeat(b.id),
    best: (a, b) => rBest(a.id) - rBest(b.id),
    // most relevant: what the store shows first and what sells most, weighed together
    relevant: (a, b) => (rFeat(a.id) + rBest(a.id)) - (rFeat(b.id) + rBest(b.id)),
    newest: (a, b) => rNew(a.id) - rNew(b.id),
    low: (a, b) => a.price - b.price || rBest(a.id) - rBest(b.id),
    high: (a, b) => b.price - a.price || rBest(a.id) - rBest(b.id),
  };
  const passes = (p) => (!state.taste || tasteKey(p) === state.taste) && (!state.oil || p.oilFree) && (!state.price.size || PRICES.some((r) => state.price.has(r.key) && r.test(p)));
  const listed = () => productsOf(state.coll).filter(passes).sort(sorters[state.sort]);

  /* ---------- Hero ---------- */
  const renderHero = (animate) => {
    const c = state.coll;
    els.title.textContent = c.name; els.crumb.textContent = c.name; els.text.textContent = c.text;
    document.title = `${c.name} | Mom Made Rasoi`;
    const src = `assets/img/coll-${c.slug}.jpg`;
    if (!els.img.src.endsWith(src)) {
      const pre = new Image();
      pre.onload = () => { els.img.classList.add('is-swapping'); setTimeout(() => { els.img.src = src; els.img.classList.remove('is-swapping'); }, animate ? 220 : 0); };
      pre.src = src;
    }
    const best = bestOf(c);
    if (best) {
      els.feat.hidden = false; els.featImg.src = best.img; els.featName.textContent = best.name; els.featPrice.textContent = rs(best.price);
      els.feat.dataset.quick = best.id; els.feat.setAttribute('aria-label', `Best seller: ${best.name}, quick view`);
    } else els.feat.hidden = true;
    $$('[data-coll-link]').forEach((a) => a.classList.toggle('is-current', a.dataset.collLink === c.slug));
  };

  /* ---------- Collections row (and the same list inside the filters) ---------- */
  const renderPills = () => {
    els.pills.innerHTML = COLLS.map((c) => {
      const thumb = bestOf(c);
      return `<button class="cpill${c === state.coll ? ' is-active' : ''}" type="button" data-coll="${c.slug}" aria-pressed="${c === state.coll}">
        <span class="cpill__img"><img src="${thumb ? thumb.img : ''}" width="1000" height="1000" alt="" loading="lazy"></span>
        <span class="cpill__name">${esc(c.name)}</span><sup class="cpill__n">${c.ids.length}</sup></button>`;
    }).join('');
    els.fColl.innerHTML = COLLS.map((c) => `<label class="fcheck fcheck--radio"><input type="radio" name="fcoll" value="${c.slug}"${c === state.coll ? ' checked' : ''}><span class="fcheck__box" aria-hidden="true"></span><span class="fcheck__text">${esc(c.name)}</span><span class="fcheck__n">${c.ids.length}</span></label>`).join('');
    const active = $('.cpill.is-active', els.pills);
    if (active) active.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  };

  /* ---------- Taste row, with counts for the current collection ---------- */
  const renderTastes = () => {
    const pool = productsOf(state.coll);
    const counts = Object.fromEntries(TASTE_ROW.map((t) => [t.key, pool.filter((p) => tasteKey(p) === t.key).length]));
    const tasted = TASTE_ROW.some((t) => counts[t.key]);
    // a collection with no taste on its packs (the flour mixtures) has no taste row
    els.tasteRow.hidden = !tasted;
    if (state.taste && !counts[state.taste]) state.taste = '';
    const chip = (key, label, dots, n) => `<button class="ctaste${state.taste === key ? ' is-active' : ''}" type="button" data-taste="${key}" aria-pressed="${state.taste === key}"${n === 0 ? ' disabled' : ''}>${dots}<span>${label}</span><sup class="ctaste__n">${n}</sup></button>`;
    els.tastes.innerHTML = chip('', 'All tastes', '', pool.filter((p) => (p.taste || []).length).length)
      + TASTE_ROW.map((t) => chip(t.key, t.label, `<span class="ctaste__dots" aria-hidden="true">${t.parts.map((k) => `<i style="--dot:${DOT[k]}"></i>`).join('')}</span>`, counts[t.key])).join('');
    // on a phone the row scrolls sideways: bring the chosen taste into view (the row only, never the page)
    const track = $('.ctastes__track', els.tasteRow), act = $('.ctaste.is-active', els.tastes);
    if (act && track.scrollWidth > track.clientWidth) {
      const t = track.getBoundingClientRect(), a = act.getBoundingClientRect();
      track.scrollTo({ left: track.scrollLeft + (a.left - t.left) - (t.width - a.width) / 2, behavior: 'smooth' });
    }
  };

  /* ---------- Price and oil-free filters, with counts for the current collection ---------- */
  const renderFilters = () => {
    const pool = productsOf(state.coll);
    els.fPrice.innerHTML = PRICES.map((r) => {
      const n = pool.filter(r.test).length;
      return `<label class="fcheck${n ? '' : ' is-off'}"><input type="checkbox" value="${r.key}"${state.price.has(r.key) ? ' checked' : ''}${n ? '' : ' disabled'}><span class="fcheck__box" aria-hidden="true"></span><span class="fcheck__text">${r.label}</span><span class="fcheck__n">${n}</span></label>`;
    }).join('');
    const oilN = pool.filter((p) => p.oilFree).length;
    els.oilN.textContent = oilN; els.fOil.checked = state.oil; els.fOil.disabled = !oilN;
    els.fOil.closest('.fcheck').classList.toggle('is-off', !oilN);
  };

  /* ---------- Grid ---------- */
  const renderGrid = (fresh) => {
    const items = listed();
    const show = items.slice(0, state.shown);
    const start = fresh ? 0 : els.grid.children.length;
    if (fresh) els.grid.innerHTML = '';
    els.grid.insertAdjacentHTML('beforeend', show.slice(start).map((p) => UI.cardHtml(p, false)).join(''));
    Array.from(els.grid.children).slice(start).forEach((card, i) => { card.style.setProperty('--i', i); card.classList.add('is-new'); });
    els.count.textContent = `${items.length} ${items.length === 1 ? 'product' : 'products'}`;
    els.empty.hidden = items.length > 0;
    els.more.hidden = !items.length;
    els.moreNote.textContent = `Showing ${show.length} of ${items.length}`;
    els.moreBar.style.width = `${items.length ? (show.length / items.length) * 100 : 0}%`;
    els.loadMore.hidden = show.length >= items.length;
    $('.filters__apply').textContent = `Show ${items.length} ${items.length === 1 ? 'product' : 'products'}`;
  };

  const syncUrl = () => {
    const q = new URLSearchParams();
    if (state.coll.slug !== 'all') q.set('c', state.coll.slug);
    if (state.sort !== 'featured') q.set('sort', state.sort);
    if (state.taste) q.set('taste', state.taste);
    history.replaceState(null, '', `${location.pathname}${q.toString() ? `?${q}` : ''}`);
  };
  const refresh = () => { state.shown = PAGE; renderGrid(true); syncUrl(); };

  const setColl = (slug, scrollUp) => {
    const c = COLLS.find((x) => x.slug === slug); if (!c || c === state.coll) return;
    // the taste choice stays when switching collection (renderTastes drops it if the new one has none of that taste)
    state.coll = c; state.price.clear(); state.oil = false;
    renderHero(true); renderPills(); renderTastes(); renderFilters(); refresh();
    if (scrollUp) { if (UI.lenis) UI.lenis.scrollTo(0, { duration: 1 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };

  /* ---------- Events ---------- */
  els.pills.addEventListener('click', (e) => { const b = e.target.closest('[data-coll]'); if (b) setColl(b.dataset.coll); });
  els.fColl.addEventListener('change', (e) => setColl(e.target.value));
  els.fPrice.addEventListener('change', (e) => { e.target.checked ? state.price.add(e.target.value) : state.price.delete(e.target.value); refresh(); });
  els.fOil.addEventListener('change', () => { state.oil = els.fOil.checked; refresh(); });
  // a taste chip picks that taste; tapping the chosen one again, or "All tastes", shows every taste
  els.tastes.addEventListener('click', (e) => {
    const b = e.target.closest('[data-taste]'); if (!b || b.disabled) return;
    state.taste = b.dataset.taste === state.taste ? '' : b.dataset.taste;
    renderTastes(); refresh();
  });
  const clearAll = () => { state.price.clear(); state.oil = false; state.taste = ''; renderTastes(); renderFilters(); refresh(); };
  $('#filterClear').addEventListener('click', clearAll);
  $('#emptyClear').addEventListener('click', clearAll);
  els.loadMore.addEventListener('click', () => { state.shown += MORE; renderGrid(false); });
  // links to other collections on this page switch in place instead of reloading
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-coll-link]'); if (!a) return;
    e.preventDefault(); setColl(a.dataset.collLink, true);
  });

  // filters: a sidebar on wide screens, a sliding panel on phones and tablets
  const narrow = window.matchMedia('(max-width: 1100px)');
  const setFilters = (open) => {
    els.fToggle.setAttribute('aria-expanded', String(open));
    if (narrow.matches) {
      els.filters.classList.toggle('is-open', open); document.body.classList.toggle('filters-open', open);
      if (UI.lockScroll) UI.lockScroll(open);
      if (open) $('#filterClose').focus();
    } else {
      els.body.classList.toggle('has-filters', open);
      els.fLabel.textContent = open ? 'Hide filter' : 'Show filter';
    }
  };
  els.fToggle.addEventListener('click', () => setFilters(els.fToggle.getAttribute('aria-expanded') !== 'true'));
  $('#filterClose').addEventListener('click', () => setFilters(false));
  $('#filterApply').addEventListener('click', () => setFilters(false));
  // tapping the dimmed page outside the panel closes it
  document.addEventListener('click', (e) => {
    if (document.body.classList.contains('filters-open') && !e.target.closest('#filters, #filterToggle')) setFilters(false);
  });
  narrow.addEventListener('change', () => { els.body.classList.remove('has-filters'); els.filters.classList.remove('is-open'); document.body.classList.remove('filters-open'); if (UI.lockScroll) UI.lockScroll(false); els.fToggle.setAttribute('aria-expanded', 'false'); els.fLabel.textContent = 'Show filter'; });

  // sort menu
  const setSortOpen = (open) => { els.sortMenu.classList.toggle('is-open', open); els.sortBtn.setAttribute('aria-expanded', String(open)); if (open) els.sortMenu.focus(); };
  const setSort = (key) => {
    state.sort = key; els.sortLabel.textContent = SORTS[key];
    $$('[data-sort]', els.sortMenu).forEach((li) => li.setAttribute('aria-selected', String(li.dataset.sort === key)));
    refresh();
  };
  els.sortBtn.addEventListener('click', () => setSortOpen(!els.sortMenu.classList.contains('is-open')));
  els.sortMenu.addEventListener('click', (e) => { const li = e.target.closest('[data-sort]'); if (!li) return; setSort(li.dataset.sort); setSortOpen(false); els.sortBtn.focus(); });
  els.sortMenu.addEventListener('keydown', (e) => {
    const keys = Object.keys(SORTS); let i = keys.indexOf(state.sort);
    if (e.key === 'ArrowDown') { e.preventDefault(); setSort(keys[Math.min(keys.length - 1, i + 1)]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSort(keys[Math.max(0, i - 1)]); }
    else if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); setSortOpen(false); els.sortBtn.focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.csort')) setSortOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setSortOpen(false); if (els.filters.classList.contains('is-open')) setFilters(false); } });

  /* ---------- First paint ---------- */
  els.sortLabel.textContent = SORTS[state.sort];
  $$('[data-sort]', els.sortMenu).forEach((li) => li.setAttribute('aria-selected', String(li.dataset.sort === state.sort)));
  renderHero(false); renderPills(); renderTastes(); renderFilters(); renderGrid(true);
})();
