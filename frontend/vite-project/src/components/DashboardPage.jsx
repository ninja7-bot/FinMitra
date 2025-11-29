import React, { useMemo, useState } from "react";
import AddTransactionForm from "./AddTransactionForm.jsx";
import ExpensePieChart from "./ExpensePieChart.jsx";
import TrendLineChart from "./TrendLineChart.jsx";
import FinancialTips from "./FinancialTips.jsx";

const TIMEFRAME_OPTIONS = [
  { key: "week", label: "7D", description: "Last 7 days", days: 7 },
  { key: "month", label: "30D", description: "Last 30 days", days: 30 },
  { key: "quarter", label: "90D", description: "Last 90 days", days: 90 }
];
const DAY_IN_MS = 86400000;

// const fallbackTransactions = [
//   { _id: 1, type: "income", amount: 35000, category: "salary", note: "Product stipend", status: "paid", date: Date.now() - 86400000 * 4 },
//   { _id: 2, type: "expense", amount: -7800, category: "rent", note: "Workspace", status: "paid", date: Date.now() - 86400000 * 3 },
//   { _id: 3, type: "expense", amount: -2200, category: "food", note: "Team dinner", status: "pending", date: Date.now() - 86400000 * 2 },
//   { _id: 4, type: "income", amount: 5600, category: "investments", note: "SIP return", status: "paid", date: Date.now() - 86400000 }
// ];

const DashboardPage = ({
  transactions: incoming = [],
  onAddTransaction = () => {},
  onToggleStatus = () => {},
  onLogout = () => {}
}) => {
  const [filter, setFilter] = useState("all");
  const [timeframe, setTimeframe] = useState("week");
  const [showSharePreview, setShowSharePreview] = useState(false);
  const transactions = incoming.length ? incoming : fallbackTransactions;

  const scopedTransactions = useMemo(() => {
    const window = TIMEFRAME_OPTIONS.find(t => t.key === timeframe) ?? TIMEFRAME_OPTIONS[0];
    const cutoff = Date.now() - window.days * DAY_IN_MS;
    const subset = transactions.filter(t => {
      if (!t.date) return false; // Skip transactions without date
      // Handle both string dates (YYYY-MM-DD) and timestamps
      const dateValue = typeof t.date === 'string' ? new Date(t.date).getTime() : (typeof t.date === 'number' ? t.date : new Date(t.date).getTime());
      return dateValue >= cutoff;
    });
    return subset.length ? subset : transactions;
  }, [transactions, timeframe]);

  const shareCategoryBreakdown = useMemo(() => {
    const map = {};
    scopedTransactions.forEach(t => {
      if (t.amount < 0) map[t.category] = (map[t.category] || 0) + Math.abs(t.amount);
    });
    const total = Object.values(map).reduce((sum, val) => sum + val, 0) || 1;
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([category, amount]) => ({
        category,
        amount,
        pct: Math.round((amount / total) * 100)
      }));
  }, [scopedTransactions]);

  const summary = useMemo(() => {
    const income = scopedTransactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);
    const expense = scopedTransactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0);
    const paid = scopedTransactions.filter(t => t.status === "paid").length;
    const pending = scopedTransactions.length - paid;
    const goalTarget = 1630000;
    const goalProgress = Math.min(100, Math.round(((income - expense) + expense) / goalTarget * 100));
    return {
      totalIncome: income,
      totalExpense: expense,
      totalBalance: income - expense,
      paid,
      pending,
      goalProgress
    };
  }, [scopedTransactions]);

  const series = useMemo(() => {
    const map = new Map();
    scopedTransactions.forEach(t => {
      if (!t.date) return; // Skip transactions without date
      // Handle both string dates (YYYY-MM-DD) and timestamps
      let dateStr;
      if (typeof t.date === 'string') {
        dateStr = t.date.includes('T') ? t.date.split('T')[0] : t.date;
      } else if (typeof t.date === 'number') {
        dateStr = new Date(t.date).toISOString().slice(0, 10);
      } else {
        dateStr = new Date(t.date).toISOString().slice(0, 10);
      }
      if (!map.has(dateStr)) map.set(dateStr, { income: 0, expense: 0 });
      if (t.amount > 0) map.get(dateStr).income += t.amount;
      else map.get(dateStr).expense += Math.abs(t.amount);
    });
    return Array.from(map.entries())
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .map(([date, val]) => ({ date, income: Math.round(val.income), expense: Math.round(val.expense), net: Math.round(val.income - val.expense) }));
  }, [scopedTransactions]);

  const shareSeriesPreview = useMemo(() => series.slice(-4), [series]);

  const filters = [
    { key: "all", label: "All" },
    { key: "income", label: "Income" },
    { key: "expense", label: "Expense" },
    { key: "paid", label: "Paid" },
    { key: "pending", label: "Pending" }
  ];

  const filteredTransactions = useMemo(() => {
    switch (filter) {
      case "income":
        return scopedTransactions.filter(t => t.amount > 0);
      case "expense":
        return scopedTransactions.filter(t => t.amount < 0);
      case "paid":
        return scopedTransactions.filter(t => t.status === "paid");
      case "pending":
        return scopedTransactions.filter(t => t.status !== "paid");
      default:
        return scopedTransactions;
    }
  }, [scopedTransactions, filter]);

  const handleAddTransaction = tx => {
    onAddTransaction(tx);
  };

  const activeWindow = TIMEFRAME_OPTIONS.find(t => t.key === timeframe) ?? TIMEFRAME_OPTIONS[0];

  return (
    <div className="space-y-6">
      <header className="rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 text-white border border-slate-800/60 shadow-lg p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.5em] text-white/60">Dashboard</p>
          <h2 className="text-2xl font-semibold text-white">Financial cockpit</h2>
          <p className="text-sm text-white/80">Live snapshot of cash, trends, and upcoming moves.</p>
          <p className="text-xs text-white/60 mt-1">Window: {activeWindow.description}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm">
          <button
            className="rounded-full border border-white/30 px-4 py-2 text-white/90 hover:border-white/60 transition"
            onClick={() => setShowSharePreview(true)}
          >
            Share view
          </button>
          <button
            onClick={onLogout}
            className="rounded-full border border-rose-400/60 px-4 py-2 text-rose-300 hover:bg-rose-500/20 hover:border-rose-400 transition"
          >
            ← Back to Landing
          </button>
          <button className="rounded-full bg-white/90 text-slate-900 px-5 py-2 font-semibold hover:bg-white">Export summary</button>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
        <span className="uppercase tracking-[0.4em] text-slate-400">Timeframe</span>
        {TIMEFRAME_OPTIONS.map(option => (
          <button
            key={option.key}
            onClick={() => setTimeframe(option.key)}
            className={`rounded-full border px-3 py-1 transition ${
              timeframe === option.key
                ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                : "border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-700"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-sm text-slate-500">Balance</h3>
          <p className="text-3xl font-semibold">₹{summary.totalBalance.toLocaleString("en-IN")}</p>
          <p className="text-xs text-emerald-600 mt-1">+₹640 vs last week</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-sm text-slate-500">Income</h3>
          <p className="text-2xl font-semibold text-emerald-600">₹{summary.totalIncome.toLocaleString("en-IN")}</p>
          <p className="text-xs text-slate-400 mt-1">Recurring inflows stable</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-sm text-slate-500">Expense</h3>
          <p className="text-2xl font-semibold text-rose-600">₹{summary.totalExpense.toLocaleString("en-IN")}</p>
          <p className="text-xs text-slate-400 mt-1">Down 6% week over week</p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-sm text-slate-500">Goal progress</h3>
          <p className="text-2xl font-semibold text-indigo-600">{summary.goalProgress}%</p>
          <p className="text-xs text-slate-400 mt-1">₹12.4L of ₹16.3L target</p>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr] items-stretch">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 h-full">
          <AddTransactionForm onAdd={handleAddTransaction} />
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 h-full">
          <FinancialTips />
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2 items-stretch">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 h-full">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Expense Distribution</h3>
          <ExpensePieChart transactions={scopedTransactions} />
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 h-full">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Cashflow Trend</h3>
          <TrendLineChart series={series} />
        </div>
      </section>

      <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Recent transactions</h3>
            <p className="text-sm text-slate-500">Synced every 15 minutes</p>
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {filters.map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                    filter === f.key ? "bg-indigo-600 text-white border-indigo-600" : "border-slate-200 text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400">
              {summary.paid} paid • {summary.pending} pending
            </p>
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 md:mx-0">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-slate-400 uppercase text-xs tracking-wide">
                <th className="px-5 py-2">Category</th>
                <th className="px-5 py-2">Note</th>
                <th className="px-5 py-2">Date</th>
                <th className="px-5 py-2">Status</th>
                <th className="px-5 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(t => (
                <tr key={t._id} className="border-t border-slate-100 last:border-b">
                  <td className="px-5 py-3 font-medium text-slate-700">{t.category}</td>
                  <td className="px-5 py-3 text-slate-500">
                    {t.note || t.title || t.item || "No note added"}
                  </td>
                  <td className="px-5 py-3 text-slate-400">
                    {t.date ? (() => {
                      try {
                        const dateValue = typeof t.date === 'string' ? new Date(t.date) : new Date(t.date);
                        return dateValue.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
                      } catch (e) {
                        return "Invalid date";
                      }
                    })() : "No date"}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${t.status === "paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {t.status === "paid" ? "Paid" : "Pending"}
                    </span>
                    {incoming.length > 0 && (
                      <button
                        onClick={() => onToggleStatus(t._id)}
                        className="ml-2 text-xs text-indigo-600 hover:text-indigo-400"
                      >
                        {t.status === "paid" ? "Mark pending" : "Mark paid"}
                      </button>
                    )}
                  </td>
                  <td className={`px-5 py-3 text-right font-semibold ${t.amount < 0 ? "text-rose-600" : "text-emerald-600"}`}>
                {t.amount < 0 ? "-" : "+"}₹{Math.abs(t.amount)}
                  </td>
                </tr>
              ))}
              {!filteredTransactions.length && (
                <tr>
                  <td colSpan="5" className="px-5 py-6 text-center text-slate-400">No transactions match this filter.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showSharePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur">
          <div className="w-full max-w-5xl mx-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div>
                <p className="text-xs uppercase tracking-[0.5em] text-indigo-200">Share-ready</p>
                <h3 className="text-2xl font-semibold">Insight snapshot</h3>
                <p className="text-sm text-white/70">Charts reflect the selected timeframe ({activeWindow.label}).</p>
              </div>
              <button
                onClick={() => setShowSharePreview(false)}
                className="rounded-full border border-white/30 px-4 py-2 text-sm hover:bg-white/10"
              >
                Close
              </button>
            </div>
            <div className="grid gap-6 md:grid-cols-2 p-6">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="text-sm uppercase tracking-[0.4em] text-indigo-200 mb-3">Spending mix</p>
                <ExpensePieChart transactions={scopedTransactions} />
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {shareCategoryBreakdown.map(item => (
                    <li key={item.category} className="flex justify-between border-b border-white/5 pb-1">
                      <span className="uppercase tracking-wide text-xs text-white/60">{item.category}</span>
                      <span>₹{item.amount.toLocaleString("en-IN")} • {item.pct}%</span>
                    </li>
                  ))}
                  {!shareCategoryBreakdown.length && <li className="text-xs text-white/50">No expenses recorded in this window.</li>}
                </ul>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="text-sm uppercase tracking-[0.4em] text-indigo-200 mb-3">Cashflow trend</p>
                <TrendLineChart series={series} />
                <ul className="mt-4 space-y-2 text-sm text-white/80">
                  {shareSeriesPreview.map(point => (
                    <li key={point.date} className="flex justify-between border-b border-white/5 pb-1">
                      <span className="text-xs uppercase tracking-wide text-white/60">{point.date}</span>
                      <span className="text-emerald-300">+₹{point.income.toLocaleString("en-IN")}</span>
                      <span className="text-rose-300">-₹{point.expense.toLocaleString("en-IN")}</span>
                      <span className={point.net >= 0 ? "text-emerald-200" : "text-rose-200"}>
                        ₹{point.net.toLocaleString("en-IN")}
              </span>
            </li>
          ))}
                  {!shareSeriesPreview.length && <li className="text-xs text-white/50">No time-series data in this window.</li>}
        </ul>
              </div>
            </div>
            <div className="flex justify-between items-center p-6 border-t border-white/10 text-sm text-white/70">
              <span>
                Total transactions analysed: {scopedTransactions.length} • Net balance: ₹{summary.totalBalance.toLocaleString("en-IN")}
              </span>
              <button className="rounded-full bg-white/90 px-5 py-2 text-slate-900 font-semibold hover:bg-white" onClick={() => setShowSharePreview(false)}>
                Copy share link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
