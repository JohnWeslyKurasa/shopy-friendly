import React, { useState, useEffect } from "react";
import { 
  Mic, 
  MicOff, 
  Search, 
  Barcode, 
  Trash2, 
  Printer, 
  Share2, 
  UserPlus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Plus,
  Minus
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { dbService } from "../../services/db";
import { aiService } from "../../services/aiService";
import { BarcodeScannerModal } from "../../components/products/BarcodeScannerModal";
import { BillReceipt } from "../../components/billing/BillReceipt";

export const Billing = () => {
  const { 
    cartItems, 
    addToCart, 
    updateQuantity, 
    removeFromCart, 
    clearCart, 
    subtotal, 
    gst, 
    total,
    checkoutShopkeeper 
  } = useCart();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  
  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [speechSupported, setSpeechSupported] = useState(true);
  const [voiceTextQuery, setVoiceTextQuery] = useState(""); // backup typed query

  // Barcode / Receipt states
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [generatedBill, setGeneratedBill] = useState(null);

  // Web Speech API references
  const recognitionRef = React.useRef(null);

  // Load products list
  const loadProducts = async () => {
    try {
      const prods = await dbService.getProducts();
      setProducts(prods);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadProducts();
    
    // Check Speech Recognition browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
    } else {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";
      
      rec.onstart = () => {
        setIsListening(true);
        setTranscript("");
      };
      
      rec.onend = () => {
        setIsListening(false);
      };
      
      rec.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
      };
      
      rec.onresult = (event) => {
        const resultText = event.results[0][0].transcript;
        setTranscript(resultText);
        processVoiceText(resultText);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Vocalize confirmation message using TTS
  const speakText = (text) => {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("TTS synthesis error:", e);
    }
  };

  // Run parsed command and update checkout cart
  const processVoiceText = (text) => {
    const matchedItems = aiService.parseVoiceCommand(text, products);
    if (matchedItems.length > 0) {
      let speechConfirmation = "Added ";
      matchedItems.forEach(item => {
        const added = addToCart(item.product, item.quantity);
        if (added) {
          speechConfirmation += `${item.quantity} ${item.product.name}, `;
        }
      });
      speakText(speechConfirmation.slice(0, -2));
    } else {
      speakText("Sorry, I could not match any products in your voice command.");
    }
  };

  const handleMicToggle = () => {
    if (!speechSupported) {
      alert("Web Speech API is not supported on this browser. Use the Text AI Prompt below.");
      return;
    }
    
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
    }
  };

  const handleBackupVoiceSubmit = (e) => {
    e.preventDefault();
    if (!voiceTextQuery.trim()) return;
    processVoiceText(voiceTextQuery);
    setVoiceTextQuery("");
  };

  const handleScanSuccess = (barcode) => {
    const matched = products.find(p => p.barcode === barcode);
    if (matched) {
      addToCart(matched, 1);
    }
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    const bill = await checkoutShopkeeper(
      { name: customerName, phone: customerPhone },
      paymentMethod
    );
    
    if (bill) {
      setGeneratedBill(bill);
      // Speak final checkout status
      speakText(`Bill generated successfully. Total amount is ${bill.total} dollars.`);
      // Clear client forms
      setCustomerName("");
      setCustomerPhone("");
      loadProducts(); // reload product stocks
    }
  };

  // Build WhatsApp Share link
  const handleShareWhatsApp = () => {
    if (!generatedBill) return;
    
    let messageText = `*INVOICE: ${generatedBill.billNumber}*\n`;
    messageText += `*Date:* ${new Date(generatedBill.createdAt).toLocaleString()}\n`;
    messageText += `*Shop:* SmartShop AI Superstore\n`;
    messageText += `----------------------------\n`;
    
    generatedBill.items.forEach(item => {
      messageText += `• ${item.name} x${item.quantity} - $${item.total.toFixed(2)}\n`;
    });
    
    messageText += `----------------------------\n`;
    messageText += `*Subtotal:* $${generatedBill.subtotal.toFixed(2)}\n`;
    messageText += `*GST (18%):* $${generatedBill.gst.toFixed(2)}\n`;
    messageText += `*Total Amount:* $${generatedBill.total.toFixed(2)}\n`;
    messageText += `*Pay Mode:* ${generatedBill.paymentMethod.toUpperCase()}\n\n`;
    messageText += `Thank you for shopping with us!`;

    const encoded = encodeURIComponent(messageText);
    const phoneNumber = generatedBill.customerDetails.phone.replace(/[^0-9+]/g, ""); // clean non-digits except +
    const waUrl = `https://wa.me/${phoneNumber || ""}?text=${encoded}`;
    window.open(waUrl, "_blank");
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.barcode.includes(search)
  );

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 font-sans pb-10">
      
      {/* LEFT 2 COLS: Active Billing Sheet and AI Inputs */}
      <div className="xl:col-span-2 space-y-6">
        
        {/* AI Voice interface */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-100 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-indigo-400" />
              AI Voice Assisted Billing
            </h3>
            <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-bold">
              Speech-To-Text AI
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-slate-950/40 rounded-2xl border border-slate-900">
            {/* Listening Mic Trigger */}
            <button
              onClick={handleMicToggle}
              className={`h-20 w-20 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 ${
                isListening 
                  ? "bg-pink-600 border-4 border-pink-500/30 text-white pulse-glow-active scale-105" 
                  : "bg-indigo-650 hover:bg-indigo-600 border-4 border-indigo-500/10 text-white hover:scale-105 active:scale-95"
              }`}
            >
              {isListening ? (
                <Mic className="h-9 w-9 animate-pulse" />
              ) : (
                <MicOff className="h-9 w-9" />
              )}
            </button>

            <div className="flex-1 space-y-1.5 w-full">
              <h4 className="text-xs font-bold text-slate-350">
                {isListening ? "Listening - say product names and quantities..." : "Voice Billing Offline"}
              </h4>
              <p className="text-[11px] text-slate-500 italic leading-normal">
                {isListening 
                  ? "Transcribing voice command stream..." 
                  : 'Click the mic and say: "2 Coca Cola, 1 Dairy Milk". AI will matches inventory.'}
              </p>
              
              {/* Real-time transcript display */}
              {transcript && (
                <div className="mt-2.5 p-2 bg-slate-900 border border-slate-800 text-xs text-indigo-400 rounded-xl font-medium">
                  🎙️ Transcript: <span className="text-slate-200">"{transcript}"</span>
                </div>
              )}
            </div>
          </div>

          {/* Backup Manual Text AI input (if browser does not support voice) */}
          <form onSubmit={handleBackupVoiceSubmit} className="flex gap-2.5">
            <input
              type="text"
              placeholder="Or type voice shortcut prompt: '2 Cola, 1 Pringles'..."
              value={voiceTextQuery}
              onChange={(e) => setVoiceTextQuery(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-850 text-indigo-400 hover:text-indigo-300 rounded-xl text-xs font-bold cursor-pointer transition-colors whitespace-nowrap"
            >
              Submit Prompt
            </button>
          </form>
        </div>

        {/* Current Items Checkout Table */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h4 className="font-bold text-slate-250 text-sm">Active Cart Items ({cartItems.length})</h4>
            <div className="flex gap-2">
              <button
                onClick={() => setIsScannerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-800 rounded-xl text-[10px] font-bold cursor-pointer transition-colors"
              >
                <Barcode className="h-4 w-4" />
                Scan Barcode
              </button>
              {cartItems.length > 0 && (
                <button
                  onClick={clearCart}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 border border-rose-500/20 rounded-xl text-[10px] font-bold cursor-pointer transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Cart
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="text-slate-500 font-bold uppercase tracking-wider border-b border-slate-850 pb-2">
                  <th className="py-2.5">Product</th>
                  <th className="py-2.5 text-center w-28">Quantity</th>
                  <th className="py-2.5 text-right w-24">Price</th>
                  <th className="py-2.5 text-right w-24">Total</th>
                  <th className="py-2.5 text-right w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850/50">
                {cartItems.length > 0 ? (
                  cartItems.map(item => (
                    <tr key={item.productId} className="hover:bg-slate-900/5 transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-3">
                          <img src={item.imageURL} alt={item.name} className="h-9 w-9 rounded-lg object-cover border border-slate-850 shrink-0" />
                          <div>
                            <h5 className="font-semibold text-slate-200">{item.name}</h5>
                            <span className="text-[9px] text-slate-500 font-mono">{item.barcode}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-center">
                        <div className="inline-flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-850 rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1, item.stock)}
                            className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-100 rounded cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 font-bold font-mono text-slate-200 text-xs">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1, item.stock)}
                            className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-100 rounded cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 text-right text-slate-400 font-mono">${item.price.toFixed(2)}</td>
                      <td className="py-3 text-right text-slate-250 font-bold font-mono">${(item.price * item.quantity).toFixed(2)}</td>
                      <td className="py-3 text-right">
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1 text-slate-500 hover:text-rose-400 hover:bg-slate-900 rounded-lg cursor-pointer transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-500">
                      Checkout sheet is empty. Speak or scan barcodes to begin.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* RIGHT 1 COL: Customer details & billing preview */}
      <div className="space-y-6">
        
        {/* Customer Forms and Checkout details */}
        <div className="glass-card rounded-3xl p-6 border border-slate-800 space-y-4">
          <h4 className="font-bold text-slate-200 text-sm">Customer & Checkout Info</h4>
          
          <div className="space-y-3.5">
            {/* Customer Name */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Customer Name</label>
              <input
                type="text"
                placeholder="Walk-in Customer"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Customer Phone (For WhatsApp share) */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">WhatsApp Number (Optional)</label>
              <input
                type="text"
                placeholder="e.g. +1 555-0199"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            {/* Payment Method selector */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Payment Mode</label>
              <div className="grid grid-cols-3 gap-2 mt-1">
                {["cash", "card", "upi"].map(method => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 text-[10px] font-bold uppercase rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === method 
                        ? "bg-indigo-600/10 text-indigo-400 border-indigo-500" 
                        : "bg-slate-950 border-slate-850 text-slate-500 hover:text-slate-350"
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <hr className="border-slate-850" />

          {/* Pricing Aggregations */}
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

          {/* Finalize Checkout button */}
          <button
            onClick={handleCheckout}
            disabled={cartItems.length === 0}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:from-slate-900 disabled:to-slate-900 disabled:text-slate-600 disabled:cursor-not-allowed text-white py-3 px-4 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 cursor-pointer transition-all flex items-center justify-center gap-2 mt-4"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            Complete & Print Bill
          </button>
        </div>

        {/* Printable Ticket Receipt Preview Card */}
        {generatedBill && (
          <BillReceipt 
            bill={generatedBill} 
            onShareWhatsApp={handleShareWhatsApp} 
          />
        )}

      </div>

      {/* Barcode scanner overlay */}
      <BarcodeScannerModal 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
        onScanSuccess={handleScanSuccess} 
      />

    </div>
  );
};
