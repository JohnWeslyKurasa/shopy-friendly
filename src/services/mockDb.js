// High-fidelity local database fallback for testing/offline use

const MOCK_CATEGORIES = [
  { id: "beverages", name: "Beverages" },
  { id: "snacks", name: "Snacks & Chips" },
  { id: "chocolates", name: "Chocolates & Sweets" },
  { id: "grocery", name: "Groceries" },
  { id: "electronics", name: "Electronics" },
  { id: "pharmacy", name: "Pharmacy & Wellness" }
];

const MOCK_PRODUCTS = [
  {
    productId: "prod_1",
    name: "Coca Cola",
    category: "beverages",
    price: 1.50,
    stock: 45,
    barcode: "5449000000996",
    imageURL: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_2",
    name: "Pepsi",
    category: "beverages",
    price: 1.40,
    stock: 8, // low stock for alert
    barcode: "012000000133",
    imageURL: "https://images.unsplash.com/photo-1531384441138-2736e62e0919?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_3",
    name: "Dairy Milk Silk",
    category: "chocolates",
    price: 2.99,
    stock: 25,
    barcode: "7622210815112",
    imageURL: "https://images.unsplash.com/photo-1549007994-cb92ca8a7a77?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_4",
    name: "Lays Classic Chips",
    category: "snacks",
    price: 1.99,
    stock: 0, // out of stock
    barcode: "028400040112",
    imageURL: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_5",
    name: "Pringles Sour Cream",
    category: "snacks",
    price: 3.20,
    stock: 19,
    barcode: "038000138416",
    imageURL: "https://images.unsplash.com/photo-1618007352390-ac92c42c2626?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_6",
    name: "Organic Oats 1kg",
    category: "grocery",
    price: 5.49,
    stock: 30,
    barcode: "072179290159",
    imageURL: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_7",
    name: "Wireless Mouse",
    category: "electronics",
    price: 24.99,
    stock: 12,
    barcode: "097855148347",
    imageURL: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_8",
    name: "Smart Watch SE",
    category: "electronics",
    price: 199.99,
    stock: 4, // low stock alert
    barcode: "190199292834",
    imageURL: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_9",
    name: "Multivitamin Tablets",
    category: "pharmacy",
    price: 12.50,
    stock: 50,
    barcode: "300450445108",
    imageURL: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    productId: "prod_10",
    name: "KitKat 4-Finger",
    category: "chocolates",
    price: 1.20,
    stock: 60,
    barcode: "50251013",
    imageURL: "https://images.unsplash.com/photo-1581798459219-318e76aecc7b?w=400&q=80",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const MOCK_BILLS = [
  {
    billId: "bill_1",
    billNumber: "INV-2026-0001",
    customerDetails: { name: "Alice Johnson", phone: "+1 555-0199" },
    items: [
      { productId: "prod_1", name: "Coca Cola", price: 1.50, quantity: 2, total: 3.00 },
      { productId: "prod_3", name: "Dairy Milk Silk", price: 2.99, quantity: 1, total: 2.99 }
    ],
    subtotal: 5.99,
    gst: 1.08, // 18% GST approx
    total: 7.07,
    paymentMethod: "upi",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString() // 2 hours ago
  },
  {
    billId: "bill_2",
    billNumber: "INV-2026-0002",
    customerDetails: { name: "Bob Smith", phone: "+1 555-0123" },
    items: [
      { productId: "prod_7", name: "Wireless Mouse", price: 24.99, quantity: 1, total: 24.99 },
      { productId: "prod_5", name: "Pringles Sour Cream", price: 3.20, quantity: 2, total: 6.40 }
    ],
    subtotal: 31.39,
    gst: 5.65,
    total: 37.04,
    paymentMethod: "card",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString() // 5 hours ago
  }
];

const MOCK_ORDERS = [
  {
    orderId: "order_1",
    customerId: "cust_1",
    customerName: "Alice Johnson",
    items: [
      { productId: "prod_1", name: "Coca Cola", price: 1.50, quantity: 4 },
      { productId: "prod_6", name: "Organic Oats 1kg", price: 5.49, quantity: 2 }
    ],
    total: 16.98,
    status: "pending",
    createdAt: new Date(Date.now() - 3600000 * 1).toISOString()
  },
  {
    orderId: "order_2",
    customerId: "cust_2",
    customerName: "Charlie Brown",
    items: [
      { productId: "prod_3", name: "Dairy Milk Silk", price: 2.99, quantity: 3 }
    ],
    total: 8.97,
    status: "completed",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

const MOCK_ANALYTICS = [
  {
    date: new Date().toISOString().split('T')[0],
    totalSales: 44.11,
    billsCount: 2,
    lowStockAlertsCount: 2,
    popularProducts: [
      { productId: "prod_1", name: "Coca Cola", count: 2 },
      { productId: "prod_5", name: "Pringles Sour Cream", count: 2 },
      { productId: "prod_3", name: "Dairy Milk Silk", count: 1 }
    ]
  }
];

// Initialize LocalStorage with mock data if not already present
export const initializeMockDb = () => {
  if (!localStorage.getItem("smartshop_products")) {
    localStorage.setItem("smartshop_products", JSON.stringify(MOCK_PRODUCTS));
  }
  if (!localStorage.getItem("smartshop_categories")) {
    localStorage.setItem("smartshop_categories", JSON.stringify(MOCK_CATEGORIES));
  }
  if (!localStorage.getItem("smartshop_bills")) {
    localStorage.setItem("smartshop_bills", JSON.stringify(MOCK_BILLS));
  }
  if (!localStorage.getItem("smartshop_orders")) {
    localStorage.setItem("smartshop_orders", JSON.stringify(MOCK_ORDERS));
  }
  if (!localStorage.getItem("smartshop_analytics")) {
    localStorage.setItem("smartshop_analytics", JSON.stringify(MOCK_ANALYTICS));
  }
};

// Storage retrieval helper
const getStorageItem = (key, defaultVal) => {
  initializeMockDb();
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch (e) {
    console.error(e);
    return defaultVal;
  }
};

const setStorageItem = (key, val) => {
  localStorage.setItem(key, JSON.stringify(val));
};

export const mockDbService = {
  // Categories
  getCategories: async () => {
    return getStorageItem("smartshop_categories", MOCK_CATEGORIES);
  },

  // Products
  getProducts: async () => {
    return getStorageItem("smartshop_products", MOCK_PRODUCTS);
  },

  saveProduct: async (product) => {
    const products = getStorageItem("smartshop_products", MOCK_PRODUCTS);
    const existingIndex = products.findIndex(p => p.productId === product.productId);
    
    if (existingIndex > -1) {
      products[existingIndex] = { ...products[existingIndex], ...product, updatedAt: new Date().toISOString() };
    } else {
      products.push({
        ...product,
        productId: product.productId || "prod_" + Date.now(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    
    setStorageItem("smartshop_products", products);
    mockDbService.recalculateAnalytics();
    return product;
  },

  deleteProduct: async (productId) => {
    const products = getStorageItem("smartshop_products", MOCK_PRODUCTS);
    const filtered = products.filter(p => p.productId !== productId);
    setStorageItem("smartshop_products", filtered);
    mockDbService.recalculateAnalytics();
  },

  // Bills
  getBills: async () => {
    return getStorageItem("smartshop_bills", MOCK_BILLS);
  },

  addBill: async (bill) => {
    const bills = getStorageItem("smartshop_bills", MOCK_BILLS);
    const newBill = {
      ...bill,
      billId: bill.billId || "bill_" + Date.now(),
      billNumber: bill.billNumber || `INV-${new Date().getFullYear()}-${String(bills.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString()
    };
    
    bills.unshift(newBill); // Add newest first
    setStorageItem("smartshop_bills", bills);

    // Deduct Stock quantities
    const products = getStorageItem("smartshop_products", MOCK_PRODUCTS);
    newBill.items.forEach(item => {
      const prod = products.find(p => p.productId === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
        prod.updatedAt = new Date().toISOString();
      }
    });
    setStorageItem("smartshop_products", products);

    mockDbService.recalculateAnalytics();
    return newBill;
  },

  // Orders
  getOrders: async () => {
    return getStorageItem("smartshop_orders", MOCK_ORDERS);
  },

  addOrder: async (order) => {
    const orders = getStorageItem("smartshop_orders", MOCK_ORDERS);
    const newOrder = {
      ...order,
      orderId: order.orderId || "order_" + Date.now(),
      status: "pending",
      createdAt: new Date().toISOString()
    };
    orders.unshift(newOrder);
    setStorageItem("smartshop_orders", orders);
    return newOrder;
  },

  updateOrderStatus: async (orderId, status) => {
    const orders = getStorageItem("smartshop_orders", MOCK_ORDERS);
    const orderIndex = orders.findIndex(o => o.orderId === orderId);
    if (orderIndex > -1) {
      orders[orderIndex].status = status;
      setStorageItem("smartshop_orders", orders);
      
      // If completed, let's auto generate a bill
      if (status === "completed") {
        const order = orders[orderIndex];
        const subtotal = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const gst = parseFloat((subtotal * 0.18).toFixed(2));
        const total = parseFloat((subtotal + gst).toFixed(2));
        
        await mockDbService.addBill({
          customerDetails: { name: order.customerName, phone: "" },
          items: order.items.map(item => ({
            ...item,
            total: item.price * item.quantity
          })),
          subtotal,
          gst,
          total,
          paymentMethod: "cash"
        });
      }
    }
  },

  // Analytics
  getAnalytics: async () => {
    mockDbService.recalculateAnalytics();
    return getStorageItem("smartshop_analytics", MOCK_ANALYTICS);
  },

  recalculateAnalytics: () => {
    const products = getStorageItem("smartshop_products", MOCK_PRODUCTS);
    const bills = getStorageItem("smartshop_bills", MOCK_BILLS);
    
    const todayStr = new Date().toISOString().split('T')[0];
    
    // Filter bills for today
    const todayBills = bills.filter(b => b.createdAt.startsWith(todayStr));
    const totalSales = parseFloat(todayBills.reduce((sum, b) => sum + b.total, 0).toFixed(2));
    const billsCount = todayBills.length;
    
    // Low stock count
    const lowStockAlertsCount = products.filter(p => p.stock < 10).length;

    // Calculate product frequency
    const productFrequency = {};
    bills.forEach(bill => {
      bill.items.forEach(item => {
        productFrequency[item.productId] = {
          productId: item.productId,
          name: item.name,
          count: (productFrequency[item.productId]?.count || 0) + item.quantity
        };
      });
    });

    const popularProducts = Object.values(productFrequency)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const analyticsData = getStorageItem("smartshop_analytics", MOCK_ANALYTICS);
    const todayAnalyticsIndex = analyticsData.findIndex(a => a.date === todayStr);

    const newDayAnalytics = {
      date: todayStr,
      totalSales,
      billsCount,
      lowStockAlertsCount,
      popularProducts
    };

    if (todayAnalyticsIndex > -1) {
      analyticsData[todayAnalyticsIndex] = newDayAnalytics;
    } else {
      analyticsData.unshift(newDayAnalytics);
    }

    setStorageItem("smartshop_analytics", analyticsData);
  }
};
