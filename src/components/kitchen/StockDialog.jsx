// src/components/kitchen/StockDialog.jsx
// Record waste or a count correction for ONE ingredient (a manager can also record goods received).
// The server checks everything (reason, never below zero) and its message is shown as it is.
import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { stockApi, unitText } from "../../hooks/useKitchen";
import { useRole } from "../../hooks/useRole";
import { ErrorBox } from "./KitchenUI";

const KINDS = {
  waste: { label: "Waste / spoiled", body: { type: "waste" }, hint: "Stock goes down. For example: burnt, dropped, expired." },
  count_down: { label: "Count: less than shown", body: { type: "adjustment", direction: "decrease" }, hint: "You counted less than the system says." },
  count_up: { label: "Count: more than shown", body: { type: "adjustment", direction: "increase" }, hint: "You counted more than the system says." },
  purchase: { label: "Goods received", body: { type: "purchase" }, hint: "Stock goes up. Managers only.", managerOnly: true },
};

export default function StockDialog({ ingredient, onClose, onDone }) {
  const { isManager, isAdmin } = useRole();
  const kinds = Object.entries(KINDS).filter(([, k]) => !k.managerOnly || isManager || isAdmin);
  const [kind, setKind] = useState("waste");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      await stockApi.adjust(ingredient.id, { ...KINDS[kind].body, quantity, reason });
      onDone();
    } catch (err) {
      setError(err.message); // e.g. "Only 9.50 kg of Chicken is in stock."
    } finally {
      setBusy(false);
    }
  };

  const input = "mt-1 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm font-bold";
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-slate-800 dark:text-slate-100">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="font-black">{ingredient.name}</h2>
            <p className="text-xs text-slate-500">In stock now: {unitText(ingredient.stock, ingredient.unit)}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {kinds.map(([key, k]) => (
            <button key={key} onClick={() => setKind(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${kind === key ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-200 dark:border-slate-700"}`}>
              {k.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-400 font-medium">{KINDS[kind].hint}</p>

        <label className="block text-xs font-bold">
          Quantity ({ingredient.unit})
          <input value={quantity} onChange={(e) => setQuantity(e.target.value)} inputMode="decimal" className={input} placeholder="0.50" />
        </label>
        <label className="block text-xs font-bold">
          {kind === "purchase" ? "Note (optional)" : "Reason (required)"}
          <input value={reason} onChange={(e) => setReason(e.target.value)} className={input} placeholder={kind === "purchase" ? "Invoice number" : "burnt on the grill"} />
        </label>

        <ErrorBox message={error} />
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer">Cancel</button>
          <button onClick={submit} disabled={busy} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-60 cursor-pointer">
            {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Save
          </button>
        </div>
      </div>
    </div>
  );
}
