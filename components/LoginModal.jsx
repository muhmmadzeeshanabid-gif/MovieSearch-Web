import { useState } from "react";
import { X, Eye, EyeOff, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";

const GoogleSvg = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
    />
  </svg>
);

export default function LoginModal() {
  const {
    isLoginOpen,
    isSignupOpen,
    closeLogin,
    closeSignup,
    openLogin,
    openSignup,
    login,
    signup,
    loginWithGoogle,
  } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const isOpen = isLoginOpen || isSignupOpen;
  const isSignupMode = isSignupOpen;

  if (!isOpen) return null;

  const handleClose = () => {
    setErrorMsg(null);
    if (isSignupMode) {
      closeSignup();
    } else {
      closeLogin();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (isSignupMode) {
        if (!name || !email || !password) return;
        await signup(name, email, password);
      } else {
        if (!email || !password) return;
        await login(email, password);
      }
    } catch (err) {
      const code = err?.code || "";
      if (code.includes("auth/user-not-found") || code.includes("auth/wrong-password") || code.includes("auth/invalid-credential")) {
        setErrorMsg("Invalid email or password. Please check your credentials.");
      } else if (code.includes("auth/email-already-in-use")) {
        setErrorMsg("An account with this email already exists. Please login.");
      } else if (code.includes("auth/weak-password")) {
        setErrorMsg("Password should be at least 6 characters.");
      } else {
        setErrorMsg(err.message || "Failed to authenticate. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setErrorMsg(err.message || "Google sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
        {/* Dark Frosted Glass Overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="zb-login relative w-full max-w-md rounded-2xl bg-white dark:bg-[#12131a] text-zinc-900 dark:text-white p-6 sm:p-8 shadow-2xl z-10 border border-zinc-200 dark:border-white/10"
        >
          {/* Close Button (✕) */}
          <button
            type="button"
            onClick={handleClose}
            className="absolute right-4 top-4 sm:right-5 sm:top-5 p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Modal Header */}
          <div className="text-center mb-5">
            <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              {isSignupMode ? "Create an Account" : "Welcome Back"}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
              {isSignupMode
                ? "Sign up to save favorites & sync watchlist"
                : "Sign in to access your account"}
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Google Sign-In Button */}
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleAuth}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-200 font-bold text-xs transition-all shadow-sm mb-5 cursor-pointer disabled:opacity-50"
          >
            <GoogleSvg />
            <span>
              {isSignupMode ? "Sign up with Google" : "Continue with Google"}
            </span>
          </button>

          {/* Divider line */}
          <div className="relative flex items-center justify-center mb-5">
            <div className="border-b border-zinc-200 dark:border-white/10 w-full" />
            <span className="absolute bg-white dark:bg-[#12131a] px-3 text-[11px] font-medium text-zinc-400">
              Or continue with email
            </span>
          </div>

          {/* Form Inputs */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignupMode && (
              <div>
                <label
                  htmlFor="modal-name"
                  className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 block"
                >
                  Full Name
                </label>
                <input
                  id="modal-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all"
                  required
                />
              </div>
            )}

            <div>
              <label
                htmlFor="modal-email"
                className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 block"
              >
                Email
              </label>
              <input
                id="modal-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all"
                required
              />
            </div>

            <div>
              <label
                htmlFor="modal-password"
                className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1 block"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="modal-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 transition-all pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-yellow-500 hover:bg-yellow-400 disabled:opacity-50 text-black font-black text-xs rounded-xl shadow-lg shadow-yellow-500/20 transition-all cursor-pointer mt-3"
            >
              {loading ? "Processing..." : isSignupMode ? "Create Account" : "Sign In"}
            </button>
          </form>

          {/* Switcher Footer */}
          <div className="text-center mt-5 pt-4 border-t border-zinc-100 dark:border-white/10">
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {isSignupMode ? (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={openLogin}
                    className="text-yellow-600 dark:text-yellow-400 font-bold hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={openSignup}
                    className="text-yellow-600 dark:text-yellow-400 font-bold hover:underline cursor-pointer"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
