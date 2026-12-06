import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Store,
  CheckCircle2,
  PauseCircle,
  MapPin,
  Search,
  LayoutGrid,
  List,
  Plus,
  Heart,
  Star,
  Clock,
  Eye,
  Pencil,
  Settings as SettingsIcon,
  Trash2,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  X,
  Phone,
  Mail,
  Building2,
  Utensils,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const PAGE_SIZE = 3;

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=80';

const DEFAULT_CARD_IMAGES = [
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
];

const normalizeMobile = (raw = '') => String(raw).trim().replace(/[\s()-]/g, '');

const isValidMobile = (raw = '') => {
  const cleaned = normalizeMobile(raw);
  if (!cleaned) return true;
  // Mobile-only check: Ethiopian mobile (09/07/+2519/+2517/2519/2517) or general mobile (7-15 digits, optional leading +)
  return /^(?:\+?251|0)?[79]\d{8}$/.test(cleaned) || /^\+?[1-9]\d{6,14}$/.test(cleaned);
};

const pickNum = (obj, keys, fallback = 0) => {
  if (!obj || typeof obj !== 'object') return fallback;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') {
      const n = Number(obj[k]);
      if (Number.isFinite(n)) return n;
    }
  }
  return fallback;
};

const pickStr = (obj, keys, fallback = '') => {
  if (!obj || typeof obj !== 'object') return fallback;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') {
      return String(obj[k]).trim();
    }
  }
  return fallback;
};

const formatReviews = (count) => {
  const n = Number(count || 0);
  if (!n) return '0 reviews';
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k reviews`;
  return `${n} reviews`;
};

const normalizeRestaurant = (raw, idx = 0) => {
  const statusRaw = pickStr(raw, ['status', 'state'], 'active').toLowerCase();
  const isActive = statusRaw === 'active' || raw?.is_active === 1 || raw?.is_active === true;
  const city = pickStr(raw, ['city', 'town'], '');
  const area = pickStr(raw, ['area', 'district', 'subcity', 'address', 'location_label'], '');
  const locationText =
    area && city && !area.toLowerCase().includes(city.toLowerCase())
      ? `${area}, ${city}`
      : area || city || pickStr(raw, ['location'], 'Main Location');

  const avgPrep = pickNum(
    raw,
    ['prepTime', 'prep_time', 'avgPrepTime', 'avg_prep_time', 'deliveryTime', 'delivery_time'],
    30
  );

  return {
    id: raw?.id ?? raw?.restaurant_id ?? `rest-${idx}`,
    name: pickStr(raw, ['name', 'restaurant_name', 'title'], `Restaurant ${idx + 1}`),
    city: city || locationText.split(',').pop()?.trim() || 'General',
    area,
    location: locationText,
    address: pickStr(raw, ['address', 'street_address'], locationText),
    phone: pickStr(raw, ['phone', 'phone_number', 'contact_phone'], ''),
    email: pickStr(raw, ['email', 'contact_email'], ''),
    cuisine: pickStr(raw, ['cuisine', 'cuisine_type', 'category'], 'Restaurant'),
    branches: Math.max(1, pickNum(raw, ['branches', 'branch_count', 'branchesCount'], 1)),
    rating: Number(pickNum(raw, ['rating', 'avg_rating', 'average_rating'], 4.5).toFixed(1)),
    reviewsCount: pickNum(raw, ['reviewsCount', 'reviews_count', 'review_count', 'reviews'], 0),
    prepTime: avgPrep,
    status: isActive ? 'active' : 'inactive',
    image:
      pickStr(raw, ['image', 'image_url', 'banner_url', 'cover_image', 'photo'], '') ||
      DEFAULT_CARD_IMAGES[idx % DEFAULT_CARD_IMAGES.length],
    favorite: Boolean(raw?.favorite ?? raw?.is_favorite ?? false),
    description: pickStr(raw, ['description', 'notes'], ''),
  };
};

function Sparkline({ color = '#3b82f6', trend = 'up' }) {
  const d =
    trend === 'down'
      ? 'M2 18 L18 15 L34 19 L52 10 L68 14 L86 22 L98 25'
      : 'M2 24 L18 19 L34 21 L52 13 L68 15 L86 7 L98 4';
  return (
    <svg viewBox="0 0 100 28" className="w-24 h-7 shrink-0 overflow-visible">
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

function BrandBadge({ kind = 'chef', className = 'w-11 h-11' }) {
  if (kind === 'utensils') {
    return (
      <div
        className={`${className} rounded-full bg-gradient-to-br from-amber-400 to-orange-600 text-white flex items-center justify-center shadow-md ring-2 ring-white shrink-0`}
      >
        <Utensils size={18} />
      </div>
    );
  }
  if (kind === 'crown') {
    return (
      <div
        className={`${className} rounded-full bg-gradient-to-br from-orange-400 to-amber-600 text-white flex items-center justify-center shadow-md ring-2 ring-white shrink-0`}
      >
        <Store size={18} />
      </div>
    );
  }
  return (
    <div
      className={`${className} rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-md ring-2 ring-white shrink-0`}
    >
      <Building2 size={18} />
    </div>
  );
}

const EMPTY_FORM = {
  name: '',
  city: '',
  area: '',
  address: '',
  phone: '',
  email: '',
  cuisine: 'Multi-Cuisine',
  branches: 1,
  prepTime: 30,
  status: 'active',
  image: DEFAULT_CARD_IMAGES[0],
  description: '',
};

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadingView, setLoadingView] = useState(false);
  const [error, setError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [toast, setToast] = useState('');

  // Filters & view state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cityFilter, setCityFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [viewTarget, setViewTarget] = useState(null);
  const [manageTarget, setManageTarget] = useState(null);

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const fetchRestaurants = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/restaurants`, {
        headers: getHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Failed to load restaurants (${res.status})`);
      }

      const listRaw = Array.isArray(json)
        ? json
        : Array.isArray(json.data)
          ? json.data
          : Array.isArray(json.restaurants)
            ? json.restaurants
            : Array.isArray(json.data?.restaurants)
              ? json.data.restaurants
              : [];

      setRestaurants(listRaw.map((item, idx) => normalizeRestaurant(item, idx)));
      setSummary(json.summary || json.stats || json.data?.summary || null);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to fetch restaurants from database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const cities = useMemo(() => {
    const set = new Set();
    restaurants.forEach((r) => {
      if (r.city) set.add(r.city);
    });
    return Array.from(set).sort();
  }, [restaurants]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (cityFilter !== 'all' && r.city.toLowerCase() !== cityFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q)
      );
    });
  }, [restaurants, search, statusFilter, cityFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, cityFilter, viewMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const totalCount = pickNum(summary, ['total', 'totalRestaurants', 'total_restaurants'], restaurants.length);
  const activeCount = pickNum(
    summary,
    ['active', 'activeRestaurants', 'active_restaurants'],
    restaurants.filter((r) => r.status === 'active').length
  );
  const inactiveCount = pickNum(
    summary,
    ['inactive', 'inactiveRestaurants', 'inactive_restaurants'],
    restaurants.filter((r) => r.status !== 'active').length
  );
  const branchesCount = pickNum(
    summary,
    ['branches', 'totalBranches', 'total_branches'],
    restaurants.reduce((acc, r) => acc + Number(r.branches || 1), 0)
  );

  const openAdd = () => {
    setEditingId(null);
    setPhoneError('');
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (rest) => {
    setEditingId(rest.id);
    setPhoneError('');
    setForm({
      name: rest.name,
      city: rest.city,
      area: rest.area || rest.location,
      address: rest.address || rest.location,
      phone: rest.phone || '',
      email: rest.email || '',
      cuisine: rest.cuisine || 'Multi-Cuisine',
      branches: rest.branches || 1,
      prepTime: rest.prepTime || 30,
      status: rest.status || 'active',
      image: rest.image || DEFAULT_CARD_IMAGES[0],
      description: rest.description || '',
    });
    setFormOpen(true);
  };

  const handleOpenView = async (rest) => {
    setViewTarget(rest);
    setLoadingView(true);
    try {
      const res = await fetch(`${API_BASE}/restaurants/${rest.id}`, {
        headers: getHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      const rawItem = json?.data || json?.restaurant || (json?.id ? json : null);
      if (res.ok && rawItem) {
        const normalized = normalizeRestaurant(rawItem);
        setViewTarget(normalized);
        setRestaurants((prev) =>
          prev.map((item) => (item.id === normalized.id ? normalized : item))
        );
      }
    } catch {
      // Keep displayed item if single-item fetch fails
    } finally {
      setLoadingView(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    const cleanedPhone = normalizeMobile(form.phone);
    if (cleanedPhone && !isValidMobile(cleanedPhone)) {
      setPhoneError('Only valid mobile numbers are allowed (e.g., 09XXXXXXXX or 07XXXXXXXX).');
      return;
    }
    setPhoneError('');
    setSaving(true);
    setError('');

    const payload = {
      name: form.name.trim(),
      city: form.city.trim() || 'General',
      area: form.area.trim(),
      location:
        form.area.trim() && form.city.trim()
          ? `${form.area.trim()}, ${form.city.trim()}`
          : form.area.trim() || form.city.trim() || form.address.trim(),
      address: form.address.trim() || form.area.trim(),
      phone: cleanedPhone,
      email: form.email.trim(),
      cuisine: form.cuisine.trim() || 'Restaurant',
      branches: Math.max(1, Number(form.branches) || 1),
      prep_time: Math.max(5, Number(form.prepTime) || 30),
      prepTime: Math.max(5, Number(form.prepTime) || 30),
      status: form.status,
      is_active: form.status === 'active' ? 1 : 0,
      image_url: form.image.trim() || DEFAULT_CARD_IMAGES[0],
      image: form.image.trim() || DEFAULT_CARD_IMAGES[0],
      description: form.description.trim(),
    };

    try {
      const url = editingId ? `${API_BASE}/restaurants/${editingId}` : `${API_BASE}/restaurants`;
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Failed to save restaurant (${res.status})`);
      }

      setFormOpen(false);
      await fetchRestaurants(true);
      showNotice(editingId ? 'Restaurant updated in database.' : 'Restaurant added to database.');
    } catch (err) {
      setError(err.message || 'Could not save restaurant.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (rest) => {
    const confirmed = window.confirm(`Delete "${rest.name}" from the database?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE}/restaurants/${rest.id}`, {
        method: 'DELETE',
        headers: getHeaders(),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.message || `Failed to delete restaurant (${res.status})`);
      }
      if (viewTarget?.id === rest.id) setViewTarget(null);
      if (manageTarget?.id === rest.id) setManageTarget(null);
      await fetchRestaurants(true);
      showNotice(`"${rest.name}" removed.`);
    } catch (err) {
      setError(err.message || 'Could not delete restaurant.');
    }
  };

  const handleToggleFavorite = async (rest) => {
    const nextFav = !rest.favorite;
    setRestaurants((prev) =>
      prev.map((item) => (item.id === rest.id ? { ...item, favorite: nextFav } : item))
    );
    try {
      await fetch(`${API_BASE}/restaurants/${rest.id}/favorite`, {
        method: 'PATCH',
        headers: getHeaders(),
        body: JSON.stringify({ favorite: nextFav, is_favorite: nextFav }),
      });
    } catch {
      // Keep optimistic state
    }
  };

  const handleUpdateStatus = async (rest, nextStatus) => {
    try {
      const res = await fetch(`${API_BASE}/restaurants/${rest.id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          ...rest,
          status: nextStatus,
          is_active: nextStatus === 'active' ? 1 : 0,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        const updated = json?.data ? normalizeRestaurant(json.data) : { ...rest, status: nextStatus };
        if (manageTarget?.id === rest.id) setManageTarget(updated);
        if (viewTarget?.id === rest.id) setViewTarget(updated);
        await fetchRestaurants(true);
        showNotice(`"${rest.name}" set to ${nextStatus}.`);
      } else {
        setError(json.message || 'Could not update status.');
      }
    } catch (err) {
      setError(err.message || 'Could not update status.');
    }
  };

  const kpiCards = [
    {
      label: 'Total Restaurants',
      value: totalCount,
      delta: '+1',
      up: true,
      icon: Store,
      iconBg: 'bg-blue-600 text-white',
      cardBg: 'from-blue-50/90 via-indigo-50/60 to-white border-blue-100',
      deltaColor: 'text-blue-600',
      lineColor: '#3b82f6',
      trend: 'up',
    },
    {
      label: 'Active Restaurants',
      value: activeCount,
      delta: '+0',
      up: true,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500 text-white',
      cardBg: 'from-emerald-50/90 via-teal-50/50 to-white border-emerald-100',
      deltaColor: 'text-emerald-600',
      lineColor: '#10b981',
      trend: 'up',
    },
    {
      label: 'Inactive Restaurants',
      value: inactiveCount,
      delta: '-1',
      up: false,
      icon: PauseCircle,
      iconBg: 'bg-orange-500 text-white',
      cardBg: 'from-orange-50/90 via-rose-50/50 to-white border-orange-100',
      deltaColor: 'text-rose-500',
      lineColor: '#f43f5e',
      trend: 'down',
    },
    {
      label: 'Total Branches',
      value: branchesCount,
      delta: '+1',
      up: true,
      icon: MapPin,
      iconBg: 'bg-purple-600 text-white',
      cardBg: 'from-purple-50/90 via-violet-50/50 to-white border-purple-100',
      deltaColor: 'text-purple-600',
      lineColor: '#8b5cf6',
      trend: 'up',
    },
  ];

  const showingStart = filtered.length === 0 ? 0 : startIdx + 1;
  const showingEnd = Math.min(filtered.length, startIdx + pageItems.length);

  return (
    <div className="min-h-screen bg-[#eef2f8] text-slate-900 p-4 sm:p-6 space-y-5">
      {/* Hero Banner */}
      <div className="relative h-36 sm:h-40 rounded-2xl overflow-hidden shadow-md border border-blue-900/20">
        <img
          src={DEFAULT_BANNER}
          alt="Restaurants Management banner"
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(13,47,122,0.94) 0%, rgba(21,74,173,0.78) 46%, rgba(15,23,42,0.25) 100%)',
          }}
        />
        <div className="relative z-10 h-full px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/30 border border-white/25 backdrop-blur-xs flex items-center justify-center text-white shrink-0">
              <Store size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Restaurants Management
              </h1>
              <p className="text-xs sm:text-sm text-blue-100/90 mt-0.5">
                Manage your restaurants and branches efficiently.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchRestaurants()}
            title="Sync with database"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 backdrop-blur-xs transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold shadow-sm flex items-center justify-between">
          <span>{toast}</span>
          <button type="button" onClick={() => setToast('')} className="cursor-pointer">
            <X size={14} />
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => fetchRestaurants()}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-bold cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className={`rounded-2xl bg-gradient-to-br ${k.cardBg} border p-4 shadow-xs flex items-center justify-between gap-3`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl ${k.iconBg} flex items-center justify-center shadow-sm shrink-0`}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-600 truncate">{k.label}</p>
                  <p className="text-2xl font-black text-slate-900 leading-tight mt-0.5">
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

      {/* Filter & Toolbar Row */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-3 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            size={16}
            className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search restaurants by name or location..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200/80 focus:bg-white focus:border-blue-500 outline-none text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter by city"
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/70">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <List size={15} />
            </button>
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer"
          >
            <Plus size={16} />
            <span>Add Restaurant</span>
          </button>
        </div>
      </div>

      {/* Restaurants Content */}
      {loading && restaurants.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : pageItems.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">No restaurants found</p>
          <p className="text-xs text-slate-500">
            {restaurants.length === 0
              ? 'Add your first restaurant to store it in the database.'
              : 'Try adjusting your search or filter selections.'}
          </p>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
          >
            <Plus size={14} /> Add Restaurant
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {pageItems.map((rest, idx) => {
            const isActive = rest.status === 'active';
            const badgeKind = idx % 3 === 1 ? 'utensils' : idx % 3 === 2 ? 'crown' : 'chef';

            return (
              <div
                key={rest.id}
                className="rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className="relative h-44 w-full bg-slate-900">
                  <img
                    src={rest.image}
                    alt={rest.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />

                  <span
                    className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${
                      isActive ? 'bg-emerald-500 text-white' : 'bg-slate-600/90 text-white'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    {isActive ? 'Active' : 'Inactive'}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleFavorite(rest)}
                    aria-label={rest.favorite ? 'Remove favorite' : 'Add favorite'}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
                  >
                    <Heart
                      size={15}
                      className={rest.favorite ? 'fill-rose-500 text-rose-500' : 'text-white'}
                    />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start gap-3">
                      <div className="-mt-9 z-10">
                        <BrandBadge kind={badgeKind} className="w-12 h-12" />
                      </div>
                      <div className="min-w-0 pt-0.5">
                        <h2 className="text-base font-extrabold text-slate-900 truncate">
                          {rest.name}
                        </h2>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin size={12} className="text-blue-600 shrink-0" />
                          <span className="truncate">{rest.location}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-600 mt-3.5 pb-3.5 border-b border-slate-100">
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                        <Star size={13} className="fill-amber-400 text-amber-400" />
                        {rest.rating}
                        <span className="font-normal text-slate-400">
                          ({formatReviews(rest.reviewsCount)})
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock size={13} className="text-slate-400" />
                        {rest.prepTime} min
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenView(rest)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>View</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(rest)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition cursor-pointer"
                    >
                      <Pencil size={13} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setManageTarget(rest)}
                      className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold transition cursor-pointer"
                    >
                      <SettingsIcon size={13} />
                      <span>Manage</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(rest)}
                      aria-label={`Delete ${rest.name}`}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto shadow-xs">
          <table className="w-full text-xs sm:text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 border-b border-slate-100 bg-slate-50/60">
                <th className="py-3 px-4 font-semibold">Restaurant</th>
                <th className="py-3 px-4 font-semibold">Location</th>
                <th className="py-3 px-4 font-semibold">Mobile</th>
                <th className="py-3 px-4 font-semibold">Rating</th>
                <th className="py-3 px-4 font-semibold">Prep Time</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pageItems.map((rest) => {
                const isActive = rest.status === 'active';
                return (
                  <tr key={rest.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{rest.name}</td>
                    <td className="py-3 px-4 text-slate-600">{rest.location}</td>
                    <td className="py-3 px-4 text-slate-600">{rest.phone || '—'}</td>
                    <td className="py-3 px-4 text-slate-700">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star size={13} className="fill-amber-400 text-amber-400" />
                        {rest.rating} ({formatReviews(rest.reviewsCount)})
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{rest.prepTime} min</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenView(rest)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        <Eye size={13} />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(rest)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer"
                      >
                        <Pencil size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setManageTarget(rest)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold cursor-pointer"
                      >
                        <SettingsIcon size={13} />
                        <span>Manage</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(rest)}
                        aria-label={`Delete ${rest.name}`}
                        className="inline-flex items-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer / Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="text-xs text-slate-500 font-medium">
          Showing {showingStart}–{showingEnd} of {filtered.length} restaurants
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-40 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft size={14} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer ${
                n === safePage
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {n}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 disabled:opacity-40 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
          >
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-5 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-slate-900">
                {editingId ? 'Edit Restaurant' : 'Add Restaurant'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Restaurant Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Bella Restaurant"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="e.g., Addis Ababa"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sub-city / Area
                  </label>
                  <input
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm((f) => ({ ...f, area: e.target.value }))}
                    placeholder="e.g., Bole"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(e) => {
                      const nextVal = e.target.value.replace(/[^\d+\s()-]/g, '');
                      setForm((f) => ({ ...f, phone: nextVal }));
                      if (phoneError && isValidMobile(nextVal)) {
                        setPhoneError('');
                      }
                    }}
                    placeholder="09XXXXXXXX or 07XXXXXXXX"
                    className={`w-full px-3.5 py-2 rounded-xl bg-slate-50 border outline-none transition ${
                      phoneError
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:bg-white focus:border-blue-500'
                    }`}
                  />
                  {phoneError && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">{phoneError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="contact@restaurant.com"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Branches
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.branches}
                    onChange={(e) => setForm((f) => ({ ...f, branches: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Prep Time (min)
                  </label>
                  <input
                    type="number"
                    min="5"
                    value={form.prepTime}
                    onChange={(e) => setForm((f) => ({ ...f, prepTime: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none cursor-pointer"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Image URL
                </label>
                <input
                  type="url"
                  value={form.image}
                  onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-60 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Restaurant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal (Live DB Status) */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full overflow-hidden shadow-xl">
            <img
              src={viewTarget.image}
              alt={viewTarget.name}
              className="w-full h-44 object-cover"
            />
            <div className="p-5 space-y-3 text-xs sm:text-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">{viewTarget.name}</h2>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin size={13} className="text-blue-600" />
                    <span>{viewTarget.location}</span>
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    viewTarget.status === 'active'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {loadingView
                    ? 'Syncing...'
                    : viewTarget.status === 'active'
                      ? 'Active'
                      : 'Inactive'}
                </span>
              </div>

              {viewTarget.description && (
                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
                  {viewTarget.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700">
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-slate-400 block">Branches</span>
                  <span className="font-bold">{viewTarget.branches}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <span className="text-slate-400 block">Prep Time</span>
                  <span className="font-bold">{viewTarget.prepTime} min</span>
                </div>
                {viewTarget.phone && (
                  <div className="p-2.5 rounded-xl bg-slate-50 flex items-center gap-1.5">
                    <Phone size={13} className="text-slate-400 shrink-0" />
                    <span className="font-semibold truncate">{viewTarget.phone}</span>
                  </div>
                )}
                {viewTarget.email && (
                  <div className="p-2.5 rounded-xl bg-slate-50 flex items-center gap-1.5">
                    <Mail size={13} className="text-slate-400 shrink-0" />
                    <span className="font-semibold truncate">{viewTarget.email}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setViewTarget(null)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Modal */}
      {manageTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Manage {manageTarget.name}
                </h2>
                <p className="text-xs text-slate-500">{manageTarget.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setManageTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-700">Operational Status</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(manageTarget, 'active')}
                  className={`flex-1 py-2 rounded-xl font-bold border cursor-pointer ${
                    manageTarget.status === 'active'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Set Active
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(manageTarget, 'inactive')}
                  className={`flex-1 py-2 rounded-xl font-bold border cursor-pointer ${
                    manageTarget.status !== 'active'
                      ? 'bg-slate-700 text-white border-slate-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Set Inactive
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = manageTarget;
                  setManageTarget(null);
                  openEdit(target);
                }}
                className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold cursor-pointer"
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={() => setManageTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}