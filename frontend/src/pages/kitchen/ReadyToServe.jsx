// // src/pages/kitchen/ReadyToServe.jsx - finished orders waiting for the waiter
// import React from 'react';
// import { BellRing } from 'lucide-react';

// // import useKitchenData from '../../hooks/useKitchenData';
// // import { PageShell, ErrorBanner, Loading, Empty, TicketHeader, timeLabel, card } from '../../components/kitchen/KitchenUi';

// export default function ReadyToServe() {
//   const { data: orders, loading, error, setError } = useKitchenData(() => kitchenApi.queue('ready'), { interval: 6000 });
//   const list = orders || [];

//   return (
//     <PageShell
//       icon={BellRing}
//       title="Ready to Serve"
//       subtitle="These orders are finished. The waiter marks them as served."
//       badge={
//         <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
//           {list.length} ready
//         </span>
//       }
//     >
//       <ErrorBanner message={error} onClose={() => setError('')} />
//       {loading && !orders ? (
//         <Loading />
//       ) : list.length === 0 ? (
//         <Empty text="No finished orders are waiting." />
//       ) : (
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           {list.map((order) => (
//             <div key={order.id} className={`${card} space-y-3`}>
//               <TicketHeader order={order} rightText={order.waiterName ? `Waiter: ${order.waiterName}` : ''} />
//               <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
//                 {order.items.map((item) => (
//                   <li key={item.id}>• {item.name} x{item.qty}</li>
//                 ))}
//               </ul>
//               <div className="flex justify-between text-[10px] text-slate-400">
//                 <span>Finished: {timeLabel(order.cookingFinishedAt)}</span>
//                 <span className="font-bold text-emerald-600">Waiting for the waiter</span>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </PageShell>
//   );
// }



// src/pages/kitchen/ReadyToServe.jsx - finished orders waiting for the waiter
import React, { useCallback, useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import apiService from '../../services/api';
import { PageShell, ErrorBanner, Loading, Empty, TicketHeader, timeLabel, card } from '../../components/kitchen/KitchenUi';

export default function ReadyToServe() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setOrders(await apiService.getKitchenQueue('ready'));
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load data.');
    }
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 6000);
    return () => clearInterval(timer);
  }, [load]);
  const loading = orders === null;
  const reload = load;
  const list = orders || [];

  return (
    <PageShell
      icon={BellRing}
      title="Ready to Serve"
      subtitle="These orders are finished. The waiter marks them as served."
      badge={
        <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
          {list.length} ready
        </span>
      }
    >
      <ErrorBanner message={error} onClose={() => setError('')} />
      {loading && !orders ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty text="No finished orders are waiting." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.map((order) => (
            <div key={order.id} className={`${card} space-y-3`}>
              <TicketHeader order={order} rightText={order.waiterName ? `Waiter: ${order.waiterName}` : ''} />
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl">
                {order.items.map((item) => (
                  <li key={item.id}>• {item.name} x{item.qty}</li>
                ))}
              </ul>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Finished: {timeLabel(order.cookingFinishedAt)}</span>
                <span className="font-bold text-emerald-600">Waiting for the waiter</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}