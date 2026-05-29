import React, { useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import { Sidebar } from "./components/shared/Sidebar";
import { Header } from "./components/shared/Header";
import { AIChatbot } from "./components/shared/AI_Chatbot";
import { Login } from "./views/auth/Login";

// Shopkeeper View imports
import { Dashboard } from "./views/admin/Dashboard";
import { Billing } from "./views/admin/Billing";
import { Inventory } from "./views/admin/Inventory";
import { Orders } from "./views/admin/Orders";

// Customer View imports
import { BrowseProducts } from "./views/customer/BrowseProducts";
import { Cart } from "./views/customer/Cart";
import { Checkout } from "./views/customer/Checkout";
import { OrderHistory } from "./views/customer/OrderHistory";

function App() {
  const { currentUser, loading } = useAuth();
  const [currentView, setCurrentView] = useState("login");

  // Synchronize view selection with user authentication and roles
  useEffect(() => {
    if (!currentUser) {
      setCurrentView("login");
    } else {
      if (currentUser.role === "admin") {
        setCurrentView("dashboard");
      } else {
        setCurrentView("catalog");
      }
    }
  }, [currentUser]);

  // Loading Splash Screen
  if (loading) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center gap-4 text-slate-400 font-sans">
        <div className="h-10 w-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
        <span className="text-xs font-bold uppercase tracking-widest text-indigo-400/80">Loading Portal...</span>
      </div>
    );
  }

  // Auth screen fallback
  if (!currentUser) {
    return <Login />;
  }

  const isAdmin = currentUser.role === "admin";

  // Navigation title mappings
  const getHeaderTitle = () => {
    switch (currentView) {
      case "dashboard": return "Store Dashboard";
      case "billing": return "Smart Voice POS billing";
      case "inventory": return "Inventory Management";
      case "orders": return "Incoming Orders Queue";
      case "catalog": return "Shop Catalog";
      case "cart": return "Shopping Cart";
      case "checkout": return "Confirm Order";
      case "history": return "My Order History";
      default: return "SmartShop AI";
    }
  };

  // Render active component depending on navigation ID
  const renderView = () => {
    if (isAdmin) {
      switch (currentView) {
        case "dashboard": return <Dashboard onViewChange={setCurrentView} />;
        case "billing": return <Billing />;
        case "inventory": return <Inventory />;
        case "orders": return <Orders />;
        default: return <Dashboard onViewChange={setCurrentView} />;
      }
    } else {
      switch (currentView) {
        case "catalog": return <BrowseProducts />;
        case "cart": return <Cart onViewChange={setCurrentView} />;
        case "checkout": return <Checkout onViewChange={setCurrentView} />;
        case "history": return <OrderHistory />;
        default: return <BrowseProducts />;
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans overflow-x-hidden">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        
        {/* Top Header Controls */}
        <Header title={getHeaderTitle()} />

        {/* View content container */}
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {renderView()}
        </main>
      </div>

      {/* Floating AI Chatbot Assistant for Admins only */}
      {isAdmin && <AIChatbot />}
      
    </div>
  );
}

export default App;
