import React from "react";
import { Trash2, ShoppingBag, ShoppingCart, Plus, Minus, ArrowRight } from "lucide-react";
import { useCart } from "../../context/CartContext";

export const Cart = ({ onViewChange }) => {
  const { 
    cartItems, 
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    subtotal, 
    gst, 
    total 
  } = useCart();

  return (
    <div className="space-y-6 font-sans pb-10 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">My Shopping Basket</h1>
        <p className="text-xs text-slate-500">Inspect items, adjust quantities, and proceed to checkout.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Cart Items List (left 2 cols) */}
        <div className="md:col-span-2 space-y-4">
          <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-850 pb-3">
              <h3 className="font-bold text-slate-200 text-sm">Selected Items</h3>
              {cartItems.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-[10px] text-rose-450 hover:text-rose-450 bg-rose-500/10 px-3 py-1 rounded-xl font-bold cursor-pointer hover:bg-rose-500/20 border border-rose-500/25 transition-colors"
                >
                  Clear Cart
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-850/50">
              {cartItems.length > 0 ? (
                cartItems.map(item => (
                  <div key={item.productId} className="flex justify-between items-center py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <img src={item.imageURL} alt={item.name} className="h-11 w-11 rounded-xl object-cover border border-slate-850 shrink-0" />
                      <div>
                        <h4 className="font-semibold text-slate-200 text-xs">{item.name}</h4>
                        <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold block">{item.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Quantity Controller */}
                      <div className="inline-flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-850 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1, item.stock)}
                          className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-100 rounded cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 font-bold font-mono text-slate-200 text-xs text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1, item.stock)}
                          className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-100 rounded cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Item Total */}
                      <span className="w-16 text-right font-mono font-bold text-slate-200 text-xs">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="p-1.5 text-slate-500 hover:text-rose-450 hover:bg-slate-900 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-slate-500 space-y-3.5">
                  <div className="h-10 w-10 bg-slate-900 border border-slate-850 text-slate-500 rounded-full flex items-center justify-center mx-auto">
                    <ShoppingCart className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-semibold">Your shopping cart is empty.</p>
                  <button
                    onClick={() => onViewChange("catalog")}
                    className="py-2 px-4.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-xl text-[10px] font-bold cursor-pointer uppercase transition-colors"
                  >
                    Return to Catalog
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pricing Summary (right 1 col) */}
        <div className="space-y-4">
          <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
            <h3 className="font-bold text-slate-250 text-sm border-b border-slate-850 pb-3">Checkout Receipt</h3>
            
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
              onClick={() => onViewChange("checkout")}
              disabled={cartItems.length === 0}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-900 disabled:to-slate-900 disabled:text-slate-650 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 cursor-pointer active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              Proceed to Checkout
              <ArrowRight className="h-3.5 w-3.5 ml-0.5" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
