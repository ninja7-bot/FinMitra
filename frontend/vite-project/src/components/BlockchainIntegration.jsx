import React, { useMemo, useState } from "react";

const holdings = [
  { symbol: "SOL", name: "Solana", price: 156.24, amount: 42.5, change: 3.2 },
  { symbol: "BTC", name: "Bitcoin", price: 63210.88, amount: 0.58, change: -1.1 },
  { symbol: "ETH", name: "Ethereum", price: 3120.34, amount: 6.8, change: 0.7 },
  { symbol: "USDC", name: "USD Coin", price: 1, amount: 2800, change: 0.0 },
];

const watchlist = [
  { symbol: "SOL", trend: "+6.4% weekly", status: "Hot" },
  { symbol: "PYTH", trend: "+14.1% monthly", status: "Watched" },
  { symbol: "JUP", trend: "-2.3% today", status: "Rebalancing" },
];

const BlockchainIntegration = () => {
  const [form, setForm] = useState({
    token: "SOL",
    amount: "",
    address: "",
  });
  const [demoTransfers, setDemoTransfers] = useState([
    { id: 1, token: "SOL", amount: 2.5, status: "Confirmed", to: "Demo vault" },
    { id: 2, token: "USDC", amount: 150, status: "Queued", to: "Yield account" },
  ]);

  const portfolioValue = useMemo(
    () =>
      holdings.reduce(
        (sum, asset) => sum + asset.price * asset.amount,
        0
      ),
    []
  );

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const submitDemoTransfer = (e) => {
    e.preventDefault();
    if (!form.amount || !form.address) return;

    const newTx = {
      id: Date.now(),
      token: form.token,
      amount: Number(form.amount),
      status: "Queued",
      to: form.address,
    };

    setDemoTransfers((prev) => [newTx, ...prev].slice(0, 5));
    setForm({ token: form.token, amount: "", address: "" });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-purple-600 via-indigo-600 to-slate-900 text-white p-6 shadow-xl border border-white/10">
        <p className="text-xs uppercase tracking-[0.5em] text-white/70">
          Wallet balance
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mt-2">
          <div>
            <h3 className="text-4xl font-semibold">
              ${portfolioValue.toLocaleString("en-US", { maximumFractionDigits: 2 })}
            </h3>
            <p className="text-sm text-white/70 mt-1">
              Aggregated across connected Solana wallets
            </p>
          </div>
          <div className="flex gap-2">
            <button className="rounded-full bg-white text-slate-900 px-4 py-2 text-sm font-semibold shadow-lg">
              Sync wallet
            </button>
            <button className="rounded-full border border-white/40 px-4 py-2 text-sm text-white/80 hover:border-white/70">
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-lg font-semibold text-slate-900">On-chain holdings</h4>
              <p className="text-xs text-slate-500">Live mark-to-market snapshot</p>
            </div>
            <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
              +4.1% today
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-2 text-left">Asset</th>
                  <th className="py-2 text-right">Price</th>
                  <th className="py-2 text-right">Holdings</th>
                  <th className="py-2 text-right">Value</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((asset) => (
                  <tr key={asset.symbol} className="border-t border-slate-100">
                    <td className="py-3 font-semibold text-slate-700">
                      {asset.symbol}
                      <span className="ml-2 text-xs text-slate-400">{asset.name}</span>
                    </td>
                    <td className="py-3 text-right text-slate-600">
                      ${asset.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                      <span
                        className={`ml-2 text-xs font-semibold ${
                          asset.change >= 0 ? "text-emerald-500" : "text-rose-500"
                        }`}
                      >
                        {asset.change >= 0 ? "+" : ""}
                        {asset.change}%
                      </span>
                    </td>
                    <td className="py-3 text-right text-slate-600">
                      {asset.amount}{" "}
                      <span className="text-xs text-slate-400">{asset.symbol}</span>
                    </td>
                    <td className="py-3 text-right font-semibold text-slate-900">
                      $
                      {(asset.price * asset.amount).toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
            <h4 className="text-sm font-semibold text-slate-900 mb-3">Watchlist</h4>
            <div className="space-y-3">
              {watchlist.map((token) => (
                <div
                  key={token.symbol}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3"
                >
                  <div>
                    <p className="text-slate-800 font-semibold">{token.symbol}</p>
                    <p className="text-xs text-slate-500">{token.trend}</p>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-slate-50 text-slate-600 border border-slate-100">
                    {token.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
            <h4 className="text-sm font-semibold text-slate-900 mb-3">Demo transfer</h4>
            <form onSubmit={submitDemoTransfer} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-[0.3em]">
                    Asset
                  </label>
                  <select
                    name="token"
                    value={form.token}
                    onChange={handleChange}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {holdings.map((asset) => (
                      <option key={asset.symbol} value={asset.symbol}>
                        {asset.symbol}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-slate-500 uppercase tracking-[0.3em]">
                    Amount
                  </label>
                  <input
                    name="amount"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="e.g. 1.25"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-500 uppercase tracking-[0.3em]">
                  Destination
                </label>
                <input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Demo wallet / squad treasury"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <button className="w-full rounded-xl bg-indigo-600 text-white py-2 font-semibold hover:bg-indigo-500 transition">
                Simulate transfer
              </button>
            </form>

            <div className="mt-4 space-y-2">
              <p className="text-xs text-slate-500 uppercase tracking-[0.3em] mb-1">
                Recent simulations
              </p>
              {demoTransfers.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-800">
                      {tx.amount} {tx.token}
                    </p>
                    <p className="text-xs text-slate-500">→ {tx.to}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full ${
                      tx.status === "Confirmed"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BlockchainIntegration;

