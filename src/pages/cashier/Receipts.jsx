// src/pages/cashier/Receipts.jsx
// Find any bill and print its receipt. Data: GET /api/invoices, GET /api/invoices/:id
import React, { useState } from "react";
import { Printer, Search } from "lucide-react";
import { billing, formatMoney, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, Pager, when } from "../../components/billing/BillingUI";
import ReceiptView from "../../components/billing/ReceiptView";

export function Receipts() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useLoad(() => billing.listInvoices({ search, status, page, limit: 20 }), [search, status, page]);
  const [receipt, setReceipt] = useState(null);
  const [actionError, setActionError] = useState("");

  const open = async (bill) => {
    setActionError("");
    try {
      setReceipt(await billing.getInvoice(bill.id));
    } catch (err) {
      setActionError(err.message);
    }
  };

  const rows = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={Printer} color="text-slate-600" title="Receipts" subtitle="Search a bill and print its receipt." />
      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Bill or order number" className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium w-56" />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
          <option value="">All bills</option>
          <option value="paid">Paid</option>
          <option value="partially_paid">Partly paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="held">Held</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>
      <ErrorBox message={error || actionError} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>No bills found.</Empty>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr><th className="p-4">Bill</th><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Date</th><th className="p-4">Status</th><th className="p-4 text-right">Total</th><th className="p-4" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold text-blue-600">{b.invoiceNumber}</td>
                  <td className="p-4">{b.orderNumber}</td>
                  <td className="p-4">{b.customer?.name || "—"}</td>
                  <td className="p-4 text-slate-400">{when(b.createdAt)}</td>
                  <td className="p-4"><StatusBadge status={b.status} /></td>
                  <td className="p-4 text-right font-black">{formatMoney(b.total)}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => open(b)} className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold flex items-center gap-1 ml-auto cursor-pointer"><Printer className="w-3.5 h-3.5" /> Receipt</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} onPage={setPage} />
      {receipt && <ReceiptView invoice={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}

export default Receipts;
