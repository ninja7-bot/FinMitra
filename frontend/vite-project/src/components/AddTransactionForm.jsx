import React, { useState } from "react";

const categories = ["food", "travel", "rent", "entertainment", "salary", "investments", "wellness", "other"];
const statuses = ["pending", "paid"];

const AddTransactionForm = ({ onAdd }) => {
  // Set default date to today in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [form, setForm] = useState({
    amount: "",
    type: "expense",
    category: "food",
    status: "pending",
    note: "",
    date: getTodayDate()
  });

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = e => {
    e.preventDefault();
    const amt = parseFloat(form.amount);
    if (isNaN(amt) || amt <= 0) {
      alert("Please enter a valid amount greater than 0");
      return;
    }

    if (!form.date) {
      alert("Please select a date");
      return;
    }

    onAdd({
      amount: form.type === "expense" ? -Math.abs(amt) : Math.abs(amt),
      type: form.type,
      category: form.category,
      status: form.status,
      note: form.note,
      date: form.date
    });

    setForm({ amount: "", type: "expense", category: "food", status: "pending", note: "", date: getTodayDate() });
  };

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <input
        name="amount"
        value={form.amount}
        onChange={handleChange}
        className="border border-slate-200 px-3 py-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
        placeholder="Amount ₹"
      />
      <div className="grid grid-cols-2 gap-2">
        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className="border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="border border-slate-200 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {statuses.map(s => (
            <option key={s} value={s}>{s === "paid" ? "Paid" : "Pending"}</option>
          ))}
        </select>
      </div>
      <select
        name="category"
        value={form.category}
        onChange={handleChange}
        className="border border-slate-200 px-3 py-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        {categories.map(cat => (
          <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
        ))}
      </select>
      <input
        name="note"
        value={form.note}
        onChange={handleChange}
        className="border border-slate-200 px-3 py-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
        placeholder="Note"
      />
      <input
        type="date"
        name="date"
        value={form.date}
        onChange={handleChange}
        className="border border-slate-200 px-3 py-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-emerald-500"
        required
      />
      <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded w-full font-medium transition">
        Add transaction
      </button>
    </form>
  );
};

export default AddTransactionForm;
