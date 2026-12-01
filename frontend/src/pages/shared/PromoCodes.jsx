import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Power, X, RefreshCw, Loader2, Tag, AlertCircle } from 'lucide-react';
import discountService from '../../services/discountService';
import useCurrency from '../../hooks/useCurrency';
import { useNotification } from '../../hooks/useNotification';

// ---------- helpers ----------
const pad = (n) => String(n).padStart(2, '0');
const toInputDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayInput = () => toInputDate(new Date());
const inDaysInput = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toInputDate(d);
};
const dateOnly = (value) => String(value || '').slice(0, 10);

const CODE_PATTERN = /^[a-zA-Z0-9_-]{3,50}$/;

const STATUS_FILTERS = ['All', 'Active', 'Scheduled', 'Expired', 'Used Up', 'Inactive'];

const STATUS_STYLE = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Scheduled: 'bg-blue-50 text-blue-700 border-blue-200',
  Expired: 'bg-gray-100 text-gray-600 border-gray-200',
  'Used Up': 'bg-amber-50 text-amber-700 border-amber-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
};

const emptyForm = () => ({
  code: '',
  description: '',
  discountType: 'percentage',
  value: '',
  minOrderAmount: '',
  firstOrderOnly: false,
  startDate: todayInput(),
  endDate: inDaysInput(30),
  usageLimit: '',
  isActive: true,
});

const formFromDiscount = (d) => ({
  code: d.code || '',
  description: d.description || '',
  discountType: d.discountType || d.discount_type || 'percentage',
  value: String(d.value ?? ''),
  minOrderAmount: Number(d.minOrderAmount) > 0 ? String(d.minOrderAmount) : '',
  firstOrderOnly: Boolean(d.firstOrderOnly),
  startDate: dateOnly(d.startDate),
  endDate: dateOnly(d.endDate),
  usageLimit: d.usageLimit ? String(d.usageLimit) : '',
  isActive: Boolean(d.isActive),
});

const validateForm = (form, isEdit) => {
  if (!isEdit && !CODE_PATTERN.test(form.code.trim())) {
    return 'The code needs 3–50 letters, numbers, dashes or underscores (no spaces).';
  }
  const value = Number(form.value);
  if (!form.value || !Number.isFinite(value) || value <= 0) return 'Enter a discount value greater than zero.';
  if (form.discountType === 'percentage' && value > 100) return 'A percentage discount cannot be more than 100.';
  if (form.minOrderAmount !== '' && !(Number(form.minOrderAmount) >= 0)) return 'The minimum order must be zero or more.';
  if (!form.startDate || !form.endDate) return 'Choose a start date and an end date.';
  if (form.endDate < form.startDate) return 'The end date cannot be before the start date.';
  if (form.usageLimit !== '' && !(Number.isInteger(Number(form.usageLimit)) && Number(form.usageLimit) >= 0)) {
    return 'The usage limit must be a whole number (leave it empty for no limit).';
  }
  return '';
};

const toPayload = (form, isEdit) => ({
  // The code cannot be changed after it was created (customers may already have it).
  ...(isEdit ? {} : { code: form.code.trim().toUpperCase() }),
  description: form.description.trim(),
  discountType: form.discountType,
  value: Number(form.value),
  minOrderAmount: form.minOrderAmount === '' ? 0 : Number(form.minOrderAmount),
  firstOrderOnly: form.firstOrderOnly,
  startDate: form.startDate,
  endDate: form.endDate,
  usageLimit: form.usageLimit === '' ? 0 : Number(form.usageLimit), // 0 = unlimited
  isActive: form.isActive,
});

const inputClass =
  'w-full px-3 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:border-emerald-500';

export default function PromoCodes() {
  const { formatMoney } = useCurrency();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modal, setModal] = useState(null); // { mode: 'create' | 'edit', id }
  const [form, setForm] = useState(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await discountService.getDiscounts({ limit: 200 });
      if (mounted.current) setDiscounts(list);
    } catch (err) {
      if (mounted.current) setError(err.message || 'Could not load the promo codes.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Close the dialog with the Escape key.
  useEffect(() => {
    if (!modal) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) setModal(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modal, saving]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return discounts.filter((d) => {
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      const matchesSearch =
        !q || String(d.code || '').toLowerCase().includes(q) || String(d.description || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [discounts, search, statusFilter]);

  const openCreate = () => {
    setForm(emptyForm());
    setFormError('');
    setModal({ mode: 'create' });
  };

  const openEdit = (discount) => {
    setForm(formFromDiscount(discount));
    setFormError('');
    setModal({ mode: 'edit', id: discount.id });
  };

  const setField = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    const isEdit = modal?.mode === 'edit';

    const problem = validateForm(form, isEdit);
    if (problem) {
      setFormError(problem);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      const payload = toPayload(form, isEdit);
      if (isEdit) await discountService.updateDiscount(modal.id, payload);
      else await discountService.createDiscount(payload);
      showNotification(isEdit ? 'Promo code updated.' : 'Promo code created.', 'success');
      setModal(null);
      await load();
    } catch (err) {
      setFormError(err.message || 'Could not save the promo code.');
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  const toggleActive = async (discount) => {
    if (busyId) return;
    setBusyId(discount.id);
    setError('');
    try {
      await discountService.updateDiscount(discount.id, { isActive: !discount.isActive });
      showNotification(`${discount.code} ${discount.isActive ? 'deactivated' : 'activated'}.`, 'success');
      await load();
    } catch (err) {
      setError(err.message || 'Could not change the promo code.');
    } finally {
      if (mounted.current) setBusyId(null);
    }
  };

  const handleDelete = async (discount) => {
    if (busyId) return;
    setBusyId(discount.id);
    setError('');
    try {
      await discountService.deleteDiscount(discount.id);
      showNotification(`${discount.code} deleted.`, 'success');
      await load();
    } catch (err) {
      // For example: the code was already used, so it can only be deactivated.
      setError(err.message || 'Could not delete the promo code.');
    } finally {
      if (mounted.current) {
        setBusyId(null);
        setConfirmDeleteId(null);
      }
    }
  };

  const describeValue = (d) =>
    (d.discountType || d.discount_type) === 'percentage' ? `${Number(d.value)}% off` : `${formatMoney(d.value)} off`;

  const isEdit = modal?.mode === 'edit';

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-600" /> Promo Codes
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Create the discount codes customers see on the Offers page and can use at checkout.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            aria-label="Refresh promo codes"
            className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
          >
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            <Plus size={16} /> New promo code
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by code or description..."
            aria-label="Search promo codes"
            className={`${inputClass} pl-9`}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter by status">
          {STATUS_FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={statusFilter === name}
              onClick={() => setStatusFilter(name)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                statusFilter === name
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-[#0B1426] text-gray-600 dark:text-slate-300 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-[#0B1426] rounded-2xl p-5 border border-gray-100 dark:border-gray-800 animate-pulse space-y-3">
              <div className="h-5 bg-gray-100 dark:bg-gray-800 rounded w-1/3" />
              <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-2/3" />
              <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 space-y-3">
          <p className="text-sm text-gray-500 dark:text-slate-400">
            {discounts.length === 0 ? 'No promo codes yet.' : 'No promo codes match this filter.'}
          </p>
          {discounts.length === 0 && (
            <button
              type="button"
              onClick={openCreate}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              Create the first promo code
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((d) => {
            const busy = busyId === d.id;
            const confirmingDelete = confirmDeleteId === d.id;
            return (
              <div
                key={d.id}
                className="bg-white dark:bg-[#0B1426] rounded-2xl p-5 border border-gray-100 dark:border-gray-800 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono font-black text-lg tracking-wide break-all">{d.code}</p>
                    <p className="text-sm font-bold text-emerald-600">{describeValue(d)}</p>
                  </div>
                  <span
                    className={`shrink-0 text-sm font-bold px-3 py-1 rounded-full border ${
                      STATUS_STYLE[d.status] || 'bg-gray-100 text-gray-600 border-gray-200'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>

                {d.description && <p className="text-sm text-gray-600 dark:text-slate-300 break-words">{d.description}</p>}

                <ul className="text-sm text-gray-500 dark:text-slate-400 space-y-1">
                  <li>
                    Valid {dateOnly(d.startDate)} → {dateOnly(d.endDate)}
                  </li>
                  {Number(d.minOrderAmount) > 0 && <li>Minimum order {formatMoney(d.minOrderAmount)}</li>}
                  {d.firstOrderOnly && <li>First order only</li>}
                  <li>
                    Used {d.usedCount}
                    {d.usageLimit ? ` of ${d.usageLimit}` : ' times (no limit)'}
                  </li>
                </ul>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {confirmingDelete ? (
                    <>
                      <span className="text-sm font-semibold mr-1">Delete {d.code}?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(d)}
                        disabled={busy}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                      >
                        {busy && <Loader2 size={14} className="animate-spin" />}
                        Yes, delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={busy}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(d)}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(d)}
                        disabled={Boolean(busyId)}
                        className="px-3.5 py-2 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
                      >
                        {busy ? <Loader2 size={14} className="animate-spin" /> : <Power size={14} />}
                        {d.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(d.id)}
                        disabled={Boolean(busyId)}
                        aria-label={`Delete ${d.code}`}
                        className="px-3 py-2 rounded-xl text-sm font-bold border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / edit dialog */}
      {modal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setModal(null);
          }}
        >
          <form
            onSubmit={handleSave}
            role="dialog"
            aria-modal="true"
            aria-label={isEdit ? 'Edit promo code' : 'New promo code'}
            noValidate
            className="bg-white dark:bg-[#0B1426] text-gray-900 dark:text-slate-100 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-lg font-black">{isEdit ? `Edit ${form.code}` : 'New promo code'}</h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                disabled={saving}
                aria-label="Close"
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {formError && (
                <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="promo-code" className="block text-sm font-bold mb-1">
                  Code
                </label>
                <input
                  id="promo-code"
                  type="text"
                  value={form.code}
                  onChange={setField('code')}
                  disabled={isEdit}
                  maxLength={50}
                  placeholder="e.g. WELCOME10"
                  className={`${inputClass} font-mono uppercase disabled:opacity-60`}
                />
                {isEdit && <p className="text-xs text-gray-500 mt-1">A code cannot be renamed. Create a new one instead.</p>}
              </div>

              <div>
                <label htmlFor="promo-description" className="block text-sm font-bold mb-1">
                  Description <span className="font-normal text-gray-400">(shown to customers)</span>
                </label>
                <input
                  id="promo-description"
                  type="text"
                  value={form.description}
                  onChange={setField('description')}
                  maxLength={1000}
                  placeholder="e.g. 10% off your first order"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="promo-type" className="block text-sm font-bold mb-1">
                    Type
                  </label>
                  <select id="promo-type" value={form.discountType} onChange={setField('discountType')} className={inputClass}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed_amount">Fixed amount</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="promo-value" className="block text-sm font-bold mb-1">
                    {form.discountType === 'percentage' ? 'Percent off' : 'Amount off'}
                  </label>
                  <input
                    id="promo-value"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={form.value}
                    onChange={setField('value')}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="promo-start" className="block text-sm font-bold mb-1">
                    Start date
                  </label>
                  <input id="promo-start" type="date" value={form.startDate} onChange={setField('startDate')} className={inputClass} />
                </div>
                <div>
                  <label htmlFor="promo-end" className="block text-sm font-bold mb-1">
                    End date
                  </label>
                  <input id="promo-end" type="date" value={form.endDate} min={form.startDate} onChange={setField('endDate')} className={inputClass} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="promo-min" className="block text-sm font-bold mb-1">
                    Minimum order <span className="font-normal text-gray-400">(optional)</span>
                  </label>
                  <input
                    id="promo-min"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={form.minOrderAmount}
                    onChange={setField('minOrderAmount')}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="promo-limit" className="block text-sm font-bold mb-1">
                    Usage limit <span className="font-normal text-gray-400">(empty = none)</span>
                  </label>
                  <input
                    id="promo-limit"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={form.usageLimit}
                    onChange={setField('usageLimit')}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.firstOrderOnly} onChange={setField('firstOrderOnly')} className="rounded border-gray-300" />
                  <span>First order only</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.isActive} onChange={setField('isActive')} className="rounded border-gray-300" />
                  <span>Active (customers can use it)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setModal(null)}
                disabled={saving}
                className="px-4 py-2.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create promo code'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}