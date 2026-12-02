// src/components/billing/BillingUI.jsx
// Small pieces shared by the cashier pages: header, error box, status badge, pager, spinner.
import React from "react";
import { AlertCircle, Loader2, ChevronLeft, ChevronRight } from "lucide-react";

export function PageHeader({ icon: Icon, color = "text-blue-500", title, subtitle, children }) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 border-slate-200">
      <div>
        <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
          {Icon && <Icon className={`w-6 h-6 ${color}`} />} {title}
        </h1>
        {subtitle && <p className="text-xs text-slate-500 font-medium">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function ErrorBox({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
      <AlertCircle className="w-4 h-4 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button onClick={() => onRetry()} className="underline font-bold cursor-pointer">
          Try again
        </button>
      )}
    </div>
  );
}

export function Loading({ text = "Loading..." }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-xs font-bold text-slate-400">
      <Loader2 className="w-4 h-4 animate-spin" /> {text}
    </div>
  );
}

export function Empty({ children }) {
  return (
    <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 shadow-sm text-slate-400 font-bold text-xs">
      {children}
    </div>
  );
}

const STATUS_STYLES = {
  unpaid: "bg-amber-100 text-amber-700",
  partially_paid: "bg-sky-100 text-sky-700",
  paid: "bg-emerald-100 text-emerald-700",
  held: "bg-slate-200 text-slate-700",
  refunded: "bg-rose-100 text-rose-700",
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-emerald-100 text-emerald-700",
  rejected: "bg-rose-100 text-rose-700",
  completed: "bg-emerald-100 text-emerald-700",
};
export function StatusBadge({ status }) {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${STATUS_STYLES[status] || "bg-slate-100 text-slate-600"}`}>
      {String(status || "").replace(/_/g, " ")}
    </span>
  );
}

export function Pager({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
      <span>
        Page {meta.page} of {meta.pages} · {meta.total} records
      </span>
      <div className="flex gap-2">
        <button
          disabled={meta.page <= 1}
          onClick={() => onPage(meta.page - 1)}
          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          disabled={meta.page >= meta.pages}
          onClick={() => onPage(meta.page + 1)}
          className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export const when = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};
export const tableText = (tables) => (tables && tables.length ? `Table ${tables.join(", ")}` : "No table");
