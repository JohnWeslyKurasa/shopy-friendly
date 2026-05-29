import React, { createContext, useContext, useState, useEffect } from "react";
import { dbService } from "../services/db";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const { currentUser } = useAuth();

  // Load cart from localStorage for persistence on page reload
  useEffect(() => {
    if (currentUser) {
      const savedCart = localStorage.getItem(`smartshop_cart_${currentUser.uid}`);
      if (savedCart) {
        try {
          setCartItems(JSON.parse(savedCart));
        } catch (e) {
          console.error(e);
        }
      } else {
        setCartItems([]);
      }
    } else {
      setCartItems([]);
    }
  }, [currentUser]);

  // Save cart whenever it changes
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(`smartshop_cart_${currentUser.uid}`, JSON.stringify(cartItems));
    }
  }, [cartItems, currentUser]);

  // Add Item to Cart
  const addToCart = (product, quantity = 1) => {
    if (product.stock === 0) return false; // Stock check
    
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.productId === product.productId);
      if (existingItem) {
        const newQty = Math.min(product.stock, existingItem.quantity + quantity);
        return prevItems.map(item => 
          item.productId === product.productId 
            ? { ...item, quantity: newQty } 
            : item
        );
      }
      return [...prevItems, { ...product, quantity: Math.min(product.stock, quantity) }];
    });
    return true;
  };

  // Update Item Quantity
  const updateQuantity = (productId, newQty, maxStock) => {
    if (newQty <= 0) {
      removeFromCart(productId);
      return;
    }
    const finalQty = Math.min(maxStock, newQty);
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.productId === productId
          ? { ...item, quantity: finalQty }
          : item
      )
    );
  };

  // Remove Item
  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.productId !== productId));
  };

  // Clear Cart
  const clearCart = () => {
    setCartItems([]);
  };

  // Computations
  const subtotal = parseFloat(
    cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)
  );
  
  // 18% standard GST for itemized tax billing
  const gst = parseFloat((subtotal * 0.18).toFixed(2));
  
  const total = parseFloat((subtotal + gst).toFixed(2));

  // Customer Checkout: submits order to Firestore
  const checkoutCustomer = async (customerName) => {
    if (cartItems.length === 0) return null;
    
    const orderData = {
      customerId: currentUser.uid,
      customerName: customerName || currentUser.displayName,
      items: cartItems.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      total,
      status: "pending"
    };

    const newOrder = await dbService.addOrder(orderData);
    clearCart();
    return newOrder;
  };

  // Shopkeeper Bill Generation: directly compiles bill
  const checkoutShopkeeper = async (customerDetails, paymentMethod = "cash") => {
    if (cartItems.length === 0) return null;

    const billData = {
      customerDetails: {
        name: customerDetails.name || "Walk-in Customer",
        phone: customerDetails.phone || ""
      },
      items: cartItems.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: parseFloat((item.price * item.quantity).toFixed(2))
      })),
      subtotal,
      gst,
      total,
      paymentMethod
    };

    const newBill = await dbService.addBill(billData);
    clearCart();
    return newBill;
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      setCartItems,
      subtotal,
      gst,
      total,
      checkoutCustomer,
      checkoutShopkeeper
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
