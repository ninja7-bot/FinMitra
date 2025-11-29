import React, { useMemo } from "react";

const ExpensePieChart = ({ transactions = [] }) => {
  const categoryData = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      if (t.amount < 0) {
        // Only count expenses (negative amounts)
        const category = t.category || "other";
        map[category] = (map[category] || 0) + Math.abs(t.amount);
      }
    });
    const total = Object.values(map).reduce((sum, val) => sum + val, 0);
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      }));
  }, [transactions]);

  const colors = [
    "bg-indigo-500",
    "bg-rose-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-purple-500",
    "bg-cyan-500",
  ];

  if (categoryData.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-slate-400">
        No expense data available
      </div>
    );
  }

  // Calculate angles for pie chart segments
  let currentAngle = 0;
  const segments = categoryData.map((item, index) => {
    const angle = (item.percentage / 100) * 360;
    const segment = {
      ...item,
      startAngle: currentAngle,
      endAngle: currentAngle + angle,
      color: colors[index % colors.length],
    };
    currentAngle += angle;
    return segment;
  });

  // Color mapping for SVG fill
  const fillColors = [
    "#6366f1", // indigo-500
    "#ef4444", // rose-500
    "#10b981", // emerald-500
    "#f59e0b", // amber-500
    "#a855f7", // purple-500
    "#06b6d4", // cyan-500
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center py-2">
        <div className="relative" style={{ width: "200px", height: "200px" }}>
          <svg 
            viewBox="0 0 100 100" 
            style={{ 
              width: "100%", 
              height: "100%",
              transform: "rotate(-90deg)",
              transformOrigin: "center"
            }}
          >
            {segments.map((segment, index) => {
              const startAngleRad = (segment.startAngle * Math.PI) / 180;
              const endAngleRad = (segment.endAngle * Math.PI) / 180;
              const largeArcFlag = segment.endAngle - segment.startAngle > 180 ? 1 : 0;

              const x1 = 50 + 50 * Math.cos(startAngleRad);
              const y1 = 50 + 50 * Math.sin(startAngleRad);
              const x2 = 50 + 50 * Math.cos(endAngleRad);
              const y2 = 50 + 50 * Math.sin(endAngleRad);

              return (
                <path
                  key={index}
                  d={`M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                  fill={fillColors[index % fillColors.length]}
                  opacity="0.85"
                  stroke="white"
                  strokeWidth="0.5"
                />
              );
            })}
          </svg>
        </div>
      </div>

      <div className="space-y-2 text-xs border-t border-slate-100 pt-4">
        <h4 className="text-sm font-semibold text-slate-700 mb-2">Category Breakdown</h4>
        {categoryData.map((item, index) => (
          <div key={item.category} className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: fillColors[index % fillColors.length] }}
              />
              <span className="text-slate-600 capitalize font-medium">{item.category}</span>
            </div>
            <div className="text-right">
              <span className="font-semibold text-slate-700">
                ₹{item.amount.toLocaleString("en-IN")}
              </span>
              <span className="text-slate-400 ml-2">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExpensePieChart;
