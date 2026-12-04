import React from 'react';
import Badge from '../common/Badge';
import { formatMoney, getInitials } from '../../utils/formatters';

// `orders` is backend `recentOrders`: [{ id, customer, table, items, amount, status, time }]
export default function RecentOrdersTable({ orders = [], currency = '', onViewAll }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Recent Orders</h3>
        {onViewAll && (
          <button type="button" onClick={onViewAll} className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
            View All
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="text-slate-400 border-b border-slate-100 dark:border-slate-700">
              {['Order ID', 'Customer', 'Table', 'Items', 'Amount', 'Status', 'Time'].map((h) => (
                <th key={h} className="pb-2 pr-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">No orders yet.</td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-3 font-bold text-indigo-600">#{String(o.id).replace(/^#/, '')}</td>
                  <td className="py-3 pr-3">
                    <span className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-[10px] font-bold text-slate-600 dark:text-slate-200 flex items-center justify-center">
                        {getInitials(o.customer)}
                      </span>
                      <span className="font-medium text-slate-800 dark:text-white">{o.customer}</span>
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{o.table}</td>
                  <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">{o.items} items</td>
                  <td className="py-3 pr-3 font-bold text-slate-800 dark:text-white">{formatMoney(o.amount, currency)}</td>
                  <td className="py-3 pr-3"><Badge status={o.status} size="sm" /></td>
                  <td className="py-3 text-slate-500">{o.time}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
