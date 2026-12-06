// src/pages/cashier/HoldBills.jsx
// Bills parked for later (for example, the guest went to get their wallet).
import React, { useState } from "react";
import { Pause, Play } from "lucide-react";
import { billing, formatMoney, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, when, tableText } from "../../components/billing/BillingUI";

export function HoldBills() {
  const { data, loading, error, reload } = useLoad(() => billing.listInvoices({ status: "held", limit: 100 }), [], 15000);
  const [actionError, setActionError] = useState("");

  const resume = async (bill) => {
    setActionError("");
    try {
      await billing.resume(bill.id);
      reload(true);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const bills = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={Pause} color="text-amber-500" title="Held Bills" subtitle="Parked bills cannot be paid until you resume them." />
      <ErrorBox message={error || actionError} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : bills.length === 0 ? (
        <Empty>No held bills. Use the pause button on an active bill to park it here.</Empty>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {bills.map((b) => (
            <div key={b.id} className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <span className="font-bold text-blue-600 text-xs">{b.invoiceNumber}</span>
                <span className="text-[10px] text-slate-400">{when(b.createdAt)}</span>
              </div>
              <div>
                <h3 className="font-black text-slate-900">{b.orderType === "dine_in" ? tableText(b.tables) : b.orderType.replace("_", " ")}</h3>
                <p className="text-xs text-slate-500 font-medium">Order {b.orderNumber}{b.customer?.name ? ` • ${b.customer.name}` : ""}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="font-black text-slate-900">{formatMoney(b.balance)}</span>
                <button onClick={() => resume(b)} className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs cursor-pointer flex items-center gap-1">
                  <Play className="w-3.5 h-3.5" /> Resume
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default HoldBills;
