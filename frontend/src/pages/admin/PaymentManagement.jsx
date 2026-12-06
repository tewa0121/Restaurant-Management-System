// frontend/src/pages/PaymentManagement.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Plus,
  Download,
  RotateCcw,
  Settings,
  ListOrdered,
  PieChart,
  Zap,
  ShieldCheck,
  Eye,
  Edit3,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";

const RAW_API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_BASE = RAW_API_URL.replace(/\/+$/, "").replace(/\/api$/, "");

const PAYMENTS_URL = `${API_BASE}/api/payments`;
const ORDERS_URL = `${API_BASE}/api/orders`;
const PAYMENT_SETTINGS_URL = `${API_BASE}/api/payments/settings`;

const METHOD_OPTIONS = [
  { value: "credit_card", label: "Credit Card", color: "#2563eb", dot: "bg-blue-600" },
  { value: "telebirr", label: "Telebirr", color: "#f59e0b", dot: "bg-amber-500" },
  { value: "cbe_birr", label: "CBE Birr", color: "#10b981", dot: "bg-emerald-500" },
  { value: "cash", label: "Cash", color: "#8b5cf6", dot: "bg-violet-500" },
  { value: "mobile_banking", label: "Mobile Banking", color: "#0ea5e9", dot: "bg-sky-500" },
];

const STATUS_OPTIONS = [
  {
    value: "success",
    label: "Success",
    textClass: "text-emerald-600",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    value: "pending",
    label: "Pending",
    textClass: "text-amber-600",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
  },
  {
    value: "failed",
    label: "Failed",
    textClass: "text-rose-600",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    value: "refunded",
    label: "Refunded",
    textClass: "text-slate-600",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
  },
];

const INITIAL_FORM = {
  id: null,
  transaction_id: "",
  order_id: "",
  customer_name: "",
  amount: "",
  payment_method: "credit_card",
  status: "success",
  notes: "",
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

function getTransactionId(item) {
  return (
    item?.transaction_id ??
    item?.tx_ref ??
    item?.transactionId ??
    item?.reference_number ??
    item?.payment_reference ??
    (item?.id ? `PAY-${item.id}` : "—")
  );
}

function getCustomerName(item) {
  const direct =
    item?.customer_name ||
    item?.customerName ||
    item?.cust_name ||
    item?.client_name ||
    item?.full_name ||
    item?.name ||
    item?.customer?.name ||
    item?.customer?.full_name ||
    item?.customer?.customer_name ||
    item?.user?.name ||
    item?.order?.customer_name;
  if (direct && String(direct).trim()) return String(direct).trim();

  const joined = [
    item?.first_name ?? item?.customer?.first_name,
    item?.last_name ?? item?.customer?.last_name,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();
  return joined || "Walk-in Customer";
}

function getOrderLabel(item) {
  if (item?.order_number) return String(item.order_number);
  if (item?.orderNumber) return String(item.orderNumber);
  const oid = item?.order_id ?? item?.orderId ?? item?.order?.id;
  if (oid !== null && oid !== undefined && String(oid).trim() !== "") {
    return `#ORD-${oid}`;
  }
  return "—";
}

function getCreatedAt(item) {
  return (
    item?.created_at ||
    item?.createdAt ||
    item?.payment_date ||
    item?.paid_at ||
    item?.order_created_at ||
    item?.updated_at ||
    item?.timestamp ||
    item?.date ||
    null
  );
}

function normalizeMethod(val) {
  const s = String(val || "credit_card")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  if (s.includes("card") || s === "visa" || s === "mastercard") return "credit_card";
  if (s.includes("tele")) return "telebirr";
  if (s.includes("cbe")) return "cbe_birr";
  if (s.includes("mobile") || s.includes("bank")) return "mobile_banking";
  if (s.includes("cash")) return "cash";
  return s || "credit_card";
}

function getMethodMeta(val) {
  const norm = normalizeMethod(val);
  return (
    METHOD_OPTIONS.find((m) => m.value === norm) || {
      value: norm,
      label: String(val || "Other").replace(/_/g, " "),
      color: "#64748b",
      dot: "bg-slate-400",
    }
  );
}

function normalizeStatus(val) {
  const s = String(val || "pending")
    .toLowerCase()
    .trim();
  if (s === "completed" || s === "paid" || s === "succeeded") return "success";
  if (s === "declined" || s === "error") return "failed";
  return s;
}

function getStatusMeta(val) {
  const norm = normalizeStatus(val);
  return STATUS_OPTIONS.find((s) => s.value === norm) || STATUS_OPTIONS[1];
}

function formatMoney(val) {
  const num = Number(val);
  if (Number.isNaN(num)) return "$0.00";
  return `$${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDateTime(raw) {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  const datePart = d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const timePart = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

function getInitials(name) {
  return (
    String(name || "WC")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "WC"
  );
}

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [dbSummary, setDbSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("30d");
  const [hoveredPointIdx, setHoveredPointIdx] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [detailItem, setDetailItem] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [refundForm, setRefundForm] = useState({
    paymentId: "",
    reason: "",
  });
  const [gatewaySettings, setGatewaySettings] = useState({
    creditCardEnabled: true,
    telebirrEnabled: true,
    cbeBirrEnabled: true,
    cashEnabled: true,
    autoCapture: true,
  });
  const [toast, setToast] = useState(null);

  const getAxiosConfig = useCallback(() => {
    let token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("authToken") ||
      sessionStorage.getItem("token") ||
      sessionStorage.getItem("accessToken");

    if (!token) {
      for (const raw of [localStorage.getItem("user"), sessionStorage.getItem("user")]) {
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw);
          const found = parsed?.token || parsed?.accessToken || parsed?.data?.token;
          if (found) {
            token = found;
            break;
          }
        } catch (_) {}
      }
    }

    return {
      withCredentials: true,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    };
  }, []);

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3400);
  }, []);

  const loadPayments = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setLoading(true);
      try {
        const cfg = getAxiosConfig();
        const [payRes, ordRes, setRes] = await Promise.all([
          axios.get(`${PAYMENTS_URL}?limit=200`, cfg).then(
            (value) => ({ status: "fulfilled", value }),
            (reason) => ({ status: "rejected", reason })
          ),
          axios.get(ORDERS_URL, cfg).then(
            (value) => ({ status: "fulfilled", value }),
            (reason) => ({ status: "rejected", reason })
          ),
          axios.get(PAYMENT_SETTINGS_URL, cfg).then(
            (value) => ({ status: "fulfilled", value }),
            (reason) => ({ status: "rejected", reason })
          ),
        ]);

        if (payRes.status === "fulfilled") {
          const payload = payRes.value.data;
          const list = extractList(payload, ["payments", "transactions", "rows"]);
          setPayments(list);
          setDbSummary(payload?.summary || payload?.data?.summary || null);
        } else {
          setPayments([]);
          setDbSummary(null);
          const err = payRes.reason;
          notify(
            "error",
            err?.response?.data?.error ||
              err?.response?.data?.message ||
              err?.message ||
              "Failed to load payments from database."
          );
        }

        if (ordRes.status === "fulfilled") {
          setOrders(extractList(ordRes.value.data, ["orders", "rows"]));
        }

        if (setRes.status === "fulfilled" && setRes.value.data) {
          const sCfg = setRes.value.data?.data || setRes.value.data;
          setGatewaySettings((prev) => ({
            creditCardEnabled: sCfg.creditCardEnabled ?? prev.creditCardEnabled,
            telebirrEnabled: sCfg.telebirrEnabled ?? prev.telebirrEnabled,
            cbeBirrEnabled: sCfg.cbeBirrEnabled ?? prev.cbeBirrEnabled,
            cashEnabled: sCfg.cashEnabled ?? prev.cashEnabled,
            autoCapture: sCfg.autoCapture ?? prev.autoCapture,
          }));
        }
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [getAxiosConfig, notify]
  );

  useEffect(() => {
    loadPayments(true);
  }, [loadPayments]);

  const filteredPayments = useMemo(() => {
    const now = new Date();
    return payments.filter((p) => {
      const method = normalizeMethod(p.payment_method || p.method);
      const st = normalizeStatus(p.payment_status || p.status);
      const txId = getTransactionId(p);
      const custName = getCustomerName(p);
      const orderLabel = getOrderLabel(p);
      const createdRaw = getCreatedAt(p);

      if (methodFilter !== "all" && method !== methodFilter) return false;
      if (statusFilter !== "all" && st !== statusFilter) return false;

      if (dateRangeFilter !== "all" && createdRaw) {
        const created = new Date(createdRaw);
        if (!Number.isNaN(created.getTime())) {
          const daysAgo = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
          if (dateRangeFilter === "7d" && daysAgo > 7) return false;
          if (dateRangeFilter === "30d" && daysAgo > 30) return false;
          if (dateRangeFilter === "apr2025") {
            const iso = created.toISOString().slice(0, 10);
            if (iso < "2025-04-01" || iso > "2025-04-30") return false;
          }
        }
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = [
          txId,
          custName,
          orderLabel,
          p.payment_method,
          p.payment_status || p.status,
          p.amount,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [payments, methodFilter, statusFilter, dateRangeFilter, search]);

  const summary = useMemo(() => {
    const hasFilter =
      Boolean(search.trim()) ||
      methodFilter !== "all" ||
      statusFilter !== "all" ||
      dateRangeFilter !== "all";

    if (dbSummary && !hasFilter) {
      return {
        totalAmount: Number(dbSummary.totalPayments ?? 0),
        successAmount: Number(dbSummary.successfulPayments ?? 0),
        pendingAmount: Number(dbSummary.pendingPayments ?? 0),
        failedAmount: Number(dbSummary.failedPayments ?? 0),
      };
    }

    let totalAmount = 0;
    let successAmount = 0;
    let pendingAmount = 0;
    let failedAmount = 0;

    for (const p of filteredPayments) {
      const amt = Number(p.amount) || 0;
      const st = normalizeStatus(p.payment_status || p.status);
      totalAmount += amt;
      if (st === "success") successAmount += amt;
      else if (st === "pending") pendingAmount += amt;
      else if (st === "failed") failedAmount += amt;
    }

    return {
      totalAmount,
      successAmount,
      pendingAmount,
      failedAmount,
    };
  }, [dbSummary, filteredPayments, search, methodFilter, statusFilter, dateRangeFilter]);

  const methodBreakdown = useMemo(() => {
    const counts = {
      credit_card: 0,
      telebirr: 0,
      cbe_birr: 0,
      cash: 0,
    };
    for (const p of filteredPayments) {
      const m = normalizeMethod(p.payment_method || p.method);
      if (Object.prototype.hasOwnProperty.call(counts, m)) {
        counts[m] += Number(p.amount) || 0;
      } else {
        counts.credit_card += Number(p.amount) || 0;
      }
    }
    const sum = Object.values(counts).reduce((a, b) => a + b, 0);
    if (sum <= 0) {
      return METHOD_OPTIONS.slice(0, 4).map((opt) => ({ ...opt, pct: 0 }));
    }

    const raw = METHOD_OPTIONS.slice(0, 4).map((opt) => ({
      ...opt,
      pct: Math.round(((counts[opt.value] || 0) / sum) * 100),
    }));
    const diff = 100 - raw.reduce((acc, item) => acc + item.pct, 0);
    if (raw[0]) raw[0].pct = Math.max(0, raw[0].pct + diff);
    return raw;
  }, [filteredPayments]);

  const onlinePct = useMemo(() => {
    const cashItem = methodBreakdown.find((m) => m.value === "cash");
    return Math.max(0, 100 - (cashItem?.pct || 0));
  }, [methodBreakdown]);

  const methodDonutStyle = useMemo(() => {
    const p1 = methodBreakdown[0]?.pct ?? 0;
    const p2 = p1 + (methodBreakdown[1]?.pct ?? 0);
    const p3 = p2 + (methodBreakdown[2]?.pct ?? 0);
    return {
      background: `conic-gradient(
        #2563eb 0% ${p1}%,
        #f59e0b ${p1}% ${p2}%,
        #10b981 ${p2}% ${p3}%,
        #8b5cf6 ${p3}% 100%
      )`,
    };
  }, [methodBreakdown]);

  const chartPoints = useMemo(() => {
    const days = periodFilter === "7d" ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const grouped = new Map();

    for (const p of filteredPayments) {
      const rawDate = getCreatedAt(p);
      if (!rawDate) continue;
      const d = new Date(rawDate);
      if (Number.isNaN(d.getTime()) || d.getTime() < cutoff) continue;
      const key = d.toISOString().slice(0, 10);
      grouped.set(key, (grouped.get(key) || 0) + (Number(p.amount) || 0));
    }

    const sortedKeys = Array.from(grouped.keys()).sort();
    if (sortedKeys.length === 0) return [];

    const values = sortedKeys.map((k) => grouped.get(k));
    const maxVal = Math.max(...values, 1);
    const minX = 36;
    const maxX = 376;
    const topY = 20;
    const botY = 112;

    return sortedKeys.map((key, idx) => {
      const val = grouped.get(key);
      const ratioX = sortedKeys.length === 1 ? 0.5 : idx / (sortedKeys.length - 1);
      const ratioY = val / maxVal;
      const d = new Date(`${key}T00:00:00`);
      return {
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        dateLabel: d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        value: val,
        x: Math.round(minX + ratioX * (maxX - minX)),
        y: Math.round(botY - ratioY * (botY - topY)),
      };
    });
  }, [filteredPayments, periodFilter]);

  const activePoint =
    chartPoints[hoveredPointIdx] || chartPoints[chartPoints.length - 1] || null;

  const openCreateModal = () => {
    const nextNum = `PAY-${Date.now().toString().slice(-9)}`;
    setForm({
      ...INITIAL_FORM,
      transaction_id: nextNum,
      order_id: orders[0]?.id ? String(orders[0].id) : "",
    });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    const rawCustomer = getCustomerName(item);
    setForm({
      id: item.id,
      transaction_id: getTransactionId(item),
      order_id: item.order_id ? String(item.order_id) : "",
      customer_name: rawCustomer === "Walk-in Customer" ? "" : rawCustomer,
      amount: item.amount ?? "",
      payment_method: normalizeMethod(item.payment_method || item.method),
      status: normalizeStatus(item.payment_status || item.status),
      notes: item.notes || "",
    });
    setModalOpen(true);
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    if (form.amount === "" || Number(form.amount) <= 0) {
      notify("error", "A valid positive amount is required.");
      return;
    }

    setSubmitting(true);
    const cfg = getAxiosConfig();
    const matchedOrder = orders.find((o) => String(o.id) === String(form.order_id));
    const backendStatus =
      form.status === "success" ? "completed" : form.status;

    const payload = {
      transaction_id:
        form.transaction_id.trim() || `PAY-${Date.now().toString().slice(-9)}`,
      order_id: form.order_id ? Number(form.order_id) : null,
      order_number:
        matchedOrder?.order_number ||
        (form.order_id ? `#ORD-${form.order_id}` : null),
      customer_name: form.customer_name.trim() || null,
      amount: Number(form.amount),
      payment_method: form.payment_method,
      payment_status: backendStatus,
      status: backendStatus,
      notes: form.notes.trim() || null,
    };

    try {
      const isEditing = Boolean(form.id);
      if (isEditing) {
        try {
          await axios.put(`${PAYMENTS_URL}/${form.id}`, payload, cfg);
        } catch (putErr) {
          if (putErr?.response?.status === 404 || putErr?.response?.status === 405) {
            await axios.patch(`${PAYMENTS_URL}/${form.id}`, payload, cfg);
          } else {
            throw putErr;
          }
        }
      } else {
        await axios.post(PAYMENTS_URL, payload, cfg);
      }

      setModalOpen(false);
      setForm(INITIAL_FORM);
      await loadPayments(false);
      notify(
        "success",
        isEditing ? "Payment record updated in database." : "Payment record saved to database."
      );
    } catch (err) {
      notify(
        "error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Failed to save payment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRefund = async (item) => {
    setSubmitting(true);
    const cfg = getAxiosConfig();
    const body = {
      status: "refunded",
      payment_status: "refunded",
      reason: "Refunded from Payment Management",
    };
    try {
      try {
        await axios.patch(`${PAYMENTS_URL}/${item.id}/refund`, body, cfg);
      } catch {
        await axios.patch(`${PAYMENTS_URL}/${item.id}`, body, cfg);
      }
      await loadPayments(false);
      notify("success", `Payment ${getTransactionId(item)} refunded.`);
    } catch (err) {
      notify(
        "error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Refund failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    const targetId = Number(refundForm.paymentId);
    if (!targetId) {
      notify("error", "Select a transaction to refund.");
      return;
    }

    setSubmitting(true);
    const cfg = getAxiosConfig();
    const body = {
      status: "refunded",
      payment_status: "refunded",
      reason: refundForm.reason.trim() || "Refunded from Payment Management",
    };

    try {
      try {
        await axios.patch(`${PAYMENTS_URL}/${targetId}/refund`, body, cfg);
      } catch {
        await axios.patch(`${PAYMENTS_URL}/${targetId}`, body, cfg);
      }

      setRefundModalOpen(false);
      setRefundForm({ paymentId: "", reason: "" });
      await loadPayments(false);
      notify("success", "Payment refunded in database.");
    } catch (err) {
      notify(
        "error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Refund failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.put(PAYMENT_SETTINGS_URL, gatewaySettings, getAxiosConfig());
      setSettingsModalOpen(false);
      notify("success", "Payment settings saved to database.");
    } catch (err) {
      notify(
        "error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Failed to save payment settings."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePayment = async (id) => {
    try {
      await axios.delete(`${PAYMENTS_URL}/${id}`, getAxiosConfig());
      await loadPayments(false);
      notify("success", "Payment deleted from database.");
    } catch (err) {
      notify(
        "error",
        err.response?.data?.error ||
          err.response?.data?.message ||
          err.message ||
          "Could not delete payment."
      );
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Transaction ID",
      "Customer Name",
      "Order",
      "Amount",
      "Payment Method",
      "Status",
      "Date & Time",
    ];
    const rows = filteredPayments.map((p) => [
      getTransactionId(p),
      getCustomerName(p),
      getOrderLabel(p),
      Number(p.amount || 0).toFixed(2),
      getMethodMeta(p.payment_method || p.method).label,
      getStatusMeta(p.payment_status || p.status).label,
      formatDateTime(getCreatedAt(p)),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "payments-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("success", "Payment report exported to CSV.");
  };

  const polylinePoints = chartPoints.map((pt) => `${pt.x},${pt.y}`).join(" ");

  return (
    <div className="min-h-screen bg-[#eef3fa] font-sans text-[11px] text-slate-800">
      <main className="mx-auto max-w-[1440px] space-y-1.5 p-2">
        {toast && (
          <div
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
              toast.type === "error"
                ? "border-rose-200 bg-rose-50 text-rose-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Top Search & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 shadow-sm">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1.5 h-3 w-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions, customers..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1 pl-7 pr-2.5 text-[11px] text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => loadPayments(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus className="h-3 w-3" />
              Record Payment
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-xl bg-gradient-to-r from-[#05246b] via-[#0a46b5] to-[#1d6fe8] px-3 py-2 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15 backdrop-blur-sm">
                <CreditCard className="h-3.5 w-3.5 text-white" />
              </div>
              <div>
                <h1 className="text-sm font-bold leading-tight tracking-tight">
                  Payment Management
                </h1>
                <p className="text-[10px] leading-tight text-blue-100">
                  Monitor and manage all payments securely.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[10px] backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              <div className="leading-tight">
                <div className="font-bold text-white">Secure Payments</div>
                <div className="text-[9px] text-blue-100">Safe &amp; Reliable</div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Summary Stat Cards */}
        <section className="grid grid-cols-2 gap-1.5 xl:grid-cols-4">
          <div className="rounded-xl border border-blue-200/80 bg-gradient-to-br from-blue-50/90 via-white to-white p-2.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-600 text-white">
                <CreditCard className="h-3 w-3" />
              </span>
              <span>Total Payments</span>
            </div>
            <div className="mt-1 text-base font-bold leading-tight text-slate-900">
              {formatMoney(summary.totalAmount)}
            </div>
            <div className="text-[10px] font-medium text-slate-500">
              {dbSummary?.counts?.total ?? filteredPayments.length} records
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-white p-2.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500 text-white">
                <CheckCircle2 className="h-3 w-3" />
              </span>
              <span>Successful Payments</span>
            </div>
            <div className="mt-1 text-base font-bold leading-tight text-slate-900">
              {formatMoney(summary.successAmount)}
            </div>
            <div className="text-[10px] font-medium text-emerald-600">
              {dbSummary?.counts?.successful ??
                filteredPayments.filter(
                  (p) => normalizeStatus(p.payment_status || p.status) === "success"
                ).length}{" "}
              completed
            </div>
          </div>

          <div className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/90 via-white to-white p-2.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-400 text-white">
                <Clock className="h-3 w-3" />
              </span>
              <span>Pending Payments</span>
            </div>
            <div className="mt-1 text-base font-bold leading-tight text-slate-900">
              {formatMoney(summary.pendingAmount)}
            </div>
            <div className="text-[10px] font-medium text-amber-600">
              {dbSummary?.counts?.pending ??
                filteredPayments.filter(
                  (p) => normalizeStatus(p.payment_status || p.status) === "pending"
                ).length}{" "}
              pending
            </div>
          </div>

          <div className="rounded-xl border border-rose-200/80 bg-gradient-to-br from-rose-50/90 via-white to-white p-2.5 shadow-sm">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-rose-500 text-white">
                <XCircle className="h-3 w-3" />
              </span>
              <span>Failed Payments</span>
            </div>
            <div className="mt-1 text-base font-bold leading-tight text-slate-900">
              {formatMoney(summary.failedAmount)}
            </div>
            <div className="text-[10px] font-medium text-rose-600">
              {dbSummary?.counts?.failed ??
                filteredPayments.filter(
                  (p) => normalizeStatus(p.payment_status || p.status) === "failed"
                ).length}{" "}
              failed
            </div>
          </div>
        </section>

        {/* Middle 12-Col Row: Payment Overview | Payment Methods | Quick Actions */}
        <section className="grid grid-cols-1 gap-1.5 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm lg:col-span-5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 text-[11px] font-bold text-slate-900">
                <ListOrdered className="h-3 w-3 text-blue-600" />
                <span>Payment Overview</span>
              </div>
              <select
                value={periodFilter}
                onChange={(e) => setPeriodFilter(e.target.value)}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="30d">Last 30 Days</option>
                <option value="7d">Last 7 Days</option>
              </select>
            </div>

            <div className="relative rounded-lg border border-slate-100 bg-slate-50/40 p-1.5">
              {activePoint && (
                <div className="pointer-events-none absolute right-2 top-1.5 z-10 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-right shadow-sm">
                  <div className="text-[9px] font-medium text-slate-400">
                    {activePoint.dateLabel}
                  </div>
                  <div className="text-[11px] font-bold text-slate-900">
                    {formatMoney(activePoint.value)}
                  </div>
                </div>
              )}

              {chartPoints.length === 0 ? (
                <div className="flex h-28 items-center justify-center text-[11px] text-slate-400">
                  No dated payment activity in this period.
                </div>
              ) : (
                <svg
                  viewBox="0 0 400 130"
                  className="h-28 w-full overflow-visible"
                >
                  {[20, 50, 80, 110].map((yPos) => (
                    <g key={yPos}>
                      <line
                        x1="28"
                        y1={yPos}
                        x2="392"
                        y2={yPos}
                        stroke="#e2e8f0"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    </g>
                  ))}

                  {chartPoints.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={polylinePoints}
                    />
                  )}

                  {chartPoints.map((pt, idx) => {
                    const isActive = idx === hoveredPointIdx;
                    return (
                      <g
                        key={pt.label}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredPointIdx(idx)}
                        onClick={() => setHoveredPointIdx(idx)}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isActive ? 4 : 3}
                          fill={isActive ? "#2563eb" : "#ffffff"}
                          stroke="#2563eb"
                          strokeWidth="2"
                        />
                        <text
                          x={pt.x}
                          y="124"
                          textAnchor="middle"
                          className="fill-slate-400 text-[8px]"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm lg:col-span-4">
            <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-slate-900">
              <PieChart className="h-3 w-3 text-blue-600" />
              <span>Payment Methods</span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <div
                className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full shadow-inner"
                style={methodDonutStyle}
              >
                <div className="flex h-14 w-14 flex-col items-center justify-center rounded-full bg-white text-center">
                  <span className="text-xs font-bold text-slate-900">
                    {onlinePct}%
                  </span>
                  <span className="text-[9px] font-medium text-slate-400">
                    Non-Cash
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-1.5 text-[11px]">
                {methodBreakdown.map((item) => (
                  <div
                    key={item.value}
                    className="flex items-center justify-between gap-1.5"
                  >
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                      <span>{item.label}</span>
                    </div>
                    <span className="font-bold text-slate-900">{item.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm lg:col-span-3">
            <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold text-slate-900">
              <Zap className="h-3 w-3 text-blue-600" />
              <span>Quick Actions</span>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={openCreateModal}
                className="flex w-full items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <Plus className="h-3 w-3" />
                <span>Record Payment</span>
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="flex w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Download className="h-3 w-3 text-slate-500" />
                <span>Export Report</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRefundForm({
                    paymentId: filteredPayments[0]?.id ? String(filteredPayments[0].id) : "",
                    reason: "",
                  });
                  setRefundModalOpen(true);
                }}
                className="flex w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3 w-3 text-slate-500" />
                <span>Refund Payment</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsModalOpen(true)}
                className="flex w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <Settings className="h-3 w-3 text-slate-500" />
                <span>Payment Settings</span>
              </button>
            </div>
          </div>
        </section>

        {/* Filter Bar + Payment Transactions Table */}
        <section className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-sm">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative min-w-[165px]">
                <Search className="pointer-events-none absolute left-2 top-1.5 h-3 w-3 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search payments..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1 pl-6 pr-2 text-[11px] text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">All Methods</option>
                {METHOD_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">All Status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={dateRangeFilter}
                onChange={(e) => setDateRangeFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">All Dates</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="apr2025">April 2025</option>
              </select>
            </div>

            <div className="text-[11px] font-medium text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-800">
                {filteredPayments.length}
              </span>{" "}
              transactions
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[10px] font-semibold text-slate-500">
                  <th className="whitespace-nowrap px-2 py-1.5">Transaction ID</th>
                  <th className="whitespace-nowrap px-2 py-1.5">Customer Name</th>
                  <th className="whitespace-nowrap px-2 py-1.5">Order</th>
                  <th className="whitespace-nowrap px-2 py-1.5">Amount</th>
                  <th className="whitespace-nowrap px-2 py-1.5">Payment Method</th>
                  <th className="whitespace-nowrap px-2 py-1.5">Status</th>
                  <th className="whitespace-nowrap px-2 py-1.5">Date &amp; Time</th>
                  <th className="sticky right-0 whitespace-nowrap bg-slate-50/95 px-2 py-1.5 text-right shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.12)]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-2 py-6 text-center text-[11px] text-slate-400"
                    >
                      Loading payments from database...
                    </td>
                  </tr>
                ) : filteredPayments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-2 py-6 text-center text-[11px] text-slate-400"
                    >
                      No payment transactions found.
                    </td>
                  </tr>
                ) : (
                  filteredPayments.map((item) => {
                    const txId = getTransactionId(item);
                    const customer = getCustomerName(item);
                    const orderLabel = getOrderLabel(item);
                    const methodMeta = getMethodMeta(
                      item.payment_method || item.method
                    );
                    const statusMeta = getStatusMeta(
                      item.payment_status || item.status
                    );
                    const createdLabel = formatDateTime(getCreatedAt(item));

                    return (
                      <tr
                        key={item.id ?? txId}
                        className="group transition hover:bg-slate-50/90"
                      >
                        <td className="whitespace-nowrap px-2 py-1.5 font-semibold text-blue-600">
                          {txId}
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[9px] font-bold text-blue-700">
                              {getInitials(customer)}
                            </span>
                            <span className="font-medium text-slate-800">
                              {customer}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5 font-medium text-slate-600">
                          {orderLabel}
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5 font-bold text-slate-900">
                          {formatMoney(item.amount)}
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${methodMeta.dot}`}
                            />
                            {methodMeta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5">
                          <span
                            className={`inline-flex items-center font-semibold ${statusMeta.textClass}`}
                          >
                            {statusMeta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-2 py-1.5 text-[10px] text-slate-500">
                          {createdLabel}
                        </td>
                        <td className="sticky right-0 whitespace-nowrap bg-white/95 px-2 py-1.5 text-right shadow-[-4px_0_8px_-4px_rgba(15,23,42,0.1)] group-hover:bg-slate-50">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => setDetailItem(item)}
                              title="View details"
                              className="rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
                            >
                              <Eye className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              title="Edit payment"
                              className="rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-amber-600"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                            {statusMeta.value !== "refunded" && (
                              <button
                                type="button"
                                onClick={() => handleQuickRefund(item)}
                                title="Refund payment"
                                className="rounded p-1 text-slate-500 transition hover:bg-slate-100 hover:text-sky-600"
                              >
                                <RotateCcw className="h-3 w-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeletePayment(item.id)}
                              title="Delete payment"
                              className="rounded p-1 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3 w-3" />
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
        </section>
      </main>

      {/* Create / Edit Payment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900">
                {form.id ? "Edit Payment" : "Record New Payment"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleSavePayment} className="space-y-2.5 text-[11px]">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Transaction ID
                </label>
                <input
                  type="text"
                  value={form.transaction_id}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, transaction_id: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={form.customer_name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, customer_name: e.target.value }))
                    }
                    placeholder="Optional if linked to order"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Order Reference
                  </label>
                  <select
                    value={form.order_id}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, order_id: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    <option value="">Standalone / None</option>
                    {orders.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.order_number || `#ORD-${o.id}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.amount}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, amount: e.target.value }))
                    }
                    placeholder="0.00"
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Payment Method
                  </label>
                  <select
                    value={form.payment_method}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, payment_method: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    {METHOD_OPTIONS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-3 flex justify-end gap-1.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-3.5 py-1 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : form.id
                    ? "Update Payment"
                    : "Save Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {refundModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900">Refund Payment</h2>
              <button
                type="button"
                onClick={() => setRefundModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleRefundSubmit} className="space-y-2.5 text-[11px]">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Select Transaction
                </label>
                <select
                  value={refundForm.paymentId}
                  onChange={(e) =>
                    setRefundForm((prev) => ({ ...prev, paymentId: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                >
                  <option value="">Choose payment...</option>
                  {payments.map((p) => (
                    <option key={p.id} value={p.id}>
                      {getTransactionId(p)} — {getCustomerName(p)} (
                      {formatMoney(p.amount)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Refund Reason
                </label>
                <input
                  type="text"
                  value={refundForm.reason}
                  onChange={(e) =>
                    setRefundForm((prev) => ({ ...prev, reason: e.target.value }))
                  }
                  placeholder="Optional reason for refund"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="mt-3 flex justify-end gap-1.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => setRefundModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-3.5 py-1 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? "Processing..." : "Confirm Refund"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Settings Modal */}
      {settingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900">
                Payment Gateway Settings
              </h2>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-2 text-[11px]">
              {[
                { key: "creditCardEnabled", label: "Accept Credit / Debit Cards" },
                { key: "telebirrEnabled", label: "Accept Telebirr Payments" },
                { key: "cbeBirrEnabled", label: "Accept CBE Birr Payments" },
                { key: "cashEnabled", label: "Accept Cash Payments" },
                { key: "autoCapture", label: "Auto-capture completed payments" },
              ].map((row) => (
                <label
                  key={row.key}
                  className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-1.5 font-medium text-slate-700"
                >
                  <span>{row.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(gatewaySettings[row.key])}
                    onChange={(e) =>
                      setGatewaySettings((prev) => ({
                        ...prev,
                        [row.key]: e.target.checked,
                      }))
                    }
                    className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </label>
              ))}

              <div className="mt-3 flex justify-end gap-1.5 pt-1.5">
                <button
                  type="button"
                  onClick={() => setSettingsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-3.5 py-1 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-3 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <div className="mb-2.5 flex items-center justify-between">
              <h2 className="text-xs font-bold text-slate-900">
                Transaction Details
              </h2>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-1.5 rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction ID</span>
                <span className="font-semibold text-blue-600">
                  {getTransactionId(detailItem)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Customer</span>
                <span className="font-semibold text-slate-800">
                  {getCustomerName(detailItem)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Order</span>
                <span className="font-semibold text-slate-800">
                  {getOrderLabel(detailItem)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount</span>
                <span className="font-bold text-slate-900">
                  {formatMoney(detailItem.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-semibold text-slate-800">
                  {getMethodMeta(detailItem.payment_method || detailItem.method).label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span
                  className={`font-semibold ${
                    getStatusMeta(detailItem.payment_status || detailItem.status).textClass
                  }`}
                >
                  {getStatusMeta(detailItem.payment_status || detailItem.status).label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date &amp; Time</span>
                <span className="text-slate-700">
                  {formatDateTime(getCreatedAt(detailItem))}
                </span>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-lg bg-blue-600 px-3.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}