// app.js — Main SPA controller

// ── Toast ──────────────────────────────────────────────────
const Toast = {
  show(msg, type = '', icon = '✓') {
    const wrap = document.getElementById('toastWrap');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<span class="t-icon">${icon}</span><span class="t-msg">${msg}</span><span class="t-x" onclick="this.parentElement.remove()">×</span>`;
    wrap.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 320); }, 3200);
  },
  ok(msg)  { this.show(msg, 'ok',  '✓'); },
  err(msg) { this.show(msg, 'err', '✕'); },
  info(msg){ this.show(msg, '',    'ℹ'); }
};

// ── Router ─────────────────────────────────────────────────
const Router = {
  pages: {},
  current: null,
  register(name, el) { this.pages[name] = el; },

  go(name) {
    Object.entries(this.pages).forEach(([n, el]) => el.classList.toggle('active', n === name));
    document.querySelectorAll('[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === name));
    this.current = name;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name === 'cart')     App.renderCart();
    if (name === 'wishlist') App.renderWishlist();
    if (name === 'checkout') App.renderCheckoutSidebar();
  }
};

// ── INR formatter ──────────────────────────────────────────
const inr = v => '₹' + (v * 83).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ── Stars ──────────────────────────────────────────────────
const stars = (r) =>
  [1,2,3,4,5].map(i => `<span class="star${i > Math.round(r) ? ' e' : ''}">★</span>`).join('');

// ── Product Card HTML ──────────────────────────────────────
function cardHTML(p, idx = 0) {
  const wl   = Cart.isWL(p.id);
  const disc = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;
  const badge = !p.inStock
    ? `<span class="card-badge out">Out of Stock</span>`
    : p.badge
      ? `<span class="card-badge">${p.badge}</span>`
      : '';

  return `
  <div class="product-card" data-id="${p.id}" style="animation-delay:${idx * 0.045}s">
    <div class="card-img-wrap">
      <img src="${p.image}" alt="${p.name}" loading="lazy">
      ${badge}
      <button class="card-wish${wl ? ' on' : ''}" data-id="${p.id}" title="Wishlist">${wl ? '♥' : '♡'}</button>
    </div>
    <div class="card-body">
      <div class="card-cat">${p.category}</div>
      <div class="card-name">${p.name}</div>
      <div class="card-desc">${p.description}</div>
      <div class="card-stars">${stars(p.rating)}<span class="rev-count">(${p.reviews})</span></div>
      <div class="card-foot">
        <div>
          <span class="card-price">${inr(p.price)}</span>
          ${p.oldPrice ? `<span class="card-old">${inr(p.oldPrice)}</span>` : ''}
        </div>
        <button class="btn-add" data-id="${p.id}" ${!p.inStock ? 'disabled' : ''}>
          ${p.inStock ? '+ Cart' : 'Sold Out'}
        </button>
      </div>
    </div>
  </div>`;
}

// ── Skeleton loaders ───────────────────────────────────────
function skeletonHTML(n = 8) {
  return Array(n).fill(`
    <div class="skeleton-card">
      <div style="aspect-ratio:1" class="skel"></div>
      <div style="padding:1.2rem;display:flex;flex-direction:column;gap:.65rem">
        <div class="skel" style="height:10px;width:40%"></div>
        <div class="skel" style="height:16px;width:80%"></div>
        <div class="skel" style="height:12px;width:100%"></div>
        <div class="skel" style="height:12px;width:70%"></div>
        <div style="display:flex;justify-content:space-between;margin-top:.3rem">
          <div class="skel" style="height:20px;width:35%"></div>
          <div class="skel" style="height:32px;width:30%;border-radius:8px"></div>
        </div>
      </div>
    </div>`).join('');
}

// ── Main App ───────────────────────────────────────────────
const App = {
  products:        [],           // local cache of ALL products from API
  filteredCache:   [],
  categories:      ['All'],
  currentCat:      'All',
  currentSort:     '',
  searchQuery:     '',
  modalProduct:    null,
  modalQty:        1,
  promoDiscount:   0,
  promoFreeShip:   false,

  async init() {
    this.registerPages();
    this.bindNav();
    this.bindModal();
    this.bindCheckout();
    Cart.badge();

    // Load categories + first product fetch together
    try {
      const [cats] = await Promise.all([
        API.getCategories(),
        this.loadProducts()
      ]);
      this.categories = ['All', ...cats];
      this.buildFilterChips();
    } catch(e) {
      // Fallback: extract cats from cached products
      this.categories = ['All', ...new Set(this.products.map(p => p.category))];
      this.buildFilterChips();
    }
  },

  registerPages() {
    ['shop', 'cart', 'checkout', 'wishlist'].forEach(id => {
      const el = document.getElementById(`page-${id}`);
      if (el) Router.register(id, el);
    });
    Router.go('shop');
  },

  // ── API load ─────────────────────────────────────────────
  async loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = skeletonHTML();

    try {
      const params = {};
      if (this.currentCat  && this.currentCat  !== 'All') params.category = this.currentCat;
      if (this.searchQuery)                                params.search   = this.searchQuery;
      if (this.currentSort)                                params.sort     = this.currentSort;

      const data = await API.getProducts(params);
      this.filteredCache = data;
      // Update full cache only on unfiltered call
      if (!params.category && !params.search) this.products = data;
      this.renderGrid(data);
    } catch(e) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="ei">⚠️</div>
          <h3>Could not reach backend</h3>
          <p>Make sure the Spring Boot server is running on <strong>localhost:8080</strong></p>
          <p style="margin-top:.5rem;font-size:.8rem;color:var(--text3)">Run: <code style="background:var(--surface2);padding:.2rem .5rem;border-radius:4px">cd backend &amp;&amp; mvn spring-boot:run</code></p>
        </div>`;
    }
  },

  renderGrid(list) {
    const grid     = document.getElementById('productsGrid');
    const countEl  = document.getElementById('resultsCount');
    if (countEl) countEl.textContent = `${list.length} item${list.length !== 1 ? 's' : ''}`;

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="ei">🔍</div>
          <h3>No products found</h3>
          <p>Try a different search term or category</p>
        </div>`;
      return;
    }

    grid.innerHTML = list.map((p, i) => cardHTML(p, i)).join('');
    this.bindGridEvents(grid);
  },

  bindGridEvents(grid) {
    grid.querySelectorAll('.btn-add').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const p = this.filteredCache.find(x => x.id === +btn.dataset.id);
        if (!p) return;
        Cart.add(p);
        Toast.ok(`<strong>${p.name}</strong> added to cart`);
        this.animateCartBtn();
      });
    });

    grid.querySelectorAll('.card-wish').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const id    = +btn.dataset.id;
        const added = Cart.toggleWL(id);
        btn.classList.toggle('on', added);
        btn.textContent = added ? '♥' : '♡';
        Toast.info(added ? 'Saved to wishlist' : 'Removed from wishlist');
      });
    });

    grid.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', () => this.openModal(+card.dataset.id));
    });
  },

  animateCartBtn() {
    const btn = document.querySelector('.cart-btn');
    if (!btn) return;
    btn.style.transform = 'scale(1.12)';
    setTimeout(() => btn.style.transform = '', 200);
  },

  // ── Filter chips ─────────────────────────────────────────
  buildFilterChips() {
    const bar = document.getElementById('filtersBar');
    // Remove old chips (keep label and filters-right)
    bar.querySelectorAll('.filter-chip').forEach(c => c.remove());

    const right = bar.querySelector('.filters-right');
    this.categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'filter-chip' + (cat === this.currentCat ? ' active' : '');
      btn.dataset.cat = cat;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        this.currentCat = cat;
        bar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        this.loadProducts();
      });
      bar.insertBefore(btn, right);
    });
  },

  // ── Nav binding ──────────────────────────────────────────
  bindNav() {
    document.querySelectorAll('[data-page]').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); Router.go(el.dataset.page); });
    });

    document.querySelectorAll('.cart-btn').forEach(el => {
      el.addEventListener('click', e => { e.preventDefault(); Router.go('cart'); });
    });

    // Sort
    const sortEl = document.getElementById('sortSelect');
    if (sortEl) sortEl.addEventListener('change', e => {
      this.currentSort = e.target.value;
      this.loadProducts();
    });

    // Search (debounced 350ms)
    let debounce;
    [document.getElementById('searchInput'), document.getElementById('mobileSearchInput')]
      .filter(Boolean)
      .forEach(el => {
        el.addEventListener('input', e => {
          clearTimeout(debounce);
          debounce = setTimeout(() => {
            this.searchQuery = e.target.value.trim();
            this.loadProducts();
          }, 350);
        });
      });

    // Mobile hamburger
    const ham = document.getElementById('hamBtn');
    const mob = document.getElementById('mobileMenu');
    if (ham && mob) ham.addEventListener('click', () => {
      mob.style.display = mob.style.display === 'flex' ? 'none' : 'flex';
    });

    // Brand → shop
    document.querySelectorAll('.nav-brand').forEach(el =>
      el.addEventListener('click', e => { e.preventDefault(); Router.go('shop'); })
    );
  },

  // ── Product Modal ─────────────────────────────────────────
  bindModal() {
    const ov = document.getElementById('modalOverlay');
    ov.querySelector('.modal-close').addEventListener('click', () => this.closeModal());
    ov.addEventListener('click', e => { if (e.target === ov) this.closeModal(); });

    ov.querySelector('[data-delta="-1"]').addEventListener('click', () => {
      this.modalQty = Math.max(1, this.modalQty - 1);
      ov.querySelector('.qty-val').textContent = this.modalQty;
    });
    ov.querySelector('[data-delta="+1"]').addEventListener('click', () => {
      this.modalQty++;
      ov.querySelector('.qty-val').textContent = this.modalQty;
    });
    ov.querySelector('.btn-modal-add').addEventListener('click', () => {
      if (!this.modalProduct) return;
      Cart.add(this.modalProduct, this.modalQty);
      Toast.ok(`<strong>${this.modalProduct.name}</strong> ×${this.modalQty} added`);
      this.animateCartBtn();
      this.closeModal();
    });
  },

  async openModal(id) {
    const ov = document.getElementById('modalOverlay');
    // try cache first, else fetch
    let p = this.filteredCache.find(x => x.id === id) || this.products.find(x => x.id === id);
    if (!p) {
      try { p = await API.getProduct(id); } catch { Toast.err('Could not load product'); return; }
    }
    this.modalProduct = p;
    this.modalQty     = 1;
    const disc = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;

    ov.querySelector('.modal-img img').src        = p.image;
    ov.querySelector('.modal-img img').alt        = p.name;
    ov.querySelector('.modal-cat').textContent    = p.category;
    ov.querySelector('.modal-name').textContent   = p.name;
    ov.querySelector('.modal-stars').innerHTML    = stars(p.rating) + `<span class="rev-count">(${p.reviews} reviews)</span>`;
    ov.querySelector('.modal-desc').textContent   = p.description;
    ov.querySelector('.modal-price').textContent  = inr(p.price);
    ov.querySelector('.qty-val').textContent      = 1;

    const oldEl  = ov.querySelector('.modal-old');
    const discEl = ov.querySelector('.modal-disc');
    if (p.oldPrice) {
      oldEl.textContent  = inr(p.oldPrice); oldEl.style.display  = '';
      discEl.textContent = `${disc}% OFF`;  discEl.style.display = '';
    } else {
      oldEl.style.display = 'none'; discEl.style.display = 'none';
    }

    const addBtn = ov.querySelector('.btn-modal-add');
    addBtn.disabled    = !p.inStock;
    addBtn.textContent = p.inStock ? '🛒 Add to Cart' : 'Out of Stock';

    ov.classList.add('open');
    document.body.style.overflow = 'hidden';
  },

  closeModal() {
    document.getElementById('modalOverlay').classList.remove('open');
    document.body.style.overflow = '';
  },

  // ── Cart Page ────────────────────────────────────────────
  renderCart() {
    const items   = Cart.get();
    const listEl  = document.getElementById('cartItems');
    const emptyEl = document.getElementById('cartEmpty');
    const sumEl   = document.getElementById('cartSummary');

    if (!items.length) {
      listEl.innerHTML = ''; emptyEl.style.display = 'block'; sumEl.style.display = 'none'; return;
    }
    emptyEl.style.display = 'none'; sumEl.style.display = '';

    listEl.innerHTML = items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img class="ci-img" src="${item.image}" alt="${item.name}">
        <div class="ci-info">
          <div class="ci-cat">${item.category}</div>
          <div class="ci-name">${item.name}</div>
          <div class="ci-price">${inr(item.price)} each</div>
        </div>
        <div class="ci-actions">
          <div class="qty-ctrl">
            <button class="qty-btn" data-id="${item.id}" data-d="-1">−</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" data-id="${item.id}" data-d="+1">+</button>
          </div>
          <button class="ci-remove" data-id="${item.id}" title="Remove">🗑</button>
        </div>
        <div class="ci-sub">${inr(item.price * item.qty)}</div>
      </div>`).join('');

    listEl.querySelectorAll('.qty-btn').forEach(btn =>
      btn.addEventListener('click', () => { Cart.updateQty(+btn.dataset.id, +btn.dataset.d); this.renderCart(); })
    );
    listEl.querySelectorAll('.ci-remove').forEach(btn =>
      btn.addEventListener('click', () => { Cart.remove(+btn.dataset.id); this.renderCart(); Toast.info('Item removed'); })
    );

    this.updateSummary();
  },

  updateSummary() {
    const sub      = Cart.subtotal();
    const ship     = this.promoFreeShip ? 0 : (sub > 4150 ? 0 : 498.57);
    const discAmt  = sub * (this.promoDiscount / 100);
    const tax      = (sub - discAmt) * 0.18;
    const total    = sub - discAmt + ship + tax;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('sumSubtotal', inr(sub));
    set('sumDiscount', this.promoDiscount ? `-${inr(discAmt)}` : '—');
    set('sumShipping',  ship === 0 ? 'FREE' : inr(ship));
    set('sumTax',       inr(tax));
    set('sumTotal',     inr(total));

    const chkBtn = document.getElementById('btnCheckout');
    if (chkBtn) chkBtn.disabled = !Cart.count();
  },

  // ── Wishlist Page ─────────────────────────────────────────
  renderWishlist() {
    const wl      = Cart.getWL();
    const grid    = document.getElementById('wishlistGrid');
    const empty   = document.getElementById('wlEmpty');
    const items   = this.products.filter(p => wl.includes(p.id));

    if (!items.length) { grid.innerHTML = ''; empty.style.display = 'block'; return; }
    empty.style.display = 'none';
    grid.innerHTML = items.map((p, i) => cardHTML(p, i)).join('');

    // We need filteredCache to include wishlist items for card events
    const prevCache = this.filteredCache;
    this.filteredCache = [...this.filteredCache, ...items.filter(p => !this.filteredCache.find(x => x.id === p.id))];
    this.bindGridEvents(grid);
    this.filteredCache = prevCache;
  },

  // ── Checkout sidebar ──────────────────────────────────────
  renderCheckoutSidebar() {
    const items   = Cart.get();
    const listEl  = document.getElementById('coItems');
    const sub     = Cart.subtotal();
    const ship    = this.promoFreeShip ? 0 : (sub > 4150 ? 0 : 498.57);
    const discAmt = sub * (this.promoDiscount / 100);
    const tax     = (sub - discAmt) * 0.18;
    const total   = sub - discAmt + ship + tax;

    if (listEl) {
      listEl.innerHTML = items.map(i => `
        <div class="co-item">
          <img src="${i.image}" alt="${i.name}">
          <div class="co-item-info">
            <div class="co-item-name">${i.name}</div>
            <div class="co-item-qty">Qty: ${i.qty}</div>
          </div>
          <div class="co-item-val">${inr(i.price * i.qty)}</div>
        </div>`).join('');
    }

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('coSubtotal', inr(sub));
    set('coShipping', ship === 0 ? 'FREE' : inr(ship));
    set('coTax',      inr(tax));
    set('coTotal',    inr(total));
  },

  // ── Checkout form ─────────────────────────────────────────
  bindCheckout() {
    // Payment method tabs
    document.querySelectorAll('.pay-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.pay-opt').forEach(b => b.classList.remove('on'));
        btn.classList.add('on');
        const cardF = document.getElementById('cardFields');
        if (cardF) cardF.style.display = btn.dataset.method === 'card' ? '' : 'none';
      });
    });

    // Promo
    const promoBtn = document.getElementById('btnPromo');
    if (promoBtn) promoBtn.addEventListener('click', () => this.handlePromo());

    // Place order
    const placeBtn = document.getElementById('btnPlace');
    if (placeBtn) placeBtn.addEventListener('click', () => this.placeOrder());

    // Back to cart
    const backBtn = document.getElementById('btnBackCart');
    if (backBtn) backBtn.addEventListener('click', () => Router.go('cart'));

    // Cart checkout button
    const chkBtn = document.getElementById('btnCheckout');
    if (chkBtn) chkBtn.addEventListener('click', () => Router.go('checkout'));

    // Success CTA
    const sucBtn = document.getElementById('btnSuccessCta');
    if (sucBtn) sucBtn.addEventListener('click', () => {
      document.getElementById('successOverlay').classList.remove('show');
      Cart.clear();
      this.promoDiscount = 0;
      this.promoFreeShip = false;
      Router.go('shop');
      this.loadProducts();
    });
  },

  async handlePromo() {
    const input = document.getElementById('promoInput');
    const code  = input ? input.value.trim() : '';
    if (!code) { Toast.err('Enter a promo code'); return; }
    try {
      const result = await API.applyPromo(code);
      if (result.valid) {
        this.promoDiscount = result.discount || 0;
        this.promoFreeShip = result.freeShip || false;
        Toast.ok(result.message);
        this.updateSummary();
      } else {
        Toast.err(result.message);
      }
    } catch {
      Toast.err('Could not validate promo code');
    }
  },

  async placeOrder() {
    // Validate required fields
    let valid = true;
    document.querySelectorAll('#checkoutForm [required]').forEach(input => {
      const errEl = input.parentElement.querySelector('.field-err');
      if (!input.value.trim()) {
        input.classList.add('err');
        if (errEl) errEl.style.display = 'block';
        valid = false;
      } else {
        input.classList.remove('err');
        if (errEl) errEl.style.display = 'none';
      }
    });

    // Email check
    const emailEl = document.getElementById('coEmail');
    if (emailEl && emailEl.value && !/\S+@\S+\.\S+/.test(emailEl.value)) {
      emailEl.classList.add('err');
      const e = emailEl.parentElement.querySelector('.field-err');
      if (e) { e.textContent = 'Enter a valid email'; e.style.display = 'block'; }
      valid = false;
    }

    if (!valid) { Toast.err('Please fill in all required fields'); return; }
    if (!Cart.count()) { Toast.err('Your cart is empty'); return; }

    const btn = document.getElementById('btnPlace');
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span> Processing…`;

    const sub     = Cart.subtotal();
    const ship    = this.promoFreeShip ? 0 : (sub > 4150 ? 0 : 498.57);
    const discAmt = sub * (this.promoDiscount / 100);
    const tax     = (sub - discAmt) * 0.18;

    const orderPayload = {
      firstName:     document.getElementById('coFirst').value.trim(),
      lastName:      document.getElementById('coLast').value.trim(),
      email:         document.getElementById('coEmail').value.trim(),
      phone:         document.getElementById('coPhone').value.trim(),
      address:       document.getElementById('coAddr').value.trim(),
      city:          document.getElementById('coCity').value.trim(),
      state:         document.getElementById('coState').value.trim(),
      pincode:       document.getElementById('coPIN').value.trim(),
      paymentMethod: document.querySelector('.pay-opt.on')?.dataset.method || 'card',
      items: Cart.get().map(i => ({
        productId: i.id,
        name:      i.name,
        price:     i.price,
        qty:       i.qty,
        image:     i.image
      })),
      subtotal: sub,
      shipping: ship,
      tax:      tax,
      total:    sub - discAmt + ship + tax
    };

    try {
      const result = await API.placeOrder(orderPayload);
      document.getElementById('successOrderId').textContent = result.orderId;
      document.getElementById('successOverlay').classList.add('show');
      document.getElementById('checkoutForm').reset();
    } catch(e) {
      Toast.err(e.message || 'Order failed. Try again.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = '🔒 Place Order';
    }
  }
};

// ── Boot ───────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => App.init());
