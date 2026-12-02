// // src/pages/kitchen/Performance.jsx - cooking speed today and over the last days
// import React from 'react';
// import { Gauge } from 'lucide-react';
// // import kitchenApi from '../../services/kitchenApi';
// // import useKitchenData from '../../hooks/useKitchenData';
// // import { PageShell, ErrorBanner, Loading, Empty, card, minutesLabel } from '../../components/kitchen/KitchenUi';

// export default function Performance() {
//   // const stats = useKitchenData(() => kitchenApi.stats(), { interval: 15000 });
//   // const perf = useKitchenData(() => kitchenApi.performance(7), { interval: 0 });
//   const s = stats.data;
//   const daily = (perf.data?.daily || []).slice().reverse(); // oldest -> newest
//   const maxCooking = Math.max(1, ...daily.map((d) => d.avgCookingMinutes || 0));

//   return (
//     <PageShell icon={Gauge} title="Performance" subtitle="How fast the kitchen works.">
//       <ErrorBanner message={stats.error || perf.error} onClose={() => { stats.setError(''); perf.setError(''); }} />
//       {!s ? (
//         <Loading />
//       ) : (
//         <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
//           {[
//             ['Average cooking time today', s.avgCookingMinutes === null ? '-' : minutesLabel(s.avgCookingMinutes)],
//             ['Average wait before cooking', s.avgWaitMinutes === null ? '-' : minutesLabel(s.avgWaitMinutes)],
//             ['Orders done today', s.doneToday],
//             ['Orders waiting over 15 min', s.delayed],
//           ].map(([label, value]) => (
//             <div key={label} className={card}>
//               <p className="text-2xl font-black text-slate-900 dark:text-white">{value}</p>
//               <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{label}</p>
//             </div>
//           ))}
//         </div>
//       )}

//       <div className={`${card} space-y-4`}>
//         <h2 className="text-sm font-black">Average cooking time, last 7 days</h2>
//         {perf.loading && !perf.data ? (
//           <Loading />
//         ) : daily.length === 0 ? (
//           <Empty text="No cooked orders yet." />
//         ) : (
//           <div className="space-y-2">
//             {daily.map((d) => (
//               <div key={String(d.day)} className="flex items-center gap-3 text-xs">
//                 <span className="w-20 text-slate-500">{String(d.day).slice(5, 10)}</span>
//                 <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
//                   <div className="h-full bg-emerald-500" style={{ width: `${((d.avgCookingMinutes || 0) / maxCooking) * 100}%` }} />
//                 </div>
//                 <span className="w-24 text-right font-bold">{minutesLabel(d.avgCookingMinutes)}</span>
//                 <span className="w-16 text-right text-slate-400">{d.orders} orders</span>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </PageShell>
//   );
// }

// src/pages/kitchen/Performance.jsx - cooking speed today and over the last days
import React, { useCallback, useEffect, useState } from 'react';
import { Gauge } from 'lucide-react';
import apiService from '../../services/api';
import { PageShell, ErrorBanner, Loading, Empty, card, minutesLabel } from '../../components/kitchen/KitchenUi';

export default function Performance() {
  const [s, setStats] = useState(null);
  const [perf, setPerf] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [statsData, perfData] = await Promise.all([
        apiService.getKitchenStats(),
        apiService.getKitchenPerformance(7),
      ]);
      setStats(statsData);
      setPerf(perfData);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load data.');
    }
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, [load]);

  const daily = (perf?.daily || []).slice().reverse(); // oldest -> newest
  const maxCooking = Math.max(1, ...daily.map((d) => d.avgCookingMinutes || 0));

  return (
    <PageShell icon={Gauge} title="Performance" subtitle="How fast the kitchen works.">
      <ErrorBanner message={error} onClose={() => setError('')} />
      {!s ? (
        <Loading />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ['Average cooking time today', s.avgCookingMinutes === null ? '-' : minutesLabel(s.avgCookingMinutes)],
            ['Average wait before cooking', s.avgWaitMinutes === null ? '-' : minutesLabel(s.avgWaitMinutes)],
            ['Orders done today', s.doneToday],
            ['Orders waiting over 15 min', s.delayed],
          ].map(([label, value]) => (
            <div key={label} className={card}>
              <p className="text-2xl font-black text-slate-900 dark:text-white">{value}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`${card} space-y-4`}>
        <h2 className="text-sm font-black">Average cooking time, last 7 days</h2>
        {perf === null ? (
          <Loading />
        ) : daily.length === 0 ? (
          <Empty text="No cooked orders yet." />
        ) : (
          <div className="space-y-2">
            {daily.map((d) => (
              <div key={String(d.day)} className="flex items-center gap-3 text-xs">
                <span className="w-20 text-slate-500">{String(d.day).slice(5, 10)}</span>
                <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${((d.avgCookingMinutes || 0) / maxCooking) * 100}%` }} />
                </div>
                <span className="w-24 text-right font-bold">{minutesLabel(d.avgCookingMinutes)}</span>
                <span className="w-16 text-right text-slate-400">{d.orders} orders</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}