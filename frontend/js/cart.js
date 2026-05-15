// cart.js — LocalStorage cart & wishlist persistence

const Cart = {
  KEY: 'maison_cart',
  WL:  'maison_wishlist',

  get()         { try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch { return []; } },
  save(items)   { localStorage.setItem(this.KEY, JSON.stringify(items)); this.badge(); },
  clear()       { localStorage.removeItem(this.KEY); this.badge(); },

  add(product, qty = 1) {
    const items = this.get();
    const found = items.find(i => i.id === product.id);
    if (found) found.qty += qty;
    else items.push({ ...product, qty });
    this.save(items);
  },

  remove(id)    { this.save(this.get().filter(i => i.id !== id)); },

  updateQty(id, delta) {
    const items = this.get();
    const item  = items.find(i => i.id === id);
    if (item) { item.qty = Math.max(1, item.qty + delta); this.save(items); }
  },

  count()       { return this.get().reduce((s, i) => s + i.qty, 0); },
  subtotal()    { return this.get().reduce((s, i) => s + i.price * i.qty, 0); },

  badge() {
    const n = this.count();
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = n;
      el.style.display = n > 0 ? 'flex' : 'none';
    });
  },

  // ── Wishlist ──
  getWL()       { try { return JSON.parse(localStorage.getItem(this.WL)) || []; } catch { return []; } },
  isWL(id)      { return this.getWL().includes(id); },
  toggleWL(id)  {
    let list = this.getWL();
    const i  = list.indexOf(id);
    if (i > -1) list.splice(i, 1); else list.push(id);
    localStorage.setItem(this.WL, JSON.stringify(list));
    return i === -1; // true = added
  }
};
