import React, { useState, useEffect } from "react";
import { useAuth } from "./contexts/AuthContext.jsx";
import { db } from "./lib/supabase.js";
import LandingPage from "./components/LandingPage.jsx";
import LoginPage from "./components/LoginPage.jsx";
import DashboardPage from "./components/DashboardPage.jsx";
import BlockchainIntegration from "./components/BlockchainIntegration.jsx";
import RewardsSystem from "./components/RewardsSystem.jsx";
import AIAdvisor from "./components/AIAdvisor.jsx";
import Navbar from "./components/Navbar.jsx";
import Quiz from "./components/Quiz.jsx";


const initialTransactions = [
  {
    _id: "1",
    title: "Salary",
    amount: 50000,
    category: "Income",
    date: "2025-11-01",
    status: "paid",
    type: "income",
  },
  {
    _id: "2",
    title: "Groceries",
    amount: -3000,
    category: "Food",
    date: "2025-11-02",
    status: "paid",
    type: "expense",
  },
  {
    _id: "3",
    title: "Netflix",
    amount: -500,
    category: "Entertainment",
    date: "2025-11-03",
    status: "pending",
    type: "expense",
  },
];

// Load transactions from localStorage or use initial data
const loadTransactions = () => {
  try {
    const saved = localStorage.getItem('fintech_transactions');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.length > 0 ? parsed : initialTransactions;
    }
  } catch (error) {
    console.error('Error loading transactions from localStorage:', error);
  }
  return initialTransactions;
};

// Save transactions to localStorage
const saveTransactions = (transactions) => {
  try {
    localStorage.setItem('fintech_transactions', JSON.stringify(transactions));
  } catch (error) {
    console.error('Error saving transactions to localStorage:', error);
  }
};

const App = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(true);
  const [transactions, setTransactions] = useState([]);
  const [activePanel, setActivePanel] = useState("finance");
  const [loading, setLoading] = useState(true);
  const [useSupabase, setUseSupabase] = useState(false);

  // Check if Supabase is configured
  useEffect(() => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    setUseSupabase(!!supabaseUrl);
  }, []);

  // Load transactions from Supabase or localStorage
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        if (useSupabase && isAuthenticated && user) {
          // Load from Supabase
          const data = await db.getTransactions(user.id);
          // Transform Supabase data to match component format
          const formatted = data.map(tx => ({
            _id: tx.id,
            title: tx.title || tx.note,
            amount: parseFloat(tx.amount),
            category: tx.category,
            date: tx.date,
            status: tx.status,
            type: tx.type,
            note: tx.note || tx.title || '',
          }));
          setTransactions(formatted.length > 0 ? formatted : initialTransactions);
        } else {
          // Fallback to localStorage
          const loaded = loadTransactions();
          setTransactions(loaded.length > 0 ? loaded : initialTransactions);
        }
      } catch (error) {
        console.error('Error loading transactions:', error);
        // Fallback to localStorage on error
        const loaded = loadTransactions();
        setTransactions(loaded.length > 0 ? loaded : initialTransactions);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, isAuthenticated, useSupabase]);
 
  const handleAddTransaction = async (tx) => {
    // Ensure date is always present - use provided date or current date
    const dateValue = tx.date || new Date().toISOString().split('T')[0];
    
    const newTx = {
      ...tx,
      _id: Date.now().toString(), // temporary id
      status: tx.status || "pending",
      date: dateValue,
    };

    // Optimistic update
    setTransactions((prev) => [newTx, ...prev]);

    // Save to Supabase if configured and authenticated
    if (useSupabase && isAuthenticated && user) {
      try {
        const saved = await db.addTransaction(user.id, tx);
        // Update with real ID from database
        setTransactions((prev) =>
          prev.map(t => t._id === newTx._id ? {
            ...newTx,
            _id: saved.id,
          } : t)
        );
      } catch (error) {
        console.error('Error saving transaction:', error);
        // Revert on error
        setTransactions((prev) => prev.filter(t => t._id !== newTx._id));
        alert('Failed to save transaction. Please try again.');
      }
    } else {
      // Fallback to localStorage
      saveTransactions([newTx, ...transactions]);
    }
  };

  const handleToggleStatus = async (id) => {
    const tx = transactions.find(t => t._id === id);
    if (!tx) return;

    const newStatus = tx.status === "paid" ? "pending" : "paid";
    
    // Optimistic update
    setTransactions((prev) =>
      prev.map((t) =>
        t._id === id
          ? { ...t, status: newStatus }
          : t
      )
    );

    // Save to Supabase if configured and authenticated
    if (useSupabase && isAuthenticated && user) {
      try {
        await db.updateTransaction(id, { status: newStatus });
      } catch (error) {
        console.error('Error updating transaction:', error);
        // Revert on error
        setTransactions((prev) =>
          prev.map((t) =>
            t._id === id ? { ...t, status: tx.status } : t
          )
        );
        alert('Failed to update transaction. Please try again.');
      }
    } else {
      // Fallback to localStorage
      saveTransactions(transactions);
    }
  };


  // Show loading while auth is initializing
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  const renderActivePanel = () => {
    switch (activePanel) {
      case "blockchain":
        return <BlockchainIntegration />;
      case "rewards":
        return <RewardsSystem transactions={transactions} />;
      case "advisor":
        return <AIAdvisor transactions={transactions} />;
      case "quiz":
        return <Quiz />;
      case "finance":
      default:
        return (
          <DashboardPage
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onToggleStatus={handleToggleStatus}
            onLogout={() => setShowDashboard(false)}
          />
        );
    }
  };

  // Show login modal
  if (showLogin) {
    return <LoginPage onClose={() => setShowLogin(false)} />;
  }

  // Show dashboard if authenticated
  if (isAuthenticated && showDashboard) {
    if (loading) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-300">Loading your data...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-900 via-indigo-900/40 to-black" />
        <div className="absolute inset-y-0 right-0 -z-10 w-1/2 blur-3xl bg-gradient-to-l from-indigo-600/20 to-transparent" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-rose-500/30 blur-3xl" />

        <Navbar onLoginClick={() => setShowLogin(true)} />

        <main className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between text-white">
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-indigo-200">
                Command center
              </p>
              <h1 className="text-3xl font-semibold">Your live dashboard</h1>
              <p className="text-sm text-white/70">
                Track balances, log expenses, and monitor paid vs pending in
                real time.
              </p>
            </div>

          </div>

          <div className="rounded-3xl bg-white text-slate-900 shadow-2xl border border-white/10 p-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { key: "finance", label: "Financial cockpit" },
                { key: "blockchain", label: "Blockchain integration" },
                { key: "rewards", label: "Rewards 🪙" },
                { key: "advisor", label: "AI Advisor" },
                { key: "quiz", label: "📚 Quiz" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActivePanel(tab.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition border ${
                    activePanel === tab.key
                      ? "bg-slate-900 text-white border-slate-900"
                      : "text-slate-600 border-slate-200 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {renderActivePanel()}
          </div>
        </main>
      </div>
    );
  }

  // Show landing page for authenticated users who clicked back, or unauthenticated users
  if (isAuthenticated && !showDashboard) {
    return (
      <>
        <Navbar onLoginClick={() => setShowLogin(true)} />
        <LandingPage 
          onGetStarted={() => {
            setShowDashboard(true);
            setActivePanel("quiz");
          }}
          isAuthenticated={true}
          onAccessDashboard={() => setShowDashboard(true)}
        />
      </>
    );
  }

  // Show public landing page if not authenticated
  return (
    <>
      <Navbar onLoginClick={() => setShowLogin(true)} />
      <LandingPage onGetStarted={() => setShowLogin(true)} />
    </>
  );
};

export default App;
