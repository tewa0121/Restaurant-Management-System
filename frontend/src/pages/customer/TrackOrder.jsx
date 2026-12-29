import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Navigation, RefreshCw, Check, XCircle, Star, Loader2, MapPin } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useNotification } from '../../hooks/useNotification';
import usePolling from '../../hooks/usePolling';
import { PATHS } from '../../utils/paths';
import {
  statusMeta,
  statusHint,
  isActiveStatus,
  orderTypeLabel,
  formatDateTime,
  byNewest,
} from '../../utils/orderStatus';

export default function CustomerTrackOrder() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const { formatMoney } = useCart();
  const { showNotification } = useNotification();

  const initialOrderId = useRef(searchParams.get('order') || '');
  const latestId = useRef('');

  const [orders, setOrders] = useState([]);
  const [selectedId, setSelectedId] = useState(() => searchParams.get('order') || '');
  const [tracking, setTracking] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [trackLoading, setTrackLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');

  const loadOrders = useCallback(async () => {
    setError('');
    try {
      const list = await orderService.getMyOrders({ limit: 50 });
      const sorted = [...list].sort(byNewest);
      setOrders(sorted);
      setSelectedId((current) => {
        const wanted = current || initialOrderId.current;
        if (wanted && sorted.some((o) => String(o.id) === String(wanted))) return String(wanted);
        return sorted.length ? String(sorted[0].id) : '';
      });
    } catch (err) {
      setError(err?.message || 'Failed to load your orders.');
    } finally {
      setListLoading(false);
    }
  }, []);

  const loadTracking = useCallback(async (id, { silent = false } = {}) => {
    if (!id) {
      setTracking(null);
      return;
    }
    if (!silent) setTrackLoading(true);
    try {
      const data = await orderService.trackOrder(id);
      if (String(latestId.current) !== String(id)) return; // the customer picked another order meanwhile
      setTracking(data);
      if (!silent) setError('');
    } catch (err) {
      if (String(latestId.current) !== String(id)) return;
      if (!silent) setError(err?.message || 'Could not load tracking details.');
    } finally {
      if (!silent && String(latestId.current) === String(id)) setTrackLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    } else {
      setListLoading(false);
    }
  }, [isAuthenticated, loadOrders]);

  useEffect(() => {
    latestId.current = selectedId;
    setTracking(null);
    setRating(0);
    setComment('');
    setFeedbackDone(false);
    setFeedbackError('');
    if (selectedId) loadTracking(selectedId);
  }, [selectedId, loadTracking]);

  const order = tracking?.order || null;
  const steps = tracking?.steps || [];
  const cancelled = Boolean(tracking?.cancelled);
  const progress = Number(tracking?.progress) || 0;
  const live = Boolean(order && isActiveStatus(order.status));

  // Keep the screen fresh while the order is still in progress.
  usePolling(() => {
    loadTracking(latestId.current, { silent: true });
  }, live ? 10000 : null);

  const handleSelect = (id) => {
    setSelectedId(String(id));
    if (id) setSearchParams({ order: String(id) }, { replace: true });
  };

  const handleRefresh = async () => {
    await loadOrders();
    loadTracking(latestId.current);
  };

  const handleCancel = async () => {
    if (!order || cancelling) return;
    if (!window.confirm(`Cancel order ${order.orderNumber}? This cannot be undone.`)) return;
    setCancelling(true);
    setError('');
    try {
      await orderService.cancelMyOrder(order.id);
      showNotification(`Order ${order.orderNumber} was cancelled.`, 'success');
      await Promise.all([loadTracking(order.id, { silent: true }), loadOrders()]);
    } catch (err) {
      setError(err?.message || 'We could not cancel this order.');
    } finally {
      setCancelling(false);
    }
  };

  const handleFeedback = async () => {
    if (!order || feedbackSending) return;
    if (rating < 1) {
      setFeedbackError('Please choose a star rating.');
      return;
    }
    setFeedbackSending(true);
    setFeedbackError('');
    try {
      await orderService.addFeedback(order.id, {
        rating,
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      });
      setFeedbackDone(true);
      showNotification('Thank you for your feedback!', 'success');
    } catch (err) {
      setFeedbackError(err?.message || 'We could not send your feedback.');
    } finally {
      setFeedbackSending(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
        <Navigation className="w-8 h-8 text-emerald-600 mx-auto" />
        <h1 className="text-xl font-extrabold text-gray-900">Track your order</h1>
        <p className="text-sm text-gray-500">Please sign in to see the status of your orders.</p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer"
        >
          Sign in
        </button>
      </div>
    );
  }

  const meta = statusMeta(order?.status);

  return (
    <div className="max-w-2xl mx-auto space-y-5 pb-8">
      <div className="flex items-center justify-between bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
            <Navigation className="w-5 h-5 text-emerald-600" /> Track Order
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {live ? 'Updates automatically every few seconds.' : 'See where your order is.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-900 text-white rounded-xl text-sm font-bold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      {listLoading ? (
        <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center text-sm text-gray-400">
          Loading your orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-gray-100 text-center space-y-3">
          <p className="text-sm text-gray-500">You have no orders to track yet.</p>
          <button
            type="button"
            onClick={() => navigate(PATHS.menu)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer"
          >
            Browse menu
          </button>
        </div>
      ) : (
        <>
          <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
            <label htmlFor="track-order-select" className="text-sm font-bold text-gray-700 block mb-1.5">
              Select order
            </label>
            <select
              id="track-order-select"
              value={selectedId}
              onChange={(e) => handleSelect(e.target.value)}
              className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold outline-none focus:border-emerald-500"
            >
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {`${o.orderNumber || `Order #${o.id}`} · ${statusMeta(o.status).label} · ${formatDateTime(o.orderedAt)}`}
                </option>
              ))}
            </select>
          </div>

          {trackLoading && !order ? (
            <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center text-sm text-gray-400">
              Loading tracking info...
            </div>
          ) : order ? (
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-extrabold text-gray-900 break-words">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">
                    {orderTypeLabel(order.orderType)}
                    {order.tableNames ? ` · ${order.tableNames}` : ''}
                    {order.orderedAt ? ` · ${formatDateTime(order.orderedAt)}` : ''}
                  </p>
                </div>
                <span className={`shrink-0 text-sm font-bold px-3 py-1 rounded-full border ${meta.cls}`}>
                  {meta.label}
                </span>
              </div>

              {cancelled ? (
                <div className="flex items-center gap-3 p-4 bg-rose-50 border border-rose-100 rounded-2xl text-rose-700">
                  <XCircle size={22} className="shrink-0" />
                  <p className="text-sm font-semibold">This order was cancelled.</p>
                </div>
              ) : (
                <>
                  <ol className="flex items-start" aria-label="Order progress">
                    {steps.map((step, index) => {
                      const reached = step.done || step.current;
                      return (
                        <li key={step.key} className="flex-1 flex flex-col items-center relative">
                          {index > 0 && (
                            <span
                              aria-hidden="true"
                              className={`absolute top-4 right-1/2 w-full h-0.5 ${reached ? 'bg-emerald-500' : 'bg-gray-200'}`}
                            />
                          )}
                          <span
                            className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${
                              step.done
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : step.current
                                  ? 'bg-white border-emerald-600 text-emerald-600 ring-4 ring-emerald-100'
                                  : 'bg-white border-gray-200 text-gray-400'
                            }`}
                          >
                            {step.done ? <Check size={16} /> : index + 1}
                          </span>
                          <span
                            className={`mt-2 text-xs text-center font-semibold px-1 ${
                              reached ? 'text-gray-900' : 'text-gray-400'
                            }`}
                          >
                            {step.label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>

                  <div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
                    </div>
                    <p className="text-sm text-gray-600 mt-3">{statusHint(order.status, order.orderType)}</p>
                  </div>
                </>
              )}

              {order.delivery && (
                <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-2xl text-sm text-gray-700">
                  <MapPin size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div className="min-w-0 break-words">
                    <p className="font-bold text-gray-900">Delivery</p>
                    <p>{order.delivery.address}</p>
                    {order.delivery.phone && <p className="text-gray-500">{order.delivery.phone}</p>}
                    {order.delivery.instructions && (
                      <p className="text-gray-500">Instructions: {order.delivery.instructions}</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h2 className="text-sm font-bold text-gray-900 mb-2">Items</h2>
                <ul className="divide-y divide-gray-100">
                  {(order.items || []).map((item) => (
                    <li key={item.id} className="py-2.5 flex justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <p className="text-gray-800">
                          <span className="font-bold">{item.quantity}×</span> {item.name}
                        </p>
                        {item.specialInstructions && (
                          <p className="text-xs text-gray-400 break-words">Note: {item.specialInstructions}</p>
                        )}
                        {(item.modifiers || []).length > 0 && (
                          <p className="text-xs text-gray-400 break-words">
                            + {item.modifiers.map((m) => m.name).join(', ')}
                          </p>
                        )}
                      </div>
                      <span className="font-semibold text-gray-900 shrink-0">{formatMoney(item.lineTotal ?? item.subtotal)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>{formatMoney(order.subtotal)}</span>
                </div>
                {Number(order.discount) > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span>-{formatMoney(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-500">
                  <span>Tax</span>
                  <span>{formatMoney(order.tax)}</span>
                </div>
                {Number(order.deliveryFee) > 0 && (
                  <div className="flex justify-between text-gray-500">
                    <span>Delivery fee</span>
                    <span>{formatMoney(order.deliveryFee)}</span>
                  </div>
                )}
                <div className="flex justify-between font-extrabold text-base text-gray-900 pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span>{formatMoney(order.total)}</span>
                </div>
              </div>

              {order.status === 'pending' && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="w-full border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  {cancelling && <Loader2 size={16} className="animate-spin" />}
                  {cancelling ? 'Cancelling...' : 'Cancel this order'}
                </button>
              )}

              {order.status === 'completed' && (
                <div className="border-t border-gray-100 pt-5 space-y-3">
                  <h2 className="text-sm font-bold text-gray-900">How was your order?</h2>
                  {feedbackDone ? (
                    <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                      Thank you! Your feedback has been sent.
                    </p>
                  ) : (
                    <>
                      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={rating === value}
                            aria-label={`${value} star${value > 1 ? 's' : ''}`}
                            onClick={() => setRating(value)}
                            className="p-1 cursor-pointer"
                          >
                            <Star
                              size={28}
                              className={value <= rating ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Tell us more (optional)"
                        rows={2}
                        maxLength={2000}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-emerald-500 resize-none"
                      />
                      {feedbackError && <p className="text-sm text-rose-600">{feedbackError}</p>}
                      <button
                        type="button"
                        onClick={handleFeedback}
                        disabled={feedbackSending}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {feedbackSending && <Loader2 size={16} className="animate-spin" />}
                        Send feedback
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}