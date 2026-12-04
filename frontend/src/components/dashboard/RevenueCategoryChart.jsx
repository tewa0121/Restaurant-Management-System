import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

// `data` is backend `revenueByCategory`: [{ name, amount, value (percent), fill }]
export default function RevenueCategoryChart({ data = [], total = '', period = '' }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-3">Revenue by Category</h3>
      {data.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-xs text-slate-400">
          No category sales in this period yet.
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="relative w-40 h-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="amount" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={2} stroke="none">
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
              <span className="text-xs font-extrabold text-slate-800 dark:text-white leading-tight">{total}</span>
              <span className="text-[10px] text-slate-400">{period || 'Total Revenue'}</span>
            </div>
          </div>
          <ul className="flex-1 min-w-0 space-y-2">
            {data.map((entry) => (
              <li key={entry.name} className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 min-w-0 text-slate-600 dark:text-slate-300">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: entry.fill }} />
                  <span className="truncate">{entry.name}</span>
                </span>
                <span className="font-semibold text-slate-800 dark:text-white">{entry.value}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
