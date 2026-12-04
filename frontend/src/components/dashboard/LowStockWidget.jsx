import React from 'react';
import { Package } from 'lucide-react';
import { resolveImageSrc } from '../../utils/menuImages';

// `items` is backend `inventoryAlerts`: [{ item, status, quantity, icon }]
export default function LowStockWidget({ items = [], onViewAll }) {
  return (
    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">Inventory Alerts</h3>
        {onViewAll && (
          <button type="button" onClick={onViewAll} className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer">
            View All
          </button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-slate-400 py-6 text-center">All stock levels are healthy.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-700/50">
          {items.map((it) => (
            <li key={it.item} className="flex items-center gap-3 py-2.5">
              {it.icon ? (
                <img src={resolveImageSrc({ image_url: it.icon })} alt="" className="w-9 h-9 rounded-full object-cover bg-slate-100" />
              ) : (
                <span className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-950/40 flex items-center justify-center">
                  <Package className="w-4 h-4 text-rose-500" />
                </span>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">{it.item}</p>
                <p className="text-[11px] text-rose-500">{it.status}</p>
              </div>
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap">{it.quantity}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
