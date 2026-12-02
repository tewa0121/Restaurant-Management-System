import React from 'react';
import { AlertCircle, Crown, Loader2 } from 'lucide-react';

export const minutesLabel = (n) => {
  if (n === null || n === undefined) return '-';
  const m = Math.round(Number(n));
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
};

export const timeLabel = (value) => {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime())
    ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';
};

export const orderPlace = (order) =>
  order.tables && order.tables.length
    ? `Table ${order.tables.join(', ')}`
    : order.type === 'delivery'
      ? 'Delivery'
      : 'Pickup';

export function PageShell({ icon: Icon, title, subtitle, badge, actions, children }) {
  return (
    <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-4 border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            {Icon && <Icon className="w-6 h-6 text-emerald-600" />} {title}
          </h1>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {badge}
          {actions}
        </div>
      </div>
      {children}
    </div>
  );
}

export function ErrorBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl p-3">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span className="flex-1">{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="underline cursor-pointer">
          Hide
        </button>
      )}
    </div>
  );
}

export function Loading({ text = 'Loading…' }) {
  return (
    <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <Loader2 className="w-4 h-4 animate-spin" /> {text}
    </p>
  );
}

export function Empty({ text }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
      {text}
    </div>
  );
}

export function VipBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 text-[10px] font-black">
      <Crown className="w-3 h-3" /> VIP
    </span>
  );
}

// Top of every order ticket
export function TicketHeader({ order, rightText }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center gap-2">
        <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">{order.orderNumber}</span>
        <div className="flex items-center gap-1.5">
          {order.isVip && <VipBadge />}
          {order.delayed && (
            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400 text-[10px] font-bold">
              Delayed
            </span>
          )}
        </div>
      </div>
      <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
        <span>{orderPlace(order)}</span>
        {rightText && <span className="text-slate-400 font-medium">{rightText}</span>}
      </div>
      {order.customerName && (
        <div className="text-[10px] text-slate-400">{order.customerName}</div>
      )}
    </div>
  );
}

export const btnPrimary =
  'w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer';
export const card =
  'bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';