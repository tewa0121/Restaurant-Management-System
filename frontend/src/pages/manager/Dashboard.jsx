import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell,
} from 'recharts';
import {
  ShoppingBag, DollarSign, Utensils, Clock, Calendar, Package, Plus, FileText, BarChart3, UtensilsCrossed, Bell,
  AlertTriangle, CreditCard,
} from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import useDashboardData from '../../hooks/useDashboardData';
import {
  TONES, cardClass, StatCard, ViewAll, DashboardHeader, DashboardSkeleton, ErrorBanner, EmptyNote,
  statusClass, makeFormatAmount, compactNumber, firstNameOf, isUrl,
} from '../../components/dashboard/DashboardUI';

const STAT_CARDS = [
  { key: 'totalOrders', label: 'Total Orders', icon: ShoppingBag, tone: 'blue', note: () => 'vs yesterday' },
  { key: 'todayRevenue', label: "Today's Revenue", icon: DollarSign, tone: 'green', note: () => 'vs yesterday' },
  { key: 'availableTables', label: 'Available Tables', icon: Utensils, tone: 'blue', note: () => 'free right now' },
  { key: 'pendingOrders', label: 'Pending Orders', icon: Clock, tone: 'amber', note: () => 'pending or preparing' },
  { key: 'reservationsToday', label: 'Reservations Today', icon: Calendar, tone: 'purple', note: () => 'vs yesterday' },
  { key: 'lowStockItems', label: 'Low Stock Items', icon: Package, tone: 'rose', note: () => 'need restocking' },
];

const TABLE_DOT = {
  green: 'bg-emerald-500',
  orange: 'bg-orange-400',
  blue: 'bg-blue-500',
  purple: 'bg-purple-500',
  red: 'bg-rose-500',
};

const NOTE_ICONS = {
  green: { icon: CreditCard, tone: 'green' },
  purple: { icon: ShoppingBag, tone: 'purple' },
  blue: { icon: Calendar, tone: 'blue' },
  orange: { icon: Package, tone: 'orange' },
  red: { icon: AlertTriangle, tone: 'rose' },
};

const QUICK_ACTIONS = [
  { label: 'New Order', icon: ShoppingBag, tone: 'green', path: '/manager/orders' },
  { label: 'Add Reservation', icon: Calendar, tone: 'purple', path: '/manager/reservations' },
  { label: 'Add Menu Item', icon: UtensilsCrossed, tone: 'orange', path: '/manager/menu-management' },
  { label: 'Manage Tables', icon: Utensils, tone: 'blue', path: '/manager/table-management' },
  { label: 'Inventory Check', icon: Package, tone: 'green', path: '/manager/inventory-management' },
  { label: 'Generate Report', icon: BarChart3, tone: 'rose', path: '/manager/reports' },
];

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading, error, reload } = useDashboardData(() => dashboardService.getManagerDashboard());

  const formatAmount = makeFormatAmount(data?.currency);
  const sales = data?.salesOverview || [];
  const categories = data?.revenueByCategory || [];
  const monthly = data?.monthlyPerformance || [];
  const pending = data?.pendingOrders || [];
  const reservations = data?.todayReservations || [];
  const recent = data?.recentOrders || [];
  const tableStatus = data?.tableStatus || [];
  const lowStock = data?.lowStockItems || [];
  const notifications = data?.notifications || [];

  return (
    <div className="max-w-[1500px] mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <DashboardHeader
        title={`Welcome back, ${firstNameOf(user, 'Manager')}!`}
        subtitle="Here's what's happening in your restaurant today."
        onRefresh={reload}
      />

      <ErrorBanner message={error} onRetry={reload} />

      {loading && !data ? (
        <DashboardSkeleton />
      ) : data ? (
        <>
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

          {/* charts */}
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
                      <linearGradient id="managerSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#58B52D" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#58B52D" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} tickFormatter={compactNumber} />
                    <Tooltip
                      formatter={(value) => [formatAmount(value), 'Sales']}
                      labelFormatter={(label, items) => items?.[0]?.payload?.date || label}
                      contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 13 }}
                    />
                    <Area type="monotone" dataKey="sales" stroke="#58B52D" strokeWidth={2.5} fill="url(#managerSales)" dot={{ r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">Revenue by Category</h2>
              {categories.length === 0 ? (
                <EmptyNote>No sales in the last 7 days.</EmptyNote>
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
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Monthly Performance</h2>
                <span className="text-sm text-gray-500 dark:text-slate-400">Last 4 weeks</span>
              </div>
              <div className="h-64" role="img" aria-label="Sales for each of the last four weeks">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly} margin={{ top: 22, right: 8, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} tickFormatter={compactNumber} />
                    <Tooltip
                      formatter={(value) => [formatAmount(value), 'Sales']}
                      labelFormatter={(label, items) => {
                        const p = items?.[0]?.payload;
                        return p?.from ? `${label} (${p.from} – ${p.to})` : label;
                      }}
                      cursor={{ fill: 'rgba(88,181,45,0.08)' }}
                      contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 13 }}
                    />
                    <Bar dataKey="sales" fill="#58B52D" radius={[6, 6, 0, 0]}>
                      <LabelList dataKey="sales" position="top" formatter={compactNumber} style={{ fontSize: 12, fontWeight: 700 }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* recent orders, table status, low stock */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-6`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Recent Orders</h2>
                <ViewAll label="View All Orders" onClick={() => navigate('/manager/orders')} />
              </div>
              {recent.length === 0 ? (
                <EmptyNote>No orders yet.</EmptyNote>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Latest orders</caption>
                    <thead>
                      <tr className="text-left text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-gray-800/50">
                        {['Order ID', 'Table', 'Customer', 'Items', 'Amount', 'Status', 'Time'].map((h) => (
                          <th key={h} scope="col" className="py-2.5 px-3 font-bold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {recent.map((order) => (
                        <tr key={order.id}>
                          <td className="py-3 px-3 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{order.id}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{order.table}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{order.customer}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{order.items} items</td>
                          <td className="py-3 px-3 font-semibold whitespace-nowrap">{formatAmount(order.amount)}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${statusClass(order.status)}`}>{order.status}</span>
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
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Table Status</h2>
                <ViewAll label="View Floor Plan" onClick={() => navigate('/manager/table-management')} />
              </div>
              {tableStatus.length === 0 ? (
                <EmptyNote>No tables have been set up yet.</EmptyNote>
              ) : (
                <ul className="space-y-3.5">
                  {tableStatus.map((row) => (
                    <li key={row.status} className="flex items-center gap-3 text-sm">
                      <span className={`w-3 h-3 rounded-full ${TABLE_DOT[row.color] || 'bg-gray-400'}`} aria-hidden="true" />
                      <span className="flex-1 text-gray-600 dark:text-slate-300">{row.status}</span>
                      <span className="font-black">{row.count}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Low Stock Items</h2>
                <ViewAll onClick={() => navigate('/manager/inventory-management')} />
              </div>
              {lowStock.length === 0 ? (
                <EmptyNote>All ingredients are well stocked.</EmptyNote>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {lowStock.map((item) => (
                    <li key={item.item} className="py-2.5 flex items-center gap-3">
                      {isUrl(item.icon) ? (
                        <img src={item.icon} alt="" className="w-9 h-9 rounded-full object-cover shrink-0 bg-gray-100" />
                      ) : (
                        <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${TONES.rose}`}>
                          <Package size={16} />
                        </span>
                      )}
                      <span className="flex-1 text-sm font-semibold truncate">{item.item}</span>
                      <span className="text-sm font-bold text-rose-600 text-right">{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* pending orders, reservations, notifications */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Pending Orders</h2>
                <ViewAll onClick={() => navigate('/manager/orders')} />
              </div>
              {pending.length === 0 ? (
                <EmptyNote>Nothing is waiting.</EmptyNote>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {pending.map((order) => (
                    <li key={order.id} className="py-3 flex items-center gap-3">
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${TONES.amber}`}>
                        <Clock size={16} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold truncate">{order.table}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400">{order.items} items</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-bold ${statusClass(order.status)}`}>{order.status}</span>
                        <p className="text-xs text-gray-400 mt-1">{order.time}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Today&apos;s Reservations</h2>
                <ViewAll onClick={() => navigate('/manager/reservations')} />
              </div>
              {reservations.length === 0 ? (
                <EmptyNote>No reservations today.</EmptyNote>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {reservations.map((r) => (
                    <li key={r.id} className="py-3 flex items-center gap-3">
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${TONES.blue}`}>
                        <Calendar size={16} />
                      </span>
                      <span className="text-sm font-bold w-20 shrink-0">{r.time}</span>
                      <span className="flex-1 text-sm truncate">{r.table}</span>
                      <span className="text-sm text-gray-500 dark:text-slate-400 shrink-0">{r.guests} Guests</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Notifications</h2>
                <ViewAll onClick={() => navigate('/manager/notifications')} />
              </div>
              {notifications.length === 0 ? (
                <EmptyNote>No notifications.</EmptyNote>
              ) : (
                <ul className="space-y-3">
                  {notifications.map((n, index) => {
                    const meta = NOTE_ICONS[n.color] || NOTE_ICONS.purple;
                    const Icon = meta.icon;
                    return (
                      <li key={`${n.title}-${index}`} className="flex items-start gap-3">
                        <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${TONES[meta.tone]}`}>
                          <Icon size={16} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm break-words ${n.isRead ? 'text-gray-600 dark:text-slate-300' : 'font-bold'}`}>{n.message}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          {/* quick actions */}
          <section className={`${cardClass} p-5`}>
            <h2 className="font-black mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
              {QUICK_ACTIONS.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => navigate(action.path)}
                    className="border border-gray-100 dark:border-gray-800 rounded-2xl p-4 flex flex-col items-center gap-2 text-center hover:shadow-md hover:border-emerald-200 dark:hover:border-emerald-800 transition cursor-pointer"
                  >
                    <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${TONES[action.tone]}`}>
                      <Icon size={20} />
                    </span>
                    <span className="text-sm font-semibold leading-tight">{action.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}