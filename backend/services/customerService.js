// backend/services/customerService.js
const customerModel = require("../models/customerModel");
const { withTransaction } = require("../utils/transaction");
const { httpError } = require("../utils/httpError");

const text = (value, label, { required = false, max = 100 } = {}) => {
  const s = String(value === undefined || value === null ? "" : value).trim();
  if (required && !s) throw httpError(400, `${label} is required.`);
  if (s.length > max)
    throw httpError(400, `${label} must be at most ${max} characters.`);
  return s || null;
};

const parseId = (value, label) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw httpError(400, `Invalid ${label}.`);
  return n;
};

const toCustomer = (r) => ({
  id: r.id,
  firstName: r.first_name || "",
  lastName: r.last_name || "",
  fullName: `${r.first_name || ""} ${r.last_name || ""}`.trim(),
  email: r.email || "",
  phone: r.phone || "",
  loyaltyPoints: Number(r.loyalty_points || 0),
  totalOrders: Number(r.total_orders || 0),
  totalSpent: Number(r.total_spent || 0),
  isVip: Boolean(r.is_vip),
  registeredAt: r.registered_at,
});

exports.list = async (actor, query = {}) => {
  const rows = await customerModel.list(1, {
    search: String(query.search || "")
      .trim()
      .slice(0, 50),
  });
  return rows.map(toCustomer);
};

exports.create = async (actor, body = {}) => {
  const data = {
    firstName: text(body.firstName, "First name", { required: true, max: 50 }),
    lastName: text(body.lastName, "Last name", { required: true, max: 50 }),
    email: text(body.email, "Email", { max: 100 }),
    phone: text(body.phone, "Phone", { required: true, max: 20 }),
    loyaltyPoints: Number(body.loyaltyPoints || 0),
    totalOrders: Number(body.totalOrders || 0),
    totalSpent: Number(body.totalSpent || 0),
    isVip: Boolean(body.isVip),
  };

  const id = await withTransaction(async (conn) => {
    return await customerModel.create(conn, data);
  });

  const created = await customerModel.find(null, id);
  return toCustomer(created);
};

exports.update = async (actor, idRaw, body = {}) => {
  const id = parseId(idRaw, "customer id");
  const existing = await customerModel.find(null, id);
  if (!existing) throw httpError(404, "Customer not found.");

  const fields = {};
  if (body.firstName !== undefined)
    fields.first_name = text(body.firstName, "First name", {
      required: true,
      max: 50,
    });
  if (body.lastName !== undefined)
    fields.last_name = text(body.lastName, "Last name", {
      required: true,
      max: 50,
    });
  if (body.email !== undefined)
    fields.email = text(body.email, "Email", { max: 100 });
  if (body.phone !== undefined)
    fields.phone = text(body.phone, "Phone", { required: true, max: 20 });
  if (body.loyaltyPoints !== undefined)
    fields.loyalty_points = Number(body.loyaltyPoints || 0);
  if (body.isVip !== undefined) fields.is_vip = Boolean(body.isVip);

  await withTransaction(async (conn) => {
    await customerModel.update(conn, id, fields);
  });

  const updated = await customerModel.find(null, id);
  return toCustomer(updated);
};

exports.remove = async (actor, idRaw) => {
  const id = parseId(idRaw, "customer id");
  await withTransaction(async (conn) => {
    const existing = await customerModel.find(conn, id);
    if (!existing) throw httpError(404, "Customer not found.");
    await customerModel.remove(conn, id);
  });
  return { id, deleted: true };
};
