/* ==========================================================================
   NexMart E-Commerce Web Application — Admin Panel Engine
   Handles Product CRUD, Order Status Updates, Stock Management & KPIs
   ========================================================================== */

class AdminManager {
  constructor() {}

  initAdminDashboard() {
    if (!window.authManager.isAdmin()) {
      window.location.href = 'index.html';
      return;
    }

    this.renderKPIs();
    this.renderAdminProducts();
    this.renderAdminOrders();
  }

  renderKPIs() {
    const products = window.productStore.getAll();
    const orders = window.orderManager.getAllOrders();

    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const lowStockCount = products.filter(p => p.stock < 10).length;

    const elRev = document.getElementById('admin-kpi-revenue');
    const elOrders = document.getElementById('admin-kpi-orders');
    const elProds = document.getElementById('admin-kpi-products');
    const elStock = document.getElementById('admin-kpi-lowstock');

    if (elRev) elRev.textContent = `$${totalRevenue.toFixed(2)}`;
    if (elOrders) elOrders.textContent = totalOrders;
    if (elProds) elProds.textContent = totalProducts;
    if (elStock) elStock.textContent = lowStockCount;
  }

  renderAdminProducts() {
    const container = document.getElementById('admin-products-table');
    if (!container) return;

    const products = window.productStore.getAll();

    if (products.length === 0) {
      container.innerHTML = '<tr><td colspan="6" class="empty-state">No products found.</td></tr>';
      return;
    }

    container.innerHTML = products.map(p => `
      <tr>
        <td style="display: flex; align-items: center; gap: 0.75rem; padding: 0.85rem 1rem;">
          <img src="${p.image}" style="width: 42px; height: 42px; border-radius: 8px; object-fit: cover;">
          <div>
            <div style="font-weight: 700; font-size: 0.9rem;">${p.name}</div>
            <div style="font-size: 0.75rem; color: var(--text-dim);">${p.id}</div>
          </div>
        </td>
        <td><span class="user-role-tag">${p.category}</span></td>
        <td style="font-weight: 700; color: var(--primary);">$${p.price.toFixed(2)}</td>
        <td>
          <span class="stock-tag ${p.stock < 10 ? 'low-stock' : ''}">
            ${p.stock} in stock
          </span>
        </td>
        <td><i class="fa-solid fa-star" style="color: var(--warning);"></i> ${p.rating} (${p.reviews})</td>
        <td style="text-align: right; padding-right: 1rem;">
          <button class="nav-btn" onclick="window.adminManager.openEditProductModal('${p.id}')" title="Edit">
            <i class="fa-solid fa-pen-to-square" style="color: var(--primary);"></i>
          </button>
          <button class="nav-btn" onclick="window.adminManager.deleteProduct('${p.id}')" title="Delete">
            <i class="fa-solid fa-trash" style="color: var(--danger);"></i>
          </button>
        </td>
      </tr>
    `).join('');
  }

  renderAdminOrders() {
    const container = document.getElementById('admin-orders-table');
    if (!container) return;

    const orders = window.orderManager.getAllOrders();

    if (orders.length === 0) {
      container.innerHTML = '<tr><td colspan="6" class="empty-state">No orders placed yet.</td></tr>';
      return;
    }

    container.innerHTML = orders.map(o => `
      <tr>
        <td style="font-weight: 700; padding: 0.85rem 1rem;">${o.id}</td>
        <td>
          <div style="font-weight: 600; font-size: 0.88rem;">${o.userName}</div>
          <div style="font-size: 0.75rem; color: var(--text-dim);">${o.userEmail}</div>
        </td>
        <td style="font-size: 0.85rem; color: var(--text-muted);">${new Date(o.date).toLocaleDateString()}</td>
        <td style="font-weight: 700; color: var(--text-main);">$${o.total.toFixed(2)}</td>
        <td>
          <select class="form-select" style="padding: 0.3rem 0.6rem; font-size: 0.8rem;" onchange="window.adminManager.changeOrderStatus('${o.id}', this.value)">
            <option value="Placed" ${o.status === 'Placed' ? 'selected' : ''}>Placed</option>
            <option value="Confirmed" ${o.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
            <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
            <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
          </select>
        </td>
        <td style="text-align: right; padding-right: 1rem;">
          <button class="nav-btn" onclick="window.showOrderDetails('${o.id}')">
            <i class="fa-solid fa-eye"></i> View
          </button>
        </td>
      </tr>
    `).join('');
  }

  deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
      window.productStore.deleteProduct(id);
      window.showToast('Product deleted successfully', 'warning');
      this.renderKPIs();
      this.renderAdminProducts();
    }
  }

  changeOrderStatus(orderId, newStatus) {
    window.orderManager.updateOrderStatus(orderId, newStatus);
    window.showToast(`Order ${orderId} status changed to ${newStatus}`, 'success');
    this.renderKPIs();
    this.renderAdminOrders();
  }

  openAddProductModal() {
    const modal = document.getElementById('admin-product-modal');
    if (!modal) return;
    document.getElementById('admin-product-form').reset();
    document.getElementById('admin-product-id').value = '';
    document.getElementById('admin-modal-title').textContent = 'Add New Product';
    modal.classList.add('active');
  }

  openEditProductModal(id) {
    const p = window.productStore.getById(id);
    if (!p) return;
    const modal = document.getElementById('admin-product-modal');
    if (!modal) return;

    document.getElementById('admin-product-id').value = p.id;
    document.getElementById('admin-product-name').value = p.name;
    document.getElementById('admin-product-category').value = p.category;
    document.getElementById('admin-product-price').value = p.price;
    document.getElementById('admin-product-stock').value = p.stock;
    document.getElementById('admin-product-image').value = p.image;
    document.getElementById('admin-product-desc').value = p.description;

    document.getElementById('admin-modal-title').textContent = 'Edit Product';
    modal.classList.add('active');
  }

  saveProductFromModal(e) {
    e.preventDefault();
    const id = document.getElementById('admin-product-id').value;
    const name = document.getElementById('admin-product-name').value;
    const category = document.getElementById('admin-product-category').value;
    const price = parseFloat(document.getElementById('admin-product-price').value);
    const stock = parseInt(document.getElementById('admin-product-stock').value);
    const image = document.getElementById('admin-product-image').value;
    const description = document.getElementById('admin-product-desc').value;

    if (id) {
      window.productStore.updateProduct(id, { name, category, price, stock, image, description });
      window.showToast('Product updated successfully', 'success');
    } else {
      window.productStore.addProduct({ name, category, price, stock, image, description });
      window.showToast('New product added to catalog', 'success');
    }

    document.getElementById('admin-product-modal').classList.remove('active');
    this.renderKPIs();
    this.renderAdminProducts();
  }
}

window.adminManager = new AdminManager();
