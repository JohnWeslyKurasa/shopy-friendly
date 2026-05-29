import React, { useState, useEffect } from "react";
import { Sun, Moon, Bell, ShieldCheck, Database, RefreshCw } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import { dbService, isUsingMock, setForceMock } from "../../services/db";

export const Header = ({ title }) => {
  const { darkMode, toggleTheme } = useTheme();
  const { currentUser, isDemo } = useAuth();
  const [dbMode, setDbMode] = useState(isUsingMock() ? "mock" : "firebase");
  const [lowStockAlerts, setLowStockAlerts] = useState(0);
  const [showAlertMenu, setShowAlertMenu] = useState(false);

  useEffect(() => {
    // Check DB status
    const interval = setInterval(() => {
      setDbMode(isUsingMock() ? "mock" : "firebase");
    }, 1000);

    // Fetch low stock items for badge if Admin
    if (currentUser?.role === "admin") {
      dbService.getProducts().then(prods => {
        const count = prods.filter(p => p.stock < 10).length;
        setLowStockAlerts(count);
      });
    }

    return () => clearInterval(interval);
  }, [currentUser]);

  const handleReconnectDb = () => {
    setForceMock(false);
    window.location.reload();
  };

  return (
    <header className="h-16 px-8 border-b border-slate-800/60 glass flex items-center justify-between sticky top-0 z-20 text-slate-200">
      {/* Title */}
      <div>
        <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-200 via-slate-100 to-indigo-200 bg-clip-text text-transparent capitalize">
          {title}
        </h2>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-4">
        {/* DB Connection Status Badge */}
        <div className="flex items-center gap-2">
          {dbMode === "mock" ? (
            <button 
              onClick={handleReconnectDb}
              title="Click to reconnect to Firebase"
              className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 rounded-full text-xs font-semibold cursor-pointer transition-all duration-300 group"
            >
              <Database className="h-3.5 w-3.5" />
              <span>Offline/Mock Mode</span>
              <RefreshCw className="h-3 w-3 animate-spin group-hover:rotate-180 transition-transform duration-500 ml-0.5 text-amber-500" />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Firebase Connected</span>
            </div>
          )}
        </div>

        {/* Dark Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 text-slate-400 hover:text-indigo-400 bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/40 rounded-xl transition-all duration-300 cursor-pointer"
          title="Toggle Theme"
        >
          {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        {/* Alerts / Notification Menu for Admin */}
        {currentUser?.role === "admin" && (
          <div className="relative">
            <button
              onClick={() => setShowAlertMenu(!showAlertMenu)}
              className="p-2 text-slate-400 hover:text-indigo-400 bg-slate-800/40 hover:bg-slate-800/80 border border-slate-700/40 rounded-xl transition-all duration-300 relative cursor-pointer"
            >
              <Bell className="h-4.5 w-4.5" />
              {lowStockAlerts > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 bg-pink-500 text-white rounded-full items-center justify-center text-[9px] font-bold animate-pulse">
                  {lowStockAlerts}
                </span>
              )}
            </button>

            {showAlertMenu && (
              <div className="absolute right-0 mt-2.5 w-72 glass-card rounded-2xl shadow-xl border border-slate-800 text-slate-200 z-50 p-4 animate-slide-up">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-semibold text-sm">Active Notifications</h3>
                  <span className="text-[10px] text-pink-400 bg-pink-500/10 px-2 py-0.5 rounded-full font-bold">
                    {lowStockAlerts} Low Stock
                  </span>
                </div>
                
                <hr className="border-slate-800/80 my-2" />
                
                {lowStockAlerts > 0 ? (
                  <div className="space-y-2 mt-2">
                    <p className="text-xs text-slate-400 leading-normal">
                      ⚠️ Several items are reaching critical levels. Navigate to the **Inventory** panel to replenish stock counts.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    All clear! No low stock inventory warnings.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
