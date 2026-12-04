import React from 'react';
import { ArrowUp, ArrowDown } from 'lucide-react';

// One KPI tile. Every value comes from the backend `stats` object.
export default function StatCard({
  title,
  value,
  icon: Icon,
  iconClass = 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  change = '',
  trend = 'neutral',
  note = '',
}) {
  const showChange = Boolean(change);
  const trendColor =
    trend === 'down' ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400';
  const TrendIcon = trend === 'down' ? ArrowDown : ArrowUp;

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-start gap-3">
      {Icon && (
        <div className={`p-3 rounded-2xl shrink-0 ${iconClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="min-w-0 space-y-0.5">
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">{title}</p>
        <h3 className="text-xl font-extrabold text-slate-800 dark:text-white truncate">{value}</h3>
        {showChange && trend !== 'neutral' ? (
          <p className={`text-[11px] font-semibold flex items-center gap-0.5 ${trendColor}`}>
            <TrendIcon className="w-3 h-3" />
            {String(change).replace(/^[+-]/, '')}
          </p>
        ) : showChange ? (
          <p className="text-[11px] font-semibold text-slate-500">{change}</p>
        ) : null}
        {note && <p className="text-[11px] text-slate-400">{note}</p>}
      </div>
    </div>
  );
}
