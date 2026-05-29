import React, { useState, useEffect } from "react";
import { ShoppingBag, Clock, CheckCircle, XCircle, User, DollarSign, Calendar } from "lucide-react";
import { dbService } from "../../services/db";

export const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("pending"); // 'pending' | 'completed' | 'cancelled' | 'all'

  const loadOrders = async () => {
    try {
      const allOrders = await dbService.getOrders();
      setOrders(allOrders);
    } catch (e) {
      console.error("Failed to load customer orders:", e);
    }
  };

  useEffect(() => {
    loadOrders();
    // Real-time checking updates can be set up
    const interval = setInterval(loadOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await dbService.updateOrderStatus(orderId, newStatus);
      loadOrders();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredOrders = orders.filter(o => filterStatus === "all" || o.status === filterStatus);

  return (
    <div className="space-y-6 font-sans pb-10">
      {/* Header info */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Customer Order Queue</h1>
          <p className="text-xs text-slate-500">Verify customer checkout baskets and manage shipping/fulfillment states.</p>
        </div>
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
          {["pending", "completed", "cancelled", "all"].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-all ${
                filterStatus === status 
                  ? "bg-indigo-600 text-white" 
                  : "text-slate-500 hover:text-slate-350"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List Queue */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => {
            const formattedDate = new Date(order.createdAt).toLocaleString("en-US", {
              dateStyle: "medium",
              timeStyle: "short"
            });

            return (
              <div 
                key={order.orderId} 
                className={`glass-card rounded-3xl p-6 border relative overflow-hidden flex flex-col gap-4 transition-all duration-300 ${
                  order.status === "pending" 
                    ? "border-amber-500/10 hover:border-amber-500/25" 
                    : order.status === "completed" 
                      ? "border-emerald-500/10 hover:border-emerald-500/20" 
                      : "border-slate-800 opacity-60"
                }`}
              >
                {/* Header status bar */}
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-500 font-mono tracking-wider font-semibold block uppercase">
                      Order: {order.orderId}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                      {formattedDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {order.status === "pending" && (
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Pending
                      </span>
                    )}
                    {order.status === "completed" && (
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        Fulfilled
                      </span>
                    )}
                    {order.status === "cancelled" && (
                      <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-full text-[9px] font-bold uppercase flex items-center gap-1">
                        <XCircle className="h-3 w-3" />
                        Cancelled
                      </span>
                    )}
                  </div>
                </div>

                {/* Customer Details */}
                <div className="flex items-center gap-2.5 px-3 py-2 bg-slate-950/30 rounded-xl border border-slate-900/60 text-xs">
                  <User className="h-4 w-4 text-indigo-400" />
                  <span className="font-semibold text-slate-350">{order.customerName}</span>
                </div>

                {/* Items Checkout list */}
                <div className="flex-1 space-y-1.5 py-1 text-xs">
                  <h5 className="font-bold text-slate-500 uppercase text-[9px] tracking-wider mb-2">Itemized Basket</h5>
                  <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-900/20 px-2 py-1 rounded-lg">
                        <span className="text-slate-300 font-medium truncate max-w-[150px]">{item.name}</span>
                        <div className="flex gap-4">
                          <span className="text-slate-500 font-mono">x{item.quantity}</span>
                          <span className="text-slate-350 font-mono font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom billing info and actions */}
                <div className="border-t border-slate-850 pt-4 flex items-center justify-between mt-auto">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Total Invoice</span>
                    <span className="text-indigo-400 font-extrabold text-base font-mono">${order.total.toFixed(2)}</span>
                  </div>

                  {order.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateStatus(order.orderId, "cancelled")}
                        className="p-2 bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-900/30 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                        title="Cancel Order"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleUpdateStatus(order.orderId, "completed")}
                        className="flex items-center gap-1.5 py-2 px-4.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/10 cursor-pointer active:scale-95 transition-all"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Fulfill Order
                      </button>
                    </div>
                  )}
                </div>

              </div>
            );
          })
        ) : (
          <div className="md:col-span-2 py-12 text-slate-500 text-center font-semibold border border-slate-900 rounded-3xl bg-slate-950/20">
            No incoming customer orders recorded under this filter status.
          </div>
        )}
      </div>
    </div>
  );
};
