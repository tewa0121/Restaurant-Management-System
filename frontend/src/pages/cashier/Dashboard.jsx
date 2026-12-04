import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell,
} from 'recharts';
import {
  DollarSign, FileText, Banknote, CreditCard, RotateCcw, Printer, Smartphone, Wallet, ShoppingBag, Calendar,
  Package, AlertTriangle, Plus, Clock, Receipt,
} from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import useDashboardData from '../../hooks/useDashboardData';
import {
  TONES, cardClass, StatCard, ViewAll, DashboardHeader, DashboardSkeleton, ErrorBanner, EmptyNote,
  statusClass, makeFormatAmount, compactNumber, firstNameOf,
} from '../../components/dashboard/DashboardUI';

const STAT_CARDS = [
  { key: 'todayRevenue', label: "Today's Revenue", icon: DollarSign, tone: 'green', note: 'vs yesterday' },
  { key: 'totalBills', label: 'Total Bills', icon: FileText, tone: 'blue', note: 'vs yesterday' },
  { key: 'avgBillValue', label: 'Average Bill Value', icon: Banknote, tone: 'orange', note: 'vs yesterday' },
  { key: 'paymentsReceived', label: 'Payments Received', icon: CreditCard, tone: 'purple', note: 'vs yesterday' },
  { key: 'refunds', label: 'Refunds', icon: RotateCcw, tone: 'rose', note: 'vs yesterday', invertTrend: true },
  { key: 'pendingPayments', label: 'Pending Payments', icon: Printer, tone: 'teal', note: 'Bills' },
];

const METHOD_ICONS = { Cash: Banknote, Card: CreditCard, 'Mobile Banking': Smartphone, Other: Wallet };

const QUICK_ACTIONS = [
  { label: 'New Bill', icon: Plus, tone: 'green', path: '/cashier/new-bill' },
  { label: 'Active Bills', icon: FileText, tone: 'blue', path: '/cashier/active-bills' },
  { label: 'Receive Payment', icon: Banknote, tone: 'orange', path: '/cashier/active-bills' },
  { label: 'Print Receipt', icon: Printer, tone: 'purple', path: '/cashier/receipts' },
  { label: 'Hold Bill', icon: Clock, tone: 'teal', path: '/cashier/hold-bills' },
  { label: 'Refund', icon: RotateCcw, tone: 'rose', path: '/cashier/refunds' },
];

const NOTE_ICONS = {
  green: { icon: CreditCard, tone: 'green' },
  purple: { icon: ShoppingBag, tone: 'purple' },
  blue: { icon: Calendar, tone: 'blue' },
  orange: { icon: Package, tone: 'orange' },
  red: { icon: AlertTriangle, tone: 'rose' },
};

export default function CashierDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data, loading, error, reload } = useDashboardData(() => dashboardService.getCashierDashboard());

  const formatAmount = makeFormatAmount(data?.currency);
  const methods = (data?.paymentMethods || []).filter((m) => m.amount > 0);
  const hasPayments = methods.length > 0;
  const revenueOverview = data?.revenueOverview || [];
  const salesByHour = data?.salesByHour || [];
  const recentBills = data?.recentBills || [];
  const pending = data?.pendingPayments || [];
  const notifications = data?.notifications || [];
  const topMethods = [...methods].sort((a, b) => b.amount - a.amount);

  return (
    <div className="max-w-[1500px] mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <DashboardHeader
        title={`Welcome back, ${firstNameOf(user, 'Cashier')}!`}
        subtitle="Here's what's happening at the counter today."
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
                  note={card.note}
                  invertTrend={card.invertTrend}
                />
              );
            })}
          </section>

          {/* revenue, payment methods, summary */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Today&apos;s Revenue Overview</h2>
                <span className="text-sm text-gray-500 dark:text-slate-400">Today</span>
              </div>
              <div className="h-64" role="img" aria-label="Revenue received during today, in four-hour steps">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueOverview} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cashierRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#58B52D" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#58B52D" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} tickFormatter={compactNumber} />
                    <Tooltip formatter={(value) => [formatAmount(value), 'Revenue']} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 13 }} />
                    <Area type="monotone" dataKey="value" stroke="#58B52D" strokeWidth={2.5} fill="url(#cashierRevenue)" dot={{ r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">Payment Methods</h2>
              {!hasPayments ? (
                <EmptyNote>No payments received today.</EmptyNote>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-44 h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={methods} dataKey="amount" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
                          {methods.map((m) => (
                            <Cell key={m.name} fill={m.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value, name) => [formatAmount(value), name]} contentStyle={{ borderRadius: 12, fontSize: 13 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
                      <span className="text-sm font-black leading-tight">{data.totalReceived}</span>
                      <span className="text-xs text-gray-500 dark:text-slate-400">Total Received</span>
                    </div>
                  </div>
                  <ul className="w-full space-y-1.5 text-sm">
                    {methods.map((m) => (
                      <li key={m.name} className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: m.color }} aria-hidden="true" />
                          <span className="truncate">{m.name}</span>
                        </span>
                        <span className="font-bold">{m.value}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Payment Summary</h2>
                <ViewAll onClick={() => navigate('/cashier/payment-history')} />
              </div>
              {!hasPayments ? (
                <EmptyNote>Nothing to summarise yet.</EmptyNote>
              ) : (
                <>
                  <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                    {methods.map((m) => {
                      const Icon = METHOD_ICONS[m.name] || Wallet;
                      return (
                        <li key={m.name} className="py-3 flex items-center gap-3">
                          <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${TONES.blue}`}>
                            <Icon size={16} />
                          </span>
                          <span className="flex-1 text-sm font-semibold">{m.name}</span>
                          <span className="text-sm font-bold">{formatAmount(m.amount)}</span>
                          <span className="w-12 text-right text-sm text-gray-500 dark:text-slate-400">{m.value}%</span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-2 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <span className="text-sm font-bold">Total Received</span>
                    <span className="text-base font-black text-emerald-600">{data.totalReceived}</span>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* bills, pending, quick actions */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-6`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Recent Bills</h2>
                <ViewAll label="View All Bills" onClick={() => navigate('/cashier/active-bills')} />
              </div>
              {recentBills.length === 0 ? (
                <EmptyNote>No bills yet today.</EmptyNote>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Latest bills</caption>
                    <thead>
                      <tr className="text-left text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-gray-800/50">
                        {['Bill No.', 'Table', 'Customer', 'Amount', 'Payment Method', 'Status', 'Time'].map((h) => (
                          <th key={h} scope="col" className="py-2.5 px-3 font-bold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {recentBills.map((bill) => (
                        <tr key={bill.id}>
                          <td className="py-3 px-3 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{bill.id}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{bill.table}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{bill.customer}</td>
                          <td className="py-3 px-3 font-semibold whitespace-nowrap">{formatAmount(bill.amount)}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{bill.method}</td>
                          <td className="py-3 px-3">
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${statusClass(bill.status)}`}>{bill.status}</span>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-gray-500 dark:text-slate-400">{bill.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Pending Payments</h2>
                <ViewAll onClick={() => navigate('/cashier/active-bills')} />
              </div>
              {pending.length === 0 ? (
                <EmptyNote>No bills are waiting for payment.</EmptyNote>
              ) : (
                <ul className="divide-y divide-gray-100 dark:divide-gray-800">
                  {pending.map((bill) => (
                    <li key={bill.id}>
                      <button
                        type="button"
                        onClick={() => navigate('/cashier/active-bills')}
                        className="w-full py-3 flex items-center justify-between gap-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg px-1 cursor-pointer"
                      >
                        <span className="min-w-0">
                          <span className="block font-bold text-emerald-600 dark:text-emerald-400 truncate">{bill.id}</span>
                          <span className="block text-xs text-gray-500 dark:text-slate-400 truncate">{bill.table}</span>
                        </span>
                        <span className="text-right shrink-0">
                          <span className="block font-bold">{formatAmount(bill.amount)}</span>
                          <span className="block text-xs text-gray-500 dark:text-slate-400">{bill.time}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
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
          </section>

          {/* hourly sales, top methods, notifications */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Today&apos;s Sales by Hour</h2>
                <span className="text-sm text-gray-500 dark:text-slate-400">Today</span>
              </div>
              <div className="h-60" role="img" aria-label="Sales for each three-hour block of today">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesByHour} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                    <XAxis dataKey="hour" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12 }} width={44} tickFormatter={compactNumber} />
                    <Tooltip formatter={(value) => [formatAmount(value), 'Sales']} cursor={{ fill: 'rgba(88,181,45,0.08)' }} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 13 }} />
                    <Bar dataKey="sales" fill="#58B52D" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${cardClass} p-5 xl:col-span-4`}>
              <h2 className="font-black mb-3">Top Payment Methods (Today)</h2>
              {topMethods.length === 0 ? (
                <EmptyNote>No payments received today.</EmptyNote>
              ) : (
                <ol className="space-y-4">
                  {topMethods.map((m, index) => (
                    <li key={m.name}>
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-semibold">{index + 1}. {m.name}</span>
                        <span className="font-bold">{formatAmount(m.amount)} <span className="text-gray-500 dark:text-slate-400 font-normal">({m.value}%)</span></span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden" role="progressbar" aria-valuenow={m.value} aria-valuemin={0} aria-valuemax={100} aria-label={`${m.name} share`}>
                        <div className="h-full rounded-full" style={{ width: `${m.value}%`, background: m.color }} />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Notifications</h2>
                <ViewAll onClick={() => navigate('/cashier/notifications')} />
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
        </>
      ) : null}
    </div>
  );
}