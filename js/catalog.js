/* ========================================
   HEET LAB — Catalog Page
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('catalogGrid');
  if (!grid) return; // Только на catalog.html

  const params = new URLSearchParams(window.location.search);
  const categoryId = params.get('category');

  if (!categoryId) {
    grid.innerHTML = '<p>Категория не указана.</p>';
    return;
  }

  const category = CATEGORIES.find(c => c.id === categoryId);

  // Обновить заголовок и breadcrumbs
  const titleEl = document.getElementById('catalogTitle');
  const descEl = document.getElementById('catalogDesc');
  const breadcrumbEl = document.getElementById('breadcrumbCategory');

  if (category) {
    if (titleEl) titleEl.textContent = category.name;
    if (descEl) descEl.textContent = category.description;
    if (breadcrumbEl) breadcrumbEl.textContent = category.name;
    document.title = `${category.name} — HEET LAB`;
  }

  // Фильтрация товаров
  let products;
  if (categoryId === 'bestsellers') {
    products = PRODUCTS.filter(p => p.isBestseller);
  } else {
    products = PRODUCTS.filter(p => p.category === categoryId);
  }

  if (products.length === 0) {
    grid.innerHTML = '<p style="opacity:0.5;padding:24px 0;">Товары в данной категории скоро появятся.</p>';
    return;
  }

  grid.innerHTML = products.map(product => createProductCard(product)).join('');
});
