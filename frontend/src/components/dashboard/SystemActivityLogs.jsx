import React from 'react';
import { UserPlus, ShoppingBag, CreditCard, AlertTriangle, Info } from 'lucide-react';

const TYPE_STYLES = {
  user: { icon: UserPlus, cls: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400' },
  order: { icon: ShoppingBag, cls: 'bg-sky-50 text-sky-600 dark:bg-sky-950/50 dark:text-sky-400' },
  payment: { icon: CreditCard, cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' },
  alert: { icon: AlertTriangle, cls: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400' },
  info: { icon: Info, cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
};

// `logs` is backend `systemActivity`: [{ title, desc, time, type }]
export default function SystemActivityLogs({ logs = [] }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-3">System Activity</h3>
      {logs.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">No activity recorded yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {logs.map((log, i) => {
            const style = TYPE_STYLES[log.type] || TYPE_STYLES.info;
            const Icon = style.icon;
            return (
              <div key={`${log.title}-${i}`} className="flex items-start gap-3 min-w-0">
                <span className={`p-2.5 rounded-xl shrink-0 ${style.cls}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{log.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{log.desc}</p>
                  <p className="text-[11px] text-slate-400">{log.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
