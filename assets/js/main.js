/* ==========================================================================
   Mom Made Rasoi · version 3
   Smooth scroll (Lenis), sliders (Swiper) and every interactive section.
   Products, prices and ids come from products.js (the live store's data).
   ========================================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const STORE = window.MMR_STORE || 'https://mommaderasoi.in/';
  const ALL = window.MMR_PRODUCTS || [];
  const BY = window.MMR_BY_ID || {};
  const S = window.Swiper;
  const rs = (n) => `₹${n}`;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const cartUrl = (id, q = 1) => `${STORE}cart/?add-to-cart=${id}${q > 1 ? `&quantity=${q}` : ''}`;
  const tagsOf = (p) => [p.oilFree && 'Oil-free', p.pack && '500 g'].filter(Boolean).join(' · ');
  const priceHtml = (p) => `<b>${rs(p.price)}</b>${p.mrp > p.price ? ` <s>${rs(p.mrp)}</s>` : ''}`;
  // taste colours, shared by the product cards and the compare table
  const FLAVOUR = { khatta: ['Khatta', '#F2C230'], meetha: ['Meetha', '#E8891A'], teekha: ['Teekha', '#D2412C'] };
  // two small chips on the tags row, at the right: the taste from the jar's label, and the main ingredient
  const factsHtml = (p) => {
    const t = (p.taste || []).filter((k) => FLAVOUR[k]);
    const taste = t.length ? `<span class="pcard__fact"><span class="sr-only">Taste: </span><span class="pcard__dots" aria-hidden="true">${t.map((k) => `<i style="--dot:${FLAVOUR[k][1]}"></i>`).join('')}</span>${t.map((k) => FLAVOUR[k][0]).join(' &amp; ')}</span>` : '';
    const main = p.main ? `<span class="pcard__fact"><span class="sr-only">Main ingredient: </span>${esc(p.main)}</span>` : '';
    return taste || main ? `<p class="pcard__facts">${taste}${main}</p>` : '';
  };
  const ARROW = '<span class="btn__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 16L16 8M9 8h7v7" /></svg></span>';

  const cardHtml = (p, slide = true) => `
    <article class="${slide ? 'swiper-slide ' : ''}pcard">
      <div class="pcard__top">
        <a class="pcard__media" href="${p.page || p.url}" tabindex="-1" aria-hidden="true">
          ${p.mrp > p.price ? `<span class="badge">Save ${rs(p.mrp - p.price)}</span>` : ''}
          <img src="${p.img}" width="800" height="800" alt="" loading="lazy" decoding="async">
        </a>
        <button class="pcard__quick" type="button" data-quick="${p.id}">Quick view</button>
      </div>
      <div class="pcard__body">
        <div class="pcard__meta"><p class="pcard__tags">${tagsOf(p) || '&nbsp;'}</p>${factsHtml(p)}</div>
        <h3 class="pcard__name"><a href="${p.page || p.url}">${esc(p.name)}</a></h3>
        <p class="pcard__price">${priceHtml(p)}</p>
        <a class="btn btn--solid pcard__add" href="${cartUrl(p.id)}" aria-label="Add ${esc(p.name)} to cart">Add to cart</a>
      </div>
    </article>`;

  /* ---------- Smooth scrolling: one loop drives everything that follows the scroll ---------- */
  let lenis = null, velocity = 0, direction = 1;
  const listeners = [];
  const onScroll = (fn) => listeners.push(fn);
  const emit = () => listeners.forEach((fn) => fn(window.scrollY));
  if (!calm && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', (l) => { velocity = l.velocity || 0; if (velocity) direction = Math.sign(velocity); emit(); });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  } else {
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => { const y = window.scrollY; if (y !== lastY) direction = Math.sign(y - lastY); lastY = y; requestAnimationFrame(emit); }, { passive: true });
  }
  const lockScroll = (on) => { if (lenis) on ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };

  /* ---------- Announcement ---------- */
  if (S && $('.ann__slider')) new S('.ann__slider', { loop: true, speed: 600, autoplay: calm ? false : { delay: 4000, disableOnInteraction: false }, navigation: { prevEl: '.ann__prev', nextEl: '.ann__next' } });

  /* ---------- Header ---------- */
  const header = $('#siteHeader');
  let lastHeaderY = 0;
  onScroll((y) => {
    header.classList.toggle('is-stuck', y > 30);
    if (y > lastHeaderY + 2 && y > window.innerHeight * 0.8) header.classList.add('is-hidden');
    else if (y < lastHeaderY - 2 || y < window.innerHeight * 0.8) header.classList.remove('is-hidden');
    lastHeaderY = y;
  });

  const drawer = $('#drawer'), burger = $('#burger');
  const setMenu = (open) => {
    drawer.classList.toggle('is-open', open); drawer.setAttribute('aria-hidden', String(!open)); burger.setAttribute('aria-expanded', String(open));
    lockScroll(open); if (open) $('#drawerClose').focus();
  };
  burger.addEventListener('click', () => setMenu(true));
  $('#drawerClose').addEventListener('click', () => setMenu(false));
  drawer.addEventListener('click', (e) => { if (e.target === drawer || e.target.closest('.drawer__nav a')) setMenu(false); });

  /* ---------- Hero banners ---------- */
  if (S && $('.hero__slider')) {
    const current = $('.hero__current');
    const hero = new S('.hero__slider', {
      loop: true, speed: calm ? 0 : 1100, parallax: !calm, grabCursor: true,
      keyboard: { enabled: true, onlyInViewport: true },
      autoplay: calm ? false : { delay: 5500, disableOnInteraction: false },
      navigation: { prevEl: '.hero__prev', nextEl: '.hero__next' },
      on: { slideChange: (s) => { current.textContent = String(s.realIndex + 1).padStart(2, '0'); } },
    });
    const play = $('.hero__play');
    if (calm) play.hidden = true;
    play.addEventListener('click', () => {
      const paused = play.getAttribute('aria-pressed') === 'true';
      paused ? hero.autoplay.start() : hero.autoplay.stop();
      play.setAttribute('aria-pressed', String(!paused)); play.setAttribute('aria-label', paused ? 'Pause slideshow' : 'Play slideshow');
    });
  }

  /* ---------- Shop by category: vertical scroll moves the row sideways ---------- */
  const cats = $('.cats'), catsTrack = $('#catsTrack');
  if (cats && catsTrack && !calm) {
    let top = 0, dist = 0, span = 1;
    const move = (y) => { catsTrack.style.transform = `translate3d(${(-clamp((y - top) / span) * dist).toFixed(1)}px,0,0)`; };
    const measure = () => {
      dist = Math.max(0, catsTrack.scrollWidth - catsTrack.parentElement.clientWidth);
      cats.style.height = `${window.innerHeight + dist}px`;
      top = cats.getBoundingClientRect().top + window.scrollY; span = Math.max(1, cats.offsetHeight - window.innerHeight);
      move(window.scrollY);
    };
    onScroll(move);
    window.addEventListener('resize', measure); window.addEventListener('load', measure);
    $$('img', catsTrack).forEach((img) => img.addEventListener('load', measure, { once: true }));
    measure();
  }

  /* ---------- Brand film ---------- */
  const film = $('.film'), video = film && $('.film__video', film);
  if (film && video) {
    let wanted = false, userPaused = false, missing = false;
    const src = $('source', video), btn = $('.film__play', film);
    if (src) src.addEventListener('error', () => { missing = true; film.classList.remove('is-playing'); });
    video.addEventListener('playing', () => film.classList.add('is-playing'));
    const sync = () => {
      if (missing || calm) return;
      if (wanted && !userPaused) { if (video.preload === 'none') { video.preload = 'auto'; video.load(); } video.play().catch(() => {}); } else video.pause();
    };
    new IntersectionObserver(([e]) => { wanted = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(film);
    btn.addEventListener('click', () => { userPaused = !userPaused; btn.setAttribute('aria-pressed', String(userPaused)); btn.setAttribute('aria-label', userPaused ? 'Play video' : 'Pause video'); sync(); });
  }

  /* ---------- Ticker: runs on its own, faster while you scroll, and turns with your scroll direction ---------- */
  const ticker = $('#ticker');
  if (ticker && !calm) {
    const set = $('.ticker__set', ticker);
    for (let i = 0; i < 3; i++) ticker.appendChild(set.cloneNode(true)).setAttribute('aria-hidden', 'true');
    let x = 0, w = 0, dir = -1, visible = false;
    const measure = () => { w = set.offsetWidth; };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(ticker);
    window.addEventListener('resize', measure); window.addEventListener('load', measure); measure();
    const loop = () => {
      if (visible && w) {
        dir += ((direction > 0 ? -1 : 1) - dir) * 0.05;
        x += dir * (0.6 + Math.min(12, Math.abs(velocity) * 0.35));
        if (x <= -w) x += w; if (x > 0) x -= w;
        ticker.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- Quick view + side drawer ---------- */
  const qtyBlock = (id) => `<div class="pdp__buy"><div class="qty" data-qty><button type="button" class="qty__btn" data-step="-1" aria-label="One less">&minus;</button><input class="qty__input" type="number" min="1" max="20" value="1" aria-label="Quantity"><button type="button" class="qty__btn" data-step="1" aria-label="One more">+</button></div><a class="btn btn--solid btn--lg pdp__add" data-cart="${id}" href="${cartUrl(id)}">Add to cart</a></div>`;
  const detailHtml = (p, titleId) => `
    <div class="qv__img"><img src="${p.img}" width="800" height="800" alt="${esc(p.name)}"></div>
    <div>
      <p class="pcard__tags">${tagsOf(p) || '&nbsp;'}</p>
      <h2 class="qv__title" id="${titleId}">${esc(p.name)}</h2>
      <p class="pdp__price">${priceHtml(p)}${p.mrp > p.price ? ` <span class="badge">Save ${rs(p.mrp - p.price)}</span>` : ''}</p>
      <p class="qv__line">${esc(p.line)}.</p>
      ${qtyBlock(p.id)}
      <a class="link-arrow" href="${p.page || p.url}">See full product details</a>
    </div>`;
  // quantity steppers anywhere on the page keep their cart links in step
  const bindQty = (root) => $$('[data-qty]', root).forEach((q) => {
    const input = $('.qty__input', q);
    const update = () => {
      const n = clamp(parseInt(input.value, 10) || 1, 1, 20); input.value = n;
      const scope = q.closest('.pdp__info, .qv, .side__panel') || root;
      $$('[data-cart]', scope).forEach((a) => { a.href = cartUrl(a.dataset.cart, n); });
      if (scope.classList && scope.classList.contains('pdp__info')) {
        $('#pdpAdd').href = cartUrl(3311, n);
        $('#pdpNow').href = `${STORE}checkout/?add-to-cart=3311${n > 1 ? `&quantity=${n}` : ''}`;
      }
    };
    $$('.qty__btn', q).forEach((b) => b.addEventListener('click', () => { input.value = (parseInt(input.value, 10) || 1) + Number(b.dataset.step); update(); }));
    input.addEventListener('change', update);
  });
  const modal = $('#quickView'), side = $('#sideDrawer');
  let lastFocus = null;
  const openLayer = (layer, body, p) => {
    if (!p) return;
    lastFocus = document.activeElement;
    // the quick view body is already the .qv grid; the side drawer body needs its own wrapper
    body.innerHTML = layer === modal ? detailHtml(p, 'qvTitle') : `<div class="qv">${detailHtml(p, 'sideTitle')}</div>`;
    bindQty(body);
    layer.classList.add('is-open'); layer.setAttribute('aria-hidden', 'false'); lockScroll(true);
    $('[data-close]', layer).focus();
  };
  const closeLayer = (layer) => {
    if (!layer.classList.contains('is-open')) return;
    layer.classList.remove('is-open'); layer.setAttribute('aria-hidden', 'true'); lockScroll(false);
    if (lastFocus) lastFocus.focus();
  };
  [modal, side].forEach((layer) => layer.addEventListener('click', (e) => { if (e.target === layer || e.target.closest('[data-close]')) closeLayer(layer); }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    closeLayer(modal); closeLayer(side); if (drawer.classList.contains('is-open')) setMenu(false);
  });
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quick]');
    if (q) { e.preventDefault(); openLayer(modal, $('#qvBody'), BY[q.dataset.quick]); }
  });

  /* ---------- Shop the look ---------- */
  const LOOKS = [
    { img: 'assets/img/look-mango.jpg', alt: 'Punjabi Mango Pickle with Sweet Lemon Pickle and Green Chilli Khatta Pickle', ids: [3305, 3311, 3273] },
    { img: 'assets/img/look-chutney.jpg', alt: 'Mango Sweet Lachha Chutney with Garlic Khatti Meethi Chutney and Ginger Chutney', ids: [3248, 3225, 3255] },
    { img: 'assets/img/look-winter.jpg', alt: 'Gobhi Gajar Shalgam Pickle with Green Chilli Khatta Pickle and Sweet Lemon Pickle', ids: [3273, 3267, 3305] },
  ];
  if (S && $('#lookCards')) {
    const img = $('#lookImg'), spots = $$('#lookFrame .spot'), wrap = $('#lookCards .swiper-wrapper');
    const render = (i) => { wrap.innerHTML = LOOKS[i].ids.map((id) => cardHtml(BY[id])).join(''); };
    render(0);
    const cards = new S('#lookCards', {
      slidesPerView: 1, spaceBetween: 20, speed: 600, grabCursor: true, initialSlide: 1,
      navigation: { prevEl: '.look__prev', nextEl: '.look__next' },
      breakpoints: { 520: { slidesPerView: 1.4 } },
      on: { slideChange: (s) => spots.forEach((sp, k) => sp.classList.toggle('is-active', k === s.activeIndex)) },
    });
    spots.forEach((sp, k) => sp.classList.toggle('is-active', k === 1));
    spots.forEach((sp) => sp.addEventListener('click', () => cards.slideTo(Number(sp.dataset.slot))));
    $$('.look__thumb').forEach((t) => t.addEventListener('click', () => {
      const i = Number(t.dataset.look);
      $$('.look__thumb').forEach((o) => { o.classList.toggle('is-active', o === t); o.setAttribute('aria-selected', String(o === t)); });
      img.classList.add('is-fading');
      setTimeout(() => { img.src = LOOKS[i].img; img.alt = LOOKS[i].alt; render(i); cards.update(); cards.slideTo(1, 0); img.classList.remove('is-fading'); }, calm ? 0 : 260);
    }));
  }

  /* ---------- Products with tabs ---------- */
  let range = null, rangeCat = 'mango';
  const rangeEl = $('#rangeSwiper'), rangeTrack = $('#rangeTrack');
  const fillRange = (cat) => { rangeTrack.innerHTML = ALL.filter((p) => p.cat === cat).slice(0, 12).map((p) => cardHtml(p)).join(''); };
  const setTab = (cat) => {
    if (!rangeEl || cat === rangeCat) return;
    rangeCat = cat;
    $$('.range .tab').forEach((t) => { const on = t.dataset.cat === cat; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', String(on)); });
    rangeEl.classList.add('is-swapping');
    setTimeout(() => { fillRange(cat); if (range) { range.update(); range.slideTo(0, 0); } rangeEl.classList.remove('is-swapping'); }, calm ? 0 : 300);
  };
  if (S && rangeEl) {
    fillRange(rangeCat);
    range = new S(rangeEl, { slidesPerView: 'auto', spaceBetween: 24, speed: 650, grabCursor: true, watchOverflow: true, navigation: { prevEl: '.range__prev', nextEl: '.range__next' }, breakpoints: { 0: { spaceBetween: 16 }, 768: { spaceBetween: 20 }, 1101: { spaceBetween: 24 } } });
    $$('.range .tab').forEach((t) => t.addEventListener('click', () => setTab(t.dataset.cat)));
  }
  // category cards and picture tiles open the right tab on the way down
  $$('[data-tab]').forEach((a) => a.addEventListener('click', () => setTab(a.dataset.tab)));

  /* ---------- Featured product ---------- */
  if (S && $('#pdpMain')) {
    const thumbs = new S('#pdpThumbs', { direction: 'vertical', slidesPerView: 'auto', spaceBetween: 12, watchSlidesProgress: true, breakpoints: { 0: { direction: 'horizontal' }, 768: { direction: 'vertical' } } });
    new S('#pdpMain', { speed: 600, grabCursor: true, thumbs: { swiper: thumbs } });
  }
  bindQty($('#featured') || document);

  /* ---------- Compare: one column per product, every attribute on the same row ---------- */
  const TASTES = FLAVOUR;
  const COMPARE = [
    { id: 3311, taste: ['khatta'], heat: 2, oil: 'Pure mustard oil', main: 'Raw mango, hand cut', pairs: 'Parathas and dal-chawal' },
    { id: 3305, taste: ['khatta', 'meetha'], heat: 1, oil: 'Oil-free', main: 'Lemon with ajwain', pairs: 'Khichdi and curd rice' },
    { id: 3273, taste: ['khatta', 'teekha'], heat: 3, oil: 'Pure mustard oil', main: 'Fresh green chilli', pairs: 'Dal-chawal and snacks' },
    { id: 3225, taste: ['khatta', 'meetha'], heat: 1, oil: 'Oil-free', main: 'Shredded raw mango', pairs: 'Parathas and mathri' },
  ];
  const ICON = {
    drop: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" /></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7" /></svg>',
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.6 2.5L16 9.5" /></svg>',
    plate: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /></svg>',
    chili: '<svg viewBox="0 0 24 24"><path d="M14 6c-1-2 0-3 2-3M8 20c6 0 11-5 10-11-.3-1.6-3-2.4-4-1-2 3-5 6-8 7-2 .7-1.5 5 2 5z" /></svg>',
  };
  const HEAT = ['', 'Mild', 'Medium', 'Hot'];
  const grid = $('#compareGrid');
  if (grid) {
    grid.innerHTML = COMPARE.map((c) => {
      const p = BY[c.id]; if (!p) return '';
      const cell = (title, body, cls = '') => `<div class="cmp-cell ${cls}"${title ? ` data-title="${title}"` : ''}>${body}</div>`;
      const line = (icon, text, cls = '') => `<p class="cmp-info ${cls}"><span class="cmp-info__icon" aria-hidden="true">${ICON[icon]}</span>${esc(text)}</p>`;
      const tastes = c.taste.map((t) => `<span class="cmp-dot" style="--dot:${TASTES[t][1]}" title="${TASTES[t][0]}"></span>`).join('');
      const heat = [1, 2, 3].map((n) => `<span class="cmp-heat__pip${n <= c.heat ? ' is-on' : ''}">${ICON.chili}</span>`).join('');
      return `<div class="cmp-col" role="listitem">
        ${cell('', `<a class="cmp-media" href="${p.page}"><img src="${p.img}" width="1000" height="1000" alt="${esc(p.name)}" loading="lazy"></a>
          <a class="cmp-name" href="${p.page}">${esc(p.name)}</a>
          <p class="cmp-price">${rs(p.price)}${p.mrp > p.price ? ` <s>${rs(p.mrp)}</s>` : ''}</p>`, 'cmp-cell--head')}
        ${cell('Taste', `<div class="cmp-dots">${tastes}<span class="cmp-dots__label">${c.taste.map((t) => TASTES[t][0]).join(' &amp; ')}</span></div>`)}
        ${cell('Heat', `<div class="cmp-heat" aria-label="Heat: ${HEAT[c.heat]}">${heat}<span class="cmp-heat__label">${HEAT[c.heat]}</span></div>`)}
        ${cell('Pack size', `<div class="cmp-pills"><span class="cmp-pill is-on">500 g</span></div>`)}
        ${cell('Made with', line(c.oil === 'Oil-free' ? 'leaf' : 'drop', c.oil))}
        ${cell('Main ingredient', line('check', c.main))}
        ${cell('Best with', line('plate', c.pairs))}
        ${cell('', `<a class="btn btn--solid btn--sm" href="${cartUrl(p.id, 1)}">Add to cart</a>
          <a class="btn btn--outline btn--sm" href="${p.page}">View details</a>`, 'cmp-cell--actions')}
      </div>`;
    }).join('');
  }

  /* ---------- Hotspots that open the side drawer ---------- */
  $$('.spots .spot').forEach((sp) => sp.addEventListener('click', () => openLayer(side, $('#sideBody'), BY[sp.dataset.pid])));
  // "In this picture" list: same drawer as the hotspots, and hovering a card lights up its jar's hotspot
  $$('.spots__item').forEach((it) => {
    const p = BY[it.dataset.pid]; if (!p) return;
    it.innerHTML = `<img src="${p.img}" alt="" width="1000" height="1000" loading="lazy"><span><b>${esc(p.name)}</b><small>${rs(p.price)}</small></span>`;
    it.setAttribute('aria-label', `Quick view: ${p.name}`);
    const spot = $(`.spots .spot[data-pid="${p.id}"]`);
    it.addEventListener('click', () => openLayer(side, $('#sideBody'), p));
    ['mouseenter', 'focus'].forEach((ev) => it.addEventListener(ev, () => spot && spot.classList.add('is-lit')));
    ['mouseleave', 'blur'].forEach((ev) => it.addEventListener(ev, () => spot && spot.classList.remove('is-lit')));
  });

  /* ---------- Build a box ---------- */
  const PICKS = [3311, 3305, 3273, 3225, 3267, 3248, 4513, 4490, 3341, 4534, 3236, 4531];
  const picksEl = $('#boxPicks');
  if (picksEl) {
    const chosen = [];
    const slots = $('#boxSlots'), totalEl = $('#boxTotal'), saveEl = $('#boxSave'), addBtn = $('#boxAdd'), hint = $('#boxHint');
    picksEl.innerHTML = PICKS.map((id) => BY[id]).filter(Boolean).map((p) => `<button class="pick" type="button" aria-pressed="false" data-id="${p.id}"><img src="${p.img}" width="800" height="800" alt="" loading="lazy"><b>${esc(p.name)}</b><span>${priceHtml(p)}</span></button>`).join('');
    const paint = () => {
      $$('.pick', picksEl).forEach((b) => b.setAttribute('aria-pressed', String(chosen.includes(Number(b.dataset.id)))));
      slots.innerHTML = [0, 1, 2].map((i) => {
        const p = BY[chosen[i]];
        return p ? `<li><img src="${p.img}" alt="" width="800" height="800"><span>${esc(p.name)}</span><button type="button" data-remove="${p.id}" aria-label="Remove ${esc(p.name)}">&times;</button></li>` : `<li class="is-empty">Jar ${i + 1}</li>`;
      }).join('');
      const total = chosen.reduce((s, id) => s + BY[id].price, 0), mrp = chosen.reduce((s, id) => s + BY[id].mrp, 0);
      totalEl.textContent = rs(total);
      saveEl.textContent = mrp > total ? `You save ${rs(mrp - total)} on MRP` : '';
      addBtn.disabled = chosen.length < 3;
      hint.textContent = chosen.length < 3 ? `Pick ${3 - chosen.length} more ${3 - chosen.length === 1 ? 'jar' : 'jars'} to continue.` : 'Ready. Your three jars go to the cart together.';
    };
    picksEl.addEventListener('click', (e) => {
      const b = e.target.closest('.pick'); if (!b) return;
      const id = Number(b.dataset.id), at = chosen.indexOf(id);
      if (at > -1) chosen.splice(at, 1); else if (chosen.length < 3) chosen.push(id); else { chosen.shift(); chosen.push(id); }
      paint();
    });
    slots.addEventListener('click', (e) => { const r = e.target.closest('[data-remove]'); if (r) { chosen.splice(chosen.indexOf(Number(r.dataset.remove)), 1); paint(); } });
    addBtn.addEventListener('click', async () => {
      if (chosen.length < 3) return;
      // On the store's own domain the three jars are added one after another, then the cart opens.
      if (/(^|\.)mommaderasoi\.in$/.test(location.hostname)) {
        addBtn.disabled = true; addBtn.textContent = 'Adding...';
        for (const id of chosen) { try { await fetch(`/?add-to-cart=${id}`, { credentials: 'include' }); } catch (_) { /* keep going */ } }
        location.href = '/cart/';
        return;
      }
      // Anywhere else the store's cart can only take one jar per link, so offer each one.
      hint.innerHTML = 'Add each jar to your cart: ' + chosen.map((id) => `<a class="link-arrow" href="${cartUrl(id)}">${esc(BY[id].name)}</a>`).join(' ');
    });
    paint();
  }

  /* ---------- Picture tiles + stories + reviews sliders ---------- */
  if (S && $('#tiles')) new S('#tiles', { slidesPerView: 'auto', spaceBetween: 20, speed: 650, grabCursor: true, mousewheel: { forceToAxis: true }, watchOverflow: true, navigation: { prevEl: '.tiles__prev', nextEl: '.tiles__next' } });
  $$('.reel').forEach((st) => {
    const p = BY[st.dataset.pid]; if (!p) return;
    $('.reel__tag', st).innerHTML = `<img src="${p.img}" alt="" width="800" height="800" loading="lazy"><span><b>${esc(p.name)}</b>${rs(p.price)}</span>`;
    st.setAttribute('aria-label', `Quick view: ${p.name}`);
    st.addEventListener('click', () => openLayer(modal, $('#qvBody'), p));
  });
  if (S && $('#feed')) {
    // moves on its own (one reel every 3s, back to the start at the end); hover or the button pauses it
    const feed = new S('#feed', { slidesPerView: 'auto', spaceBetween: 16, speed: 700, grabCursor: true, mousewheel: { forceToAxis: true }, rewind: true,
      autoplay: calm ? false : { delay: 3000, disableOnInteraction: false, pauseOnMouseEnter: true },
      pagination: { el: '.feed__dots', clickable: true, bulletElement: 'button' } });
    const fplay = $('.feed__play');
    if (calm) fplay.hidden = true;
    fplay.addEventListener('click', () => {
      const paused = fplay.getAttribute('aria-pressed') === 'true';
      paused ? feed.autoplay.start() : feed.autoplay.stop();
      fplay.setAttribute('aria-pressed', String(!paused)); fplay.setAttribute('aria-label', paused ? 'Pause slideshow' : 'Play slideshow');
    });
  }
  $$('.review').forEach((r) => {
    const p = BY[r.dataset.pid], a = $('.review__product', r); if (!p || !a) return;
    a.href = p.page; a.innerHTML = `<img src="${p.img}" alt="" width="800" height="800" loading="lazy"><span><b>${esc(p.name)}</b>${rs(p.price)}</span>`;
  });
  if (S && $('#reviews')) new S('#reviews', { slidesPerView: 'auto', spaceBetween: 20, speed: 650, grabCursor: true, navigation: { prevEl: '.reviews__prev', nextEl: '.reviews__next' } });

  /* ---------- Words past a growing picture ---------- */
  const grow = $('#grow');
  if (grow && !calm) {
    const words = $('#growWords').parentElement, media = $('#growMedia'), copy = $('#growCopy');
    let top = 0, span = 1;
    const measure = () => { top = grow.getBoundingClientRect().top + window.scrollY; span = Math.max(1, grow.offsetHeight - window.innerHeight); };
    const move = (y) => {
      const p = clamp((y - top) / span);
      words.style.transform = `translate3d(${(-p * (words.scrollWidth - window.innerWidth * 0.4)).toFixed(1)}px,-50%,0)`;
      const s = 0.5 + 0.5 * clamp(p / 0.7);
      media.style.transform = `scale(${s.toFixed(3)})`;
      copy.classList.toggle('is-in', p > 0.72);
    };
    window.addEventListener('resize', measure); window.addEventListener('load', measure); measure();
    onScroll(move); move(window.scrollY);
  }

  /* ---------- Front / back label ---------- */
  const cmp = $('#labelsCompare');
  if (cmp) {
    const range2 = $('.compare-img__range', cmp);
    range2.addEventListener('input', () => cmp.style.setProperty('--pos', `${range2.value}%`));
    $$('.labels .tab').forEach((t) => t.addEventListener('click', () => {
      $$('.labels .tab').forEach((o) => { o.classList.toggle('is-active', o === t); o.setAttribute('aria-selected', String(o === t)); });
      $('.compare-img__front', cmp).src = t.dataset.front; $('.compare-img__back', cmp).src = t.dataset.back;
    }));
  }

  /* ---------- What goes into a jar: the clip plays only while it is on screen ---------- */
  const iVideo = $('#insideVideo'), iPlay = $('#insidePlay');
  if (iVideo) {
    let userPaused = calm;               // reduced motion: start paused, the button still plays it
    const setBtn = () => { const paused = iVideo.paused; iPlay.setAttribute('aria-pressed', String(paused)); iPlay.setAttribute('aria-label', paused ? 'Play video' : 'Pause video'); };
    iVideo.addEventListener('play', setBtn); iVideo.addEventListener('pause', setBtn);
    iPlay.addEventListener('click', () => { if (iVideo.paused) { userPaused = false; iVideo.play().catch(() => {}); } else { userPaused = true; iVideo.pause(); } });
    let inView = false;
    const tryPlay = () => { if (inView && !userPaused) iVideo.play().catch(() => {}); };
    // if the first play comes before the clip has loaded, start it as soon as it can play
    iVideo.addEventListener('canplay', tryPlay);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        if (inView) { iVideo.preload = 'auto'; tryPlay(); } else iVideo.pause();
      }, { threshold: 0.25 }).observe(iVideo);
    }
    setBtn();
  }

  /* ---------- Feature pins ---------- */
  const pins = $$('.pin');
  pins.forEach((pin) => $('.spot', pin).addEventListener('click', (e) => {
    e.stopPropagation();
    const open = !pin.classList.contains('is-open');
    pins.forEach((o) => { o.classList.remove('is-open'); $('.spot', o).setAttribute('aria-expanded', 'false'); });
    pin.classList.toggle('is-open', open); $('.spot', pin).setAttribute('aria-expanded', String(open));
  }));
  document.addEventListener('click', () => pins.forEach((o) => o.classList.remove('is-open')));

  /* ---------- Story blocks swap the sticky picture ---------- */
  const storyImgs = $$('.story__media img');
  if (storyImgs.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) storyImgs.forEach((img, k) => img.classList.toggle('is-on', k === Number(e.target.dataset.i)));
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('.story__block').forEach((b) => io.observe(b));
  }

  /* ---------- Reveals ---------- */
  const reveals = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !calm) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.2 });
    reveals.forEach((el) => io.observe(el));
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------- In-page links glide with Lenis ---------- */
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const target = id === '#top' ? document.body : $(id); if (!target) return;
    e.preventDefault();
    const y = id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 80;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
  }));

  /* ---------- Back to top: appears after the first screen, its ring fills with how far you've read ---------- */
  const toTop = document.createElement('button');
  toTop.type = 'button'; toTop.className = 'to-top'; toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = `<svg class="to-top__ring" viewBox="0 0 52 52" aria-hidden="true"><circle class="to-top__track" cx="26" cy="26" r="23" /><circle class="to-top__fill" cx="26" cy="26" r="23" /></svg>
    <span class="to-top__arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" /></svg></span><span class="to-top__tip">Back to top</span>`;
  document.body.appendChild(toTop);
  const ringFill = $('.to-top__fill', toTop), RING = 2 * Math.PI * 23;
  ringFill.style.strokeDasharray = RING;
  const updateTop = (y) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    ringFill.style.strokeDashoffset = (RING * (1 - Math.min(1, y / max))).toFixed(1);
    toTop.classList.toggle('is-on', y > window.innerHeight * 0.6);
    // lift above the product page's sticky buy bar when it is showing
    const bar = $('#buybar'); toTop.classList.toggle('is-lifted', !!(bar && bar.classList.contains('is-on')));
  };
  onScroll(updateTop); updateTop(window.scrollY);
  toTop.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    const skip = $('.skip-link'); if (skip) setTimeout(() => (document.querySelector('.brand') || skip).focus({ preventScroll: true }), calm ? 0 : 1400);
  });

  /* ---------- Shared with other pages (collection.js) ---------- */
  window.MMR_UI = { cardHtml, openLayer, closeLayer, modal, side, lockScroll, lenis, calm, rs, esc };
})();
