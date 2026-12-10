/* ==========================================================================
   Mom Made Rasoi · version 3 · product page
   Everything comes from products.js (name, price, ids, store links) and product-details.js
   (the store's own description and gallery). Cards and quick view come from main.js.
   ========================================================================== */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const UI = window.MMR_UI || {};
  const BY = window.MMR_BY_ID || {};
  const DETAILS = window.MMR_DETAILS || {};
  const ORDER = window.MMR_ORDER || {};
  const COLLS = window.MMR_COLLECTIONS || [];
  const STORE = window.MMR_STORE || 'https://mommaderasoi.in/';
  const S = window.Swiper;
  const rs = (n) => `₹${n}`;
  const esc = UI.esc || ((s) => String(s));
  const cartUrl = (id, q = 1) => `${STORE}cart/?add-to-cart=${id}${q > 1 ? `&quantity=${q}` : ''}`;
  const buyUrl = (id, q = 1) => `${STORE}checkout/?add-to-cart=${id}${q > 1 ? `&quantity=${q}` : ''}`;

  const id = Number(new URLSearchParams(location.search).get('id')) || 3311;
  const p = BY[id] || BY[3311];
  const d = DETAILS[p.id] || { gallery: [p.img], points: [] };

  // the collection this jar belongs to: a real store category first, then its taste group
  const coll = ['mango', 'flour', 'lemon', 'chilli', 'chutney', 'veg', 'pickles'].map((s) => COLLS.find((c) => c.slug === s)).find((c) => c && c.ids.includes(p.id)) || COLLS[0];
  const mustard = /mustard oil/i.test(`${d.about || ''} ${(d.points || []).map((x) => x.join(' ')).join(' ')}`);

  /* ---------- Page text ---------- */
  document.title = `${p.name} | Mom Made Rasoi`;
  $('meta[name="description"]').setAttribute('content', d.about ? d.about.slice(0, 155) : `${p.name}: ${p.line}.`);
  $('#crumbColl').textContent = coll.name; $('#crumbColl').href = `collection.html${coll.slug === 'all' ? '' : `?c=${coll.slug}`}`;
  $('#crumbName').textContent = p.name;
  $('#pdLine').textContent = d.line || p.line;
  $('#pdTitle').textContent = p.name;
  const chips = [p.pack && '500 g jar', p.oilFree && 'Oil-free', !p.oilFree && mustard && 'Pure mustard oil', coll.name].filter(Boolean);
  $('#pdChips').innerHTML = chips.map((c) => `<span class="pd__chip">${esc(c)}</span>`).join('');
  $('#pdPrice').textContent = rs(p.price);
  if (p.mrp > p.price) {
    $('#pdMrp').textContent = rs(p.mrp);
    const off = Math.round((1 - p.price / p.mrp) * 100);
    $('#pdOff').textContent = `Save ${rs(p.mrp - p.price)} (${off}% off)`;
    $('#pdSaveBadge').textContent = `${off}% off`; $('#pdSaveBadge').hidden = false;
  } else { $('#pdMrp').remove(); $('#pdOff').remove(); }
  const about = $('#pdAbout');
  about.textContent = d.about || `${p.line}.`;
  // long descriptions fold to four lines with a "Read more"
  requestAnimationFrame(() => {
    if (about.scrollHeight > about.clientHeight + 4) {
      const more = $('#pdMore'); more.hidden = false;
      more.addEventListener('click', () => { const open = about.classList.toggle('is-open'); more.textContent = open ? 'Read less' : 'Read more'; });
    }
  });
  /* ---------- Product details: the same rows as the home page's compare table ---------- */
  const FLAVOUR = { khatta: ['Khatta', '#F2C230'], meetha: ['Meetha', '#E8891A'], teekha: ['Teekha', '#D2412C'] };
  const ICON = {
    drop: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z" /></svg>',
    leaf: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7" /></svg>',
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.6 2.5L16 9.5" /></svg>',
    plate: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /></svg>',
    chili: '<svg viewBox="0 0 24 24"><path d="M14 6c-1-2 0-3 2-3M8 20c6 0 11-5 10-11-.3-1.6-3-2.4-4-1-2 3-5 6-8 7-2 .7-1.5 5 2 5z" /></svg>',
  };
  const HEAT = ['', 'Mild', 'Medium', 'Hot'];
  const line = (icon, text) => `<span class="pd-spec__ic" aria-hidden="true">${ICON[icon]}</span>${esc(text)}`;
  const taste = (p.taste || []).filter((k) => FLAVOUR[k]);
  // a row only appears when its value is known (the flour mixtures, for example, have no taste or heat)
  const rows = [
    taste.length && ['Taste', `<span class="pd-spec__dots">${taste.map((k) => `<i style="--dot:${FLAVOUR[k][1]}" title="${FLAVOUR[k][0]}"></i>`).join('')}</span>${taste.map((k) => FLAVOUR[k][0]).join(' &amp; ')}`],
    p.heat && ['Heat', `<span class="pd-spec__heat" aria-label="Heat: ${HEAT[p.heat]}">${[1, 2, 3].map((n) => `<span class="pd-spec__pip${n <= p.heat ? ' is-on' : ''}" aria-hidden="true">${ICON.chili}</span>`).join('')}</span>${HEAT[p.heat]}`],
    p.pack && ['Pack size', '<span class="pd-spec__pill">500 g</span>'],
    (p.oilFree || mustard) && ['Made with', p.oilFree ? line('leaf', 'Oil-free') : line('drop', 'Pure mustard oil')],
    p.main && ['Main ingredient', line('check', p.main)],
    p.pairs && ['Best with', line('plate', p.pairs)],
  ].filter(Boolean);
  $('#pdSpec').innerHTML = rows.map(([k, v]) => `<div class="pd-spec__row"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  if (!rows.length) $('#pdSpec').closest('.acc__item').remove();

  // highlights: the store's points, kept short (the details above now carry the key facts)
  const points = (d.points || []).filter((x) => x[1]).slice(0, 3);
  $('#pdPoints').innerHTML = points.length
    ? points.map(([t, txt]) => `<li>${t ? `<b>${esc(t)}</b>` : ''}<span>${esc(txt)}</span></li>`).join('')
    : `<li><span>${esc(p.line)}.</span></li>`;
  $('#pdStore').href = p.url;

  /* ---------- Gallery: main slider, thumbnails, hover zoom ---------- */
  const labels = ['Front of the jar', 'Back label', 'Taste meter'];
  const imgs = d.gallery && d.gallery.length ? d.gallery : [p.img];
  $('#pdMainWrap').innerHTML = imgs.map((src, i) => `<div class="swiper-slide pd__slide"><div class="pd__zoom"><img src="${src}" width="1000" height="1000" alt="${esc(p.name)}: ${labels[i] || 'photo'}"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div></div>`).join('');
  $('#pdThumbsWrap').innerHTML = imgs.map((src, i) => `<div class="swiper-slide"><img src="${src}" width="1000" height="1000" alt="" loading="lazy"><span class="sr-only">${labels[i] || 'Photo'}</span></div>`).join('');
  $('#pdTotal').textContent = imgs.length;
  if (imgs.length < 2) document.querySelector('.pd__gallery').classList.add('is-single');
  if (S) {
    const thumbs = new S('#pdThumbs', { direction: 'vertical', slidesPerView: 'auto', spaceBetween: 12, watchSlidesProgress: true, breakpoints: { 0: { direction: 'horizontal' }, 768: { direction: 'vertical' } } });
    new S('#pdMain', { speed: 600, grabCursor: true, thumbs: { swiper: thumbs }, navigation: { prevEl: '.pd__prev', nextEl: '.pd__next' },
      on: { slideChange: (s) => { $('#pdNow').textContent = s.activeIndex + 1; } } });
  }
  // the image follows the cursor at 1.8x on devices with a mouse
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.pd__zoom').forEach((z) => {
      const img = $('img', z);
      z.addEventListener('mousemove', (e) => { const r = z.getBoundingClientRect(); img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; z.classList.add('is-zoom'); });
      z.addEventListener('mouseleave', () => z.classList.remove('is-zoom'));
    });
  }

  /* ---------- Quantity keeps every cart link in step ---------- */
  const input = $('#pdQtyInput');
  const setLinks = () => {
    const n = Math.min(20, Math.max(1, parseInt(input.value, 10) || 1)); input.value = n;
    $('#pdAdd').href = cartUrl(p.id, n); $('#pdBuyNow').href = buyUrl(p.id, n); $('#bbAdd').href = cartUrl(p.id, n);
  };
  document.querySelectorAll('#pdQty .qty__btn').forEach((b) => b.addEventListener('click', () => { input.value = (parseInt(input.value, 10) || 1) + Number(b.dataset.step); setLinks(); }));
  input.addEventListener('change', setLinks);
  setLinks();

  /* ---------- Sticky buy bar once the buy box is out of view ---------- */
  $('#bbImg').src = p.img; $('#bbName').textContent = p.name;
  $('#bbPrice').innerHTML = `${rs(p.price)}${p.mrp > p.price ? ` <s>${rs(p.mrp)}</s>` : ''}`;
  const bar = $('#buybar');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      const show = !e.isIntersecting && e.boundingClientRect.top < 0;
      bar.classList.toggle('is-on', show); bar.setAttribute('aria-hidden', String(!show)); $('#bbAdd').tabIndex = show ? 0 : -1;
    }).observe($('#pdBuy'));
  }

  /* ---------- More from the same collection, best sellers first ---------- */
  const rBest = (x) => { const i = (ORDER.best || []).indexOf(x); return i < 0 ? 999 : i; };
  let rel = coll.ids.filter((x) => x !== p.id).sort((a, b) => rBest(a) - rBest(b));
  if (rel.length < 4) rel = rel.concat((ORDER.best || []).filter((x) => x !== p.id && !rel.includes(x))).slice(0, 10);
  $('#relName').textContent = coll.slug === 'all' ? 'from our kitchen' : coll.name.toLowerCase();
  $('#relatedWrap').innerHTML = rel.slice(0, 10).map((x) => BY[x] && UI.cardHtml ? UI.cardHtml(BY[x]) : '').join('');
  if (S) new S('#related', { slidesPerView: 'auto', spaceBetween: 24, speed: 650, grabCursor: true, watchOverflow: true, navigation: { prevEl: '.related__prev', nextEl: '.related__next' }, breakpoints: { 0: { spaceBetween: 14 }, 768: { spaceBetween: 20 }, 1101: { spaceBetween: 24 } } });
})();
