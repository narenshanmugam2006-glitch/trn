/* ==========================================================================
   NexMart E-Commerce Web Application — Order Management & Tracking Engine
   Handles Checkout Processing, Order History, Status Machine & Admin Status Updates
   ========================================================================== */

class OrderManager {
  constructor() {
    this.storageKey = 'nexmart_orders';
    this.initDefaultOrders();
  }

  initDefaultOrders() {
    if (!localStorage.getItem(this.storageKey)) {
      const demoOrders = [
        {
          id: 'ORD-98214',
          userId: 'usr-demo',
          userName: 'Alex Johnson',
          userEmail: 'demo@nexmart.com',
          date: new Date(Date.now() - 86400000 * 2).toISOString(),
          items: [
            { id: 'prod-1', name: 'Wireless Noise-Canceling Headphones', price: 199.99, qty: 1, image: 'images/headphones.png' },
            { id: 'prod-3', name: 'Custom RGB Mechanical Gaming Keyboard', price: 129.99, qty: 1, image: 'images/keyboard.png' }
          ],
          subtotal: 329.98,
          shipping: 0.00,
          tax: 26.40,
          total: 356.38,
          status: 'Shipped',
          shippingAddress: {
            fullName: 'Alex Johnson',
            address: '742 Evergreen Terrace',
            city: 'Springfield',
            postalCode: '97477',
            country: 'United States'
          }
        }
      ];
      localStorage.setItem(this.storageKey, JSON.stringify(demoOrders));
    }
  }

  getAllOrders() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch (e) {
      return [];
    }
  }

  getUserOrders(userId) {
    return this.getAllOrders().filter(o => o.userId === userId || o.userEmail === userId);
  }

  getOrderById(id) {
    return this.getAllOrders().find(o => o.id === id) || null;
  }

  createOrder(shippingAddress, paymentMethod) {
    const user = window.authManager.getCurrentUser();
    if (!user) return { success: false, message: 'Must be logged in to place an order.' };

    const items = window.cartManager.getItems();
    if (items.length === 0) return { success: false, message: 'Cart is empty.' };

    const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 90000);
    const newOrder = {
      id: orderId,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      date: new Date().toISOString(),
      items: [...items],
      subtotal: window.cartManager.getSubtotal(),
      shipping: window.cartManager.getShipping(),
      tax: window.cartManager.getTax(),
      discount: window.cartManager.getDiscountAmount(),
      total: window.cartManager.getFinalTotal(),
      status: 'Placed',
      shippingAddress: shippingAddress,
      paymentMethod: paymentMethod || 'Credit Card'
    };

    const orders = this.getAllOrders();
    orders.unshift(newOrder);
    localStorage.setItem(this.storageKey, JSON.stringify(orders));

    // Clear cart after successful order
    window.cartManager.clearCart();

    return { success: true, order: newOrder };
  }

  updateOrderStatus(orderId, newStatus) {
    const orders = this.getAllOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].status = newStatus;
      localStorage.setItem(this.storageKey, JSON.stringify(orders));
      return { success: true, order: orders[index] };
    }
    return { success: false, message: 'Order not found' };
  }
}

window.orderManager = new OrderManager();
