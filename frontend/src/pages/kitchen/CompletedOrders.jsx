// // // src/pages/kitchen/CompletedOrders.jsx
// // import React, { useState } from 'react';
// // import { History, Search, CheckCircle2 } from 'lucide-react';

// // export default function CompletedOrders() {
// //   const [searchTerm, setSearchTerm] = useState('');
  
// //   const completedOrders = [
// //     { id: '#ORD-1239', table: 'Table 5', items: '3 items', prepTime: '14 min', completedAt: '10:00 AM', chef: 'Chef Alex' },
// //     { id: '#ORD-1238', table: 'Table 7', items: '4 items', prepTime: '18 min', completedAt: '9:58 AM', chef: 'Chef Sarah' },
// //     { id: '#ORD-1237', table: 'Table 12', items: '2 items', prepTime: '11 min', completedAt: '9:55 AM', chef: 'Chef Daniel' },
// //     { id: '#ORD-1236', table: 'Table 1', items: '3 items', prepTime: '16 min', completedAt: '9:50 AM', chef: 'Chef Alex' },
// //     { id: '#ORD-1235', table: 'Table 10', items: '4 items', prepTime: '21 min', completedAt: '9:45 AM', chef: 'Chef Sarah' },
// //     { id: '#ORD-1234', table: 'Table 3', items: '2 items', prepTime: '12 min', completedAt: '9:40 AM', chef: 'Chef Daniel' },
// //   ];

// //   const filtered = completedOrders.filter(o => 
// //     o.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
// //     o.table.toLowerCase().includes(searchTerm.toLowerCase())
// //   );

// //   return (
// //     <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100">
// //       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200 dark:border-slate-800">
// //         <div>
// //           <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
// //             <History className="w-6 h-6 text-blue-500" /> Completed Orders Log
// //           </h1>
// //           <p className="text-xs text-slate-500 dark:text-slate-400">Historical performance and fulfilled kitchen tickets.</p>
// //         </div>

// //         <div className="relative w-full sm:w-64">
// //           <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
// //           <input 
// //             type="text"
// //             placeholder="Search order or table..."
// //             value={searchTerm}
// //             onChange={(e) => setSearchTerm(e.target.value)}
// //             className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs focus:outline-none"
// //           />
// //         </div>
// //       </div>

// //       <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
// //         <table className="w-full text-left text-xs">
// //           <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
// //             <tr>
// //               <th className="p-4">Order ID</th>
// //               <th className="p-4">Table</th>
// //               <th className="p-4">Items Summary</th>
// //               <th className="p-4">Prep Duration</th>
// //               <th className="p-4">Assigned Chef</th>
// //               <th className="p-4">Completed Time</th>
// //               <th className="p-4">Status</th>
// //             </tr>
// //           </thead>
// //           <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
// //             {filtered.map(o => (
// //               <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
// //                 <td className="p-4 font-bold text-emerald-600">{o.id}</td>
// //                 <td className="p-4">{o.table}</td>
// //                 <td className="p-4">{o.items}</td>
// //                 <td className="p-4 text-slate-500">{o.prepTime}</td>
// //                 <td className="p-4">{o.chef}</td>
// //                 <td className="p-4 text-slate-400">{o.completedAt}</td>
// //                 <td className="p-4">
// //                   <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
// //                     <CheckCircle2 className="w-3 h-3" /> Done
// //                   </span>
// //                 </td>
// //               </tr>
// //             ))}
// //           </tbody>
// //         </table>
// //       </div>
// //     </div>
// //   );
// // }




// // src/pages/kitchen/CompletedOrders.jsx
// // Today's finished kitchen tickets, with how long each one took to cook.
// import React, { useState } from 'react';
// import { History, Search, CheckCircle2 } from 'lucide-react';
// import useOrders, { timeOf } from '../../hooks/useOrders';

// // minutes between "started cooking" and "ready"
// const prepMinutes = (o) =>
//   o.cookingStartedAt && o.readyAt
//     ? `${Math.max(0, Math.round((new Date(o.readyAt) - new Date(o.cookingStartedAt)) / 60000))} min`
//     : '—';

// export default function CompletedOrders() {
//   const [searchTerm, setSearchTerm] = useState('');
//   const { orders, loading, error } = useOrders({ status: 'ready,served,completed', today: true, limit: 200, pollMs: 15000 });

//   const term = searchTerm.toLowerCase();
//   const filtered = orders.filter(o =>
//     o.displayId.toLowerCase().includes(term) || o.tableLabel.toLowerCase().includes(term)
//   );

//   return (
//     <div className="p-6 space-y-6 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100">
//       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200 dark:border-slate-800">
//         <div>
//           <h1 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
//             <History className="w-6 h-6 text-blue-500" /> Completed Orders Log
//           </h1>
//           <p className="text-xs text-slate-500 dark:text-slate-400">Historical performance and fulfilled kitchen tickets (today).</p>
//         </div>

//         <div className="relative w-full sm:w-64">
//           <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
//           <input
//             type="text"
//             placeholder="Search order or table..."
//             value={searchTerm}
//             onChange={(e) => setSearchTerm(e.target.value)}
//             className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs focus:outline-none"
//           />
//         </div>
//       </div>

//       {error && <div className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">{error}</div>}
//       {loading && <p className="text-xs text-slate-400">Loading orders...</p>}

//       <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
//         <table className="w-full text-left text-xs">
//           <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200 dark:border-slate-800">
//             <tr>
//               <th className="p-4">Order ID</th>
//               <th className="p-4">Table</th>
//               <th className="p-4">Items Summary</th>
//               <th className="p-4">Prep Duration</th>
//               <th className="p-4">Waiter</th>
//               <th className="p-4">Completed Time</th>
//               <th className="p-4">Status</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
//             {!loading && filtered.length === 0 && (
//               <tr><td colSpan="7" className="p-8 text-center text-slate-400">No finished tickets yet today.</td></tr>
//             )}
//             {filtered.map(o => (
//               <tr key={o.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
//                 <td className="p-4 font-bold text-emerald-600">{o.displayId}</td>
//                 <td className="p-4">{o.tableLabel}</td>
//                 <td className="p-4">{o.itemCount} {o.itemCount === 1 ? 'item' : 'items'}</td>
//                 <td className="p-4 text-slate-500">{prepMinutes(o)}</td>
//                 <td className="p-4">{o.waiterName || '—'}</td>
//                 <td className="p-4 text-slate-400">{timeOf(o.readyAt || o.updatedAt)}</td>
//                 <td className="p-4">
//                   <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
//                     <CheckCircle2 className="w-3 h-3" /> Done
//                   </span>
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }



// src/pages/kitchen/CompletedOrders.jsx - history of served / completed / cancelled orders
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { History, Search } from 'lucide-react';
import apiService from '../../services/api';
import { PageShell, ErrorBanner, Loading, Empty, VipBadge, minutesLabel, orderPlace, timeLabel, card } from '../../components/kitchen/KitchenUi';

const STATUS_STYLE = {
  served: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400',
  completed: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  cancelled: 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400',
};

export default function CompletedOrders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    try {
      setOrders(await apiService.getKitchenQueue('history', 100));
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
  const loading = orders === null;
  const reload = load;
  const [search, setSearch] = useState('');

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).filter((o) => !q || o.orderNumber.toLowerCase().includes(q));
  }, [orders, search]);

  return (
    <PageShell
      icon={History}
      title="Completed Orders"
      subtitle="Orders that left the kitchen."
      actions={
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number…"
            className="pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:border-emerald-600"
          />
        </div>
      }
    >
      <ErrorBanner message={error} onClose={() => setError('')} />
      {loading && !orders ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty text="No orders found." />
      ) : (
        <div className={`${card} !p-0 overflow-x-auto`}>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="p-3">Order</th>
                <th className="p-3">For</th>
                <th className="p-3">Dishes</th>
                <th className="p-3">Cooked in</th>
                <th className="p-3">Time</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id} className="border-b border-slate-50 dark:border-slate-800/60">
                  <td className="p-3 font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="flex items-center gap-1.5">{o.orderNumber} {o.isVip && <VipBadge />}</span>
                  </td>
                  <td className="p-3">{orderPlace(o)}</td>
                  <td className="p-3 text-slate-500 dark:text-slate-400">{o.items.map((i) => `${i.name} x${i.qty}`).join(', ')}</td>
                  <td className="p-3">{o.cookingMinutes === null ? '-' : minutesLabel(o.cookingMinutes)}</td>
                  <td className="p-3">{timeLabel(o.updatedAt)}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${STATUS_STYLE[o.status] || STATUS_STYLE.completed}`}>
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageShell>
  );
}