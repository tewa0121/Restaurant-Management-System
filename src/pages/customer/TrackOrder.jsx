import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Home,
  Utensils,
  ShoppingCart,
  MapPin,
  User,
  ConciergeBell,
  FileText,
  Table2,
  CircleDollarSign,
  CheckCircle2,
  Check,
  ChefHat,
  BellRing,
  Bike,
  Clock,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const RESTAURANT_NAME = 'RestoDelight';
const FALLBACK_IMG = '/assets/food-placeholders/food-burger.png';
const HERO_BANNER_IMG = '/assets/food-placeholders/food-grill.png';
const POLL_INTERVAL_MS = 5000;

const STAGES = [
  {
    key: 'placed',
    title: 'Order Placed',
    timelineTitle: 'Order placed successfully',
    description: 'Your order has been received.',
    icon: ShoppingCart,
    timeKeys: ['placedAt', 'placed_at', 'createdAt', 'created_at'],
  },
  {
    key: 'preparing',
    title: 'Being Prepared',
    timelineTitle: 'Preparing your food',
    description: 'Our chef is preparing your delicious meal.',
    icon: ChefHat,
    timeKeys: [
      'preparingAt',
      'preparing_at',
      'acceptedAt',
      'accepted_at',
      'confirmedAt',
      'confirmed_at',
    ],
  },
  {
    key: 'ready',
    title: 'Ready to Serve',
    timelineTitle: 'Ready to Serve',
    description: 'Your order is ready and will be served shortly.',
    icon: BellRing,
    timeKeys: [
      'readyAt',
      'ready_at',
      'readyToServeAt',
      'ready_to_serve_at',
      'preparedAt',
      'prepared_at',
      'outForDeliveryAt',
      'out_for_delivery_at',
    ],
  },
  {
    key: 'delivered',
    title: 'Delivered',
    timelineTitle: 'Delivered',
    description: 'Enjoy your meal!',
    icon: Bike,
    timeKeys: [
      'deliveredAt',
      'delivered_at',
      'completedAt',
      'completed_at',
      'servedAt',
      'served_at',
    ],
  },
];

function getToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('accessToken') ||
    ''
  );
}

function getSavedUser() {
  try {
    return JSON.parse(
      localStorage.getItem('user') || sessionStorage.getItem('user') || 'null'
    );
  } catch {
    return null;
  }
}

function formatPlacedDate(rawDate) {
  if (!rawDate) return 'Just now';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return String(rawDate);
  const datePart = d.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} at ${timePart}`;
}

function formatShortTime(rawDate) {
  if (!rawDate) return '--:--';
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatDbStatusLabel(status) {
  const clean = String(status || 'pending')
    .replace(/[_-]+/g, ' ')
    .trim();
  if (!clean) return 'Pending';
  return clean.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function resolveStageIndex(status) {
  const s = String(status || '')
    .toLowerCase()
    .trim();
  if (
    s === 'delivered' ||
    s === 'completed' ||
    s === 'served' ||
    s === 'done'
  ) {
    return 3;
  }
  if (
    s === 'ready_to_serve' ||
    s === 'ready' ||
    s === 'prepared' ||
    s === 'on_the_way' ||
    s === 'out_for_delivery' ||
    s === 'delivering'
  ) {
    return 2;
  }
  if (
    s === 'being_prepared' ||
    s === 'preparing' ||
    s === 'cooking' ||
    s === 'confirmed' ||
    s === 'accepted' ||
    s === 'in_progress'
  ) {
    return 1;
  }
  return 0;
}

function getStatusBadgeMeta(status, stageIndex) {
  const raw = String(status || '').toLowerCase();
  if (stageIndex >= 3 || raw === 'delivered' || raw === 'completed') {
    return {
      label: formatDbStatusLabel(status || 'Delivered'),
      pillClass: 'bg-emerald-100/90 text-emerald-700',
    };
  }
  if (raw === 'cancelled' || raw === 'canceled' || raw === 'rejected') {
    return {
      label: formatDbStatusLabel(status),
      pillClass: 'bg-rose-100 text-rose-700',
    };
  }
  if (stageIndex === 2) {
    return {
      label: formatDbStatusLabel(status || 'Ready to Serve'),
      pillClass: 'bg-orange-100 text-orange-700',
    };
  }
  if (stageIndex === 1) {
    return {
      label: formatDbStatusLabel(status || 'Being Prepared'),
      pillClass: 'bg-amber-100 text-amber-800',
    };
  }
  return {
    label: formatDbStatusLabel(status || 'In Progress'),
    pillClass: 'bg-emerald-100/90 text-emerald-700',
  };
}

function extractOrdersArray(raw) {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.orders)) return raw.orders;
  if (Array.isArray(raw?.data?.orders)) return raw.data.orders;
  if (Array.isArray(raw?.data)) return raw.data;
  return [];
}

function extractSingleOrderObject(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (raw.order && typeof raw.order === 'object') return raw.order;
  if (raw.data?.order && typeof raw.data.order === 'object') {
    return raw.data.order;
  }
  if (
    raw.data &&
    typeof raw.data === 'object' &&
    !Array.isArray(raw.data) &&
    (raw.data.id || raw.data.orderNumber || raw.data.order_number)
  ) {
    return raw.data;
  }
  if (raw.id || raw.orderNumber || raw.order_number) return raw;
  return null;
}

function pickFirstTimestamp(source, keys) {
  if (!source || typeof source !== 'object') return '';
  for (const key of keys) {
    if (source[key]) return source[key];
  }
  return '';
}

function normalizeOrder(candidate) {
  if (!candidate || typeof candidate !== 'object') return null;

  const rawItems = Array.isArray(candidate.items)
    ? candidate.items
    : Array.isArray(candidate.order_items)
      ? candidate.order_items
      : [];

  const items = rawItems.map((it, idx) => {
    const qty = Math.max(1, Number(it.qty ?? it.quantity ?? 1));
    const unitPrice = Number(it.price ?? it.unit_price ?? 0);
    const lineTotal = Number(it.total ?? it.line_total ?? qty * unitPrice);
    return {
      id: it.id ?? it.menu_item_id ?? idx + 1,
      name: it.name || it.title || 'Dish',
      qty,
      unitPrice,
      lineTotal,
      image: it.image || it.image_url || FALLBACK_IMG,
    };
  });

  const computedItemsSum = items.reduce((acc, it) => acc + it.lineTotal, 0);
  const totalAmount = Number(
    candidate.totalAmount ??
      candidate.total_amount ??
      candidate.total ??
      computedItemsSum
  );

  const tableNum = candidate.tableNumber || candidate.table_number;
  const tableLabel = tableNum
    ? `Table #${tableNum}`
    : candidate.deliveryAddress || candidate.delivery_address || 'Delivery';

  const modeLabel =
    candidate.orderType ||
    candidate.order_type ||
    (tableNum ? 'Dine In' : 'Delivery');

  const createdAt =
    candidate.createdAt || candidate.created_at || candidate.placedAt || '';
  const updatedAt = candidate.updatedAt || candidate.updated_at || '';

  const stageTimestamps = {};
  for (const stage of STAGES) {
    const explicitTime = pickFirstTimestamp(candidate, stage.timeKeys);
    if (explicitTime) {
      stageTimestamps[stage.key] = formatShortTime(explicitTime);
    } else if (stage.key === 'placed') {
      stageTimestamps[stage.key] = formatShortTime(createdAt);
    } else {
      stageTimestamps[stage.key] = '';
    }
  }

  return {
    id: candidate.id ?? candidate._id ?? '',
    orderNumber:
      candidate.orderNumber ||
      candidate.order_number ||
      `#ORD-${candidate.id ?? ''}`,
    createdAt,
    updatedAt,
    status: String(
      candidate.status ||
        candidate.order_status ||
        candidate.kitchen_status ||
        'pending'
    ),
    tableLabel,
    modeLabel,
    totalAmount,
    currency: candidate.currency || 'ETB',
    stageTimestamps,
    items,
  };
}

export function TrackOrder() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user: contextUser } = useAuth();

  const activeUser = contextUser || getSavedUser();
  const orderIdParam = (searchParams.get('orderId') || '').trim();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadOrder = useCallback(
    async ({ isManualRefresh = false, silent = false } = {}) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else if (!silent) {
        setLoading(true);
      }
      if (!silent) setError('');

      try {
        const token = getToken();
        const headers = {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        };
        if (token) headers.Authorization = `Bearer ${token}`;

        const effectiveId = orderIdParam || (order?.id ? String(order.id) : '');

        if (effectiveId) {
          const singleRes = await fetch(
            `${API_BASE}/orders/${encodeURIComponent(effectiveId)}`,
            { headers, cache: 'no-store' }
          );
          const singleData = await singleRes.json().catch(() => ({}));
          if (singleRes.ok) {
            const singleObj = extractSingleOrderObject(singleData);
            const normalizedSingle = normalizeOrder(singleObj);
            if (normalizedSingle) {
              setOrder(normalizedSingle);
              setError('');
              return;
            }
          }
        }

        const listUrl = `${API_BASE}/orders${
          activeUser?.id
            ? `?userId=${encodeURIComponent(activeUser.id)}`
            : ''
        }`;
        const listRes = await fetch(listUrl, { headers, cache: 'no-store' });
        const listData = await listRes.json().catch(() => ({}));

        if (!listRes.ok) {
          if (!silent) {
            setError(
              listData?.message ||
                listData?.error ||
                `Failed to load order status (${listRes.status}).`
            );
            setOrder(null);
          }
          return;
        }

        const ordersList = extractOrdersArray(listData);
        if (ordersList.length === 0) {
          if (!silent) setOrder(null);
          return;
        }

        let matched = null;
        if (effectiveId) {
          const cleanParam = effectiveId.replace(/^#/, '').toLowerCase();
          matched = ordersList.find((item) => {
            const idStr = String(item?.id ?? item?._id ?? '').toLowerCase();
            const numStr = String(
              item?.orderNumber ?? item?.order_number ?? ''
            )
              .replace(/^#/, '')
              .toLowerCase();
            return idStr === cleanParam || numStr === cleanParam;
          });
        }

        const activeCandidate =
          matched ||
          ordersList.find((item) => {
            const st = String(
              item?.status ?? item?.order_status ?? ''
            ).toLowerCase();
            return (
              st !== 'delivered' &&
              st !== 'completed' &&
              st !== 'cancelled' &&
              st !== 'canceled'
            );
          }) ||
          ordersList[0];

        setOrder(normalizeOrder(activeCandidate));
        setError('');
      } catch {
        if (!silent) {
          setError('Unable to connect to the database server.');
          setOrder(null);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderIdParam, order?.id, activeUser?.id]
  );

  useEffect(() => {
    loadOrder({ isManualRefresh: false, silent: false });
  }, [loadOrder]);

  // Automatic live polling so kitchen database status updates appear to the customer
  useEffect(() => {
    const timer = setInterval(() => {
      loadOrder({ isManualRefresh: false, silent: true });
    }, POLL_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [loadOrder]);

  const activeStageIndex = useMemo(
    () => resolveStageIndex(order?.status),
    [order?.status]
  );

  const badgeMeta = useMemo(
    () => getStatusBadgeMeta(order?.status, activeStageIndex),
    [order?.status, activeStageIndex]
  );

  const updatedTimeText = useMemo(
    () => formatShortTime(order?.updatedAt || order?.createdAt),
    [order?.updatedAt, order?.createdAt]
  );

  const getStageTime = useCallback(
    (stage, idx, isReached) => {
      if (order?.stageTimestamps?.[stage.key]) {
        return order.stageTimestamps[stage.key];
      }
      if (!isReached) return '--:--';
      if (idx === activeStageIndex && order?.updatedAt) {
        return updatedTimeText;
      }
      return updatedTimeText || '--:--';
    },
    [order?.stageTimestamps, order?.updatedAt, activeStageIndex, updatedTimeText]
  );

  const formatMoney = (amount) => {
    const val = Number(amount || 0).toFixed(2);
    return `${order?.currency || 'ETB'} ${val}`;
  };

  return (
    <div className="min-h-screen bg-[#E9EDF2] text-slate-900 flex flex-col">
      {/* Sticky Non-Scrolling Top Header */}
      <header className="sticky top-0 z-30 h-14 bg-[#141312] text-white px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-white/10 shrink-0">
        <div
          onClick={() => navigate('/customer/menu')}
          className="flex items-center gap-2 cursor-pointer shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-[#F97316]/15 border border-[#F97316]/40 text-[#F97316] flex items-center justify-center">
            <ChefHat size={17} />
          </div>
          <div className="leading-none">
            <div className="text-xs sm:text-sm font-black tracking-tight text-[#F97316]">
              {RESTAURANT_NAME}
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5">Restaurant</div>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => navigate('/customer')}
            className="px-3 py-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            <Home size={13} />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/customer/menu')}
            className="px-3 py-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            <Utensils size={13} />
            <span>Menu</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/customer/orders')}
            className="px-3 py-1.5 rounded-full text-slate-300 hover:text-white hover:bg-white/10 inline-flex items-center gap-1.5 cursor-pointer transition"
          >
            <ShoppingCart size={13} />
            <span>My Orders</span>
          </button>

          <button
            type="button"
            onClick={() => loadOrder({ isManualRefresh: true })}
            className="px-3.5 py-1.5 rounded-full bg-[#F97316] text-white font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <MapPin size={13} />
            <span>Track Order</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={() => navigate('/customer/profile')}
          className="flex items-center gap-2 text-xs font-bold text-slate-200 hover:text-white cursor-pointer shrink-0"
        >
          <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-white">
            <User size={13} />
          </span>
          <span className="hidden sm:inline">
            {activeUser?.name || activeUser?.email || 'Guest Customer'}
          </span>
        </button>
      </header>

      {/* Compact Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-3.5 space-y-3">
        {/* Compact Hero Banner */}
        <div className="relative h-24 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div className="relative z-10 px-5 sm:px-6 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-200 text-[#F97316] flex items-center justify-center shrink-0">
              <ConciergeBell size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 leading-tight">
                  Track Your Order
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Live Sync</span>
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Stay updated on the status of your delicious meal!
              </p>
            </div>
          </div>

          <div className="relative h-full w-44 sm:w-64 shrink-0 overflow-hidden">
            <img
              src={order?.items?.[0]?.image || HERO_BANNER_IMG}
              alt={RESTAURANT_NAME}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMG;
              }}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent"
              aria-hidden="true"
            />
            <div className="hidden sm:flex flex-col justify-center items-end pr-5 absolute inset-0 text-right">
              <span className="font-serif italic font-bold text-slate-800 text-sm leading-tight">
                Good Food...
                <br />
                Good Mood! ♥
              </span>
            </div>
          </div>
        </div>

        {/* Compact Tracking Sheet */}
        <section className="rounded-2xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-4">
          {loading && (
            <div className="py-8 text-center text-xs font-semibold text-slate-500">
              Fetching live order status from database...
            </div>
          )}

          {!loading && error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold text-rose-700">{error}</p>
              <button
                type="button"
                onClick={() => loadOrder({ isManualRefresh: true })}
                className="px-3.5 py-1.5 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={12} />
                <span>Retry</span>
              </button>
            </div>
          )}

          {!loading && !error && !order && (
            <div className="py-8 text-center space-y-1.5">
              <p className="text-sm font-extrabold text-slate-900">
                No active order found
              </p>
              <p className="text-xs text-slate-500">
                Place an order from the menu or select one from My Orders.
              </p>
            </div>
          )}

          {!loading && !error && order && (
            <>
              {/* Compact Order Meta Strip */}
              <div className="rounded-xl bg-[#FFF8F2] border border-orange-100/90 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#F97316] text-white flex items-center justify-center shrink-0">
                    <FileText size={17} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-black text-slate-900 truncate">
                      Order {order.orderNumber}
                    </h2>
                    <p className="text-[11px] text-slate-500 truncate">
                      Placed on: {formatPlacedDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="hidden md:block h-7 w-px bg-orange-200/70" />

                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-amber-100/70 text-amber-900 flex items-center justify-center shrink-0">
                    <Table2 size={15} />
                  </div>
                  <div className="leading-tight min-w-0">
                    <p className="text-xs font-black text-slate-900 truncate">
                      {order.tableLabel}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {order.modeLabel}
                    </p>
                  </div>
                </div>

                <div className="hidden md:block h-7 w-px bg-orange-200/70" />

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0">
                    <CircleDollarSign size={17} />
                  </div>
                  <div className="leading-tight">
                    <p className="text-[10px] text-slate-500">Total Amount</p>
                    <p className="text-xs sm:text-sm font-black text-slate-900">
                      {formatMoney(order.totalAmount)}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 ${badgeMeta.pillClass}`}
                >
                  <CheckCircle2 size={13} />
                  <span>{badgeMeta.label}</span>
                </span>
              </div>

              {/* Compact 4-Step Progress Bar */}
              <div className="px-2 sm:px-5 py-1">
                <div className="relative flex items-start justify-between gap-2">
                  <div
                    className="hidden sm:block absolute top-5 left-[12.5%] right-[12.5%] h-1 bg-slate-200 rounded-full"
                    aria-hidden="true"
                  />

                  {STAGES.map((stage, idx) => {
                    const Icon = stage.icon;
                    const isCompleted = idx < activeStageIndex;
                    const isCurrent = idx === activeStageIndex;
                    const isReached = idx <= activeStageIndex;

                    const circleStyle = isCurrent
                      ? 'bg-[#F97316] text-white ring-4 ring-orange-100'
                      : isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-300/80 text-white';

                    const labelStyle = isCurrent
                      ? 'text-[#EA580C]'
                      : isReached
                        ? 'text-slate-900'
                        : 'text-slate-400';

                    const timeStyle = isCurrent
                      ? 'text-[#EA580C]'
                      : isReached
                        ? 'text-slate-500'
                        : 'text-slate-400';

                    const timeText = getStageTime(stage, idx, isReached);

                    return (
                      <div
                        key={stage.key}
                        className="relative z-10 flex-1 flex flex-col items-center text-center"
                      >
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition ${circleStyle}`}
                        >
                          <Icon size={17} />
                        </div>

                        <p
                          className={`text-[11px] font-extrabold mt-1.5 inline-flex items-center gap-1 ${labelStyle}`}
                        >
                          <Icon size={11} />
                          <span>{stage.title}</span>
                        </p>

                        <p className={`text-[10px] font-semibold ${timeStyle}`}>
                          {timeText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Compact Two-Column Split: Order Timeline & Your Order Items */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Order Timeline */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200/75 bg-white p-4 space-y-2.5">
                  <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Clock size={14} className="text-slate-700" />
                    <span>Order Timeline</span>
                  </h3>

                  <div className="space-y-0">
                    {STAGES.map((stage, idx) => {
                      const Icon = stage.icon;
                      const isLast = idx === STAGES.length - 1;
                      const isCompleted = idx < activeStageIndex;
                      const isCurrent = idx === activeStageIndex;
                      const isReached = idx <= activeStageIndex;

                      const markerClass = isCurrent
                        ? 'bg-[#F97316] text-white'
                        : isCompleted
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500';

                      const connectorClass =
                        idx < activeStageIndex
                          ? 'bg-emerald-500'
                          : isCurrent
                            ? 'bg-orange-200'
                            : 'bg-slate-200';

                      const titleClass = isCurrent
                        ? 'text-[#EA580C]'
                        : isReached
                          ? 'text-slate-900'
                          : 'text-slate-400';

                      const descClass = isReached
                        ? 'text-slate-500'
                        : 'text-slate-400';

                      const timeValue = getStageTime(stage, idx, isReached);

                      return (
                        <div
                          key={stage.key}
                          className="flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="flex flex-col items-center">
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${markerClass}`}
                              >
                                {isCompleted ? (
                                  <Check size={11} />
                                ) : (
                                  <Icon size={11} />
                                )}
                              </div>
                              {!isLast && (
                                <div
                                  className={`w-0.5 h-6 my-0.5 ${connectorClass}`}
                                  aria-hidden="true"
                                />
                              )}
                            </div>

                            <div className="leading-tight">
                              <p
                                className={`text-xs font-extrabold ${titleClass}`}
                              >
                                {stage.timelineTitle}
                              </p>
                              <p className={`text-[11px] mt-0.5 ${descClass}`}>
                                {stage.description}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`text-[11px] font-semibold shrink-0 ${
                              isCurrent
                                ? 'text-[#EA580C]'
                                : isReached
                                  ? 'text-slate-500'
                                  : 'text-slate-400'
                            }`}
                          >
                            {timeValue}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Your Order Items */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200/75 bg-white p-4 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-2">
                    <h3 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <Utensils size={14} className="text-slate-700" />
                      <span>Your Order Items</span>
                    </h3>

                    <div className="divide-y divide-slate-100 max-h-44 overflow-y-auto pr-1">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="py-2 first:pt-0.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={item.image || FALLBACK_IMG}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_IMG;
                              }}
                              className="w-10 h-10 rounded-lg object-cover shrink-0 bg-slate-100"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-slate-900 truncate">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {item.qty} × {formatMoney(item.unitPrice)}
                              </p>
                            </div>
                          </div>

                          <span className="text-xs font-black text-slate-900 shrink-0">
                            {formatMoney(item.lineTotal)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs font-black text-slate-900">
                      Total
                    </span>
                    <span className="text-sm sm:text-base font-black text-slate-900">
                      {formatMoney(order.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>

        {/* Compact Footer Action Bar */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/customer/menu')}
            className="px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-extrabold text-slate-800 inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <ArrowLeft size={13} />
            <span>Back to Menu</span>
          </button>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadOrder({ isManualRefresh: true })}
            className="px-4 py-2 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-xs font-extrabold text-white inline-flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              size={13}
              className={refreshing ? 'animate-spin' : ''}
            />
            <span>{refreshing ? 'Refreshing...' : 'Refresh Status'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}

export default TrackOrder;