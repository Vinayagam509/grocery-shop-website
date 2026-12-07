// Smart Grocery - Main App Controller
document.addEventListener('DOMContentLoaded', () => {
  UI.init();
  const page = document.body.dataset.page;
  if (page === 'home') initHome();
  else if (page === 'products') initProducts();
  else if (page === 'product-detail') initProductDetail();
  else if (page === 'cart') initCart();
  else if (page === 'checkout') initCheckout();
  else if (page === 'login') initLogin();
  else if (page === 'wishlist') initWishlist();
  else if (page === 'order-confirmation') initConfirmation();
});

// ========== HOME PAGE ==========
function initHome() {
  const featured = document.getElementById('featured-products');
  if (featured) {
    const items = PRODUCTS.slice(0, 4);
    featured.innerHTML = items.map(p => UI.productCard(p)).join('');
  }
  const categories = document.getElementById('categories');
  if (categories) {
    const cats = ['fruits', 'vegetables', 'dairy', 'bakery', 'beverages'];
    const icons = { fruits: '🍎', vegetables: '🥕', dairy: '🥛', bakery: '🍞', beverages: '🥤' };
    categories.innerHTML = cats.map(c => `
      <a href="products.html?category=${c}" class="category-card">
        <span class="cat-icon">${icons[c]}</span>
        <span class="cat-name">${c.charAt(0).toUpperCase() + c.slice(1)}</span>
      </a>
    `).join('');
  }
}

// ========== PRODUCTS PAGE ==========
function initProducts() {
  const params = new URLSearchParams(location.search);
  const state = {
    category: params.get('category') || 'all',
    search: params.get('search') || '',
    minPrice: parseInt(params.get('min')) || 0,
    maxPrice: parseInt(params.get('max')) || getMaxPrice(),
    sort: params.get('sort') || 'recommended'
  };

  // Set filter values from URL
  document.getElementById('category-filter').value = state.category;
  document.getElementById('search-box').value = state.search;
  document.getElementById('min-price').value = state.minPrice;
  document.getElementById('max-price').value = state.maxPrice;
  document.getElementById('price-slider').value = state.maxPrice;
  document.getElementById('sort-select').value = state.sort;
  document.getElementById('slider-value').textContent = state.maxPrice;

  renderProducts(state);

  // Event listeners
  document.getElementById('category-filter').addEventListener('change', updateFilters);
  document.getElementById('search-box').addEventListener('input', debounce(updateFilters, 300));
  document.getElementById('min-price').addEventListener('input', updateFilters);
  document.getElementById('max-price').addEventListener('input', updateFilters);
  document.getElementById('price-slider').addEventListener('input', (e) => {
    document.getElementById('max-price').value = e.target.value;
    document.getElementById('slider-value').textContent = e.target.value;
    updateFilters();
  });
  document.getElementById('sort-select').addEventListener('change', updateFilters);
  document.getElementById('reset-filters').addEventListener('click', () => {
    document.getElementById('category-filter').value = 'all';
    document.getElementById('search-box').value = '';
    document.getElementById('min-price').value = 0;
    document.getElementById('max-price').value = getMaxPrice();
    document.getElementById('price-slider').value = getMaxPrice();
    document.getElementById('slider-value').textContent = getMaxPrice();
    document.getElementById('sort-select').value = 'recommended';
    updateFilters();
  });

  function updateFilters() {
    const newState = {
      category: document.getElementById('category-filter').value,
      search: document.getElementById('search-box').value,
      minPrice: parseInt(document.getElementById('min-price').value) || 0,
      maxPrice: parseInt(document.getElementById('max-price').value) || getMaxPrice(),
      sort: document.getElementById('sort-select').value
    };
    document.getElementById('slider-value').textContent = newState.maxPrice;
    renderProducts(newState);
  }

  function renderProducts(s) {
    const results = filterProducts(s);
    const grid = document.getElementById('products-grid');
    const count = document.getElementById('product-count');
    if (count) count.textContent = `${results.length} product${results.length !== 1 ? 's' : ''} found`;
    if (grid) {
      if (results.length === 0) {
        grid.innerHTML = `<div class="no-results">😕 No products match your filters. <button class="btn" onclick="document.getElementById('reset-filters').click()">Reset Filters</button></div>`;
      } else {
        grid.innerHTML = results.map(p => UI.productCard(p)).join('');
      }
    }
  }
}

// ========== PRODUCT DETAIL PAGE ==========
function initProductDetail() {
  const params = new URLSearchParams(location.search);
  const id = parseInt(params.get('id'));
  const product = getProductById(id);
  if (!product) { window.location.href = 'products.html'; return; }

  document.getElementById('pd-name').textContent = product.name;
  document.getElementById('pd-image').src = product.image;
  document.getElementById('pd-image').alt = product.name;
  document.getElementById('pd-price').textContent = '₹' + product.price;
  document.getElementById('pd-desc').textContent = product.description;
  document.getElementById('pd-rating').innerHTML = UI.renderStars(product.rating);
  document.getElementById('pd-category').textContent = product.category;

  document.getElementById('add-to-cart').addEventListener('click', () => {
    const qty = parseInt(document.getElementById('qty').value) || 1;
    Cart.add(product.id, qty);
  });

  document.getElementById('add-to-wishlist').addEventListener('click', () => {
    Cart.toggleWishlist(product.id);
    const btn = document.getElementById('add-to-wishlist');
    btn.textContent = Cart.isInWishlist(product.id) ? '❤️ In Wishlist' : '🤍 Add to Wishlist';
  });

  // Recommended
  const rec = getRecommended(product.id);
  document.getElementById('recommended').innerHTML = rec.map(p => UI.productCard(p)).join('');
}

// ========== CART PAGE ==========
function initCart() {
  renderCart();
  window.addEventListener('cartUpdated', renderCart);

  function renderCart() {
    const items = Cart.getItems();
    const container = document.getElementById('cart-items');
    const empty = document.getElementById('cart-empty');
    const summary = document.getElementById('cart-summary');

    if (items.length === 0) {
      if (container) container.innerHTML = '';
      if (empty) empty.style.display = 'block';
      if (summary) summary.style.display = 'none';
      return;
    }

    if (empty) empty.style.display = 'none';
    if (summary) summary.style.display = 'block';

    if (container) {
      container.innerHTML = items.map(item => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" >
          <div class="cart-item-info">
            <h4><a href="product-detail.html?id=${item.id}">${item.name}</a></h4>
            <p>₹${item.price} each</p>
          </div>
          <div class="cart-item-qty">
            <button onclick="Cart.updateQty(${item.id}, ${item.qty - 1})">−</button>
            <span>${item.qty}</span>
            <button onclick="Cart.updateQty(${item.id}, ${item.qty + 1})">+</button>
          </div>
          <div class="cart-item-total">₹${item.price * item.qty}</div>
          <button class="remove-btn" onclick="Cart.remove(${item.id})">🗑️</button>
        </div>
      `).join('');
    }

    const subtotal = Cart.getTotal();
    const shipping = subtotal > 500 ? 0 : 40;
    const total = subtotal + shipping;

    document.getElementById('subtotal').textContent = '₹' + subtotal;
    document.getElementById('shipping').textContent = shipping === 0 ? 'FREE' : '₹' + shipping;
    document.getElementById('total').textContent = '₹' + total;

    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.onclick = () => {
        if (!Auth.isLoggedIn()) {
          sessionStorage.setItem('sg_redirect', 'checkout.html');
          window.location.href = 'login.html';
        } else {
          window.location.href = 'checkout.html';
        }
      };
    }
  }
}

// ========== CHECKOUT PAGE ==========
function initCheckout() {
  if (!Auth.isLoggedIn()) {
    sessionStorage.setItem('sg_redirect', 'checkout.html');
    window.location.href = 'login.html';
    return;
  }

  const items = Cart.getItems();
  if (items.length === 0) { window.location.href = 'cart.html'; return; }

  document.getElementById('checkout-items').innerHTML = items.map(item => `
    <div class="checkout-item">
      <span>${item.name} × ${item.qty}</span>
      <span>₹${item.price * item.qty}</span>
    </div>
  `).join('');

  const subtotal = Cart.getTotal();
  const shipping = subtotal > 500 ? 0 : 40;
  document.getElementById('checkout-total').textContent = '₹' + (subtotal + shipping);

  document.getElementById('checkout-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    if (!email.includes('@')) { alert('Please enter a valid email'); return; }
    if (phone.length < 10) { alert('Please enter a valid phone number'); return; }
    if (address.length < 10) { alert('Please enter a complete address'); return; }

    const orderId = 'SG' + Date.now().toString().slice(-8);
    const order = { id: orderId, items, total: subtotal + shipping, date: new Date().toLocaleString() };
    localStorage.setItem('sg_last_order', JSON.stringify(order));
    Cart.clear();
    window.location.href = 'order-confirmation.html?id=' + orderId;
  });
}

// ========== LOGIN PAGE ==========
function initLogin() {
  if (Auth.isLoggedIn()) { window.location.href = 'index.html'; return; }
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    if (!email.includes('@')) { alert('Please enter a valid email'); return; }
    if (password.length < 4) { alert('Password must be at least 4 characters'); return; }
    Auth.login(email, password);
  });
}

// ========== WISHLIST PAGE ==========
function initWishlist() {
  const items = Cart.getWishlistItems();
  const grid = document.getElementById('wishlist-grid');
  const empty = document.getElementById('wishlist-empty');

  if (items.length === 0) {
    if (grid) grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
  } else {
    if (empty) empty.style.display = 'none';
    if (grid) grid.innerHTML = items.map(p => UI.productCard(p)).join('');
  }
}

// ========== ORDER CONFIRMATION ==========
function initConfirmation() {
  const order = JSON.parse(localStorage.getItem('sg_last_order') || '{}');
  if (!order.id) { window.location.href = 'index.html'; return; }

  document.getElementById('order-id').textContent = order.id;
  document.getElementById('order-date').textContent = order.date;
  document.getElementById('order-total').textContent = '₹' + order.total;

  if (order.items) {
    document.getElementById('order-items').innerHTML = order.items.map(item => `
      <div class="order-item">
        <span>${item.name} × ${item.qty}</span>
        <span>₹${item.price * item.qty}</span>
      </div>
    `).join('');
  }
}

// Utility
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
