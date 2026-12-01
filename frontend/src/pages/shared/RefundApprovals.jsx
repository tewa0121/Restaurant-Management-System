import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Check, X, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import refundService from '../../services/refundService';
import useCurrency from '../../hooks/useCurrency';
import { useNotification } from '../../hooks/useNotification';
import usePolling from '../../hooks/usePolling';
import { formatDateTime } from '../../utils/orderStatus';

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'all', label: 'All' },
];

const STATUS_STYLE = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
};

const methodLabel = (method) => {
  const text = String(method || '').replace(/_/g, ' ').trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '—';
};

const timeOf = (refund) => new Date(refund.created_at || refund.createdAt || 0).getTime() || 0;

export default function RefundApprovals() {
  const { formatMoney } = useCurrency();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [refunds, setRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('pending');
  const [confirming, setConfirming] = useState(null); // { id, action }
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const list = await refundService.getRefunds({ limit: 200 });
      if (mounted.current) setRefunds(list);
    } catch (err) {
      if (mounted.current && !silent) setError(err.message || 'Could not load the refund requests.');
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // New requests from cashiers show up without a manual refresh.
  usePolling(() => load({ silent: true }), 30000);

  const counts = useMemo(() => {
    const result = { pending: 0, approved: 0, rejected: 0, all: refunds.length };
    refunds.forEach((r) => {
      if (result[r.status] !== undefined) result[r.status] += 1;
    });
    return result;
  }, [refunds]);

  const pendingTotal = useMemo(
    () => refunds.filter((r) => r.status === 'pending').reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [refunds]
  );

  const visible = useMemo(() => {
    const list = tab === 'all' ? refunds : refunds.filter((r) => r.status === tab);
    // Oldest pending request first, so nothing waits forever; history newest first.
    return [...list].sort((a, b) => (tab === 'pending' ? timeOf(a) - timeOf(b) : timeOf(b) - timeOf(a)));
  }, [refunds, tab]);

  const handleAction = async (refund, action) => {
    if (busyId) return;
    setBusyId(refund.id);
    setError('');
    try {
      if (action === 'approve') await refundService.approveRefund(refund.id);
      else await refundService.rejectRefund(refund.id);
      showNotification(
        action === 'approve'
          ? `Refund of ${formatMoney(refund.amount)} approved.`
          : 'Refund request rejected.',
        'success'
      );
    } catch (err) {
      // For example "already approved" by another manager: show it, then refresh the list.
      setError(err.message || 'The refund could not be processed.');
    } finally {
      if (mounted.current) {
        setConfirming(null);
        setBusyId(null);
      }
      load({ silent: true });
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-emerald-600" /> Refund Approvals
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Review refund requests made by cashiers. Approving a refund reduces the invoice.
          </p>
        </div>
        <button
          type="button"
          onClick={() => load()}
          aria-label="Refresh refund requests"
          className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
        >
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4">
          <p className="text-sm text-gray-500 dark:text-slate-400">Waiting for a decision</p>
          <p className="text-2xl font-black mt-1">{counts.pending}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4">
          <p className="text-sm text-gray-500 dark:text-slate-400">Pending amount</p>
          <p className="text-2xl font-black mt-1">{formatMoney(pendingTotal)}</p>
        </div>
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4">
          <p className="text-sm text-gray-500 dark:text-slate-400">Approved / rejected</p>
          <p className="text-2xl font-black mt-1">
            {counts.approved} / {counts.rejected}
          </p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter refunds">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
              tab === t.key
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-[#0B1426] text-gray-600 dark:text-slate-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white dark:bg-[#0B1426] rounded-2xl p-5 border border-gray-100 dark:border-gray-800 animate-pulse space-y-3">
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
              <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-slate-400">
          {tab === 'pending' ? 'No refund requests are waiting for a decision.' : 'No refunds in this view.'}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((refund) => {
            const status = String(refund.status || '').toLowerCase();
            const isPending = status === 'pending';
            const isConfirming = confirming?.id === refund.id;
            const busy = busyId === refund.id;
            const processedAt = refund.processed_at || refund.processedAt;

            return (
              <div
                key={refund.id}
                className="bg-white dark:bg-[#0B1426] rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-extrabold break-words">
                      Invoice {refund.invoiceNumber || `#${refund.invoiceId}`}
                      {refund.orderNumber ? ` · Order ${refund.orderNumber}` : ''}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      {methodLabel(refund.method)} payment of {formatMoney(refund.payment_amount)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-bold px-3 py-1 rounded-full border ${
                      STATUS_STYLE[status] || 'bg-gray-100 text-gray-700 border-gray-200'
                    }`}
                  >
                    {refund.statusLabel || status}
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-gray-500 dark:text-slate-400">Refund amount</span>
                  <span className="text-xl font-black text-rose-600">{formatMoney(refund.amount)}</span>
                </div>

                <p className="text-sm bg-gray-50 dark:bg-gray-800/60 rounded-xl p-3 break-words">
                  <span className="font-bold">Reason: </span>
                  {refund.reason}
                </p>

                <p className="text-xs text-gray-500 dark:text-slate-400">
                  Requested by <span className="font-semibold">{refund.requestedBy || 'unknown'}</span> on{' '}
                  {formatDateTime(refund.created_at || refund.createdAt)}
                  {!isPending && refund.approvedBy
                    ? ` · ${status === 'approved' ? 'Approved' : 'Rejected'} by ${refund.approvedBy}${
                        processedAt ? ` on ${formatDateTime(processedAt)}` : ''
                      }`
                    : ''}
                </p>

                {isPending && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {isConfirming ? (
                      <>
                        <span className="text-sm font-semibold mr-1">
                          {confirming.action === 'approve'
                            ? `Approve and refund ${formatMoney(refund.amount)}?`
                            : 'Reject this request?'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAction(refund, confirming.action)}
                          disabled={busy}
                          className={`px-4 py-2 rounded-xl text-sm font-bold text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer ${
                            confirming.action === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                          }`}
                        >
                          {busy && <Loader2 size={14} className="animate-spin" />}
                          Yes, confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirming(null)}
                          disabled={busy}
                          className="px-4 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirming({ id: refund.id, action: 'approve' })}
                          disabled={Boolean(busyId)}
                          className="px-4 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirming({ id: refund.id, action: 'reject' })}
                          disabled={Boolean(busyId)}
                          className="px-4 py-2 rounded-xl text-sm font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                        >
                          <X size={14} /> Reject
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}