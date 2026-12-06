// src/components/billing/PayDialog.jsx
// Takes a payment for ONE invoice. The server decides everything that matters
// (balance, change, completing the order); this dialog only collects what the cashier typed
// and shows the server's reason when something is refused.
import React, { useState } from "react";
import { X, Loader2, CheckCircle2 } from "lucide-react";
import { billing, formatMoney, PAYMENT_METHODS, getCashierPrefs } from "../../hooks/useBilling";
import { ErrorBox } from "./BillingUI";
import ReceiptView from "./ReceiptView";

export default function PayDialog({ invoice, onClose, onPaid }) {
  const [method, setMethod] = useState(getCashierPrefs().defaultMethod); // from Cashier Settings
  const [amount, setAmount] = useState(invoice.balance.toFixed(2));
  const [tendered, setTendered] = useState("");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const chosen = PAYMENT_METHODS.find((m) => m.value === method);
  const amountNum = Number(amount);
  const change = method === "cash" && tendered !== "" ? Number(tendered) - amountNum : 0;

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const body = { method, amount };
      if (method === "cash" && tendered !== "") body.tendered = tendered;
      if (reference.trim()) body.transactionId = reference.trim();
      const out = await billing.pay(invoice.id, body);
      setResult(out);
      if (out.invoice.status === "paid" && getCashierPrefs().autoReceipt) setReceipt(out.invoice); // Cashier Settings: show the receipt
      onPaid && onPaid(out);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-black text-slate-900">Take payment</h2>
            <p className="text-xs text-slate-500 font-medium">
              {invoice.invoiceNumber} · Order {invoice.orderNumber}
            </p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {result ? (
          <div className="space-y-3 text-center py-4">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <p className="font-black text-slate-900">
              {result.invoice.status === "paid" ? "Bill fully paid" : "Payment received"}
            </p>
            {result.change > 0 && (
              <p className="text-sm font-bold text-amber-600">Give change: {formatMoney(result.change)}</p>
            )}
            {result.invoice.balance > 0 && (
              <p className="text-xs text-slate-500 font-medium">Still to pay: {formatMoney(result.invoice.balance)}</p>
            )}
            {result.orderCompleted && (
              <p className="text-xs text-emerald-600 font-bold">The order was completed and its table released.</p>
            )}
            <div className="flex justify-center gap-2">
              <button onClick={() => setReceipt(result.invoice)} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer">
                Receipt
              </button>
              <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer">
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[["Total", invoice.total], ["Paid", invoice.paid], ["Balance", invoice.balance]].map(([k, v]) => (
                <div key={k} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] uppercase font-bold text-slate-400">{k}</p>
                  <p className="font-black text-slate-900 text-sm">{formatMoney(v)}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMethod(m.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    method === m.value ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <label className="block text-xs font-bold text-slate-600">
              Amount to pay now
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
              />
            </label>

            {method === "cash" && (
              <label className="block text-xs font-bold text-slate-600">
                Cash received (optional, to work out the change)
                <input
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value)}
                  inputMode="decimal"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                />
                {change > 0 && <span className="text-amber-600">Change: {formatMoney(change)}</span>}
              </label>
            )}

            {(chosen?.needsReference || method === "card") && (
              <label className="block text-xs font-bold text-slate-600">
                {chosen?.needsReference ? "Transaction reference (required)" : "Card slip / reference (optional)"}
                <input
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                />
              </label>
            )}

            <ErrorBox message={error} />

            <div className="flex justify-end gap-2">
              <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer">
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Confirm payment
              </button>
            </div>
          </>
        )}
      </div>
      {receipt && <ReceiptView invoice={receipt} onClose={() => setReceipt(null)} />}
    </div>
  );
}
