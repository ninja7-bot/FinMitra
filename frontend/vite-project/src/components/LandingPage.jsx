import React, { useMemo } from "react";
import DashboardPage from "./DashboardPage.jsx";
import BlockchainIntegration from "./BlockchainIntegration.jsx";
import RewardsSystem from "./RewardsSystem.jsx";
import ExpensePieChart from "./ExpensePieChart.jsx";

// Mock data for demonstration
const mockTransactions = [
  {
    _id: "1",
    title: "Salary",
    amount: 50000,
    category: "Income",
    date: "2025-11-01",
    status: "paid",
    type: "income",
    note: "Monthly salary"
  },
  {
    _id: "2",
    title: "Groceries",
    amount: -3000,
    category: "Food",
    date: "2025-11-02",
    status: "paid",
    type: "expense",
    note: "Weekly groceries"
  },
  {
    _id: "3",
    title: "Netflix",
    amount: -500,
    category: "Entertainment",
    date: "2025-11-03",
    status: "paid",
    type: "expense",
    note: "Monthly subscription"
  },
  {
    _id: "4",
    title: "Freelance Project",
    amount: 15000,
    category: "Income",
    date: "2025-11-05",
    status: "paid",
    type: "income",
    note: "Web development project"
  },
  {
    _id: "5",
    title: "Restaurant",
    amount: -1200,
    category: "Food",
    date: "2025-11-06",
    status: "paid",
    type: "expense",
    note: "Dinner with friends"
  },
  {
    _id: "6",
    title: "Uber",
    amount: -350,
    category: "Travel",
    date: "2025-11-07",
    status: "paid",
    type: "expense",
    note: "Commute to office"
  },
];

const LandingPage = ({ onGetStarted, isAuthenticated, onAccessDashboard }) => {
  const allocation = useMemo(() => {
    const map = {};
    mockTransactions.forEach((t) => {
      if (t.amount < 0) {
        map[t.category] = (map[t.category] || 0) + Math.abs(t.amount);
      }
    });
    const total = Object.values(map).reduce((sum, v) => sum + v, 0) || 1;
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([category, amount]) => ({
        category,
        amount,
        pct: Math.round((amount / total) * 100),
      }));
  }, []);

  const totalIncome = useMemo(
    () =>
      mockTransactions
        .filter((t) => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0),
    []
  );

  const totalExpense = useMemo(
    () =>
      mockTransactions
        .filter((t) => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0),
    []
  );

  const coveragePct = Math.round(
    (totalIncome / Math.max(1, totalExpense)) * 100
  );

  const stats = [
    { label: "Assets managed", value: "₹1.2Cr", detail: "+18% YoY" },
    { label: "Average savings boost", value: "32%", detail: "vs manual budgeting" },
    { label: "Smart alerts", value: "4.3K", detail: "delivered this month" },
    { label: "Communities", value: "82", detail: "curated money circles" },
  ];

  const features = [
    {
      title: "360° cashflow radar",
      description:
        "Link cards, UPI, and loans in seconds for a live projection of burn and runway.",
      accent: "Live sync",
    },
    {
      title: "Smart habit nudges",
      description:
        "Micro-prompts detect spend spikes and reroute money into goals automatically.",
      accent: "New",
    },
    {
      title: "Collaborative vaults",
      description:
        "Spin up shared envelopes for friends, family, or squads with pro-level controls.",
      accent: "Squad mode",
    },
  ];

  const testimonials = [
    {
      quote:
        "FinMitra helped our studio see cash cliffs 3 weeks earlier. We now move capital exactly when momentum peaks.",
      author: "Rhea Malhotra",
      role: "Founder, PixelMile",
    },
    {
      quote:
        "The habit nudges feel like having a CFO in my pocket. Savings went from 8% to 27% in one quarter.",
      author: "Arjun Kapoor",
      role: "Product Lead, NeoBank",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-900 via-indigo-900/40 to-black" />
      <div className="absolute inset-y-0 right-0 -z-10 w-1/2 blur-3xl bg-gradient-to-l from-indigo-600/20 to-transparent" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-rose-500/30 blur-3xl" />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-20 space-y-20">
        {/* HERO */}
        <section className="grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-indigo-300">
              <span className="h-px w-6 bg-indigo-400" /> FinMitra OS
            </p>
            <h1 className="text-4xl sm:text-5xl font-semibold leading-tight">
              Money intelligence engineered for bold finance teams and ambitious
              individuals.
            </h1>
            <p className="text-lg text-slate-300">
              Combine premium analytics, blockchain integration, and rewards to
              crush goals, avoid cash cliffs, and move faster than every
              other desk in the room.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              {isAuthenticated ? (
                <>
                  <button
                    onClick={onAccessDashboard}
                    className="inline-flex items-center gap-2 rounded border border-emerald-400/40 bg-gradient-to-r from-emerald-500/70 via-teal-500/70 to-emerald-500/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white shadow-[0_6px_16px_rgba(16,185,129,0.35)] hover:shadow-[0_8px_18px_rgba(20,184,166,0.25)] transition duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <span>Go to Dashboard</span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </button>
                  <button
                    onClick={onGetStarted}
                    className="inline-flex items-center gap-2 rounded border border-indigo-400/40 bg-gradient-to-r from-indigo-500/70 via-purple-500/70 to-rose-500/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white shadow-[0_6px_16px_rgba(99,102,241,0.35)] hover:shadow-[0_8px_18px_rgba(236,72,153,0.25)] transition duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <span>Take Quiz</span>
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 19L19 5M9 5h10v10" />
                    </svg>
                  </button>
                </>
              ) : (
                <button
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2 rounded border border-indigo-400/40 bg-gradient-to-r from-indigo-500/70 via-purple-500/70 to-rose-500/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white shadow-[0_6px_16px_rgba(99,102,241,0.35)] hover:shadow-[0_8px_18px_rgba(236,72,153,0.25)] transition duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                >
                  <span>Take Quiz</span>
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    viewBox="0 0 24 24"
                  >
                    <path d="M5 19L19 5M9 5h10v10" />
                  </svg>
                </button>
              )}

              <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-3 text-left space-y-1.5 text-xs text-slate-200 flex-1">
                <p className="text-[10px] uppercase tracking-[0.35em] text-indigo-200">
                  Pro tips
                </p>
                <ul className="space-y-0.5 leading-relaxed">
                  <li>• Sweep 20% of every invoice into a yield vault.</li>
                  <li>• Tag each spend so insights stay hyper-relevant.</li>
                  <li>• Lock goals with squad approvals to stay accountable.</li>
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-4 text-sm text-slate-400">
              <span>PCI-grade security</span>
              <span>Backed by 24/7 money ops desk</span>
              <span>Cloud-powered with Supabase</span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 blur-3xl bg-indigo-500/30 animate-pulse" />
            <div className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">Net worth trajectory</p>
                  <p className="text-3xl font-semibold">₹42.6L</p>
                </div>
                <span className="text-emerald-400 text-sm font-medium bg-emerald-400/10 px-3 py-1 rounded-full">
                  +12.4% this quarter
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                  <p className="text-slate-400">Cash runway</p>
                  <p className="text-xl font-semibold">8.2 mo</p>
                </div>
                <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                  <p className="text-slate-400">Investments</p>
                  <p className="text-xl font-semibold">₹18.1L</p>
                </div>
                <div className="rounded-xl bg-white/5 p-4 border border-white/10">
                  <p className="text-slate-400">Recurring burn</p>
                  <p className="text-xl font-semibold text-rose-300">
                    ₹2.6L
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-gradient-to-r from-indigo-600/40 to-slate-900/50 p-4 text-sm">
                <p className="text-slate-300">Next best action</p>
                <p className="text-lg font-medium text-white">
                  Shift ₹60K to growth bucket before 5 Dec
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  System prioritised this based on cash inflows.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl"
            >
              <p className="text-sm uppercase tracking-widest text-slate-400">
                {s.label}
              </p>
              <p className="text-3xl font-semibold mt-2">{s.value}</p>
              <p className="text-sm text-indigo-200 mt-1">{s.detail}</p>
            </div>
          ))}
        </section>

        {/* FEATURES */}
        <section className="space-y-8">
          <p className="text-sm text-indigo-300 uppercase tracking-[0.4em]">
            Modules
          </p>
          <h2 className="text-3xl font-semibold">
            Operate with zero blind spots.
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((f) => (
              <article
                key={f.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-3 hover:-translate-y-1 transition"
              >
                <span className="text-xs tracking-widest text-indigo-200">
                  {f.accent}
                </span>
                <h3 className="text-xl font-semibold">{f.title}</h3>
                <p className="text-slate-300 text-sm">{f.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ALLOCATION + PIE */}
        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-200 uppercase tracking-[0.4em]">
                  Spend blend
                </p>
                <h3 className="text-2xl font-semibold">
                  Where the rupees flow
                </h3>
              </div>
              <span className="text-sm text-slate-200">
                {allocation.length} categories
              </span>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-2xl">
              <ExpensePieChart transactions={mockTransactions} />
            </div>

            <ul className="grid gap-3 sm:grid-cols-2 text-sm">
              {allocation.slice(0, 4).map((item) => (
                <li
                  key={item.category}
                  className="flex items-center justify-between border border-white/10 rounded-xl px-4 py-3"
                >
                  <div>
                    <p className="text-white font-medium">{item.category}</p>
                    <p className="text-xs text-slate-200">
                      ₹{item.amount.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span className="text-indigo-300 font-semibold">
                    {item.pct}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-indigo-600/60 to-slate-900/70 p-8 space-y-6">
            <p className="text-sm uppercase tracking-[0.4em] text-white/70">
              Health radar
            </p>
            <h3 className="text-3xl font-semibold">
              Income vs expense spread
            </h3>

            <div className="relative flex items-center justify-center">
              <div className="h-64 w-64 rounded-full border border-white/30 flex items-center justify-center">
                <div className="h-48 w-48 rounded-full bg-white/10 border border-white/40 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-4xl font-semibold text-white">
                      {coveragePct}%
                    </p>
                    <p className="text-xs text-slate-200">Income coverage</p>
                  </div>
                </div>
              </div>
              <div className="absolute inset-6 rounded-full border border-white/20 border-dashed animate-spin" />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                <p className="text-slate-200">Monthly inflow</p>
                <p className="text-2xl font-semibold text-white">
                  ₹{totalIncome.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4 border border-white/10">
                <p className="text-slate-200">Monthly burn</p>
                <p className="text-2xl font-semibold text-rose-200">
                  ₹{totalExpense.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* LIVE DASHBOARD PREVIEW */}
        <section className="space-y-8">
          <div className="text-center space-y-4">
            <p className="text-sm text-indigo-300 uppercase tracking-[0.4em]">
              Live preview
            </p>
            <h2 className="text-3xl font-semibold">
              See your entire money map in one swipe.
            </h2>
            <p className="text-slate-300 max-w-2xl mx-auto">
              Plug in accounts, decode burn, and execute transfers without
              hopping tools. The dashboard learns from every click to prioritise
              insights that actually move the KPI needle.
            </p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white shadow-2xl p-6">
            <DashboardPage
              transactions={mockTransactions}
              onAddTransaction={() => {}}
              onToggleStatus={() => {}}
            />
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="space-y-8">
          <p className="text-sm text-indigo-300 uppercase tracking-[0.4em] text-center">
            Trusted by
          </p>
          <div className="grid gap-6 md:grid-cols-2">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4"
              >
                <p className="text-slate-300 italic">"{t.quote}"</p>
                <div>
                  <p className="font-semibold">{t.author}</p>
                  <p className="text-sm text-slate-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA – LAUNCH PAD */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-500 px-8 py-10 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/20 blur-3xl opacity-60" />
          <div className="pointer-events-none absolute -bottom-16 left-10 h-48 w-48 rounded-full bg-black/20 blur-3xl opacity-70" />

          <div className="relative max-w-3xl mx-auto text-center space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-4 py-1 text-xs font-medium uppercase tracking-[0.3em] text-white/80">
              <span className="h-1 w-1 rounded-full bg-emerald-300 animate-pulse" />
              <span>Launch pad</span>
              <span className="text-[0.65rem] font-normal tracking-normal bg-white/10 px-2 py-0.5 rounded-full">
                Free to start
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-semibold">
              Ready to pilot the future of your personal treasury?
            </h2>

            <p className="text-sm sm:text-base text-white/85 max-w-2xl mx-auto">
              Spin up a workspace, plug in your accounts, and see a live money
              map in under 2 minutes. No long setups. No spreadsheets. Just
              pure financial clarity tuned to how you actually spend.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={onGetStarted}
                className="w-full sm:w-[380px] inline-flex items-center justify-center gap-3 bg-white text-slate-900 px-8 py-4 text-base font-semibold shadow-xl hover:bg-slate-100 transition rounded-lg"
              >
                Get Started Free
                <span className="text-xs font-semibold bg-slate-900 text-white px-3 py-1 rounded-md">
                  No credit card
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-white/80 pt-3">
              <span>⚡ Set up in &lt; 2 minutes</span>
              <span>🔒 PCI-grade security</span>
              <span>☁️ Cloud-powered</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;

