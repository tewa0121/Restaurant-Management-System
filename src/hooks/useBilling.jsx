// src/hooks/useBilling.js
// One place that talks to the billing API: /invoices, /payments, /refunds, /cash-sessions.
// Pages call `billing.something()`; every call returns the data or THROWS an Error whose
// message is the server's own reason ("This bill is already paid.") so a page can show it.
// Like useTables.js, this file does not import services/http.js.
import { useCallback, useEffect, useRef, useState } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const getToken = () => localStorage.getItem("token") || sessionStorage.getItem("token");

// Change this ONE line if the restaurant works in another currency.
export const CURRENCY = "$";
export const formatMoney = (n) => `${CURRENCY}${Number(n || 0).toFixed(2)}`;

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "telebirr", label: "Telebirr", needsReference: true },
  { value: "cbe_birr", label: "CBE Birr", needsReference: true },
  { value: "mobile_banking", label: "Mobile banking", needsReference: true },
  { value: "paypal", label: "PayPal" },
  { value: "apple_pay", label: "Apple Pay" },
  { value: "other", label: "Other" },
];
export const methodLabel = (value) =>
  (PAYMENT_METHODS.find((m) => m.value === value) || { label: value }).label;

async function request(method, path, body) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) throw new Error("Please log in again.");
    // 403/409/400 carry a clear reason from the server: show it as it is
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json;
}

// { page: 2, status: "paid", search: "" }  ->  "?page=2&status=paid"   (empty values are dropped)
const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, v);
  });
  const text = q.toString();
  return text ? `?${text}` : "";
};

export const billing = {
  // ---- bills
  billableOrders: async () => (await request("GET", "/invoices/billable-orders")).data,
  listInvoices: (params) => request("GET", `/invoices${qs(params)}`), // { data, meta }
  getInvoice: async (id) => (await request("GET", `/invoices/${id}`)).data,
  createInvoice: async (orderId) => (await request("POST", "/invoices", { orderId })).data,
  hold: async (id) => (await request("POST", `/invoices/${id}/hold`)).data,
  resume: async (id) => (await request("POST", `/invoices/${id}/resume`)).data,
  // body: { method, amount?, tendered?, transactionId? }  ->  { invoice, change, orderCompleted }
  pay: async (id, body) => (await request("POST", `/invoices/${id}/payments`, body)).data,
  summary: async (date) => (await request("GET", `/invoices/summary${qs({ date })}`)).data,
  // ---- the order list (cashier sees every order)
  listOrders: (params) => request("GET", `/orders${qs(params)}`), // { data, meta }
  // ---- payments & refunds
  listPayments: (params) => request("GET", `/payments${qs(params)}`),
  listRefunds: (params) => request("GET", `/refunds${qs(params)}`),
  requestRefund: async (body) => (await request("POST", "/refunds", body)).data,
  decideRefund: async (id, decision) => (await request("PATCH", `/refunds/${id}`, { decision })).data,
  // ---- customers (look up / add a walk-in customer)
  listCustomers: (params) => request("GET", `/customers${qs(params)}`), // { data, meta }
  getCustomer: async (id) => (await request("GET", `/customers/${id}`)).data,
  createCustomer: async (body) => (await request("POST", "/customers", body)).data,
  // ---- restaurant pricing numbers (public): tax rate, delivery fee, currency
  pricing: async () => (await request("GET", "/orders/pricing")).data,
  // ---- cash drawer
  currentSession: async () => (await request("GET", "/cash-sessions/current")).data,
  openSession: async (openingAmount) => (await request("POST", "/cash-sessions/open", { openingAmount })).data,
  closeSession: async (countedAmount, notes) =>
    (await request("POST", "/cash-sessions/close", { countedAmount, notes })).data,
  sessions: async () => (await request("GET", "/cash-sessions")).data,
};

// Loads something when the page opens (and again when `deps` change). Optional polling.
//   const { data, meta, loading, error, reload } = useLoad(() => billing.listInvoices({ status: "unpaid" }), [], 10000)
// The loader may return an array, or { data, meta } (the list endpoints).
export function useLoad(loader, deps = [], pollMs = 0) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: "" });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async (quiet = false) => {
    if (!quiet) setState((s) => ({ ...s, loading: true }));
    try {
      const out = await loaderRef.current();
      const isList = out && typeof out === "object" && !Array.isArray(out) && "data" in out && "meta" in out;
      setState({ data: isList ? out.data : out, meta: isList ? out.meta : null, loading: false, error: "" });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, []);

  useEffect(() => {
    reload();
    if (!pollMs) return undefined;
    const timer = setInterval(() => reload(true), pollMs); // quiet: no flicker
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, pollMs]);

  return { ...state, reload };
}

// ======================= device preferences (this till only) ===================
const PREFS_KEY = "cashier_prefs";
export function getCashierPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return {
      defaultMethod: PAYMENT_METHODS.some((m) => m.value === saved.defaultMethod) ? saved.defaultMethod : "cash",
      autoReceipt: saved.autoReceipt !== false,
    };
  } catch {
    return { defaultMethod: "cash", autoReceipt: true };
  }
}
export function saveCashierPrefs(patch) {
  const next = { ...getCashierPrefs(), ...patch };
  localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  return next;
}
