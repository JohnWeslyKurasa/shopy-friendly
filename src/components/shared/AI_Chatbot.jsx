import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Bot, Sparkles } from "lucide-react";
import { aiService } from "../../services/aiService";
import { dbService } from "../../services/db";

export const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am **SmartShop AI**, your store assistant. 🤖\n\nAsk me questions like:\n- *'How much did we earn today?'*\n- *'Which products are low on stock?'*\n- *'Are there any out of stock items?'*"
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  const [storeData, setStoreData] = useState({ products: [], bills: [] });
  const chatEndRef = useRef(null);

  // Fetch contextual store data on open
  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        try {
          const prods = await dbService.getProducts();
          const bills = await dbService.getBills();
          setStoreData({ products: prods, bills });
        } catch (e) {
          console.error("Failed to load bot context data:", e);
        }
      };
      fetchData();
    }
  }, [isOpen]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      const botResponseText = aiService.getChatbotResponse(userMessage.text, storeData);
      setMessages(prev => [...prev, { sender: "bot", text: botResponseText }]);
      setIsTyping(false);
    }, 850);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  const loadQuickQuery = (queryText) => {
    setInput(queryText);
    setTimeout(() => {
      // Focus element and send
    }, 100);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white flex items-center justify-center shadow-xl shadow-indigo-600/35 cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95 group relative pulse-glow-active"
        >
          <Bot className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-indigo-500 border-2 border-slate-900 flex items-center justify-center">
              <Sparkles className="h-1.5 w-1.5 text-white" />
            </span>
          </span>
        </button>
      )}

      {/* Chat Pane */}
      {isOpen && (
        <div className="w-96 h-[500px] rounded-2xl glass-card border border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-indigo-950/70 to-purple-950/70 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-1.5">
                  SmartShop Assistant
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </h3>
                <span className="text-[10px] text-slate-400 font-medium">AI Store Co-Pilot</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 rounded-lg cursor-pointer transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-900/40">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line shadow ${
                    msg.sender === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-slate-800/60 text-slate-200 border border-slate-800 rounded-tl-none"
                  }`}
                >
                  {/* Clean bullet rendering for helper bot responses */}
                  {msg.text.split("\n").map((line, lidx) => {
                    if (line.startsWith("### ")) {
                      return <h4 key={lidx} className="font-bold text-indigo-400 text-xs tracking-wider uppercase mt-1 mb-2">{line.replace("### ", "")}</h4>;
                    }
                    if (line.startsWith("- **")) {
                      const match = line.match(/^\-\s+\*\*(.+?)\*\*:\s*(.*)$/);
                      if (match) {
                        return (
                          <div key={lidx} className="text-xs mb-1">
                            <span className="text-slate-400 font-semibold">{match[1]}:</span>
                            <span className="text-slate-100 ml-1 font-medium">{match[2]}</span>
                          </div>
                        );
                      }
                    }
                    if (line.startsWith("⚠️ **")) {
                      return <div key={lidx} className="text-xs font-bold text-pink-400 mt-2 mb-1">{line.replace("⚠️ **", "⚠️ ").replace("**", "")}</div>;
                    }
                    if (line.startsWith(" - ")) {
                      return <div key={lidx} className="text-[11px] text-slate-300 pl-3">▪ {line.replace(" - ", "")}</div>;
                    }
                    return <span key={lidx} className="block text-xs text-slate-300 mb-1">{line}</span>;
                  })}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-800/60 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none px-4 py-2.5 text-xs flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick reply chip templates */}
          <div className="px-4 py-2 bg-slate-950/20 border-t border-slate-900 overflow-x-auto flex gap-2 no-scrollbar">
            <button
              onClick={() => loadQuickQuery("How much sales today?")}
              className="text-[10px] bg-indigo-950/40 text-indigo-400 border border-indigo-900/40 rounded-full px-2.5 py-1 whitespace-nowrap hover:bg-indigo-900/30 cursor-pointer font-medium"
            >
              📊 Today's Sales
            </button>
            <button
              onClick={() => loadQuickQuery("List low stock products")}
              className="text-[10px] bg-pink-950/40 text-pink-400 border border-pink-900/40 rounded-full px-2.5 py-1 whitespace-nowrap hover:bg-pink-900/30 cursor-pointer font-medium"
            >
              ⚠️ Stock Alerts
            </button>
            <button
              onClick={() => loadQuickQuery("What can you do?")}
              className="text-[10px] bg-slate-800/40 text-slate-400 border border-slate-700/40 rounded-full px-2.5 py-1 whitespace-nowrap hover:bg-slate-700/30 cursor-pointer font-medium"
            >
              ❓ Help
            </button>
          </div>

          {/* Message input */}
          <div className="p-3 border-t border-slate-800/60 bg-slate-950/40 flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask about sales, stock count..."
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
            <button
              onClick={handleSend}
              className="h-8 w-8 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow shadow-indigo-600/25 cursor-pointer transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
