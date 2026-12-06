// backend/services/employeeService.js
const employeeModel = require("../models/employeeModel");
const { withTransaction } = require("../utils/transaction");
const { httpError } = require("../utils/httpError");

const text = (value, label, { required = false, max = 100 } = {}) => {
  const s = String(value === undefined || value === null ? "" : value).trim();
  if (required && !s) throw httpError(400, `${label} is required.`);
  if (s.length > max) throw httpError(400, `${label} must be at most ${max} characters.`);
  return s || null;
};

const parseId = (value, label) => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw httpError(400, `Invalid ${label}.`);
  return n;
};

const toEmployee = (r) => ({
  id: r.id,
  userId: r.user_id || null,
  firstName: r.first_name || '',
  lastName: r.last_name || '',
  fullName: `${r.first_name || ''} ${r.last_name || ''}`.trim(),
  position: r.position || 'Staff',
  phone: r.phone || r.user_phone || '',
  email: r.email || '',
  hireDate: r.hire_date || '',
  salary: Number(r.salary || 0),
  isActive: Boolean(r.is_active),
  role: r.role_name || 'Staff'
});

exports.list = async (actor, query = {}) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const rows = await employeeModel.list(restaurantId, {
    search: String(query.search || "").trim().slice(0, 50),
  });
  return rows.map(toEmployee);
};

exports.create = async (actor, body = {}) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const data = {
    userId: body.userId ? parseId(body.userId, "user id") : null,
    firstName: text(body.firstName, "First name", { required: true, max: 50 }),
    lastName: text(body.lastName, "Last name", { required: true, max: 50 }),
    position: text(body.position, "Position", { max: 50 }),
    phone: text(body.phone, "Phone", { max: 30 }),
    hireDate: body.hireDate || null,
    salary: Number(body.salary || 0),
    isActive: body.isActive !== undefined ? Boolean(body.isActive) : true
  };

  const id = await withTransaction(async (conn) => {
    return await employeeModel.create(conn, restaurantId, data);
  });

  const created = await employeeModel.find(null, restaurantId, id);
  return toEmployee(created);
};

exports.update = async (actor, idRaw, body = {}) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const id = parseId(idRaw, "employee id");

  const existing = await employeeModel.find(null, restaurantId, id);
  if (!existing) throw httpError(404, "Employee not found.");

  const fields = {};
  if (body.firstName !== undefined) fields.first_name = text(body.firstName, "First name", { required: true, max: 50 });
  if (body.lastName !== undefined) fields.last_name = text(body.lastName, "Last name", { required: true, max: 50 });
  if (body.position !== undefined) fields.position = text(body.position, "Position", { max: 50 });
  if (body.phone !== undefined) fields.phone = text(body.phone, "Phone", { max: 30 });
  if (body.salary !== undefined) fields.salary = Number(body.salary || 0);
  if (body.isActive !== undefined) fields.is_active = Boolean(body.isActive);

  await withTransaction(async (conn) => {
    await employeeModel.update(conn, id, fields);
  });

  const updated = await employeeModel.find(null, restaurantId, id);
  return toEmployee(updated);
};

exports.remove = async (actor, idRaw) => {
  const restaurantId = actor?.restaurantId || actor?.restaurant_id || 1;
  const id = parseId(idRaw, "employee id");

  await withTransaction(async (conn) => {
    const existing = await employeeModel.find(conn, restaurantId, id);
    if (!existing) throw httpError(404, "Employee not found.");
    await employeeModel.remove(conn, id);
  });

  return { id, deleted: true };
};