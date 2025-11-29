import React from "react";
import { useAuth } from "../contexts/AuthContext.jsx";

const Navbar = ({ onLoginClick }) => {
  const { user, signOut, isAuthenticated } = useAuth();
  const userName = user?.email?.split('@')[0] || user?.user_metadata?.name || "Guest";

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 text-white shadow-[0_10px_30px_rgba(15,23,42,0.55)] border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex justify-between items-center">
        <h1 className="text-xl font-semibold tracking-wide">FinMitra</h1>
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span className="text-sm font-medium text-white/90">👋 {userName}</span>
              <button
                onClick={handleLogout}
                className="text-sm px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition"
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              onClick={onLoginClick}
              className="text-sm px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
