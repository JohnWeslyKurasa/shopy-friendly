import React, { useState } from "react";
import { LogIn, UserPlus, ShieldAlert, KeyRound, Mail, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [role, setRole] = useState("customer"); // 'customer' or 'admin'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const { login, signup, loginWithGoogle, loginAsDemo } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setAuthLoading(true);

    if (!email || !password) {
      setError("Please fill in all credentials.");
      setAuthLoading(false);
      return;
    }

    if (isSignUp && !displayName) {
      setError("Name is required for registration.");
      setAuthLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        await signup(email, password, displayName, role);
      } else {
        await login(email, password);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Authentication failed. Double check your details.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setAuthLoading(true);
    try {
      await loginWithGoogle(role);
    } catch (err) {
      console.error(err);
      setError(err.message || "Google Authentication failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center relative overflow-hidden font-sans px-4">
      {/* Background Animated Blobs */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-[350px] w-[350px] rounded-full bg-purple-600/10 blur-[100px] pointer-events-none" />
      
      {/* Grid Pattern overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] opacity-40 pointer-events-none" />

      {/* Glass Auth Card */}
      <div className="w-full max-w-md glass rounded-3xl p-8 shadow-2xl border border-slate-800/80 z-10 animate-slide-up">
        
        {/* Brand Logo */}
        <div className="flex flex-col items-center gap-1 text-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/25 mb-2">
            <LogIn className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-purple-200 bg-clip-text text-transparent">
            SmartShop AI
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {isSignUp ? "Create a new portal account" : "Sign in to manage your inventory & shop"}
          </p>
        </div>

        {/* Error Dialog */}
        {error && (
          <div className="mb-6 p-3.5 bg-rose-500/10 border border-rose-500/25 rounded-2xl text-rose-400 text-xs flex gap-2.5 items-start leading-normal">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Auth Mode & Role selection triggers */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Role selector */}
          <div className="grid grid-cols-2 p-1 bg-slate-900/60 border border-slate-800 rounded-xl mb-4">
            <button
              type="button"
              onClick={() => setRole("customer")}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                role === "customer" 
                  ? "bg-slate-800 text-indigo-400 font-bold border border-slate-700/50" 
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Customer Hub
            </button>
            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                role === "admin" 
                  ? "bg-slate-800 text-purple-400 font-bold border border-slate-700/50" 
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              Shopkeeper Portal
            </button>
          </div>

          {/* Name Field (Sign Up Only) */}
          {isSignUp && (
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Full Name</label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Email Address</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3.5 h-4 w-4 text-slate-500" />
              <input
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Password</label>
            <div className="relative flex items-center">
              <KeyRound className="absolute left-3.5 h-4 w-4 text-slate-500" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Submit Trigger */}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white py-3 px-4 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/10 cursor-pointer active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
          >
            {authLoading ? (
              <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : isSignUp ? (
              <>
                <UserPlus className="h-4 w-4" />
                Register Account
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Log In
              </>
            )}
          </button>
        </form>

        {/* Social Authentication */}
        <div className="relative my-6 text-center">
          <hr className="border-slate-800" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-950 px-3 text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
            Or authentication
          </span>
        </div>

        <div className="space-y-2">
          {/* Google Popup login */}
          <button
            onClick={handleGoogleLogin}
            disabled={authLoading}
            className="w-full bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-slate-200 py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Login with Google
          </button>

          {/* Fast Sandbox Bypasses */}
          <div className="grid grid-cols-2 gap-2 mt-1.5">
            <button
              onClick={() => loginAsDemo("admin")}
              className="py-2 px-3 bg-indigo-950/20 hover:bg-indigo-950/40 text-indigo-400 border border-indigo-900/35 rounded-xl text-[10px] font-bold cursor-pointer transition-all"
            >
              Demo Shopkeeper (Bypass)
            </button>
            <button
              onClick={() => loginAsDemo("customer")}
              className="py-2 px-3 bg-purple-950/20 hover:bg-purple-950/40 text-purple-400 border border-purple-900/35 rounded-xl text-[10px] font-bold cursor-pointer transition-all"
            >
              Demo Customer (Bypass)
            </button>
          </div>
        </div>

        {/* Mode Toggle footer */}
        <div className="mt-8 text-center text-xs">
          <span className="text-slate-500">
            {isSignUp ? "Already registered with us?" : "New to SmartShop AI?"}
          </span>
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-indigo-400 hover:text-indigo-300 font-bold ml-1.5 cursor-pointer underline"
          >
            {isSignUp ? "Log In here" : "Sign Up now"}
          </button>
        </div>

      </div>
    </div>
  );
};
