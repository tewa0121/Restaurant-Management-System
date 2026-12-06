// src/pages/admin/ReservationManagement.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Plus,
  Trash2,
  Edit,
  X,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Users,
  Table2,
  BarChart3,
  Bell,
} from 'lucide-react';
import { apiRequest } from '../../hooks/useOrders';
import useTables from '../../hooks/useTables';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'seated', label: 'Seated' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'no_show', label: 'No Show' },
];

const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  seated: 'Seated',
  cancelled: 'Cancelled',
  no_show: 'No Show',
};

const STATUS_BADGE = {
  confirmed:
    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
  pending:
    'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
  seated:
    'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30',
  cancelled:
    'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30',
  no_show:
    'bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30',
};

const STATUS_DOT = {
  confirmed: 'bg-emerald-500',
  pending: 'bg-amber-400',
  seated: 'bg-blue-500',
  cancelled: 'bg-rose-500',
  no_show: 'bg-slate-400',
};

const FIELD =
  'w-full px-3 py-2 bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 rounded-xl outline-none font-semibold text-gray-800 dark:text-white';

function Sparkline({ color = '#2563eb', trend = 'up' }) {
  const d =
    trend === 'down'
      ? 'M2 20 L18 16 L34 21 L52 12 L68 17 L86 22 L98 25'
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

const formatDisplayTime = (timeStr) => {
  if (!timeStr) return '—';
  const [hRaw, mRaw = '00'] = String(timeStr).split(':');
  const h = Number(hRaw);
  if (Number.isNaN(h)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(mRaw).slice(0, 2)} ${suffix}`;
};

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return '—';
  const dt = new Date(`${String(dateStr).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const normalizeRow = (row) => {
  const status = String(row.status || 'pending').toLowerCase();
  return {
    id: row.id,
    code: `#RES-${String(row.id).padStart(3, '0')}`,
    customer_id: row.customer_id,
    customer_name: row.customer_name || `Customer #${row.customer_id}`,
    customer_phone: row.customer_phone || '',
    table_id: row.table_id,
    table_label:
      row.table_label ||
      (row.table_number ? `Table ${row.table_number}` : `Table #${row.table_id}`),
    restaurant_id: row.restaurant_id || '',
    restaurant_name: row.restaurant_name || 'Main Restaurant',
    reservation_date: String(row.reservation_date || '').slice(0, 10),
    reservation_time: String(row.reservation_time || '19:00').slice(0, 5),
    guest_count: Number(row.guest_count || 1),
    special_request: row.special_request || '',
    status,
  };
};

export default function ReservationManagement() {
  const { tables, loading: tablesLoading, refresh: refreshTables } = useTables();

  const [reservations, setReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [restaurantFilter, setRestaurantFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const now = new Date();
  const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(now.getDate()).padStart(2, '0')}`;

  const [calMonth, setCalMonth] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(todayIso);

  const [viewItem, setViewItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    customer_id: '',
    customer_name: '',
    customer_phone: '',
    table_id: '',
    reservation_date: todayIso,
    reservation_time: '19:00',
    guest_count: 2,
    special_request: '',
    status: 'pending',
  });

  const loadRestaurants = useCallback(async () => {
    try {
      const json = await apiRequest('GET', '/restaurants');
      const list = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : [];
      const names = list
        .map((r) => String(r?.name ?? r?.restaurant_name ?? '').trim())
        .filter(Boolean);
      setRestaurants(Array.from(new Set(names)));
    } catch {
      // Optional
    }
  }, []);

  const loadReservations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const json = await apiRequest('GET', '/reservations');
      const list = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : [];
      setReservations(list.map(normalizeRow));
    } catch (err) {
      setError(err?.message || 'Failed to load reservations.');
      setReservations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRestaurants();
    loadReservations();
  }, [loadRestaurants, loadReservations]);

  const restaurantOptions = useMemo(() => {
    const set = new Set(restaurants);
    (tables || []).forEach((t) => {
      if (t?.restaurant_name) set.add(String(t.restaurant_name).trim());
    });
    reservations.forEach((r) => {
      if (r.restaurant_name) set.add(r.restaurant_name);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [restaurants, tables, reservations]);

  const tableOptions = useMemo(() => {
    return (tables || []).map((t) => ({
      id: t.id,
      label: t.table_number ? `Table ${t.table_number}` : `Table #${t.id}`,
      capacity: t.capacity,
      status: t.status,
      restaurant_name: t.restaurant_name || 'Main Restaurant',
    }));
  }, [tables]);

  const stats = useMemo(() => {
    const total = reservations.length;
    const confirmed = reservations.filter((r) => r.status === 'confirmed').length;
    const pending = reservations.filter((r) => r.status === 'pending').length;
    const seated = reservations.filter((r) => r.status === 'seated').length;
    const cancelled = reservations.filter((r) =>
      ['cancelled', 'no_show'].includes(r.status)
    ).length;
    return { total, confirmed, pending, seated, cancelled };
  }, [reservations]);

  const nextReservation = useMemo(() => {
    const upcoming = reservations.filter(
      (r) => !['cancelled', 'no_show'].includes(r.status)
    );
    return upcoming[0] || reservations[0] || null;
  }, [reservations]);

  const calendarDays = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      cells.push({ day: prevMonthDays - i, inMonth: false, iso: null, count: 0 });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(
        d
      ).padStart(2, '0')}`;
      const count = reservations.filter((r) => r.reservation_date === iso).length;
      cells.push({ day: d, inMonth: true, iso, count });
    }
    while (cells.length % 7 !== 0) {
      cells.push({
        day: cells.length - (firstDay + daysInMonth) + 1,
        inMonth: false,
        iso: null,
        count: 0,
      });
    }
    return cells;
  }, [calMonth, reservations]);

  const filteredReservations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reservations.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (restaurantFilter !== 'all' && r.restaurant_name !== restaurantFilter) return false;
      if (!q) return true;
      return (
        String(r.id).includes(q) ||
        String(r.code).toLowerCase().includes(q) ||
        String(r.customer_name).toLowerCase().includes(q) ||
        String(r.customer_phone).toLowerCase().includes(q) ||
        String(r.restaurant_name).toLowerCase().includes(q) ||
        String(r.table_label).toLowerCase().includes(q)
      );
    });
  }, [reservations, search, restaurantFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setError('');
    setFormData({
      customer_id: '',
      customer_name: '',
      customer_phone: '',
      table_id: tableOptions[0]?.id ?? '',
      reservation_date: selectedDay || todayIso,
      reservation_time: '19:00',
      guest_count: tableOptions[0]?.capacity || 2,
      special_request: '',
      status: 'pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setError('');
    setFormData({
      customer_id: item.customer_id || '',
      customer_name: item.customer_name || '',
      customer_phone: item.customer_phone || '',
      table_id: item.table_id || '',
      reservation_date: item.reservation_date || todayIso,
      reservation_time: item.reservation_time || '19:00',
      guest_count: item.guest_count || 2,
      special_request: item.special_request || '',
      status: item.status || 'pending',
    });
    setIsModalOpen(true);
  };

  const handleQuickStatusChange = async (item, nextStatus) => {
    if (!nextStatus || nextStatus === item.status) return;
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await apiRequest('PATCH', `/reservations/${item.id}`, { status: nextStatus });
      await Promise.all([loadReservations(), refreshTables()]);
      setNotice(`Reservation ${item.code} set to ${STATUS_LABEL[nextStatus] || nextStatus}.`);
    } catch (err) {
      setError(err?.message || 'Failed to update reservation status.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);

    const payload = {
      customer_id: formData.customer_id ? Number(formData.customer_id) : undefined,
      customer_name: formData.customer_name.trim(),
      customer_phone: formData.customer_phone.trim() || undefined,
      table_id: Number(formData.table_id),
      reservation_date: formData.reservation_date,
      reservation_time: formData.reservation_time,
      guest_count: Number(formData.guest_count) || 1,
      special_request: formData.special_request.trim() || undefined,
      status: formData.status,
    };

    try {
      if (editingItem) {
        await apiRequest('PATCH', `/reservations/${editingItem.id}`, payload);
        setNotice(`Updated reservation ${editingItem.code}.`);
      } else {
        await apiRequest('POST', '/reservations', payload);
        setNotice('Created new reservation.');
      }
      await Promise.all([loadReservations(), refreshTables()]);
      setIsModalOpen(false);
    } catch (err) {
      setError(err?.message || 'Failed to save reservation.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete reservation ${item.code} for ${item.customer_name}?`)) {
      return;
    }
    setError('');
    setNotice('');
    setSaving(true);
    try {
      await apiRequest('DELETE', `/reservations/${item.id}`);
      await Promise.all([loadReservations(), refreshTables()]);
      setNotice(`Deleted reservation ${item.code}.`);
    } catch (err) {
      setError(err?.message || 'Failed to delete reservation.');
    } finally {
      setSaving(false);
    }
  };

  const kpiCards = [
    {
      label: 'Total Reservations',
      value: stats.total,
      delta: 'Live DB',
      up: true,
      icon: Calendar,
      iconBg: 'bg-blue-600 text-white',
      cardBg: 'from-blue-50/90 via-indigo-50/60 to-white border-blue-100',
      deltaColor: 'text-blue-600 dark:text-blue-400',
      lineColor: '#2563eb',
      trend: 'up',
    },
    {
      label: 'Confirmed',
      value: stats.confirmed,
      delta: 'Booked',
      up: true,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500 text-white',
      cardBg: 'from-emerald-50/90 via-teal-50/50 to-white border-emerald-100',
      deltaColor: 'text-emerald-600 dark:text-emerald-400',
      lineColor: '#10b981',
      trend: 'up',
    },
    {
      label: 'Pending',
      value: stats.pending,
      delta: `${stats.seated} seated`,
      up: true,
      icon: Clock,
      iconBg: 'bg-amber-500 text-white',
      cardBg: 'from-amber-50/90 via-orange-50/50 to-white border-amber-100',
      deltaColor: 'text-amber-600 dark:text-amber-400',
      lineColor: '#f59e0b',
      trend: 'up',
    },
    {
      label: 'Cancelled',
      value: stats.cancelled,
      delta: 'Records',
      up: false,
      icon: XCircle,
      iconBg: 'bg-rose-500 text-white',
      cardBg: 'from-rose-50/90 via-pink-50/50 to-white border-rose-100',
      deltaColor: 'text-rose-500 dark:text-rose-400',
      lineColor: '#f43f5e',
      trend: 'down',
    },
  ];

  const calTitle = calMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const isSyncing = loading || tablesLoading || saving;

  return (
    <div className="w-full max-w-full space-y-4 font-sans">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#0c2963] via-[#133b8a] to-[#1d4ed8] text-white p-5 sm:p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold tracking-wide mb-1">
              Reservation Management
            </span>
            <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight truncate">
              Manage Reservations Effortlessly
            </h1>
            <p className="text-xs text-blue-100/90 truncate">
              Schedule, track, and update table bookings without side-scrolling.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-400 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Reservation</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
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

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-[#122448] p-3 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reservations, customers, restaurants, tables..."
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
            onClick={() => {
              loadReservations();
              loadRestaurants();
              refreshTables();
            }}
            title="Refresh reservations"
            className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-200 transition cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
          {notice}
        </div>
      )}
      {error && (
        <div className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
          {error}
        </div>
      )}

      {/* Main Grid: Calendar (Left) + Reservations Table (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white dark:bg-[#122448] p-4 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 font-extrabold text-xs text-gray-900 dark:text-white">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Reservation Calendar</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    setCalMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                  }
                  className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 cursor-pointer"
                  title="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-bold text-gray-700 dark:text-slate-200 px-1 whitespace-nowrap">
                  {calTitle}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCalMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                  }
                  className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-slate-300 cursor-pointer"
                  title="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-gray-400 dark:text-slate-400 mb-1.5">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
              {calendarDays.map((cell, idx) => {
                const isSelected = cell.iso && cell.iso === selectedDay;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!cell.inMonth}
                    onClick={() => cell.iso && setSelectedDay(cell.iso)}
                    className={`h-8 rounded-lg flex flex-col items-center justify-center font-semibold transition ${
                      !cell.inMonth
                        ? 'text-gray-300 dark:text-slate-600 cursor-default'
                        : isSelected
                          ? 'bg-blue-600 text-white font-extrabold shadow-xs cursor-pointer'
                          : 'text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 cursor-pointer'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {cell.inMonth && cell.count > 0 && (
                      <span
                        className={`w-1 h-1 rounded-full mt-0.5 ${
                          isSelected ? 'bg-white' : 'bg-blue-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 mt-3 border-t border-gray-100 dark:border-slate-800 text-[10px] font-semibold text-gray-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-600" /> Bookings
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" /> Confirmed
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> Pending
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" /> Cancelled
              </span>
            </div>
          </div>

          {nextReservation && (
            <div className="rounded-2xl bg-gradient-to-r from-[#0b1d3a] to-[#133b8a] text-white p-4 shadow-sm flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-bold text-blue-200">
                  Next Reservation
                </p>
                <p className="text-sm font-extrabold truncate mt-0.5">
                  {formatDisplayDate(nextReservation.reservation_date)},{' '}
                  {formatDisplayTime(nextReservation.reservation_time)}
                </p>
                <p className="text-xs text-blue-100/90 truncate mt-0.5">
                  {nextReservation.customer_name} • {nextReservation.guest_count} Guests (
                  {nextReservation.table_label})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewItem(nextReservation)}
                className="w-9 h-9 rounded-xl bg-blue-500 hover:bg-blue-400 text-white flex items-center justify-center shrink-0 cursor-pointer transition"
                title="Inspect reservation"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="xl:col-span-8 bg-white dark:bg-[#122448] rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xs sm:text-sm font-extrabold text-gray-900 dark:text-white">
                Reservations
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 text-[10px] font-bold">
                {filteredReservations.length}
              </span>
            </div>
            <span className="text-[11px] text-gray-400 dark:text-slate-400">
              {isSyncing ? 'Syncing...' : `Total: ${reservations.length}`}
            </span>
          </div>

          <div className="w-full overflow-x-clip">
            <table className="w-full table-fixed text-left text-[11px] border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-slate-900/60 text-gray-500 dark:text-slate-400 uppercase font-extrabold text-[10px] tracking-wide border-b border-gray-100 dark:border-slate-800">
                  <th className="py-3 px-2 w-[11%]">#</th>
                  <th className="py-3 px-1.5 w-[18%]">Customer</th>
                  <th className="py-3 px-1.5 w-[16%]">Restaurant</th>
                  <th className="py-3 px-1.5 w-[10%]">Table</th>
                  <th className="py-3 px-1.5 w-[16%]">Date &amp; Time</th>
                  <th className="py-3 px-1.5 w-[7%]">Guests</th>
                  <th className="py-3 px-1.5 w-[11%]">Status</th>
                  <th className="py-3 px-2 w-[11%] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800/80 text-gray-700 dark:text-slate-200">
                {filteredReservations.length > 0 ? (
                  filteredReservations.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-gray-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td
                        className="py-2.5 px-2 align-middle font-bold text-gray-800 dark:text-slate-100 truncate"
                        title={r.code}
                      >
                        {r.code}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle overflow-hidden">
                        <div
                          className="font-bold text-gray-900 dark:text-white truncate"
                          title={r.customer_name}
                        >
                          {r.customer_name}
                        </div>
                        {r.customer_phone && (
                          <div
                            className="text-[10px] text-gray-400 dark:text-slate-400 truncate"
                            title={r.customer_phone}
                          >
                            {r.customer_phone}
                          </div>
                        )}
                      </td>

                      <td
                        className="py-2.5 px-1.5 align-middle text-gray-600 dark:text-slate-300 font-medium truncate"
                        title={r.restaurant_name}
                      >
                        {r.restaurant_name}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle whitespace-nowrap">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold text-[10px] truncate max-w-full">
                          {r.table_label}
                        </span>
                      </td>

                      <td className="py-2.5 px-1.5 align-middle overflow-hidden">
                        <div className="font-semibold text-gray-800 dark:text-slate-100 truncate">
                          {formatDisplayDate(r.reservation_date)}
                        </div>
                        <div className="text-[10px] text-gray-400 dark:text-slate-400 truncate">
                          {formatDisplayTime(r.reservation_time)}
                        </div>
                      </td>

                      <td className="py-2.5 px-1.5 align-middle font-extrabold text-gray-900 dark:text-white whitespace-nowrap">
                        {r.guest_count}
                      </td>

                      <td className="py-2.5 px-1.5 align-middle whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                            STATUS_BADGE[r.status] || STATUS_BADGE.pending
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              STATUS_DOT[r.status] || STATUS_DOT.pending
                            }`}
                          />
                          {STATUS_LABEL[r.status] || r.status}
                        </span>
                      </td>

                      <td className="py-2.5 px-2 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewItem(r)}
                            className="p-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-md cursor-pointer transition"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(r)}
                            className="p-1 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 rounded-md cursor-pointer transition"
                            title="Edit reservation"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(r)}
                            className="p-1 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-md cursor-pointer transition"
                            title="Delete reservation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="p-8 text-center text-gray-400">
                      {loading ? 'Loading reservations...' : 'No reservations found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Quick Actions Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-white dark:bg-[#122448] hover:bg-gray-50 dark:hover:bg-slate-800/60 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-800 flex items-center gap-3 text-left transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Plus className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
              Add Booking
            </p>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 truncate">
              Schedule guest table
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('confirmed')}
          className="bg-white dark:bg-[#122448] hover:bg-gray-50 dark:hover:bg-slate-800/60 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-800 flex items-center gap-3 text-left transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Table2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
              Confirmed Tables
            </p>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 truncate">
              {stats.confirmed} confirmed
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className="bg-white dark:bg-[#122448] hover:bg-gray-50 dark:hover:bg-slate-800/60 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-800 flex items-center gap-3 text-left transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
              All Bookings
            </p>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 truncate">
              {stats.total} total records
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter('pending')}
          className="bg-white dark:bg-[#122448] hover:bg-gray-50 dark:hover:bg-slate-800/60 p-3.5 rounded-2xl border border-gray-100 dark:border-slate-800 flex items-center gap-3 text-left transition cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
              Pending Queue
            </p>
            <p className="text-[10px] text-gray-400 dark:text-slate-400 truncate">
              {stats.pending} awaiting reply
            </p>
          </div>
        </button>
      </div>

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#122448] w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 text-xs text-gray-800 dark:text-white">
            <div className="flex justify-between items-center border-b pb-3 border-gray-100 dark:border-slate-700">
              <h3 className="font-extrabold uppercase">Reservation {viewItem.code}</h3>
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Customer:</span>
                <span className="font-bold text-right">{viewItem.customer_name}</span>
              </div>
              {viewItem.customer_phone && (
                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">Phone:</span>
                  <span className="font-bold text-right">{viewItem.customer_phone}</span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Restaurant:</span>
                <span className="font-bold text-right">{viewItem.restaurant_name}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Table:</span>
                <span className="font-bold text-right">{viewItem.table_label}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Date &amp; Time:</span>
                <span className="font-bold text-right">
                  {formatDisplayDate(viewItem.reservation_date)} •{' '}
                  {formatDisplayTime(viewItem.reservation_time)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-gray-400">Guests:</span>
                <span className="font-bold text-right">{viewItem.guest_count} Persons</span>
              </div>
              {viewItem.special_request && (
                <div className="pt-2 border-t border-gray-100 dark:border-slate-700">
                  <span className="text-gray-400 block mb-1">Special Request:</span>
                  <p className="text-gray-700 dark:text-slate-200">{viewItem.special_request}</p>
                </div>
              )}
              <div className="flex justify-between items-center gap-4 pt-1">
                <span className="text-gray-400">Update Status:</span>
                <select
                  disabled={saving}
                  value={viewItem.status}
                  onChange={(e) => {
                    const next = e.target.value;
                    handleQuickStatusChange(viewItem, next);
                    setViewItem({ ...viewItem, status: next });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-[#0b1d3a] border border-gray-200 dark:border-slate-700 text-xs font-bold outline-none cursor-pointer"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewItem(null)}
                className="px-4 py-2 bg-gray-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#122448] w-full max-w-md rounded-3xl shadow-2xl p-6 space-y-4 text-xs text-gray-800 dark:text-white">
            <div className="flex justify-between items-center border-b pb-3 border-gray-100 dark:border-slate-700">
              <h3 className="font-extrabold uppercase">
                {editingItem ? `Edit ${editingItem.code}` : 'New Reservation'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="font-bold block mb-1">CUSTOMER NAME</label>
                <input
                  type="text"
                  required
                  value={formData.customer_name}
                  onChange={(e) =>
                    setFormData({ ...formData, customer_name: e.target.value })
                  }
                  className={FIELD}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold block mb-1">PHONE (OPTIONAL)</label>
                  <input
                    type="text"
                    value={formData.customer_phone}
                    onChange={(e) =>
                      setFormData({ ...formData, customer_phone: e.target.value })
                    }
                    placeholder="+251 9..."
                    className={FIELD}
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">TABLE</label>
                  <select
                    required
                    value={formData.table_id}
                    onChange={(e) =>
                      setFormData({ ...formData, table_id: e.target.value })
                    }
                    className={FIELD}
                  >
                    <option value="">Select a table</option>
                    {tableOptions.map((tbl) => (
                      <option key={tbl.id} value={tbl.id}>
                        {tbl.label} ({tbl.capacity} seats)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold block mb-1">DATE</label>
                  <input
                    type="date"
                    required
                    value={formData.reservation_date}
                    onChange={(e) =>
                      setFormData({ ...formData, reservation_date: e.target.value })
                    }
                    className={FIELD}
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">TIME</label>
                  <input
                    type="time"
                    required
                    value={formData.reservation_time}
                    onChange={(e) =>
                      setFormData({ ...formData, reservation_time: e.target.value })
                    }
                    className={FIELD}
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">GUESTS</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={formData.guest_count}
                    onChange={(e) =>
                      setFormData({ ...formData, guest_count: e.target.value })
                    }
                    className={FIELD}
                  />
                </div>
              </div>

              <div>
                <label className="font-bold block mb-1">STATUS</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className={FIELD}
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold block mb-1">SPECIAL REQUEST (OPTIONAL)</label>
                <input
                  type="text"
                  maxLength={255}
                  value={formData.special_request}
                  onChange={(e) =>
                    setFormData({ ...formData, special_request: e.target.value })
                  }
                  placeholder="Window seat, birthday setup, high chair..."
                  className={FIELD}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-gray-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer text-gray-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



