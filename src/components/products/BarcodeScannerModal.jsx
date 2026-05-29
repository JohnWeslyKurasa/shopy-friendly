import React, { useState, useEffect } from "react";
import { X, Camera, ScanLine, Search, AlertCircle } from "lucide-react";
import { dbService } from "../../services/db";

export const BarcodeScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
  const [products, setProducts] = useState([]);
  const [manualBarcode, setManualBarcode] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (isOpen) {
      dbService.getProducts().then(setProducts);
      setManualBarcode("");
      setSearchQuery("");
      setFeedback(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Plays a synthesized scan beep sound
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = "sine";
      oscillator.frequency.value = 1000; // Frequency in Hz
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.15); // fade out
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.warn("Audio synthesis beep failed:", e);
    }
  };

  const triggerScan = (barcode, name) => {
    playBeep();
    setFeedback(`Scanned: ${name} (${barcode})`);
    
    // Animate viewport green flash
    setTimeout(() => {
      onScanSuccess(barcode);
      onClose();
    }, 600);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualBarcode.trim()) return;

    const matchedProd = products.find(
      p => p.barcode === manualBarcode.trim() || p.productId === manualBarcode.trim()
    );

    if (matchedProd) {
      triggerScan(matchedProd.barcode, matchedProd.name);
    } else {
      setFeedback("Error: Product barcode not found.");
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.barcode.includes(searchQuery)
  );

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans">
      <div className="w-full max-w-lg glass-card rounded-3xl border border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-indigo-400" />
            <h3 className="font-bold text-slate-100">Live Barcode Scanner</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-xl cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scanner Viewport */}
        <div className="p-6 flex flex-col items-center justify-center bg-slate-950/50">
          <div className="w-full max-w-xs aspect-video relative border-2 border-indigo-500/30 rounded-2xl overflow-hidden flex items-center justify-center group bg-slate-900 shadow-inner">
            
            {/* Viewport Laser overlay */}
            <div className={`absolute inset-0 bg-emerald-500/10 pointer-events-none transition-opacity duration-300 ${feedback && !feedback.startsWith("Error") ? "opacity-100" : "opacity-0"}`} />
            <div className={`absolute inset-0 bg-pink-500/10 pointer-events-none transition-opacity duration-300 ${feedback && feedback.startsWith("Error") ? "opacity-100" : "opacity-0"}`} />

            {/* Scan animation bar */}
            <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent top-0 animate-[bounce_2.5s_infinite_linear]" style={{ boxShadow: '0 0 10px #6366f1' }} />
            <ScanLine className="h-10 w-10 text-indigo-400/40 animate-pulse" />

            {/* Target Reticle corners */}
            <div className="absolute top-4 left-4 h-4 w-4 border-t-2 border-l-2 border-indigo-500 rounded-tl" />
            <div className="absolute top-4 right-4 h-4 w-4 border-t-2 border-r-2 border-indigo-500 rounded-tr" />
            <div className="absolute bottom-4 left-4 h-4 w-4 border-b-2 border-l-2 border-indigo-500 rounded-bl" />
            <div className="absolute bottom-4 right-4 h-4 w-4 border-b-2 border-r-2 border-indigo-500 rounded-br" />

            {/* Scan Success text overlay */}
            {feedback && (
              <div className={`absolute inset-0 flex items-center justify-center p-4 text-center text-xs font-bold ${feedback.startsWith("Error") ? "text-pink-400" : "text-emerald-400"}`}>
                <div className="px-3 py-1.5 glass rounded-xl border border-slate-700/50">
                  {feedback}
                </div>
              </div>
            )}
          </div>
          <span className="text-[10px] text-slate-500 mt-3 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 text-slate-500" />
            Simulating live camera capture feed. Click a product shortcut below to scan.
          </span>
        </div>

        {/* Scan Shortcuts lists */}
        <div className="flex-1 p-5 border-t border-slate-800/80 overflow-y-auto max-h-48 space-y-2">
          <div className="flex items-center gap-2 mb-3 bg-slate-900/60 border border-slate-850 rounded-xl px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search mock barcodes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs text-slate-200 placeholder-slate-500 w-full focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {filteredProducts.map(p => (
              <button
                key={p.productId}
                onClick={() => triggerScan(p.barcode, p.name)}
                disabled={p.stock === 0}
                className={`flex flex-col text-left p-2 border border-slate-800/60 hover:border-indigo-500 bg-slate-900/20 hover:bg-indigo-500/5 rounded-xl cursor-pointer transition-all ${p.stock === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <span className="text-xs font-semibold text-slate-200 truncate">{p.name}</span>
                <span className="text-[10px] text-indigo-400 font-mono tracking-wider">{p.barcode}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Manual Barcode Input Form */}
        <form onSubmit={handleManualSubmit} className="p-4 bg-slate-950/40 border-t border-slate-800/60 flex gap-2">
          <input
            type="text"
            placeholder="Or type barcode/product ID..."
            value={manualBarcode}
            onChange={(e) => setManualBarcode(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
          >
            Enter Barcode
          </button>
        </form>
      </div>
    </div>
  );
};
