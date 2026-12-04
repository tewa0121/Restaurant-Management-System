import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar, ChefHat, CheckCircle2, Clock, BarChart3, AlertTriangle, Utensils, Info, Loader2,
} from 'lucide-react';
import dashboardService from '../../services/dashboardService';
import orderService from '../../services/orderService';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../hooks/useNotification';
import useDashboardData from '../../hooks/useDashboardData';
import {
  TONES, cardClass, ViewAll, DashboardHeader, DashboardSkeleton, ErrorBanner, EmptyNote, firstNameOf,
} from '../../components/dashboard/DashboardUI';

const COLOR_TONE = { red: 'rose', orange: 'orange', green: 'green', blue: 'blue', purple: 'purple' };
const SUB_TEXT = {
  red: 'text-rose-600',
  orange: 'text-orange-500',
  green: 'text-emerald-600',
  blue: 'text-blue-600',
  purple: 'text-purple-600',
};

const STAT_CARDS = [
  { key: 'newOrders', label: 'New Orders', icon: Calendar },
  { key: 'inProgress', label: 'In Progress', icon: ChefHat },
  { key: 'readyToServe', label: 'Ready to Serve', icon: CheckCircle2 },
  { key: 'completedToday', label: 'Completed Today', icon: CheckCircle2 },
  { key: 'avgPrepTime', label: 'Average Prep Time', icon: Clock },
  { key: 'efficiency', label: 'Kitchen Efficiency', icon: BarChart3 },
];

const PRIORITY_STYLE = {
  High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300',
  Medium: 'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300',
  Low: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
};

const BOARD_COLUMNS = [
  { key: 'new', label: 'New', head: 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-300' },
  { key: 'inProgress', label: 'In Progress', head: 'bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300' },
  { key: 'ready', label: 'Ready', head: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300' },
  { key: 'completed', label: 'Completed', head: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300' },
];

const ALERT_META = {
  alert: { icon: AlertTriangle, tone: 'rose' },
  warning: { icon: AlertTriangle, tone: 'amber' },
  info: { icon: Info, tone: 'blue' },
};

function KitchenStat({ icon: Icon, color, label, value, sub }) {
  return (
    <div className={`${cardClass} p-4 flex items-start gap-3`}>
      <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${TONES[COLOR_TONE[color] || 'blue']}`}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-black text-gray-900 dark:text-white truncate">{value}</p>
        <p className={`text-sm font-semibold ${SUB_TEXT[color] || 'text-gray-500'}`}>{sub}</p>
      </div>
    </div>
  );
}

export default function KitchenDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showNotification } = useNotification();
  // The kitchen needs fresh data: refresh every 15 seconds.
  const { data, loading, error, reload } = useDashboardData(() => dashboardService.getKitchenDashboard(), 15000);
  const [startingId, setStartingId] = useState(null);

  // The dashboard only knows the order NUMBER, so find the order id first.
  const startOrder = async (incoming) => {
    if (startingId) return;
    setStartingId(incoming.id);
    try {
      const list = await orderService.getKitchenOrders({ limit: 100 });
      const match = list.find((o) => String(o.orderNumber || o.order_number) === String(incoming.id));
      if (!match) throw new Error('That order is no longer waiting. The list was refreshed.');
      await orderService.updateOrderStatus(match.id, 'preparing');
      showNotification(`Order ${incoming.id} started.`, 'success');
    } catch (err) {
      showNotification(err.message || 'Could not start the order.', 'error');
    } finally {
      setStartingId(null);
      reload();
    }
  };

  const stats = data?.stats || {};
  const incoming = data?.incomingOrders || [];
  const board = data?.orderStatusOverview || {};
  const inProgress = data?.inProgressOrders || [];
  const alerts = data?.kitchenAlerts || [];
  const summary = data?.todaySummary || {};
  const completed = data?.recentCompleted || [];
  const newCount = board.new?.count ?? incoming.length;

  const summaryRows = [
    { label: 'Total Orders', value: summary.totalOrders, icon: Calendar, tone: 'blue' },
    { label: 'Completed Orders', value: summary.completedOrders, icon: CheckCircle2, tone: 'green' },
    { label: 'Average Preparation Time', value: summary.avgPrepTime, icon: Clock, tone: 'amber' },
    { label: 'Orders Ready to Serve', value: summary.readyToServe, icon: Utensils, tone: 'orange' },
    { label: 'Kitchen Efficiency', value: summary.efficiency, icon: BarChart3, tone: 'green', valueClass: 'text-emerald-600' },
    { label: 'Orders Delayed', value: summary.ordersDelayed, icon: AlertTriangle, tone: 'rose', valueClass: 'text-rose-600' },
  ];

  return (
    <div className="max-w-[1500px] mx-auto space-y-5 pb-8 text-gray-900 dark:text-slate-100">
      <DashboardHeader
        title={`Welcome back, ${firstNameOf(user, 'Chef')}!`}
        subtitle="Here's what's happening in the kitchen today."
        onRefresh={reload}
      />

      <ErrorBanner message={error} onRetry={reload} />

      {loading && !data ? (
        <DashboardSkeleton />
      ) : data ? (
        <>
          <section aria-label="Key numbers" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-4">
            {STAT_CARDS.map((card) => {
              const stat = stats[card.key] || {};
              return (
                <KitchenStat
                  key={card.key}
                  icon={card.icon}
                  color={stat.color}
                  label={card.label}
                  value={stat.value ?? '—'}
                  sub={stat.sub || ''}
                />
              );
            })}
          </section>

          {/* incoming orders + status board */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-5`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Incoming Orders</h2>
                <ViewAll onClick={() => navigate('/kitchen/incoming-orders')} />
              </div>
              {incoming.length === 0 ? (
                <EmptyNote>No new orders. 🎉</EmptyNote>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <caption className="sr-only">Orders waiting to be started</caption>
                      <thead>
                        <tr className="text-left text-xs text-gray-500 dark:text-slate-400">
                          {['Order ID', 'Table', 'Items', 'Time', 'Priority', 'Action'].map((h) => (
                            <th key={h} scope="col" className="py-2 px-2 font-bold whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {incoming.map((order) => (
                          <tr key={order.id}>
                            <td className="py-3 px-2 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{order.id}</td>
                            <td className="py-3 px-2 whitespace-nowrap">{order.table}</td>
                            <td className="py-3 px-2 whitespace-nowrap">{order.items} items</td>
                            <td className="py-3 px-2 whitespace-nowrap text-gray-500 dark:text-slate-400">{order.time}</td>
                            <td className="py-3 px-2">
                              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${PRIORITY_STYLE[order.priority] || PRIORITY_STYLE.Low}`}>
                                {order.priority}
                              </span>
                            </td>
                            <td className="py-3 px-2">
                              <button
                                type="button"
                                onClick={() => startOrder(order)}
                                disabled={Boolean(startingId)}
                                aria-label={`Start order ${order.id}`}
                                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                              >
                                {startingId === order.id && <Loader2 size={12} className="animate-spin" />}
                                Start
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-400 mt-3">
                    Showing {incoming.length} of {newCount} new order{newCount === 1 ? '' : 's'}
                  </p>
                </>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-7`}>
              <h2 className="font-black mb-3">Order Status Overview</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {BOARD_COLUMNS.map((column) => {
                  const info = board[column.key] || { count: 0, items: [] };
                  const more = Math.max(0, (info.count || 0) - (info.items?.length || 0));
                  return (
                    <div key={column.key} className="min-w-0">
                      <div className={`px-3 py-2 rounded-lg text-sm font-bold ${column.head}`}>
                        {column.label} ({info.count || 0})
                      </div>
                      <ul className="mt-2 space-y-2">
                        {(info.items || []).map((item) => (
                          <li key={item.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-2.5">
                            <p className="text-sm font-bold truncate">{item.id}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{item.detail}</p>
                            <p className="text-xs text-gray-400 truncate">{item.time}</p>
                          </li>
                        ))}
                        {more > 0 && <li className="text-xs text-gray-500 dark:text-slate-400 text-center">+{more} more order{more === 1 ? '' : 's'}</li>}
                        {(info.items || []).length === 0 && <li className="text-xs text-gray-400 text-center py-3">Nothing here</li>}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* in progress, alerts, summary */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className={`${cardClass} p-5 xl:col-span-6`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">In Progress Orders</h2>
                <ViewAll onClick={() => navigate('/kitchen/in-progress')} />
              </div>
              {inProgress.length === 0 ? (
                <EmptyNote>No orders are being prepared right now.</EmptyNote>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Orders being prepared</caption>
                    <thead>
                      <tr className="text-left text-xs text-gray-500 dark:text-slate-400">
                        {['Order ID', 'Table', 'Items', 'Started', 'Preparing', 'Progress'].map((h) => (
                          <th key={h} scope="col" className="py-2 px-2 font-bold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {inProgress.map((order) => (
                        <tr key={order.id}>
                          <td className="py-3 px-2 font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">{order.id}</td>
                          <td className="py-3 px-2 whitespace-nowrap">{order.table}</td>
                          <td className="py-3 px-2 whitespace-nowrap">{order.items} items</td>
                          <td className="py-3 px-2 whitespace-nowrap text-gray-500 dark:text-slate-400">{order.started}</td>
                          <td className="py-3 px-2 whitespace-nowrap">{order.stage}</td>
                          <td className="py-3 px-2 min-w-[8rem]">
                            <div className="flex items-center gap-2">
                              <div
                                className="h-2 flex-1 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden"
                                role="progressbar"
                                aria-valuenow={order.progress}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={`Order ${order.id} progress`}
                              >
                                <div
                                  className={`h-full rounded-full ${order.progress >= 80 ? 'bg-emerald-500' : 'bg-orange-400'}`}
                                  style={{ width: `${order.progress}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold w-9 text-right">{order.progress}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-black">Kitchen Alerts</h2>
                <ViewAll onClick={() => navigate('/kitchen/stock-alerts')} />
              </div>
              {alerts.length === 0 ? (
                <EmptyNote>No alerts. Everything is on track.</EmptyNote>
              ) : (
                <ul className="space-y-3">
                  {alerts.map((alert, index) => {
                    const meta = ALERT_META[alert.type] || ALERT_META.info;
                    const Icon = meta.icon;
                    return (
                      <li key={`${alert.title}-${index}`} className="flex items-start gap-3">
                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONES[meta.tone]}`}>
                          <Icon size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold break-words">{alert.title}</p>
                          <p className="text-xs text-gray-500 dark:text-slate-400 break-words">{alert.detail}</p>
                        </div>
                        {alert.time && <span className="text-xs text-gray-400 shrink-0">{alert.time}</span>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className={`${cardClass} p-5 xl:col-span-3`}>
              <h2 className="font-black mb-3">Today&apos;s Summary</h2>
              <ul className="space-y-3.5">
                {summaryRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <li key={row.label} className="flex items-center gap-3 text-sm">
                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${TONES[row.tone]}`}>
                        <Icon size={15} />
                      </span>
                      <span className="flex-1 text-gray-600 dark:text-slate-300">{row.label}</span>
                      <span className={`font-black ${row.valueClass || ''}`}>{row.value ?? '—'}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* recent completed */}
          <section className={`${cardClass} p-5`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-black">Recent Completed Orders</h2>
              <ViewAll onClick={() => navigate('/kitchen/completed-orders')} />
            </div>
            {completed.length === 0 ? (
              <EmptyNote>No orders completed yet today.</EmptyNote>
            ) : (
              <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-6 gap-3">
                {completed.map((order) => (
                  <li key={order.id} className="border border-gray-100 dark:border-gray-800 rounded-xl p-3 flex items-start gap-3">
                    <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold truncate">{order.id}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{order.table}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">{order.items} items</p>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{order.time}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}