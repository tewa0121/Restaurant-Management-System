import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ClipboardList, Plus, Trash2, X, RefreshCw, Loader2, AlertCircle, ChevronDown, ChevronUp, Send, PackageCheck,
} from 'lucide-react';
import purchaseOrderService from '../../services/purchaseOrderService';
import supplierService from '../../services/supplierService';
import inventoryService from '../../services/inventoryService';
import useCurrency from '../../hooks/useCurrency';
import { useNotification } from '../../hooks/useNotification';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'draft', label: 'Draft' },
  { key: 'sent', label: 'Sent' },
  { key: 'received', label: 'Received' },
  { key: 'cancelled', label: 'Cancelled' },
];

const STATUS_STYLE = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  sent: 'bg-blue-50 text-blue-700 border-blue-200',
  received: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

const pad = (n) => String(n).padStart(2, '0');
const todayInput = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const fmtQty = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const inputClass =
  'w-full px-3 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:border-emerald-500';

const emptyForm = () => ({
  mode: 'create',
  id: null,
  supplierId: '',
  orderDate: todayInput(),
  expectedDelivery: '',
  lines: [{ ingredientId: '', quantity: '', unitCost: '' }],
});

export default function PurchaseOrders() {
  const { formatMoney } = useCurrency();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [orders, setOrders] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('all');

  const [expandedId, setExpandedId] = useState(null);
  const [details, setDetails] = useState({}); // id -> purchase order with items
  const [receiveInputs, setReceiveInputs] = useState({}); // itemId -> quantity text
  const [confirm, setConfirm] = useState(null); // { id, action }
  const [busyId, setBusyId] = useState(null);

  const [form, setForm] = useState(null); // null = dialog closed
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadOrders = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const list = await purchaseOrderService.getPurchaseOrders({ limit: 200 });
      if (mounted.current) setOrders(list);
    } catch (err) {
      if (mounted.current && !silent) setError(err.message || 'Could not load the purchase orders.');
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    Promise.all([supplierService.getSuppliers({ limit: 200 }), inventoryService.getInventory({ limit: 200 })])
      .then(([s, i]) => {
        if (!mounted.current) return;
        setSuppliers(Array.isArray(s) ? s : []);
        setIngredients(Array.isArray(i) ? i : []);
      })
      .catch((err) => {
        if (mounted.current) setError(err.message || 'Could not load suppliers and ingredients.');
      });
  }, [loadOrders]);

  const ingredientById = useMemo(() => {
    const map = new Map();
    ingredients.forEach((i) => map.set(Number(i.id), i));
    return map;
  }, [ingredients]);

  const counts = useMemo(() => {
    const result = { all: orders.length, draft: 0, sent: 0, received: 0, cancelled: 0 };
    orders.forEach((o) => {
      if (result[o.status] !== undefined) result[o.status] += 1;
    });
    return result;
  }, [orders]);

  const visible = tab === 'all' ? orders : orders.filter((o) => o.status === tab);

  // ---------- details (items of one order) ----------
  const loadDetails = useCallback(async (id) => {
    try {
      const po = await purchaseOrderService.getPurchaseOrder(id);
      if (!mounted.current) return null;
      setDetails((prev) => ({ ...prev, [id]: po }));
      return po;
    } catch (err) {
      if (mounted.current) setError(err.message || 'Could not load the purchase order.');
      return null;
    }
  }, []);

  const toggleExpand = async (id) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    setConfirm(null);
    if (!details[id]) await loadDetails(id);
  };

  // ---------- actions on an order ----------
  const afterChange = async (id) => {
    await loadOrders({ silent: true });
    if (id) await loadDetails(id);
  };

  const runAction = async (order, action) => {
    if (busyId) return;
    setBusyId(order.id);
    setError('');
    try {
      if (action === 'send') await purchaseOrderService.sendPurchaseOrder(order.id);
      if (action === 'cancel') await purchaseOrderService.cancelPurchaseOrder(order.id);
      if (action === 'delete') await purchaseOrderService.deletePurchaseOrder(order.id);
      showNotification(
        { send: `${order.poNumber} sent to the supplier.`, cancel: `${order.poNumber} cancelled.`, delete: `${order.poNumber} deleted.` }[action],
        'success'
      );
      if (action === 'delete') {
        setExpandedId(null);
        await loadOrders({ silent: true });
      } else {
        await afterChange(order.id);
      }
    } catch (err) {
      setError(err.message || 'The action could not be completed.');
      await loadOrders({ silent: true });
    } finally {
      if (mounted.current) {
        setBusyId(null);
        setConfirm(null);
      }
    }
  };

  const receive = async (order, mode) => {
    if (busyId) return;
    const po = details[order.id];
    let payload;
    if (mode === 'all') {
      payload = { receiveAll: true };
    } else {
      const items = (po?.items || [])
        .map((item) => ({ itemId: item.id, quantityReceived: Number(receiveInputs[item.id] ?? item.remaining) }))
        .filter((line) => Number.isFinite(line.quantityReceived) && line.quantityReceived > 0);
      if (items.length === 0) {
        setError('Enter a quantity to receive for at least one item.');
        return;
      }
      payload = { items };
    }

    setBusyId(order.id);
    setError('');
    try {
      await purchaseOrderService.receivePurchaseOrder(order.id, payload);
      showNotification('Goods received. Your stock was updated.', 'success');
      setReceiveInputs({});
      await afterChange(order.id);
    } catch (err) {
      setError(err.message || 'The goods could not be received.');
    } finally {
      if (mounted.current) setBusyId(null);
    }
  };

  // ---------- create / edit dialog ----------
  const openCreate = async () => {
    setForm(emptyForm());
    setFormError('');
    try {
      const groups = await purchaseOrderService.getSuggestions();
      if (mounted.current) setSuggestions(groups);
    } catch {
      setSuggestions([]);
    }
  };

  const openEdit = async (order) => {
    setFormError('');
    const po = details[order.id] || (await loadDetails(order.id));
    if (!po) return;
    setSuggestions([]);
    setForm({
      mode: 'edit',
      id: order.id,
      supplierId: String(po.supplierId ?? ''),
      orderDate: po.orderDate || todayInput(),
      expectedDelivery: po.expectedDelivery || '',
      lines: (po.items || []).map((item) => ({
        ingredientId: String(item.ingredientId),
        quantity: String(item.quantity),
        unitCost: String(item.unitCost),
      })),
    });
  };

  useEffect(() => {
    if (!form) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) setForm(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [form, saving]);

  const setHeader = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const setLine = (index, patch) =>
    setForm((prev) => ({ ...prev, lines: prev.lines.map((line, i) => (i === index ? { ...line, ...patch } : line)) }));

  const chooseIngredient = (index, ingredientId) => {
    const ing = ingredientById.get(Number(ingredientId));
    // suggest the ingredient's last known price
    setLine(index, { ingredientId, unitCost: ing ? String(ing.costPerUnit ?? ing.cost_per_unit ?? '') : '' });
  };

  const addLine = () => setForm((prev) => ({ ...prev, lines: [...prev.lines, { ingredientId: '', quantity: '', unitCost: '' }] }));
  const removeLine = (index) =>
    setForm((prev) => ({ ...prev, lines: prev.lines.length > 1 ? prev.lines.filter((_, i) => i !== index) : prev.lines }));

  const applySuggestion = (value) => {
    const group = suggestions[Number(value)];
    if (!group) return;
    setForm((prev) => ({
      ...prev,
      supplierId: group.supplierId ? String(group.supplierId) : prev.supplierId,
      lines: group.items.map((item) => ({
        ingredientId: String(item.ingredientId),
        quantity: String(item.suggestedQuantity),
        unitCost: String(item.unitCost ?? ''),
      })),
    }));
  };

  const formTotal = form
    ? form.lines.reduce((sum, line) => sum + (Number(line.quantity) || 0) * (Number(line.unitCost) || 0), 0)
    : 0;

  const validateForm = () => {
    if (!form.supplierId) return 'Choose a supplier.';
    const seen = new Set();
    for (const line of form.lines) {
      if (!line.ingredientId) return 'Choose an ingredient for every row.';
      if (seen.has(line.ingredientId)) return 'An ingredient can only appear once in an order.';
      seen.add(line.ingredientId);
      if (!(Number(line.quantity) >= 0.01)) return 'Each quantity must be at least 0.01.';
      if (line.unitCost !== '' && !(Number(line.unitCost) >= 0)) return 'Unit costs cannot be negative.';
    }
    return '';
  };

  const submitForm = async (send) => {
    if (saving) return;
    const problem = validateForm();
    if (problem) {
      setFormError(problem);
      return;
    }
    setSaving(true);
    setFormError('');
    const payload = {
      supplierId: Number(form.supplierId),
      orderDate: form.orderDate || todayInput(),
      ...(form.expectedDelivery ? { expectedDelivery: form.expectedDelivery } : {}),
      items: form.lines.map((line) => ({
        ingredientId: Number(line.ingredientId),
        quantity: Number(line.quantity),
        ...(line.unitCost !== '' ? { unitCost: Number(line.unitCost) } : {}),
      })),
    };
    try {
      if (form.mode === 'edit') {
        await purchaseOrderService.updatePurchaseOrder(form.id, payload);
        showNotification('Purchase order updated.', 'success');
      } else {
        await purchaseOrderService.createPurchaseOrder({ ...payload, send });
        showNotification(send ? 'Purchase order created and sent.' : 'Purchase order saved as a draft.', 'success');
      }
      const editedId = form.mode === 'edit' ? form.id : null;
      setForm(null);
      await loadOrders({ silent: true });
      if (editedId) await loadDetails(editedId);
    } catch (err) {
      setFormError(err.message || 'Could not save the purchase order.');
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  const isEdit = form?.mode === 'edit';

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-emerald-600" /> Purchase Orders
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Order ingredients from your suppliers. Receiving goods adds them to your stock automatically.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => loadOrders()} aria-label="Refresh" className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
            <RefreshCw size={16} />
          </button>
          <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold cursor-pointer">
            <Plus size={16} /> New purchase order
          </button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter by status">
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
            <div key={i} className="bg-white dark:bg-[#0B1426] rounded-2xl border border-gray-100 dark:border-gray-800 animate-pulse h-20" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-slate-400">
          {orders.length === 0 ? 'No purchase orders yet.' : 'No purchase orders in this view.'}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((order) => {
            const expanded = expandedId === order.id;
            const po = details[order.id];
            const busy = busyId === order.id;
            const confirming = confirm?.id === order.id ? confirm.action : null;
            return (
              <div key={order.id} className="bg-white dark:bg-[#0B1426] rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
                <button
                  type="button"
                  onClick={() => toggleExpand(order.id)}
                  aria-expanded={expanded}
                  className="w-full text-left p-4 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-extrabold break-words">
                      {order.poNumber} · {order.supplier || 'Supplier'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      {order.itemCount ?? order.item_count} item{(order.itemCount ?? order.item_count) === 1 ? '' : 's'} · {order.orderDate}
                      {order.expectedDelivery ? ` · expected ${order.expectedDelivery}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-black">{formatMoney(order.total)}</span>
                    <span className={`text-sm font-bold px-3 py-1 rounded-full border ${STATUS_STYLE[order.status] || ''}`}>{order.statusLabel || order.status}</span>
                    {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </button>

                {expanded && (
                  <div className="border-t border-gray-100 dark:border-gray-800 p-4 space-y-4">
                    {!po ? (
                      <p className="text-sm text-gray-400">Loading items...</p>
                    ) : (
                      <>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="text-left text-xs text-gray-500 dark:text-slate-400">
                                <th className="py-1.5 pr-3 font-bold">Ingredient</th>
                                <th className="py-1.5 pr-3 font-bold text-right">Ordered</th>
                                <th className="py-1.5 pr-3 font-bold text-right">Received</th>
                                <th className="py-1.5 pr-3 font-bold text-right">Unit cost</th>
                                <th className="py-1.5 font-bold text-right">Line total</th>
                                {order.status === 'sent' && <th className="py-1.5 pl-3 font-bold text-right">Receive now</th>}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                              {(po.items || []).map((item) => (
                                <tr key={item.id}>
                                  <td className="py-2 pr-3 font-semibold">{item.name}</td>
                                  <td className="py-2 pr-3 text-right whitespace-nowrap">{fmtQty(item.quantity)} {item.unit}</td>
                                  <td className="py-2 pr-3 text-right whitespace-nowrap">{fmtQty(item.quantity_received)} {item.unit}</td>
                                  <td className="py-2 pr-3 text-right whitespace-nowrap">{formatMoney(item.unitCost)}</td>
                                  <td className="py-2 text-right whitespace-nowrap">{formatMoney(item.lineTotal)}</td>
                                  {order.status === 'sent' && (
                                    <td className="py-2 pl-3 text-right">
                                      {item.remaining > 0 ? (
                                        <input
                                          type="number"
                                          inputMode="decimal"
                                          min="0"
                                          step="0.01"
                                          max={item.remaining}
                                          value={receiveInputs[item.id] ?? String(item.remaining)}
                                          onChange={(e) => setReceiveInputs((prev) => ({ ...prev, [item.id]: e.target.value }))}
                                          aria-label={`Quantity received of ${item.name}`}
                                          className="w-24 px-2 py-1.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-right outline-none focus:border-emerald-500"
                                        />
                                      ) : (
                                        <span className="text-xs text-emerald-600 font-bold">Complete</span>
                                      )}
                                    </td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {order.received_by_name && (
                          <p className="text-xs text-gray-500 dark:text-slate-400">Received by {order.received_by_name}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-2">
                          {confirming ? (
                            <>
                              <span className="text-sm font-semibold mr-1">
                                {confirming === 'send' && 'Send this order to the supplier?'}
                                {confirming === 'cancel' && 'Cancel this order?'}
                                {confirming === 'delete' && 'Delete this order permanently?'}
                              </span>
                              <button
                                type="button"
                                onClick={() => runAction(order, confirming)}
                                disabled={busy}
                                className={`px-4 py-2 rounded-xl text-sm font-bold text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer ${
                                  confirming === 'send' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                                }`}
                              >
                                {busy && <Loader2 size={14} className="animate-spin" />}
                                Yes, confirm
                              </button>
                              <button type="button" onClick={() => setConfirm(null)} disabled={busy} className="px-4 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                                Back
                              </button>
                            </>
                          ) : (
                            <>
                              {order.status === 'draft' && (
                                <>
                                  <button type="button" onClick={() => openEdit(order)} className="px-4 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                                    Edit
                                  </button>
                                  <button type="button" onClick={() => setConfirm({ id: order.id, action: 'send' })} className="px-4 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 cursor-pointer">
                                    <Send size={14} /> Send
                                  </button>
                                </>
                              )}
                              {order.status === 'sent' && (
                                <>
                                  <button type="button" onClick={() => receive(order, 'entered')} disabled={busy} className="px-4 py-2 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer">
                                    {busy ? <Loader2 size={14} className="animate-spin" /> : <PackageCheck size={14} />} Receive entered quantities
                                  </button>
                                  <button type="button" onClick={() => receive(order, 'all')} disabled={busy} className="px-4 py-2 rounded-xl text-sm font-bold border border-emerald-300 text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 cursor-pointer">
                                    Receive everything
                                  </button>
                                </>
                              )}
                              {['draft', 'sent'].includes(order.status) && (
                                <button type="button" onClick={() => setConfirm({ id: order.id, action: 'cancel' })} className="px-4 py-2 rounded-xl text-sm font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer">
                                  Cancel order
                                </button>
                              )}
                              {['draft', 'cancelled'].includes(order.status) && (
                                <button type="button" onClick={() => setConfirm({ id: order.id, action: 'delete' })} aria-label={`Delete ${order.poNumber}`} className="px-3 py-2 rounded-xl text-sm font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer">
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* create / edit dialog */}
      {form && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setForm(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isEdit ? 'Edit purchase order' : 'New purchase order'}
            className="bg-white dark:bg-[#0B1426] rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-lg font-black">{isEdit ? 'Edit purchase order' : 'New purchase order'}</h2>
              <button type="button" onClick={() => setForm(null)} disabled={saving} aria-label="Close" className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {formError && (
                <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
                  {formError}
                </div>
              )}

              {!isEdit && suggestions.length > 0 && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-xl space-y-2">
                  <label htmlFor="po-suggest" className="block text-sm font-bold text-amber-900 dark:text-amber-200">
                    Ingredients running low
                  </label>
                  <select id="po-suggest" defaultValue="" onChange={(e) => applySuggestion(e.target.value)} className={inputClass}>
                    <option value="">Fill the order from a low-stock list...</option>
                    {suggestions.map((group, index) => (
                      <option key={index} value={index}>
                        {group.supplierName} — {group.items.length} item{group.items.length === 1 ? '' : 's'} (about {formatMoney(group.estimatedTotal)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="po-supplier" className="block text-sm font-bold mb-1">Supplier</label>
                  <select id="po-supplier" value={form.supplierId} onChange={setHeader('supplierId')} className={inputClass}>
                    <option value="">Choose a supplier</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name || s.companyName || s.supplierName || `Supplier ${s.id}`}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="po-date" className="block text-sm font-bold mb-1">Order date</label>
                  <input id="po-date" type="date" value={form.orderDate} onChange={setHeader('orderDate')} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="po-expected" className="block text-sm font-bold mb-1">
                    Expected <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <input id="po-expected" type="date" value={form.expectedDelivery} min={form.orderDate} onChange={setHeader('expectedDelivery')} className={inputClass} />
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-bold">Items</p>
                {form.lines.map((line, index) => {
                  const ing = ingredientById.get(Number(line.ingredientId));
                  const used = new Set(form.lines.map((l) => l.ingredientId).filter(Boolean));
                  return (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-12 sm:col-span-5">
                        <label htmlFor={`po-ing-${index}`} className="block text-xs font-bold mb-1 text-gray-500 dark:text-slate-400">Ingredient</label>
                        <select id={`po-ing-${index}`} value={line.ingredientId} onChange={(e) => chooseIngredient(index, e.target.value)} className={inputClass}>
                          <option value="">Choose...</option>
                          {ingredients
                            .filter((i) => !used.has(String(i.id)) || String(i.id) === line.ingredientId)
                            .map((i) => (
                              <option key={i.id} value={i.id}>
                                {i.name} ({i.unit})
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className="col-span-5 sm:col-span-3">
                        <label htmlFor={`po-qty-${index}`} className="block text-xs font-bold mb-1 text-gray-500 dark:text-slate-400">Quantity{ing ? ` (${ing.unit})` : ''}</label>
                        <input id={`po-qty-${index}`} type="number" inputMode="decimal" min="0.01" step="0.01" value={line.quantity} onChange={(e) => setLine(index, { quantity: e.target.value })} className={inputClass} />
                      </div>
                      <div className="col-span-5 sm:col-span-3">
                        <label htmlFor={`po-cost-${index}`} className="block text-xs font-bold mb-1 text-gray-500 dark:text-slate-400">Unit cost</label>
                        <input id={`po-cost-${index}`} type="number" inputMode="decimal" min="0" step="0.01" value={line.unitCost} onChange={(e) => setLine(index, { unitCost: e.target.value })} className={inputClass} />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <button type="button" onClick={() => removeLine(index)} disabled={form.lines.length === 1} aria-label="Remove this row" className="w-full p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed">
                          <Trash2 size={16} className="mx-auto" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={addLine}
                  disabled={form.lines.length >= 100 || form.lines.length >= ingredients.length}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus size={14} /> Add item
                </button>
              </div>

              <p className="text-right font-black">Total {formatMoney(formTotal)}</p>
            </div>

            <div className="flex flex-wrap justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-gray-800">
              <button type="button" onClick={() => setForm(null)} disabled={saving} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                Cancel
              </button>
              {isEdit ? (
                <button type="button" onClick={() => submitForm(false)} disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 disabled:opacity-60 cursor-pointer">
                  {saving && <Loader2 size={14} className="animate-spin" />} Save changes
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => submitForm(false)} disabled={saving} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-emerald-300 text-emerald-700 hover:bg-emerald-50 disabled:opacity-60 cursor-pointer">
                    Save as draft
                  </button>
                  <button type="button" onClick={() => submitForm(true)} disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 disabled:opacity-60 cursor-pointer">
                    {saving && <Loader2 size={14} className="animate-spin" />} Save and send
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}