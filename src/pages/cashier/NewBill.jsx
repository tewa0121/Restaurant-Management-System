// src/pages/cashier/NewBill.jsx
// A bill is made FROM an order: pick an order that has no bill yet, then create the bill
// (and take the payment right away if you want). Data: GET /api/invoices/billable-orders.
import React, { useState } from "react";
import { Plus, DollarSign, Loader2, RefreshCw } from "lucide-react";
import { billing, formatMoney, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, when, tableText } from "../../components/billing/BillingUI";
import PayDialog from "../../components/billing/PayDialog";

const KITCHEN_NOTE = {
  pending: "Not started in the kitchen yet",
  preparing: "Being cooked",
  ready: "Ready",
  served: "Served",
  completed: "Completed",
};

export function NewBill() {
  const { data, loading, error, reload } = useLoad(() => billing.billableOrders(), [], 10000);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [created, setCreated] = useState("");
  const [paying, setPaying] = useState(null);

  const create = async (order, thenPay) => {
    setBusyId(order.id);
    setActionError("");
    setCreated("");
    try {
      const invoice = await billing.createInvoice(order.id);
      setCreated(`Bill ${invoice.invoiceNumber} created for order ${order.orderNumber}.`);
      if (thenPay) setPaying(invoice);
      reload(true);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const orders = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={Plus} title="New Bill" subtitle="Orders that do not have a bill yet. Choose one to bill it.">
        <button onClick={() => reload()} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </PageHeader>

      <ErrorBox message={error || actionError} onRetry={reload} />
      {created && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">{created}</div>}

      {loading && !data ? (
        <Loading />
      ) : orders.length === 0 ? (
        <Empty>Every order already has a bill.</Empty>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Where</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Kitchen</th>
                <th className="p-4">Placed</th>
                <th className="p-4 text-right">Total</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold text-blue-600">{o.orderNumber}</td>
                  <td className="p-4 capitalize">{o.type === "dine_in" ? tableText(o.tables) : o.type.replace("_", " ")}</td>
                  <td className="p-4">{o.customerName || "—"}</td>
                  <td className="p-4"><StatusBadge status={o.status} /> <span className="text-slate-400 ml-1">{KITCHEN_NOTE[o.status]}</span></td>
                  <td className="p-4 text-slate-400">{when(o.createdAt)}</td>
                  <td className="p-4 text-right font-black">{formatMoney(o.total)}</td>
                  <td className="p-4">
                    <div className="flex justify-end gap-1.5">
                      <button disabled={busyId === o.id} onClick={() => create(o, false)} className="px-3 py-1.5 rounded-xl border border-slate-200 font-bold cursor-pointer disabled:opacity-50">
                        Create bill
                      </button>
                      <button disabled={busyId === o.id} onClick={() => create(o, true)} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50">
                        {busyId === o.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <DollarSign className="w-3.5 h-3.5" />} Bill &amp; pay
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paying && <PayDialog invoice={paying} onClose={() => { setPaying(null); reload(true); }} onPaid={() => reload(true)} />}
    </div>
  );
}

export default NewBill;
