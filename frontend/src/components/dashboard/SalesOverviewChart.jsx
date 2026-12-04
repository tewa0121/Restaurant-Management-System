import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { formatMoney } from '../../utils/formatters';

// `data` is backend `salesOverview`: [{ name: 'Mon', date, sales }]
export default function SalesOverviewChart({ data = [], currency = '', periodLabel = 'Last 7 days' }) {
  const hasSales = data.some((d) => Number(d.sales) > 0);

  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Sales Overview</h3>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
          {periodLabel}
        </span>
      </div>
      <div className="h-56">
        {!hasSales ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400">
            No sales recorded in this period yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <defs>
                <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.6} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={48} />
              <Tooltip
                formatter={(v) => [formatMoney(v, currency), 'Sales']}
                labelFormatter={(label, items) => items?.[0]?.payload?.date || label}
                contentStyle={{ borderRadius: 12, fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="sales"
                stroke="#6366F1"
                strokeWidth={2}
                fill="url(#salesFill)"
                dot={{ r: 3, fill: '#6366F1' }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
