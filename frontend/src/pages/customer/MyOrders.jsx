import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Clock, RotateCcw, Navigation, Loader2, RefreshCw } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { menuService } from '../../services/menuService';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useNotification } from '../../hooks/useNotification';
import usePolling from '../../hooks/usePolling';
import { resolveImageSrc } from '../../utils/menuImages';
import { PATHS } from '../../utils/paths';
import {
  statusMeta,
  isActiveStatus,
  orderTypeLabel,
  formatDateTime,
  byNewest,
} from '../../utils/orderStatus';

const PAGE_SIZE = 50;

const FILTERS = [
  { key: 'all', label: 'All', test: () => true },
  { key: 'active', label: 'Active', test: (o) => isActiveStatus(o.status) },
  { key: 'completed', label: 'Completed', test: (o) => o.status === 'completed' },
  { key: 'cancelled', label: 'Cancelled', test: (o) => o.status === 'cancelled' },
];

export default function MyOrders() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, formatMoney } = useCart();
  const { showNotification } = useNotification();

  const mounted = useRef(true);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);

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
      const list = await orderService.getMyOrders({ limit: PAGE_SIZE });
      if (mounted.current) setOrders([...list].sort(byNewest));
    } catch (err) {
      if (mounted.current && !silent) setError(err?.message || 'Failed to load your orders.');
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadOrders();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, loadOrders]);

  const hasActive = useMemo(() => orders.some((o) => isActiveStatus(o.status)), [orders]);
  usePolling(() => loadOrders({ silent: true }), hasActive ? 15000 : null);

  const counts = useMemo(() => {
    const result = {};
    FILTERS.forEach((f) => {
      result[f.key] = orders.filter(f.test).length;
    });
    return result;
  }, [orders]);

  const visible = useMemo(() => {
    const active = FILTERS.find((f) => f.key === filter) || FILTERS[0];
    return orders.filter(active.test);
  }, [orders, filter]);

  // Puts the dishes of a past order back into the cart using TODAY's menu prices,
  // and skips dishes that are no longer available.
  const handleReorder = async (order) => {
    if (busyId) return;
    const lines = order.items || [];
    if (lines.length === 0) return;

    setBusyId(order.id);
    try {
      const results = await Promise.allSettled(
        lines.map((line) => menuService.getMenuItem(line.menuItemId ?? line.menu_item_id))
      );

      let added = 0;
      let skipped = 0;
      results.forEach((result, index) => {
        const line = lines[index];
        const menuItem = result.status === 'fulfilled' ? result.value : null;
        const available = menuItem && (menuItem.isAvailable ?? menuItem.is_available) !== false;
        if (menuItem?.id && available) {
          addToCart({
            id: menuItem.id,
            name: menuItem.name,
            price: Number(menuItem.price) || 0,
            image: resolveImageSrc(menuItem, index),
            quantity: Number(line.quantity) || 1,
            specialInstructions: line.specialInstructions || undefined,
          });
          added += 1;
        } else {
          skipped += 1;
        }
      });

      if (added === 0) {
        showNotification('None of the dishes in this order are available right now.', 'error');
        return;
      }
      showNotification(
        skipped > 0
          ? `${added} dish${added > 1 ? 'es' : ''} added to your cart. ${skipped} no longer available.`
          : `${added} dish${added > 1 ? 'es' : ''} added to your cart.`,
        'success'
      );
      navigate(PATHS.cart);
    } finally {
      if (mounted.current) setBusyId(null);
    }
  };

  const handleCancel = async (order) => {
    if (busyId) return;
    if (!window.confirm(`Cancel order ${order.orderNumber}? This cannot be undone.`)) return;
    setBusyId(order.id);
    try {
      await orderService.cancelMyOrder(order.id);
      showNotification(`Order ${order.orderNumber} was cancelled.`, 'success');
      await loadOrders({ silent: true });
    } catch (err) {
      showNotification(err?.message || 'We could not cancel this order.', 'error');
    } finally {
      if (mounted.current) setBusyId(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
        <ShoppingBag className="w-8 h-8 text-emerald-600 mx-auto" />
        <h1 className="text-xl font-extrabold text-gray-900">Order history</h1>
        <p className="text-sm text-gray-500">Please sign in to see your orders.</p>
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

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Order History</h1>
          <p className="text-sm text-gray-500">Track, repeat or cancel your orders</p>
        </div>
        <button
          type="button"
          onClick={() => loadOrders()}
          aria-label="Refresh orders"
          className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
        >
          <RefreshCw size={16} className="text-gray-600" />
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter orders">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={filter === f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
              filter === f.key
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {f.label} ({counts[f.key] ?? 0})
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 animate-pulse space-y-3">
              <div className="h-4 bg-gray-100 rounded w-1/3" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
              <div className="h-3 bg-gray-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-100 space-y-3">
          <ShoppingBag size={36} className="mx-auto text-gray-300" />
          <p className="text-sm text-gray-500">
            {orders.length === 0 ? "You haven't placed any orders yet." : 'No orders in this view.'}
          </p>
          {orders.length === 0 && (
            <button
              type="button"
              onClick={() => navigate(PATHS.menu)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl cursor-pointer"
            >
              Browse menu
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((order) => {
            const meta = statusMeta(order.status);
            const busy = busyId === order.id;
            return (
              <div key={order.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-extrabold text-gray-900 break-words">{order.orderNumber}</p>
                    <p className="text-sm text-gray-500 flex items-center gap-1.5 flex-wrap">
                      <Clock size={14} />
                      {formatDateTime(order.orderedAt)}
                      {orderTypeLabel(order.orderType) ? ` · ${orderTypeLabel(order.orderType)}` : ''}
                    </p>
                  </div>
                  <span className={`shrink-0 text-sm font-bold px-3 py-1 rounded-full border ${meta.cls}`}>
                    {meta.label}
                  </span>
                </div>

                <ul className="text-sm text-gray-700 space-y-1">
                  {(order.items || []).map((item) => (
                    <li key={item.id} className="flex justify-between gap-3">
                      <span className="min-w-0 break-words">
                        <span className="font-bold">{item.quantity}×</span> {item.name}
                        {item.specialInstructions && (
                          <span className="block text-xs text-gray-400">Note: {item.specialInstructions}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3 gap-3 flex-wrap">
                  <span className="font-extrabold text-gray-900">{formatMoney(order.total)}</span>
                  <div className="flex gap-2 flex-wrap">
                    {isActiveStatus(order.status) && (
                      <button
                        type="button"
                        onClick={() => navigate(`${PATHS.track}?order=${order.id}`)}
                        className="bg-gray-900 hover:bg-gray-800 text-white text-sm px-3.5 py-2 rounded-xl flex items-center gap-1.5 font-bold cursor-pointer"
                      >
                        <Navigation size={14} /> Track
                      </button>
                    )}
                    {order.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() => navigate(`${PATHS.track}?order=${order.id}`)}
                        className="border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm px-3.5 py-2 rounded-xl font-bold cursor-pointer"
                      >
                        Rate order
                      </button>
                    )}
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(order)}
                        disabled={busy}
                        className="border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm px-3.5 py-2 rounded-xl font-bold disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      disabled={busy || (order.items || []).length === 0}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-3.5 py-2 rounded-xl flex items-center gap-1.5 font-bold disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {busy ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                      Reorder
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {orders.length >= PAGE_SIZE && (
            <p className="text-center text-xs text-gray-400">Showing your latest {PAGE_SIZE} orders.</p>
          )}
        </div>
      )}
    </div>
  );
}