// src/pages/cashier/Settings.jsx
// Settings for THIS till (saved in this browser): the payment method that is pre-selected, and whether
// the receipt opens after a bill is fully paid. Tax and delivery fee are restaurant settings that only a
// manager changes; they are shown here, read-only, straight from the server.
import React, { useState } from "react";
import { Settings as SettingsIcon, CreditCard, Printer, Percent } from "lucide-react";
import { billing, getCashierPrefs, saveCashierPrefs, formatMoney, PAYMENT_METHODS, useLoad } from "../../hooks/useBilling";
import { PageHeader, ErrorBox } from "../../components/billing/BillingUI";

export function Settings() {
  const [prefs, setPrefs] = useState(getCashierPrefs());
  const pricing = useLoad(() => billing.pricing(), []);
  const update = (patch) => setPrefs(saveCashierPrefs(patch));
  const p = pricing.data;

  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={SettingsIcon} color="text-slate-500" title="Cashier Settings" subtitle="Saved on this device only." />
      <div className="max-w-xl space-y-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-blue-500 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-slate-900">Default payment method</p>
              <p className="text-[11px] text-slate-400">Pre-selected when you take a payment.</p>
            </div>
          </div>
          <select value={prefs.defaultMethod} onChange={(e) => update({ defaultMethod: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
            {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Printer className="w-5 h-5 text-emerald-500 mt-0.5" />
            <div>
              <p className="font-bold text-sm text-slate-900">Show the receipt after full payment</p>
              <p className="text-[11px] text-slate-400">Opens the printable receipt as soon as a bill is paid in full.</p>
            </div>
          </div>
          <button role="switch" aria-checked={prefs.autoReceipt} onClick={() => update({ autoReceipt: !prefs.autoReceipt })}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${prefs.autoReceipt ? "bg-emerald-500" : "bg-slate-300"}`}>
            <span className={`block w-5 h-5 rounded-full bg-white transition-transform ${prefs.autoReceipt ? "translate-x-5" : ""}`} />
          </button>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex items-start gap-3">
          <Percent className="w-5 h-5 text-amber-500 mt-0.5" />
          <div>
            <p className="font-bold text-sm text-slate-900">Restaurant pricing (set by the manager)</p>
            <ErrorBox message={pricing.error} onRetry={pricing.reload} />
            {p && (
              <p className="text-xs font-medium text-slate-600 mt-1">
                Tax {p.taxRate}% · Delivery fee {formatMoney(p.deliveryFee)} · Currency {p.currency}
              </p>
            )}
            <p className="text-[11px] text-slate-400 mt-1">Every bill uses the tax rate the order was placed with. You cannot change prices or tax at the till.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Settings;
