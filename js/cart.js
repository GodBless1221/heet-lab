/* ========================================
   HEET LAB — Cart (Drawer, localStorage, Telegram)
   ======================================== */

const TELEGRAM_USERNAME = 'HEET_LAB_PLACEHOLDER'; // Заменить на реальный username

const Cart = {
  items: [],

  init() {
    this.load();
    this.bindUI();
    this.bindAddButtons();
    this.updateBadge();
    this.render();
  },

  /* ——— localStorage ——— */
  load() {
    try {
      const saved = localStorage.getItem('cart');
      this.items = saved ? JSON.parse(saved) : [];
    } catch {
      this.items = [];
    }
  },

  save() {
    localStorage.setItem('cart', JSON.stringify(this.items));
  },

  /* ——— Cart operations ——— */
  add(productId) {
    const existing = this.items.find(i => i.productId === productId);
    if (existing) {
      existing.quantity += 1;
    } else {
      this.items.push({ productId, quantity: 1 });
    }
    this.save();
    this.updateBadge();
    this.render();
    this.openDrawer();
  },

  remove(productId) {
    this.items = this.items.filter(i => i.productId !== productId);
    this.save();
    this.updateBadge();
    this.render();
  },

  changeQty(productId, delta) {
    const item = this.items.find(i => i.productId === productId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      this.remove(productId);
      return;
    }
    this.save();
    this.render();
  },

  getTotal() {
    return this.items.reduce((sum, item) => {
      const product = PRODUCTS.find(p => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  },

  getTotalQty() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  },

  /* ——— UI Bindings ——— */
  bindUI() {
    const cartBtn = document.getElementById('cartBtn');
    const cartCloseBtn = document.getElementById('cartCloseBtn');
    const cartOverlay = document.getElementById('cartOverlay');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const sendOrderBtn = document.getElementById('sendOrderBtn');
    const backToCartBtn = document.getElementById('backToCartBtn');

    if (cartBtn) cartBtn.addEventListener('click', () => this.openDrawer());
    if (cartCloseBtn) cartCloseBtn.addEventListener('click', () => this.closeDrawer());
    if (cartOverlay) cartOverlay.addEventListener('click', () => this.closeDrawer());
    if (checkoutBtn) checkoutBtn.addEventListener('click', () => this.showOrderForm());
    if (sendOrderBtn) sendOrderBtn.addEventListener('click', () => this.sendToTelegram());
    if (backToCartBtn) backToCartBtn.addEventListener('click', () => this.hideOrderForm());
  },

  bindAddButtons() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-product-id]');
      if (btn) {
        const productId = parseInt(btn.dataset.productId, 10);
        this.add(productId);
      }
    });
  },

  /* ——— Drawer open/close ——— */
  openDrawer() {
    document.getElementById('cartDrawer')?.classList.add('open');
    document.getElementById('cartOverlay')?.classList.add('open');
    document.body.style.overflow = 'hidden';
    this.hideOrderForm();
  },

  closeDrawer() {
    document.getElementById('cartDrawer')?.classList.remove('open');
    document.getElementById('cartOverlay')?.classList.remove('open');
    document.body.style.overflow = '';
  },

  /* ——— Badge ——— */
  updateBadge() {
    const badge = document.getElementById('cartBadge');
    if (!badge) return;
    const qty = this.getTotalQty();
    badge.textContent = qty;
    badge.classList.toggle('active', qty > 0);
  },

  /* ——— Render cart items ——— */
  render() {
    const body = document.getElementById('cartBody');
    const footer = document.getElementById('cartFooter');
    const totalEl = document.getElementById('cartTotal');
    if (!body) return;

    if (this.items.length === 0) {
      body.innerHTML = '<p class="cart-drawer__empty">Корзина пуста</p>';
      if (footer) footer.style.display = 'none';
      return;
    }

    if (footer) footer.style.display = '';

    body.innerHTML = this.items.map(item => {
      const product = PRODUCTS.find(p => p.id === item.productId);
      if (!product) return '';
      return `
        <div class="cart-item">
          <img class="cart-item__image" src="${product.image}" alt="${product.name}">
          <div class="cart-item__info">
            <span class="cart-item__name">${product.name}</span>
            <span class="cart-item__price">${formatPrice(product.price)}</span>
            <div class="cart-item__controls">
              <button class="cart-item__qty-btn" data-action="minus" data-id="${product.id}">&minus;</button>
              <span class="cart-item__qty">${item.quantity}</span>
              <button class="cart-item__qty-btn" data-action="plus" data-id="${product.id}">+</button>
              <button class="cart-item__remove" data-action="remove" data-id="${product.id}">Удалить</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    if (totalEl) totalEl.textContent = formatPrice(this.getTotal());

    // Bind cart item controls
    body.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id, 10);
        const action = btn.dataset.action;
        if (action === 'plus') this.changeQty(id, 1);
        else if (action === 'minus') this.changeQty(id, -1);
        else if (action === 'remove') this.remove(id);
      });
    });
  },

  /* ——— Order form ——— */
  showOrderForm() {
    if (this.items.length === 0) return;
    document.getElementById('cartBody').style.display = 'none';
    document.getElementById('cartFooter').style.display = 'none';
    document.getElementById('orderForm').style.display = '';
  },

  hideOrderForm() {
    document.getElementById('cartBody').style.display = '';
    document.getElementById('cartFooter').style.display = '';
    document.getElementById('orderForm').style.display = 'none';
  },

  /* ——— Telegram deeplink ——— */
  sendToTelegram() {
    const name = document.getElementById('orderName')?.value.trim();
    const phone = document.getElementById('orderPhone')?.value.trim();
    const comment = document.getElementById('orderComment')?.value.trim();

    if (!name || !phone) {
      alert('Пожалуйста, заполните имя и телефон.');
      return;
    }

    const itemsText = this.items.map(item => {
      const product = PRODUCTS.find(p => p.id === item.productId);
      if (!product) return '';
      return `  ${product.name} (${product.volume}) × ${item.quantity} = ${formatPrice(product.price * item.quantity)}`;
    }).join('\n');

    const total = formatPrice(this.getTotal());

    let text = `Новый заказ!\n\nИмя: ${name}\nТелефон: ${phone}\n\nТовары:\n${itemsText}\n\nИтого: ${total}`;
    if (comment) text += `\n\nКомментарий: ${comment}`;

    const encoded = encodeURIComponent(text);
    window.open(`https://t.me/${TELEGRAM_USERNAME}?text=${encoded}`, '_blank');

    // Очистка корзины
    this.items = [];
    this.save();
    this.updateBadge();
    this.render();
    this.hideOrderForm();
    this.closeDrawer();
  },
};

/* Инициализация */
document.addEventListener('DOMContentLoaded', () => {
  Cart.init();
});
