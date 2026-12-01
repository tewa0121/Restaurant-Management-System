import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Minus, Trash2, CheckCircle2, ShoppingCart, Search, Loader2, AlertCircle } from 'lucide-react';
import menuService from '../../services/menuService';
import tableService from '../../services/tableService';
import orderService from '../../services/orderService';
import paymentService from '../../services/paymentService';
import { cashSessionService } from '../../services/cashSessionService';
import { getStoredUser } from '../../services/api';
import useCurrency from '../../hooks/useCurrency';
import { categoryOf } from '../../utils/menuImages';

// Methods the server accepts. Mobile payments need the transaction reference.
const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'card', label: 'Card' },
  { value: 'telebirr', label: 'Telebirr', needsReference: true },
  { value: 'cbe_birr', label: 'CBE Birr', needsReference: true },
  { value: 'mobile_banking', label: 'Mobile banking', needsReference: true },
];

const ORDER_TYPES = [
  { value: 'dine_in', label: 'Dine in' },
  { value: 'takeaway', label: 'Takeaway' },
  { value: 'delivery', label: 'Delivery' },
];

const inputClass =
  'w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-emerald-500';

export function NewBill() {
  const { formatMoney } = useCurrency();
  const isCashier = String(getStoredUser()?.role || '').toLowerCase() === 'cashier';

  const [menuCatalog, setMenuCatalog] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [orderType, setOrderType] = useState('dine_in');
  const [selectedTableId, setSelectedTableId] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryPhone, setDeliveryPhone] = useState('');
  const [cart, setCart] = useState([]);

  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [promoError, setPromoError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [reference, setReference] = useState('');
  const [tendered, setTendered] = useState('');

  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  const [cashSession, setCashSession] = useState(undefined); // undefined = not checked yet
  const [openingAmount, setOpeningAmount] = useState('0');
  const [openingSession, setOpeningSession] = useState(false);

  // The order is created first, then paid. If the payment fails the order already
  // exists, so we keep it here and retry the payment instead of creating a duplicate.
  const [pendingOrder, setPendingOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const successTimer = useRef(null);

  const methodInfo = PAYMENT_METHODS.find((m) => m.value === paymentMethod) || PAYMENT_METHODS[0];
  const locked = Boolean(pendingOrder);

  useEffect(() => () => clearTimeout(successTimer.current), []);

  // ---------- initial data ----------
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [items, tbls] = await Promise.all([
          menuService.getMenuItems({ limit: 200 }),
          tableService.getTables().catch(() => []),
        ]);
        if (!active) return;
        setMenuCatalog(Array.isArray(items) ? items : []);
        const list = Array.isArray(tbls) ? tbls : [];
        setTables(list);
        const firstFree = list.find((t) => String(t.status || '').toLowerCase() === 'available');
        if (firstFree) setSelectedTableId(String(firstFree.id));
      } catch (err) {
        if (active) setError(err.message || 'Failed to load POS items.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const refreshCashSession = useCallback(async () => {
    try {
      const session = await cashSessionService.getCurrentSession();
      setCashSession(session && session.id ? session : null);
    } catch {
      setCashSession(null);
    }
  }, []);

  useEffect(() => {
    if (isCashier) refreshCashSession();
  }, [isCashier, refreshCashSession]);

  // ---------- menu filtering ----------
  const categories = useMemo(() => {
    const names = new Set(['All']);
    menuCatalog.forEach((item) => {
      const label = categoryOf(item);
      if (label) names.add(label);
    });
    return Array.from(names);
  }, [menuCatalog]);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuCatalog.filter((item) => {
      const matchesCategory = category === 'All' || categoryOf(item) === category;
      const matchesSearch = !q || String(item.name || '').toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [menuCatalog, search, category]);

  // ---------- ticket ----------
  const addItemToCart = (item) => {
    if (locked) return;
    const price = Number(item.price || 0);
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.menuItemId === item.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: Math.min(99, copy[idx].qty + 1) };
        return copy;
      }
      return [...prev, { menuItemId: item.id, name: item.name, price, qty: 1 }];
    });
  };

  const updateQty = (menuItemId, delta) => {
    if (locked) return;
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, qty: Math.min(99, c.qty + delta) } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const removeItem = (menuItemId) => {
    if (locked) return;
    setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));
  };

  const orderItems = useMemo(
    () => cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.qty })),
    [cart]
  );
  const estimatedSubtotal = cart.reduce((sum, i) => sum + Number(i.price || 0) * Number(i.qty || 1), 0);

  // ---------- server-calculated totals ----------
  useEffect(() => {
    if (orderItems.length === 0) {
      setPreview(null);
      setPreviewError('');
      return undefined;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const data = await orderService.previewOrder({
          orderType,
          items: orderItems,
          ...(appliedCode ? { discountCode: appliedCode } : {}),
        });
        if (cancelled) return;
        setPreview(data);
        setPreviewError('');
        setPromoError('');
      } catch (err) {
        if (cancelled) return;
        if (appliedCode && err?.code === 'INVALID_DISCOUNT') {
          setPromoError(err.message || 'This promo code cannot be used.');
          setAppliedCode('');
        } else {
          setPreview(null);
          setPreviewError(err?.message || 'Could not calculate the total.');
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [orderItems, orderType, appliedCode]);

  const total = Number(preview?.total) || 0;
  const tenderedNumber = tendered === '' ? null : Number(tendered);
  const change = paymentMethod === 'cash' && tenderedNumber !== null ? tenderedNumber - total : null;

  const applyPromo = () => {
    const code = promoInput.trim();
    if (!code || locked) return;
    setPromoError('');
    setAppliedCode(code);
  };

  const removePromo = () => {
    if (locked) return;
    setAppliedCode('');
    setPromoInput('');
    setPromoError('');
  };

  const openSession = async () => {
    setOpeningSession(true);
    setError('');
    try {
      await cashSessionService.openSession({ openingAmount: Number(openingAmount) || 0 });
      await refreshCashSession();
    } catch (err) {
      setError(err.message || 'Could not open the cash session.');
    } finally {
      setOpeningSession(false);
    }
  };

  const resetBill = () => {
    setCart([]);
    setPendingOrder(null);
    setReference('');
    setTendered('');
    setPromoInput('');
    setAppliedCode('');
    setPromoError('');
    setDeliveryAddress('');
    setDeliveryPhone('');
    setPreview(null);
    setPreviewError('');
  };

  // ---------- charge ----------
  const handleCharge = async () => {
    if (submitting || cart.length === 0) return;
    setError('');
    setSuccess('');

    if (!preview) {
      setError('The total is not ready yet. Please wait a moment.');
      return;
    }
    if (orderType === 'dine_in' && !selectedTableId) {
      setError('Please select a table for this dine-in order.');
      return;
    }
    if (orderType === 'delivery' && (!deliveryAddress.trim() || !deliveryPhone.trim())) {
      setError('Delivery orders need an address and a phone number.');
      return;
    }
    if (methodInfo.needsReference && !reference.trim()) {
      setError(`Enter the ${methodInfo.label} transaction reference.`);
      return;
    }
    if (paymentMethod === 'cash' && tenderedNumber !== null && tenderedNumber < total) {
      setError('The cash received is less than the total.');
      return;
    }

    setSubmitting(true);
    try {
      let order = pendingOrder;
      if (!order) {
        const created = await orderService.createOrder({
          orderType,
          items: orderItems,
          ...(orderType === 'dine_in' ? { tableId: Number(selectedTableId) } : {}),
          ...(orderType === 'delivery'
            ? { deliveryAddress: deliveryAddress.trim(), deliveryPhone: deliveryPhone.trim() }
            : {}),
          ...(appliedCode ? { discountCode: appliedCode } : {}),
        });
        const orderId = created?.orderId ?? created?.id;
        if (!orderId) throw new Error('The order was created but the server did not return its id.');
        order = { id: Number(orderId), number: created?.orderNumber || `#${orderId}` };
        setPendingOrder(order);
      }

      // No amount is sent: the server charges the exact balance due.
      const result = await paymentService.processPayment({
        orderId: order.id,
        method: paymentMethod,
        ...(methodInfo.needsReference ? { transactionId: reference.trim() } : {}),
        ...(paymentMethod === 'cash' && tenderedNumber !== null ? { tendered: tenderedNumber } : {}),
      });

      const changeDue = Number(result?.change) || 0;
      resetBill();
      setSuccess(
        `Order ${order.number} paid by ${methodInfo.label}.` +
          (paymentMethod === 'cash' && changeDue > 0 ? ` Change due: ${formatMoney(changeDue)}.` : '')
      );
      clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => setSuccess(''), 8000);
    } catch (err) {
      if (err?.code === 'NO_CASH_SESSION') {
        await refreshCashSession();
        setError('Open your cash session before accepting cash.');
      } else {
        setError(err.message || 'Failed to process the bill.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const needsSession = isCashier && paymentMethod === 'cash' && cashSession === null;
  const chargeLabel = submitting
    ? 'Processing...'
    : pendingOrder
      ? `Retry payment · ${formatMoney(total)}`
      : `Charge ${formatMoney(total)}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-slate-800 font-sans">
      {/* ---------------- menu ---------------- */}
      <div className="lg:col-span-7 space-y-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-black text-slate-900">New Bill</h1>
              <p className="text-sm text-slate-500">Select dishes and take payment.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={orderType}
                onChange={(e) => setOrderType(e.target.value)}
                disabled={locked}
                aria-label="Order type"
                className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none disabled:opacity-60"
              >
                {ORDER_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
              {orderType === 'dine_in' && (
                <select
                  value={selectedTableId}
                  onChange={(e) => setSelectedTableId(e.target.value)}
                  disabled={locked}
                  aria-label="Table"
                  className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold outline-none disabled:opacity-60"
                >
                  <option value="">Select table</option>
                  {tables.map((t) => (
                    <option key={t.id} value={t.id}>
                      {`Table ${t.tableNumber ?? t.table_number ?? t.id}${t.capacity ? ` · ${t.capacity} seats` : ''}${
                        t.status ? ` · ${t.status}` : ''
                      }`}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {orderType === 'delivery' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                disabled={locked}
                placeholder="Delivery address"
                maxLength={500}
                className={inputClass}
              />
              <input
                type="tel"
                value={deliveryPhone}
                onChange={(e) => setDeliveryPhone(e.target.value)}
                disabled={locked}
                placeholder="Contact phone"
                maxLength={20}
                className={inputClass}
              />
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
              aria-label="Search dishes"
              className={`${inputClass} pl-9`}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
                className={`px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer transition ${
                  category === name ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">
            Loading menu...
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-400">
            No dishes found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {visibleItems.map((item) => {
              const available = item.isAvailable !== false && item.available !== false;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!available || locked}
                  onClick={() => addItemToCart(item)}
                  className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm text-left hover:border-emerald-400 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <p className="text-sm font-extrabold text-slate-900 break-words">{item.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{categoryOf(item) || 'Menu'}</p>
                  <p className="text-sm font-black text-emerald-600 mt-2">
                    {available ? formatMoney(item.price) : 'Unavailable'}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ---------------- ticket ---------------- */}
      <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-4 self-start">
        <div className="space-y-3">
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2 border-b pb-3">
            <ShoppingCart className="w-4 h-4 text-emerald-600" />
            <span>Current ticket ({cart.reduce((sum, c) => sum + c.qty, 0)})</span>
          </h2>

          {error && (
            <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="break-words">{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm font-bold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {pendingOrder && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-sm space-y-2">
              <p>
                Order <span className="font-black">{pendingOrder.number}</span> was created but not paid yet. Retry the
                payment below. Starting a new bill leaves this order unpaid in Active Bills.
              </p>
              <button
                type="button"
                onClick={resetBill}
                className="font-bold underline cursor-pointer"
              >
                Start a new bill
              </button>
            </div>
          )}

          {cart.length === 0 ? (
            <p className="text-sm text-slate-400 py-8 text-center">No items in the ticket.</p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {cart.map((c) => (
                <div key={c.menuItemId} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 break-words">{c.name}</p>
                    <p className="text-xs text-slate-400">{formatMoney(c.price)} each</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(c.menuItemId, -1)}
                      disabled={locked}
                      aria-label={`Decrease ${c.name}`}
                      className="p-1.5 bg-slate-100 rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold px-1.5 min-w-[1.5rem] text-center">{c.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(c.menuItemId, 1)}
                      disabled={locked}
                      aria-label={`Increase ${c.name}`}
                      className="p-1.5 bg-slate-100 rounded-lg cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(c.menuItemId)}
                      disabled={locked}
                      aria-label={`Remove ${c.name}`}
                      className="p-1.5 text-rose-500 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t pt-4 space-y-3 text-sm">
          {/* promo code */}
          {appliedCode ? (
            <div className="flex items-center justify-between text-sm bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
              <span className="font-bold text-emerald-700">Code {appliedCode}</span>
              <button type="button" onClick={removePromo} disabled={locked} className="font-bold text-rose-600 hover:underline cursor-pointer disabled:opacity-50">
                Remove
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && applyPromo()}
                disabled={locked}
                placeholder="Promo code (optional)"
                maxLength={50}
                className={inputClass}
              />
              <button
                type="button"
                onClick={applyPromo}
                disabled={locked || !promoInput.trim() || cart.length === 0}
                className="px-4 rounded-xl text-sm font-bold bg-slate-900 text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Apply
              </button>
            </div>
          )}
          {promoError && <p className="text-xs text-rose-600">{promoError}</p>}

          {/* totals (calculated by the server) */}
          {preview ? (
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatMoney(preview.subtotal)}</span>
              </div>
              {Number(preview.discount) > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount</span>
                  <span>-{formatMoney(preview.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Tax ({Number(preview.taxRate) || 0}%)</span>
                <span>{formatMoney(preview.tax)}</span>
              </div>
              {Number(preview.deliveryFee) > 0 && (
                <div className="flex justify-between text-slate-500">
                  <span>Delivery fee</span>
                  <span>{formatMoney(preview.deliveryFee)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-900 pt-1.5 border-t border-slate-100">
                <span>Total</span>
                <span>{formatMoney(preview.total)}</span>
              </div>
            </div>
          ) : cart.length > 0 ? (
            <div className="space-y-1.5">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>{formatMoney(estimatedSubtotal)}</span>
              </div>
              <p className="text-xs text-slate-400">
                {previewLoading ? 'Calculating tax and total...' : previewError || 'Tax and total are added by the server.'}
              </p>
            </div>
          ) : null}

          {/* payment */}
          <div>
            <label htmlFor="pos-method" className="font-bold block mb-1 text-slate-700">
              Payment method
            </label>
            <select
              id="pos-method"
              value={paymentMethod}
              onChange={(e) => {
                setPaymentMethod(e.target.value);
                setReference('');
                setTendered('');
              }}
              className={`${inputClass} font-bold`}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {methodInfo.needsReference && (
            <div>
              <label htmlFor="pos-reference" className="font-bold block mb-1 text-slate-700">
                {methodInfo.label} transaction reference
              </label>
              <input
                id="pos-reference"
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                maxLength={100}
                placeholder="e.g. the confirmation code"
                className={inputClass}
              />
            </div>
          )}

          {paymentMethod === 'cash' && (
            <div>
              <label htmlFor="pos-tendered" className="font-bold block mb-1 text-slate-700">
                Cash received (optional)
              </label>
              <input
                id="pos-tendered"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                value={tendered}
                onChange={(e) => setTendered(e.target.value)}
                className={inputClass}
              />
              {change !== null && total > 0 && (
                <p className={`text-sm font-bold mt-1.5 ${change >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {change >= 0 ? `Change due: ${formatMoney(change)}` : `Short by ${formatMoney(Math.abs(change))}`}
                </p>
              )}
            </div>
          )}

          {needsSession && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
              <p className="text-sm text-amber-900 font-semibold">
                Open your cash session before accepting cash.
              </p>
              <div className="flex gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={openingAmount}
                  onChange={(e) => setOpeningAmount(e.target.value)}
                  aria-label="Opening cash amount"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={openSession}
                  disabled={openingSession}
                  className="px-4 rounded-xl text-sm font-bold bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {openingSession && <Loader2 className="w-4 h-4 animate-spin" />}
                  Open session
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={cart.length === 0 || submitting || !preview || needsSession}
            onClick={handleCharge}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-black cursor-pointer flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {chargeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewBill;