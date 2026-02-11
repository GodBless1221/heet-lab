/* ========================================
   HEET LAB — Product Detail Page
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('pdpContent');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const productId = parseInt(params.get('id'), 10);

  if (!productId) {
    container.innerHTML = '<p style="padding:48px 0;opacity:0.5;">Товар не найден.</p>';
    return;
  }

  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) {
    container.innerHTML = '<p style="padding:48px 0;opacity:0.5;">Товар не найден.</p>';
    return;
  }

  const category = CATEGORIES.find(c => c.id === product.category);

  // Update page title
  document.title = `${product.name} — HEET LAB`;

  // Breadcrumbs
  const breadcrumbCatLink = document.getElementById('breadcrumbCatLink');
  const breadcrumbProduct = document.getElementById('breadcrumbProduct');
  if (breadcrumbCatLink && category) {
    breadcrumbCatLink.href = `catalog.html?category=${category.id}`;
    breadcrumbCatLink.textContent = category.name;
  }
  if (breadcrumbProduct) {
    breadcrumbProduct.textContent = product.name;
  }

  // Gallery images
  const gallery = product.gallery || [product.image];

  // Volume selector HTML
  let volumeHTML = '';
  if (product.volumes && product.volumes.length > 1) {
    volumeHTML = `
      <div class="pdp__volumes">
        <span class="pdp__volumes-label">Объём</span>
        <div class="pdp__volumes-options">
          ${product.volumes.map((v, i) => `
            <button class="pdp__volume-btn ${v.label === product.volume ? 'active' : ''}"
                    data-price="${v.price}" data-label="${v.label}">
              ${v.label}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Accordion sections
  const accordions = [];
  if (product.description) {
    accordions.push({ title: 'Описание', content: product.description });
  }
  if (product.usage) {
    accordions.push({ title: 'Применение', content: product.usage });
  }
  if (product.notes) {
    accordions.push({ title: 'Аромат / ноты', content: product.notes });
  }
  if (product.ingredients) {
    accordions.push({ title: 'Состав (INCI)', content: product.ingredients });
  }

  const accordionHTML = accordions.map((a, i) => `
    <div class="accordion ${i === 0 ? 'accordion--open' : ''}">
      <button class="accordion__header" type="button">
        <span>${a.title}</span>
        <svg class="accordion__icon" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <line x1="8" y1="3" x2="8" y2="13"/>
          <line x1="3" y1="8" x2="13" y2="8"/>
        </svg>
      </button>
      <div class="accordion__body">
        <p>${a.content}</p>
      </div>
    </div>
  `).join('');

  // Badge
  const badgeHTML = product.isNew ? '<span class="pdp__badge">New</span>' : '';

  // Render PDP
  container.innerHTML = `
    <div class="pdp__layout">
      <!-- Gallery -->
      <div class="pdp__gallery">
        <div class="pdp__main-image-wrap">
          ${badgeHTML}
          <img class="pdp__main-image" id="pdpMainImage" src="${gallery[0]}" alt="${product.name}">
        </div>
        <div class="pdp__thumbnails" id="pdpThumbnails">
          ${gallery.map((img, i) => `
            <button class="pdp__thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
              <img src="${img}" alt="${product.name} — фото ${i + 1}" loading="lazy">
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Info -->
      <div class="pdp__info">
        <p class="pdp__category">${category ? category.name : ''}</p>
        <h1 class="pdp__name">${product.name}</h1>
        <p class="pdp__volume-label">${product.volume}</p>
        <p class="pdp__price" id="pdpPrice">${formatPrice(product.price)}</p>

        ${volumeHTML}

        <div class="pdp__actions">
          <button class="btn btn--primary btn--full" data-product-id="${product.id}">Добавить в корзину</button>
          <button class="btn btn--secondary btn--full" id="pdpTelegramBtn">Оформить в Telegram</button>
        </div>

        <div class="pdp__accordions">
          ${accordionHTML}
        </div>
      </div>
    </div>
  `;

  // ——— Gallery switching ———
  const mainImage = document.getElementById('pdpMainImage');
  const thumbs = container.querySelectorAll('.pdp__thumb');

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.dataset.index, 10);
      mainImage.src = gallery[idx];
      thumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
    });
  });

  // ——— Volume switching ———
  const volumeBtns = container.querySelectorAll('.pdp__volume-btn');
  const priceEl = document.getElementById('pdpPrice');

  volumeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      volumeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const newPrice = parseInt(btn.dataset.price, 10);
      if (priceEl) priceEl.textContent = formatPrice(newPrice);
    });
  });

  // ——— Accordions ———
  container.querySelectorAll('.accordion__header').forEach(header => {
    header.addEventListener('click', () => {
      const accordion = header.parentElement;
      accordion.classList.toggle('accordion--open');
    });
  });

  // ——— Telegram direct button ———
  const telegramBtn = document.getElementById('pdpTelegramBtn');
  if (telegramBtn) {
    telegramBtn.addEventListener('click', () => {
      const selectedVolume = container.querySelector('.pdp__volume-btn.active');
      const vol = selectedVolume ? selectedVolume.dataset.label : product.volume;
      const price = selectedVolume ? formatPrice(parseInt(selectedVolume.dataset.price, 10)) : formatPrice(product.price);

      const text = `Здравствуйте! Хочу заказать:\n\n${product.name} (${vol}) — ${price}`;
      const encoded = encodeURIComponent(text);
      window.open(`https://t.me/HEET_LAB_PLACEHOLDER?text=${encoded}`, '_blank');
    });
  }

  // ——— Recommended products ———
  renderRecommended(product);
});

function renderRecommended(currentProduct) {
  const section = document.getElementById('recommendedSection');
  const grid = document.getElementById('recommendedGrid');
  if (!section || !grid) return;

  // Same category, exclude current product
  let recommended = PRODUCTS.filter(p => p.category === currentProduct.category && p.id !== currentProduct.id);

  // If not enough, add bestsellers
  if (recommended.length < 4) {
    const extra = PRODUCTS.filter(p => p.isBestseller && p.id !== currentProduct.id && !recommended.find(r => r.id === p.id));
    recommended = recommended.concat(extra);
  }

  recommended = recommended.slice(0, 6);

  if (recommended.length === 0) return;

  section.style.display = '';
  grid.innerHTML = recommended.map(product => createProductCard(product)).join('');
}
