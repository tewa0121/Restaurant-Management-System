// // // src/pages/kitchen/InProgress.jsx
// // import React, { useState } from 'react';
// // import { Clock, CheckCircle2, ChevronRight } from 'lucide-react';

// // export default function InProgress() {
// //   const [inProgress, setInProgress] = useState([
// //     { id: '#ORD-1245', table: 'Table 1', chef: 'Chef Alex', preparing: 'Main Course', progress: 60, started: '10:05 AM' },
// //     { id: '#ORD-1244', table: 'Table 8', chef: 'Chef Sarah', preparing: 'Appetizer', progress: 45, started: '10:02 AM' },
// //     { id: '#ORD-1243', table: 'Table 10', chef: 'Chef Daniel', preparing: 'Main Course', progress: 70, started: '9:58 AM' },
// //     { id: '#ORD-1242', table: 'Table 3', chef: 'Chef Alex', preparing: 'Beverages', progress: 90, started: '9:55 AM' },
// //   ]);

// //   const handleMarkReady = (id) => {
// //     setInProgress(prev => prev.filter(o => o.id !== id));
// //   };

// //   const handleUpdateProgress = (id, newProgress) => {
// //     setInProgress(prev => prev.map(o => o.id === id ? { ...o, progress: newProgress } : o));
// //   };

// //   return (
// //     <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100">
// //       <div className="flex justify-between items-center border-b pb-4 border-slate-200 dark:border-slate-800">
// //         <div>
// //           <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
// //             <Clock className="w-6 h-6 text-amber-500" /> Live Kitchen Prep Queue
// //           </h1>
// //           <p className="text-xs text-slate-500 dark:text-slate-400">Track active prep progress and mark ready for waiter pickup.</p>
// //         </div>
// //         <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 text-xs font-bold">
// //           {inProgress.length} Items Cooking
// //         </span>
// //       </div>

// //       <div className="space-y-3">
// //         {inProgress.map(o => (
// //           <div key={o.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
// //             <div className="space-y-1">
// //               <div className="flex items-center gap-3">
// //                 <span className="font-black text-emerald-600">{o.id}</span>
// //                 <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">{o.table}</span>
// //                 <span className="text-xs text-slate-400">Assigned: {o.chef}</span>
// //               </div>
// //               <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Category: {o.preparing}</p>
// //             </div>

// //             <div className="flex-1 max-w-xs space-y-1">
// //               <div className="flex justify-between text-[10px] font-bold">
// //                 <span className="text-slate-400">Cooking Progress</span>
// //                 <span className="text-emerald-500">{o.progress}%</span>
// //               </div>
// //               <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
// //                 <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${o.progress}%` }} />
// //               </div>
// //               <div className="flex gap-1 pt-1">
// //                 {[25, 50, 75, 100].map(val => (
// //                   <button key={val} type="button" onClick={() => handleUpdateProgress(o.id, val)} className="text-[9px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono hover:bg-emerald-500 hover:text-white cursor-pointer">
// //                     {val}%
// //                   </button>
// //                 ))}
// //               </div>
// //             </div>

// //             <button
// //               type="button"
// //               onClick={() => handleMarkReady(o.id)}
// //               className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
// //             >
// //               <CheckCircle2 className="w-4 h-4" /> Ready for Serving
// //             </button>
// //           </div>
// //         ))}
// //       </div>
// //     </div>
// //   );
// // }



// // src/pages/kitchen/InProgressOrders.jsx
// // Orders being cooked. Progress buttons save to the server; "Ready for Serving" moves the order to Ready.
// import React, { useState } from 'react';
// import { Clock, CheckCircle2 } from 'lucide-react';
// import useOrders from '../../hooks/useOrders';

// export default function InProgress() {
//   const { orders, loading, error, notice, changeStatus, setProgress } = useOrders({ status: 'preparing', sort: 'oldest', pollMs: 8000 });
//   const [actionError, setActionError] = useState('');

//   const handleMarkReady = async (id) => {
//     setActionError('');
//     const r = await changeStatus(id, 'ready', 'Order is ready for serving.');
//     if (!r.ok) setActionError(r.message);
//   };

//   const handleUpdateProgress = async (id, value) => {
//     setActionError('');
//     const r = await setProgress(id, value);
//     if (!r.ok) setActionError(r.message);
//   };

//   return (
//     <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100">
//       <div className="flex justify-between items-center border-b pb-4 border-slate-200 dark:border-slate-800">
//         <div>
//           <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
//             <Clock className="w-6 h-6 text-amber-500" /> Live Kitchen Prep Queue
//           </h1>
//           <p className="text-xs text-slate-500 dark:text-slate-400">Track active prep progress and mark ready for waiter pickup.</p>
//         </div>
//         <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 text-xs font-bold">
//           {orders.length} Items Cooking
//         </span>
//       </div>

//       {notice && <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">{notice}</div>}
//       {(error || actionError) && <div className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">{actionError || error}</div>}
//       {loading && <p className="text-xs text-slate-400">Loading orders...</p>}
//       {!loading && !error && orders.length === 0 && <p className="text-xs text-slate-400">Nothing is cooking right now.</p>}

//       <div className="space-y-3">
//         {orders.map(o => (
//           <div key={o.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
//             <div className="space-y-1">
//               <div className="flex items-center gap-3">
//                 <span className="font-black text-emerald-600">{o.displayId}</span>
//                 <span className="text-xs font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">{o.tableLabel}</span>
//                 <span className="text-xs text-slate-400">Waiter: {o.waiterName || '—'}</span>
//               </div>
//               <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Category: {o.stage}</p>
//               <p className="text-[11px] text-slate-400">{o.itemsText.join(' • ')}</p>
//             </div>

//             <div className="flex-1 max-w-xs space-y-1">
//               <div className="flex justify-between text-[10px] font-bold">
//                 <span className="text-slate-400">Cooking Progress</span>
//                 <span className="text-emerald-500">{o.progress}%</span>
//               </div>
//               <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
//                 <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${o.progress}%` }} />
//               </div>
//               <div className="flex gap-1 pt-1">
//                 {[25, 50, 75, 100].map(val => (
//                   <button key={val} type="button" onClick={() => handleUpdateProgress(o.id, val)} className="text-[9px] px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono hover:bg-emerald-500 hover:text-white cursor-pointer">
//                     {val}%
//                   </button>
//                 ))}
//               </div>
//             </div>

//             <button
//               type="button"
//               onClick={() => handleMarkReady(o.id)}
//               className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
//             >
//               <CheckCircle2 className="w-4 h-4" /> Ready for Serving
//             </button>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

// src/pages/kitchen/InProgressOrders.jsx - orders being cooked, dish by dish
import React, { useCallback, useEffect, useState } from 'react';
import { Clock, CheckCircle2, ChefHat } from 'lucide-react';
import apiService from '../../services/api';
import {
  PageShell, ErrorBanner, Loading, Empty, TicketHeader, minutesLabel, btnPrimary, card,
} from '../../components/kitchen/KitchenUi';

export default function InProgressOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setOrders(await apiService.getKitchenQueue('preparing'));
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
  const [busy, setBusy] = useState('');
  const [actionError, setActionError] = useState('');

  const run = async (key, fn) => {
    setBusy(key);
    setActionError('');
    try {
      await fn();
      await reload();
    } catch (err) {
      setActionError(err.message || 'The change was not saved.');
    } finally {
      setBusy('');
    }
  };

  const list = orders || [];

  return (
    <PageShell
      icon={ChefHat}
      title="In Progress"
      subtitle="Update each dish. When the last dish is ready, the order moves to Ready to Serve."
      badge={
        <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 text-xs font-bold">
          {list.length} cooking
        </span>
      }
    >
      <ErrorBanner message={actionError || error} onClose={() => { setActionError(''); setError(''); }} />
      {loading && !orders ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty text="Nothing is cooking right now." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {list.map((order) => (
            <div key={order.id} className={`${card} space-y-4`}>
              <TicketHeader order={order} rightText={`Cooking ${minutesLabel(order.cookingMinutes)}`} />
              <div className="space-y-3">
                {order.items.map((item) => {
                  const key = `${order.id}-${item.id}`;
                  const ready = item.status === 'ready';
                  return (
                    <div key={item.id} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{item.name} x{item.qty}</p>
                          {item.notes && <p className="text-[10px] text-amber-600">Note: {item.notes}</p>}
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ready ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'}`}>
                          {ready ? 'Ready' : `${item.progress}%`}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${item.progress}%` }} />
                      </div>
                      {!ready && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busy === key}
                            onClick={() => run(key, () => apiService.updateKitchenItem(order.id, item.id, { progress: Math.min(99, item.progress + 25) }))}
                            className="flex-1 text-[11px] font-bold py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                          >
                            +25%
                          </button>
                          <button
                            type="button"
                            disabled={busy === key}
                            onClick={() => run(key, () => apiService.updateKitchenItem(order.id, item.id, { status: 'ready' }))}
                            className="flex-1 text-[11px] font-bold py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:opacity-50"
                          >
                            Dish ready
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <Clock className="w-3 h-3" /> Waited {minutesLabel(order.waitingMinutes)} since the order was placed
              </div>
              <button
                type="button"
                disabled={busy === `order-${order.id}`}
                onClick={() => run(`order-${order.id}`, () => apiService.finishKitchenOrder(order.id))}
                className={btnPrimary}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> All dishes ready
              </button>
            </div>
          ))}
        </div>
      )}
    </PageShell>
  );
}