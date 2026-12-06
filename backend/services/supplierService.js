// backend/services/supplierService.js
const supplierModel = require("../models/supplierModel");
const { withTransaction } = require("../utils/transaction");
const { httpError } = require("../utils/httpError");

const text = (value, label, { required = false, max = 150 } = {}) => {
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

const toSupplier = (r) => ({
  id: r.id,
  name: r.name,
  contactPerson: r.contact_person || "",
  phone: r.phone || "",
  email: r.email || "",
  address: r.address || "",
  paymentTerms: r.payment_terms || "",
  ingredientCount: Number(r.ingredient_count || 0),
});

exports.list = async (actor, query = {}) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const rows = await supplierModel.list(restaurantId, {
    search: String(query.search || "")
      .trim()
      .slice(0, 50),
  });
  return rows.map(toSupplier);
};

exports.create = async (actor, body = {}) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const data = {
    name: text(body.name, "Supplier name", { required: true, max: 100 }),
    contactPerson: text(body.contactPerson, "Contact person", { max: 100 }),
    phone: text(body.phone, "Phone", { max: 50 }),
    email: text(body.email, "Email", { max: 100 }),
    address: text(body.address, "Address", { max: 500 }),
    paymentTerms: text(body.paymentTerms, "Payment terms", { max: 100 }),
  };

  if (await supplierModel.findByName(null, restaurantId, data.name)) {
    throw httpError(409, "A supplier with this name already exists.");
  }

  const id = await withTransaction(async (conn) => {
    return await supplierModel.create(conn, restaurantId, data);
  });

  const created = await supplierModel.find(null, restaurantId, id);
  return toSupplier(created);
};

exports.update = async (actor, idRaw, body = {}) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const id = parseId(idRaw, "supplier id");

  const existing = await supplierModel.find(null, restaurantId, id);
  if (!existing) throw httpError(404, "Supplier not found.");

  const fields = {};
  if (body.name !== undefined)
    fields.name = text(body.name, "Supplier name", {
      required: true,
      max: 100,
    });
  if (body.contactPerson !== undefined)
    fields.contact_person = text(body.contactPerson, "Contact person", {
      max: 100,
    });
  if (body.phone !== undefined)
    fields.phone = text(body.phone, "Phone", { max: 50 });
  if (body.email !== undefined)
    fields.email = text(body.email, "Email", { max: 100 });
  if (body.address !== undefined)
    fields.address = text(body.address, "Address", { max: 500 });
  if (body.paymentTerms !== undefined)
    fields.payment_terms = text(body.paymentTerms, "Payment terms", {
      max: 100,
    });

  if (
    fields.name &&
    fields.name.toLowerCase() !== String(existing.name).toLowerCase()
  ) {
    if (await supplierModel.findByName(null, restaurantId, fields.name)) {
      throw httpError(409, "A supplier with this name already exists.");
    }
  }

  await withTransaction(async (conn) => {
    await supplierModel.update(conn, id, fields);
  });

  const updated = await supplierModel.find(null, restaurantId, id);
  return toSupplier(updated);
};

exports.remove = async (actor, idRaw) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const id = parseId(idRaw, "supplier id");

  await withTransaction(async (conn) => {
    const existing = await supplierModel.find(conn, restaurantId, id);
    if (!existing) throw httpError(404, "Supplier not found.");
    await supplierModel.remove(conn, id);
  });

  return { id, deleted: true };
};
