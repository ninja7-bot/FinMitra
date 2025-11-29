import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";

const LoginPage = ({ onClose }) => {
  const { signIn, signUp } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        // Sign up
        await signUp(form.email, form.password, {
          name: form.name,
        });
        // Supabase will send confirmation email
        alert("Check your email to confirm your account!");
        setIsRegister(false); // Switch to login
      } else {
        // Sign in
        await signIn(form.email, form.password);
        onClose?.(); // Close modal if provided
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-4">
      {/* Gradient background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative">
        {/* Main card with gradient border effect */}
        <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl shadow-2xl border border-slate-700/50 px-8 py-10 backdrop-blur-xl">
          {/* Gradient overlay accent */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-600/10 via-transparent to-purple-600/10 pointer-events-none"></div>
          
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-slate-400 hover:text-white transition p-2 hover:bg-white/10 rounded-full"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Content */}
          <div className="relative z-10">
            {/* Logo/Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-rose-500 flex items-center justify-center shadow-lg">
                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
            </div>

            <h2 className="text-center text-3xl font-bold mb-2 bg-gradient-to-r from-white via-indigo-100 to-white bg-clip-text text-transparent">
              {isRegister ? "Join FinMitra" : "Welcome Back"}
            </h2>
            <p className="text-center text-sm text-slate-400 mb-8">
              {isRegister 
                ? "Start your financial journey with us today" 
                : "Access your financial dashboard instantly"}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {isRegister && (
                <div className="group">
                  <label className="block text-sm font-semibold text-slate-300 mb-2">
                    Full Name
                  </label>
                  <input
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full rounded-xl border border-slate-600/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-slate-800/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition group-hover:border-slate-500"
                  />
                </div>
              )}

              <div className="group">
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-600/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-slate-800/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition group-hover:border-slate-500"
                />
              </div>

              <div className="group">
                <label className="block text-sm font-semibold text-slate-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  minLength={6}
                  className="w-full rounded-xl border border-slate-600/50 px-4 py-3 text-sm text-white placeholder:text-slate-500 bg-slate-800/50 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition group-hover:border-slate-500"
                />
                {isRegister && (
                  <p className="text-xs text-slate-500 mt-2">Minimum 6 characters for security</p>
                )}
              </div>

              {error && (
                <div className="bg-rose-500/20 border border-rose-500/50 rounded-xl p-4 backdrop-blur-sm">
                  <p className="text-sm text-rose-300">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white text-sm font-bold py-3 hover:shadow-lg hover:shadow-indigo-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Please wait...
                  </span>
                ) : isRegister ? "Create Account" : "Sign In"}
              </button>
            </form>

            {/* Divider */}
            <div className="my-6 flex items-center gap-3">
              <div className="flex-1 h-px bg-gradient-to-r from-slate-700 to-transparent"></div>
              <span className="text-xs text-slate-500">or</span>
              <div className="flex-1 h-px bg-gradient-to-l from-slate-700 to-transparent"></div>
            </div>

            {/* Toggle button */}
            <button
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError("");
              }}
              className="w-full text-sm text-indigo-400 hover:text-indigo-300 font-semibold py-2 px-4 rounded-xl hover:bg-slate-700/50 transition"
            >
              {isRegister
                ? "Already have an account? Sign in"
                : "New to FinMitra? Create account"}
            </button>

            {isRegister && (
              <p className="text-xs text-slate-500 text-center mt-6">
                By signing up, you agree to our <span className="text-indigo-400 hover:text-indigo-300 cursor-pointer">Terms of Service</span> and <span className="text-indigo-400 hover:text-indigo-300 cursor-pointer">Privacy Policy</span>
              </p>
            )}
          </div>
        </div>

        {/* Bottom accent */}
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 rounded-full blur-lg opacity-50"></div>
      </div>
    </div>
  );
};

export default LoginPage;
