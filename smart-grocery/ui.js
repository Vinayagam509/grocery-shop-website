// Smart Grocery - UI Module
const UI = {
  init() {
    this.injectNavbar();
    this.injectFooter();
    Cart.updateBadge();
    Cart.updateWishlistBadge();
    Auth.updateNav();
  },

  injectNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    const current = location.pathname.split('/').pop() || 'index.html';
    const isActive = (page) => current === page ? 'active' : '';

    nav.innerHTML = `
      <div class="nav-container">
        <a href="index.html" class="logo">🛒 Smart Grocery</a>
        <button class="nav-toggle" onclick="UI.toggleNav()">☰</button>
        <ul class="nav-links" id="navLinks">
          <li><a href="index.html" class="${isActive('index.html')}">Home</a></li>
          <li><a href="products.html" class="${isActive('products.html')}">Products</a></li>
          <li><a href="cart.html" class="${isActive('cart.html')}">Cart <span class="badge cart-badge">0</span></a></li>
          <li><a href="wishlist.html" class="${isActive('wishlist.html')}">Wishlist <span class="badge wishlist-badge">0</span></a></li>
          <li class="auth-link"><a href="login.html">Login</a></li>
        </ul>
      </div>
    `;
  },

  injectFooter() {
    const footer = document.getElementById('footer');
    if (!footer) return;
    footer.innerHTML = `
      <div class="footer-content">
        <p>© 2025 Smart Grocery. All rights reserved.</p>
        <div class="footer-links">
          <a href="index.html">Home</a>
          <a href="products.html">Shop</a>
          <a href="cart.html">Cart</a>
        </div>
      </div>
    `;
  },

  toggleNav() {
    document.getElementById('navLinks').classList.toggle('show');
  },

  toast(message, duration = 2000) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  },

  renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    let html = '';
    for (let i = 0; i < full; i++) html += '★';
    if (half) html += '½';
    for (let i = full + (half ? 1 : 0); i < 5; i++) html += '☆';
    return `<span class="stars">${html}</span> <span class="rating-num">${rating}</span>`;
  },

  productCard(product, showWishlist = true) {
    const inWishlist = Cart.isInWishlist(product.id);
    const heart = inWishlist ? '❤️' : '🤍';
    return `
      <div class="product-card">
        <div class="product-img-wrap">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
          ${showWishlist ? `<button class="wishlist-btn" onclick="Cart.toggleWishlist(${product.id}); UI.refreshPage();" title="Toggle Wishlist">${heart}</button>` : ''}
        </div>
        <div class="product-info">
          <h3><a href="product-detail.html?id=${product.id}">${product.name}</a></h3>
          <p class="category">${product.category}</p>
          <div class="rating">${this.renderStars(product.rating)}</div>
          <div class="price-row">
            <span class="price">₹${product.price}</span>
            <button class="btn btn-primary" onclick="Cart.add(${product.id}); Cart.updateBadge();">Add to Cart</button>
          </div>
        </div>
      </div>
    `;
  },

  refreshPage() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
      const onclick = btn.getAttribute('onclick');
      const match = onclick.match(/Cart.toggleWishlist\((\d+)\)/);
      if (match) {
        const id = parseInt(match[1]);
        btn.textContent = Cart.isInWishlist(id) ? '❤️' : '🤍';
      }
    });
    Cart.updateWishlistBadge();
  }
};
