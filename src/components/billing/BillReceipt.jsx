import React from "react";
import { Printer, Share2, FileText, CheckCircle2 } from "lucide-react";

export const BillReceipt = ({ bill, onShareWhatsApp }) => {
  if (!bill) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(bill.createdAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  });

  return (
    <div className="flex flex-col gap-4 w-full max-w-sm mx-auto font-sans">
      {/* Visual UI Wrapper (frosted glass receipt container) */}
      <div className="glass-card rounded-2xl border border-slate-800 p-6 flex flex-col gap-4 text-slate-300 relative overflow-hidden">
        {/* Subtle decorative ticket circles on the sides */}
        <div className="absolute -left-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-slate-950 border-r border-slate-800" />
        <div className="absolute -right-3 top-1/2 -translate-y-1/2 h-6 w-6 rounded-full bg-slate-950 border-l border-slate-800" />

        {/* Success header */}
        <div className="flex flex-col items-center gap-1.5 text-center pb-4 border-b border-slate-800/80">
          <div className="h-10 w-10 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-400 mb-1 border border-emerald-500/20">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <h4 className="font-bold text-slate-100 text-sm">Transaction Complete</h4>
          <span className="text-[10px] font-mono text-slate-500 tracking-wider">
            {bill.billNumber}
          </span>
        </div>

        {/* Receipt Header details */}
        <div className="flex flex-col gap-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Date/Time:</span>
            <span className="font-medium text-slate-200">{formattedDate}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Operator:</span>
            <span className="font-medium text-slate-200">SmartShop AI Admin</span>
          </div>
          {bill.customerDetails?.name && (
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-medium text-slate-200 truncate max-w-[150px]">
                {bill.customerDetails.name}
              </span>
            </div>
          )}
          {bill.customerDetails?.phone && (
            <div className="flex justify-between">
              <span className="text-slate-500">Contact:</span>
              <span className="font-medium text-slate-200">{bill.customerDetails.phone}</span>
            </div>
          )}
        </div>

        {/* Items Listing */}
        <div className="border-t border-b border-dashed border-slate-800 py-3 text-xs flex flex-col gap-2">
          <div className="flex text-slate-500 font-bold px-1">
            <span className="flex-1">Item</span>
            <span className="w-12 text-center">Qty</span>
            <span className="w-16 text-right">Total</span>
          </div>
          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
            {bill.items.map((item, idx) => (
              <div key={idx} className="flex px-1 items-start">
                <span className="flex-1 text-slate-300 truncate pr-2">{item.name}</span>
                <span className="w-12 text-center text-slate-400 font-mono">x{item.quantity}</span>
                <span className="w-16 text-right text-slate-200 font-mono">${item.total.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals Summary */}
        <div className="flex flex-col gap-1.5 text-xs text-slate-400">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span className="font-mono text-slate-200">${bill.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>GST (18%):</span>
            <span className="font-mono text-slate-200">${bill.gst.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-800/80 pt-2 text-sm font-bold text-slate-100">
            <span>TOTAL:</span>
            <span className="font-mono text-indigo-400 text-base">${bill.total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-[10px] mt-1 text-slate-500 uppercase font-semibold">
            <span>Payment Method:</span>
            <span className="text-indigo-400 font-bold">{bill.paymentMethod}</span>
          </div>
        </div>
      </div>

      {/* Sharing & Printing Control Panel */}
      <div className="grid grid-cols-2 gap-2 mt-1 no-print">
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-lg shadow-indigo-600/10 active:scale-95"
        >
          <Printer className="h-4 w-4" />
          Print Bill
        </button>
        <button
          onClick={onShareWhatsApp}
          className="flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold cursor-pointer transition-all shadow-lg shadow-emerald-600/10 active:scale-95"
        >
          <Share2 className="h-4 w-4" />
          WhatsApp Share
        </button>
      </div>

      {/* Hidden Print Container Isolated by CSS Print Media Query */}
      <div id="print-receipt" className="hidden">
        <div style={{ textAlign: 'center', marginBottom: '15px' }}>
          <h2 style={{ margin: '0', fontSize: '16px', fontWeight: 'bold' }}>SMARTSHOP AI</h2>
          <p style={{ margin: '3px 0 0', fontSize: '10px' }}>Supermarket & Retail store</p>
          <p style={{ margin: '1px 0', fontSize: '9px' }}>123 Cyberpunk Boulevard, Floor 10</p>
          <p style={{ margin: '1px 0', fontSize: '9px' }}>Phone: +1 (555) 999-8888</p>
        </div>

        <div style={{ borderBottom: '1px dashed black', paddingBottom: '5px', marginBottom: '5px', fontSize: '10px' }}>
          <div><strong>Bill No:</strong> {bill.billNumber}</div>
          <div><strong>Date:</strong> {formattedDate}</div>
          {bill.customerDetails?.name && (
            <div><strong>Customer:</strong> {bill.customerDetails.name}</div>
          )}
        </div>

        <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', marginBottom: '8px' }}>
          <thead>
            <tr style={{ borderBottom: '1px dashed black', textAlign: 'left' }}>
              <th style={{ paddingBottom: '3px' }}>Item Name</th>
              <th style={{ width: '30px', textAlignment: 'center', paddingBottom: '3px' }}>Qty</th>
              <th style={{ width: '50px', textAlignment: 'right', paddingBottom: '3px' }}>Price</th>
            </tr>
          </thead>
          <tbody>
            {bill.items.map((item, idx) => (
              <tr key={idx}>
                <td style={{ paddingTop: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100px' }}>
                  {item.name}
                </td>
                <td style={{ paddingTop: '3px', textAlign: 'center' }}>{item.quantity}</td>
                <td style={{ paddingTop: '3px', textAlign: 'right' }}>${item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ borderTop: '1px dashed black', paddingTop: '5px', fontSize: '10px', lineHeight: '1.4' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Subtotal:</span>
            <span>${bill.subtotal.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>GST (18%):</span>
            <span>${bill.gst.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '12px', marginTop: '3px', borderTop: '1px solid black', paddingTop: '3px' }}>
            <span>TOTAL:</span>
            <span>${bill.total.toFixed(2)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', marginTop: '2px' }}>
            <span>Pay Type:</span>
            <span>{bill.paymentMethod.toUpperCase()}</span>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '15px', fontSize: '9px', borderTop: '1px dashed black', paddingTop: '8px' }}>
          <p style={{ margin: '0' }}>Thank you for shopping with us!</p>
          <p style={{ margin: '2px 0 0', fontWeight: 'bold' }}>Powered by SmartShop AI</p>
        </div>
      </div>
    </div>
  );
};
