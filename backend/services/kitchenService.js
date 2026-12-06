// backend/services/kitchenService.js - LAYER 3: what the kitchen screens need.
const kitchenModel = require("../models/kitchenModel");
const { queueScore, PRIORITY_AGING_MINUTES } = require("./orderRules");
const { httpError } = require("../utils/httpError");

const DELAYED_AFTER_MINUTES = 15;

const VIEWS = {
  pending: ["pending"],
  preparing: ["preparing"],
  ready: ["ready"],
  active: ["pending", "preparing", "ready"],
  history: ["served", "completed", "cancelled"],
};

const round1 = (n) =>
  n === null || n === undefined ? null : Math.round(Number(n) * 10) / 10;

exports.queue = async (restaurantId, query) => {
  const view = String(query.status || "pending");
  const statuses = VIEWS[view];
  if (!statuses)
    throw httpError(
      400,
      `status must be one of: ${Object.keys(VIEWS).join(", ")}.`,
    );
  const limit = Math.min(200, Math.max(1, Number(query.limit) || 50));

  const rows = await kitchenModel.listOrders(restaurantId, statuses, limit);
  const items = await kitchenModel.itemsForOrders(rows.map((r) => r.id));
  const itemsByOrder = new Map();
  for (const it of items) {
    if (!itemsByOrder.has(it.order_id)) itemsByOrder.set(it.order_id, []);
    itemsByOrder.get(it.order_id).push({
      id: it.id,
      menuItemId: it.menu_item_id,
      name: it.name,
      image: it.image_url,
      qty: it.quantity,
      notes: it.special_instructions,
      status: it.item_status,
      progress: it.preparation_progress,
    });
  }

  const orders = rows.map((r) => {
    const waiting = Math.max(0, Number(r.waiting_minutes) || 0);
    const list = itemsByOrder.get(r.id) || [];
    return {
      id: r.id,
      orderNumber: r.order_number,
      type: r.order_type,
      status: r.status,
      isVip: !!r.is_vip,
      priority: Number(r.priority) || 0,
      // VIP first, but a long wait also earns points, so nobody waits forever
      score: queueScore(Number(r.priority) || 0, waiting),
      waitingMinutes: waiting,
      cookingMinutes:
        r.cooking_minutes === null
          ? null
          : Math.max(0, Number(r.cooking_minutes)),
      delayed: r.status === "pending" && waiting >= DELAYED_AFTER_MINUTES,
      tables: r.table_numbers ? String(r.table_numbers).split(",") : [],
      customerName: r.customer_name || null,
      waiterName: r.waiter_name || null,
      notes: r.notes,
      createdAt: r.ordered_at,
      updatedAt: r.updated_at,
      cookingStartedAt: r.cooking_started_at || null,
      cookingFinishedAt: r.cooking_finished_at || null,
      items: list,
      itemCount: list.reduce((sum, i) => sum + i.qty, 0),
    };
  });

  // Work queue: highest score first, then the one waiting longest. History: newest first (as read).
  if (view !== "history") {
    orders.sort(
      (a, b) =>
        b.score - a.score || b.waitingMinutes - a.waitingMinutes || a.id - b.id,
    );
  }
  return orders;
};

exports.stats = async (restaurantId) => {
  const s = await kitchenModel.stats(restaurantId, DELAYED_AFTER_MINUTES);
  return {
    pending: Number(s.pending),
    preparing: Number(s.preparing),
    ready: Number(s.ready),
    doneToday: Number(s.done_today),
    delayed: Number(s.delayed_count),
    vipWaiting: Number(s.vip_waiting),
    avgCookingMinutes: round1(s.avg_cooking),
    avgWaitMinutes: round1(s.avg_wait),
    agingMinutes: PRIORITY_AGING_MINUTES,
  };
};

const stockStatus = (stock, min) =>
  stock <= 0 ? "out" : stock <= min ? "low" : "ok";

exports.ingredients = async (restaurantId, onlyAlerts) => {
  const rows = await kitchenModel.ingredients(restaurantId);
  const list = rows.map((r) => {
    const stock = Number(r.current_stock);
    const min = Number(r.min_stock_level);
    const reserved = Number(r.reserved);
    return {
      id: r.id,
      name: r.name,
      unit: r.unit,
      stock,
      min,
      max: r.max_stock_level === null ? null : Number(r.max_stock_level),
      reserved,
      available: stock - reserved,
      image: r.image_url,
      status: stockStatus(stock, min),
    };
  });
  return onlyAlerts ? list.filter((i) => i.status !== "ok") : list;
};

exports.performance = async (restaurantId, daysRaw) => {
  const days = Math.min(90, Math.max(1, Number(daysRaw) || 7));
  const [daily, topDishes] = await Promise.all([
    kitchenModel.daily(restaurantId, days),
    kitchenModel.topDishes(restaurantId, days),
  ]);
  return {
    days,
    daily: daily.map((d) => ({
      day: d.report_day,
      orders: Number(d.orders),
      avgCookingMinutes: round1(d.avg_cooking),
      avgWaitMinutes: round1(d.avg_wait),
    })),
    topDishes: topDishes.map((d) => ({
      name: d.name,
      quantity: Number(d.quantity),
    })),
  };
};
