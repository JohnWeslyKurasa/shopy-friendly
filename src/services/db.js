import { db } from "./firebase";
import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  addDoc, 
  updateDoc,
  query, 
  orderBy, 
  limit,
  increment
} from "firebase/firestore";
import { mockDbService } from "./mockDb";

// Set true to force mock database for direct local testing, or false to use Firebase
let forceMock = false;

// Alert the application if we are using the fallback
export const isUsingMock = () => {
  return forceMock;
};

export const setForceMock = (val) => {
  forceMock = val;
};

// Safe wrapper to catch Firestore errors and fall back to Mock LocalStorage DB
async function safeDbCall(firestoreCall, fallbackCall) {
  if (forceMock) {
    return await fallbackCall();
  }
  try {
    return await firestoreCall();
  } catch (error) {
    console.error("Firestore error, falling back to mock LocalStorage DB:", error);
    // Automatically flag to use mock for subsequent calls in this session
    forceMock = true;
    return await fallbackCall();
  }
}

export const dbService = {
  // Categories
  getCategories: async () => {
    return safeDbCall(
      async () => {
        const snap = await getDocs(collection(db, "categories"));
        if (snap.empty) {
          // If empty in Firestore, let's write mock categories to Firestore
          const mockCats = await mockDbService.getCategories();
          for (let cat of mockCats) {
            await setDoc(doc(db, "categories", cat.id), cat);
          }
          return mockCats;
        }
        return snap.docs.map(doc => doc.data());
      },
      async () => await mockDbService.getCategories()
    );
  },

  // Products
  getProducts: async () => {
    return safeDbCall(
      async () => {
        const snap = await getDocs(collection(db, "products"));
        if (snap.empty) {
          // Sync mock products to firestore on first load
          const mockProds = await mockDbService.getProducts();
          for (let prod of mockProds) {
            await setDoc(doc(db, "products", prod.productId), prod);
          }
          return mockProds;
        }
        return snap.docs.map(doc => doc.data());
      },
      async () => await mockDbService.getProducts()
    );
  },

  saveProduct: async (product) => {
    return safeDbCall(
      async () => {
        const productId = product.productId || doc(collection(db, "products")).id;
        const finalProduct = {
          ...product,
          productId,
          updatedAt: new Date().toISOString()
        };
        if (!product.productId) {
          finalProduct.createdAt = new Date().toISOString();
        }
        await setDoc(doc(db, "products", productId), finalProduct);
        return finalProduct;
      },
      async () => await mockDbService.saveProduct(product)
    );
  },

  deleteProduct: async (productId) => {
    return safeDbCall(
      async () => {
        await deleteDoc(doc(db, "products", productId));
      },
      async () => await mockDbService.deleteProduct(productId)
    );
  },

  // Bills
  getBills: async () => {
    return safeDbCall(
      async () => {
        const snap = await getDocs(query(collection(db, "bills"), orderBy("createdAt", "desc")));
        return snap.docs.map(doc => doc.data());
      },
      async () => await mockDbService.getBills()
    );
  },

  addBill: async (bill) => {
    return safeDbCall(
      async () => {
        const billsSnap = await getDocs(collection(db, "bills"));
        const billNumber = bill.billNumber || `INV-${new Date().getFullYear()}-${String(billsSnap.size + 1).padStart(4, '0')}`;
        const billId = doc(collection(db, "bills")).id;
        
        const finalBill = {
          ...bill,
          billId,
          billNumber,
          createdAt: new Date().toISOString()
        };

        // Write Bill
        await setDoc(doc(db, "bills", billId), finalBill);

        // Update Product Stocks in Firestore
        for (let item of bill.items) {
          try {
            const prodDocRef = doc(db, "products", item.productId);
            // Quick stock deduction using decrement
            await updateDoc(prodDocRef, {
              stock: increment(-item.quantity),
              updatedAt: new Date().toISOString()
            });
          } catch (e) {
            console.warn("Failed to deduct stock for product " + item.productId, e);
          }
        }
        
        return finalBill;
      },
      async () => await mockDbService.addBill(bill)
    );
  },

  // Orders
  getOrders: async () => {
    return safeDbCall(
      async () => {
        const snap = await getDocs(query(collection(db, "orders"), orderBy("createdAt", "desc")));
        return snap.docs.map(doc => doc.data());
      },
      async () => await mockDbService.getOrders()
    );
  },

  addOrder: async (order) => {
    return safeDbCall(
      async () => {
        const orderId = doc(collection(db, "orders")).id;
        const finalOrder = {
          ...order,
          orderId,
          status: "pending",
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, "orders", orderId), finalOrder);
        return finalOrder;
      },
      async () => await mockDbService.addOrder(order)
    );
  },

  updateOrderStatus: async (orderId, status) => {
    return safeDbCall(
      async () => {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { status });

        // If marked completed, generate bill in Firestore
        if (status === "completed") {
          const snap = await getDocs(collection(db, "orders"));
          const orderDoc = snap.docs.find(d => d.id === orderId);
          if (orderDoc) {
            const orderData = orderDoc.data();
            const subtotal = orderData.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const gst = parseFloat((subtotal * 0.18).toFixed(2));
            const total = parseFloat((subtotal + gst).toFixed(2));

            await dbService.addBill({
              customerDetails: { name: orderData.customerName, phone: "" },
              items: orderData.items.map(item => ({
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
      async () => await mockDbService.updateOrderStatus(orderId, status)
    );
  },

  // Analytics
  getAnalytics: async () => {
    return safeDbCall(
      async () => {
        const snap = await getDocs(collection(db, "analytics"));
        if (snap.empty) {
          // Recalculate based on current local and insert into analytics
          const mockAn = await mockDbService.getAnalytics();
          return mockAn;
        }
        return snap.docs.map(doc => doc.data());
      },
      async () => await mockDbService.getAnalytics()
    );
  }
};
