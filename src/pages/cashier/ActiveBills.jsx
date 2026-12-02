// src/pages/cashier/ActiveBills.jsx
// Open bills (unpaid or partly paid). Data: GET /api/invoices. Refreshes by itself every 10 seconds.
import React, { useState } from "react";
import { FileText, DollarSign, Clock, Pause, Printer, RefreshCw } from "lucide-react";
import { billing, formatMoney, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, when, tableText } from "../../components/billing/BillingUI";
import PayDialog from "../../components/billing/PayDialog";
import ReceiptView from "../../components/billing/ReceiptView";

export function ActiveBills() {
  const { data, loading, error, reload } = useLoad(async () => {
    const [a, b] = await Promise.all([
      billing.listInvoices({ status: "unpaid", limit: 100 }),
      billing.listInvoices({ status: "partially_paid", limit: 100 }),
    ]);
    return [...b.data, ...a.data].sort((x, y) => y.id - x.id);
  }, [], 10000);

  const [paying, setPaying] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [actionError, setActionError] = useState("");

  const hold = async (bill) => {
    setActionError("");
    try {
      await billing.hold(bill.id);
      reload(true);
    } catch (err) {
      setActionError(err.message); // e.g. "Only an unpaid bill can be put on hold."
    }
  };
  const showReceipt = async (bill) => {
    try {
      setReceipt(await billing.getInvoice(bill.id));
    } catch (err) {
      setActionError(err.message);
    }
  };

  const bills = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={FileText} title="Active Unpaid Bills" subtitle="Open bills waiting for payment. Updates every 10 seconds.">
        <button onClick={() => reload()} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </PageHeader>

      <ErrorBox message={error || actionError} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : bills.length === 0 ? (
        <Empty>No open bills. New bills appear here after you create them from an order.</Empty>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {bills.map((b) => (
            <div key={b.id} className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="flex justify-between items-start">
                <span className="font-bold text-blue-600 text-xs">{b.invoiceNumber}</span>
                <StatusBadge status={b.status} />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base">{b.orderType === "dine_in" ? tableText(b.tables) : b.orderType.replace("_", " ")}</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Order {b.orderNumber}{b.customer?.name ? ` • ${b.customer.name}` : ""}
                </p>
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {when(b.createdAt)}
                </p>
                {b.orderStatus !== "ready" && b.orderStatus !== "served" && b.orderStatus !== "completed" && (
                  <p className="text-[10px] text-amber-600 font-bold mt-1">Kitchen: {b.orderStatus}</p>
                )}
              </div>
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">{b.paid > 0 ? `Left of ${formatMoney(b.total)}` : "Total"}</span>
                  <span className="font-black text-slate-900 text-sm">{formatMoney(b.balance)}</span>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => setPaying(b)} className="flex-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" /> Settle
                  </button>
                  {b.status === "unpaid" && (
                    <button onClick={() => hold(b)} title="Put on hold" className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 cursor-pointer">
                      <Pause className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={() => showReceipt(b)} title="Receipt" className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 cursor-pointer">
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {paying && <PayDialog invoice={paying} onClose={() => { setPaying(null); reload(true); }} onPaid={() => reload(true)} />}
      {receipt && <ReceiptView invoice={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}

export default ActiveBills;
