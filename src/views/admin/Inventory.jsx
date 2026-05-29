import React, { useState, useEffect } from "react";
import { Plus, Edit2, Trash2, Search, Filter, AlertTriangle, X, Check } from "lucide-react";
import { dbService } from "../../services/db";

// Preset beautiful product image shortcuts from Unsplash to make product addition look stunning
const PRESET_IMAGES = [
  { label: "Beverage Can", url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80" },
  { label: "Potato Chips", url: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&q=80" },
  { label: "Chocolate Bar", url: "https://images.unsplash.com/photo-1549007994-cb92ca8a7a77?w=400&q=80" },
  { label: "Groceries Bag", url: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80" },
  { label: "Tech Device", url: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400&q=80" },
  { label: "Tablets Bottle", url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80" }
];

export const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [barcode, setBarcode] = useState("");
  const [imageURL, setImageURL] = useState(PRESET_IMAGES[0].url);

  // Inline editing state
  const [inlineEditingId, setInlineEditingId] = useState(null);
  const [inlineStock, setInlineStock] = useState("");
  const [inlinePrice, setInlinePrice] = useState("");

  const loadData = async () => {
    try {
      const prods = await dbService.getProducts();
      const cats = await dbService.getCategories();
      setProducts(prods);
      setCategories(cats);
      if (cats.length > 0 && !category) {
        setCategory(cats[0].id);
      }
    } catch (e) {
      console.error("Failed to load inventory data:", e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setName("");
    setPrice("");
    setStock("");
    setBarcode(String(Math.floor(100000000000 + Math.random() * 900000000000))); // auto generate barcode
    setImageURL(PRESET_IMAGES[0].url);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (prod) => {
    setEditingProduct(prod);
    setName(prod.name);
    setPrice(String(prod.price));
    setStock(String(prod.stock));
    setCategory(prod.category);
    setBarcode(prod.barcode);
    setImageURL(prod.imageURL);
    setIsModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!name || !price || !stock || !category) return;

    const payload = {
      name,
      price: parseFloat(price),
      stock: parseInt(stock, 10),
      category,
      barcode,
      imageURL
    };

    if (editingProduct) {
      payload.productId = editingProduct.productId;
      payload.createdAt = editingProduct.createdAt;
    }

    try {
      await dbService.saveProduct(payload);
      setIsModalOpen(false);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm("Are you sure you want to remove this product from the database?")) {
      try {
        await dbService.deleteProduct(productId);
        loadData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Quick Inline Save updates
  const startInlineEdit = (prod) => {
    setInlineEditingId(prod.productId);
    setInlineStock(String(prod.stock));
    setInlinePrice(String(prod.price));
  };

  const saveInlineUpdate = async (prod) => {
    if (!inlineStock || !inlinePrice) return;
    try {
      await dbService.saveProduct({
        ...prod,
        stock: parseInt(inlineStock, 10),
        price: parseFloat(inlinePrice)
      });
      setInlineEditingId(null);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search);
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 font-sans pb-10">
      {/* Header controls row */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Product Inventory</h1>
          <p className="text-xs text-slate-500">Add, edit, inline update pricing/stock, and manage listings.</p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 cursor-pointer active:scale-95 transition-all self-end sm:self-auto"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Product
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-slate-900/30 p-4 border border-slate-900 rounded-2xl">
        <div className="relative flex items-center col-span-2">
          <Search className="absolute left-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search products by name or barcode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="relative flex items-center">
          <Filter className="absolute left-3 h-4 w-4 text-slate-500" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-slate-950/50 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer appearance-none"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Inventory Grid */}
      <div className="glass-card border border-slate-800 rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800/80 text-slate-400 font-bold uppercase tracking-wider bg-slate-900/40">
              <th className="p-4">Details</th>
              <th className="p-4">Barcode</th>
              <th className="p-4">Category</th>
              <th className="p-4 w-28">Price</th>
              <th className="p-4 w-28">Stock</th>
              <th className="p-4 text-right w-28">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filteredProducts.length > 0 ? (
              filteredProducts.map(p => {
                const isInlineEdit = inlineEditingId === p.productId;
                const catName = categories.find(c => c.id === p.category)?.name || p.category;

                return (
                  <tr key={p.productId} className="hover:bg-slate-900/10 transition-colors">
                    {/* Details Column */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={p.imageURL} 
                          alt={p.name} 
                          className="h-10 w-10 rounded-xl object-cover border border-slate-800 shrink-0" 
                        />
                        <div className="overflow-hidden">
                          <h4 className="font-semibold text-slate-200 text-xs truncate max-w-[140px]">{p.name}</h4>
                          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">ID: {p.productId}</span>
                        </div>
                      </div>
                    </td>

                    {/* Barcode Column */}
                    <td className="p-4 text-slate-450 font-mono tracking-wider font-semibold">
                      {p.barcode}
                    </td>

                    {/* Category Column */}
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-800/80 border border-slate-700/30 rounded-lg text-slate-350 text-[10px] font-semibold uppercase tracking-wider">
                        {catName}
                      </span>
                    </td>

                    {/* Price Column */}
                    <td className="p-4 font-mono font-bold text-slate-200">
                      {isInlineEdit ? (
                        <div className="flex items-center gap-1">
                          <span className="text-slate-500 text-[10px]">$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={inlinePrice}
                            onChange={(e) => setInlinePrice(e.target.value)}
                            className="w-16 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs text-indigo-400 font-bold focus:outline-none"
                          />
                        </div>
                      ) : (
                        `$${p.price.toFixed(2)}`
                      )}
                    </td>

                    {/* Stock Column */}
                    <td className="p-4">
                      {isInlineEdit ? (
                        <input
                          type="number"
                          value={inlineStock}
                          onChange={(e) => setInlineStock(e.target.value)}
                          className="w-16 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-xs text-indigo-400 font-bold font-mono focus:outline-none"
                        />
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span className={`font-mono font-bold ${p.stock < 10 ? "text-pink-500" : "text-slate-200"}`}>
                            {p.stock} pcs
                          </span>
                          {p.stock === 0 && (
                            <span className="text-[9px] bg-pink-500/10 text-pink-500 px-1.5 py-0.5 rounded-full font-bold">
                              Out of Stock
                            </span>
                          )}
                          {p.stock > 0 && p.stock < 10 && (
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 animate-pulse" title="Low stock alert" />
                          )}
                        </div>
                      )}
                    </td>

                    {/* Actions Column */}
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        {isInlineEdit ? (
                          <>
                            <button
                              onClick={() => saveInlineUpdate(p)}
                              className="p-1 text-emerald-400 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                              title="Save Changes"
                            >
                              <Check className="h-4.5 w-4.5" />
                            </button>
                            <button
                              onClick={() => setInlineEditingId(null)}
                              className="p-1 text-slate-500 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                              title="Cancel"
                            >
                              <X className="h-4.5 w-4.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startInlineEdit(p)}
                              className="p-1.5 text-indigo-400 hover:bg-indigo-500/10 rounded-lg cursor-pointer transition-colors"
                              title="Quick Stock Update"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleOpenEditModal(p)}
                              className="p-1.5 text-slate-400 hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                              title="Full Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(p.productId)}
                              className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer transition-colors"
                              title="Remove"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  No matching inventory records found. Add a new product or check your search details.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-lg glass-card rounded-3xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-slide-up">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
              <h3 className="font-bold text-slate-100">
                {editingProduct ? "Edit Product Information" : "Create New Product Listing"}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveProduct} className="p-6 space-y-4 max-h-[500px] overflow-y-auto">
              
              {/* Product Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="Coca Cola 500ml"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-250 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Grid 2 Columns (Price, Stock) */}
              <div className="grid grid-cols-2 gap-4">
                {/* Price */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Retail Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="1.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-250 focus:outline-none focus:border-indigo-500"
                  />
                </div>
                {/* Stock */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Initial Stock qty</label>
                  <input
                    type="number"
                    required
                    placeholder="50"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-250 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Grid 2 Columns (Category, Barcode) */}
              <div className="grid grid-cols-2 gap-4">
                {/* Category Selection */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Category Group</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-350 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                {/* Barcode */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Barcode String</label>
                  <input
                    type="text"
                    required
                    placeholder="Barcode (e.g. 5449000000996)"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-250 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* Product Image URL selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Select Product Photo</label>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_IMAGES.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setImageURL(img.url)}
                      className={`relative aspect-video rounded-xl overflow-hidden border cursor-pointer transition-all ${
                        imageURL === img.url ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-slate-800 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="h-full w-full object-cover" />
                      <span className="absolute bottom-0 inset-x-0 bg-slate-950/70 text-[8px] text-center text-slate-350 font-bold py-0.5">{img.label}</span>
                    </button>
                  ))}
                </div>
                
                <input
                  type="url"
                  placeholder="Or enter custom image URL..."
                  value={imageURL}
                  onChange={(e) => setImageURL(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-[11px] text-slate-250 placeholder-slate-650 focus:outline-none focus:border-indigo-500 mt-2"
                />
              </div>

              {/* Form Actions Footer */}
              <div className="flex justify-end gap-2.5 border-t border-slate-850 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4.5 py-2.5 bg-slate-905 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-lg shadow-indigo-600/10"
                >
                  {editingProduct ? "Save Product Changes" : "Publish Product Listing"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};
