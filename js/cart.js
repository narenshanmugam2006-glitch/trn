/* ==========================================================================
   NexMart E-Commerce Web Application — Cart Manager & State Engine
   Handles Shopping Cart Items, Quantity Adjustments, Tax/Shipping & LocalStorage
   ========================================================================== */

class CartManager {
  constructor() {
    this.storageKey = 'nexmart_cart';
    this.discountCodeKey = 'nexmart_applied_coupon';
    this.cart = this.loadCart();
    this.appliedDiscount = 0;
  }

  loadCart() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch (e) {
      return [];
    }
  }

  saveCart() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.cart));
    this.updateCartBadge();
  }

  getItems() {
    return this.cart;
  }

  addItem(productId, qty = 1) {
    const product = window.productStore.getById(productId);
    if (!product) return { success: false, message: 'Product not found' };

    const existingIndex = this.cart.findIndex(item => item.id === productId);
    if (existingIndex !== -1) {
      this.cart[existingIndex].qty += qty;
    } else {
      this.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        qty: qty
      });
    }

    this.saveCart();
    return { success: true, message: `Added ${product.name} to cart!` };
  }

  removeItem(productId) {
    this.cart = this.cart.filter(item => item.id !== productId);
    this.saveCart();
  }

  updateQty(productId, delta) {
    const item = this.cart.find(item => item.id === productId);
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        this.removeItem(productId);
      } else {
        this.saveCart();
      }
    }
  }

  clearCart() {
    this.cart = [];
    this.saveCart();
  }

  getTotalCount() {
    return this.cart.reduce((total, item) => total + item.qty, 0);
  }

  getSubtotal() {
    return this.cart.reduce((total, item) => total + (item.price * item.qty), 0);
  }

  getShipping() {
    const subtotal = this.getSubtotal();
    if (subtotal === 0) return 0;
    return subtotal > 150 ? 0 : 12.00; // Free shipping over $150
  }

  getTax() {
    return this.getSubtotal() * 0.08; // 8% Tax
  }

  applyCoupon(code) {
    const clean = code.toUpperCase().trim();
    if (clean === 'NEX10' || clean === 'WELCOME10') {
      this.appliedDiscount = 0.10; // 10% off
      return { success: true, message: '10% discount applied!' };
    } else if (clean === 'VIP20') {
      this.appliedDiscount = 0.20; // 20% off
      return { success: true, message: '20% VIP discount applied!' };
    }
    return { success: false, message: 'Invalid coupon code.' };
  }

  getDiscountAmount() {
    return this.getSubtotal() * this.appliedDiscount;
  }

  getFinalTotal() {
    const sub = this.getSubtotal();
    const ship = this.getShipping();
    const tax = this.getTax();
    const disc = this.getDiscountAmount();
    return Math.max(0, sub + ship + tax - disc);
  }

  updateCartBadge() {
    const badges = document.querySelectorAll('.cart-badge-count');
    const count = this.getTotalCount();
    badges.forEach(b => {
      b.textContent = count;
      b.style.display = count > 0 ? 'flex' : 'none';
    });
  }
}

window.cartManager = new CartManager();
