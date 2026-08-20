/* ==========================================================================
   NexMart E-Commerce Web Application — Main Orchestrator & UI Controller
   Handles Catalog Views, Modals, Checkout Wizard, Toast Alerts & Theme Sync
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Check auth requirement for protected actions
  initNavigationUI();
  initTheme();
  renderCatalog();
  updateCartUI();

  // Attach global event listeners
  setupFilterChips();
  setupSearch();
});

// Toast Notification Helper
window.showToast = function(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const iconMap = {
    success: 'fa-circle-check',
    warning: 'fa-triangle-exclamation',
    danger: 'fa-circle-xmark',
    info: 'fa-circle-info'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fa-solid ${iconMap[type] || 'fa-circle-info'}" style="font-size: 1.2rem;"></i>
    <span style="font-size: 0.9rem; font-weight: 600;">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// Navigation & Auth UI Sync
function initNavigationUI() {
  const user = window.authManager.getCurrentUser();
  const navActions = document.getElementById('nav-user-actions');
  
  if (!navActions) return;

  if (user) {
    navActions.innerHTML = `
      ${user.role === 'admin' ? `
        <a href="admin.html" class="nav-btn" style="border-color: rgba(245, 158, 11, 0.4); color: var(--warning);">
          <i class="fa-solid fa-gauge-high"></i> Admin Portal
        </a>
      ` : ''}
      <a href="orders.html" class="nav-btn">
        <i class="fa-solid fa-box"></i> My Orders
      </a>
      <div class="user-avatar-btn">
        <div class="avatar-circle">${user.avatarInitials || 'U'}</div>
        <div style="display: flex; flex-direction: column;">
          <span style="font-size: 0.82rem; font-weight: 700; color: var(--text-main);">${user.name}</span>
          <span class="user-role-tag ${user.role}">${user.role}</span>
        </div>
        <button class="nav-btn" onclick="window.authManager.logout()" title="Logout" style="padding: 0.3rem 0.5rem; margin-left: 0.4rem; border: none; background: transparent;">
          <i class="fa-solid fa-right-from-bracket" style="color: var(--danger);"></i>
        </button>
      </div>
    `;
  } else {
    navActions.innerHTML = `
      <a href="login.html" class="nav-btn">Log In</a>
      <a href="register.html" class="nav-btn nav-btn-primary">Register</a>
    `;
  }
}

// Theme Switcher
function initTheme() {
  const current = localStorage.getItem('nexmart_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', current);
  updateThemeIcon(current);
}

window.toggleTheme = function() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('nexmart_theme', next);
  updateThemeIcon(next);
};

function updateThemeIcon(theme) {
  const icon = document.getElementById('theme-toggle-icon');
  if (icon) {
    icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
  }
}

// Catalog Rendering Engine
let activeCategory = 'All';
let searchQuery = '';
let currentSort = 'default';

function renderCatalog() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  const products = window.productStore.searchAndFilter({
    category: activeCategory,
    query: searchQuery,
    sortBy: currentSort
  });

  if (products.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1;" class="empty-state">
        <i class="fa-solid fa-basket-shopping empty-icon"></i>
        <h3>No Products Found</h3>
        <p>Try clearing your search filters or browse another category.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = products.map(p => `
    <div class="product-card">
      <div class="product-img-wrapper" onclick="window.openProductDetailModal('${p.id}')" style="cursor: pointer;">
        <img src="${p.image}" alt="${p.name}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'">
        <span class="category-tag">${p.category}</span>
        <span class="stock-tag ${p.stock < 10 ? 'low-stock' : ''}">
          ${p.stock < 10 ? `Only ${p.stock} left` : 'In Stock'}
        </span>
      </div>
      <div class="product-info">
        <div class="product-rating">
          <i class="fa-solid fa-star"></i>
          <span style="font-weight: 700;">${p.rating}</span>
          <span class="rating-count">(${p.reviews} reviews)</span>
        </div>
        <h3 class="product-title" onclick="window.openProductDetailModal('${p.id}')" style="cursor: pointer;">${p.name}</h3>
        <p class="product-desc">${p.description}</p>
        <div class="product-footer">
          <div class="product-price">
            <span class="product-price-currency">$</span>${p.price.toFixed(2)}
          </div>
          <button class="add-cart-btn" onclick="window.handleAddToCart('${p.id}')">
            <i class="fa-solid fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Category Filters & Search Listeners
function setupFilterChips() {
  const chips = document.querySelectorAll('.filter-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.dataset.category || 'All';
      renderCatalog();
    });
  });

  const sortSelect = document.getElementById('catalog-sort');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderCatalog();
    });
  }
}

function setupSearch() {
  const input = document.getElementById('global-search');
  if (input) {
    input.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderCatalog();
    });
  }
}

// Add to Cart Handler
window.handleAddToCart = function(productId) {
  const res = window.cartManager.addItem(productId, 1);
  if (res.success) {
    window.showToast(res.message, 'success');
    updateCartUI();
  } else {
    window.showToast(res.message, 'danger');
  }
};

// Cart Drawer & UI Updates
window.toggleCartDrawer = function() {
  const drawer = document.getElementById('cart-drawer');
  if (drawer) {
    drawer.classList.toggle('active');
    if (drawer.classList.contains('active')) {
      updateCartUI();
    }
  }
};

function updateCartUI() {
  window.cartManager.updateCartBadge();
  
  const container = document.getElementById('cart-items-list');
  const subtotalEl = document.getElementById('cart-subtotal');
  const shippingEl = document.getElementById('cart-shipping');
  const taxEl = document.getElementById('cart-tax');
  const totalEl = document.getElementById('cart-total');

  if (!container) return;

  const items = window.cartManager.getItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 2rem 0;">
        <i class="fa-solid fa-cart-shopping empty-icon" style="font-size: 2.5rem;"></i>
        <h4 style="font-weight: 700; margin-bottom: 0.3rem;">Your cart is empty</h4>
        <p style="font-size: 0.85rem;">Discover our latest tech products and add them to your cart.</p>
      </div>
    `;
  } else {
    container.innerHTML = items.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80'">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
          <div class="cart-qty-controls">
            <button class="qty-btn" onclick="window.updateCartItemQty('${item.id}', -1)">-</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn" onclick="window.updateCartItemQty('${item.id}', 1)">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="window.removeCartItem('${item.id}')">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
    `).join('');
  }

  if (subtotalEl) subtotalEl.textContent = `$${window.cartManager.getSubtotal().toFixed(2)}`;
  if (shippingEl) {
    const ship = window.cartManager.getShipping();
    shippingEl.textContent = ship === 0 ? 'FREE' : `$${ship.toFixed(2)}`;
  }
  if (taxEl) taxEl.textContent = `$${window.cartManager.getTax().toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${window.cartManager.getFinalTotal().toFixed(2)}`;
}

window.updateCartItemQty = function(id, delta) {
  window.cartManager.updateQty(id, delta);
  updateCartUI();
};

window.removeCartItem = function(id) {
  window.cartManager.removeItem(id);
  window.showToast('Item removed from cart', 'info');
  updateCartUI();
};

// Product Detail Modal
window.openProductDetailModal = function(id) {
  const p = window.productStore.getById(id);
  if (!p) return;

  const modal = document.getElementById('product-detail-modal');
  if (!modal) return;

  document.getElementById('modal-prod-img').src = p.image;
  document.getElementById('modal-prod-title').textContent = p.name;
  document.getElementById('modal-prod-category').textContent = p.category;
  document.getElementById('modal-prod-rating').textContent = `${p.rating} (${p.reviews} reviews)`;
  document.getElementById('modal-prod-price').textContent = `$${p.price.toFixed(2)}`;
  document.getElementById('modal-prod-desc').textContent = p.description;
  document.getElementById('modal-prod-stock').textContent = `${p.stock} units available`;
  
  const addBtn = document.getElementById('modal-add-cart-btn');
  addBtn.onclick = () => {
    const qty = parseInt(document.getElementById('modal-prod-qty').value) || 1;
    window.cartManager.addItem(p.id, qty);
    window.showToast(`Added ${qty} ${p.name} to cart!`, 'success');
    updateCartUI();
    modal.classList.remove('active');
  };

  modal.classList.add('active');
};

window.closeProductDetailModal = function() {
  const modal = document.getElementById('product-detail-modal');
  if (modal) modal.classList.remove('active');
};

// Checkout Flow & Wizard Modal
window.openCheckoutModal = function() {
  if (!window.authManager.isAuthenticated()) {
    window.showToast('Please log in to proceed to checkout', 'warning');
    setTimeout(() => window.location.href = 'login.html', 1200);
    return;
  }

  const items = window.cartManager.getItems();
  if (items.length === 0) {
    window.showToast('Your cart is empty!', 'warning');
    return;
  }

  // Close cart drawer & open checkout modal
  const drawer = document.getElementById('cart-drawer');
  if (drawer) drawer.classList.remove('active');

  const modal = document.getElementById('checkout-modal');
  if (modal) {
    renderCheckoutSummary();
    modal.classList.add('active');
  }
};

window.closeCheckoutModal = function() {
  const modal = document.getElementById('checkout-modal');
  if (modal) modal.classList.remove('active');
};

function renderCheckoutSummary() {
  const container = document.getElementById('checkout-items-summary');
  if (!container) return;

  const items = window.cartManager.getItems();
  container.innerHTML = items.map(item => `
    <div style="display: flex; justify-content: space-between; font-size: 0.88rem; margin-bottom: 0.4rem;">
      <span>${item.qty}x ${item.name}</span>
      <span style="font-weight: 700;">$${(item.price * item.qty).toFixed(2)}</span>
    </div>
  `).join('');

  document.getElementById('checkout-total-val').textContent = `$${window.cartManager.getFinalTotal().toFixed(2)}`;
}

window.handlePlaceOrderSubmit = function(e) {
  e.preventDefault();

  const fullName = document.getElementById('checkout-name').value;
  const address = document.getElementById('checkout-address').value;
  const city = document.getElementById('checkout-city').value;
  const postalCode = document.getElementById('checkout-postal').value;
  const country = document.getElementById('checkout-country').value;
  const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'Credit Card';

  const shippingDetails = { fullName, address, city, postalCode, country };
  
  const result = window.orderManager.createOrder(shippingDetails, paymentMethod);

  if (result.success) {
    closeCheckoutModal();
    updateCartUI();
    window.showToast(`Order ${result.order.id} placed successfully!`, 'success');
    
    // Redirect to orders page after delay
    setTimeout(() => {
      window.location.href = 'orders.html';
    }, 1500);
  } else {
    window.showToast(result.message, 'danger');
  }
};
