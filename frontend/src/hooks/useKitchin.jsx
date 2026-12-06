// src/hooks/useKitchen.js
// Everything the kitchen screens need, from the REAL API only (no mock, no localStorage data):
//   GET   /api/orders?status=...        the list (summaries)
//   GET   /api/orders/:id               one full order with its dishes
//   PATCH /api/orders/:id/status        pending -> preparing -> ready
//   PATCH /api/orders/:id/items/:itemId one dish: status / progress (0-100)
// Errors THROW an Error carrying the server's reason, so a page can show it.
import { useCallback, useEffect, useRef, useState } from "react";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const getToken = () => localStorage.getItem("token") || sessionStorage.getItem("token");

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    if (res.status === 401) throw new Error("Please log in again.");
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json;
}

export const kitchenApi = {
  // List + the dishes of each order (the list has no dishes, so each order is read in full)
  async listFull(statuses, limit = 50) {
    const { data } = await request("GET", `/orders?status=${statuses.join(",")}&limit=${limit}`);
    const full = await Promise.all(data.map((o) => request("GET", `/orders/${o.id}`).then((r) => r.data)));
    return full;
  },
  changeStatus: async (id, status) => (await request("PATCH", `/orders/${id}/status`, { status })).data,
  updateItem: async (orderId, itemId, patch) =>
    (await request("PATCH", `/orders/${orderId}/items/${itemId}`, patch)).data,
};

// Loads orders in the given statuses, newest data every `pollMs` (default 8 s), oldest order first.
export function useKitchenOrders(statuses, pollOverride, newestFirst = false) {
  const pollMs = pollOverride === undefined ? getPrefs().refreshSeconds * 1000 : pollOverride; // default: the Settings page
  const [state, setState] = useState({ orders: null, loading: true, error: "" });
  const key = statuses.join(",");
  const keyRef = useRef(key);
  keyRef.current = key;

  const reload = useCallback(async (quiet = false) => {
    if (!quiet) setState((s) => ({ ...s, loading: true }));
    try {
      const orders = await kitchenApi.listFull(keyRef.current.split(","));
      orders.sort((a, b) => {
        // oldest first; orders placed in the same second keep their number order
        const diff = new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id;
        return newestFirst ? -diff : diff;
      });
      setState({ orders, loading: false, error: "" });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [newestFirst]);

  useEffect(() => {
    reload();
    if (!pollMs) return undefined;
    const timer = setInterval(() => reload(true), pollMs);
    return () => clearInterval(timer);
  }, [key, pollMs, reload]);

  return { ...state, reload };
}

// ---------------------------- small helpers ----------------------------------
export const minutesSince = (value) => {
  if (!value) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
};
export const clock = (value) =>
  value ? new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—";
export const whereText = (order) =>
  order.tables && order.tables.length
    ? `Table ${order.tables.map((t) => t.number).join(", ")}`
    : String(order.type || "").replace("_", " ");
// No priority column exists on the order, so urgency comes from how long it has waited.
export const urgency = (minutes) => (minutes >= 20 ? "high" : minutes >= 10 ? "medium" : "low");
export const URGENCY_STYLE = {
  high: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

// ============================ stock, stats, report =============================
const qs = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.set(k, v);
  });
  const text = q.toString();
  return text ? `?${text}` : "";
};

export const stockApi = {
  list: (params) => request("GET", `/inventory/ingredients${qs(params)}`), // { data, summary, meta }
  get: async (id) => (await request("GET", `/inventory/ingredients/${id}`)).data,
  alerts: () => request("GET", "/inventory/alerts"), // { data, summary }
  movements: (params) => request("GET", `/inventory/movements${qs(params)}`), // { data, meta }
  // body: { type: "waste"|"adjustment"|"purchase", quantity, direction?, reason }
  adjust: async (id, body) => (await request("POST", `/inventory/ingredients/${id}/adjust`, body)).data,
};

export const statsApi = {
  stats: async (date) => (await request("GET", `/kitchen/stats${qs({ date })}`)).data,
  report: async (from, to) => (await request("GET", `/kitchen/report${qs({ from, to })}`)).data,
  settings: async () => (await request("GET", "/kitchen/settings")).data,
};

// Loads something when the page opens (and again when `deps` change). Optional polling.
// The loader may return an array / object, or { data, ...rest } (the list endpoints): `extra` has the rest.
export function useRemote(loader, deps = [], pollMs = 0) {
  const [state, setState] = useState({ data: null, extra: null, loading: true, error: "" });
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async (quiet = false) => {
    if (!quiet) setState((s) => ({ ...s, loading: true }));
    try {
      const out = await loaderRef.current();
      const isList = out && typeof out === "object" && !Array.isArray(out) && "data" in out && out.success !== undefined;
      setState({ data: isList ? out.data : out, extra: isList ? out : null, loading: false, error: "" });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, []);

  useEffect(() => {
    reload();
    if (!pollMs) return undefined;
    const timer = setInterval(() => reload(true), pollMs);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, pollMs]);

  return { ...state, reload };
}

// ======================= device preferences (this screen only) =================
// These are about THIS kitchen tablet (sound, refresh speed), so they live in the browser.
const PREFS_KEY = "kitchen_prefs";
const DEFAULT_PREFS = { sound: true, refreshSeconds: 8 };
export const REFRESH_CHOICES = [5, 8, 15, 30];

export function getPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return {
      sound: saved.sound !== false,
      refreshSeconds: REFRESH_CHOICES.includes(saved.refreshSeconds) ? saved.refreshSeconds : DEFAULT_PREFS.refreshSeconds,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}
export function savePrefs(patch) {
  const next = { ...getPrefs(), ...patch };
  localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  return next;
}

// A short two-tone beep. Browsers only allow sound after the person has touched the page once.
export function beep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [880, 1175].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.18);
      osc.stop(ctx.currentTime + i * 0.18 + 0.15);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {
    /* no sound available: ignore */
  }
}

export const unitText = (n, unit) => `${Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 })} ${unit}`;
export const STOCK_STYLE = {
  ok: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  low: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  critical: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-400",
  out: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400",
};
export const STOCK_LABEL = { ok: "In stock", low: "Low stock", critical: "Critical", out: "Out of stock" };
export const STOCK_BAR = { ok: "bg-emerald-500", low: "bg-amber-500", critical: "bg-orange-500", out: "bg-rose-500" };
