// // src/pages/kitchen/StockAlerts.jsx - ingredients that are low or finished
// import React from 'react';
// import { AlertTriangle, PackageCheck, RefreshCw } from 'lucide-react';



// export default function StockAlerts() {
//   // const { data, loading, error, setError, reload } = useKitchenData(() => kitchenApi.stockAlerts(), { interval: 20000 });


//   return (
//     <PageShell
//       icon={AlertTriangle}
//       title="Stock Alerts"
//       subtitle="Tell the manager to order these ingredients."
//       badge={
//         <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400 text-xs font-bold">
//           {list.length} alert{list.length === 1 ? '' : 's'}
//         </span>
//       }
//       actions={
//         <button type="button" onClick={reload} className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
//           <RefreshCw className="w-3.5 h-3.5" /> Refresh
//         </button>
//       }
//     >
//       <ErrorBanner message={error} onClose={() => setError('')} />
//       {loading && !data ? (
//         <Loading />
//       ) : list.length === 0 ? (
//         <div className={`${card} flex items-center gap-3 text-sm text-emerald-700 dark:text-emerald-400`}>
//           <PackageCheck className="w-5 h-5" /> Every ingredient is above its minimum level.
//         </div>
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           {list.map((i) => (
//             <div key={i.id} className={`${card} space-y-2`}>
//               <div className="flex justify-between items-center">
//                 <span className="font-bold text-sm text-slate-800 dark:text-slate-100">{i.name}</span>
//                 <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STOCK_STYLE[i.status]}`}>{STOCK_LABEL[i.status]}</span>
//               </div>
//               <p className="text-xs text-slate-500 dark:text-slate-400">
//                 {i.stock} {i.unit} left · minimum {i.min} {i.unit}
//               </p>
//               {i.reserved > 0 && (
//                 <p className="text-[11px] text-amber-600">{i.reserved} {i.unit} is already promised to waiting orders.</p>
//               )}
//             </div>
//           ))}
//         </div>
//       )}
//     </PageShell>
//   );
// }



// src/pages/kitchen/StockAlerts.jsx - ingredients that are low or finished
import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, PackageCheck, RefreshCw } from 'lucide-react';
import apiService from '../../services/api';
import { PageShell, ErrorBanner, Loading, Empty, card } from '../../components/kitchen/KitchenUi';
import { STOCK_STYLE, STOCK_LABEL } from './Ingredients';

export default function StockAlerts() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setData(await apiService.getKitchenStockAlerts());
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load data.');
    }
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, [load]);
  const loading = data === null;
  const reload = load;
  const list = data || [];

  return (
    <PageShell
      icon={AlertTriangle}
      title="Stock Alerts"
      subtitle="Tell the manager to order these ingredients."
      badge={
        <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400 text-xs font-bold">
          {list.length} alert{list.length === 1 ? '' : 's'}
        </span>
      }
      actions={
        <button type="button" onClick={reload} className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      }
    >
      <ErrorBanner message={error} onClose={() => setError('')} />
      {loading && !data ? (
        <Loading />
      ) : list.length === 0 ? (
        <div className={`${card} flex items-center gap-3 text-sm text-emerald-700 dark:text-emerald-400`}>
          <PackageCheck className="w-5 h-5" /> Every ingredient is above its minimum level.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((i) => (
            <div key={i.id} className={`${card} space-y-2`}>
              <div className="flex justify-between items-center">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-100">{i.name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STOCK_STYLE[i.status]}`}>{STOCK_LABEL[i.status]}</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {i.stock} {i.unit} left · minimum {i.min} {i.unit}
              </p>
              {i.reserved > 0 && (
                <p className="text-[11px] text-amber-600">{i.reserved} {i.unit} is already promised to waiting orders.</p>
              )}
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}