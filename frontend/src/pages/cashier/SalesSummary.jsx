// src/pages/cashier/SalesSummary.jsx
// Sales for one day: money in, refunds, by payment method, by hour. Data: GET /api/invoices/summary
import React, { useState } from "react";
import { BarChart3 } from "lucide-react";
import { billing, formatMoney, methodLabel, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading } from "../../components/billing/BillingUI";

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export const Stat = ({ label, value, tone = "text-slate-900" }) => (
  <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
    <p className="text-[10px] font-bold uppercase text-slate-400">{label}</p>
    <p className={`text-2xl font-black mt-1 ${tone}`}>{value}</p>
  </div>
);

export function SalesSummary() {
  const [date, setDate] = useState(today());
  const { data: s, loading, error, reload } = useLoad(() => billing.summary(date), [date], 30000);

  const maxMethod = s ? Math.max(1, ...s.byMethod.map((m) => m.amount)) : 1;
  const maxHour = s ? Math.max(1, ...s.hourly.map((h) => h.sales)) : 1;

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={BarChart3} color="text-emerald-500" title="Sales Summary" subtitle="Payments received, minus approved refunds.">
        <input type="date" value={date} max={today()} onChange={(e) => e.target.value && setDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold" />
      </PageHeader>
      <ErrorBox message={error} onRetry={reload} />
      {loading && !s ? <Loading /> : s && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat label="Net sales" value={formatMoney(s.net)} tone="text-emerald-600" />
            <Stat label="Payments received" value={formatMoney(s.gross)} />
            <Stat label="Refunded" value={formatMoney(s.refunded)} tone="text-rose-600" />
            <Stat label={`Payments · average ${formatMoney(s.averagePayment)}`} value={s.paymentCount} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <h2 className="font-black text-sm text-slate-900">By payment method</h2>
              {s.byMethod.length === 0 && <p className="text-xs text-slate-400 font-bold">No payments on this day.</p>}
              {s.byMethod.map((m) => (
                <div key={m.method} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold"><span>{methodLabel(m.method)}</span><span>{formatMoney(m.amount)}</span></div>
                  <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-blue-500" style={{ width: `${(m.amount / maxMethod) * 100}%` }} /></div>
                </div>
              ))}
            </div>

            <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <h2 className="font-black text-sm text-slate-900">Sales by hour</h2>
              <div className="flex items-end gap-1 h-40">
                {s.hourly.map((h) => (
                  <div key={h.hour} className="flex-1 flex flex-col items-center justify-end h-full" title={`${h.hour}:00 — ${formatMoney(h.sales)} (${h.payments} payments)`}>
                    <div className="w-full rounded-t bg-emerald-500" style={{ height: `${(h.sales / maxHour) * 100}%`, minHeight: h.sales > 0 ? 3 : 0 }} />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-400"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>23:00</span></div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Stat label={`Unpaid bills · ${s.open.unpaid.bills}`} value={formatMoney(s.open.unpaid.outstanding)} tone="text-amber-600" />
            <Stat label={`Partly paid · ${s.open.partial.bills}`} value={formatMoney(s.open.partial.outstanding)} tone="text-sky-600" />
            <Stat label={`On hold · ${s.open.held.bills}`} value={formatMoney(s.open.held.outstanding)} />
          </div>
          <p className="text-[11px] text-slate-400 font-medium">Open bills show what is waiting right now, whatever day you picked.</p>
        </>
      )}
    </div>
  );
}

export default SalesSummary;
