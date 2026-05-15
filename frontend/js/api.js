// api.js — All backend API calls
// Change BASE_URL if your backend runs on a different port
const BASE_URL = 'http://localhost:8080/api';

const API = {

  async getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(`${BASE_URL}/products${qs ? '?' + qs : ''}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return res.json();
  },

  async getProduct(id) {
    const res = await fetch(`${BASE_URL}/products/${id}`);
    if (!res.ok) throw new Error('Product not found');
    return res.json();
  },

  async getCategories() {
    const res = await fetch(`${BASE_URL}/products/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return res.json();
  },

  async applyPromo(code) {
    const res = await fetch(`${BASE_URL}/products/promo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code })
    });
    if (!res.ok) throw new Error('Promo check failed');
    return res.json();
  },

  async placeOrder(orderData) {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Order placement failed');
    }
    return res.json();
  }
};
