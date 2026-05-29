import React, { useState, useEffect } from "react";
import { Search, Filter, ShoppingCart, ShoppingBag, EyeOff, AlertTriangle } from "lucide-react";
import { dbService } from "../../services/db";
import { useCart } from "../../context/CartContext";
import confetti from "canvas-confetti";

export const BrowseProducts = () => {
  const { addToCart, cartItems } = useCart();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const loadCatalog = async () => {
    try {
      const prods = await dbService.getProducts();
      const cats = await dbService.getCategories();
      setProducts(prods);
      setCategories(cats);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const handleAddToCart = (product) => {
    const success = addToCart(product, 1);
    if (success) {
      // Fire premium localized confetti animation
      confetti({
        particleCount: 25,
        spread: 35,
        origin: { y: 0.85, x: 0.5 },
        colors: ["#6366f1", "#a855f7", "#ec4899"]
      });
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.category.includes(search);
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 font-sans pb-10">
      
      {/* Header Info Banner */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Supermarket Catalog</h1>
          <p className="text-xs text-slate-500">Instant search, category filters, and live stock tracking.</p>
        </div>
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-all ${
              selectedCategory === "all" 
                ? "bg-indigo-600 text-white" 
                : "text-slate-500 hover:text-slate-350"
            }`}
          >
            All Products
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-all ${
                selectedCategory === cat.id 
                  ? "bg-indigo-600 text-white" 
                  : "text-slate-500 hover:text-slate-350"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input bar */}
      <div className="relative flex items-center bg-slate-900/35 border border-slate-900 p-3 rounded-2xl">
        <Search className="absolute left-6 h-4 w-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search products by name or group tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-950/40 border border-slate-850 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Catalog Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.length > 0 ? (
          filteredProducts.map(p => {
            const isOutOfStock = p.stock === 0;
            const isLowStock = p.stock > 0 && p.stock < 10;
            const cartQty = cartItems.find(item => item.productId === p.productId)?.quantity || 0;

            return (
              <div
                key={p.productId}
                className={`glass-card rounded-3xl overflow-hidden border flex flex-col relative group transition-all duration-350 ${
                  isOutOfStock 
                    ? "border-slate-900 opacity-60 hover:opacity-75" 
                    : "border-slate-800/80 hover:border-indigo-500/40 hover:-translate-y-1 shadow-lg hover:shadow-indigo-950/10"
                }`}
              >
                {/* Product Thumbnail with Badges */}
                <div className="aspect-video relative overflow-hidden bg-slate-950/60">
                  <img
                    src={p.imageURL}
                    alt={p.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Absolute positioning tags */}
                  {isOutOfStock && (
                    <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-[2px] flex items-center justify-center">
                      <span className="flex items-center gap-1 px-3 py-1 bg-rose-500/20 text-rose-450 border border-rose-500/35 rounded-full text-[10px] font-bold uppercase tracking-wider">
                        <EyeOff className="h-3.5 w-3.5" />
                        Out of stock
                      </span>
                    </div>
                  )}

                  {isLowStock && (
                    <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-[9px] font-bold uppercase tracking-wider">
                      <AlertTriangle className="h-3 w-3 text-amber-400" />
                      Low Stock
                    </span>
                  )}
                  
                  {cartQty > 0 && (
                    <span className="absolute top-2.5 right-2.5 h-6 w-6 bg-indigo-600 border-2 border-slate-900 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                      {cartQty}
                    </span>
                  )}
                </div>

                {/* Card Content details */}
                <div className="p-4.5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">
                      {categories.find(c => c.id === p.category)?.name || p.category}
                    </span>
                    <h4 className="font-bold text-slate-200 text-xs truncate" title={p.name}>
                      {p.name}
                    </h4>
                  </div>

                  <div className="flex justify-between items-center mt-1">
                    <div className="flex flex-col">
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold">Retail Price</span>
                      <span className="font-mono text-indigo-400 font-extrabold text-sm">${p.price.toFixed(2)}</span>
                    </div>

                    <button
                      onClick={() => handleAddToCart(p)}
                      disabled={isOutOfStock}
                      className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl text-[10px] font-bold uppercase cursor-pointer transition-all ${
                        isOutOfStock
                          ? "bg-slate-900 border border-slate-800 text-slate-650 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white shadow shadow-indigo-600/10 active:scale-95"
                      }`}
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      {isOutOfStock ? "Sold Out" : "Add to Cart"}
                    </button>
                  </div>
                </div>

              </div>
            );
          })
        ) : (
          <div className="sm:col-span-2 md:col-span-3 xl:col-span-4 py-12 text-slate-500 text-center font-semibold border border-slate-900 rounded-3xl bg-slate-950/20">
            No shopping products match your search keyword.
          </div>
        )}
      </div>

    </div>
  );
};
