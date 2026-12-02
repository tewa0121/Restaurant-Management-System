// src/pages/cashier/OrderHistory.jsx
// All orders (the cashier sees every order). Data: GET /api/orders
import React, { useState } from "react";
import { History, Search } from "lucide-react";
import { billing, formatMoney, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, Pager, when } from "../../components/billing/BillingUI";

export function OrderHistory() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useLoad(() => billing.listOrders({ search, status, page, limit: 20 }), [search, status, page]);

  const rows = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={History} color="text-slate-600" title="Order History" subtitle="Every order, newest first." />
      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Order number" className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium w-48" />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
          <option value="">All statuses</option>
          {["pending", "preparing", "ready", "served", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>
      <ErrorBox message={error} onRetry={reload} />
      {loading && !data ? <Loading /> : rows.length === 0 ? <Empty>No orders found.</Empty> : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr><th className="p-4">Order</th><th className="p-4">Where</th><th className="p-4">Customer</th><th className="p-4">Waiter</th><th className="p-4">Items</th><th className="p-4">Placed</th><th className="p-4">Status</th><th className="p-4 text-right">Total</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold text-blue-600">{o.orderNumber}</td>
                  <td className="p-4 capitalize">{o.tables.length ? `Table ${o.tables.join(", ")}` : o.type.replace("_", " ")}</td>
                  <td className="p-4">{o.customerName || "—"}</td>
                  <td className="p-4">{o.waiterName || "—"}</td>
                  <td className="p-4">{o.itemCount}</td>
                  <td className="p-4 text-slate-400">{when(o.createdAt)}</td>
                  <td className="p-4"><StatusBadge status={o.status} /></td>
                  <td className="p-4 text-right font-black">{formatMoney(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} onPage={setPage} />
    </div>
  );
}

export default OrderHistory;
