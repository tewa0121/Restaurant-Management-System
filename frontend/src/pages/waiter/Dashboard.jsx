import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import {
  Utensils, ClipboardList, Clock, CheckCircle2, Bell, Plus, Grid, Calendar, History,
} from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import useDashboardData from '../../hooks/useDashboardData';
import {
  TONES, cardClass, StatCard, ViewAll, DashboardHeader, DashboardSkeleton, ErrorBanner, EmptyNote,
  statusClass, firstNameOf,
} from '../../components/dashboard/DashboardUI';

const STAT_CARDS = [
  { key: 'activeTables', label: 'My Active Tables', icon: Utensils, tone: 'blue' },
  { key: 'activeOrders', label: 'Active Orders', icon: ClipboardList, tone: 'green' },
  { key: 'readyToServe', label: 'Ready to Serve', icon: Clock, tone: 'orange' },
  { key: 'completedOrders', label: 'Completed Orders', icon: CheckCircle2, tone: 'purple' },
  { key: 'newRequests', label: 'New Requests', icon: Bell, tone: 'rose' },
];

const TABLE_STATUS_STYLE = {
  Ordering: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
  'Food Preparing': 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300',
  'Ready to Serve': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  Served: 'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
  Seated: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
};

const REQUEST_STATUS_STYLE = {
  New: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
  'In Progress': 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300',
};

const STATUS_SLICES = [
  { key: 'pending', label: 'Pending', color: '#3B82F6' },
  { key: 'preparing', label: 'Preparing', color: '#F59E0B' },
  { key: 'ready', label: 'Ready', color: '#22A559' },
  { key: 'served', label: 'Served', color: '#15803D' },
];

const FLOOR_STYLE = {
  available: 'border-emerald-300 bg-white dark:bg-transparent text-emerald-700 dark:text-emerald-300',
  ordering: 'border-blue-400 bg-blue-50 text-blue-700',
  preparing: 'border-orange-400 bg-orange-50 text-orange-700',
  ready: 'border-emerald-500 bg-emerald-500 text-white',
  served: 'border-emerald-300 bg-emerald-100 text-emerald-800',
  occupied: 'border-sky-300 bg-sky-50 text-sky-700',
  reserved: 'border-purple-300 bg-purple-50 text-purple-700',
  cleaning: 'border-gray-300 bg-gray-100 text-gray-500',
  out_of_order: 'border-rose-300 bg-rose-50 text-rose-600',
};

const FLOOR_LEGEND = [
  { label: 'Available', cls: 'bg-white border-emerald-300' },
  { label: 'Ordering', cls: 'bg-blue-50 border-blue-400' },
  { label: 'Preparing', cls: 'bg-orange-50 border-orange-400' },
  { label: 'Ready to Serve', cls: 'bg-emerald-500 border-emerald-500' },
  { label: 'Other', cls: 'bg-gray-100 border-gray-300' },
];

const QUICK_ACTIONS = [
  { label: 'New Order', icon: Plus, tone: 'blue', path: '/waiter/new-order' },
  { label: 'View Tables', icon: Grid, tone: 'green', path: '/waiter/tables' },
  { label: 'Customer Requests', icon: Bell, tone: 'orange', path: '/waiter/customer-requests' },
  { label: 'Reservations', icon: Calendar, tone: 'purple', path: '/waiter/reservations' },
  { label: 'Order History', icon: History, tone: 'blue', path: '/waiter/order-history' },
];

export default function WaiterDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading, error, reload } = useDashboardData(() => dashboardService.getWaiterDashboard(), 20000);
  const [updatedAt, setUpdatedAt] = useState(null);

  useEffect(() => {
    if (data) setUpdatedAt(new Date());
  }, [data]);

  const myTables = data?.myTables || [];
  const orderStatus = data?.orderStatus || {};
  const recentOrders = data?.recentOrders || [];
  const requests = data?.customerRequests || [];
  const summary = data?.todaySummary || {};
  const floor = data?.floorOverview || [];
  const notifications = data?.notifications || [];
  const slices = STATUS_SLICES.map((s) => ({ ...s, value: Number(orderStatus[s.key]) || 0 })).filter((s) => s.value > 0);
  const activeTotal = (Number(orderStatus.pending) || 0) + (Number(orderStatus.preparing) || 0) + (Number(orderStatus.ready) || 0);

  const summaryRows = [
    { label: 'Orders Taken', value: summary.ordersTaken, icon: ClipboardList, tone: 'blue' },
    { label: 'Orders Served', value: summary.ordersServed, icon: CheckCircle2, tone: 'green' },
    { label: 'Average Order Time', value: summary.avgOrderTime, icon: Clock, tone: 'amber' },
    { label: 'Revenue Generated', value: summary.revenue, icon: CheckCircle2, tone: 'purple' },
  ];

  return (
    <div className="max-w-[1500px] mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <DashboardHeader
        title={`Welcome back, ${firstNameOf(user, 'Waiter')}!`}
        subtitle="Here's what's happening in your shift."
        onRefresh={reload}
      />

      <ErrorBanner message={error} onRetry={reload} />

      {loading && !data ? (
        <DashboardSkeleton />
      ) : data ? (
        <>
          <section aria-label="Key numbers" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
            {STAT_CARDS.map((card) => {
              const stat = data.stats?.[card.key] || {};
              return <StatCard key={card.key} icon={card.icon} tone={card.tone} label={card.label} value={stat.value ?? '—'} note={stat.sub} />;
            })}
          </section>

          {/* tables, status donut, recent orders */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">My Active Tables</h2>
                <ViewAll label="View Floor Plan" onClick={() => navigate('/waiter/tables')} />
              </div>
              {myTables.length === 0 ? (
                <EmptyNote>You have no occupied tables right now.</EmptyNote>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <caption className="sr-only">Tables with guests</caption>
                      <thead>
                        <tr className="text-left text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-gray-800/50">
                          {['Table', 'Guests', 'Status', 'Last Order', 'Action'].map((h) => (
                            <th key={h} scope="col" className="py-2.5 px-3 font-bold whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {myTables.map((table) => (
                          <tr key={table.id}>
                            <td className="py-3 px-3 font-bold whitespace-nowrap">{table.table}</td>
                            <td className="py-3 px-3 whitespace-nowrap">{table.guests} Guests</td>
                            <td className="py-3 px-3">
                              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap ${TABLE_STATUS_STYLE[table.status] || TABLE_STATUS_STYLE.Seated}`}>
                                {table.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap text-gray-500 dark:text-slate-400">{table.lastOrder || '—'}</td>
                            <td className="py-3 px-3">
                              <button
                                type="button"
                                onClick={() => navigate('/waiter/my-tables')}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 cursor-pointer"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
                    Showing {myTables.length} table{myTables.length === 1 ? '' : 's'}
                  </p>
                </>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">Order Status Overview</h2>
              {slices.length === 0 ? (
                <EmptyNote>No active orders.</EmptyNote>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-44 h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={slices} dataKey="value" nameKey="label" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
                          {slices.map((s) => (
                            <Cell key={s.key} fill={s.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                      <span className="text-2xl font-black leading-none">{activeTotal}</span>
                      <span className="text-xs text-gray-500 dark:text-slate-400">Active Orders</span>
                    </div>
                  </div>
                  <ul className="w-full space-y-1.5 text-sm">
                    {STATUS_SLICES.map((s) => (
                      <li key={s.key} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                          {s.label}
                        </span>
                        <span className="font-bold">{Number(orderStatus[s.key]) || 0}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {updatedAt && (
                <p className="text-xs text-gray-400 mt-3 flex items-center gap-1.5">
                  <Clock size={12} /> Updated {updatedAt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                </p>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Recent Orders</h2>
                <ViewAll onClick={() => navigate('/waiter/orders')} />
              </div>
              {recentOrders.length === 0 ? (
                <EmptyNote>No orders yet.</EmptyNote>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Latest orders</caption>
                    <thead>
                      <tr className="text-left text-xs text-gray-500 dark:text-slate-400">
                        {['Order ID', 'Table', 'Items', 'Status', 'Time'].map((h) => (
                          <th key={h} scope="col" className="py-2 px-2 font-bold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="py-3 px-2 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{order.id}</td>
                          <td className="py-3 px-2 whitespace-nowrap">{order.table}</td>
                          <td className="py-3 px-2 whitespace-nowrap">{order.items} items</td>
                          <td className="py-3 px-2">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${statusClass(order.status)}`}>{order.status}</span>
                          </td>
                          <td className="py-3 px-2 whitespace-nowrap text-gray-500 dark:text-slate-400">{order.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* requests, summary, floor */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Customer Requests</h2>
                <ViewAll onClick={() => navigate('/waiter/customer-requests')} />
              </div>
              {requests.length === 0 ? (
                <EmptyNote>No open requests.</EmptyNote>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {requests.map((r) => (
                    <li key={r.id} className="py-3 flex items-center gap-3">
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${TONES.green}`}>
                        <Bell size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold truncate">{r.table}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{r.request}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-gray-400">{r.time}</p>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-md text-xs font-bold ${REQUEST_STATUS_STYLE[r.status] || REQUEST_STATUS_STYLE.New}`}>
                          {r.status}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">Today&apos;s Summary</h2>
              <ul className="space-y-4">
                {summaryRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <li key={row.label} className="flex items-center gap-3 text-sm">
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${TONES[row.tone]}`}>
                        <Icon size={16} />
                      </span>
                      <span className="flex-1 text-gray-600 dark:text-slate-300">{row.label}</span>
                      <span className="font-black">{row.value ?? '—'}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Floor Overview</h2>
                <ViewAll label="View Floor Plan" onClick={() => navigate('/waiter/tables')} />
              </div>
              {floor.length === 0 ? (
                <EmptyNote>No tables have been set up yet.</EmptyNote>
              ) : (
                <>
                  <div className="grid grid-cols-6 gap-2">
                    {floor.map((t) => (
                      <button
                        key={t.table}
                        type="button"
                        onClick={() => navigate('/waiter/tables')}
                        aria-label={`Table ${t.table}, ${String(t.status).replace('_', ' ')}`}
                        className={`h-10 rounded-lg border text-sm font-bold cursor-pointer ${FLOOR_STYLE[t.status] || FLOOR_STYLE.cleaning}`}
                      >
                        {t.table}
                      </button>
                    ))}
                  </div>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4 text-xs text-gray-600 dark:text-slate-300">
                    {FLOOR_LEGEND.map((item) => (
                      <li key={item.label} className="flex items-center gap-1.5">
                        <span className={`w-3 h-3 rounded-sm border ${item.cls}`} aria-hidden="true" /> {item.label}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>

          {/* quick actions + notifications */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-7`}>
              <h2 className="font-black mb-3">Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.label}
                      type="button"
                      onClick={() => navigate(action.path)}
                      className="border border-gray-100 dark:border-gray-800 rounded-2xl p-3 flex flex-col items-center gap-2 text-center hover:shadow-md hover:border-emerald-200 dark:hover:border-emerald-800 transition cursor-pointer"
                    >
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${TONES[action.tone]}`}>
                        <Icon size={18} />
                      </span>
                      <span className="text-xs font-semibold leading-tight">{action.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Notifications</h2>
                <ViewAll onClick={() => navigate('/waiter/notifications')} />
              </div>
              {notifications.length === 0 ? (
                <EmptyNote>No notifications.</EmptyNote>
              ) : (
                <ul className="space-y-3">
                  {notifications.map((n, index) => (
                    <li key={`${n.message}-${index}`} className="flex items-start gap-3">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${TONES.green}`}>
                        <Bell size={14} />
                      </span>
                      <p className="flex-1 text-sm break-words">{n.message}</p>
                      <span className="text-xs text-gray-400 shrink-0">{n.time}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}