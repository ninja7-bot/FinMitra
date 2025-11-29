import React, { useMemo, useState } from "react";

const starterPrompts = [
  "Where am I overspending this month?",
  "How can I improve my savings rate?",
  "Give me a 3-step plan to optimise my finances.",
];

const AIAdvisor = ({ transactions = [] }) => {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm your FinMitra wealth copilot. Ask me anything about your spend, savings, or goals.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sanitizedTransactions = useMemo(
    () =>
      transactions.slice(0, 50).map((tx) => ({
        title: tx.title || tx.note || "Transaction",
        amount: Number(tx.amount) || 0,
        category: tx.category || "General",
        status: tx.status || "pending",
        date: tx.date || "",
        type: tx.type || (tx.amount >= 0 ? "income" : "expense"),
      })),
    [transactions]
  );

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    setError("");
    const userMessage = { role: "user", text: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text.trim(),
          transactions: sanitizedTransactions,
        }),
      });

      if (!response.ok) {
        throw new Error("AI service unavailable");
      }

      const data = await response.json();
      const answer = data.answer || "I couldn't generate insights right now.";
      setMessages((prev) => [...prev, { role: "assistant", text: answer }]);
    } catch (err) {
      console.error(err);
      setError("AI service is unavailable at the moment. Please try again shortly.");
      // remove user message if failed
      setMessages((prev) => prev.filter((msg, idx) => idx !== prev.length - 1));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const text = input.trim();
    setInput("");
    sendMessage(text);
  };

  const handlePromptClick = (prompt) => {
    if (loading) return;
    sendMessage(prompt);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white via-slate-50 to-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-2 text-xs text-slate-500 mb-3">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handlePromptClick(prompt)}
              className="rounded-full border border-indigo-100 bg-indigo-50/60 px-3 py-1 text-indigo-700 hover:bg-indigo-100 transition"
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="h-72 overflow-y-auto space-y-3 pr-2">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-2xl px-4 py-3 text-sm ${
                msg.role === "assistant"
                  ? "bg-slate-900 text-white shadow-inner"
                  : "bg-slate-100 text-slate-800 self-end ml-auto"
              }`}
            >
              {msg.text}
            </div>
          ))}
          {loading && (
            <div className="text-sm text-slate-500">FinMitra is thinking...</div>
          )}
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your spending, savings, or goals..."
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAdvisor;

