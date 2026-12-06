// backend/services/inventoryService.js
const inventoryModel = require("../models/inventoryModel");
const supplierModel = require("../models/supplierModel");
const purchaseOrderModel = require("../models/purchaseOrderModel");
const userModel = require("../models/userModel");
const { withTransaction } = require("../utils/transaction");
const { httpError } = require("../utils/httpError");

const contextOf = async (actor) => {
  const userId = actor?.userId || actor?.id || null;
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  let employeeId = null;
  if (userId) {
    try {
      const links = await userModel.findLinkedIds(userId);
      employeeId = links ? links.employee_id : null;
    } catch (e) {}
  }
  return { userId, restaurantId, employeeId };
};
exports.contextOf = contextOf;

const parseId = (value, label) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw httpError(400, `Invalid ${label}.`);
  return n;
};
exports.parseId = parseId;

const toNumber = (
  value,
  label,
  { min = 0, max = 10000000, decimals = 2 } = {},
) => {
  const n = Number(value);
  if (
    value === "" ||
    value === null ||
    value === undefined ||
    !Number.isFinite(n)
  ) {
    throw httpError(400, `${label} must be a number.`);
  }
  if (n < min) throw httpError(400, `${label} must be ${min} or more.`);
  if (n > max) throw httpError(400, `${label} is too large.`);
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
};
exports.toNumber = toNumber;

const text = (value, label, { required = false, max = 100 } = {}) => {
  const s = String(value === undefined || value === null ? "" : value).trim();
  if (required && !s) throw httpError(400, `${label} is required.`);
  if (s.length > max)
    throw httpError(400, `${label} must be at most ${max} characters.`);
  return s || null;
};
exports.text = text;

const stockStatus = (stock, min) =>
  stock <= 0 ? "out" : stock <= min ? "low" : "ok";

// Mapped precisely to your MySQL schema columns
const toIngredient = (r) => {
  const stock = Number(r.current_stock || 0);
  const min = Number(r.min_stock_level || 0);
  const cost = Number(r.cost_per_unit || 0);
  return {
    id: r.id,
    name: r.name,
    unit: r.unit,
    stock,
    min,
    max:
      r.max_stock_level === null || r.max_stock_level === undefined
        ? null
        : Number(r.max_stock_level),
    cost, // matches item.cost in frontend
    stockValue: Math.round(stock * cost * 100) / 100,
    available: stock, // database schema doesn't track reserved separately
    image: r.image_url || null,
    supplierId: r.supplier_id || null,
    supplierName: r.supplier_name || null,
    status: stockStatus(stock, min),
    updatedAt: r.updated_at,
  };
};

exports.list = async (actor, query = {}) => {
  const ctx = await contextOf(actor);
  const rows = await inventoryModel.listIngredients(ctx.restaurantId, {
    search: String(query.search || "")
      .trim()
      .slice(0, 50),
    supplierId: query.supplierId
      ? parseId(query.supplierId, "supplier id")
      : null,
  });
  let list = rows.map(toIngredient);
  if (query.status) {
    if (!["ok", "low", "out"].includes(query.status))
      throw httpError(400, "status must be ok, low or out.");
    list = list.filter((i) => i.status === query.status);
  }
  return list;
};

exports.summary = async (actor) => {
  const ctx = await contextOf(actor);
  const s = await inventoryModel.summary(ctx.restaurantId);
  return {
    total: Number(s?.total || 0),
    out: Number(s?.out_count || 0),
    low: Number(s?.low_count || 0),
    stockValue: Math.round(Number(s?.stock_value || 0) * 100) / 100,
  };
};

exports.adjust = async (actor, idRaw, body = {}) => {
  const ctx = await contextOf(actor);
  const id = parseId(idRaw, "ingredient id");
  const type = String(body.type || "");
  if (!["add", "remove", "set"].includes(type))
    throw httpError(400, 'type must be "add", "remove" or "set".');
  const quantity = toNumber(body.quantity, "Quantity", {
    min: type === "set" ? 0 : 0.01,
  });
  const note = text(body.note, "Note", { max: 255 });

  await withTransaction(async (conn) => {
    const ing = await inventoryModel.findIngredient(
      conn,
      ctx.restaurantId,
      id,
      true,
    );
    if (!ing) throw httpError(404, "Ingredient not found.");
    const current = Number(ing.current_stock);
    const delta =
      type === "add"
        ? quantity
        : type === "remove"
          ? -quantity
          : Math.round((quantity - current) * 100) / 100;
    if (current + delta < -1e-9)
      throw httpError(
        409,
        `Only ${current} ${ing.unit} in stock, so ${quantity} cannot be removed.`,
      );
    if (delta === 0) throw httpError(409, "The stock is already this amount.");
    await inventoryModel.addStock(conn, id, delta);
    const label =
      type === "add"
        ? "Stock added"
        : type === "remove"
          ? "Removed (waste / loss)"
          : "Stock count";
    await inventoryModel.insertMovement(conn, {
      ingredientId: id,
      type: "adjustment",
      quantity: delta,
      note: note ? `${label}: ${note}` : label,
      employeeId: ctx.employeeId,
    });
  });
  return toIngredient(
    await inventoryModel.findIngredient(null, ctx.restaurantId, id),
  );
};
