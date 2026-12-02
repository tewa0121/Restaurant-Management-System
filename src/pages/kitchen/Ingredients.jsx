// // src/pages/kitchen/Ingredients.jsx - stock the kitchen can see (editing stock is done in Inventory)
// import React, { useMemo, useState } from 'react';
// import { UtensilsCrossed, Search } from 'lucide-react';

// import { PageShell, ErrorBanner, Loading, Empty, card } from '../../components/kitchen/KitchenUi';

// export const STOCK_STYLE = {
//   ok: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
//   low: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
//   out: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400',
// };
// export const STOCK_LABEL = { ok: 'In stock', low: 'Low', out: 'Out of stock' };

// export default function Ingredients() {
//   const { data, loading, error, setError } = useKitchenData(() => kitchenApi.ingredients(), { interval: 20000 });
//   const [search, setSearch] = useState('');

//   const list = useMemo(() => {
//     const q = search.trim().toLowerCase();
//     return (data || []).filter((i) => !q || i.name.toLowerCase().includes(q));
//   }, [data, search]);

//   return (
//     <PageShell
//       icon={UtensilsCrossed}
//       title="Ingredients"
//       subtitle="Stock level of every ingredient. Stock is taken automatically when cooking starts."
//       actions={
//         <div className="relative">
//           <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
//           <input
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search ingredient…"
//             className="pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:border-emerald-600"
//           />
//         </div>
//       }
//     >
//       <ErrorBanner message={error} onClose={() => setError('')} />
//       {loading && !data ? (
//         <Loading />
//       ) : list.length === 0 ? (
//         <Empty text="No ingredients found. An admin or manager adds them in Inventory." />
//       ) : (
//         <div className={`${card} !p-0 overflow-x-auto`}>
//           <table className="w-full text-xs">
//             <thead>
//               <tr className="text-left text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
//                 <th className="p-3">Ingredient</th>
//                 <th className="p-3">In stock</th>
//                 <th className="p-3">Minimum</th>
//                 <th className="p-3">Promised to waiting orders</th>
//                 <th className="p-3">Level</th>
//                 <th className="p-3">Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {list.map((i) => {
//                 const target = i.max || Math.max(i.min * 3, i.stock, 1);
//                 const pct = Math.max(0, Math.min(100, (i.stock / target) * 100));
//                 return (
//                   <tr key={i.id} className="border-b border-slate-50 dark:border-slate-800/60">
//                     <td className="p-3 font-bold text-slate-800 dark:text-slate-100">{i.name}</td>
//                     <td className="p-3">{i.stock} {i.unit}</td>
//                     <td className="p-3 text-slate-500">{i.min} {i.unit}</td>
//                     <td className="p-3 text-slate-500">{i.reserved > 0 ? `${i.reserved} ${i.unit}` : '-'}</td>
//                     <td className="p-3 w-40">
//                       <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
//                         <div className={`h-full ${i.status === 'ok' ? 'bg-emerald-500' : i.status === 'low' ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }} />
//                       </div>
//                     </td>
//                     <td className="p-3">
//                       <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STOCK_STYLE[i.status]}`}>{STOCK_LABEL[i.status]}</span>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}
//     </PageShell>
//   );
// }


// src/pages/kitchen/Ingredients.jsx - stock the kitchen can see (editing stock is done in Inventory)
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { UtensilsCrossed, Search } from 'lucide-react';
import apiService from '../../services/api';
import { PageShell, ErrorBanner, Loading, Empty, card } from '../../components/kitchen/KitchenUi';

export const STOCK_STYLE = {
  ok: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  low: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400',
  out: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400',
};
export const STOCK_LABEL = { ok: 'In stock', low: 'Low', out: 'Out of stock' };

export default function Ingredients() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setData(await apiService.getKitchenIngredients());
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
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data || []).filter((i) => !q || i.name.toLowerCase().includes(q));
  }, [data, search]);

  return (
    <PageShell
      icon={UtensilsCrossed}
      title="Ingredients"
      subtitle="Stock level of every ingredient. Stock is taken automatically when cooking starts."
      actions={
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ingredient…"
            className="pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:border-emerald-600"
          />
        </div>
      }
    >
      <ErrorBanner message={error} onClose={() => setError('')} />
      {loading && !data ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty text="No ingredients found. An admin or manager adds them in Inventory." />
      ) : (
        <div className={`${card} !p-0 overflow-x-auto`}>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="p-3">Ingredient</th>
                <th className="p-3">In stock</th>
                <th className="p-3">Minimum</th>
                <th className="p-3">Promised to waiting orders</th>
                <th className="p-3">Level</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((i) => {
                const target = i.max || Math.max(i.min * 3, i.stock, 1);
                const pct = Math.max(0, Math.min(100, (i.stock / target) * 100));
                return (
                  <tr key={i.id} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="p-3 font-bold text-slate-800 dark:text-slate-100">{i.name}</td>
                    <td className="p-3">{i.stock} {i.unit}</td>
                    <td className="p-3 text-slate-500">{i.min} {i.unit}</td>
                    <td className="p-3 text-slate-500">{i.reserved > 0 ? `${i.reserved} ${i.unit}` : '-'}</td>
                    <td className="p-3 w-40">
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full ${i.status === 'ok' ? 'bg-emerald-500' : i.status === 'low' ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STOCK_STYLE[i.status]}`}>{STOCK_LABEL[i.status]}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </PageShell>
  );
}