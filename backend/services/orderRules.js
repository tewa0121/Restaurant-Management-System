// backend/services/orderRules.js
// The ORDER rules in ONE place. Nothing here touches the database, so it is easy to test.
// Change a rule here and the whole system follows.

const ORDER_TYPES = ["dine_in", "takeaway", "delivery"];
const STATUSES = ["pending", "preparing", "ready", "served", "completed", "cancelled"];

const MAX_QTY_PER_ITEM = 20;
const MAX_ITEMS_PER_ORDER = 50;
const MAX_ITEM_NOTE = 255;
const MAX_ORDER_NOTE = 500;
const PRIORITY_AGING_MINUTES = 15; // every 15 minutes of waiting is worth one priority point

// An error that carries an HTTP status, so a controller can answer with the right code
const rulesError = (status, message) =>
  Object.assign(new Error(message), { status, statusCode: status });

// ---------------------------------------------------------------------------
// STATUS FLOW (matches the orders.status column in your database)
//   pending -> preparing -> ready -> served -> completed
//   cancelled is possible before the food is ready
// ---------------------------------------------------------------------------
const TRANSITIONS = {
  pending: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["served"],
  served: ["completed"],
  completed: [],
  cancelled: [],
};

// Which role may make which move. Manager and admin may make any move the flow allows.
// (A customer may only cancel THEIR OWN order. The service checks ownership.)
const ROLE_MOVES = {
  kitchen: { pending: ["preparing"], preparing: ["ready"] },
  waiter: { pending: ["cancelled"], ready: ["served"] },
  cashier: { served: ["completed"] },
  customer: { pending: ["cancelled"] },
};

const canMove = (role, from, to) => {
  if (!TRANSITIONS[from] || !TRANSITIONS[from].includes(to)) return false;
  if (role === "admin" || role === "manager") return true;
  return Boolean(ROLE_MOVES[role] && ROLE_MOVES[role][from] && ROLE_MOVES[role][from].includes(to));
};

// Throws a clear error when a move is not allowed
const assertMove = (role, from, to) => {
  if (!STATUSES.includes(to)) throw rulesError(400, "Unknown order status.");
  if (!TRANSITIONS[from] || !TRANSITIONS[from].includes(to)) {
    throw rulesError(409, `An order that is "${from}" cannot become "${to}".`);
  }
  if (!canMove(role, from, to)) {
    throw rulesError(403, "Your role is not allowed to make this change.");
  }
};

// ---------------------------------------------------------------------------
// REQUEST VALIDATION: never trust what the browser sends
// ---------------------------------------------------------------------------
const isPositiveInt = (n) => Number.isInteger(n) && n > 0;

// Cleans the item list. Prices are NOT accepted here on purpose:
// the server reads the real price from the menu table.
const normalizeItems = (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw rulesError(400, "An order needs at least one item.");
  }

  const merged = new Map(); // the same dish sent twice becomes one line
  for (const raw of rawItems) {
    const menuItemId = Number(raw && (raw.menuItemId ?? raw.id));
    const quantity = Number(raw && raw.quantity);
    const notes = String((raw && raw.notes) || "").trim();

    if (!isPositiveInt(menuItemId)) throw rulesError(400, "Each item needs a valid dish id.");
    if (!isPositiveInt(quantity)) throw rulesError(400, "Quantity must be a whole number of 1 or more.");
    if (notes.length > MAX_ITEM_NOTE) {
      throw rulesError(400, `An item note can have at most ${MAX_ITEM_NOTE} characters.`);
    }

    const line = merged.get(menuItemId);
    if (line) {
      line.quantity += quantity;
      if (notes && !line.notes.includes(notes)) {
        line.notes = line.notes ? `${line.notes}; ${notes}` : notes;
      }
    } else {
      merged.set(menuItemId, { menuItemId, quantity, notes });
    }
  }

  const items = [...merged.values()];
  if (items.length > MAX_ITEMS_PER_ORDER) {
    throw rulesError(400, `An order can have at most ${MAX_ITEMS_PER_ORDER} different dishes.`);
  }
  for (const item of items) {
    if (item.quantity > MAX_QTY_PER_ITEM) {
      throw rulesError(400, `You can order at most ${MAX_QTY_PER_ITEM} of the same dish.`);
    }
  }
  return items;
};

// Checks and cleans a whole "create order" request
const validateOrderRequest = (body = {}) => {
  const orderType = String(body.orderType || "").trim();
  if (!ORDER_TYPES.includes(orderType)) {
    throw rulesError(400, `Order type must be one of: ${ORDER_TYPES.join(", ")}.`);
  }

  const items = normalizeItems(body.items);

  const notes = String(body.notes || "").trim();
  if (notes.length > MAX_ORDER_NOTE) {
    throw rulesError(400, `Order notes can have at most ${MAX_ORDER_NOTE} characters.`);
  }

  let tableId = null;
  if (orderType === "dine_in") {
    tableId = Number(body.tableId);
    if (!isPositiveInt(tableId)) throw rulesError(400, "A dine-in order needs a table.");
  }

  let delivery = null;
  if (orderType === "delivery") {
    const d = body.delivery || {};
    const address = String(d.address || "").trim();
    const phone = String(d.phone || "").trim();
    const instructions = String(d.instructions || "").trim();
    if (!address) throw rulesError(400, "A delivery order needs an address.");
    if (address.length > 500) throw rulesError(400, "The address is too long.");
    if (!/^[+0-9()\-\s]{7,20}$/.test(phone)) {
      throw rulesError(400, "A delivery order needs a valid phone number.");
    }
    delivery = { address, phone, instructions };
  }

  const code = String(body.discountCode || "").trim().toUpperCase();
  if (code.length > 50) throw rulesError(400, "The discount code is too long.");

  return { orderType, tableId, items, notes, delivery, discountCode: code || null };
};

// ---------------------------------------------------------------------------
// MONEY: calculated in whole cents (0.1 + 0.2 gives 0.30000000000000004 in decimals)
// ---------------------------------------------------------------------------
const toCents = (amount) => Math.round(Number(amount) * 100);
const fromCents = (cents) => cents / 100;

// lines:    [{ unitPrice, quantity }]   (unitPrice comes from the DATABASE)
// discount: null or { type: "percentage" | "fixed_amount", value }
// Tax is charged on the price AFTER the discount.
const calculateTotals = ({ lines, discount = null, taxRatePercent = 0, deliveryFee = 0 }) => {
  const subtotal = lines.reduce((sum, l) => sum + toCents(l.unitPrice) * l.quantity, 0);

  let discountCents = 0;
  if (discount && subtotal > 0) {
    const value = Number(discount.value) || 0;
    if (discount.type === "percentage") {
      discountCents = Math.round((subtotal * Math.min(Math.max(value, 0), 100)) / 100);
    } else if (discount.type === "fixed_amount") {
      discountCents = toCents(value);
    }
  }
  discountCents = Math.min(Math.max(discountCents, 0), subtotal); // never more than the food costs

  const taxable = subtotal - discountCents;
  const tax = Math.round((taxable * (Number(taxRatePercent) || 0)) / 100);
  const fee = Math.max(0, toCents(deliveryFee));
  const total = taxable + tax + fee;

  return {
    subtotal: fromCents(subtotal),
    discount: fromCents(discountCents),
    tax: fromCents(tax),
    deliveryFee: fromCents(fee),
    total: fromCents(total),
  };
};

// ---------------------------------------------------------------------------
// ORDER NUMBER and KITCHEN PRIORITY
// ---------------------------------------------------------------------------
// ORD-20261102-0007  (17 characters, the orders.order_number column holds 20)
const makeOrderNumber = (date, sequence) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `ORD-${y}${m}${d}-${String(sequence).padStart(4, "0")}`;
};

// VIP customers get priority 1, everyone else 0 (stored in kitchen_queue.priority)
const priorityFor = (isVip) => (isVip ? 1 : 0);

// The kitchen sorts by this score, highest first.
// A regular order that waited 15 minutes ties with a brand-new VIP order,
// so nobody waits forever on a busy night.
const queueScore = (priority, waitingMinutes) =>
  Number(priority || 0) + Math.floor(Math.max(0, Number(waitingMinutes) || 0) / PRIORITY_AGING_MINUTES);

module.exports = {
  ORDER_TYPES,
  STATUSES,
  TRANSITIONS,
  MAX_QTY_PER_ITEM,
  PRIORITY_AGING_MINUTES,
  rulesError,
  canMove,
  assertMove,
  normalizeItems,
  validateOrderRequest,
  calculateTotals,
  makeOrderNumber,
  priorityFor,
  queueScore,
};