# NexMart — E-Commerce Web Application

A modern, responsive e-commerce application built with HTML5, CSS3 (Glassmorphism & CSS Variables), and Vanilla JavaScript (ES6+).  
Features role-based authentication (Customer & Admin), product catalog management, instant shopping cart engine, 3-step checkout wizard, and real-time order tracking timeline.

---

## 🚀 Key Features

### 🛍️ Customer Experience
- **Interactive Storefront**: Filter by categories (*Electronics*, *Gaming*, *Wearables*, *Setup*), instant search, and sort by price or rating.
- **Product Details**: Modal view with high-res product photos, ratings, stock indicators, and quantity selectors.
- **Shopping Cart Drawer**: Real-time quantity adjustments, subtotal, 8% tax calculation, free shipping threshold ($150+), and coupon code support (`NEX10`, `VIP20`).
- **3-Step Checkout Wizard**: Shipping details form and payment options.
- **Visual Order Tracking Timeline**: Real-time progress bar tracking order states: `Placed → Confirmed → Shipped → Delivered`.

### 🛡️ Admin Management Portal
- **KPI Metrics Dashboard**: Live store statistics (Total Revenue, Orders Count, Product Count, Low Stock Alerts).
- **Product CRUD Engine**: Add new products, update prices/inventory, and remove items with instant catalog sync.
- **Order Fulfillment Controller**: Update order fulfillment statuses to trigger instant updates on customer tracking timelines.

### 🔐 Authentication & Security
- **Role-Based Access Control (RBAC)**: Distinct permissions for **User** vs **Admin**.
- **Admin Passphrase Verification**: Security key requirement (`admin2024`) for Admin registrations.
- **Quick Demo Login Buttons**: Instant one-click login for testing both User and Admin flows.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, Vanilla CSS (Glassmorphism, CSS Variables, Responsive Grid), Vanilla JavaScript (ES6 Modules & Classes).
- **State & Persistence**: LocalStorage API for products, users, cart, and order states.
- **Design & Typography**: Google Fonts (`Outfit`, `Plus Jakarta Sans`), Font Awesome 6 Icons.
- **Deployment**: Render Static Site (`render.yaml` blueprint included).

---

## 🔑 Quick Demo Accounts

| Role | Email | Password | Admin Key |
|---|---|---|---|
| **Demo User** | `demo@nexmart.com` | `user123` | N/A |
| **Demo Admin** | `admin@nexmart.com` | `admin123` | `admin2024` |

---

## 📁 Project Structure

```
taskmanger/
├── index.html            # Main Storefront & Product Catalog
├── login.html            # Authentication & Demo Logins
├── register.html         # User Registration & Admin Key validation
├── orders.html           # Order History & Visual Tracking Timeline
├── admin.html            # Admin Control Panel & Product/Order Management
├── render.yaml           # Deployment configuration for Render
├── css/
│   └── styles.css        # Full glassmorphic design system
├── js/
│   ├── products.js       # Product Store, seed dataset & filter engine
│   ├── auth.js           # Auth manager & Role-based route guards
│   ├── cart.js           # Shopping cart manager & totals calculator
│   ├── orders.js         # Order processing engine
│   ├── admin.js          # Admin dashboard & product/order CRUD
│   └── app.js            # App orchestrator & toast notifications
└── images/               # High quality product assets
```

---

## 🌐 Local Testing

Simply open `index.html` in any web browser, or serve locally using Python:

```bash
python -m http.server 8000
```

Then visit: [http://localhost:8000](http://localhost:8000)
