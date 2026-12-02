// src/pages/cashier/PaymentHistory.jsx
// Every payment received, with filters. A payment can be sent for a refund from here.
// Data: GET /api/payments
import React, { useState } from "react";
import { CreditCard, RotateCcw, Search, Loader2, X } from "lucide-react";
import { billing, formatMoney, methodLabel, PAYMENT_METHODS, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, Pager, when } from "../../components/billing/BillingUI";

function RefundDialog({ payment, onClose, onDone }) {
  const [amount, setAmount] = useState(payment.amount.toFixed(2));
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    setBusy(true);
    setError("");
    try {
      await billing.requestRefund({ paymentId: payment.id, amount, reason });
      onDone();
    } catch (err) {
      setError(err.message); // e.g. "At most 5.00 can still be refunded on this payment."
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="font-black text-slate-900">Request a refund</h2>
            <p className="text-xs text-slate-500 font-medium">{payment.invoiceNumber} · {methodLabel(payment.method)} · {formatMoney(payment.amount)}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Close"><X className="w-4 h-4" /></button>
        </div>
        <label className="block text-xs font-bold text-slate-600">
          Amount to refund
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold" />
        </label>
        <label className="block text-xs font-bold text-slate-600">
          Reason
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="For example: wrong dish delivered" />
        </label>
        <p className="text-[11px] text-slate-400 font-medium">A manager must approve the refund before any money is given back.</p>
        <ErrorBox message={error} />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer">Cancel</button>
          <button onClick={send} disabled={busy} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 cursor-pointer">
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Send for approval
          </button>
        </div>
      </div>
    </div>
  );
}

export function PaymentHistory() {
  const [filters, setFilters] = useState({ method: "", search: "", from: "", to: "", page: 1 });
  const { data, meta, loading, error, reload } = useLoad(
    () => billing.listPayments({ ...filters, limit: 20 }),
    [filters.method, filters.search, filters.from, filters.to, filters.page],
  );
  const [refunding, setRefunding] = useState(null);
  const [notice, setNotice] = useState("");
  const set = (patch) => setFilters((f) => ({ ...f, page: 1, ...patch }));

  const rows = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={CreditCard} color="text-indigo-500" title="Payment History" subtitle="All payments received, newest first." />

      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={filters.search} onChange={(e) => set({ search: e.target.value })} placeholder="Bill, order or reference" className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium w-56" />
        </div>
        <select value={filters.method} onChange={(e) => set({ method: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
          <option value="">All methods</option>
          {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1">From <input type="date" value={filters.from} onChange={(e) => set({ from: e.target.value })} className="px-2 py-1.5 rounded-xl border border-slate-200 bg-white text-xs" /></label>
        <label className="text-[10px] font-bold text-slate-400 flex items-center gap-1">To <input type="date" value={filters.to} onChange={(e) => set({ to: e.target.value })} className="px-2 py-1.5 rounded-xl border border-slate-200 bg-white text-xs" /></label>
      </div>

      <ErrorBox message={error} onRetry={reload} />
      {notice && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">{notice}</div>}

      {loading && !data ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>No payments match these filters.</Empty>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-4">Bill</th><th className="p-4">Order</th><th className="p-4">Method</th>
                <th className="p-4">Reference</th><th className="p-4">Received by</th><th className="p-4">Time</th>
                <th className="p-4">Status</th><th className="p-4 text-right">Amount</th><th className="p-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold text-blue-600">{p.invoiceNumber}</td>
                  <td className="p-4">{p.orderNumber}</td>
                  <td className="p-4">{methodLabel(p.method)}</td>
                  <td className="p-4 text-slate-500">{p.reference || "—"}</td>
                  <td className="p-4">{p.receivedBy || "—"}</td>
                  <td className="p-4 text-slate-400">{when(p.paidAt)}</td>
                  <td className="p-4"><StatusBadge status={p.status} /></td>
                  <td className="p-4 text-right font-black">{formatMoney(p.amount)}</td>
                  <td className="p-4 text-right">
                    {p.status === "completed" && (
                      <button onClick={() => { setNotice(""); setRefunding(p); }} title="Request refund" className="p-1.5 rounded-lg border border-slate-200 text-rose-600 cursor-pointer">
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} onPage={(page) => setFilters((f) => ({ ...f, page }))} />
      {refunding && <RefundDialog payment={refunding} onClose={() => setRefunding(null)} onDone={() => { setRefunding(null); setNotice("Refund request sent. A manager must approve it."); reload(true); }} />}
    </div>
  );
}

export default PaymentHistory;
