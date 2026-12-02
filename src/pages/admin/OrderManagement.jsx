// src/pages/admin/OrderManagement.jsx
// Every order of the restaurant. Real data; status changes follow the server's rules.
// Orders are a financial record, so they are CANCELLED (kept), never deleted.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  CheckCircle2,
  Clock,
  XCircle,
  ChefHat,
  Truck,
  Search,
  Download,
  RefreshCw,
  Plus,
  Eye,
  Edit,
  X,
} from 'lucide-react';
import useOrders, { apiRequest, timeOf } from '../../hooks/useOrders';
import useTables from '../../hooks/useTables';

// The steps the server allows from each status
const NEXT = {
  pending: ['preparing', 'ready', 'served', 'completed', 'cancelled'],
  preparing: ['ready', 'served', 'completed', 'cancelled'],
  ready: ['served', 'completed', 'cancelled'],
  served: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const BADGE = {
  completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
  preparing: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30',
  ready: 'bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/30',
  served: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30',
  cancelled: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30',
  pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
};

const DEFAULT_PAYMENT_METHODS = ['Cash', 'Telebirr', 'CBE Bank', 'Card'];

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'ready', label: 'Ready' },
  { value: 'served', label: 'Served' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const FIELD =
  'w-full px-3 py-2 bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 rounded-xl outline-none font-semibold text-gray-800 dark:text-white';

function Sparkline({ color = '#2563eb', trend = 'up' }) {
  const d =
    trend === 'down'
      ? 'M2 18 L18 14 L34 19 L52 10 L68 15 L86 21 L98 25'
      : 'M2 24 L18 19 L34 21 L52 13 L68 15 L86 7 L98 4';
  return (
    <svg viewBox="0 0 100 28" className="w-20 h-6 shrink-0 overflow-visible">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const formatDateShort = (val) => {
  if (!val) return '';
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatDateTimeFull = (val) => {
  if (!val) return '—';
  const dt = new Date(val);
  if (Number.isNaN(dt.getTime())) return '—';
  return `${formatDateShort(val)} • ${timeOf(val)}`;
};

const getOrderRestaurant = (ord) =>
  String(
    ord?.restaurantName ??
      ord?.restaurant_name ??
      ord?.restaurant?.name ??
      ord?.branchName ??
      ord?.branch_name ??
      ''
  ).trim();

const getOrderPayment = (ord) =>
  String(
    ord?.paymentMethod ??
      ord?.payment_method ??
      ord?.paymentType ??
      ord?.payment_type ??
      ord?.method ??
      ''
  ).trim();

export default function OrderManagement() {
  const {
    orders,
    loading,
    error,
    notice,
    refresh: refreshOrders,
    createOrder,
    changeStatus,
  } = useOrders({ limit: 500, pollMs: 15000 });
  const { tables, refresh: refreshTables } = useTables();

  const [menu, setMenu] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [restaurantFilter, setRestaurantFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [quickTab, setQuickTab] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [statusOrder, setStatusOrder] = useState(null);
  const [viewOrder, setViewOrder] = useState(null);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');

  const [tableId, setTableId] = useState('');
  const [lines, setLines] = useState([{ menuItemId: '', quantity: 1 }]);
  const [orderNotes, setOrderNotes] = useState('');

  const loadRestaurants = useCallback(async () => {
    try {
      const json = await apiRequest('GET', '/restaurants');
      const rawList = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json?.restaurants)
            ? json.restaurants
            : Array.isArray(json?.data?.restaurants)
              ? json.data.restaurants
              : [];
      const names = rawList
        .map((r) => String(r?.name ?? r?.restaurant_name ?? r?.title ?? '').trim())
        .filter(Boolean);
      setRestaurants(Array.from(new Set(names)));
    } catch {
      // Fallback to names present on orders/tables
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  useEffect(() => {
    if (!isCreateOpen) return;
    apiRequest('GET', '/menu')
      .then((json) => setMenu(json.data || []))
      .catch((e) => setFormError(e.message));
  }, [isCreateOpen]);

  const closeAll = () => {
    setIsCreateOpen(false);
    setStatusOrder(null);
    setViewOrder(null);
    setFormError('');
  };

  const updateLine = (index, changes) =>
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...changes } : l)));

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    const items = lines
      .filter((l) => l.menuItemId)
      .map((l) => ({
        menuItemId: Number(l.menuItemId),
        quantity: Number(l.quantity) || 1,
      }));
    if (!tableId) return setFormError('Choose a table.');
    if (items.length === 0) return setFormError('Choose at least one dish.');
    const r = await createOrder({
      type: 'dine_in',
      tableId: Number(tableId),
      items,
      notes: orderNotes.trim() || undefined,
    });
    if (!r.ok) return setFormError(r.message);
    refreshTables();
    setTableId('');
    setLines([{ menuItemId: '', quantity: 1 }]);
    setOrderNotes('');
    closeAll();
  };

  const handleDirectStatusChange = async (ord, next) => {
    const current = String(ord.status || '').toLowerCase();
    if (!next || next === current) return;

    if (next === 'cancelled') {
      const confirmed = window.confirm(
        `Cancel order ${ord.displayId || ord.orderNumber || `#${ord.id}`}? The order stays in the records as cancelled.`
      );
      if (!confirmed) return;
    }

    setActionError('');
    setUpdatingId(ord.id);
    try {
      const r = await changeStatus(
        ord.id,
        next,
        `Order ${ord.orderNumber || ord.displayId || ord.id} is now ${next}.`
      );
      if (!r.ok) {
        setActionError(r.message || 'Could not update order status.');
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatus = async (next) => {
    if (!statusOrder) return;
    setFormError('');
    setUpdatingId(statusOrder.id);
    try {
      const r = await changeStatus(
        statusOrder.id,
        next,
        `Order ${statusOrder.orderNumber || statusOrder.displayId || statusOrder.id} is now ${next}.`
      );
      if (!r.ok) {
        setFormError(r.message || 'Could not update order status.');
        return;
      }
      closeAll();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancel = async (ord) => {
    if (
      !window.confirm(
        `Cancel order ${ord.displayId || ord.orderNumber || `#${ord.id}`}? The order stays in the records as cancelled.`
      )
    ) {
      return;
    }
    setActionError('');
    setUpdatingId(ord.id);
    try {
      const r = await changeStatus(
        ord.id,
        'cancelled',
        `Order ${ord.orderNumber || ord.displayId || ord.id} was cancelled.`
      );
      if (!r.ok) setActionError(r.message || 'Could not cancel order.');
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const normalizeStatus = (s) => String(s || '').toLowerCase();
    const pending = orders.filter((o) => normalizeStatus(o.status) === 'pending').length;
    const preparing = orders.filter((o) =>
      ['preparing', 'ready', 'served'].includes(normalizeStatus(o.status))
    ).length;
    const delivery = orders.filter((o) =>
      ['delivery', 'online'].includes(String(o.orderType || o.type || '').toLowerCase())
    ).length;
    const completed = orders.filter((o) => normalizeStatus(o.status) === 'completed').length;
    const cancelled = orders.filter((o) => normalizeStatus(o.status) === 'cancelled').length;
    return {
      total: orders.length,
      pending,
      preparing,
      delivery,
      completed,
      cancelled,
    };
  }, [orders]);

  const restaurantOptions = useMemo(() => {
    const map = new Map();
    restaurants.forEach((name) => {
      if (name) map.set(name.toLowerCase(), name);
    });
    orders.forEach((ord) => {
      const name = getOrderRestaurant(ord);
      if (name && !map.has(name.toLowerCase())) {
        map.set(name.toLowerCase(), name);
      }
    });
    tables.forEach((t) => {
      const name = String(t?.restaurant_name ?? t?.restaurantName ?? '').trim();
      if (name && !map.has(name.toLowerCase())) {
        map.set(name.toLowerCase(), name);
      }
    });
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
  }, [restaurants, orders, tables]);

  const paymentOptions = useMemo(() => {
    const map = new Map();
    DEFAULT_PAYMENT_METHODS.forEach((m) => map.set(m.toLowerCase(), m));
    orders.forEach((ord) => {
      const pm = getOrderPayment(ord);
      if (pm && !map.has(pm.toLowerCase())) {
        map.set(pm.toLowerCase(), pm);
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      const st = String(ord.status || '').toLowerCase();
      const type = String(ord.orderType || ord.type || '').toLowerCase();
      const restName = getOrderRestaurant(ord).toLowerCase();
      const payMethod = getOrderPayment(ord).toLowerCase();

      if (quickTab === 'pending' && st !== 'pending') return false;
      if (quickTab === 'preparing' && !['preparing', 'ready', 'served'].includes(st)) return false;
      if (quickTab === 'delivery' && !['delivery', 'online'].includes(type)) return false;
      if (quickTab === 'completed' && st !== 'completed') return false;
      if (quickTab === 'cancelled' && st !== 'cancelled') return false;

      if (statusFilter !== 'all' && st !== statusFilter.toLowerCase()) return false;
      if (restaurantFilter !== 'all' && restName !== restaurantFilter.toLowerCase()) return false;
      if (paymentFilter !== 'all' && payMethod !== paymentFilter.toLowerCase()) return false;

      if (!q) return true;
      const idText = String(ord.displayId || ord.orderNumber || ord.id || '').toLowerCase();
      const custText = String(ord.customerName || ord.customer_name || '').toLowerCase();
      const phoneText = String(ord.customerPhone || ord.phone || '').toLowerCase();
      return (
        idText.includes(q) ||
        custText.includes(q) ||
        phoneText.includes(q) ||
        restName.includes(q) ||
        payMethod.includes(q)
      );
    });
  }, [orders, search, restaurantFilter, paymentFilter, statusFilter, quickTab]);

  const handleExportCsv = () => {
    const sourceRows = filteredOrders.length > 0 ? filteredOrders : orders;
    const headers = [
      'Order ID',
      'Customer',
      'Restaurant',
      'Table',
      'Items',
      'Payment Method',
      'Total (ETB)',
      'Status',
      'Order Time',
    ];
    const rows = sourceRows.map((o) => [
      o.displayId || o.orderNumber || o.id,
      o.customerName || 'Walk-in Customer',
      getOrderRestaurant(o) || o.tableLabel || 'Main',
      o.tableLabel || '-',
      o.itemCount ?? o.items?.length ?? 0,
      getOrderPayment(o) || 'N/A',
      Number(o.total ?? o.totalAmount ?? 0).toFixed(2),
      o.displayStatus || o.status,
      o.orderedAt ? new Date(o.orderedAt).toLocaleString() : '',
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `orders-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRefreshAll = () => {
    refreshOrders();
    loadRestaurants();
  };

  const kpiCards = [
    {
      label: 'Total Orders',
      value: counts.total.toLocaleString(),
      delta: 'Live DB',
      up: true,
      icon: ShoppingBag,
      iconBg: 'bg-blue-600 text-white',
      cardBg: 'from-blue-50/90 via-indigo-50/60 to-white border-blue-100',
      deltaColor: 'text-blue-600',
      lineColor: '#2563eb',
      trend: 'up',
    },
    {
      label: 'Completed Orders',
      value: counts.completed.toLocaleString(),
      delta: `${counts.total ? Math.round((counts.completed / counts.total) * 100) : 0}%`,
      up: true,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500 text-white',
      cardBg: 'from-emerald-50/90 via-teal-50/50 to-white border-emerald-100',
      deltaColor: 'text-emerald-600',
      lineColor: '#10b981',
      trend: 'up',
    },
    {
      label: 'Pending Orders',
      value: counts.pending.toLocaleString(),
      delta: `${counts.preparing} active`,
      up: true,
      icon: Clock,
      iconBg: 'bg-amber-500 text-white',
      cardBg: 'from-amber-50/90 via-orange-50/50 to-white border-amber-100',
      deltaColor: 'text-amber-600',
      lineColor: '#f59e0b',
      trend: 'up',
    },
    {
      label: 'Cancelled Orders',
      value: counts.cancelled.toLocaleString(),
      delta: 'Retained',
      up: false,
      icon: XCircle,
      iconBg: 'bg-rose-500 text-white',
      cardBg: 'from-rose-50/90 via-pink-50/50 to-white border-rose-100',
      deltaColor: 'text-rose-500',
      lineColor: '#f43f5e',
      trend: 'down',
    },
  ];

  const quickFilterPills = [
    { id: 'all', label: 'All Orders', count: counts.total, icon: ShoppingBag, activeClass: 'bg-blue-600 text-white border-blue-600' },
    { id: 'pending', label: 'Pending', count: counts.pending, icon: Clock, activeClass: 'bg-amber-500 text-white border-amber-500' },
    { id: 'preparing', label: 'Preparing', count: counts.preparing, icon: ChefHat, activeClass: 'bg-indigo-600 text-white border-indigo-600' },
    { id: 'delivery', label: 'Delivery', count: counts.delivery, icon: Truck, activeClass: 'bg-sky-600 text-white border-sky-600' },
    { id: 'completed', label: 'Completed', count: counts.completed, icon: CheckCircle2, activeClass: 'bg-emerald-600 text-white border-emerald-600' },
    { id: 'cancelled', label: 'Cancelled', count: counts.cancelled, icon: XCircle, activeClass: 'bg-rose-600 text-white border-rose-600' },
  ];

  return (
    <div className="w-full max-w-full space-y-4 font-sans">
      {/* Header Section */}
      <div className="bg-white dark:bg-[#122448] px-4 py-3.5 sm:px-5 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-800 flex flex-wrap justify-between items-center gap-3 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white truncate">
              Order Management
            </h1>
            <p className="text-xs text-gray-500 dark:text-slate-400 truncate">
              Track and manage all restaurant orders efficiently.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Order</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className={`rounded-2xl bg-gradient-to-br ${k.cardBg} dark:from-[#122448] dark:to-[#0d1b36] dark:border-slate-800 border p-3.5 shadow-xs flex items-center justify-between gap-2.5`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl ${k.iconBg} flex items-center justify-center shadow-xs shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-gray-600 dark:text-slate-300 truncate">
                    {k.label}
                  </p>
                  <p className="text-xl font-black text-gray-900 dark:text-white leading-tight mt-0.5">
                    {k.value}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end shrink-0">
                <span className={`text-[11px] font-bold ${k.deltaColor}`}>
                  {k.up ? '↑' : '↓'} {k.delta}
                </span>
                <Sparkline color={k.lineColor} trend={k.trend} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Status Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {quickFilterPills.map((pill) => {
          const PillIcon = pill.icon;
          const active = quickTab === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setQuickTab(pill.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer whitespace-nowrap ${
                active
                  ? pill.activeClass
                  : 'bg-white dark:bg-[#122448] text-gray-700 dark:text-slate-200 border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <PillIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{pill.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300'
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter & Toolbar Row */}
      <div className="bg-white dark:bg-[#122448] p-3 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order ID, customer name..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 text-xs text-gray-800 dark:text-white outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={restaurantFilter}
            onChange={(e) => setRestaurantFilter(e.target.value)}
            aria-label="Filter by restaurant"
            className="px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 outline-none cursor-pointer"
          >
            <option value="all">All Restaurants</option>
            {restaurantOptions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Filter by payment method"
            className="px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 outline-none cursor-pointer"
          >
            <option value="all">All Payment Methods</option>
            {paymentOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 outline-none cursor-pointer"
          >
            <option value="all">All Status</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>

          <button
            type="button"
            onClick={handleRefreshAll}
            title="Refresh orders"
            className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 transition cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
          {notice}
        </div>
      )}
      {(error || actionError) && (
        <div className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
          {actionError || error}
        </div>
      )}
      {loading && orders.length === 0 && (
        <p className="text-xs text-gray-400">Loading orders...</p>
      )}

      {/* Full Orders Table — fits without horizontal side-scrolling */}
      <div className="bg-white dark:bg-[#122448] rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-4 py-2.5 bg-gray-50/70 dark:bg-slate-900/40 border-b border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-slate-400">
          <span>
            Showing{' '}
            <strong className="text-gray-900 dark:text-white">{filteredOrders.length}</strong> of{' '}
            <strong className="text-gray-900 dark:text-white">{orders.length}</strong> orders
          </span>
          <span>Live status updates every 15s</span>
        </div>

        <div className="w-full overflow-x-clip">
          <table className="w-full table-fixed text-left text-[11px] border-collapse">
            <thead>
              <tr className="bg-gray-50/80 dark:bg-slate-900/60 text-gray-500 dark:text-slate-400 uppercase font-extrabold text-[10px] tracking-wide border-b border-gray-100 dark:border-slate-800">
                <th className="py-3 px-2 w-[16%]">Order ID &amp; Date</th>
                <th className="py-3 px-1.5 w-[12%]">Customer</th>
                <th className="py-3 px-1.5 w-[9%]">Table</th>
                <th className="py-3 px-1.5 w-[8%]">Items</th>
                <th className="py-3 px-1.5 w-[12%]">Total</th>
                <th className="py-3 px-1.5 w-[10%]">Status</th>
                <th className="py-3 px-1.5 w-[13%]">Update Status</th>
                <th className="py-3 px-1.5 w-[9%]">Time</th>
                <th className="py-3 px-2 w-[11%] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/80 text-gray-700 dark:text-slate-200">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((ord) => {
                  const st = String(ord.status || 'pending').toLowerCase();
                  const allowedNext = NEXT[st] || [];
                  const dateShort = formatDateShort(ord.orderedAt);
                  const itemCount = Number(ord.itemCount ?? ord.items?.length ?? 0);
                  const isBusy = updatingId === ord.id;
                  const orderIdLabel = ord.displayId || ord.orderNumber || `#${ord.id}`;
                  const customerLabel = ord.customerName || 'Walk-in';
                  const phoneLabel = ord.customerPhone || ord.phone || '';

                  return (
                    <tr
                      key={ord.id}
                      className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2.5 px-2 align-middle overflow-hidden">
                        <div
                          className="font-bold text-blue-600 dark:text-blue-400 truncate"
                          title={orderIdLabel}
                        >
                          {orderIdLabel}
                        </div>
                        {dateShort && (
                          <div
                            className="text-[10px] text-gray-400 dark:text-slate-400 truncate mt-0.5"
                            title={formatDateTimeFull(ord.orderedAt)}
                          >
                            {dateShort}
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle overflow-hidden">
                        <div
                          className="font-bold text-gray-900 dark:text-white truncate"
                          title={customerLabel}
                        >
                          {customerLabel}
                        </div>
                        {phoneLabel && (
                          <div
                            className="text-[10px] text-gray-400 dark:text-slate-400 truncate mt-0.5"
                            title={phoneLabel}
                          >
                            {phoneLabel}
                          </div>
                        )}
                      </td>

                      <td
                        className="py-2.5 px-1.5 align-middle text-gray-600 dark:text-slate-300 font-medium truncate"
                        title={ord.tableLabel || '—'}
                      >
                        {ord.tableLabel || '—'}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle text-gray-600 dark:text-slate-300 font-medium whitespace-nowrap">
                        {itemCount} {itemCount === 1 ? 'item' : 'items'}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle font-extrabold text-gray-900 dark:text-white whitespace-nowrap">
                        ETB {Number(ord.total ?? ord.totalAmount ?? 0).toFixed(2)}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold capitalize whitespace-nowrap ${
                            BADGE[st] || BADGE.pending
                          }`}
                        >
                          {ord.displayStatus || st}
                        </span>
                      </td>

                      <td className="py-2.5 px-1.5 align-middle">
                        <select
                          aria-label={`Update status for ${orderIdLabel}`}
                          value={st}
                          disabled={isBusy || allowedNext.length === 0}
                          onChange={(e) => handleDirectStatusChange(ord, e.target.value)}
                          className="w-full px-1.5 py-1 rounded-lg bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 text-[11px] font-semibold text-gray-800 dark:text-slate-100 outline-none focus:border-blue-500 disabled:opacity-50 cursor-pointer truncate"
                        >
                          <option value={st} className="capitalize">
                            {ord.displayStatus || st}
                          </option>
                          {allowedNext
                            .filter((nextVal) => nextVal !== st)
                            .map((nextVal) => (
                              <option key={nextVal} value={nextVal} className="capitalize">
                                Set: {nextVal}
                              </option>
                            ))}
                        </select>
                      </td>

                      <td className="py-2.5 px-1.5 align-middle text-gray-600 dark:text-slate-300 font-medium whitespace-nowrap">
                        {timeOf(ord.orderedAt)}
                      </td>

                      <td className="py-2.5 px-2 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewOrder(ord)}
                            className="p-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-md cursor-pointer transition"
                            title="View order details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormError('');
                              setStatusOrder(ord);
                            }}
                            disabled={isBusy || allowedNext.length === 0}
                            className="p-1 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-md cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Change status modal"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCancel(ord)}
                            disabled={isBusy || !allowedNext.includes('cancelled')}
                            className="p-1 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-md cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Cancel order"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                !loading && (
                  <tr>
                    <td colSpan="9" className="p-8 text-center text-gray-400">
                      No orders found.
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Order Modal */}
      {viewOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#122448] w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 text-xs text-gray-800 dark:text-white">
            <div className="flex justify-between items-center border-b pb-3 border-gray-100 dark:border-slate-700">
              <h3 className="font-extrabold uppercase">
                Order {viewOrder.displayId || viewOrder.orderNumber || `#${viewOrder.id}`}
              </h3>
              <button
                type="button"
                onClick={closeAll}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Customer:</span>
                <span className="font-bold text-right">
                  {viewOrder.customerName || 'Walk-in Customer'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Restaurant:</span>
                <span className="font-bold text-right">
                  {getOrderRestaurant(viewOrder) || '—'}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Table:</span>
                <span className="font-bold text-right">{viewOrder.tableLabel || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Payment Method:</span>
                <span className="font-bold text-right">{getOrderPayment(viewOrder) || '—'}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Date &amp; Time:</span>
                <span className="font-bold text-right">
                  {formatDateTimeFull(viewOrder.orderedAt)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Status:</span>
                <span className="font-bold capitalize text-right">
                  {viewOrder.displayStatus || viewOrder.status}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Total Amount:</span>
                <span className="font-extrabold text-right">
                  ETB {Number(viewOrder.total ?? viewOrder.totalAmount ?? 0).toFixed(2)}
                </span>
              </div>
              {viewOrder.notes && (
                <div className="pt-2 border-t border-gray-100 dark:border-slate-700">
                  <span className="text-gray-400 block mb-1">Notes:</span>
                  <p className="text-gray-700 dark:text-slate-200">{viewOrder.notes}</p>
                </div>
              )}
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={closeAll}
                className="px-4 py-2 bg-gray-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#122448] w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 text-xs text-gray-800 dark:text-white">
            <div className="flex justify-between items-center border-b pb-3 border-gray-100 dark:border-slate-700">
              <h3 className="font-extrabold uppercase">Create New Order</h3>
              <button
                type="button"
                onClick={closeAll}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="font-bold block mb-1">TABLE</label>
                <select
                  value={tableId}
                  onChange={(e) => setTableId(e.target.value)}
                  className={FIELD}
                >
                  <option value="">Select a table</option>
                  {tables
                    .filter((t) => t.status === 'available' || t.status === 'occupied')
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        Table {t.table_number} ({t.capacity} seats)
                        {t.status === 'occupied' ? ' - occupied' : ''}
                      </option>
                    ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="font-bold block">DISHES</label>
                {lines.map((line, i) => (
                  <div key={i} className="flex gap-2">
                    <select
                      value={line.menuItemId}
                      onChange={(e) => updateLine(i, { menuItemId: e.target.value })}
                      className={`${FIELD} flex-1 min-w-0`}
                    >
                      <option value="">Choose a dish</option>
                      {menu.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} - ETB {Number(m.price).toFixed(2)}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      max="99"
                      value={line.quantity}
                      onChange={(e) => updateLine(i, { quantity: e.target.value })}
                      className={`${FIELD} w-16`}
                    />
                    {lines.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLines((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="px-1 text-gray-400 hover:text-rose-500 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setLines((prev) => [...prev, { menuItemId: '', quantity: 1 }])
                  }
                  className="text-emerald-600 font-bold cursor-pointer"
                >
                  + Add another dish
                </button>
              </div>

              <div>
                <label className="font-bold block mb-1">NOTE FOR THE KITCHEN (OPTIONAL)</label>
                <input
                  type="text"
                  maxLength={200}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className={FIELD}
                />
              </div>

              {formError && (
                <p className="text-xs font-semibold text-rose-600">{formError}</p>
              )}

              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={closeAll}
                  className="px-4 py-2 bg-gray-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer text-gray-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg cursor-pointer"
                >
                  Save Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Status Modal */}
      {statusOrder && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#122448] w-full max-w-sm rounded-3xl shadow-2xl p-6 space-y-4 text-xs text-gray-800 dark:text-white">
            <div className="flex justify-between items-center border-b pb-3 border-gray-100 dark:border-slate-700">
              <h3 className="font-extrabold uppercase">
                Update {statusOrder.displayId || statusOrder.orderNumber}
              </h3>
              <button
                type="button"
                onClick={closeAll}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-500 dark:text-slate-400">
              Now: <span className="font-bold">{statusOrder.displayStatus}</span>. Move it to:
            </p>
            {formError && (
              <p className="text-xs font-semibold text-rose-600">{formError}</p>
            )}
            <div className="grid grid-cols-2 gap-2">
              {(NEXT[String(statusOrder.status || '').toLowerCase()] || []).map((next) => (
                <button
                  key={next}
                  type="button"
                  disabled={updatingId === statusOrder.id}
                  onClick={() => handleStatus(next)}
                  className="p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-[#0b1d3a] font-bold capitalize hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition disabled:opacity-50 cursor-pointer"
                >
                  {next}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}