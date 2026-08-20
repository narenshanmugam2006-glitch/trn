/* ==========================================================================
   NexMart E-Commerce Web Application — Products Store & Manager
   Handles Product Data, Filtering, Search, LocalStorage Persistence & Admin CRUD
   ========================================================================== */

const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    name: "Wireless Noise-Canceling Headphones",
    category: "Electronics",
    price: 199.99,
    rating: 4.8,
    reviews: 142,
    stock: 15,
    image: "images/headphones.png",
    description: "Premium acoustic engineering with active hybrid noise cancellation, 40-hour battery life, and ultra-soft memory foam ear cushions.",
    featured: true
  },
  {
    id: "prod-2",
    name: "Smart OLED Fitness Watch Pro",
    category: "Accessories",
    price: 149.50,
    rating: 4.7,
    reviews: 98,
    stock: 8,
    image: "images/smartwatch.png",
    description: "Advanced health monitoring featuring SpO2 sensor, continuous heart rate tracking, built-in GPS, and 50m water resistance.",
    featured: true
  },
  {
    id: "prod-3",
    name: "Custom RGB Mechanical Gaming Keyboard",
    category: "Gaming",
    price: 129.99,
    rating: 4.9,
    reviews: 215,
    stock: 24,
    image: "images/keyboard.png",
    description: "Hot-swappable tactile switches, frosted PBT keycaps, customizable per-key RGB backlighting, and CNC aluminum frame.",
    featured: true
  },
  {
    id: "prod-4",
    name: "34-inch Curved Ultrawide Monitor 144Hz",
    category: "Gaming",
    price: 499.99,
    rating: 4.9,
    reviews: 87,
    stock: 5,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&auto=format&fit=crop&q=80",
    description: "Immersive 1500R curvature with WQHD resolution, 1ms response time, AMD FreeSync Premium, and HDR400 color depth.",
    featured: false
  },
  {
    id: "prod-5",
    name: "Ergonomic Mesh Executive Chair",
    category: "Setup",
    price: 279.00,
    rating: 4.6,
    reviews: 64,
    stock: 12,
    image: "https://images.unsplash.com/photo-1580481072645-022f9a6d1296?w=600&auto=format&fit=crop&q=80",
    description: "Breathable Korean mesh with 4D lumbar support, adjustable headrest, and synchronous tilt mechanism for max productivity.",
    featured: false
  },
  {
    id: "prod-6",
    name: "Minimalist Aluminum LED Desk Lamp",
    category: "Setup",
    price: 59.99,
    rating: 4.5,
    reviews: 42,
    stock: 30,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
    description: "Touch dimmable warm-to-cool color temperature controls, USB-C charging port base, and eye-care anti-glare diffuser.",
    featured: false
  },
  {
    id: "prod-7",
    name: "High-Fidelity Portable Bluetooth Speaker",
    category: "Electronics",
    price: 89.99,
    rating: 4.7,
    reviews: 110,
    stock: 18,
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80",
    description: "360-degree surround sound with dual passive radiators, IP67 dust/waterproof rating, and 20 hours uninterrupted playtime.",
    featured: false
  },
  {
    id: "prod-8",
    name: "Ultra-Fast 2TB Portable NVMe SSD",
    category: "Electronics",
    price: 179.99,
    rating: 4.9,
    reviews: 180,
    stock: 22,
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=600&auto=format&fit=crop&q=80",
    description: "Read speeds up to 1050MB/s in a compact shock-resistant rubberized aluminum shell with 256-bit AES hardware encryption.",
    featured: false
  }
];

class ProductStore {
  constructor() {
    this.storageKey = 'nexmart_products';
    this.initStore();
  }

  initStore() {
    if (!localStorage.getItem(this.storageKey)) {
      localStorage.setItem(this.storageKey, JSON.stringify(INITIAL_PRODUCTS));
    }
  }

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || INITIAL_PRODUCTS;
    } catch (e) {
      return INITIAL_PRODUCTS;
    }
  }

  getById(id) {
    return this.getAll().find(p => p.id === id) || null;
  }

  getFeatured() {
    return this.getAll().filter(p => p.featured);
  }

  searchAndFilter({ category = 'All', query = '', sortBy = 'default' } = {}) {
    let products = this.getAll();

    if (category && category !== 'All') {
      products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (query && query.trim() !== '') {
      const q = query.toLowerCase().trim();
      products = products.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-low') {
      products.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      products.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      products.sort((a, b) => b.rating - a.rating);
    }

    return products;
  }

  // Admin Operations
  addProduct(productData) {
    const products = this.getAll();
    const newProduct = {
      id: 'prod-' + Date.now(),
      name: productData.name,
      category: productData.category || 'General',
      price: parseFloat(productData.price) || 0,
      rating: 5.0,
      reviews: 1,
      stock: parseInt(productData.stock) || 10,
      image: productData.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      description: productData.description || 'High quality item.',
      featured: productData.featured || false
    };

    products.unshift(newProduct);
    localStorage.setItem(this.storageKey, JSON.stringify(products));
    return newProduct;
  }

  updateProduct(id, updatedData) {
    const products = this.getAll();
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = { ...products[index], ...updatedData };
      localStorage.setItem(this.storageKey, JSON.stringify(products));
      return products[index];
    }
    return null;
  }

  deleteProduct(id) {
    let products = this.getAll();
    products = products.filter(p => p.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(products));
    return true;
  }
}

window.productStore = new ProductStore();
