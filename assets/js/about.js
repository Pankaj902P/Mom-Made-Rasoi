/* Mom Made Rasoi · version 3 · about page: product counts on the category cards, from products.js */
(() => {
  const COLLS = window.MMR_COLLECTIONS || [];
  document.querySelectorAll('[data-count]').forEach((card) => {
    const c = COLLS.find((x) => x.slug === card.dataset.count);
    const n = card.querySelector('.acat__n');
    if (c && n) n.textContent = `${c.ids.length} ${c.ids.length === 1 ? 'product' : 'products'}`;
  });
})();
