// src/pages/cashier/Refunds.jsx
// Refund requests. Cashiers see the list; managers (and admins) also get Approve / Reject.
// The server enforces the rule too: nobody can approve their own request (except an admin).
// Data: GET /api/refunds, PATCH /api/refunds/:id
import React, { useState } from "react";
import { RotateCcw, Check, X } from "lucide-react";
import { billing, formatMoney, methodLabel, useLoad } from "../../hooks/useBilling";
import { useRole } from "../../hooks/useRole";
import { PageHeader, ErrorBox, Loading, Empty, StatusBadge, Pager, when } from "../../components/billing/BillingUI";

export function Refunds() {
  const { isManager, isAdmin } = useRole();
  const canDecide = isManager || isAdmin;
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useLoad(() => billing.listRefunds({ status, page, limit: 20 }), [status, page], 15000);
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const decide = async (refund, decision) => {
    setBusyId(refund.id);
    setActionError("");
    try {
      await billing.decideRefund(refund.id, decision);
      reload(true);
    } catch (err) {
      setActionError(err.message); // e.g. "You cannot approve your own refund request."
    } finally {
      setBusyId(null);
    }
  };

  const rows = data || [];
  return (
    <div className="p-6 space-y-6 bg-[#F8FAFC] min-h-screen text-slate-800 font-sans">
      <PageHeader icon={RotateCcw} color="text-rose-500" title="Refunds & Returns" subtitle={canDecide ? "Approve or reject refund requests from the cashiers." : "Your refund requests and their decisions. A manager approves them."}>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
          <option value="">All</option>
          <option value="pending">Waiting for approval</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </PageHeader>

      <ErrorBox message={error || actionError} onRetry={reload} />
      {loading && !data ? (
        <Loading />
      ) : rows.length === 0 ? (
        <Empty>No refund requests{status ? ` with status "${status}"` : ""}.</Empty>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
              <tr>
                <th className="p-4">Bill</th><th className="p-4">Method</th><th className="p-4">Amount</th>
                <th className="p-4">Reason</th><th className="p-4">Requested by</th><th className="p-4">Decision</th>
                <th className="p-4">Date</th>{canDecide && <th className="p-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/50">
                  <td className="p-4 font-bold text-blue-600">{r.invoiceNumber}</td>
                  <td className="p-4">{methodLabel(r.method)}</td>
                  <td className="p-4 font-black">{formatMoney(r.amount)}</td>
                  <td className="p-4 text-slate-500 max-w-[220px]">{r.reason}</td>
                  <td className="p-4">{r.requestedBy || "—"}</td>
                  <td className="p-4"><StatusBadge status={r.status} />{r.approvedBy && <span className="block text-[10px] text-slate-400 mt-0.5">by {r.approvedBy}</span>}</td>
                  <td className="p-4 text-slate-400">{when(r.createdAt)}</td>
                  {canDecide && (
                    <td className="p-4">
                      {r.status === "pending" && (
                        <div className="flex justify-end gap-1.5">
                          <button disabled={busyId === r.id} onClick={() => decide(r, "approve")} className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"><Check className="w-3.5 h-3.5" /> Approve</button>
                          <button disabled={busyId === r.id} onClick={() => decide(r, "reject")} className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-rose-600 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"><X className="w-3.5 h-3.5" /> Reject</button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager meta={meta} onPage={setPage} />
    </div>
  );
}

export default Refunds;
