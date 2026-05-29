import React from "react";
import { 
  LayoutDashboard, 
  Package, 
  Mic, 
  ShoppingBag, 
  History, 
  ShoppingCart, 
  LogOut, 
  User, 
  Store,
  Compass
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const Sidebar = ({ currentView, onViewChange }) => {
  const { currentUser, logout, isDemo } = useAuth();
  
  if (!currentUser) return null;

  const isAdmin = currentUser.role === "admin";

  const adminMenu = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "billing", label: "Live AI Billing", icon: Mic, highlight: true },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "orders", label: "Manage Orders", icon: ShoppingBag }
  ];

  const customerMenu = [
    { id: "catalog", label: "Browse Shop", icon: Compass },
    { id: "cart", label: "My Cart", icon: ShoppingCart },
    { id: "history", label: "Order History", icon: History }
  ];

  const menuItems = isAdmin ? adminMenu : customerMenu;

  return (
    <aside className="w-64 border-r border-slate-800 glass flex flex-col h-screen fixed left-0 top-0 text-slate-300 z-30">
      {/* Brand Header */}
      <div className="p-6 border-b border-slate-800/60 flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <Store className="h-5 w-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-lg bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent leading-none">
            SmartShop AI
          </h1>
          <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
            v1.0.0
          </span>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-left ${
                isActive
                  ? item.highlight
                    ? "bg-gradient-to-r from-pink-600 to-indigo-600 text-white shadow-md shadow-indigo-600/10"
                    : "bg-indigo-600/20 text-indigo-400 border-l-4 border-indigo-500"
                  : "hover:bg-slate-800/40 hover:text-slate-100"
              }`}
            >
              <Icon className={`h-5 w-5 ${
                isActive 
                  ? "text-indigo-400 text-white" 
                  : "text-slate-400 group-hover:text-slate-200"
              } ${item.highlight && isActive ? "animate-bounce" : ""}`} />
              <span className="font-medium text-sm">{item.label}</span>
              {item.highlight && (
                <span className="ml-auto flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Session Footer */}
      <div className="p-4 border-t border-slate-800/60 flex flex-col gap-3">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="h-10 w-10 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 font-bold border border-slate-700">
            {currentUser.photoURL ? (
              <img 
                src={currentUser.photoURL} 
                alt="user avatar" 
                className="h-full w-full rounded-full object-cover" 
              />
            ) : (
              <User className="h-5 w-5" />
            )}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold text-slate-200 truncate">
              {currentUser.displayName}
            </h4>
            <div className="flex items-center gap-1.5">
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${isDemo ? "bg-amber-500" : "bg-emerald-500"}`} />
              <span className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                {currentUser.role} {isDemo && "(Demo)"}
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-800/50 hover:bg-rose-950/20 text-slate-400 hover:text-rose-400 border border-slate-700/50 hover:border-rose-900/30 rounded-xl text-xs font-semibold transition-all duration-300"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
