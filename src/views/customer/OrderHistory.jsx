import React, { useState, useEffect } from "react";
import { History, Calendar, CheckCircle, Clock, XCircle, ShoppingBag, ChevronDown, ChevronUp } from "lucide-react";
import { dbService } from "../../services/db";
import { useAuth } from "../../context/AuthContext";

export const OrderHistory = () => {
  const { currentUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const loadHistory = async () => {
    try {
      const allOrders = await dbService.getOrders();
      // Filter orders belonging to current customer
      const customerOrders = allOrders.filter(o => o.customerId === currentUser.uid);
      setOrders(customerOrders);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadHistory();
    // Refresh history
    const interval = setInterval(loadHistory, 10000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const toggleExpandOrder = (id) => {
    setExpandedOrderId(prev => prev === id ? null : id);
  };

  return (
    <div className="space-y-6 font-sans pb-10 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">My Purchase History</h1>
        <p className="text-xs text-slate-500">Track current orders, review pickup receipts, and monitor status updates.</p>
      </div>

      <div className="space-y-3.5">
        {orders.length > 0 ? (
          orders.map(order => {
            const isExpanded = expandedOrderId === order.orderId;
            const formattedDate = new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short"
            });

            return (
              <div 
                key={order.orderId}
                className="glass-card rounded-2xl border border-slate-800/80 overflow-hidden text-xs text-slate-300"
              >
                {/* Row Header summary */}
                <div 
                  onClick={() => toggleExpandOrder(order.orderId)}
                  className="p-4 bg-slate-900/10 hover:bg-slate-900/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none transition-colors"
                >
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-6">
                    <div className="flex items-center gap-2 text-indigo-400 font-semibold font-mono">
                      <ShoppingBag className="h-4.5 w-4.5" />
                      #{order.orderId.slice(-6).toUpperCase()}
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-450 font-medium">
                      <Calendar className="h-3.5 w-3.5" />
                      {formattedDate}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6">
                    <div className="font-bold text-slate-200">
                      Total: <span className="font-mono text-indigo-400 text-sm font-extrabold">${order.total.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Status indicator */}
                      {order.status === "pending" && (
                        <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Pending
                        </span>
                      )}
                      {order.status === "completed" && (
                        <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Ready/Picked Up
                        </span>
                      )}
                      {order.status === "cancelled" && (
                        <span className="px-2.5 py-0.5 bg-rose-500/10 text-rose-450 border border-rose-500/20 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                          <XCircle className="h-3 w-3" />
                          Cancelled
                        </span>
                      )}

                      {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Details list */}
                {isExpanded && (
                  <div className="px-5 py-4 border-t border-slate-850/60 bg-slate-950/25 space-y-3 animate-slide-up">
                    <h5 className="font-bold text-slate-500 uppercase text-[9px] tracking-wider">Ordered items</h5>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-900/30 p-2.5 border border-slate-900 rounded-xl">
                          <span className="font-medium text-slate-200 truncate pr-2">{item.name}</span>
                          <div className="flex gap-4">
                            <span className="text-slate-500 font-mono">x{item.quantity}</span>
                            <span className="text-slate-350 font-mono font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-12 text-slate-505 text-center font-semibold border border-slate-900 rounded-3xl bg-slate-950/20 space-y-3">
            <div className="h-10 w-10 bg-slate-900 border border-slate-850 text-slate-500 rounded-full flex items-center justify-center mx-auto">
              <History className="h-5 w-5" />
            </div>
            <p className="text-xs">You have not completed any shop orders yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
