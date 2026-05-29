import React, { useState } from "react";
import { ShoppingBag, ArrowLeft, CheckCircle, ShieldAlert, CreditCard, Sparkles } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import confetti from "canvas-confetti";

export const Checkout = ({ onViewChange }) => {
  const { cartItems, subtotal, gst, total, checkoutCustomer } = useCart();
  const { currentUser } = useAuth();
  
  const [customerName, setCustomerName] = useState(currentUser?.displayName || "");
  const [orderComplete, setOrderComplete] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    if (cartItems.length === 0) {
      setError("Your cart is empty. Return to catalog to select products.");
      setIsSubmitting(false);
      return;
    }

    if (!customerName.trim()) {
      setError("Please specify a billing name.");
      setIsSubmitting(false);
      return;
    }

    try {
      const order = await checkoutCustomer(customerName);
      if (order) {
        setOrderComplete(true);
        // Play full screen checkout celebration confetti
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.55 },
          colors: ["#6366f1", "#a855f7", "#ec4899", "#3b82f6"]
        });
      }
    } catch (e) {
      console.error(e);
      setError("Failed to compile order. Recheck database permissions.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderComplete) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-6 font-sans">
        <div className="h-16 w-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto animate-bounce pulse-glow-active">
          <CheckCircle className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-100 flex items-center justify-center gap-1.5">
            Order Placed Successfully!
            <Sparkles className="h-5 w-5 text-indigo-400" />
          </h2>
          <p className="text-xs text-slate-400 px-4 leading-normal">
            Your shopping basket has been submitted. The shopkeeper has been alerted in their admin portal.
          </p>
        </div>
        <button
          onClick={() => onViewChange("history")}
          className="py-3 px-6 bg-indigo-650 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
        >
          View Order History
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans pb-10 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onViewChange("cart")}
          className="p-2 text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-850 rounded-xl cursor-pointer transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Review and Checkout</h1>
          <p className="text-xs text-slate-500">Provide invoice details and finalize your shopping request.</p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-450 text-xs flex gap-2.5 items-start leading-normal">
          <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Billing details form (left 2 cols) */}
        <form onSubmit={handlePlaceOrder} className="md:col-span-2 space-y-4">
          <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
            <h3 className="font-bold text-slate-200 text-sm border-b border-slate-850 pb-3">Billing Identity</h3>
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Receiver Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3.5 py-2.5 text-xs text-slate-250 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="p-4 bg-slate-950/45 border border-slate-850 rounded-2xl space-y-2 flex gap-3.5 items-start">
              <CreditCard className="h-6 w-6 text-indigo-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold text-slate-200 leading-none">Self-Pick Payment Mode</h5>
                <p className="text-[10px] text-slate-500 leading-normal">
                  All customer orders are paid in-store directly at pickup. No online digital cards required. Fulfill your order with the shopkeeper using cash/card/UPI.
                </p>
              </div>
            </div>
          </div>
        </form>

        {/* Order review list (right 1 col) */}
        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
            <h3 className="font-bold text-slate-250 text-sm border-b border-slate-850 pb-3">Items Summary</h3>
            
            <div className="max-h-40 overflow-y-auto pr-1 space-y-2 border-b border-slate-850/80 pb-3 text-xs">
              {cartItems.map(item => (
                <div key={item.productId} className="flex justify-between items-center bg-slate-950/20 px-2.5 py-1.5 border border-slate-900 rounded-xl">
                  <span className="text-slate-300 font-semibold truncate max-w-[130px]">{item.name}</span>
                  <span className="text-slate-400 font-mono">x{item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs text-slate-400 font-medium">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span className="font-mono text-slate-200">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%):</span>
                <span className="font-mono text-slate-200">${gst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-850 pt-2 text-slate-100 font-bold">
                <span>Grand Total:</span>
                <span className="font-mono text-indigo-400 text-sm">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isSubmitting || cartItems.length === 0}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-900 disabled:to-slate-900 disabled:text-slate-650 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 cursor-pointer active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
            >
              {isSubmitting ? (
                <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <ShoppingBag className="h-4.5 w-4.5" />
                  Place Pickup Order
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
