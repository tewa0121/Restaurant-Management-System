// frontend/src/pages/DeliveryManagement.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Bike,
  PackageCheck,
  Truck,
  XCircle,
  Search,
  Plus,
  MapPin,
  BarChart3,
  CheckCircle2,
  Phone,
  Eye,
  Edit3,
  Trash2,
  X,
  RefreshCw,
  Navigation,
  Clock,
} from "lucide-react";

const DELIVERIES_URL = "http://localhost:5000/api/deliveries";
const ORDERS_URL = "http://localhost:5000/api/orders";
const EMPLOYEES_URL = "http://localhost:5000/api/employees";
const DRIVERS_FALLBACK_URL = "http://localhost:5000/api/drivers";

const STATUS_META = [
  {
    value: "delivered",
    label: "Delivered",
    pill: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  {
    value: "on_the_way",
    label: "On The Way",
    pill: "bg-blue-100 text-blue-700 border-blue-200",
  },
  {
    value: "delayed",
    label: "Delayed",
    pill: "bg-amber-100 text-amber-700 border-amber-200",
  },
  {
    value: "pending",
    label: "Pending",
    pill: "bg-slate-100 text-slate-700 border-slate-200",
  },
  {
    value: "cancelled",
    label: "Cancelled",
    pill: "bg-rose-100 text-rose-700 border-rose-200",
  },
];

const INITIAL_FORM = {
  id: null,
  order_id: "",
  delivery_address: "",
  delivery_contact_phone: "",
  delivery_instructions: "",
  assigned_driver_id: "",
  estimated_time: 15,
  delivery_fee: "0.00",
  status: "on_the_way",
};

function extractList(payload, nestedKeys = []) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  for (const key of nestedKeys) {
    if (Array.isArray(payload?.data?.[key])) return payload.data[key];
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  return [];
}

function getEmployeeLabel(emp) {
  const id = emp?.id ?? emp?.employee_id;
  const name =
    emp?.name ||
    emp?.full_name ||
    [emp?.first_name, emp?.last_name].filter(Boolean).join(" ").trim();
  return name ? `${name} (#${id})` : `Employee #${id}`;
}

function normalizeStatus(item) {
  if (item?.actual_delivered_at) return "delivered";
  const s = String(item?.status || "pending")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "_");
  if (s === "ready" || s === "in_transit" || s === "out_for_delivery") {
    return "on_the_way";
  }
  if (s === "canceled") return "cancelled";
  return s;
}

function getStatusInfo(item) {
  const norm = normalizeStatus(item);
  return STATUS_META.find((m) => m.value === norm) || STATUS_META[3];
}

function formatAmount(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return "ETB 0.00";
  return `ETB ${num.toFixed(2)}`;
}

function getInitials(name) {
  return (
    String(name || "DR")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "DR"
  );
}

export default function DeliveryManagement() {
  const [deliveries, setDeliveries] = useState([]);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [restaurantFilter, setRestaurantFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedPinId, setSelectedPinId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [toast, setToast] = useState(null);

  const getHeaders = useCallback(() => {
    const token = localStorage.getItem("token");
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  }, []);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3400);
  }, []);

  const loadEmployees = useCallback(async () => {
    try {
      const res = await axios.get(EMPLOYEES_URL, getHeaders());
      return extractList(res.data, ["employees", "staff", "users"]);
    } catch {
      try {
        const fallbackRes = await axios.get(DRIVERS_FALLBACK_URL, getHeaders());
        return extractList(fallbackRes.data, ["drivers", "employees"]);
      } catch {
        return [];
      }
    }
  }, [getHeaders]);

  const loadData = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setLoading(true);
      try {
        const [delRes, ordRes, empList] = await Promise.all([
          axios.get(DELIVERIES_URL, getHeaders()).then(
            (value) => ({ status: "fulfilled", value }),
            (reason) => ({ status: "rejected", reason })
          ),
          axios.get(ORDERS_URL, getHeaders()).then(
            (value) => ({ status: "fulfilled", value }),
            (reason) => ({ status: "rejected", reason })
          ),
          loadEmployees(),
        ]);

        setEmployees(empList);

        if (delRes.status === "fulfilled") {
          const list = extractList(delRes.value.data, ["deliveries"]);
          setDeliveries(list);
          if (list.length > 0) {
            setSelectedPinId((prev) => prev ?? list[0].order_id ?? list[0].id);
          }
        } else {
          const err = delRes.reason;
          notify(
            "error",
            err?.response?.data?.message ||
              err?.message ||
              "Failed to load deliveries"
          );
        }

        if (ordRes.status === "fulfilled") {
          setAvailableOrders(extractList(ordRes.value.data, ["orders"]));
        }
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [getHeaders, loadEmployees, notify]
  );

  // Initial load only; no auto-save or background polling
  useEffect(() => {
    loadData(true);
  }, [loadData]);

  const employeeMap = useMemo(() => {
    const map = new Map();
    for (const emp of employees) {
      const id = Number(emp?.id ?? emp?.employee_id);
      if (!Number.isNaN(id) && id > 0) {
        map.set(id, {
          id,
          name:
            emp?.name ||
            emp?.full_name ||
            [emp?.first_name, emp?.last_name].filter(Boolean).join(" ").trim() ||
            `Employee #${id}`,
          phone: emp?.phone || emp?.phone_number || "",
        });
      }
    }
    return map;
  }, [employees]);

  const resolveDriverName = useCallback(
    (item) => {
      const driverId = item?.assigned_driver_id ?? item?.rider_id;
      if (driverId !== null && driverId !== undefined && driverId !== "") {
        const emp = employeeMap.get(Number(driverId));
        if (emp) return emp.name;
      }
      if (item?.rider_name && !String(item.rider_name).startsWith("Driver #")) {
        return item.rider_name;
      }
      if (driverId) return `Driver #${driverId}`;
      return "Unassigned";
    },
    [employeeMap]
  );

  const unassignedOrders = useMemo(() => {
    const assignedIds = new Set(
      deliveries.map((d) => Number(d.order_id ?? d.id))
    );
    return availableOrders.filter((o) => !assignedIds.has(Number(o.id)));
  }, [availableOrders, deliveries]);

  const restaurants = useMemo(() => {
    const set = new Set();
    for (const d of deliveries) {
      if (d.restaurant_name) set.add(String(d.restaurant_name).trim());
    }
    return [...set];
  }, [deliveries]);

  const filteredDeliveries = useMemo(() => {
    return deliveries.filter((d) => {
      const st = normalizeStatus(d);
      const rest = String(d.restaurant_name || "").trim();

      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (restaurantFilter !== "all" && rest !== restaurantFilter) return false;
      if (dateFilter) {
        const created = String(d.created_at || "").slice(0, 10);
        if (created !== dateFilter) return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          d.order_id,
          d.order_number,
          d.customer_name,
          d.restaurant_name,
          resolveDriverName(d),
          d.delivery_address,
          d.delivery_contact_phone,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [deliveries, statusFilter, restaurantFilter, dateFilter, search, resolveDriverName]);

  const kpis = useMemo(() => {
    const total = deliveries.length;
    let onTheWay = 0;
    let delivered = 0;
    let cancelled = 0;

    for (const d of deliveries) {
      const st = normalizeStatus(d);
      if (st === "on_the_way" || st === "delayed") onTheWay += 1;
      else if (st === "delivered") delivered += 1;
      else if (st === "cancelled") cancelled += 1;
    }

    const onTimePct = total ? Math.round((delivered / total) * 100) : 0;
    const delayedPct = total
      ? Math.round(
          (deliveries.filter((d) => normalizeStatus(d) === "delayed").length /
            total) *
            100
        )
      : 0;
    const latePct = total ? Math.max(0, 100 - onTimePct - delayedPct) : 0;

    return {
      total,
      onTheWay,
      delivered,
      cancelled,
      onTimePct,
      delayedPct,
      latePct,
    };
  }, [deliveries]);

  const activePin = useMemo(() => {
    if (filteredDeliveries.length === 0) return null;
    return (
      filteredDeliveries.find(
        (d) => (d.order_id ?? d.id) === selectedPinId
      ) || filteredDeliveries[0]
    );
  }, [filteredDeliveries, selectedPinId]);

  const riderList = useMemo(() => {
    const map = new Map();
    for (const d of deliveries) {
      const driverId = d.assigned_driver_id ?? d.rider_id;
      const name = resolveDriverName(d);
      if (!driverId && name === "Unassigned") continue;
      const key = driverId || name;
      if (map.has(key)) continue;
      const st = normalizeStatus(d);
      const emp = driverId ? employeeMap.get(Number(driverId)) : null;
      map.set(key, {
        id: key,
        name,
        phone: emp?.phone || d.delivery_contact_phone || "",
        statusLabel: st === "on_the_way" ? "On Delivery" : "Online",
        isBusy: st === "on_the_way",
      });
    }
    return [...map.values()].slice(0, 4);
  }, [deliveries, employeeMap, resolveDriverName]);

  const openCreateModal = () => {
    const defaultOrderId =
      unassignedOrders.length > 0 ? String(unassignedOrders[0].id) : "";
    setForm({
      ...INITIAL_FORM,
      order_id: defaultOrderId,
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    const rowId = item.order_id ?? item.id;
    const driverId = item.assigned_driver_id ?? item.rider_id ?? "";
    setForm({
      id: rowId,
      order_id: String(rowId),
      delivery_address: item.delivery_address || "",
      delivery_contact_phone: item.delivery_contact_phone || "",
      delivery_instructions: item.delivery_instructions || "",
      assigned_driver_id: driverId === null ? "" : String(driverId),
      estimated_time: item.estimated_time ?? item.eta_minutes ?? 15,
      delivery_fee: item.delivery_fee ?? "0.00",
      status: normalizeStatus(item),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.order_id) {
      notify("error", "Please select or enter a valid Order ID.");
      return;
    }

    setSubmitting(true);

    const payload = {
      order_id: Number(form.order_id),
      delivery_address: form.delivery_address.trim(),
      delivery_contact_phone: form.delivery_contact_phone.trim(),
      delivery_instructions: form.delivery_instructions.trim() || null,
      assigned_driver_id:
        form.assigned_driver_id === "" ? null : Number(form.assigned_driver_id),
      estimated_time:
        form.estimated_time === "" ? null : Number(form.estimated_time),
      delivery_fee: form.delivery_fee === "" ? 0 : Number(form.delivery_fee),
      status: form.status,
    };

    try {
      const isEditing = Boolean(form.id);
      const res = isEditing
        ? await axios.put(`${DELIVERIES_URL}/${form.id}`, payload, getHeaders())
        : await axios.post(DELIVERIES_URL, payload, getHeaders());

      const matchedOrder = availableOrders.find(
        (o) => Number(o.id) === payload.order_id
      );
      const matchedDriver = payload.assigned_driver_id
        ? employeeMap.get(payload.assigned_driver_id)
        : null;

      const savedRecord = res.data?.data || {
        ...payload,
        id: payload.order_id,
        order_number: matchedOrder?.order_number || null,
        rider_name: matchedDriver?.name || null,
        actual_delivered_at:
          payload.status === "delivered" ? new Date().toISOString() : null,
      };
      const savedId = savedRecord.order_id ?? savedRecord.id;

      setDeliveries((prev) => {
        const exists = prev.some((d) => (d.order_id ?? d.id) === savedId);
        return exists
          ? prev.map((d) =>
              (d.order_id ?? d.id) === savedId ? { ...d, ...savedRecord } : d
            )
          : [savedRecord, ...prev];
      });
      setSelectedPinId(savedId);

      // Always close modal and reset form right after save succeeds
      setModalOpen(false);
      setForm(INITIAL_FORM);
      notify(
        "success",
        isEditing ? "Delivery order updated." : "Delivery order created."
      );
    } catch (err) {
      notify(
        "error",
        err.response?.data?.message || err.message || "Failed to save delivery"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickStatus = async (item, nextStatus) => {
    const rowId = item.order_id ?? item.id;
    const prevSnapshot = deliveries;

    setDeliveries((prev) =>
      prev.map((d) =>
        (d.order_id ?? d.id) === rowId
          ? {
              ...d,
              status: nextStatus,
              actual_delivered_at:
                nextStatus === "delivered"
                  ? d.actual_delivered_at || new Date().toISOString()
                  : null,
            }
          : d
      )
    );

    try {
      const res = await axios.patch(
        `${DELIVERIES_URL}/${rowId}`,
        { status: nextStatus },
        getHeaders()
      );
      if (res.data?.data) {
        const updated = res.data.data;
        const uId = updated.order_id ?? updated.id;
        setDeliveries((prev) =>
          prev.map((d) =>
            (d.order_id ?? d.id) === uId ? { ...d, ...updated } : d
          )
        );
      }
      notify("success", `Status updated to ${nextStatus.replace(/_/g, " ")}.`);
    } catch (err) {
      setDeliveries(prevSnapshot);
      notify(
        "error",
        err.response?.data?.message || err.message || "Status update failed"
      );
    }
  };

  const handleDelete = async (rowId) => {
    const snapshot = deliveries;
    setDeliveries((prev) => prev.filter((d) => (d.order_id ?? d.id) !== rowId));

    try {
      await axios.delete(`${DELIVERIES_URL}/${rowId}`, getHeaders());
      notify("success", "Delivery order deleted.");
    } catch (err) {
      setDeliveries(snapshot);
      notify(
        "error",
        err.response?.data?.message || err.message || "Delete failed"
      );
    }
  };

  const donutStyle = {
    background: `conic-gradient(
      #10b981 0% ${kpis.onTimePct}%,
      #f59e0b ${kpis.onTimePct}% ${kpis.onTimePct + kpis.delayedPct}%,
      #f43f5e ${kpis.onTimePct + kpis.delayedPct}% 100%
    )`,
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] font-sans text-slate-800">
      <main className="mx-auto max-w-[1440px] space-y-2.5 p-2.5 md:p-3.5">
        {toast && (
          <div
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
              toast.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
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
                <Bike className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight md:text-xl">
                  Delivery Management
                </h1>
                <p className="text-xs text-blue-100">
                  Track and manage all delivery orders in real-time.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Live Tracking Active
              </span>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#062a78] shadow-sm transition hover:bg-blue-50"
              >
                <Plus className="h-3.5 w-3.5" />
                New Delivery
              </button>
            </div>
          </div>
        </section>

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <div className="flex items-center justify-between rounded-xl border border-blue-200/70 bg-gradient-to-br from-blue-50/70 to-white p-3 shadow-sm">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-600 text-white">
                  <PackageCheck className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Total Deliveries
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {kpis.total.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                ↑ Database Synced
              </div>
            </div>
            <svg
              className="h-9 w-16 text-blue-500"
              viewBox="0 0 80 44"
              fill="none"
            >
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
                  <Truck className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  On The Way
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {kpis.onTheWay.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                ↑ Active Riders
              </div>
            </div>
            <svg
              className="h-9 w-16 text-emerald-500"
              viewBox="0 0 80 44"
              fill="none"
            >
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
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Delivered
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {kpis.delivered.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-emerald-600">
                ↑ {kpis.onTimePct}% completed
              </div>
            </div>
            <svg
              className="h-9 w-16 text-amber-500"
              viewBox="0 0 80 44"
              fill="none"
            >
              <path
                d="M2 28 L18 24 L34 26 L52 14 L68 16 L78 9"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-rose-200/70 bg-gradient-to-br from-rose-50/70 to-white p-3 shadow-sm">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-rose-500 text-white">
                  <XCircle className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Cancelled
                </span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-slate-900">
                {kpis.cancelled.toLocaleString()}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold text-rose-600">
                ↓ Cancelled orders
              </div>
            </div>
            <svg
              className="h-9 w-16 text-rose-500"
              viewBox="0 0 80 44"
              fill="none"
            >
              <path
                d="M2 14 L18 18 L34 15 L52 25 L68 22 L78 30"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </section>

        {/* Middle 12-Col Row */}
        <section className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm lg:col-span-5">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <MapPin className="h-3.5 w-3.5 text-blue-600" />
                <span>Live Deliveries</span>
              </div>
              <button
                type="button"
                onClick={() => setStatusFilter("on_the_way")}
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                View All →
              </button>
            </div>

            <div className="relative h-44 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-sky-50 via-slate-50 to-blue-100/60 p-3">
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              <div className="relative z-10 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                <Navigation className="h-3 w-3" />
                <span>Kitchen Hub</span>
              </div>

              {activePin ? (
                <div className="relative z-10 mt-2 max-w-[240px] rounded-xl border border-slate-200 bg-white/95 p-2.5 text-xs shadow-md backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      Order #{activePin.order_number || activePin.order_id}
                    </span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                      ETA{" "}
                      {activePin.estimated_time ?? activePin.eta_minutes ?? 15}{" "}
                      min
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[11px] text-slate-600">
                    {activePin.delivery_address || "Injbara"}
                  </div>
                  <div className="mt-1 text-[10px] text-slate-400">
                    Phone: {activePin.delivery_contact_phone || "—"}
                  </div>
                </div>
              ) : (
                <div className="relative z-10 mt-6 text-center text-xs text-slate-500">
                  No active deliveries to plot.
                </div>
              )}

              <div className="relative z-10 mt-2 flex flex-wrap gap-1.5">
                {filteredDeliveries.slice(0, 5).map((d) => {
                  const rowId = d.order_id ?? d.id;
                  const isSel =
                    (activePin?.order_id ?? activePin?.id) === rowId;
                  return (
                    <button
                      key={rowId}
                      type="button"
                      onClick={() => setSelectedPinId(rowId)}
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                        isSel
                          ? "bg-blue-600 text-white shadow"
                          : "border border-slate-200 bg-white text-slate-700 hover:bg-blue-50"
                      }`}
                    >
                      <Bike className="h-2.5 w-2.5" />
                      <span>#{d.order_number || rowId}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm lg:col-span-4">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <BarChart3 className="h-3.5 w-3.5 text-blue-600" />
                <span>Delivery Status</span>
              </div>

              <div className="flex items-center justify-between gap-3 py-1">
                <div
                  className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
                  style={donutStyle}
                >
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full bg-white text-center">
                    <span className="text-sm font-bold text-slate-900">
                      {kpis.onTimePct}%
                    </span>
                    <span className="text-[10px] text-slate-400">On Time</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      On Time
                    </span>
                    <span className="font-bold text-slate-800">
                      {kpis.onTimePct}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Delayed
                    </span>
                    <span className="font-bold text-slate-800">
                      {kpis.delayedPct}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      Late
                    </span>
                    <span className="font-bold text-slate-800">
                      {kpis.latePct}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-2 text-[11px]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <div>
                <div className="font-bold text-emerald-800">
                  Excellent Performance!
                </div>
                <div className="text-[10px] text-emerald-700">
                  Live delivery metrics synced from delivery_orders.
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm lg:col-span-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Bike className="h-3.5 w-3.5 text-blue-600" />
                <span>Delivery Riders</span>
              </div>
              <button
                type="button"
                onClick={() => loadData(false)}
                className="text-[11px] font-semibold text-blue-600 hover:underline"
              >
                Sync
              </button>
            </div>

            {riderList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No riders assigned yet.
              </div>
            ) : (
              <div className="space-y-2">
                {riderList.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-1.5 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-bold text-blue-700">
                        {getInitials(r.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-800">
                          {r.name}
                        </div>
                        <div
                          className={`text-[10px] font-medium ${
                            r.isBusy ? "text-amber-600" : "text-emerald-600"
                          }`}
                        >
                          • {r.statusLabel}
                        </div>
                      </div>
                    </div>

                    {r.phone ? (
                      <a
                        href={`tel:${r.phone}`}
                        title={`Call ${r.phone}`}
                        className="rounded-md bg-blue-50 p-1.5 text-blue-600 hover:bg-blue-100"
                      >
                        <Phone className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="rounded-md bg-blue-50 p-1.5 text-blue-600">
                        <Phone className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Bottom 12-Col Row */}
        <section className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white shadow-sm lg:col-span-9">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Recent Delivery Orders
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2 top-1.5 h-3 w-3 text-slate-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search order, phone, address..."
                      className="rounded-lg border border-slate-200 bg-slate-50 py-1 pl-6 pr-2 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="all">All Status</option>
                    {STATUS_META.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={restaurantFilter}
                    onChange={(e) => setRestaurantFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option value="all">All Restaurants</option>
                    {restaurants.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>

                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-blue-500 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={() => loadData(true)}
                    title="Refresh"
                    className="rounded-lg border border-slate-200 bg-white p-1 text-slate-600 hover:bg-slate-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                    />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Order</th>
                      <th className="px-3 py-2">Contact Phone</th>
                      <th className="px-3 py-2">Driver</th>
                      <th className="px-3 py-2">Delivery Address</th>
                      <th className="px-3 py-2">Delivery Fee</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Est. Time</th>
                      <th className="px-3 py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-4 py-8 text-center text-xs text-slate-400"
                        >
                          Loading delivery orders...
                        </td>
                      </tr>
                    ) : filteredDeliveries.length === 0 ? (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-4 py-8 text-center text-xs text-slate-400"
                        >
                          No delivery orders found.
                        </td>
                      </tr>
                    ) : (
                      filteredDeliveries.map((d) => {
                        const rowId = d.order_id ?? d.id;
                        const stInfo = getStatusInfo(d);
                        const eta = d.estimated_time ?? d.eta_minutes;

                        return (
                          <tr
                            key={rowId}
                            onClick={() => setSelectedPinId(rowId)}
                            className="cursor-pointer transition hover:bg-slate-50/80"
                          >
                            <td className="px-3 py-2 font-bold text-blue-600">
                              #{d.order_number || rowId}
                            </td>
                            <td className="px-3 py-2 font-medium text-slate-700">
                              {d.delivery_contact_phone || "—"}
                            </td>
                            <td className="px-3 py-2 text-slate-700">
                              {resolveDriverName(d)}
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 shrink-0 text-blue-500" />
                                <span className="max-w-[160px] truncate">
                                  {d.delivery_address || "—"}
                                </span>
                              </span>
                            </td>
                            <td className="px-3 py-2 font-bold text-slate-800">
                              {formatAmount(d.delivery_fee ?? d.amount)}
                            </td>
                            <td
                              className="px-3 py-2"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <select
                                value={normalizeStatus(d)}
                                onChange={(e) =>
                                  handleQuickStatus(d, e.target.value)
                                }
                                className={`cursor-pointer rounded-full border px-2 py-0.5 text-[10px] font-semibold focus:outline-none ${stInfo.pill}`}
                              >
                                {STATUS_META.map((m) => (
                                  <option
                                    key={m.value}
                                    value={m.value}
                                    className="bg-white text-slate-800"
                                  >
                                    {m.label}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="px-3 py-2 text-slate-600">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3 w-3 text-slate-400" />
                                {eta ? `${eta} min` : "—"}
                              </span>
                            </td>
                            <td
                              className="px-3 py-2 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDetailItem(d)}
                                  title="View"
                                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(d)}
                                  title="Edit"
                                  className="rounded-md p-1 text-blue-600 hover:bg-blue-50"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(rowId)}
                                  title="Delete"
                                  className="rounded-md p-1 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 px-3.5 py-2 text-xs text-slate-500">
              <span>
                Showing {filteredDeliveries.length} of {deliveries.length}{" "}
                deliveries
              </span>
              {(statusFilter !== "all" ||
                restaurantFilter !== "all" ||
                dateFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setRestaurantFilter("all");
                    setDateFilter("");
                  }}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl bg-gradient-to-br from-[#062a78] via-[#0c45a8] to-[#175cd3] p-4 text-white shadow-sm lg:col-span-3">
            <div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <Bike className="h-5 w-5 text-amber-300" />
              </div>
              <h3 className="mt-3 text-sm font-bold leading-snug">
                Fast & Reliable Delivery Service
              </h3>
              <p className="mt-1 text-xs text-blue-100">
                Bringing your favorite food right to your door!
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex w-fit items-center gap-1 rounded-lg bg-blue-500/80 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-400"
            >
              Dispatch Order →
            </button>
          </div>
        </section>
      </main>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-800 shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-base font-bold text-slate-900">
                {form.id ? "Edit Delivery Order" : "New Delivery Order"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setForm(INITIAL_FORM);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Order *
                  </label>
                  {!form.id && unassignedOrders.length > 0 ? (
                    <select
                      required
                      value={form.order_id}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, order_id: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                    >
                      <option value="">Select Order...</option>
                      {unassignedOrders.map((o) => (
                        <option key={o.id} value={o.id}>
                          #{o.order_number || o.id} (ID {o.id})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="number"
                      required
                      min="1"
                      disabled={Boolean(form.id)}
                      placeholder="e.g. 2"
                      value={form.order_id}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, order_id: e.target.value }))
                      }
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 disabled:opacity-60 focus:border-blue-500 focus:bg-white focus:outline-none"
                    />
                  )}
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Contact Phone *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    placeholder="+2519..."
                    value={form.delivery_contact_phone}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        delivery_contact_phone: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-600">
                  Delivery Address *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Street, neighborhood, landmark"
                  value={form.delivery_address}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      delivery_address: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Driver
                  </label>
                  <select
                    value={form.assigned_driver_id}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        assigned_driver_id: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    <option value="">Unassigned (None)</option>
                    {employees.map((emp) => {
                      const empId = emp?.id ?? emp?.employee_id;
                      return (
                        <option key={empId} value={empId}>
                          {getEmployeeLabel(emp)}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Est. Time (min)
                  </label>
                  <input
                    type="number"
                    value={form.estimated_time}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        estimated_time: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Delivery Fee
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.delivery_fee}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        delivery_fee: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, status: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    {STATUS_META.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Instructions
                  </label>
                  <input
                    type="text"
                    value={form.delivery_instructions}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        delivery_instructions: e.target.value,
                      }))
                    }
                    placeholder="Gate, landmark..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setForm(INITIAL_FORM);
                  }}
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
                    ? "Saving..."
                    : form.id
                    ? "Save Changes"
                    : "Create Delivery"}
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
                Order #{detailItem.order_number || detailItem.order_id}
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
                <span className="text-slate-400">Order ID</span>
                <span className="font-semibold">
                  {detailItem.order_id ?? detailItem.id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Contact Phone</span>
                <span>{detailItem.delivery_contact_phone || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Driver</span>
                <span>{resolveDriverName(detailItem)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Address</span>
                <span>{detailItem.delivery_address || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Instructions</span>
                <span>{detailItem.delivery_instructions || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Estimated Time</span>
                <span>
                  {detailItem.estimated_time ?? detailItem.eta_minutes ?? "—"}{" "}
                  min
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Delivered At</span>
                <span>{detailItem.actual_delivered_at || "Not yet"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Delivery Fee</span>
                <span className="font-bold">
                  {formatAmount(detailItem.delivery_fee ?? detailItem.amount)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}