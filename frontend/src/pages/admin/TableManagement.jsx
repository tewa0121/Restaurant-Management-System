// src/pages/admin/TableManagement.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Grid,
  Plus,
  Trash2,
  Edit,
  X,
  Search,
  CheckCircle2,
  Clock,
  Wrench,
  Users,
  MapPin,
  Eye,
  CalendarCheck,
  Settings2,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Upload,
  RefreshCw,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Clean inline table illustration data URL so only a dining table image is used
const DEFAULT_TABLE_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 150" fill="none">
  <rect width="240" height="150" rx="12" fill="#F8FAFC"/>
  <rect x="44" y="54" width="22" height="58" rx="5" fill="#78350F"/>
  <rect x="40" y="48" width="30" height="10" rx="3" fill="#92400E"/>
  <rect x="174" y="54" width="22" height="58" rx="5" fill="#78350F"/>
  <rect x="170" y="48" width="30" height="10" rx="3" fill="#92400E"/>
  <rect x="74" y="64" width="18" height="48" rx="4" fill="#92400E"/>
  <rect x="148" y="64" width="18" height="48" rx="4" fill="#92400E"/>
  <rect x="52" y="76" width="136" height="10" rx="4" fill="#B45309"/>
  <rect x="82" y="86" width="10" height="32" rx="3" fill="#78350F"/>
  <rect x="148" y="86" width="10" height="32" rx="3" fill="#78350F"/>
  <rect x="72" y="115" width="96" height="6" rx="3" fill="#92400E"/>
</svg>
`)}`;

function getToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('accessToken') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('accessToken') ||
    ''
  );
}

function getAuthHeaders(includeJson = true) {
  const token = getToken();
  const headers = {};
  if (includeJson) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function parseApiError(res, fallbackMessage) {
  const body = await res.json().catch(() => ({}));
  if (typeof body?.message === 'string' && body.message.trim()) return body.message;
  if (typeof body?.error === 'string' && body.error.trim()) return body.error;
  if (Array.isArray(body?.errors) && body.errors.length > 0) {
    return body.errors.map((e) => e?.msg || e?.message || e?.field || String(e)).join(', ');
  }
  return `${fallbackMessage} (${res.status})`;
}

// Matches TABLE_STATUSES in services/tableService.js:
// ["available", "reserved", "occupied", "cleaning", "out_of_order"]
function toDbStatus(status) {
  const s = String(status || '').trim().toLowerCase();
  if (s === 'available' || s === 'free') return 'available';
  if (s === 'occupied' || s === 'busy') return 'occupied';
  if (s === 'reserved' || s === 'booked') return 'reserved';
  if (s === 'cleaning') return 'cleaning';
  if (
    s === 'out_of_order' ||
    s === 'out of order' ||
    s === 'out_of_service' ||
    s === 'out of service' ||
    s === 'maintenance' ||
    s === 'disabled'
  ) {
    return 'out_of_order';
  }
  return 'available';
}

function toUiStatus(rawStatus) {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (s === 'available' || s === 'free') return 'Available';
  if (s === 'occupied' || s === 'busy') return 'Occupied';
  if (s === 'reserved' || s === 'booked') return 'Reserved';
  if (s === 'cleaning') return 'Cleaning';
  if (
    s === 'out_of_order' ||
    s === 'out of order' ||
    s === 'out_of_service' ||
    s === 'out of service' ||
    s === 'maintenance' ||
    s === 'disabled'
  ) {
    return 'Out of Service';
  }
  return 'Available';
}

function formatTableLabel(rawNumber, index = 0) {
  const val = String(rawNumber ?? '').trim();
  if (!val) return `Table #${index + 1}`;
  if (/^table\b/i.test(val)) return val;
  return `Table #${val}`;
}

function normalizeTableRow(row, index = 0) {
  const tableNumber = row?.number ?? row?.table_number ?? String(index + 1);
  return {
    id: row?.id ?? row?.table_id ?? `table-${index + 1}`,
    table_number: String(tableNumber),
    name: formatTableLabel(tableNumber, index),
    capacity: Number(row?.capacity ?? 4) || 4,
    location: row?.zone ?? row?.section ?? 'Main Hall',
    shape: row?.shape ?? 'square',
    status: toUiStatus(row?.status),
    waiter_name: row?.waiterName ?? row?.waiter_name ?? null,
    assigned_waiter_id: row?.assignedWaiterId ?? row?.assigned_waiter_id ?? null,
    pos_x: row?.posX ?? row?.pos_x ?? null,
    pos_y: row?.posY ?? row?.pos_y ?? null,
  };
}

export default function TableManagement() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [viewingTable, setViewingTable] = useState(null);
  const [formData, setFormData] = useState({
    table_number: '',
    capacity: 4,
    location: 'Main Hall',
    status: 'Available',
    shape: 'square',
  });

  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('number');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const fetchTables = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') {
        params.set('status', toDbStatus(statusFilter));
      }

      const queryString = params.toString();
      const url = queryString ? `${API_BASE}/tables?${queryString}` : `${API_BASE}/tables`;

      const res = await fetch(url, {
        headers: {
          ...getAuthHeaders(false),
          'Cache-Control': 'no-cache',
        },
        cache: 'no-store',
      });

      if (!res.ok) {
        throw new Error(await parseApiError(res, 'Failed to load tables'));
      }

      const payload = await res.json().catch(() => ({}));
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.tables)
            ? payload.tables
            : [];

      setTables(list.map((row, idx) => normalizeTableRow(row, idx)));
    } catch (err) {
      setError(err?.message || 'Unable to load tables from database.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]);

  const stats = useMemo(() => {
    const total = tables.length;
    const available = tables.filter((t) => t.status === 'Available').length;
    const occupied = tables.filter((t) => t.status === 'Occupied').length;
    const outOfService = tables.filter(
      (t) => t.status !== 'Available' && t.status !== 'Occupied'
    ).length;
    return { total, available, occupied, outOfService };
  }, [tables]);

  const filteredTables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = tables.filter((t) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Out of Service'
          ? t.status !== 'Available' && t.status !== 'Occupied'
          : t.status === statusFilter);

      const matchesQuery =
        !q ||
        String(t.name || '').toLowerCase().includes(q) ||
        String(t.table_number || '').toLowerCase().includes(q) ||
        String(t.location || '').toLowerCase().includes(q) ||
        String(t.status || '').toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'capacity') return Number(b.capacity) - Number(a.capacity);
      if (sortBy === 'status') return String(a.status).localeCompare(String(b.status));
      return String(a.table_number).localeCompare(String(b.table_number), undefined, {
        numeric: true,
      });
    });
  }, [tables, statusFilter, searchQuery, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredTables.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedTables = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTables.slice(start, start + pageSize);
  }, [filteredTables, safePage]);

  const handleOpenAdd = () => {
    setEditingTable(null);
    setError('');
    setFormData({
      table_number: '',
      capacity: 4,
      location: 'Main Hall',
      status: 'Available',
      shape: 'square',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tbl) => {
    setEditingTable(tbl);
    setError('');
    setFormData({
      table_number: tbl.table_number,
      capacity: tbl.capacity,
      location: tbl.location,
      status: tbl.status,
      shape: tbl.shape || 'square',
    });
    setIsModalOpen(true);
  };

  const patchTableStatus = async (tableId, nextUiStatus) => {
    const res = await fetch(`${API_BASE}/tables/${encodeURIComponent(tableId)}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(true),
      body: JSON.stringify({ status: toDbStatus(nextUiStatus) }),
    });

    if (!res.ok) {
      throw new Error(await parseApiError(res, 'Failed to update table status'));
    }
  };

  const handleQuickStatus = async (tbl, nextUiStatus) => {
    setError('');
    const prevTables = tables;
    setTables((prev) =>
      prev.map((t) => (t.id === tbl.id ? { ...t, status: nextUiStatus } : t))
    );

    try {
      await patchTableStatus(tbl.id, nextUiStatus);
      await fetchTables();
    } catch (err) {
      setTables(prevTables);
      setError(err?.message || 'Could not update table status.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const rawNum = String(formData.table_number || '')
      .replace(/^table\s*#?\s*/i, '')
      .trim();
    const numberValue = rawNum || String(tables.length + 1);
    const capacityValue = Math.min(50, Math.max(1, Number(formData.capacity) || 4));
    const zoneValue = String(formData.location || '').trim() || 'Main Hall';
    const shapeValue = ['square', 'round', 'rectangle'].includes(formData.shape)
      ? formData.shape
      : 'square';

    const tablePayload = {
      number: numberValue,
      capacity: capacityValue,
      zone: zoneValue,
      shape: shapeValue,
    };

    try {
      if (editingTable) {
        const res = await fetch(`${API_BASE}/tables/${encodeURIComponent(editingTable.id)}`, {
          method: 'PUT',
          headers: getAuthHeaders(true),
          body: JSON.stringify(tablePayload),
        });

        if (!res.ok) {
          throw new Error(await parseApiError(res, 'Failed to update table'));
        }

        if (toDbStatus(formData.status) !== toDbStatus(editingTable.status)) {
          await patchTableStatus(editingTable.id, formData.status);
        }
      } else {
        const res = await fetch(`${API_BASE}/tables`, {
          method: 'POST',
          headers: getAuthHeaders(true),
          body: JSON.stringify(tablePayload),
        });

        if (!res.ok) {
          throw new Error(await parseApiError(res, 'Failed to create table'));
        }

        const createdBody = await res.json().catch(() => ({}));
        const createdTable = createdBody?.data;
        const desiredStatus = toDbStatus(formData.status);

        if (createdTable?.id && desiredStatus !== 'available') {
          await patchTableStatus(createdTable.id, formData.status);
        }
      }

      setIsModalOpen(false);
      setEditingTable(null);
      setCurrentPage(1);
      await fetchTables();
    } catch (err) {
      setError(err?.message || 'Failed to save table to database.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}?`)) return;
    setError('');
    const prevTables = tables;
    setTables((prev) => prev.filter((t) => t.id !== id));

    try {
      const res = await fetch(`${API_BASE}/tables/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(false),
      });

      if (!res.ok) {
        throw new Error(await parseApiError(res, 'Failed to delete table'));
      }

      await fetchTables();
    } catch (err) {
      setTables(prevTables);
      setError(err?.message || 'Could not delete table from database.');
    }
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto space-y-4 sm:space-y-5 font-sans text-slate-900 bg-[#FFFBF7] p-3.5 sm:p-5 lg:p-6 rounded-2xl">
      {/* Top Banner Header with Top-Right Add Table Button */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-orange-100 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#FF8A2B] to-[#EA580C] text-white flex items-center justify-center shadow-sm shrink-0">
            <Grid className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 truncate">
              Table Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 line-clamp-1 sm:truncate">
              Manage restaurant tables and their status
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="w-full sm:w-auto bg-[#FF7A1A] hover:bg-[#EA580C] text-white px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Add Table</span>
        </button>
      </div>

      {/* API / Validation Error Banner */}
      {error && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-xl text-xs font-semibold border bg-rose-50 text-rose-700 border-rose-200"
        >
          <span className="min-w-0 break-words">{error}</span>
          <button
            type="button"
            onClick={fetchTables}
            className="inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer shrink-0 self-end sm:self-auto"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 xl:gap-5">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-orange-50 text-[#EA580C] flex items-center justify-center shrink-0">
              <Grid className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">Total Tables</p>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums leading-tight">
                {stats.total}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-600 whitespace-nowrap shrink-0">
            ↑ +1
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">Available</p>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums leading-tight">
                {stats.available}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-600 whitespace-nowrap shrink-0">
            ↑ +1
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">Occupied</p>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums leading-tight">
                {stats.occupied}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-400 whitespace-nowrap shrink-0">
            → 0
          </span>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center justify-between shadow-2xs min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">Out of Service</p>
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900 tabular-nums leading-tight">
                {stats.outOfService}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-rose-600 whitespace-nowrap shrink-0">
            ↓ -1
          </span>
        </div>
      </div>

      {/* Filter Pills + Search + Sort Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0">
          {[
            { key: 'All', label: 'All Tables', dot: null },
            { key: 'Available', label: 'Available', dot: 'bg-emerald-500' },
            { key: 'Occupied', label: 'Occupied', dot: 'bg-amber-500' },
            { key: 'Out of Service', label: 'Out of Service', dot: 'bg-rose-500' },
          ].map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.key);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#FF7A1A] text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-slate-200/80 hover:bg-orange-50/60'
                }`}
              >
                {tab.key === 'All' ? (
                  <Grid className="w-3.5 h-3.5" />
                ) : (
                  <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : tab.dot}`} />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <div className="relative w-full sm:w-56 md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search tables..."
              className="w-full pl-8 pr-3 py-2 bg-white border border-slate-200/80 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#FF7A1A]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort tables"
            className="w-full sm:w-auto px-3 py-2 bg-white border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 outline-none focus:border-[#FF7A1A] cursor-pointer"
          >
            <option value="number">Sort by: Number</option>
            <option value="capacity">Sort by: Seats</option>
            <option value="status">Sort by: Status</option>
          </select>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 xl:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-white border border-slate-200/80 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && paginatedTables.length === 0 && (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-8 sm:p-10 text-center text-xs text-slate-500">
          No tables found for the current filter.
        </div>
      )}

      {/* Full-Width 4-Column Table Grid */}
      {!loading && paginatedTables.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 xl:gap-5">
          {paginatedTables.map((tbl) => {
            const isAvailable = tbl.status === 'Available';
            const isOccupied = tbl.status === 'Occupied';
            const isOut = !isAvailable && !isOccupied;

            const badgeClass = isAvailable
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
              : isOccupied
                ? 'bg-amber-50 text-amber-700 border-amber-200/70'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200/70';

            const dotClass = isAvailable
              ? 'bg-emerald-500'
              : isOccupied
                ? 'bg-amber-500'
                : 'bg-indigo-500';

            return (
              <div
                key={tbl.id}
                className="rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 p-3.5 sm:p-4 shadow-2xs transition flex flex-col justify-between gap-3 min-w-0"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border truncate ${badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
                      <span className="truncate">{tbl.status}</span>
                    </span>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(tbl)}
                        title="Edit table"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(tbl.id, tbl.name)}
                        title="Delete table"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="relative aspect-[16/10] w-full rounded-xl bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center p-2">
                    <img
                      src={DEFAULT_TABLE_IMAGE}
                      alt={tbl.name}
                      className="w-full h-full object-contain"
                    />
                    {isOut && (
                      <span className="absolute inset-0 bg-slate-900/35 flex items-center justify-center text-[11px] font-bold text-white px-2 text-center">
                        {tbl.status}
                      </span>
                    )}
                  </div>

                  <div className="text-center space-y-0.5">
                    <h3 className="text-sm font-extrabold text-slate-900 truncate">
                      {tbl.name}
                    </h3>
                    <p className="text-xs text-slate-500 inline-flex items-center justify-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{tbl.capacity} Seats</span>
                    </p>
                    <p className="text-[11px] text-slate-400 inline-flex items-center justify-center gap-1 w-full truncate">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{tbl.location}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setViewingTable(tbl)}
                    className="py-1.5 px-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3 h-3 shrink-0" />
                    <span>View</span>
                  </button>

                  {isAvailable && (
                    <button
                      type="button"
                      onClick={() => handleQuickStatus(tbl, 'Reserved')}
                      className="py-1.5 px-2 rounded-lg bg-[#FF7A1A] hover:bg-[#EA580C] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap"
                    >
                      <CalendarCheck className="w-3 h-3 shrink-0" />
                      <span>Book</span>
                    </button>
                  )}

                  {isOccupied && (
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(tbl)}
                      className="py-1.5 px-2 rounded-lg bg-[#FF7A1A] hover:bg-[#EA580C] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap"
                    >
                      <Settings2 className="w-3 h-3 shrink-0" />
                      <span>Manage</span>
                    </button>
                  )}

                  {isOut && (
                    <button
                      type="button"
                      onClick={() => handleQuickStatus(tbl, 'Available')}
                      className="py-1.5 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" />
                      <span>Enable</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-1">
        <button
          type="button"
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          disabled={safePage <= 1}
          aria-label="Previous page"
          className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const pageNum = idx + 1;
          const active = safePage === pageNum;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`w-8 h-8 rounded-lg text-xs font-bold tabular-nums transition cursor-pointer ${
                active
                  ? 'bg-[#FF7A1A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-orange-50'
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          disabled={safePage >= totalPages}
          aria-label="Next page"
          className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-40 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Add / Edit Table Popup Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white w-full max-w-md max-h-[90dvh] rounded-2xl shadow-2xl overflow-hidden text-xs text-slate-800 border border-orange-100 flex flex-col">
            <div className="bg-gradient-to-r from-[#FF7A1A] to-[#EA580C] px-4 sm:px-5 py-3.5 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 font-extrabold text-sm">
                <Plus className="w-4 h-4 shrink-0" />
                <span>{editingTable ? 'Edit Table' : 'Add New Table'}</span>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="p-1 rounded-lg hover:bg-white/15 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Table Number <span className="text-[#EA580C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Table 512"
                  value={formData.table_number}
                  onChange={(e) => setFormData({ ...formData, table_number: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-[#FF7A1A]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Capacity <span className="text-[#EA580C]">*</span>
                </label>
                <select
                  required
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-[#FF7A1A]"
                >
                  <option value={2}>2 Seats</option>
                  <option value={4}>4 Seats</option>
                  <option value={6}>6 Seats</option>
                  <option value={8}>8 Seats</option>
                  <option value={10}>10 Seats</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Status <span className="text-[#EA580C]">*</span>
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-[#FF7A1A]"
                >
                  <option value="Available">Available</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Out of Service">Out of Service</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">Location</label>
                <input
                  type="text"
                  placeholder="Main Hall"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-[#FF7A1A]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-800 block mb-1">
                  Table Image <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <label className="flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-300 hover:border-[#FF7A1A] rounded-xl p-3.5 text-center bg-slate-50/60 cursor-pointer transition">
                  <Upload className="w-4 h-4 text-slate-500" />
                  <span className="text-[11px] text-slate-500">
                    Click to upload or drag and drop
                  </span>
                  <input type="file" accept="image/*" className="hidden" />
                </label>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto px-4 py-2 bg-[#FF7A1A] hover:bg-[#EA580C] disabled:opacity-60 text-white rounded-xl font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>
                    {submitting
                      ? 'Saving...'
                      : editingTable
                        ? 'Save Table'
                        : 'Add Table'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {viewingTable && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white w-full max-w-sm max-h-[90dvh] rounded-2xl shadow-xl p-4 sm:p-5 space-y-3 text-xs text-slate-800 border border-slate-200 overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-2.5 border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900 truncate">{viewingTable.name}</h3>
              <button
                type="button"
                onClick={() => setViewingTable(null)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="h-28 rounded-xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center">
              <img
                src={DEFAULT_TABLE_IMAGE}
                alt={viewingTable.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-1.5 text-slate-600">
              <p><strong className="text-slate-900">Table Number:</strong> {viewingTable.table_number}</p>
              <p><strong className="text-slate-900">Status:</strong> {viewingTable.status}</p>
              <p><strong className="text-slate-900">Capacity:</strong> {viewingTable.capacity} Seats</p>
              <p><strong className="text-slate-900">Zone / Section:</strong> {viewingTable.location}</p>
              {viewingTable.waiter_name && (
                <p><strong className="text-slate-900">Waiter:</strong> {viewingTable.waiter_name}</p>
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = viewingTable;
                  setViewingTable(null);
                  handleOpenEdit(target);
                }}
                className="w-full sm:w-auto px-3.5 py-2 sm:py-1.5 bg-[#FF7A1A] hover:bg-[#EA580C] text-white rounded-xl font-bold cursor-pointer"
              >
                Edit Table
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}