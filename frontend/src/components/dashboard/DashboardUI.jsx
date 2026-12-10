import React from 'react';
import { Calendar, RefreshCw, ArrowUp, ArrowDown } from 'lucide-react';

export const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-300',
  teal: 'bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-300',
};

export const cardClass = 'bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm';

export const STATUS_STYLE = {
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  paid: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  preparing: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  pending: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  new: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
  served: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
  ready: 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300',
  refunded: 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300',
  cancelled: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
};

export const statusClass = (status) => STATUS_STYLE[String(status || '').toLowerCase()] || 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300';

// "ETB 1,234.50" (the currency comes from the server)
export const makeFormatAmount = (currency = 'ETB') => (value) =>
  `${currency} ${(Number(value) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// 1250 -> "1.3K", 437.67 -> "438"
export const compactNumber = (value) =>
  value >= 1000 ? `${Math.round((value / 1000) * 10) / 10}K` : String(Math.round(Number(value) || 0));

// "System Admin" is an account name, not a person: greet with the fallback instead.
const GENERIC_FIRST_NAMES = ['system'];

export const firstNameOf = (user, fallback = 'there') => {
  const first = String(user?.name || user?.fullName || '').trim().split(/\s+/)[0] || '';
  if (!first || GENERIC_FIRST_NAMES.includes(first.toLowerCase())) return fallback;
  return first;
};

export const isUrl = (value) => typeof value === 'string' && /^(https?:\/\/|\/)/.test(value);

export function ViewAll({ onClick, label = 'View All', accentClass = 'text-emerald-600 dark:text-emerald-400' }) {
  return (
    <button type="button" onClick={onClick} className={`text-sm font-bold hover:underline cursor-pointer ${accentClass}`}>
      {label}
    </button>
  );
}

// invertTrend: for numbers where "up" is bad (for example refunds).
// The text drops below the icon when the card is too narrow, so nothing is cut off.
export function StatCard({ icon: Icon, tone, label, value, change, trend, note, invertTrend = false }) {
  const up = trend === 'up';
  const down = trend === 'down';
  const good = invertTrend ? down : up;
  const bad = invertTrend ? up : down;
  return (
    <div className={`${cardClass} p-4 flex flex-wrap items-center gap-x-3 gap-y-2`}>
      <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
        <Icon size={20} />
      </span>
      <div className="flex-1 min-w-[7.5rem]">
        <p className="text-sm text-gray-500 dark:text-slate-400 leading-tight">{label}</p>
        <p className="text-xl font-black text-gray-900 dark:text-white break-words">{value}</p>
        {change ? (
          <p className={`text-sm font-bold flex items-center gap-1 ${good ? 'text-emerald-600' : bad ? 'text-rose-600' : 'text-gray-500'}`}>
            {up && <ArrowUp size={14} />}
            {down && <ArrowDown size={14} />}
            {change}
          </p>
        ) : null}
        {note ? <p className="text-xs text-gray-500 dark:text-slate-400">{note}</p> : null}
      </div>
    </div>
  );
}

export function DashboardHeader({ title, subtitle, onRefresh }) {
  const today = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div>
        <h1 className="text-2xl font-black">
          {title} <span aria-hidden="true">👋</span>
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{subtitle}</p>
      </div>
      <div className="flex items-center gap-2">
        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh the dashboard"
            className={`${cardClass} p-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer`}
          >
            <RefreshCw size={16} />
          </button>
        )}
        <div className={`${cardClass} px-4 py-2.5 flex items-center gap-2 text-sm font-bold`}>
          {today} <Calendar size={16} className="text-gray-500" />
        </div>
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-center justify-between gap-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
      <span>{message}</span>
      <button type="button" onClick={onRetry} className="font-bold underline cursor-pointer">
        Retry
      </button>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${cardClass} p-4 h-28 animate-pulse`} />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${cardClass} h-72 animate-pulse`} />
        ))}
      </div>
    </div>
  );
}

export function EmptyNote({ children }) {
  return <p className="text-sm text-gray-500 dark:text-slate-400 py-10 text-center">{children}</p>;
}