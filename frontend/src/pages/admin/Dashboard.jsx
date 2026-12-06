import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  DollarSign,
  Grid,
  Users,
  Clock,
  Boxes,
  UserPlus,
  UtensilsCrossed,
  FilePlus,
  CalendarPlus,
  BarChart3,
  Settings as SettingsIcon,
  Store,
  CheckCircle2,
  Database,
  Activity,
  Receipt,
  CreditCard,
  AlertTriangle,
  RefreshCw,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const CURRENCY = '$'; // change to 'ETB ' if you want birr everywhere
const REFRESH_MS = 60000;

// Layered dark-blue/slate restaurant admin surface with subtle top sheen
const card =
  'bg-gradient-to-b from-[#101c33] via-[#0c1527] to-[#09101d] border border-slate-800/90 ring-1 ring-inset ring-white/[0.04] rounded-2xl shadow-lg shadow-black/30';

const money = (v) =>
  `${CURRENCY}${Number(v || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const pctChange = (now, before) => {
  const n = Number(now);
  const b = Number(before);
  if (!Number.isFinite(n) || !Number.isFinite(b) || b <= 0) {
    return n > 0 ? 100 : null;
  }
  return ((n - b) / b) * 100;
};

const timeAgo = (iso) => {
  if (!iso) return '';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return String(iso);
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} d ago`;
};

const initials = (name) =>
  (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

const STATUS_STYLES = {
  completed: 'bg-emerald-950/50 text-emerald-400',
  preparing: 'bg-amber-950/50 text-amber-400',
  pending: 'bg-blue-950/50 text-blue-400',
  ready: 'bg-purple-950/50 text-purple-400',
  served: 'bg-teal-950/50 text-teal-400',
  cancelled: 'bg-rose-950/50 text-rose-400',
};

const DONUT_COLORS = ['#7c3aed', '#10b981', '#f59e0b', '#3b82f6'];
const linkBtn = 'text-[11px] font-bold text-purple-400 hover:underline cursor-pointer shrink-0';

const pickNum = (obj, keys, fallback = 0) => {
  if (!obj || typeof obj !== 'object') return fallback;
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
      const n = Number(obj[key]);
      if (Number.isFinite(n)) return n;
    }
  }
  return fallback;
};

const pickStr = (obj, keys, fallback = '') => {
  if (!obj || typeof obj !== 'object') return fallback;
  for (const key of keys) {
    if (obj[key] !== undefined && obj[key] !== null && String(obj[key]).trim() !== '') {
      return String(obj[key]).trim();
    }
  }
  return fallback;
};

function Trend({ pct, text = 'vs yesterday' }) {
  if (pct === null || pct === undefined) {
    return <span className="text-[10px] text-slate-400">{text}</span>;
  }
  const up = pct >= 0;
  return (
    <div className="space-y-0.5">
      <div className={`text-[11px] font-bold ${up ? 'text-emerald-400' : 'text-rose-400'}`}>
        {up ? '↑' : '↓'} {Math.abs(pct).toFixed(1)}%
      </div>
      <div className="text-[10px] text-slate-400">{text}</div>
    </div>
  );
}

function KpiCard({ icon: Icon, tone, label, value, children }) {
  return (
    <div className={`${card} p-4 flex items-start gap-3 min-w-0`}>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
        <Icon size={20} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-slate-400 truncate">{label}</p>
        <p className="text-xl font-black text-white leading-tight truncate">{value}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

function Panel({ title, action, children, className = '' }) {
  return (
    <div className={`${card} p-5 min-w-0 ${className}`}>
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="font-bold text-sm text-white truncate">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function niceMax(v) {
  if (v <= 0) return 1000;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / pow;
  const step = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
  return step * pow;
}

const compact = (v) => (v >= 1000 ? `${+(v / 1000).toFixed(1)}K` : `${Math.round(v * 10) / 10}`);

function SalesChart({ points = [], days = 7 }) {
  const W = 640,
    H = 230,
    PL = 46,
    PR = 16,
    PT = 18,
    PB = 30;
  const [hover, setHover] = useState(null);

  const normalized = (Array.isArray(points) ? points : []).map((p, idx) => ({
    day: pickStr(p, ['day', 'date', 'label', 'period'], `Day ${idx + 1}`),
    total: pickNum(p, ['total', 'revenue', 'sales', 'amount', 'value'], 0),
  }));

  const n = normalized.length;
  const max = niceMax(Math.max(0, ...normalized.map((p) => p.total)));
  const stepX = n > 1 ? (W - PL - PR) / (n - 1) : 0;
  const X = (i) => (n > 1 ? PL + i * stepX : (PL + W - PR) / 2);
  const Y = (v) => PT + (1 - Number(v || 0) / max) * (H - PT - PB);
  const pts = normalized.map((p, i) => [X(i), Y(p.total)]);

  let line = '';
  pts.forEach(([x, y], i) => {
    if (i === 0) line = `M${x},${y}`;
    else {
      const [px, py] = pts[i - 1];
      const cx = (px + x) / 2;
      line += ` C${cx},${py} ${cx},${y} ${x},${y}`;
    }
  });
  const area = pts.length
    ? `${line} L${pts[pts.length - 1][0]},${H - PB} L${pts[0][0]},${H - PB} Z`
    : '';

  const label = (raw) => {
    const dt = new Date(`${String(raw).slice(0, 10)}T00:00:00`);
    if (Number.isNaN(dt.getTime())) return String(raw);
    return days <= 7
      ? dt.toLocaleDateString(undefined, { weekday: 'short' })
      : `${dt.getMonth() + 1}/${dt.getDate()}`;
  };

  const every = Math.max(1, Math.ceil(n / 7));
  const ticks = [0, 1, 2, 3, 4].map((k) => (max / 4) * k);

  const onMove = (e) => {
    if (!n) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const i = n > 1 ? Math.round((x - PL) / stepX) : 0;
    setHover(Math.min(n - 1, Math.max(0, i)));
  };

  const hp = hover !== null ? normalized[hover] : null;
  const tipX = hover !== null ? Math.min(Math.max(X(hover) - 58, PL), W - PR - 116) : 0;

  if (!n) {
    return (
      <p className="text-xs text-slate-400 py-14 text-center">
        No sales records found in the database for this period.
      </p>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto select-none"
      onMouseMove={onMove}
      onMouseLeave={() => setHover(null)}
    >
      <defs>
        <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={PL}
            x2={W - PR}
            y1={Y(t)}
            y2={Y(t)}
            stroke="#1e293b"
            strokeDasharray="3 4"
          />
          <text x={PL - 8} y={Y(t) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
            {compact(t)}
          </text>
        </g>
      ))}

      {area && <path d={area} fill="url(#salesFill)" />}
      {line && <path d={line} fill="none" stroke="#8b5cf6" strokeWidth="2.5" strokeLinecap="round" />}

      {normalized.map((p, i) =>
        i % every === 0 ? (
          <text key={`${p.day}-${i}`} x={X(i)} y={H - 10} textAnchor="middle" fontSize="10" fill="#94a3b8">
            {label(p.day)}
          </text>
        ) : null
      )}

      {hp && (
        <g>
          <line x1={X(hover)} x2={X(hover)} y1={PT} y2={H - PB} stroke="#8b5cf6" strokeOpacity="0.35" />
          <circle
            cx={X(hover)}
            cy={Y(hp.total)}
            r="4.5"
            fill="#0f172a"
            stroke="#8b5cf6"
            strokeWidth="2.5"
          />
          <g transform={`translate(${tipX}, ${Math.max(Y(hp.total) - 52, 2)})`}>
            <rect width="116" height="40" rx="8" fill="#1e293b" stroke="#334155" />
            <text x="10" y="16" fontSize="10" fill="#94a3b8">
              {hp.day}
            </text>
            <text x="10" y="32" fontSize="13" fontWeight="700" fill="#ffffff">
              {money(hp.total)}
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}

function Donut({ data = [], fallbackTotal = 0 }) {
  const items = (Array.isArray(data) ? data : [])
    .map((item) => ({
      name: pickStr(item, ['name', 'category', 'category_name', 'label'], 'Category'),
      total: pickNum(item, ['total', 'revenue', 'sales', 'amount', 'value'], 0),
    }))
    .filter((item) => item.total > 0);

  const sumItems = items.reduce((s, item) => s + item.total, 0);
  const total = sumItems > 0 ? sumItems : Number(fallbackTotal || 0);
  const R = 58;
  const C = 2 * Math.PI * R;
  let acc = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="relative w-36 h-36 shrink-0">
        <svg viewBox="0 0 180 180" className="w-full h-full -rotate-90">
          <circle cx="90" cy="90" r={R} fill="none" strokeWidth="24" stroke="#1e293b" />
          {sumItems > 0 &&
            items.map((item, i) => {
              const len = (item.total / sumItems) * C;
              const seg = (
                <circle
                  key={`${item.name}-${i}`}
                  cx="90"
                  cy="90"
                  r={R}
                  fill="none"
                  strokeWidth="24"
                  stroke={DONUT_COLORS[i % DONUT_COLORS.length]}
                  strokeDasharray={`${len} ${C - len}`}
                  strokeDashoffset={-acc}
                />
              );
              acc += len;
              return seg;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-5">
          <span className="text-xs font-black text-white leading-tight">{money(total)}</span>
          <span className="text-[10px] text-slate-400 mt-0.5">Total Revenue</span>
        </div>
      </div>

      <div className="space-y-2 text-xs w-full min-w-0">
        {items.length === 0 ? (
          <p className="text-[11px] text-slate-400">No category revenue in database yet.</p>
        ) : (
          items.map((item, i) => (
            <div key={`${item.name}-${i}`} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-slate-300 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }}
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="font-bold text-white shrink-0">
                {money(item.total)} ({sumItems ? Math.round((item.total / sumItems) * 100) : 0}%)
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [days, setDays] = useState(7);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/dashboard/admin?days=${days}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message || `Request failed (${res.status})`);
        setData(json.data || json || {});
        setError('');
      } catch (err) {
        setError(err.message || 'Could not load the dashboard.');
      } finally {
        setLoading(false);
      }
    },
    [days]
  );

  useEffect(() => {
    load();
    const t = setInterval(() => load(true), REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  if (loading && !data) {
    return <p className="text-xs text-slate-400 py-10 text-center">Loading dashboard...</p>;
  }

  if (error && !data) {
    return (
      <div className={`${card} p-6 text-center space-y-3 max-w-md mx-auto`}>
        <p className="text-xs font-bold text-rose-400">{error}</p>
        <button
          type="button"
          onClick={() => load()}
          className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  const d = data || {};
  const k = d.kpis || {};
  const go = (path) => () => navigate(path);

  const totalOrders = pickNum(k, ['totalOrders', 'total_orders'], pickNum(d.orders, ['total', 'today'], 0));
  const ordersToday = pickNum(k, ['ordersToday', 'orders_today'], pickNum(d.orders, ['today'], 0));
  const ordersYesterday = pickNum(
    k,
    ['ordersYesterday', 'orders_yesterday'],
    pickNum(d.orders, ['yesterday'], 0)
  );
  const revenueToday = pickNum(
    k,
    ['revenueToday', 'revenue_today', 'todayRevenue'],
    pickNum(d.revenue, ['today', 'revenue'], 0)
  );
  const revenueYesterday = pickNum(
    k,
    ['revenueYesterday', 'revenue_yesterday', 'yesterdayRevenue'],
    pickNum(d.revenue, ['yesterday'], 0)
  );

  const totalTables = pickNum(k, ['totalTables', 'total_tables'], pickNum(d.tables, ['total'], 0));
  const occupiedTables = pickNum(
    k,
    ['occupiedTables', 'occupied_tables'],
    pickNum(d.tables, ['occupied'], 0)
  );
  const availableTables = pickNum(
    k,
    ['availableTables', 'available_tables'],
    pickNum(d.tables, ['available'], Math.max(0, totalTables - occupiedTables))
  );

  const totalCustomers = pickNum(
    k,
    ['totalCustomers', 'total_customers'],
    pickNum(d.customers, ['total'], 0)
  );
  const newCustomersWeek = pickNum(
    k,
    ['newCustomersWeek', 'new_customers_week'],
    pickNum(d.customers, ['newThisWeek', 'new_this_week'], 0)
  );

  const pendingOrders = pickNum(
    k,
    ['pendingOrders', 'pending_orders'],
    Array.isArray(d.byStatus)
      ? d.byStatus.find((s) => String(s.status).toLowerCase() === 'pending')?.count ?? 0
      : 0
  );
  const pendingDelta = k.pendingDelta ?? k.pending_delta ?? null;

  const lowStockItems = Array.isArray(d.lowStock)
    ? d.lowStock
    : Array.isArray(d.lowStockItems)
      ? d.lowStockItems
      : [];
  const lowStockCount = pickNum(
    k,
    ['lowStockCount', 'low_stock_count', 'inventoryAlerts'],
    pickNum(d, ['lowStockCount', 'low_stock_count'], lowStockItems.length)
  );
  const newLowStockCount = pickNum(k, ['newLowStockCount', 'new_low_stock_count'], 0);

  const salesPoints = Array.isArray(d.sales)
    ? d.sales
    : Array.isArray(d.salesOverview)
      ? d.salesOverview
      : Array.isArray(d.sales7)
        ? d.sales7
        : [];

  const categoryRevenue = Array.isArray(d.revenueByCategory)
    ? d.revenueByCategory
    : Array.isArray(d.byCategory)
      ? d.byCategory
      : Array.isArray(d.categories)
        ? d.categories
        : [];

  const recentOrders = Array.isArray(d.recentOrders)
    ? d.recentOrders
    : Array.isArray(d.ordersList)
      ? d.ordersList
      : [];

  const sys = d.systemOverview || d.system || {};
  const act = d.activity || {};

  const quickActions = [
    { label: 'Add New User', icon: UserPlus, color: 'text-purple-400', path: '/admin/panel/users-and-roles' },
    { label: 'Add Menu Item', icon: UtensilsCrossed, color: 'text-emerald-400', path: '/admin/panel/menu-management' },
    { label: 'Create Order', icon: FilePlus, color: 'text-blue-400', path: '/admin/panel/order-management' },
    { label: 'Add Table', icon: Grid, color: 'text-orange-400', path: '/admin/panel/table-management' },
    { label: 'New Reservation', icon: CalendarPlus, color: 'text-rose-400', path: '/admin/panel/reservation-management' },
    { label: 'Generate Report', icon: BarChart3, color: 'text-indigo-400', path: '/admin/panel/reports-and-analytics' },
  ];

  const systemRows = [
    {
      icon: Users,
      label: 'Total Users',
      value: sys.totalUsers ?? sys.total_users ?? d.employees?.total ?? '—',
      badge: sys.usersStatus || 'Active',
      badgeCls: 'text-emerald-400',
    },
    {
      icon: Store,
      label: 'Total Restaurants',
      value: sys.totalRestaurants ?? sys.total_restaurants ?? 1,
      badge: sys.restaurantsStatus || 'Active',
      badgeCls: 'text-emerald-400',
    },
    {
      icon: CheckCircle2,
      label: 'System Status',
      value: '',
      badge: sys.systemStatus || sys.system_status || 'Operational',
      badgeCls: 'text-emerald-400 font-bold',
    },
    {
      icon: Database,
      label: 'Storage Usage',
      value: sys.storageUsage ?? sys.storage_usage ?? '—',
      badge: '',
      badgeCls: '',
    },
    {
      icon: Activity,
      label: 'Active Sessions',
      value: sys.activeSessions ?? sys.active_sessions ?? '—',
      badge: sys.sessionsLabel || 'Online',
      badgeCls: 'text-emerald-400',
    },
  ];

  const normalizeActivities = () => {
    if (Array.isArray(d.activities) && d.activities.length) {
      return d.activities.map((item, idx) => ({
        id: item.id || `act-${idx}`,
        icon: Activity,
        tone: 'bg-purple-950/60 text-purple-400',
        title: pickStr(item, ['title', 'action', 'type', 'event'], 'System activity'),
        text: pickStr(item, ['text', 'description', 'message', 'detail'], ''),
        at: item.at || item.created_at || item.timestamp || item.timeAgo || '',
      }));
    }

    if (Array.isArray(d.activityLogs) && d.activityLogs.length) {
      return d.activityLogs.map((item, idx) => ({
        id: item.id || `log-${idx}`,
        icon: Activity,
        tone: 'bg-blue-950/60 text-blue-400',
        title: pickStr(item, ['title', 'action', 'type', 'event'], 'Activity log'),
        text: pickStr(item, ['text', 'description', 'message', 'detail'], ''),
        at: item.at || item.created_at || item.timestamp || '',
      }));
    }

    const fromObj = [];
    if (act.user) {
      const name = pickStr(act.user, ['name', 'full_name', 'username', 'email'], 'User');
      const role = pickStr(act.user, ['role', 'role_name'], '');
      fromObj.push({
        id: 'act-user',
        icon: UserPlus,
        tone: 'bg-purple-950/60 text-purple-400',
        title: 'New user registered',
        text: role ? `${role} - ${name}` : name,
        at: act.user.at || act.user.created_at || act.user.timestamp || '',
      });
    }
    if (act.order) {
      const ordNum = pickStr(act.order, ['orderNumber', 'order_number', 'id'], '');
      fromObj.push({
        id: 'act-order',
        icon: Receipt,
        tone: 'bg-blue-950/60 text-blue-400',
        title: 'New order received',
        text: ordNum ? `Order #${String(ordNum).replace(/^#/, '')}` : 'New order',
        at: act.order.at || act.order.created_at || act.order.timestamp || '',
      });
    }
    if (act.payment) {
      const amt = pickNum(act.payment, ['amount', 'total'], 0);
      const ordNum = pickStr(act.payment, ['orderNumber', 'order_number', 'order_id'], '');
      fromObj.push({
        id: 'act-payment',
        icon: CreditCard,
        tone: 'bg-emerald-950/60 text-emerald-400',
        title: 'Payment received',
        text: ordNum ? `${money(amt)} from Order #${String(ordNum).replace(/^#/, '')}` : money(amt),
        at: act.payment.at || act.payment.created_at || act.payment.timestamp || '',
      });
    }
    if (act.lowStock || act.low_stock) {
      const stockObj = act.lowStock || act.low_stock;
      const itemName = pickStr(stockObj, ['name', 'ingredient_name', 'item'], 'Ingredient');
      fromObj.push({
        id: 'act-stock',
        icon: AlertTriangle,
        tone: 'bg-rose-950/60 text-rose-400',
        title: 'Low stock alert',
        text: `${itemName} is running low`,
        at: stockObj.at || stockObj.updated_at || stockObj.created_at || '',
      });
    }
    return fromObj;
  };

  const rawActivities = normalizeActivities();

  return (
    <div className="min-h-screen bg-[#060b14] text-white p-4 sm:p-6 space-y-5 pb-10 overflow-x-hidden">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-black text-white">
            Welcome back, {user?.name || user?.full_name || 'Admin'} 👋
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Here&rsquo;s what&rsquo;s happening with your restaurant today.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => load()}
            aria-label="Refresh"
            className="p-2 rounded-xl border border-slate-800 bg-[#0d1629] text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-800 bg-[#0d1629] text-slate-200">
            {new Date().toLocaleDateString(undefined, {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
            <Calendar size={15} className="text-slate-400" />
          </div>
        </div>
      </div>

      {error && (
        <p className="text-xs text-rose-400 bg-rose-950/40 p-2.5 rounded-xl font-bold border border-rose-900">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          icon={ShoppingBag}
          tone="bg-purple-950/60 text-purple-400"
          label="Total Orders"
          value={totalOrders.toLocaleString()}
        >
          <Trend pct={pctChange(ordersToday, ordersYesterday)} />
        </KpiCard>

        <KpiCard
          icon={DollarSign}
          tone="bg-emerald-950/60 text-emerald-400"
          label="Today's Revenue"
          value={money(revenueToday)}
        >
          <Trend pct={pctChange(revenueToday, revenueYesterday)} />
        </KpiCard>

        <KpiCard
          icon={Grid}
          tone="bg-blue-950/60 text-blue-400"
          label="Available Tables"
          value={availableTables}
        >
          <div className="space-y-0.5">
            {occupiedTables > 0 && (
              <div className="text-[11px] font-bold text-emerald-400">↑ {occupiedTables} occupied</div>
            )}
            <div className="text-[10px] text-slate-400">of {totalTables} tables</div>
          </div>
        </KpiCard>

        <KpiCard
          icon={Users}
          tone="bg-orange-950/60 text-orange-400"
          label="Total Customers"
          value={totalCustomers.toLocaleString()}
        >
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-emerald-400">+{newCustomersWeek}</div>
            <div className="text-[10px] text-slate-400">new this week</div>
          </div>
        </KpiCard>

        <KpiCard
          icon={Clock}
          tone="bg-amber-950/60 text-amber-400"
          label="Pending Orders"
          value={pendingOrders}
        >
          <Trend pct={pendingDelta} />
        </KpiCard>

        <KpiCard
          icon={Boxes}
          tone="bg-rose-950/60 text-rose-400"
          label="Inventory Alerts"
          value={lowStockCount}
        >
          <div className="space-y-0.5">
            <div className="text-[11px] font-bold text-rose-400">+{newLowStockCount}</div>
            <div className="text-[10px] text-slate-400">low stock items</div>
          </div>
        </KpiCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Panel
          title="Sales Overview"
          className="lg:col-span-5"
          action={
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              aria-label="Sales timeframe"
              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-700 bg-[#080f1d] text-slate-200 outline-none cursor-pointer"
            >
              <option value={7}>This Week</option>
              <option value={14}>Last 14 Days</option>
              <option value={30}>Last 30 Days</option>
            </select>
          }
        >
          <SalesChart points={salesPoints} days={days} />
        </Panel>

        <Panel title="Revenue by Category" className="lg:col-span-4">
          <Donut data={categoryRevenue} fallbackTotal={revenueToday} />
        </Panel>

        <Panel
          title="Quick Actions"
          className="lg:col-span-3"
          action={
            <button
              type="button"
              onClick={go('/admin/panel/settings')}
              className="text-slate-400 hover:text-slate-200 cursor-pointer shrink-0"
              title="Settings"
            >
              <SettingsIcon size={14} />
            </button>
          }
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button
                  key={qa.label}
                  type="button"
                  onClick={go(qa.path)}
                  className="flex flex-col items-center justify-center text-center gap-1.5 px-2.5 py-3 rounded-xl border border-slate-800 bg-[#080f1d]/70 hover:border-purple-500/60 hover:bg-purple-950/20 transition cursor-pointer min-w-0"
                >
                  <Icon size={17} className={`${qa.color} shrink-0`} />
                  <span className="text-[11px] font-semibold text-slate-200 leading-snug break-words w-full">
                    {qa.label}
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Panel
          title="Recent Orders"
          className="lg:col-span-6"
          action={
            <button type="button" onClick={go('/admin/panel/order-management')} className={linkBtn}>
              View All
            </button>
          }
        >
          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No recent orders in database.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[11px] text-slate-400 border-b border-slate-800">
                    <th className="py-2 pr-2 font-semibold">Order ID</th>
                    <th className="py-2 px-2 font-semibold">Customer</th>
                    <th className="py-2 px-2 font-semibold">Table</th>
                    <th className="py-2 px-2 font-semibold">Items</th>
                    <th className="py-2 px-2 font-semibold">Amount</th>
                    <th className="py-2 px-2 font-semibold">Status</th>
                    <th className="py-2 pl-2 font-semibold text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentOrders.slice(0, 6).map((o) => {
                    const customerName =
                      o.customerName ||
                      o.customer_name ||
                      o.customer?.name ||
                      o.orderType?.replace('_', ' ') ||
                      o.order_type?.replace('_', ' ') ||
                      'Walk-in';
                    const tableLabel =
                      o.tableName ||
                      o.table_name ||
                      (o.tableNumber ? `Table ${o.tableNumber}` : o.table_number ? `Table ${o.table_number}` : '—');
                    const itemsCount =
                      o.itemsCount ??
                      o.items_count ??
                      o.itemCount ??
                      (Array.isArray(o.items) ? o.items.length : 1);
                    const rawTime = o.orderedAt || o.ordered_at || o.created_at;
                    const timeStr = rawTime
                      ? new Date(rawTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—';
                    const orderAmt = pickNum(o, ['total', 'total_amount', 'amount'], 0);

                    return (
                      <tr key={o.id || o.orderNumber || o.order_number} className="hover:bg-slate-800/30">
                        <td className="py-2.5 pr-2 font-bold text-purple-400 whitespace-nowrap">
                          {o.orderNumber || o.order_number || `#${o.id}`}
                        </td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-purple-950/70 text-purple-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                              {initials(customerName)}
                            </span>
                            <span className="font-medium text-slate-200 truncate max-w-[100px]">
                              {customerName}
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2 text-slate-400 whitespace-nowrap">{tableLabel}</td>
                        <td className="py-2.5 px-2 text-slate-400 whitespace-nowrap">{itemsCount} items</td>
                        <td className="py-2.5 px-2 font-bold text-white whitespace-nowrap">{money(orderAmt)}</td>
                        <td className="py-2.5 px-2 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                              STATUS_STYLES[String(o.status || '').toLowerCase()] ||
                              'bg-slate-800 text-slate-300'
                            }`}
                          >
                            {o.status}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right text-slate-400 whitespace-nowrap">{timeStr}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="System Overview" className="lg:col-span-3">
          <div className="divide-y divide-slate-800/70">
            {systemRows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.label}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 text-slate-300 min-w-0">
                    <Icon size={15} className="text-slate-400 shrink-0" />
                    <span className="truncate">{row.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {row.value !== '' && (
                      <span className="font-bold text-white">{row.value}</span>
                    )}
                    {row.badge && <span className={`text-[11px] ${row.badgeCls}`}>{row.badge}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel
          title="Inventory Alerts"
          className="lg:col-span-3"
          action={
            <button type="button" onClick={go('/admin/panel/inventory-management')} className={linkBtn}>
              View All
            </button>
          }
        >
          {lowStockItems.length === 0 ? (
            <p className="text-xs text-slate-400 py-8 text-center">No low-stock ingredients in database.</p>
          ) : (
            <div className="space-y-3">
              {lowStockItems.slice(0, 4).map((item, idx) => {
                const curr = pickNum(item, ['current', 'current_stock', 'quantity', 'stock'], 0);
                const unit = pickStr(item, ['unit', 'uom'], '');
                return (
                  <div key={item.id || item.name || idx} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-amber-950/40 border border-amber-800/40 flex items-center justify-center text-amber-400 shrink-0">
                        <Boxes size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{item.name}</p>
                        <p className="text-[10px] text-rose-400 font-medium">Low Stock</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-rose-400 shrink-0 whitespace-nowrap">
                      {curr} {unit} left
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      </div>

      <Panel title="System Activity">
        {rawActivities.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">
            No recent system activity recorded in database.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {rawActivities.map((item, idx) => {
              const Icon = item.icon || Activity;
              const timeText = item.at ? timeAgo(item.at) : '';
              return (
                <div key={item.id || `${item.title}-${idx}`} className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                      item.tone || 'bg-purple-950/60 text-purple-400'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{item.title}</p>
                    {item.text && (
                      <p className="text-[11px] text-slate-400 truncate">{item.text}</p>
                    )}
                    {timeText && <p className="text-[10px] text-slate-500 mt-0.5">{timeText}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </div>
  );
}

