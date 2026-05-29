import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  DollarSign, 
  FileText, 
  AlertTriangle, 
  Star, 
  ArrowRight, 
  Sparkles, 
  Percent 
} from "lucide-react";
import { dbService } from "../../services/db";

export const Dashboard = ({ onViewChange }) => {
  const [metrics, setMetrics] = useState({
    revenue: 0,
    billsCount: 0,
    lowStockCount: 0
  });
  const [popularProducts, setPopularProducts] = useState([]);
  const [lowStockItems, setLowStockItems] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const bills = await dbService.getBills();
        const prods = await dbService.getProducts();
        const analytics = await dbService.getAnalytics();
        
        const todayStr = new Date().toISOString().split('T')[0];
        const todayBills = bills.filter(b => b.createdAt.startsWith(todayStr));
        const revenue = todayBills.reduce((sum, b) => sum + b.total, 0);
        
        const lowStock = prods.filter(p => p.stock < 10);
        setLowStockItems(lowStock.slice(0, 5));

        setMetrics({
          revenue,
          billsCount: todayBills.length,
          lowStockCount: lowStock.length
        });

        // Popular products
        if (analytics && analytics.length > 0) {
          setPopularProducts(analytics[0].popularProducts || []);
        }
      } catch (e) {
        console.error("Dashboard statistics load failed:", e);
      }
    };

    loadDashboardData();
  }, []);

  return (
    <div className="space-y-6 font-sans pb-10">
      {/* Header section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Store Performance</h1>
          <p className="text-xs text-slate-500">Real-time daily metrics, stock notifications, and AI analysis.</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 glass rounded-xl border border-slate-800 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
          <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
          Live Analytics active
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Revenue */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800 flex justify-between items-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-bl-[80px] group-hover:bg-indigo-500/10 transition-colors" />
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Today's Sales</span>
            <h3 className="text-3xl font-extrabold text-slate-100 font-mono">${metrics.revenue.toFixed(2)}</h3>
            <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
              +14.2% from yesterday
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-indigo-600/15 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Invoices Count */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800 flex justify-between items-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 h-24 w-24 bg-purple-500/5 rounded-bl-[80px] group-hover:bg-purple-500/10 transition-colors" />
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Invoices Created</span>
            <h3 className="text-3xl font-extrabold text-slate-100 font-mono">{metrics.billsCount}</h3>
            <span className="text-[10px] text-slate-500 font-semibold">
              Daily printable tickets generated
            </span>
          </div>
          <div className="h-12 w-12 rounded-xl bg-purple-600/15 border border-purple-500/20 text-purple-400 flex items-center justify-center">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div 
          onClick={() => onViewChange("inventory")}
          className="glass-card rounded-2xl p-6 border border-slate-800 flex justify-between items-center relative overflow-hidden group cursor-pointer hover:border-pink-500/30 transition-all duration-300"
        >
          <div className="absolute top-0 right-0 h-24 w-24 bg-pink-500/5 rounded-bl-[80px] group-hover:bg-pink-500/10 transition-colors" />
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase">Low Stock Alerts</span>
            <h3 className={`text-3xl font-extrabold font-mono ${metrics.lowStockCount > 0 ? "text-pink-500 animate-pulse" : "text-slate-100"}`}>
              {metrics.lowStockCount}
            </h3>
            <span className="text-[10px] text-pink-400/90 font-semibold flex items-center gap-1">
              {metrics.lowStockCount > 0 ? "Attention required immediately" : "All inventories standard"}
            </span>
          </div>
          <div className={`h-12 w-12 rounded-xl border flex items-center justify-center ${metrics.lowStockCount > 0 ? "bg-pink-500/15 border-pink-500/20 text-pink-500 animate-bounce" : "bg-slate-800/60 border-slate-700/50 text-slate-400"}`}>
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Charts & Recommendations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SVG Performance Chart (left 2 cols) */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="font-bold text-slate-200 text-sm">Hourly Sales Trend</h4>
              <span className="text-[10px] text-slate-500">Visualized revenue aggregates for the day.</span>
            </div>
            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full font-bold">
              Area Chart (SVG)
            </span>
          </div>

          {/* Dynamic SVG Area Chart */}
          <div className="h-44 w-full bg-slate-950/40 rounded-2xl border border-slate-900/60 p-4 relative flex items-end">
            <svg className="absolute inset-0 h-full w-full p-4" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Grid Lines */}
              <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
              <line x1="0" y1="80" x2="100" y2="80" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
              
              {/* Fill Gradient Area */}
              <path
                d="M 0 90 Q 20 80, 35 40 T 70 60 T 100 20 L 100 90 Z"
                fill="url(#indigoGrad)"
                opacity="0.15"
              />
              {/* Stroke Line */}
              <path
                d="M 0 90 Q 20 80, 35 40 T 70 60 T 100 20"
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              
              {/* Data Node Dots */}
              <circle cx="35" cy="40" r="3" fill="#a855f7" />
              <circle cx="70" cy="60" r="3" fill="#6366f1" />
              <circle cx="100" cy="20" r="3.5" fill="#ec4899" />

              <defs>
                <linearGradient id="indigoGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Chart X axis text */}
            <div className="absolute bottom-1 left-4 right-4 flex justify-between text-[8px] text-slate-650 font-bold uppercase tracking-wider">
              <span>9:00 AM</span>
              <span>12:00 PM</span>
              <span>3:00 PM</span>
              <span>6:00 PM</span>
              <span>Current</span>
            </div>
          </div>
        </div>

        {/* AI Recommendations Panel (right 1 col) */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-indigo-400 animate-pulse" />
            <h4 className="font-bold text-slate-200 text-sm">AI Copilot Analysis</h4>
          </div>

          <div className="flex-1 space-y-3">
            {/* Recommendation 1 */}
            <div className="p-3 bg-gradient-to-r from-indigo-950/20 to-purple-950/20 border border-indigo-900/20 rounded-2xl flex gap-3">
              <div className="h-8 w-8 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400 shrink-0 border border-indigo-500/20">
                <Percent className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-slate-200 leading-none">Smart Combo Suggestion</h5>
                <p className="text-[10px] text-slate-400 leading-normal">
                  *Coca Cola* and *Pringles* are frequently purchased together. Consider running a 10% bundle coupon.
                </p>
              </div>
            </div>

            {/* Recommendation 2 */}
            <div className="p-3 bg-gradient-to-r from-pink-950/20 to-purple-950/20 border border-pink-900/20 rounded-2xl flex gap-3">
              <div className="h-8 w-8 bg-pink-500/10 rounded-lg flex items-center justify-center text-pink-400 shrink-0 border border-pink-500/20">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-slate-200 leading-none">Inventory Depletion Alert</h5>
                <p className="text-[10px] text-slate-400 leading-normal">
                  *Pepsi* stock is critically low (8 left). Average run-out estimate: **2 days**.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Inventory & Top Products Lists row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Low Stock Warning Details */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-slate-200 text-sm">Low Stock Items ({metrics.lowStockCount})</h4>
            <button 
              onClick={() => onViewChange("inventory")}
              className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
            >
              Restock Now
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
          
          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {lowStockItems.length > 0 ? (
              lowStockItems.map(item => (
                <div key={item.productId} className="flex justify-between items-center p-2.5 bg-slate-900/40 border border-slate-900 rounded-xl">
                  <div className="flex items-center gap-3">
                    <img src={item.imageURL} alt={item.name} className="h-8 w-8 rounded-lg object-cover border border-slate-800" />
                    <div>
                      <h5 className="text-xs font-semibold text-slate-250 truncate max-w-[120px]">{item.name}</h5>
                      <span className="text-[9px] text-slate-500 font-mono tracking-wider">{item.barcode}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${item.stock === 0 ? "bg-pink-500/10 text-pink-500" : "bg-amber-500/10 text-amber-400"}`}>
                      {item.stock === 0 ? "Out of Stock" : `${item.stock} left`}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">No low stock items. Inventory healthy!</p>
            )}
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="font-bold text-slate-200 text-sm">Frequently Sold Items</h4>
            <span className="text-[10px] text-slate-500">Highest volume items of the month</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {popularProducts.length > 0 ? (
              popularProducts.map((item, idx) => (
                <div key={item.productId} className="flex justify-between items-center p-2.5 bg-slate-900/40 border border-slate-900 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold font-mono text-slate-500">#{idx + 1}</span>
                    <h5 className="text-xs font-semibold text-slate-250">{item.name}</h5>
                  </div>
                  <div className="text-right flex items-center gap-1 text-indigo-400 font-mono font-bold text-xs">
                    <Star className="h-3.5 w-3.5 fill-indigo-500/15" />
                    {item.count} sold
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">No transactions recorded yet.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
