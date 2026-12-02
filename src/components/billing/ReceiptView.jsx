// src/components/billing/ReceiptView.jsx
// A printable receipt for one invoice (data comes from GET /invoices/:id).
import React from "react";
import { Printer, X } from "lucide-react";
import { formatMoney, methodLabel } from "../../hooks/useBilling";
import { StatusBadge, when, tableText } from "./BillingUI";

export default function ReceiptView({ invoice, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 print:bg-white print:p-0">
      <style>{`@media print { body * { visibility: hidden; } #receipt-print, #receipt-print * { visibility: visible; } #receipt-print { position: absolute; left: 0; top: 0; width: 100%; box-shadow: none; } }`}</style>
      <div id="receipt-print" className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-4 font-mono text-xs text-slate-800 max-h-[92vh] overflow-y-auto">
        <div className="flex justify-between items-start print:hidden">
          <button onClick={() => window.print()} className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-sans font-bold flex items-center gap-1.5 cursor-pointer">
            <Printer className="w-3.5 h-3.5" /> Print
          </button>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="text-center space-y-0.5">
          <p className="text-base font-black">RECEIPT</p>
          <p>{invoice.invoiceNumber}</p>
          <p>Order {invoice.orderNumber} · {tableText(invoice.tables)}</p>
          <p>{when(invoice.createdAt)}</p>
          {invoice.customer?.name && <p>Customer: {invoice.customer.name}</p>}
          <div className="print:hidden pt-1"><StatusBadge status={invoice.status} /></div>
        </div>

        <div className="border-t border-dashed border-slate-300 pt-3 space-y-1">
          {invoice.items.map((i) => (
            <div key={i.id} className="flex justify-between gap-2">
              <span>{i.qty} × {i.name}</span>
              <span>{formatMoney(i.subtotal)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-dashed border-slate-300 pt-3 space-y-1">
          <Row label="Subtotal" value={invoice.subtotal} />
          {invoice.discount > 0 && <Row label="Discount" value={-invoice.discount} />}
          <Row label="Tax" value={invoice.tax} />
          {invoice.deliveryFee > 0 && <Row label="Delivery" value={invoice.deliveryFee} />}
          <div className="flex justify-between font-black text-sm pt-1">
            <span>TOTAL</span>
            <span>{formatMoney(invoice.total)}</span>
          </div>
        </div>

        {invoice.payments.length > 0 && (
          <div className="border-t border-dashed border-slate-300 pt-3 space-y-1">
            {invoice.payments.map((p) => (
              <div key={p.id} className="flex justify-between gap-2">
                <span>{methodLabel(p.method)}{p.reference ? ` (${p.reference})` : ""}</span>
                <span>{formatMoney(p.amount)}</span>
              </div>
            ))}
            {invoice.refunds.filter((r) => r.status === "approved").map((r) => (
              <div key={r.id} className="flex justify-between gap-2 text-rose-600">
                <span>Refund</span>
                <span>-{formatMoney(r.amount)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold">
              <span>Balance</span>
              <span>{formatMoney(invoice.balance)}</span>
            </div>
          </div>
        )}
        <p className="text-center text-slate-400 pt-2">Thank you!</p>
      </div>
    </div>
  );
}

const Row = ({ label, value }) => (
  <div className="flex justify-between">
    <span>{label}</span>
    <span>{formatMoney(value)}</span>
  </div>
);
