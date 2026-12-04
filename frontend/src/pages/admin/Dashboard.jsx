import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell,
} from 'recharts';
import {
  Calendar, ShoppingBag, DollarSign, Utensils, Users, Clock, Package, UserPlus, ConciergeBell,
  FilePlus, CalendarPlus, BarChart3, CreditCard, BellRing, AlertTriangle, RefreshCw, ArrowUp, ArrowDown,
} from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import usePolling from '../../hooks/usePolling';

const BASE = '/admin/panel';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300',
  green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-300',
};

const STAT_CARDS = [
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag, tone: 'indigo', note: () => 'vs previous 30 days' },
  { key: 'todayRevenue', label: "Today's Revenue", icon: DollarSign, tone: 'green', note: () => 'vs yesterday' },
  { key: 'availableTables', label: 'Available Tables', icon: Utensils, tone: 'blue', note: (s) => (s.total ? `of ${s.total} tables` : '') },
  { key: 'totalCustomers', label: 'Total Customers', icon: Users, tone: 'orange', note: (s) => (s.change ? 'new in the last 30 days' : 'registered') },
  { key: 'pendingOrders', label: 'Pending Orders', icon: Clock, tone: 'amber', note: () => 'waiting to start' },
  { key: 'inventoryAlerts', label: 'Inventory Alerts', icon: Package, tone: 'rose', note: () => 'low stock items' },
];

const QUICK_ACTIONS = [
  { label: 'Add New User', icon: UserPlus, tone: 'indigo', path: `${BASE}/users-and-roles` },
  { label: 'Add Menu Item', icon: ConciergeBell, tone: 'green', path: `${BASE}/menu-management` },
  { label: 'Create Order', icon: FilePlus, tone: 'blue', path: `${BASE}/order-management` },
  { label: 'Add Table', icon: Utensils, tone: 'orange', path: `${BASE}/table-management` },
  { label: 'New Reservation', icon: CalendarPlus, tone: 'rose', path: `${BASE}/reservation-management` },
  { label: 'Generate Report', icon: BarChart3, tone: 'purple', path: `${BASE}/reports-and-analytics` },
];

const ACTIVITY_ICONS = {
  user: { icon: UserPlus, tone: 'purple' },
  order: { icon: ShoppingBag, tone: 'blue' },
  payment: { icon: CreditCard, tone: 'green' },
  alert: { icon: AlertTriangle, tone: 'rose' },
  info: { icon: BellRing, tone: 'amber' },
};

const STATUS_STYLE = {
  completed: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  preparing: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  pending: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
  served: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
  ready: 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300',
  cancelled: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
};

const cardClass = 'bg-white dark:bg-[#0B1426] border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm';

const isUrl = (value) => typeof value === 'string' && /^(https?:\/\/|\/)/.test(value);

function ViewAll({ onClick, label = 'View All' }) {
  return (
    <button type="button" onClick={onClick} className="text-sm font-bold text-indigo-600 dark:text-indigo-300 hover:underline cursor-pointer">
      {label}
    </button>
  );
}

function StatCard({ icon: Icon, tone, label, value, change, trend, note }) {
  const up = trend === 'up';
  const down = trend === 'down';
  return (
    <div className={`${cardClass} p-4 flex items-start gap-3`}>
      <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-black text-gray-900 dark:text-white truncate">{value}</p>
        {change ? (
          <p className={`text-sm font-bold flex items-center gap-1 ${up ? 'text-emerald-600' : down ? 'text-rose-600' : 'text-gray-500'}`}>
            {up && <ArrowUp size={14} />}
            {down && <ArrowDown size={14} />}
            {change}
          </p>
        ) : null}
        {note ? <p className="text-xs text-gray-500 dark:text-slate-400">{note}</p> : null}
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="space-y-5" aria-busy="true">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`${cardClass} p-4 h-28 animate-pulse`} />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${cardClass} h-72 animate-pulse`} />
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const mounted = useRef(true);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const result = await dashboardService.getAdminDashboard();
      if (mounted.current) setData(result);
    } catch (err) {
      if (mounted.current && !silent) setError(err.message || 'Could not load the dashboard.');
    } finally {
      if (mounted.current && !silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  usePolling(() => load({ silent: true }), 60000);

  const currency = data?.currency || 'ETB';
  const formatAmount = (value) =>
    `${currency} ${(Number(value) || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const compact = (value) => (value >= 1000 ? `${Math.round((value / 1000) * 10) / 10}K` : String(value));

  const firstName = String(user?.name || user?.fullName || 'Admin').trim().split(/\s+/)[0];
  const today = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  const sales = data?.salesOverview || [];
  const categories = data?.revenueByCategory || [];
  const orders = data?.recentOrders || [];
  const alerts = data?.inventoryAlerts || [];
  const activity = data?.systemActivity || [];
  const system = data?.systemOverview || {};

  return (
    <div className="max-w-[1500px] mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      {/* greeting */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Welcome back, {firstName}! <span aria-hidden="true">👋</span></h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Here&apos;s what&apos;s happening with your restaurant today.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => load()}
            aria-label="Refresh the dashboard"
            className={`${cardClass} p-2.5 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer`}
          >
            <RefreshCw size={16} />
          </button>
          <div className={`${cardClass} px-4 py-2.5 flex items-center gap-2 text-sm font-bold`}>
            {today} <Calendar size={16} className="text-gray-500" />
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-semibold">
          <span>{error}</span>
          <button type="button" onClick={() => load()} className="font-bold underline cursor-pointer">Retry</button>
        </div>
      )}

      {loading && !data ? (
        <Skeleton />
      ) : data ? (
        <>
          {/* statistics */}
          <section aria-label="Key numbers" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
            {STAT_CARDS.map((card) => {
              const stat = data.stats?.[card.key] || {};
              return (
                <StatCard
                  key={card.key}
                  icon={card.icon}
                  tone={card.tone}
                  label={card.label}
                  value={stat.value ?? '—'}
                  change={stat.change}
                  trend={stat.trend}
                  note={card.note(stat)}
                />
              );
            })}
          </section>

          {/* charts + quick actions */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Sales Overview</h2>
                <span className="text-sm text-gray-500 dark:text-slate-400">Last 7 days</span>
              </div>
              <div className="h-64" role="img" aria-label="Sales for each of the last 7 days">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={sales} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="adminSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} tickFormatter={compact} />
                    <Tooltip
                      formatter={(value) => [formatAmount(value), 'Sales']}
                      labelFormatter={(label, items) => items?.[0]?.payload?.date || label}
                      contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 13 }}
                    />
                    <Area type="monotone" dataKey="sales" stroke="#6366F1" strokeWidth={2.5} fill="url(#adminSales)" dot={{ r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Revenue by Category</h2>
              </div>
              {categories.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-slate-400 py-16 text-center">No sales in the last 7 days.</p>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-44 h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={categories} dataKey="amount" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
                          {categories.map((entry) => (
                            <Cell key={entry.name} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value, name) => [formatAmount(value), name]} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
                      <span className="text-sm font-black leading-tight">{data.revenueTotal}</span>
                      <span className="text-xs text-gray-500 dark:text-slate-400">Total Revenue</span>
                    </div>
                  </div>
                  <ul className="w-full space-y-1.5 text-sm">
                    {categories.map((entry) => (
                      <li key={entry.name} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: entry.fill }} aria-hidden="true" />
                          <span className="truncate">{entry.name}</span>
                        </span>
                        <span className="font-bold">{entry.value}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <h2 className="font-black mb-3">Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => navigate(action.path)}
                      className="border border-gray-100 dark:border-gray-800 rounded-2xl p-3 flex flex-col items-center gap-2 text-center hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-800 transition cursor-pointer"
                    >
                      <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${TONES[action.tone]}`}>
                        <Icon size={20} />
                      </span>
                      <span className="text-sm font-semibold leading-tight">{action.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* orders, system, inventory */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-6`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Recent Orders</h2>
                <ViewAll onClick={() => navigate(`${BASE}/order-management`)} />
              </div>
              {orders.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-slate-400 py-10 text-center">No orders yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Latest orders</caption>
                    <thead>
                      <tr className="text-left text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-gray-800/50">
                        {['Order ID', 'Customer', 'Table', 'Items', 'Amount', 'Status', 'Time'].map((h) => (
                          <th key={h} scope="col" className="py-2.5 px-3 font-bold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {orders.map((order) => (
                        <tr key={order.id}>
                          <td className="py-3 px-3 font-bold text-indigo-600 dark:text-indigo-300 whitespace-nowrap">{order.id}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{order.customer}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{order.table}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{order.items} items</td>
                          <td className="py-3 px-3 font-semibold whitespace-nowrap">{formatAmount(order.amount)}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${STATUS_STYLE[String(order.status).toLowerCase()] || 'bg-gray-100 text-gray-600'}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-gray-500 dark:text-slate-400">{order.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">System Overview</h2>
              <dl className="space-y-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-gray-600 dark:text-slate-300"><Users size={16} /> Total Users</dt>
                  <dd className="font-bold">{system.totalUsers ?? '—'} <span className="ml-1 text-emerald-600 font-semibold">Active</span></dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-gray-600 dark:text-slate-300"><BellRing size={16} /> System Status</dt>
                  <dd className="font-bold text-emerald-600 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" /> {system.systemStatus || 'Operational'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-gray-600 dark:text-slate-300"><Package size={16} /> Database size</dt>
                  <dd className="font-bold">{system.databaseSizeMb != null ? `${system.databaseSizeMb} MB` : '—'}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-gray-600 dark:text-slate-300"><Clock size={16} /> Active Sessions</dt>
                  <dd className="font-bold">{system.activeSessions ?? '—'} <span className="ml-1 text-emerald-600 font-semibold">Online</span></dd>
                </div>
              </dl>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Inventory Alerts</h2>
                <ViewAll onClick={() => navigate(`${BASE}/inventory-management`)} />
              </div>
              {alerts.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-slate-400 py-10 text-center">All ingredients are well stocked.</p>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {alerts.map((alert) => (
                    <li key={alert.item} className="py-2.5 flex items-center gap-3">
                      {isUrl(alert.icon) ? (
                        <img src={alert.icon} alt="" className="w-10 h-10 rounded-full object-cover shrink-0 bg-gray-100" />
                      ) : (
                        <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${TONES.rose}`}>
                          <Package size={18} />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm truncate">{alert.item}</p>
                        <p className="text-xs text-rose-600 font-semibold">{alert.status}</p>
                      </div>
                      <span className="text-sm font-bold text-rose-600 text-right">{alert.quantity}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* recent activity */}
          <section className={`${cardClass} p-5`}>
            <h2 className="font-black mb-4">System Activity</h2>
            {activity.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-slate-400 py-4">No activity recorded yet.</p>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                {activity.map((entry, index) => {
                  const meta = ACTIVITY_ICONS[entry.type] || ACTIVITY_ICONS.info;
                  const Icon = meta.icon;
                  return (
                    <li key={`${entry.title}-${index}`} className="flex items-start gap-3">
                      <span className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${TONES[meta.tone]}`}>
                        <Icon size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-sm break-words">{entry.title}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{entry.desc}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{entry.time}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}