// // src/pages/kitchen/KitchenReports.jsx - orders cooked per day and the most cooked dishes
// import React, { useState } from 'react';
// import { FileText } from 'lucide-react';
// import kitchenApi from '../../services/kitchenApi';
// import useKitchenData from '../../hooks/useKitchenData';
// // import { PageShell, ErrorBanner, Loading, Empty, card, minutesLabel } from '../../components/kitchen/KitchenUi';

// export default function KitchenReports() {
  
//   // const { data, loading, error, setError } = useKitchenData(() => kitchenApi.performance(days), { interval: 0, deps: [days] });

//   return (
//     <PageShell
//       icon={FileText}
//       title="Kitchen Reports"
//       subtitle="What the kitchen cooked."
//       actions={
//         <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
//           <option value={7}>Last 7 days</option>
//           <option value={14}>Last 14 days</option>
//           <option value={30}>Last 30 days</option>
//         </select>
//       }
//     >
//       <ErrorBanner message={error} onClose={() => setError('')} />
//       {loading && !data ? (
//         <Loading />
//       ) : !data || data.daily.length === 0 ? (
//         <Empty text="No cooked orders in this period yet." />
//       ) : (
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//           <div className={`${card} !p-0 overflow-x-auto lg:col-span-2`}>
//             <table className="w-full text-xs">
//               <thead>
//                 <tr className="text-left text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
//                   <th className="p-3">Day</th>
//                   <th className="p-3">Orders cooked</th>
//                   <th className="p-3">Average cooking</th>
//                   <th className="p-3">Average wait before cooking</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {data.daily.map((d) => (
//                   <tr key={String(d.day)} className="border-b border-slate-50 dark:border-slate-800/60">
//                     <td className="p-3 font-bold">{String(d.day).slice(0, 10)}</td>
//                     <td className="p-3">{d.orders}</td>
//                     <td className="p-3">{minutesLabel(d.avgCookingMinutes)}</td>
//                     <td className="p-3">{minutesLabel(d.avgWaitMinutes)}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//           <div className={`${card} space-y-3`}>
//             <h2 className="text-sm font-black">Most cooked dishes</h2>
//             {data.topDishes.length === 0 ? (
//               <p className="text-xs text-slate-400">No data.</p>
//             ) : (
//               data.topDishes.map((d, idx) => (
//                 <div key={d.name} className="flex justify-between text-xs">
//                   <span>{idx + 1}. {d.name}</span>
//                   <span className="font-bold text-emerald-600">{d.quantity}</span>
//                 </div>
//               ))
//             )}
//           </div>
//         </div>
//       )}
//     </PageShell>
//   );
// }



// src/pages/kitchen/KitchenReports.jsx - orders cooked per day and the most cooked dishes
import React, { useCallback, useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import apiService from '../../services/api';
import { PageShell, ErrorBanner, Loading, Empty, card, minutesLabel } from '../../components/kitchen/KitchenUi';

export default function KitchenReports() {
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setData(await apiService.getKitchenPerformance(days));
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load data.');
    }
  }, [days]);
  useEffect(() => {
    load();
    return undefined;
  }, [load]);
  const loading = data === null;
  const reload = load;

  return (
    <PageShell
      icon={FileText}
      title="Kitchen Reports"
      subtitle="What the kitchen cooked."
      actions={
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2">
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
        </select>
      }
    >
      <ErrorBanner message={error} onClose={() => setError('')} />
      {loading && !data ? (
        <Loading />
      ) : !data || data.daily.length === 0 ? (
        <Empty text="No cooked orders in this period yet." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={`${card} !p-0 overflow-x-auto lg:col-span-2`}>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="p-3">Day</th>
                  <th className="p-3">Orders cooked</th>
                  <th className="p-3">Average cooking</th>
                  <th className="p-3">Average wait before cooking</th>
                </tr>
              </thead>
              <tbody>
                {data.daily.map((d) => (
                  <tr key={String(d.day)} className="border-b border-slate-50 dark:border-slate-800/60">
                    <td className="p-3 font-bold">{String(d.day).slice(0, 10)}</td>
                    <td className="p-3">{d.orders}</td>
                    <td className="p-3">{minutesLabel(d.avgCookingMinutes)}</td>
                    <td className="p-3">{minutesLabel(d.avgWaitMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={`${card} space-y-3`}>
            <h2 className="text-sm font-black">Most cooked dishes</h2>
            {data.topDishes.length === 0 ? (
              <p className="text-xs text-slate-400">No data.</p>
            ) : (
              data.topDishes.map((d, idx) => (
                <div key={d.name} className="flex justify-between text-xs">
                  <span>{idx + 1}. {d.name}</span>
                  <span className="font-bold text-emerald-600">{d.quantity}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}