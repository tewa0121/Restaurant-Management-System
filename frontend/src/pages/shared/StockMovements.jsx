import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftRight, Plus, X, RefreshCw, Loader2, AlertCircle, Search } from 'lucide-react';
import inventoryService from '../../services/inventoryService';
import { getStoredUser } from '../../services/api';
import { useNotification } from '../../hooks/useNotification';
import { formatDateTime } from '../../utils/orderStatus';

const PAGE_SIZE = 50;

// What each movement type means for the person recording it.
const TYPE_META = {
  usage: { label: 'Used / wasted', hint: 'Stock goes down (waste, spoilage, staff meals).', cls: 'bg-amber-50 text-amber-700 border-amber-200', managerOnly: false },
  adjustment: { label: 'Stock count correction', hint: 'Fix the stock after counting. Choose to increase or decrease.', cls: 'bg-blue-50 text-blue-700 border-blue-200', managerOnly: false },
  purchase: { label: 'Purchase received', hint: 'Stock goes up (goods you bought).', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', managerOnly: true },
  return: { label: 'Returned to supplier', hint: 'Stock goes down (goods sent back).', cls: 'bg-rose-50 text-rose-700 border-rose-200', managerOnly: true },
};

const TYPE_KEYS = Object.keys(TYPE_META);

// +/- effect of a stored movement on the stock.
const deltaOf = (type, quantity) => {
  const q = Number(quantity) || 0;
  if (type === 'adjustment') return q;
  return type === 'purchase' ? Math.abs(q) : -Math.abs(q);
};

const fmtQty = (value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });

const inputClass =
  'w-full px-3 py-2.5 bg-gray-50 dark:bg-[#070D19] border border-gray-200 dark:border-gray-700 rounded-xl text-sm outline-none focus:border-emerald-500';

const emptyForm = () => ({ ingredientId: '', type: 'usage', direction: 'decrease', quantity: '', note: '', referenceId: '' });

export default function StockMovements() {
  const { showNotification } = useNotification();
  const role = String(getStoredUser()?.role || '').toLowerCase();
  const isManager = role === 'admin' || role === 'manager';
  const allowedTypes = TYPE_KEYS.filter((key) => isManager || !TYPE_META[key].managerOnly);

  const mounted = useRef(true);
  const [ingredients, setIngredients] = useState([]);
  const [movements, setMovements] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const [filterIngredient, setFilterIngredient] = useState('');
  const [filterType, setFilterType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const loadIngredients = useCallback(async () => {
    try {
      const list = await inventoryService.getInventory({ limit: 200 });
      if (mounted.current) setIngredients(Array.isArray(list) ? list : []);
    } catch (err) {
      if (mounted.current) setError(err.message || 'Could not load the ingredients.');
    }
  }, []);

  useEffect(() => {
    loadIngredients();
  }, [loadIngredients]);

  // wait a moment after typing before searching
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useMemo(
    () => ({
      ...(filterIngredient ? { ingredientId: Number(filterIngredient) } : {}),
      ...(filterType ? { type: filterType } : {}),
      ...(from ? { from } : {}),
      ...(to ? { to } : {}),
      ...(search ? { search } : {}),
    }),
    [filterIngredient, filterType, from, to, search]
  );

  const loadMovements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await inventoryService.getMovements({ ...query, page: 1, limit: PAGE_SIZE });
      if (!mounted.current) return;
      setMovements(list);
      setPage(1);
      setHasMore(list.length >= PAGE_SIZE);
    } catch (err) {
      if (mounted.current) setError(err.message || 'Could not load the stock history.');
    } finally {
      if (mounted.current) setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    loadMovements();
  }, [loadMovements]);

  const loadMore = async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const list = await inventoryService.getMovements({ ...query, page: page + 1, limit: PAGE_SIZE });
      const seen = new Set(movements.map((m) => m.id));
      const fresh = list.filter((m) => !seen.has(m.id));
      setMovements((prev) => [...prev, ...fresh]);
      setPage((p) => p + 1);
      setHasMore(list.length >= PAGE_SIZE && fresh.length > 0);
    } catch (err) {
      setError(err.message || 'Could not load more.');
    } finally {
      if (mounted.current) setLoadingMore(false);
    }
  };

  const resetFilters = () => {
    setFilterIngredient('');
    setFilterType('');
    setFrom('');
    setTo('');
    setSearchInput('');
  };
  const hasFilters = Boolean(filterIngredient || filterType || from || to || searchInput);

  // ---------- recording a movement ----------
  const openModal = () => {
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  useEffect(() => {
    if (!modalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) setModalOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, saving]);

  const setField = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const selectedIngredient = ingredients.find((i) => String(i.id) === String(form.ingredientId));
  const quantityNumber = Number(form.quantity);
  const signedQuantity =
    form.type === 'adjustment'
      ? form.direction === 'increase'
        ? quantityNumber
        : -quantityNumber
      : quantityNumber;
  const currentStock = selectedIngredient ? Number(selectedIngredient.currentStock ?? selectedIngredient.current_stock) : null;
  const newStock =
    currentStock !== null && Number.isFinite(quantityNumber) && quantityNumber > 0
      ? currentStock + deltaOf(form.type, signedQuantity)
      : null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!form.ingredientId) return setFormError('Choose an ingredient.');
    if (!Number.isFinite(quantityNumber) || quantityNumber <= 0) return setFormError('Enter a quantity greater than zero.');
    if (newStock !== null && newStock < 0) {
      return setFormError(`Not enough stock. Only ${fmtQty(currentStock)} ${selectedIngredient.unit} is available.`);
    }

    setSaving(true);
    setFormError('');
    try {
      await inventoryService.addMovement(Number(form.ingredientId), {
        type: form.type,
        quantity: signedQuantity,
        ...(form.note.trim() ? { note: form.note.trim() } : {}),
        ...(form.referenceId.trim() ? { referenceId: form.referenceId.trim() } : {}),
      });
      showNotification('Stock movement recorded.', 'success');
      setModalOpen(false);
      await Promise.all([loadMovements(), loadIngredients()]);
    } catch (err) {
      setFormError(err.message || 'Could not record the movement.');
    } finally {
      if (mounted.current) setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-black flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-emerald-600" /> Stock Movements
          </h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">
            Every change to your ingredient stock, and a way to record waste or a stock count.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadMovements}
            aria-label="Refresh"
            className="p-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
          >
            <RefreshCw size={16} />
          </button>
          <button
            type="button"
            onClick={openModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold cursor-pointer"
          >
            <Plus size={16} /> Record movement
          </button>
        </div>
      </div>

      {/* filters */}
      <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <select value={filterIngredient} onChange={(e) => setFilterIngredient(e.target.value)} aria-label="Filter by ingredient" className={inputClass}>
          <option value="">All ingredients</option>
          {ingredients.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name}
            </option>
          ))}
        </select>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} aria-label="Filter by type" className={inputClass}>
          <option value="">All types</option>
          {TYPE_KEYS.map((key) => (
            <option key={key} value={key}>
              {TYPE_META[key].label}
            </option>
          ))}
        </select>
        <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="From date" className={inputClass} />
        <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="To date" className={inputClass} />
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search note or reference..."
            aria-label="Search"
            className={`${inputClass} pl-9`}
          />
        </div>
        {hasFilters && (
          <button type="button" onClick={resetFilters} className="text-sm font-bold text-emerald-600 hover:underline text-left cursor-pointer lg:col-span-5">
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <span className="break-words">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white dark:bg-[#0B1426] rounded-2xl p-4 border border-gray-100 dark:border-gray-800 animate-pulse h-16" />
          ))}
        </div>
      ) : movements.length === 0 ? (
        <div className="bg-white dark:bg-[#0B1426] rounded-2xl p-10 text-center border border-gray-100 dark:border-gray-800 text-sm text-gray-500 dark:text-slate-400">
          {hasFilters ? 'No movements match these filters.' : 'No stock movements yet.'}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl divide-y divide-gray-100 dark:divide-gray-800">
          {movements.map((m) => {
            const meta = TYPE_META[m.type] || { label: m.typeLabel || m.type, cls: 'bg-gray-100 text-gray-600 border-gray-200' };
            const delta = deltaOf(m.type, m.quantity);
            return (
              <div key={m.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-sm break-words">{m.ingredient_name || m.ingredient}</p>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${meta.cls}`}>{meta.label}</span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400">
                    {formatDateTime(m.created_at || m.createdAt)}
                    {m.created_by_name ? ` · ${m.created_by_name}` : ''}
                    {m.referenceId ? ` · Ref ${m.referenceId}` : ''}
                  </p>
                  {m.note && <p className="text-sm text-gray-600 dark:text-slate-300 break-words">{m.note}</p>}
                </div>
                <p className={`shrink-0 font-black text-base ${delta >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {delta >= 0 ? '+' : '−'}
                  {fmtQty(Math.abs(delta))} <span className="text-xs font-semibold">{m.unit}</span>
                </p>
              </div>
            );
          })}
        </div>
      )}

      {hasMore && !loading && (
        <div className="text-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={loadingMore}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl text-sm font-bold disabled:opacity-60 cursor-pointer"
          >
            {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}

      {/* record dialog */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSave}
            role="dialog"
            aria-modal="true"
            aria-label="Record stock movement"
            noValidate
            className="bg-white dark:bg-[#0B1426] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
              <h2 className="text-lg font-black">Record stock movement</h2>
              <button type="button" onClick={() => setModalOpen(false)} disabled={saving} aria-label="Close" className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer">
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
                <label htmlFor="mv-ingredient" className="block text-sm font-bold mb-1">Ingredient</label>
                <select id="mv-ingredient" value={form.ingredientId} onChange={setField('ingredientId')} className={inputClass}>
                  <option value="">Choose an ingredient</option>
                  {ingredients.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({fmtQty(i.currentStock ?? i.current_stock)} {i.unit} in stock)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mv-type" className="block text-sm font-bold mb-1">What happened?</label>
                <select id="mv-type" value={form.type} onChange={setField('type')} className={inputClass}>
                  {allowedTypes.map((key) => (
                    <option key={key} value={key}>
                      {TYPE_META[key].label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">{TYPE_META[form.type].hint}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {form.type === 'adjustment' && (
                  <div className="col-span-2">
                    <label htmlFor="mv-direction" className="block text-sm font-bold mb-1">Direction</label>
                    <select id="mv-direction" value={form.direction} onChange={setField('direction')} className={inputClass}>
                      <option value="decrease">Decrease the stock</option>
                      <option value="increase">Increase the stock</option>
                    </select>
                  </div>
                )}
                <div className="col-span-2">
                  <label htmlFor="mv-quantity" className="block text-sm font-bold mb-1">
                    Quantity{selectedIngredient ? ` (${selectedIngredient.unit})` : ''}
                  </label>
                  <input
                    id="mv-quantity"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={form.quantity}
                    onChange={setField('quantity')}
                    className={inputClass}
                  />
                  {newStock !== null && (
                    <p className={`text-xs mt-1 font-semibold ${newStock < 0 ? 'text-rose-600' : 'text-gray-500 dark:text-slate-400'}`}>
                      Stock after: {fmtQty(newStock)} {selectedIngredient.unit}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="mv-note" className="block text-sm font-bold mb-1">
                  Note <span className="font-normal text-gray-400">(optional)</span>
                </label>
                <input id="mv-note" type="text" maxLength={1000} value={form.note} onChange={setField('note')} placeholder="e.g. spoiled tomatoes" className={inputClass} />
              </div>

              <div>
                <label htmlFor="mv-ref" className="block text-sm font-bold mb-1">
                  Reference <span className="font-normal text-gray-400">(optional, e.g. invoice number)</span>
                </label>
                <input id="mv-ref" type="text" maxLength={100} value={form.referenceId} onChange={setField('referenceId')} className={inputClass} />
              </div>
            </div>

            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-gray-800">
              <button type="button" onClick={() => setModalOpen(false)} disabled={saving} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-2 disabled:opacity-60 cursor-pointer">
                {saving && <Loader2 size={14} className="animate-spin" />}
                {saving ? 'Saving...' : 'Record'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}