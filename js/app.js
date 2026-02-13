/* ========================================
   HEET LAB — App (Navigation, Renders)
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initHeroSlideshow();
  renderNewArrivals();
  renderCategories();
});

/* ——— Hero Slideshow ——— */
function initHeroSlideshow() {
  const slides = document.querySelectorAll('.hero__slide');
  if (slides.length <= 1) return;
  let current = 0;
  setInterval(() => {
    slides[current].classList.remove('hero__slide--active');
    current = (current + 1) % slides.length;
    slides[current].classList.add('hero__slide--active');
  }, 5000);
}

/* ——— Mobile Menu ——— */
function initMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuCloseBtn = document.getElementById('menuCloseBtn');

  if (!burgerBtn || !mobileMenu) return;

  burgerBtn.addEventListener('click', () => {
    mobileMenu.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  menuCloseBtn.addEventListener('click', closeMobileMenu);

  // Закрытие по клику на ссылку
  mobileMenu.querySelectorAll('.mobile-menu__link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  }
}

/* ——— Render New Arrivals ——— */
function renderNewArrivals() {
  const grid = document.getElementById('newArrivalsGrid');
  if (!grid) return;

  const newProducts = PRODUCTS.filter(p => p.isNew).slice(0, 8);

  grid.innerHTML = newProducts.map(product => createProductCard(product)).join('');
}

/* ——— Render Categories ——— */
function renderCategories() {
  const grid = document.getElementById('categoriesGrid');
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map(cat => {
    const imageContent = cat.image
      ? `<img src="${cat.image}" alt="${cat.name}" loading="lazy">`
      : `<span class="category-card__placeholder">${cat.name.charAt(0)}</span>`;
    return `
    <a href="catalog.html?category=${cat.id}" class="category-card">
      <div class="category-card__image-wrap">
        ${imageContent}
      </div>
      <div class="category-card__body">
        <h3 class="category-card__name">${cat.name}</h3>
        <span class="category-card__link">Подробнее</span>
      </div>
    </a>
  `;
  }).join('');
}

/* ——— Product Card Template ——— */
function createProductCard(product) {
  const badgeHTML = product.isNew
    ? '<span class="product-card__badge">New</span>'
    : '';

  return `
    <article class="product-card">
      <a href="product.html?id=${product.id}" class="product-card__link">
        <div class="product-card__image-wrap">
          ${badgeHTML}
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>
        <div class="product-card__body">
          <h3 class="product-card__name">${product.name}</h3>
          <p class="product-card__volume">${product.volume}</p>
          <p class="product-card__price">${formatPrice(product.price)}</p>
        </div>
      </a>
      <div class="product-card__body product-card__body--action">
        <button class="product-card__add-btn" data-product-id="${product.id}">В корзину</button>
      </div>
    </article>
  `;
}
