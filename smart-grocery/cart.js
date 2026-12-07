// Smart Grocery - Cart & Wishlist Module
const Cart = {
  key: 'sg_cart',
  wishlistKey: 'sg_wishlist',

  get() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; }
    catch { return []; }
  },

  save(cart) {
    localStorage.setItem(this.key, JSON.stringify(cart));
    this.broadcast();
    this.updateBadge();
  },

  add(productId, qty = 1) {
    const cart = this.get();
    const existing = cart.find(item => item.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      cart.push({ id: productId, qty });
    }
    this.save(cart);
    UI.toast('Added to cart!');
  },

  remove(productId) {
    const cart = this.get().filter(item => item.id !== productId);
    this.save(cart);
  },

  updateQty(productId, qty) {
    const cart = this.get();
    const item = cart.find(i => i.id === productId);
    if (item) {
      if (qty <= 0) this.remove(productId);
      else { item.qty = qty; this.save(cart); }
    }
  },

  clear() {
    localStorage.removeItem(this.key);
    this.broadcast();
    this.updateBadge();
  },

  getTotal() {
    return this.get().reduce((sum, item) => {
      const product = getProductById(item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  },

  getCount() {
    return this.get().reduce((sum, item) => sum + item.qty, 0);
  },

  getItems() {
    return this.get().map(item => {
      const product = getProductById(item.id);
      return product ? { ...product, qty: item.qty } : null;
    }).filter(Boolean);
  },

  updateBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = this.getCount();
    badges.forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  },

  broadcast() {
    window.dispatchEvent(new Event('cartUpdated'));
  },

  // Wishlist
  getWishlist() {
    try { return JSON.parse(localStorage.getItem(this.wishlistKey)) || []; }
    catch { return []; }
  },

  saveWishlist(list) {
    localStorage.setItem(this.wishlistKey, JSON.stringify(list));
    this.updateWishlistBadge();
  },

  toggleWishlist(productId) {
    const list = this.getWishlist();
    const idx = list.indexOf(productId);
    if (idx > -1) {
      list.splice(idx, 1);
      UI.toast('Removed from wishlist');
    } else {
      list.push(productId);
      UI.toast('Added to wishlist!');
    }
    this.saveWishlist(list);
    return idx === -1;
  },

  isInWishlist(productId) {
    return this.getWishlist().includes(productId);
  },

  updateWishlistBadge() {
    const badges = document.querySelectorAll('.wishlist-badge');
    const count = this.getWishlist().length;
    badges.forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  },

  getWishlistItems() {
    return this.getWishlist().map(id => getProductById(id)).filter(Boolean);
  }
};
