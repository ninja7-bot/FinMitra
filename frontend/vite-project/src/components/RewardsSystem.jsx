import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";
import { db } from "../lib/supabase.js";

// Rewards catalog
const REWARDS_CATALOG = [
  {
    id: 1,
    name: "₹100 Amazon Gift Card",
    cost: 500,
    description: "Redeem for Amazon shopping",
    icon: "🛒",
    category: "gift-cards"
  },
  {
    id: 2,
    name: "₹50 Starbucks Voucher",
    cost: 250,
    description: "Enjoy your favorite coffee",
    icon: "☕",
    category: "gift-cards"
  },
  {
    id: 3,
    name: "₹200 Uber Credits",
    cost: 1000,
    description: "Ride anywhere, anytime",
    icon: "🚗",
    category: "gift-cards"
  },
  {
    id: 4,
    name: "Premium Dashboard Theme",
    cost: 300,
    description: "Unlock exclusive dark theme",
    icon: "🎨",
    category: "premium"
  },
  {
    id: 5,
    name: "Financial Report Export",
    cost: 150,
    description: "Download detailed PDF report",
    icon: "📊",
    category: "premium"
  },
  {
    id: 6,
    name: "₹500 Flipkart Gift Card",
    cost: 2500,
    description: "Shop electronics and more",
    icon: "📱",
    category: "gift-cards"
  },
  {
    id: 7,
    name: "1 Month Premium Access",
    cost: 2000,
    description: "Unlock all premium features",
    icon: "⭐",
    category: "premium"
  },
  {
    id: 8,
    name: "₹1000 Cashback",
    cost: 5000,
    description: "Direct cashback to your account",
    icon: "💰",
    category: "cashback"
  }
];

const RewardsSystem = ({ transactions = [] }) => {
  const { user, isAuthenticated } = useAuth();
  const [coins, setCoins] = useState(0);
  const [redeemedRewards, setRedeemedRewards] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [useSupabase, setUseSupabase] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check if Supabase is configured
  useEffect(() => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    setUseSupabase(!!supabaseUrl);
  }, []);

  // Load coins and redemptions from Supabase or localStorage
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        if (useSupabase && isAuthenticated && user) {
          // Load from Supabase
          const rewardsData = await db.getRewardsData(user.id);
          setCoins(rewardsData.coins || 0);

          const redemptions = await db.getRedemptions(user.id);
          setRedeemedRewards(redemptions.map(r => ({
            id: r.id,
            rewardId: r.reward_id,
            rewardName: r.reward_name,
            cost: r.cost,
            redeemedAt: r.redeemed_at,
            status: r.status
          })));
        } else {
          // Fallback to localStorage
          const savedCoins = localStorage.getItem('fintech_rewards_coins');
          setCoins(savedCoins ? parseInt(savedCoins, 10) : 0);

          const savedRedemptions = localStorage.getItem('fintech_redeemed_rewards');
          setRedeemedRewards(savedRedemptions ? JSON.parse(savedRedemptions) : []);
        }
      } catch (error) {
        console.error('Error loading rewards data:', error);
        // Fallback to localStorage on error
        const savedCoins = localStorage.getItem('fintech_rewards_coins');
        setCoins(savedCoins ? parseInt(savedCoins, 10) : 0);
        const savedRedemptions = localStorage.getItem('fintech_redeemed_rewards');
        setRedeemedRewards(savedRedemptions ? JSON.parse(savedRedemptions) : []);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, isAuthenticated, useSupabase]);

  // Calculate savings from transactions
  const savingsData = useMemo(() => {
    const income = transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const netSavings = income - expenses;
    return {
      totalIncome: income,
      totalExpenses: expenses,
      netSavings: Math.max(0, netSavings),
      savingsRate: income > 0 ? Math.round((netSavings / income) * 100) : 0
    };
  }, [transactions]);

  // Calculate coins earned (1 coin per ₹100 saved)
  useEffect(() => {
    const coinsEarned = Math.floor(savingsData.netSavings / 100);
    if (coinsEarned > coins) {
      setCoins(coinsEarned);
      
      // Save to Supabase if configured and authenticated
      if (useSupabase && isAuthenticated && user) {
        db.updateRewardsCoins(user.id, coinsEarned).catch(error => {
          console.error('Error updating coins:', error);
        });
      } else {
        // Fallback to localStorage
        localStorage.setItem('fintech_rewards_coins', coinsEarned.toString());
      }
    }
  }, [savingsData.netSavings, coins, user, isAuthenticated, useSupabase]);

  // Filter rewards by category
  const filteredRewards = useMemo(() => {
    if (selectedCategory === "all") return REWARDS_CATALOG;
    return REWARDS_CATALOG.filter(r => r.category === selectedCategory);
  }, [selectedCategory]);

  const handleRedeem = async (reward) => {
    if (coins < reward.cost) {
      alert(`Insufficient coins! You need ${reward.cost} coins but only have ${coins}.`);
      return;
    }

    if (window.confirm(`Redeem ${reward.name} for ${reward.cost} coins?`)) {
      const newCoins = coins - reward.cost;
      
      // Optimistic update
      setCoins(newCoins);
      
      const redemption = {
        id: Date.now().toString(), // temporary id
        rewardId: reward.id,
        rewardName: reward.name,
        cost: reward.cost,
        redeemedAt: new Date().toISOString(),
        status: "pending"
      };

      setRedeemedRewards(prev => [...prev, redemption]);

      // Save to Supabase if configured and authenticated
      if (useSupabase && isAuthenticated && user) {
        try {
          // Update coins
          await db.updateRewardsCoins(user.id, newCoins);
          
          // Add redemption
          const saved = await db.addRedemption(user.id, {
            rewardId: reward.id,
            rewardName: reward.name,
            cost: reward.cost,
            status: "pending"
          });
          
          // Update with real ID
          setRedeemedRewards(prev =>
            prev.map(r => r.id === redemption.id ? {
              ...redemption,
              id: saved.id,
              redeemedAt: saved.redeemed_at
            } : r)
          );
        } catch (error) {
          console.error('Error redeeming reward:', error);
          // Revert on error
          setCoins(coins);
          setRedeemedRewards(prev => prev.filter(r => r.id !== redemption.id));
          alert('Failed to redeem reward. Please try again.');
          return;
        }
      } else {
        // Fallback to localStorage
        localStorage.setItem('fintech_rewards_coins', newCoins.toString());
        localStorage.setItem('fintech_redeemed_rewards', JSON.stringify([...redeemedRewards, redemption]));
      }

      alert(`🎉 Successfully redeemed ${reward.name}! Your reward will be processed within 24 hours.`);
    }
  };

  const categories = [
    { key: "all", label: "All Rewards" },
    { key: "gift-cards", label: "Gift Cards" },
    { key: "premium", label: "Premium Features" },
    { key: "cashback", label: "Cashback" }
  ];

  const nextMilestone = Math.ceil((coins + 1) / 100) * 100;
  const progressToNext = ((coins % 100) / 100) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.5em] text-slate-400">Rewards</p>
          <h2 className="text-2xl font-semibold text-slate-900">Popcoin Rewards</h2>
          <p className="text-sm text-slate-500">Earn coins by saving, redeem for amazing rewards!</p>
        </div>
      </header>

      {/* Coins Balance Card */}
      <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-white/80 mb-1">Your Balance</p>
            <h3 className="text-4xl font-bold">{coins.toLocaleString()} 🪙</h3>
            <p className="text-xs text-white/70 mt-1">1 coin = ₹100 saved</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/80">Next Milestone</p>
            <p className="text-2xl font-semibold">{nextMilestone} 🪙</p>
            <div className="w-32 h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${progressToNext}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Savings Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Total Savings</p>
          <p className="text-2xl font-semibold text-emerald-600">₹{savingsData.netSavings.toLocaleString("en-IN")}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Savings Rate</p>
          <p className="text-2xl font-semibold text-indigo-600">{savingsData.savingsRate}%</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs text-slate-500 mb-1">Coins Earned</p>
          <p className="text-2xl font-semibold text-purple-600">{coins} 🪙</p>
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat.key}
            onClick={() => setSelectedCategory(cat.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              selectedCategory === cat.key
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Rewards Grid */}
      <section>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Available Rewards</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRewards.map(reward => {
            const canAfford = coins >= reward.cost;
            return (
              <div
                key={reward.id}
                className={`bg-white rounded-xl p-5 shadow-sm border-2 transition ${
                  canAfford
                    ? "border-slate-200 hover:border-indigo-300 hover:shadow-md"
                    : "border-slate-100 opacity-60"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-3xl">{reward.icon}</div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-indigo-600">{reward.cost} 🪙</p>
                  </div>
                </div>
                <h4 className="font-semibold text-slate-900 mb-1">{reward.name}</h4>
                <p className="text-xs text-slate-500 mb-4">{reward.description}</p>
                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford}
                  className={`w-full py-2 rounded-lg text-sm font-semibold transition ${
                    canAfford
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {canAfford ? "Redeem Now" : "Insufficient Coins"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Redemption History */}
      {redeemedRewards.length > 0 && (
        <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Redemption History</h3>
          <div className="space-y-3">
            {redeemedRewards.slice().reverse().map(redemption => {
              const reward = REWARDS_CATALOG.find(r => r.id === redemption.rewardId);
              const redeemedDate = redemption.redeemedAt || redemption.redeemed_at;
              return (
                <div
                  key={redemption.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{reward?.icon || "🎁"}</span>
                    <div>
                      <p className="font-medium text-slate-900">{redemption.rewardName}</p>
                      <p className="text-xs text-slate-500">
                        {redeemedDate ? new Date(redeemedDate).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric"
                        }) : "Recently"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-indigo-600">-{redemption.cost} 🪙</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      redemption.status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}>
                      {redemption.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};

export default RewardsSystem;

