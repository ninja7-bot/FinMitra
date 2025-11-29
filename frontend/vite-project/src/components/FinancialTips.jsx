import React from "react";

const defaultTips = [
  {
    title: "Tag every spend",
    desc: "Label bills, subscriptions, and card swipes so end-of-month reviews are effortless."
  },
  {
    title: "Auto-pay essentials",
    desc: "Automate rent, SIPs, and EMIs to avoid late fees and mental clutter."
  },
  {
    title: "Weekly cash check-in",
    desc: "Review inflows vs outflows every Sunday to stay on track without surprises."
  },
  {
    title: "Create a buffer",
    desc: "Keep one month of expenses liquid so you can handle spikes without panic."
  }
];

export default function FinancialTips() {
  return (
    <div className="p-4 bg-white rounded-xl shadow-sm text-xs h-full flex flex-col">
      <div>
        <h3 className="font-semibold text-slate-700">Money habits that work</h3>
        <p className="text-[11px] text-slate-500 mt-1">
          Small rituals that keep cashflow predictable and stress-free.
        </p>
      </div>
      <ul className="space-y-2 mt-3 flex-1">
        {defaultTips.map((tip) => (
          <li key={tip.title} className="border-l-2 border-emerald-400 pl-3">
            <span className="font-semibold text-slate-800">{tip.title}</span>
            <p className="text-slate-600 text-[11px] mt-0.5">{tip.desc}</p>
          </li>
        ))}
      </ul>
      <div className="pt-3 mt-3 border-t border-slate-100 text-[10px] text-slate-400">
        Need structure? Turn these into weekly reminders in your calendar.
      </div>
    </div>
  );
}
