// ============================================================================
// services/orderService.js   -  LAYER 3: THE RULES OF AN ORDER
// ----------------------------------------------------------------------------
// This file answers the questions:
//   - what may be ordered, by whom, and for how much?          (create, quote)
//   - who can see which orders?                                (list, get)
//   - what is the life of an order, and who moves it forward?  (changeStatus)
//   - what happens to tables, kitchen, stock and promo codes at each step?
//
// THE LIFE OF AN ORDER
//
//   pending ──► preparing ──► ready ──► served ──► completed
//      │            │
//      └────────────┴──► cancelled
//
//   pending   -> preparing   kitchen, manager       (cooking starts, stock is deducted)
//   preparing -> ready       kitchen, manager       (also automatic when every dish is ready)
//   ready     -> served      waiter, cashier, manager
//   ready/served -> completed   cashier, manager    (paid and finished)
//   pending   -> cancelled   customer (own), waiter, cashier, manager
//   preparing -> cancelled   manager only           (stock is put back)
//   Admin may do everything.
// ============================================================================
const orderModel = require("../models/orderModel");
const userModel = require("../models/userModel");
const pricing = require("./pricingService");
const { withTransaction } = require("../utils/transaction");
const { httpError } = require("../utils/httpError");

// ----------------------------- constants ------------------------------------
const ORDER_STATUSES = [
  "pending",
  "preparing",
  "ready",
  "served",
  "completed",
  "cancelled",
];
const ORDER_TYPES = ["dine_in", "takeaway", "delivery", "online"];
const CUSTOMER_TYPES = ["takeaway", "delivery", "online"]; // a customer cannot sit at a table through the website
const ITEM_STATUSES = ["pending", "preparing", "ready"];
const ACTIVE_STATUSES = ["pending", "preparing", "ready", "served"];

// who may move an order from one status to another
const TRANSITIONS = {
  pending: {
    preparing: ["kitchen", "manager"],
    cancelled: ["customer", "waiter", "cashier", "manager"],
  },
  preparing: { ready: ["kitchen", "manager"], cancelled: ["manager"] },
  ready: {
    served: ["waiter", "cashier", "manager"],
    completed: ["cashier", "manager"],
  },
  served: { completed: ["cashier", "manager"] },
  completed: {},
  cancelled: {},
};

const ROLE_ALIASES = {
  "super administrator": "admin",
  superadmin: "admin",
  admin: "admin",
  "restaurant manager": "manager",
  manager: "manager",
  cashier: "cashier",
  "kitchen staff": "kitchen",
  kitchen: "kitchen",
  waiter: "waiter",
  customer: "customer",
};
const normalizeRole = (value) => {
  const key = String(value || "")
    .trim()
    .toLowerCase();
  return ROLE_ALIASES[key] || key;
};

const label = (status) => status.charAt(0).toUpperCase() + status.slice(1);
const dollars = (value) => Number(value);

// ------------------------------- the actor -----------------------------------
// "Who is asking?" The token only has the USER id. Orders store the CUSTOMER id
// (for customers) or the EMPLOYEE id (for waiters), so we translate once here.
const resolveActor = async (actor) => {
  const role = normalizeRole(actor.role);
  const links = actor.userId
    ? await userModel.findLinkedIds(actor.userId)
    : null;
  const ctx = {
    userId: actor.userId,
    role,
    restaurantId: actor.restaurantId || links?.restaurant_id || 1,
    customerId: links ? links.customer_id : null,
    employeeId: links ? links.employee_id : null,
  };
  // The visibility rule used by every query (see scopeClause in orderModel.js)
  ctx.scope =
    role === "customer"
      ? { type: "customer", id: ctx.customerId || 0 }
      : role === "waiter"
        ? { type: "waiter", id: ctx.employeeId || 0 }
        : null; // cashier, kitchen, manager, admin see every order
  return ctx;
};

// ------------------------------- mappers -------------------------------------
// Database names -> the field names the React pages use.
const toItem = (row) => ({
  id: row.id,
  menuItemId: row.menu_item_id,
  name: row.name,
  image: row.image_url,
  qty: row.quantity,
  price: dollars(row.unit_price),
  subtotal: dollars(row.subtotal),
  notes: row.special_instructions,
  status: row.item_status,
  progress: row.preparation_progress,
});

const toOrder = (row, items, tables) => ({
  id: row.id,
  orderNumber: row.order_number,
  type: row.order_type,
  status: row.status,
  statusLabel: label(row.status),
  subtotal: dollars(row.subtotal),
  discount: dollars(row.discount_amount),
  tax: dollars(row.tax_amount),
  deliveryFee:
    row.delivery_fee !== null && row.delivery_fee !== undefined
      ? dollars(row.delivery_fee)
      : 0,
  total: dollars(row.total_amount),
  notes: row.notes,
  createdAt: row.ordered_at,
  updatedAt: row.updated_at,
  cookingStartedAt: row.cooking_started_at || null,
  cookingFinishedAt: row.cooking_finished_at || null,
  customer: row.customer_id
    ? {
        id: row.customer_id,
        name: row.customer_name,
        phone: row.customer_phone,
      }
    : null,
  waiter: row.waiter_id ? { id: row.waiter_id, name: row.waiter_name } : null,
  tables: tables.map((t) => ({
    id: t.id,
    number: String(t.table_number),
    zone: t.section,
  })),
  items: items.map(toItem),
  itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  delivery: row.delivery_address
    ? {
        address: row.delivery_address,
        phone: row.delivery_contact_phone,
        instructions: row.delivery_instructions,
      }
    : null,
});

const toSummary = (row) => ({
  id: row.id,
  orderNumber: row.order_number,
  type: row.order_type,
  status: row.status,
  statusLabel: label(row.status),
  total: dollars(row.total_amount),
  itemCount: Number(row.item_count),
  tables: row.table_numbers ? String(row.table_numbers).split(",") : [],
  customerName: row.customer_name || null,
  customerPhone: row.customer_phone || null,
  waiterName: row.waiter_name || null,
  notes: row.notes,
  createdAt: row.ordered_at,
  updatedAt: row.updated_at,
});

// ------------------------------ validation -----------------------------------
const parseId = (value, what) => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0)
    throw httpError(400, `Invalid ${what}.`);
  return id;
};

// Reads the dishes of a request. Merges duplicates. The browser may send price/name,
// but we only keep id, quantity and notes: prices come from the database.
const parseLines = (items) => {
  if (!Array.isArray(items) || items.length === 0)
    throw httpError(400, "Add at least one dish to the order.");
  if (items.length > 50)
    throw httpError(400, "An order can have at most 50 different dishes.");

  const merged = new Map();
  for (const raw of items) {
    const menuItemId = parseId(raw && (raw.id ?? raw.menuItemId), "dish");
    const qty = Number(raw.qty ?? raw.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99)
      throw httpError(
        400,
        "Each dish quantity must be a whole number from 1 to 99.",
      );
    const notes = raw.notes ? String(raw.notes).trim().slice(0, 255) : "";

    const key = `${menuItemId}|${notes}`;
    if (merged.has(key)) {
      const line = merged.get(key);
      line.qty += qty;
      if (line.qty > 99)
        throw httpError(
          400,
          "Each dish quantity must be a whole number from 1 to 99.",
        );
    } else {
      merged.set(key, { menuItemId, qty, notes });
    }
  }
  return [...merged.values()];
};

const PHONE = /^[0-9+\s-]{8,15}$/;

const parseOrderInput = (body, ctx) => {
  const orderType = String(body.orderType || body.type || "").trim();
  if (!ORDER_TYPES.includes(orderType))
    throw httpError(
      400,
      `Order type must be one of: ${ORDER_TYPES.join(", ")}.`,
    );
  if (ctx.role === "customer" && !CUSTOMER_TYPES.includes(orderType)) {
    throw httpError(403, "Customers can order for delivery or pickup only.");
  }

  const input = {
    orderType,
    lines: parseLines(body.items),
    promoCode: body.promoCode ? String(body.promoCode).trim().slice(0, 50) : "",
    useLoyalty: body.useLoyalty === true,
    tableIds: [],
    delivery: null,
    notes: body.notes ? String(body.notes).trim().slice(0, 500) : "",
    customerId: null,
  };

  // Who is the customer? A customer is themself. Staff may attach a customer (optional).
  if (ctx.role === "customer") {
    if (!ctx.customerId)
      throw httpError(
        400,
        "Your account has no customer profile. Please contact the restaurant.",
      );
    input.customerId = ctx.customerId;
  } else if (
    body.customerId !== undefined &&
    body.customerId !== null &&
    body.customerId !== ""
  ) {
    input.customerId = parseId(body.customerId, "customer");
  }

  if (orderType === "dine_in") {
    const ids = Array.isArray(body.tableIds)
      ? body.tableIds
      : body.tableId
        ? [body.tableId]
        : [];
    if (ids.length === 0)
      throw httpError(400, "Choose at least one table for a dine-in order.");
    if (ids.length > 5)
      throw httpError(400, "An order can use at most 5 tables.");
    input.tableIds = [...new Set(ids.map((id) => parseId(id, "table")))];
  }

  if (orderType === "delivery") {
    const d = body.delivery || {};
    const address = String(d.address || "").trim();
    const phone = String(d.phone || "").trim();
    if (!address) throw httpError(400, "A delivery address is required.");
    if (!PHONE.test(phone))
      throw httpError(400, "A valid delivery phone number is required.");
    const name = String(d.name || "").trim();
    const extra = String(d.instructions || "").trim();
    input.delivery = {
      address: address.slice(0, 500),
      phone,
      // the table has no "name" column, so the contact name is kept at the start of the instructions
      instructions:
        [name ? `Contact: ${name}.` : "", extra]
          .filter(Boolean)
          .join(" ")
          .slice(0, 500) || null,
    };
  }

  // There is no payment column on orders: the payment is taken by the cashier later (billing module).
  // The customer's wish is kept in the notes so the cashier can see it.
  if (body.paymentMethod) {
    const wish = `[Payment preference: ${String(body.paymentMethod).replace(/_/g, " ")}]`;
    input.notes = [input.notes, wish].filter(Boolean).join(" ").slice(0, 500);
  }

  return input;
};

// Loads the dishes from the DATABASE and checks they can be ordered.
const loadLines = async (conn, restaurantId, lines) => {
  const ids = [...new Set(lines.map((l) => l.menuItemId))];
  const found = await orderModel.findMenuItemsByIds(ids, restaurantId, conn);
  const byId = new Map(found.map((m) => [m.id, m]));

  return lines.map((l) => {
    const dish = byId.get(l.menuItemId);
    if (!dish) throw httpError(400, `Dish #${l.menuItemId} does not exist.`);
    if (!dish.is_available || !dish.category_active)
      throw httpError(409, `"${dish.name}" is not available right now.`);
    return {
      ...l,
      name: dish.name,
      unitPriceCents: pricing.toCents(dish.price),
    };
  });
};

// =========================== THE QUOTE (shared) ===============================
// Builds the full price of an order WITHOUT saving anything. Used by "quote"
// (price preview) and by "create" (inside its transaction), so the preview
// and the real order can never disagree.
const buildQuote = async (conn, ctx, input, { strict }) => {
  const settings = await orderModel.getSettings(ctx.restaurantId, conn);
  const rules = pricing.pricingFromSettings(settings);

  const lines = await loadLines(conn, ctx.restaurantId, input.lines);

  if (
    input.customerId &&
    ctx.role !== "customer" &&
    !(await orderModel.findCustomerById(input.customerId, conn))
  ) {
    throw httpError(400, "Customer not found.");
  }

  if (input.orderType === "dine_in") {
    const tables = await orderModel.findTablesByIds(
      input.tableIds,
      ctx.restaurantId,
      conn,
    );
    if (tables.length !== input.tableIds.length)
      throw httpError(400, "One of the selected tables does not exist.");
    const broken = tables.find((t) => t.status === "out_of_order");
    if (broken)
      throw httpError(409, `Table ${broken.table_number} is out of order.`);
  }

  const subtotalCents = lines.reduce(
    (sum, l) => sum + l.unitPriceCents * l.qty,
    0,
  );

  const discount = await pricing.resolveDiscount({
    conn,
    restaurantId: ctx.restaurantId,
    customerId: input.customerId,
    promoCode: input.promoCode,
    useLoyalty: input.useLoyalty,
    subtotalCents,
    pricing: rules,
    strict,
  });

  const totals = pricing.computeTotals({
    subtotalCents,
    discountCents: discount.discountCents,
    taxRate: rules.taxRate,
    deliveryFeeCents: rules.deliveryFeeCents,
    orderType: input.orderType,
  });

  const loyalty = await pricing.loyaltyStatus(input.customerId, rules, conn);
  return { rules, lines, discount, totals, loyalty };
};

// ================================ PUBLIC API ==================================

// GET /orders/pricing  (public): the numbers the cart needs for its estimate
exports.getPricingInfo = async (restaurantId) => {
  const rules = pricing.pricingFromSettings(
    await orderModel.getSettings(restaurantId),
  );
  return {
    taxRate: rules.taxRate,
    deliveryFee: pricing.fromCents(rules.deliveryFeeCents),
    currency: rules.currency,
    loyalty: {
      minOrders: rules.loyaltyMinOrders,
      percent: rules.loyaltyPercent,
    },
  };
};

// POST /orders/quote: the exact price, nothing is saved
exports.quoteOrder = async (actor, body) => {
  const ctx = await resolveActor(actor);
  const input = parseOrderInput(body, ctx);
  const q = await buildQuote(null, ctx, input, { strict: false }); // a wrong promo code is reported, not fatal

  return {
    items: q.lines.map((l) => ({
      id: l.menuItemId,
      name: l.name,
      qty: l.qty,
      price: pricing.fromCents(l.unitPriceCents),
      lineTotal: pricing.fromCents(l.unitPriceCents * l.qty),
    })),
    subtotal: pricing.fromCents(q.totals.subtotalCents),
    discount: pricing.fromCents(q.totals.discountCents),
    tax: pricing.fromCents(q.totals.taxCents),
    taxRate: q.rules.taxRate,
    deliveryFee: pricing.fromCents(q.totals.deliveryFeeCents),
    total: pricing.fromCents(q.totals.totalCents),
    currency: q.rules.currency,
    promo:
      input.promoCode || input.useLoyalty
        ? {
            applied: !q.discount.rejected && q.discount.discountCents > 0,
            kind: q.discount.kind,
            code: q.discount.code,
            message: q.discount.message,
          }
        : null,
    loyalty: q.loyalty,
  };
};

// POST /orders: place an order. Everything below is ONE transaction.
exports.createOrder = async (actor, body) => {
  const ctx = await resolveActor(actor);
  const input = parseOrderInput(body, ctx);

  const orderId = await withTransaction(async (conn) => {
    const q = await buildQuote(conn, ctx, input, { strict: true }); // a wrong promo code STOPS the order

    // 1. count the promo code use FIRST. This takes the lock on the promo row before anything
    //    else touches it. (Inserting the order first would lock the promo row "for reading"
    //    through the foreign key, and two customers would then block each other = deadlock.)
    //    The check "used_count < usage_limit" is done by MySQL itself.
    if (q.discount.discountId) {
      const used = await orderModel.bumpDiscountUsage(
        conn,
        q.discount.discountId,
      );
      if (!used)
        throw httpError(409, "This promo code has reached its usage limit.");
    }

    // 2. the order itself
    const created = await orderModel.insertOrder(conn, {
      restaurantId: ctx.restaurantId,
      orderNumber: null,
      customerId: input.customerId,
      waiterId: ctx.role === "waiter" ? ctx.employeeId : null,
      discountId: q.discount.discountId,
      orderType: input.orderType,
      subtotalCents: q.totals.subtotalCents,
      taxCents: q.totals.taxCents,
      discountCents: q.totals.discountCents,
      totalCents: q.totals.totalCents,
      notes: input.notes || null,
    });

    // 3. its dishes, its kitchen ticket, its table(s) or delivery details
    await orderModel.insertOrderItems(conn, created.id, q.lines);
    await orderModel.insertKitchenQueue(conn, created.id);

    if (input.orderType === "dine_in") {
      await orderModel.insertOrderTables(conn, created.id, input.tableIds);
      await orderModel.occupyTables(conn, input.tableIds); // the guests are sitting down
    }
    if (input.orderType === "delivery") {
      await orderModel.insertDelivery(conn, created.id, {
        ...input.delivery,
        feeCents: q.totals.deliveryFeeCents,
      });
    }

    return created.id;
  });

  return exports.readOrder(orderId, ctx.restaurantId, null); // read back without the visibility rule
};

// Reads one full order (header + dishes + tables)
exports.readOrder = async (id, restaurantId, scope, conn) => {
  const row = await orderModel.findOrderRow(id, restaurantId, scope, conn);
  if (!row) throw httpError(404, "Order not found.");
  const [items, tables] = await Promise.all([
    orderModel.findItemsByOrder(id, conn),
    orderModel.findTablesByOrder(id, conn),
  ]);
  return toOrder(row, items, tables);
};

// GET /orders/:id
exports.getOrder = async (actor, id) => {
  const ctx = await resolveActor(actor);
  return exports.readOrder(
    parseId(id, "order id"),
    ctx.restaurantId,
    ctx.scope,
  );
};

// GET /orders?status=pending,preparing&type=dine_in&tableId=3&search=1005&from=2025-01-01&to=2025-01-31&page=1&limit=20
exports.listOrders = async (actor, query) => {
  const ctx = await resolveActor(actor);
  const f = {};

  if (query.status) {
    f.statuses = String(query.status)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const bad = f.statuses.find((s) => !ORDER_STATUSES.includes(s));
    if (bad)
      throw httpError(
        400,
        `Unknown status "${bad}". Use: ${ORDER_STATUSES.join(", ")}.`,
      );
  }
  if (query.active === "true") f.statuses = ACTIVE_STATUSES;
  if (query.type) {
    if (!ORDER_TYPES.includes(query.type))
      throw httpError(
        400,
        `Order type must be one of: ${ORDER_TYPES.join(", ")}.`,
      );
    f.type = query.type;
  }
  if (query.tableId) f.tableId = parseId(query.tableId, "table");
  if (query.search) f.search = String(query.search).trim().slice(0, 30);
  for (const key of ["from", "to"]) {
    if (query[key]) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(query[key]))
        throw httpError(400, `"${key}" must look like 2025-01-31.`);
      f[key] = query[key];
    }
  }
  f.page = query.page ? parseId(query.page, "page") : 1;
  f.limit = query.limit ? parseId(query.limit, "limit") : 50;
  if (f.limit > 200) throw httpError(400, "The limit cannot be more than 200.");

  const { rows, total } = await orderModel.listOrders(
    ctx.restaurantId,
    f,
    ctx.scope,
  );
  return {
    orders: rows.map(toSummary),
    meta: {
      page: f.page,
      limit: f.limit,
      total,
      pages: Math.max(1, Math.ceil(total / f.limit)),
    },
  };
};

// ============================== STATUS CHANGES ================================

// Takes stock out of the kitchen's storeroom for the dishes being cooked.
const deductInventory = async (conn, order, ctx, itemIds) => {
  const needs = await orderModel.findRecipeNeeds(conn, order.id, itemIds);
  for (const need of needs) {
    const quantity = Number(need.needed).toFixed(2);
    await orderModel.changeIngredientStock(conn, need.ingredient_id, -quantity);
    await orderModel.insertStockMovement(conn, {
      ingredientId: need.ingredient_id,
      type: "usage",
      quantity,
      reference: order.order_number,
      note: `Used by ${order.order_number}`,
      employeeId: ctx.employeeId,
    });
  }
};

// Puts stock back when an order is cancelled after cooking started.
const restoreInventory = async (conn, order, ctx) => {
  const used = await orderModel.findNetUsage(conn, order.order_number);
  for (const u of used) {
    const quantity = Number(u.net).toFixed(2);
    await orderModel.changeIngredientStock(conn, u.ingredient_id, +quantity);
    await orderModel.insertStockMovement(conn, {
      ingredientId: u.ingredient_id,
      type: "return",
      quantity,
      reference: order.order_number,
      note: `Order ${order.order_number} cancelled`,
      employeeId: ctx.employeeId,
    });
  }
};

// A dine-in table goes to "cleaning" when its LAST open order is finished
const releaseTables = async (conn, order) => {
  const tables = await orderModel.findTablesByOrder(order.id, conn);
  for (const t of tables) {
    if (
      (await orderModel.countActiveOrdersOnTable(conn, t.id, order.id)) === 0
    ) {
      await orderModel.markTableForCleaning(conn, t.id);
    }
  }
};

// Does everything that must happen WITH a status change. No permission check here:
// the callers decide who may do it.
const applyStatusChange = async (conn, order, newStatus, ctx) => {
  if (newStatus === "preparing") {
    await orderModel.markCookingStarted(conn, order.id);
    await orderModel.setAllItems(conn, order.id, {
      onlyFrom: "pending",
      status: "preparing",
      progress: 0,
    });
    await deductInventory(conn, order, ctx);
  }

  if (newStatus === "ready") {
    await orderModel.markCookingFinished(conn, order.id);
    await orderModel.setAllItems(conn, order.id, {
      status: "ready",
      progress: 100,
    });
  }

  if (newStatus === "completed") {
    if (order.customer_id)
      await orderModel.bumpCustomerStats(
        conn,
        order.customer_id,
        Math.round(Number(order.total_amount) * 100),
      );
    await releaseTables(conn, order);
  }

  if (newStatus === "cancelled") {
    if (order.status === "preparing") await restoreInventory(conn, order, ctx); // stock was taken, give it back
    if (order.discount_id)
      await orderModel.releaseDiscountUsage(conn, order.discount_id); // the promo use is free again
    await releaseTables(conn, order);
  }

  await orderModel.updateOrderStatus(conn, order.id, newStatus);
};

// PATCH /orders/:id/status   body: { status: 'preparing' }
exports.changeStatus = async (actor, id, newStatus) => {
  const ctx = await resolveActor(actor);
  const orderId = parseId(id, "order id");
  if (!ORDER_STATUSES.includes(newStatus))
    throw httpError(
      400,
      `Status must be one of: ${ORDER_STATUSES.join(", ")}.`,
    );

  await withTransaction(async (conn) => {
    // Lock the order: a second request for the same order waits here until we commit
    const order = await orderModel.lockOrder(conn, orderId, ctx.restaurantId);
    if (!order) throw httpError(404, "Order not found.");
    // Hide orders this user may not see (same rule as the list)
    if (
      !(await orderModel.findOrderRow(
        orderId,
        ctx.restaurantId,
        ctx.scope,
        conn,
      ))
    )
      throw httpError(404, "Order not found.");

    const allowedRoles = TRANSITIONS[order.status][newStatus];
    if (!allowedRoles)
      throw httpError(
        409,
        `An order cannot go from "${order.status}" to "${newStatus}".`,
      );
    if (ctx.role !== "admin" && !allowedRoles.includes(ctx.role)) {
      throw httpError(
        403,
        `Your role cannot change an order from "${order.status}" to "${newStatus}".`,
      );
    }

    await applyStatusChange(conn, order, newStatus, ctx);
  });

  return exports.readOrder(orderId, ctx.restaurantId, null);
};

// PATCH /orders/:id/items/:itemId   body: { status?: 'preparing', progress?: 60 }   (kitchen)
exports.updateItemProgress = async (actor, id, itemId, body) => {
  const ctx = await resolveActor(actor);
  const orderId = parseId(id, "order id");
  const dishId = parseId(itemId, "item id");

  let { status, progress } = body || {};
  if (status === undefined && progress === undefined)
    throw httpError(400, "Send a status or a progress value.");
  if (status !== undefined && !ITEM_STATUSES.includes(status))
    throw httpError(
      400,
      `Item status must be one of: ${ITEM_STATUSES.join(", ")}.`,
    );
  if (progress !== undefined) {
    progress = Number(progress);
    if (!Number.isInteger(progress) || progress < 0 || progress > 100)
      throw httpError(400, "Progress must be a whole number from 0 to 100.");
  }

  await withTransaction(async (conn) => {
    const order = await orderModel.lockOrder(conn, orderId, ctx.restaurantId);
    if (!order) throw httpError(404, "Order not found.");
    if (order.status !== "preparing")
      throw httpError(
        409,
        "Dishes can only be updated while the order is being prepared.",
      );

    const item = await orderModel.findOrderItem(conn, orderId, dishId);
    if (!item) throw httpError(404, "Dish not found in this order.");

    // Keep status and progress consistent with each other
    if (progress === undefined)
      progress =
        status === "ready"
          ? 100
          : status === "pending"
            ? 0
            : item.preparation_progress;
    if (status === undefined)
      status =
        progress >= 100 ? "ready" : progress > 0 ? "preparing" : "pending";
    if (status === "ready") progress = 100;

    await orderModel.updateOrderItem(conn, dishId, status, progress);

    // When the LAST dish is ready, the whole order becomes ready by itself
    if ((await orderModel.countItemsNotReady(conn, orderId)) === 0) {
      await applyStatusChange(conn, order, "ready", ctx);
    }
  });

  return exports.readOrder(orderId, ctx.restaurantId, null);
};

// POST /orders/:id/items   body: { items: [{ id, qty, notes }] }   (waiter adds dishes to an open table)
exports.addItems = async (actor, id, body) => {
  const ctx = await resolveActor(actor);
  const orderId = parseId(id, "order id");
  const newLines = parseLines(body && body.items);

  await withTransaction(async (conn) => {
    const order = await orderModel.lockOrder(conn, orderId, ctx.restaurantId);
    if (!order) throw httpError(404, "Order not found.");
    if (
      !(await orderModel.findOrderRow(
        orderId,
        ctx.restaurantId,
        ctx.scope,
        conn,
      ))
    )
      throw httpError(404, "Order not found.");
    if (order.order_type !== "dine_in")
      throw httpError(400, "Dishes can only be added to a dine-in order.");
    if (!["pending", "preparing"].includes(order.status))
      throw httpError(
        409,
        `Dishes cannot be added to an order that is "${order.status}".`,
      );

    const lines = await loadLines(conn, ctx.restaurantId, newLines);
    const itemIds = await orderModel.insertOrderItems(conn, orderId, lines);

    // Recalculate the totals from ALL the dishes
    const settings = pricing.pricingFromSettings(
      await orderModel.getSettings(ctx.restaurantId, conn),
    );
    const subtotalCents = await orderModel.sumItemsCents(conn, orderId);

    let discountCents = 0;
    if (order.discount_id) {
      const d = await orderModel.findDiscountById(order.discount_id, conn);
      discountCents =
        d && d.discount_type === "percentage"
          ? Math.round((subtotalCents * Number(d.value)) / 100)
          : Math.min(d ? pricing.toCents(d.value) : 0, subtotalCents);
    } else {
      discountCents = Math.min(
        pricing.toCents(order.discount_amount),
        subtotalCents,
      ); // keep an existing loyalty discount
    }

    const totals = pricing.computeTotals({
      subtotalCents,
      discountCents,
      taxRate: settings.taxRate,
      deliveryFeeCents: 0,
      orderType: "dine_in",
    });
    await orderModel.updateOrderTotals(conn, orderId, totals);

    // If the kitchen already started, the new dishes use stock now
    if (order.status === "preparing")
      await deductInventory(conn, order, ctx, itemIds);
  });

  return exports.readOrder(orderId, ctx.restaurantId, null);
};
