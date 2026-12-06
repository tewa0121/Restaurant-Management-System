// src/pages/cashier/Dashboard.jsx
// The cashier's home: today's money, bills waiting for payment, latest payments.
// Data: GET /api/invoices/summary (today and yesterday), /api/invoices, /api/payments. Refreshes every 20 s.
import React from "react";
import { useNavigate } from "react-router-dom";
import { DollarSign, FileText, CreditCard, RotateCcw, Clock, ArrowUpRight, ArrowDownRight, PlusCircle, Pause } from "lucide-react";
import { billing, formatMoney, methodLabel, useLoad } from "../../hooks/useBilling";
import { ErrorBox, Loading, StatusBadge, when, tableText } from "../../components/billing/BillingUI";

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function CashierDashboard() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const [today, before, unpaid, partial, payments] = await Promise.all([
      billing.summary(),
      billing.summary(ymd(yesterday)),
      billing.listInvoices({ status: "unpaid", limit: 6 }),
      billing.listInvoices({ status: "partially_paid", limit: 6 }),
      billing.listPayments({ limit: 6 }),
    ]);
    return { today, before, pending: [...partial.data, ...unpaid.data].slice(0, 6), payments: payments.data };
  }, [], 20000);

  if (loading && !data) return <div className="p-6 bg-[#F8FAFC] min-h-screen"><Loading /></div>;
  if (!data) return <div className="p-6 bg-[#F8FAFC] min-h-screen"><ErrorBox message={error} onRetry={reload} /></div>;

  const { today: s, before, pending, payments } = data;
  const change = before.net > 0 ? ((s.net - before.net) / before.net) * 100 : null;
  const openBills = s.open.unpaid.bills + s.open.partial.bills;
  const outstanding = s.open.unpaid.outstanding + s.open.partial.outstanding;

  const kpis = [
    { label: "Net sales today", value: formatMoney(s.net), sub: change === null ? "No sales yesterday" : `${Math.abs(change).toFixed(1)}% vs yesterday`, isUp: change === null ? null : change >= 0, icon: DollarSign, iconBg: "bg-emerald-100 text-emerald-600" },
    { label: "Payments received", value: formatMoney(s.gross), sub: `${s.paymentCount} payments`, icon: CreditCard, iconBg: "bg-blue-100 text-blue-600" },
    { label: "Average payment", value: formatMoney(s.averagePayment), sub: "today", icon: FileText, iconBg: "bg-amber-100 text-amber-600" },
    { label: "Refunds today", value: formatMoney(s.refunded), sub: "approved", icon: RotateCcw, iconBg: "bg-rose-100 text-rose-600" },
    { label: "Open bills", value: openBills, sub: `${formatMoney(outstanding)} to collect`, icon: Clock, iconBg: "bg-teal-100 text-teal-600" },
    { label: "On hold", value: s.open.held.bills, sub: formatMoney(s.open.held.outstanding), icon: Pause, iconBg: "bg-slate-200 text-slate-600" },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900">Cashier Dashboard</h1>
          <p className="text-xs text-slate-500 font-medium">Live numbers for today.</p>
        </div>
        <button onClick={() => navigate("/cashier/new-bill")} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <PlusCircle className="w-4 h-4" /> New bill
        </button>
      </div>
      <ErrorBox message={error} onRetry={reload} />

      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-2">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${k.iconBg}`}><k.icon className="w-4 h-4" /></div>
            <p className="text-[10px] font-bold uppercase text-slate-400">{k.label}</p>
            <p className="text-xl font-black text-slate-900">{k.value}</p>
            <p className={`text-[10px] font-bold flex items-center gap-0.5 ${k.isUp === true ? "text-emerald-500" : k.isUp === false ? "text-rose-500" : "text-slate-400"}`}>
              {k.isUp === true && <ArrowUpRight className="w-3 h-3" />}{k.isUp === false && <ArrowDownRight className="w-3 h-3" />}{k.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center p-4 border-b border-slate-100">
            <h2 className="font-black text-sm text-slate-900">Waiting for payment</h2>
            <button onClick={() => navigate("/cashier/active-bills")} className="text-xs font-bold text-blue-600 cursor-pointer">View all</button>
          </div>
          {pending.length === 0 ? <p className="p-6 text-center text-xs font-bold text-slate-400">No open bills.</p> : (
            <ul className="divide-y divide-slate-100">
              {pending.map((b) => (
                <li key={b.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-blue-600">{b.invoiceNumber}</p>
                    <p className="text-slate-500 font-medium">{b.orderType === "dine_in" ? tableText(b.tables) : b.orderType.replace("_", " ")} · {when(b.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-slate-900">{formatMoney(b.balance)}</p>
                    <StatusBadge status={b.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center p-4 border-b border-slate-100">
            <h2 className="font-black text-sm text-slate-900">Latest payments</h2>
            <button onClick={() => navigate("/cashier/payment-history")} className="text-xs font-bold text-blue-600 cursor-pointer">View all</button>
          </div>
          {payments.length === 0 ? <p className="p-6 text-center text-xs font-bold text-slate-400">No payments yet.</p> : (
            <ul className="divide-y divide-slate-100">
              {payments.map((p) => (
                <li key={p.id} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-slate-800">{p.invoiceNumber}</p>
                    <p className="text-slate-500 font-medium">{methodLabel(p.method)} · {when(p.paidAt)}</p>
                  </div>
                  <p className="font-black text-slate-900">{formatMoney(p.amount)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
