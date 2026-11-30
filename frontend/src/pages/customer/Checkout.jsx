import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Banknote, Smartphone, Wallet, ShoppingBag, Truck, Loader2, AlertCircle } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../hooks/useNotification';
import orderService from '../../services/orderService';
import { PATHS } from '../../utils/paths';

const ORDER_TYPES = [
  { key: 'takeaway', label: 'Takeaway', hint: 'Pick it up at the restaurant', icon: ShoppingBag },
  { key: 'delivery', label: 'Delivery', hint: 'We bring it to you', icon: Truck },
];

// The restaurant records the payment when you collect or receive the order,
// so this is only a note for the cashier.
const PAYMENT_PREFERENCES = [
  { key: 'cash', label: 'Cash', icon: Banknote },
  { key: 'telebirr', label: 'Telebirr', icon: Smartphone },
  { key: 'cbe_birr', label: 'CBE Birr', icon: Wallet },
];

const inputClass =
  'w-full bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all';

const cardClass = 'bg-white dark:bg-[#122448] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart, formatMoney } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { showNotification } = useNotification();

  const [orderType, setOrderType] = useState('takeaway');
  const [paymentPref, setPaymentPref] = useState('cash');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [notes, setNotes] = useState('');

  const [promoInput, setPromoInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [promoError, setPromoError] = useState('');

  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // What the backend expects. Prices are NOT sent: the server prices every line itself.
  // Each cart line keeps its own special-instruction note.
  const items = useMemo(
    () =>
      cart.map((item) => {
        const note = String(item.specialInstructions || '').trim();
        return {
          menuItemId: Number(item.id),
          quantity: Number(item.qty ?? item.quantity ?? 1) || 1,
          ...(note ? { specialInstructions: note } : {}),
        };
      }),
    [cart]
  );
  const hasOutdatedItems = items.some((item) => !Number.isInteger(item.menuItemId) || item.menuItemId < 1);

  // Server-calculated totals (subtotal, discount, tax, delivery fee, total).
  useEffect(() => {
    if (!isAuthenticated || items.length === 0 || hasOutdatedItems) {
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
          items,
          ...(appliedCode ? { discountCode: appliedCode } : {}),
        });
        if (cancelled) return;
        setPreview(data);
        setPreviewError('');
        setPromoError('');
      } catch (err) {
        if (cancelled) return;
        if (appliedCode && err?.code === 'INVALID_DISCOUNT') {
          // Drop the bad code; the effect re-runs without it.
          setPromoError(err.message || 'This promo code cannot be used.');
          setAppliedCode('');
        } else {
          setPreview(null);
          setPreviewError(err?.message || 'Could not calculate your total.');
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isAuthenticated, items, hasOutdatedItems, orderType, appliedCode]);

  const applyPromo = () => {
    const code = promoInput.trim();
    if (!code) return;
    setPromoError('');
    setAppliedCode(code);
  };

  const removePromo = () => {
    setAppliedCode('');
    setPromoInput('');
    setPromoError('');
  };

  const handlePlaceOrder = async () => {
    if (submitting || items.length === 0) return;
    setSubmitError('');

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (hasOutdatedItems) {
      setSubmitError('Some items in your cart are out of date. Please remove them and add them again from the menu.');
      return;
    }
    if (orderType === 'delivery' && (!address.trim() || !phone.trim())) {
      setSubmitError('Please enter your delivery address and phone number.');
      return;
    }

    const paymentLabel = PAYMENT_PREFERENCES.find((p) => p.key === paymentPref)?.label || 'Cash';
    const combinedNotes = [`Preferred payment: ${paymentLabel}`, notes.trim()].filter(Boolean).join('\n');

    setSubmitting(true);
    try {
      const created = await orderService.createOrder({
        orderType,
        items,
        notes: combinedNotes,
        ...(appliedCode ? { discountCode: appliedCode } : {}),
        ...(orderType === 'delivery'
          ? {
              deliveryAddress: address.trim(),
              deliveryPhone: phone.trim(),
              ...(instructions.trim() ? { deliveryInstructions: instructions.trim() } : {}),
            }
          : {}),
      });

      const orderNumber = created?.order_number || created?.orderNumber;
      clearCart();
      showNotification(orderNumber ? `Order ${orderNumber} placed successfully.` : 'Order placed successfully.', 'success');
      navigate(PATHS.track);
    } catch (err) {
      // Nothing was created: the cart is kept so the customer can fix the problem and retry.
      setSubmitError(err?.message || 'We could not place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const estimatedSubtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty ?? item.quantity) || 1), 0);

  return (
    <div className="max-w-[900px] mx-auto space-y-6 pb-10 px-4 pt-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          type="button"
          onClick={() => navigate(PATHS.cart)}
          aria-label="Back to cart"
          className="p-2 bg-white dark:bg-[#122448] rounded-full shadow-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
        >
          <ArrowLeft size={20} className="text-gray-700 dark:text-gray-200" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Checkout</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Complete your order</p>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Please sign in to place your order.</p>
            <button type="button" onClick={() => navigate('/login')} className="mt-1 font-bold underline cursor-pointer">
              Sign in
            </button>
          </div>
        </div>
      )}

      {hasOutdatedItems && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-sm">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <p>Some items in your cart are out of date. Remove them and add them again from the menu.</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className={cardClass}>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">How would you like your order?</h3>
            <div className="grid grid-cols-2 gap-4">
              {ORDER_TYPES.map(({ key, label, hint, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOrderType(key)}
                  aria-pressed={orderType === key}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    orderType === key
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Icon size={24} className={orderType === key ? 'text-emerald-600' : 'text-gray-500'} />
                  <span className="font-semibold text-sm text-gray-900 dark:text-white">{label}</span>
                  <span className="text-[11px] text-gray-500 dark:text-gray-400">{hint}</span>
                </button>
              ))}
            </div>
          </div>

          {orderType === 'delivery' && (
            <div className={cardClass}>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MapPin size={20} className="text-emerald-600" /> Delivery details
              </h3>
              <div className="space-y-3">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  maxLength={20}
                  autoComplete="tel"
                  className={inputClass}
                />
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Full address (street, building, city)"
                  rows={2}
                  maxLength={500}
                  autoComplete="street-address"
                  className={`${inputClass} resize-none`}
                />
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Delivery instructions (optional)"
                  maxLength={500}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          <div className={cardClass}>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">How will you pay?</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              You pay when you {orderType === 'delivery' ? 'receive' : 'collect'} your order. This just tells the cashier what to expect.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {PAYMENT_PREFERENCES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPaymentPref(key)}
                  aria-pressed={paymentPref === key}
                  className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentPref === key
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Icon size={22} className={paymentPref === key ? 'text-emerald-600' : 'text-gray-500'} />
                  <span className="font-semibold text-xs text-gray-900 dark:text-white">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={cardClass}>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Anything we should know?</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Allergies, spice level, special requests..."
              rows={2}
              maxLength={1000}
              className={`${inputClass} resize-none`}
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className={`${cardClass} sticky top-6`}>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 border-b border-gray-100 dark:border-gray-800 pb-4">
              Your order
            </h3>

            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {cart.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">Your cart is empty.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.lineId || item.id} className="flex justify-between gap-3 text-sm">
                    <span className="text-gray-600 dark:text-gray-300 min-w-0 break-words">
                      {item.qty ?? item.quantity}x {item.name}
                      {item.specialInstructions && (
                        <span className="block text-xs text-gray-400">Note: {item.specialInstructions}</span>
                      )}
                    </span>
                    <span className="font-medium text-gray-900 dark:text-white shrink-0">
                      {formatMoney((Number(item.price) || 0) * (Number(item.qty ?? item.quantity) || 1))}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mb-4">
              {appliedCode ? (
                <div className="flex items-center justify-between text-xs bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 rounded-xl px-3 py-2">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">Code {appliedCode}</span>
                  <button type="button" onClick={removePromo} className="font-bold text-rose-600 hover:underline cursor-pointer">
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
                    placeholder="Promo code"
                    maxLength={50}
                    className={`${inputClass} py-2 text-xs`}
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    disabled={!isAuthenticated || !promoInput.trim()}
                    className="px-3 rounded-xl text-xs font-bold bg-gray-900 dark:bg-gray-700 text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Apply
                  </button>
                </div>
              )}
              {promoError && <p className="text-[11px] text-rose-600 mt-1.5">{promoError}</p>}
            </div>

            <div className="space-y-2 text-sm mb-6 border-t border-gray-100 dark:border-gray-800 pt-4">
              {preview ? (
                <>
                  <Row label="Subtotal" value={formatMoney(preview.subtotal)} />
                  {Number(preview.discount) > 0 && <Row label="Discount" value={`-${formatMoney(preview.discount)}`} accent />}
                  <Row label={`Tax (${Number(preview.taxRate) || 0}%)`} value={formatMoney(preview.tax)} />
                  {Number(preview.deliveryFee) > 0 && <Row label="Delivery fee" value={formatMoney(preview.deliveryFee)} />}
                  <div className="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-800">
                    <span className="font-bold text-gray-900 dark:text-white">Total</span>
                    <span className="text-lg font-extrabold text-emerald-600">{formatMoney(preview.total)}</span>
                  </div>
                </>
              ) : (
                <>
                  <Row label="Subtotal" value={formatMoney(estimatedSubtotal)} />
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {previewLoading
                      ? 'Calculating tax and total...'
                      : previewError || (isAuthenticated ? 'Tax and delivery are added at checkout.' : 'Sign in to see your final total.')}
                  </p>
                </>
              )}
            </div>

            {submitError && (
              <div role="alert" className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span className="break-words">{submitError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={cart.length === 0 || submitting || hasOutdatedItems}
              className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {submitting ? 'Placing order...' : isAuthenticated ? 'Place order' : 'Sign in to order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, accent = false }) {
  return (
    <div className={`flex justify-between ${accent ? 'text-emerald-600' : 'text-gray-500 dark:text-gray-400'} font-medium`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}