import React, { useMemo } from "react";

const TrendLineChart = ({ series = [] }) => {
  const chartData = useMemo(() => {
    if (!series || series.length === 0) return null;
    
    const maxValue = Math.max(
      ...series.map(s => Math.max(s.income || 0, s.expense || 0, Math.abs(s.net || 0)))
    );
    
    return {
      maxValue: maxValue || 1,
      points: series.map(s => ({
        ...s,
        incomeHeight: ((s.income || 0) / maxValue) * 100,
        expenseHeight: ((s.expense || 0) / maxValue) * 100,
        netHeight: ((Math.abs(s.net || 0)) / maxValue) * 100,
      }))
    };
  }, [series]);

  if (!chartData || chartData.points.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-sm text-slate-400">
        No trend data available
      </div>
    );
  }

  const maxBarHeight = 120;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-2 h-40 pb-4 border-b border-slate-100">
        {chartData.points.map((point, index) => {
          const dateStr = point.date 
            ? (typeof point.date === 'string' 
                ? point.date.slice(5) 
                : new Date(point.date).toISOString().slice(5, 10)) 
            : 'N/A';
          
          return (
            <div key={index} className="flex-1 flex flex-col items-center gap-1">
              <div className="relative w-full flex items-end justify-center gap-0.5" style={{ height: `${maxBarHeight}px` }}>
                {/* Income bar */}
                {point.income > 0 && (
                  <div
                    className="bg-emerald-500 rounded-t w-full"
                    style={{
                      height: `${(point.incomeHeight * maxBarHeight) / 100}px`,
                      minHeight: point.income > 0 ? '2px' : '0',
                    }}
                    title={`Income: ₹${point.income}`}
                  />
                )}
                {/* Expense bar */}
                {point.expense > 0 && (
                  <div
                    className="bg-rose-500 rounded-t w-full"
                    style={{
                      height: `${(point.expenseHeight * maxBarHeight) / 100}px`,
                      minHeight: point.expense > 0 ? '2px' : '0',
                    }}
                    title={`Expense: ₹${point.expense}`}
                  />
                )}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 text-center">{dateStr}</span>
            </div>
          );
        })}
      </div>
      
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-3 h-3 rounded bg-emerald-500"></div>
          <span className="text-slate-600">Income</span>
          <div className="w-3 h-3 rounded bg-rose-500 ml-3"></div>
          <span className="text-slate-600">Expense</span>
        </div>
        {chartData.points.map((point, k) => {
          const dateStr = point.date 
            ? (typeof point.date === 'string' 
                ? point.date.slice(5) 
                : new Date(point.date).toISOString().slice(5, 10)) 
            : 'N/A';
          return (
            <div key={k} className="flex justify-between items-center bg-slate-50 p-2 rounded text-[11px]">
              <span className="text-slate-600 font-medium">{dateStr}</span>
              <div className="flex gap-3">
                <span className="text-emerald-600 font-semibold">₹{point.income || 0}</span>
                <span className="text-rose-600 font-semibold">₹{point.expense || 0}</span>
                <span className={`font-semibold ${point.net >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                  ₹{point.net || 0}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TrendLineChart;
