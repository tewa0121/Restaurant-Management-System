// frontend/src/pages/CustomerManagement.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import {
  Users,
  User,
  UserCheck,
  Crown,
  Sparkles,
  Search,
  Plus,
  LayoutGrid,
  List,
  Download,
  Phone,
  Mail,
  MapPin,
  BarChart3,
  Eye,
  Edit3,
  Trash2,
  X,
  Gift,
  RefreshCw,
} from 'lucide-react';

const API_BASE = 'http://localhost:5000/api/customers';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  location: '',
  segment: 'Regular',
  status: 'active',
  loyaltyPoints: 0,
};

function extractList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.customers)) return payload.data.customers;
  if (Array.isArray(payload?.data?.rows)) return payload.data.rows;
  if (Array.isArray(payload?.customers)) return payload.customers;
  return [];
}

function getDisplayName(c) {
  return (
    c.fullName ||
    c.full_name ||
    c.name ||
    `${c.firstName || c.first_name || ''} ${c.lastName || c.last_name || ''}`.trim() ||
    'Customer'
  );
}

function getInitials(name) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'CU'
  );
}

function getPoints(c) {
  return Number(c.loyaltyPoints ?? c.loyalty_points ?? c.points ?? 0) || 0;
}

function classifyCustomer(c) {
  const pts = getPoints(c);
  const rawStatus = String(c.status || '').toLowerCase().trim();
  const rawSegment = String(c.segment || c.tier || c.customer_type || '')
    .toLowerCase()
    .trim();
  const flagVip = Boolean(c.is_vip ?? c.isVip ?? c.vip);

  if (
    rawStatus === 'inactive' ||
    rawStatus === 'disabled' ||
    rawStatus === 'blocked' ||
    c.is_active === false ||
    c.active === false
  ) {
    return {
      key: 'inactive',
      label: 'Inactive',
      cls: 'bg-rose-100 text-rose-700 border-rose-200',
    };
  }

  if (
    flagVip ||
    rawStatus === 'vip' ||
    rawSegment === 'vip' ||
    rawSegment.includes('vip') ||
    pts >= 500
  ) {
    return {
      key: 'vip',
      label: 'VIP',
      cls: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    };
  }

  return {
    key: 'active',
    label: 'Active',
    cls: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  };
}

function formatJoinDate(c) {
  const raw = c.joinDate || c.join_date || c.createdAt || c.created_at;
  if (!raw) return '—';
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return String(raw).slice(0, 10);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [allCustomers, setAllCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [segmentFilter, setSegmentFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [toast, setToast] = useState(null);

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem('token');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  }, []);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  }, []);

  const fetchAllCustomers = useCallback(async () => {
    try {
      const res = await axios.get(API_BASE, {
        ...getHeaders(),
        params: { limit: 1000, page: 1 },
      });
      const list = extractList(res.data);
      setAllCustomers(list);
      return list;
    } catch {
      return [];
    }
  }, [getHeaders]);

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const [filteredRes, fullList] = await Promise.all([
        axios.get(API_BASE, {
          ...getHeaders(),
          params: {
            search: search.trim() || undefined,
            limit: 1000,
            page: 1,
          },
        }),
        fetchAllCustomers(),
      ]);

      const list = extractList(filteredRes.data);
      setCustomers(list);
      if (!search.trim() && list.length > 0 && fullList.length === 0) {
        setAllCustomers(list);
      }
    } catch (err) {
      notify(
        'error',
        err.response?.data?.message || err.message || 'Error loading customers'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchAllCustomers, getHeaders, notify, search]);

  useEffect(() => {
    const timer = setTimeout(fetchCustomers, 250);
    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  const sourceForInsights = allCustomers.length > 0 ? allCustomers : customers;

  const cities = useMemo(() => {
    const set = new Set();
    for (const c of sourceForInsights) {
      const loc = c.location || c.city || c.address;
      if (loc) set.add(String(loc).trim());
    }
    return [...set];
  }, [sourceForInsights]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      const badge = classifyCustomer(c);
      const loc = String(c.location || c.city || c.address || '').trim();
      const seg = String(c.segment || c.tier || badge.label).toLowerCase();

      if (statusFilter !== 'all' && badge.key !== statusFilter) {
        return false;
      }
      if (segmentFilter !== 'all' && !seg.includes(segmentFilter)) {
        return false;
      }
      if (cityFilter !== 'all' && loc.toLowerCase() !== cityFilter.toLowerCase()) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [getDisplayName(c), c.email, c.phone, loc, badge.label]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, statusFilter, segmentFilter, cityFilter, search]);

  const metrics = useMemo(() => {
    const total = sourceForInsights.length;
    let activeOnlyCount = 0;
    let vipCount = 0;
    let inactiveCount = 0;

    for (const c of sourceForInsights) {
      const badge = classifyCustomer(c);
      if (badge.key === 'vip') {
        vipCount += 1;
      } else if (badge.key === 'inactive') {
        inactiveCount += 1;
      } else {
        activeOnlyCount += 1;
      }
    }

    const activeTotalForPct = activeOnlyCount + vipCount;
    const activePct = total ? Math.round((activeTotalForPct / total) * 100) : 0;
    const vipPct = total ? Math.round((vipCount / total) * 100) : 0;
    const inactivePct = total ? Math.max(0, 100 - activePct - vipPct) : 0;

    return {
      total,
      activeCount: activeTotalForPct,
      vipCount,
      inactiveCount,
      newThisMonth: total,
      activePct,
      vipPct,
      inactivePct,
    };
  }, [sourceForInsights]);

  const topCustomers = useMemo(() => {
    return [...sourceForInsights]
      .sort((a, b) => {
        const ptDiff = getPoints(b) - getPoints(a);
        if (ptDiff !== 0) return ptDiff;
        const vipDiff =
          (classifyCustomer(b).key === 'vip' ? 1 : 0) -
          (classifyCustomer(a).key === 'vip' ? 1 : 0);
        return vipDiff;
      })
      .slice(0, 3);
  }, [sourceForInsights]);

  const handleOpenModal = (customer = null) => {
    if (customer) {
      const badge = classifyCustomer(customer);
      setEditItem(customer);
      setFormData({
        firstName: customer.firstName || customer.first_name || '',
        lastName: customer.lastName || customer.last_name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        location: customer.location || customer.city || '',
        segment: customer.segment || (badge.key === 'vip' ? 'VIP' : 'Regular'),
        status: customer.status || (badge.key === 'inactive' ? 'inactive' : 'active'),
        loyaltyPoints: getPoints(customer),
      });
    } else {
      setEditItem(null);
      setFormData(INITIAL_FORM);
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...formData,
      loyaltyPoints: Number(formData.loyaltyPoints) || 0,
    };

    try {
      if (editItem) {
        const res = await axios.put(
          `${API_BASE}/${editItem.id}`,
          payload,
          getHeaders()
        );
        const updated = res.data?.data;
        if (updated?.id) {
          setCustomers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
          setAllCustomers((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }
        notify('success', 'Customer updated.');
      } else {
        const res = await axios.post(API_BASE, payload, getHeaders());
        const created = res.data?.data;
        if (created?.id) {
          setCustomers((prev) => [created, ...prev]);
          setAllCustomers((prev) => [created, ...prev]);
        }
        notify('success', 'Customer added.');
      }
      setModalOpen(false);
      await fetchCustomers();
    } catch (err) {
      notify(
        'error',
        err.response?.data?.message || 'Failed to save customer'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const prevList = customers;
    const prevAll = allCustomers;
    setCustomers((prev) => prev.filter((item) => item.id !== id));
    setAllCustomers((prev) => prev.filter((item) => item.id !== id));

    try {
      await axios.delete(`${API_BASE}/${id}`, getHeaders());
      notify('success', 'Customer deleted.');
      await fetchCustomers();
    } catch (err) {
      setCustomers(prevList);
      setAllCustomers(prevAll);
      notify(
        'error',
        err.response?.data?.message || 'Failed to delete customer'
      );
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'Location',
      'Status',
      'Loyalty Points',
    ];
    const rows = filteredCustomers.map((c) => [
      c.id,
      `"${getDisplayName(c).replace(/"/g, '""')}"`,
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.phone || '').replace(/"/g, '""')}"`,
      `"${(c.location || c.city || '').replace(/"/g, '""')}"`,
      classifyCustomer(c).label,
      getPoints(c),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const donutStyle = {
    background: `conic-gradient(
      #10b981 0% ${metrics.activePct}%,
      #3b82f6 ${metrics.activePct}% ${metrics.activePct + metrics.vipPct}%,
      #f59e0b ${metrics.activePct + metrics.vipPct}% 100%
    )`,
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans text-slate-800">
      <main className="mx-auto max-w-[1440px] space-y-2.5 p-2.5 md:p-3.5">
        {toast && (
          <div
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              toast.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#062a78] via-[#0b4bb8] to-[#1d6fe8] px-4 py-3 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight md:text-xl">
                  Customer Management
                </h1>
                <p className="text-xs text-blue-100">
                  Manage your customers and their activities easily.
                </p>
              </div>
            </div>

            <div className="hidden rounded-lg bg-white/10 px-3 py-1.5 text-right backdrop-blur-sm md:block">
              <div className="text-xs font-semibold text-white">
                Happy Customers Grow Your Business
              </div>
              <div className="text-[11px] text-blue-100">
                Real-time loyalty & guest directory
              </div>
            </div>
          </div>
        </section>

        {/* 4 KPI Metric Cards */}
        <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center justify-between rounded-xl border border-blue-200/70 bg-gradient-to-br from-blue-50/70 to-white p-3 shadow-sm">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-white">
                  <Users className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Total Customers
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {metrics.total.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                ↑ Live Directory
              </div>
            </div>
            <svg className="h-9 w-16 text-blue-500" viewBox="0 0 80 44" fill="none">
              <path
                d="M2 34 L18 28 L34 31 L50 18 L66 20 L78 8"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-gradient-to-br from-emerald-50/70 to-white p-3 shadow-sm">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500 text-white">
                  <UserCheck className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Active Customers
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {metrics.activeCount.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                ↑ {metrics.activePct}% active
              </div>
            </div>
            <svg className="h-9 w-16 text-emerald-500" viewBox="0 0 80 44" fill="none">
              <path
                d="M2 36 L16 32 L32 24 L48 26 L64 14 L78 10"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-gradient-to-br from-amber-50/70 to-white p-3 shadow-sm">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-400 text-white">
                  <Crown className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  VIP Customers
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {metrics.vipCount.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-amber-600">
                ↑ {metrics.vipPct}% VIP tier
              </div>
            </div>
            <svg className="h-9 w-16 text-amber-500" viewBox="0 0 80 44" fill="none">
              <path
                d="M2 24 L20 29 L38 19 L56 23 L78 15"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-purple-200/70 bg-gradient-to-br from-purple-50/70 to-white p-3 shadow-sm">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-purple-600 text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  New This Month
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {metrics.newThisMonth.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-purple-600">
                ↑ Synced records
              </div>
            </div>
            <svg className="h-9 w-16 text-purple-500" viewBox="0 0 80 44" fill="none">
              <path
                d="M2 32 L18 22 L34 26 L52 15 L68 18 L78 7"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </section>

        {/* Search & Filter Bar */}
        <section className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
          <div className="relative min-w-[210px] flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email or phone..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="vip">VIP</option>
              <option value="inactive">Inactive</option>
            </select>

            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Segments</option>
              <option value="vip">VIP</option>
              <option value="regular">Regular</option>
            </select>

            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => fetchCustomers()}
              title="Sync customers"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Customer
            </button>
          </div>
        </section>

        {/* Main Content Grid: Customers Grid/List (8 cols) + Right Insights Rail (4 cols) */}
        <section className="grid grid-cols-1 gap-2.5 xl:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-sm xl:col-span-8">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900">Customers</h2>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('grid')}
                      title="Grid view"
                      className={`rounded-md p-1 ${
                        viewMode === 'grid'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      title="List view"
                      className={`rounded-md p-1 ${
                        viewMode === 'list'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <List className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Loading customer data...
                </div>
              ) : filteredCustomers.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  No customers found.
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-2.5 p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredCustomers.map((c) => {
                    const name = getDisplayName(c);
                    const badge = classifyCustomer(c);
                    const loc = c.location || c.city || '—';

                    return (
                      <div
                        key={c.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/40 p-3 text-xs transition hover:border-blue-300 hover:bg-white"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                                <User className="h-4 w-4" />
                              </span>
                              <div className="min-w-0">
                                <div className="truncate font-semibold text-slate-800">
                                  {name}
                                </div>
                                <div className="text-[11px] font-semibold text-emerald-600">
                                  {getPoints(c)} pts
                                </div>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </div>

                          <div className="mt-2.5 space-y-1 text-[11px] text-slate-600">
                            <div className="flex items-center gap-1.5 truncate">
                              <Phone className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate">{c.phone || '—'}</span>
                            </div>
                            <div className="flex items-center gap-1.5 truncate">
                              <Mail className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate">{c.email || '—'}</span>
                            </div>
                            <div className="flex items-center justify-between gap-1.5 text-[10px] text-slate-500">
                              <span className="flex items-center gap-1 truncate">
                                <MapPin className="h-3 w-3 shrink-0 text-blue-500" />
                                <span className="truncate">{loc}</span>
                              </span>
                              <span>{formatJoinDate(c)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-2.5 flex items-center justify-end gap-1 border-t border-slate-200/70 pt-2">
                          <button
                            type="button"
                            onClick={() => setDetailItem(c)}
                            title="View"
                            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenModal(c)}
                            title="Edit"
                            className="rounded-md p-1 text-blue-600 hover:bg-blue-50"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            title="Delete"
                            className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Customer</th>
                        <th className="px-3 py-2">Email</th>
                        <th className="px-3 py-2">Phone</th>
                        <th className="px-3 py-2">Location</th>
                        <th className="px-3 py-2">Join Date</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCustomers.map((c, idx) => {
                        const name = getDisplayName(c);
                        const badge = classifyCustomer(c);
                        const loc = c.location || c.city || '—';

                        return (
                          <tr
                            key={c.id}
                            className="transition hover:bg-slate-50/80"
                          >
                            <td className="px-3 py-2 font-medium text-slate-500">
                              {idx + 1}
                            </td>
                            <td className="px-3 py-2">
                              <div className="flex items-center gap-2">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-blue-700">
                                  {getInitials(name)}
                                </span>
                                <div>
                                  <div className="font-semibold text-slate-800">
                                    {name}
                                  </div>
                                  <div className="text-[10px] font-medium text-emerald-600">
                                    {getPoints(c)} pts
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {c.email || '—'}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {c.phone || '—'}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {loc}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              {formatJoinDate(c)}
                            </td>
                            <td className="px-3 py-2">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDetailItem(c)}
                                  title="View"
                                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenModal(c)}
                                  title="Edit"
                                  className="rounded-md p-1 text-blue-600 hover:bg-blue-50"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(c.id)}
                                  title="Delete"
                                  className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-3.5 py-2 text-xs text-slate-500">
              <span>
                Showing {filteredCustomers.length} of {sourceForInsights.length} customers
              </span>
              {(statusFilter !== 'all' ||
                segmentFilter !== 'all' ||
                cityFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSegmentFilter('all');
                    setCityFilter('all');
                  }}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Right Rail: Customer Insights + Top Customers + Loyalty Program */}
          <div className="space-y-2.5 xl:col-span-4">
            <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
                <span>Customer Insights</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div
                  className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                  style={donutStyle}
                >
                  <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full bg-white text-center">
                    <span className="text-xs font-bold text-slate-900">
                      {metrics.activePct}%
                    </span>
                    <span className="text-[9px] text-slate-400">Active</span>
                  </div>
                </div>

                <div className="flex-1 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Active
                    </span>
                    <span className="font-bold text-slate-800">
                      {metrics.activePct}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      VIP
                    </span>
                    <span className="font-bold text-slate-800">
                      {metrics.vipPct}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Inactive
                    </span>
                    <span className="font-bold text-slate-800">
                      {metrics.inactivePct}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">
                  Top Customers
                </span>
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className="text-[11px] font-semibold text-blue-600 hover:underline"
                >
                  View All →
                </button>
              </div>

              {topCustomers.length === 0 ? (
                <div className="py-2 text-center text-xs text-slate-400">
                  No customers yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {topCustomers.map((c, idx) => {
                    const name = getDisplayName(c);
                    return (
                      <div
                        key={c.id}
                        className="flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                            <User className="h-3.5 w-3.5" />
                          </span>
                          <div>
                            <div className="font-semibold text-slate-800">
                              {name}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {getPoints(c)} pts
                            </div>
                          </div>
                        </div>
                        <Crown
                          className={`h-3.5 w-3.5 ${
                            idx === 0 ? 'text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-[#062a78] to-[#175cd3] p-3 text-white shadow-sm">
              <div>
                <div className="text-xs font-bold">Loyalty Program</div>
                <p className="mt-0.5 text-[11px] text-blue-100">
                  Reward your loyal customers with exclusive benefits.
                </p>
                <button
                  type="button"
                  onClick={() => setStatusFilter('vip')}
                  className="mt-1.5 inline-flex items-center gap-1 rounded bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-white/25"
                >
                  Learn More →
                </button>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                <Gift className="h-5 w-5" />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Add / Edit Customer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-base font-bold text-slate-900">
                {editItem ? 'Edit Customer' : 'Add New Customer'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Location / City
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder="Injbara"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="vip">VIP</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Loyalty Points
                  </label>
                  <input
                    type="number"
                    value={formData.loyaltyPoints}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        loyaltyPoints: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-1.5 font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting
                    ? 'Saving...'
                    : editItem
                    ? 'Save Changes'
                    : 'Create Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-4 text-slate-800 shadow-2xl">
            <div className="mb-2.5 flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900">
                {getDisplayName(detailItem)}
              </h3>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Email</span>
                <span>{detailItem.email || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Phone</span>
                <span>{detailItem.phone || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Location</span>
                <span>{detailItem.location || detailItem.city || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className="font-semibold">
                  {classifyCustomer(detailItem).label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Loyalty Points</span>
                <span className="font-semibold text-emerald-600">
                  {getPoints(detailItem)} pts
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}