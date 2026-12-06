// backend/services/reservationService.js
import db from "../config/database.js";

const ALLOWED_STATUSES = [
  "pending",
  "confirmed",
  "seated",
  "cancelled",
  "no_show",
];

export const normalizeStatus = (val) => {
  const s = String(val || "pending")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  if (s === "canceled") return "cancelled";
  if (s === "checked_in" || s === "checkedin") return "seated";
  return ALLOWED_STATUSES.includes(s) ? s : "pending";
};

export const formatDateOnly = (val) => {
  if (!val) return "";
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
};

export const formatTimeShort = (val) => {
  if (!val) return "19:00";
  return String(val).slice(0, 5);
};

export const toSqlTime = (val) => {
  const short = formatTimeShort(val || "19:00");
  return short.length === 5 ? `${short}:00` : short;
};

const splitFullName = (fullName) => {
  const parts = String(fullName || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstName = (parts[0] || "Guest").slice(0, 50);
  const lastName = (parts.slice(1).join(" ") || "Customer").slice(0, 50);
  return { firstName, lastName };
};

const formatReservationRow = (row) => ({
  id: row.id,
  customer_id: row.customer_id,
  customer_name:
    String(row.customer_name || "").trim() ||
    `${row.first_name || ""} ${row.last_name || ""}`.trim(),
  customer_phone: row.customer_phone || "",
  table_id: row.table_id,
  table_number: row.table_number,
  table_label: row.table_number
    ? `Table ${row.table_number}`
    : `Table #${row.table_id}`,
  restaurant_id: row.restaurant_id || null,
  restaurant_name: row.restaurant_name || "Main Restaurant",
  reservation_date: formatDateOnly(row.reservation_date),
  reservation_time: formatTimeShort(row.reservation_time),
  guest_count: Number(row.guest_count),
  special_request: row.special_request || "",
  status: row.status,
  created_by: row.created_by || null,
  created_at: row.created_at,
});

export async function resolveCustomerId({
  customer_id,
  customer_name,
  customer_phone,
}) {
  if (customer_id) {
    return Number(customer_id);
  }

  const rawName = String(customer_name || "").trim();
  const phone = String(customer_phone || "")
    .trim()
    .slice(0, 20);
  if (!rawName && !phone) return null;

  if (phone) {
    const [byPhone] = await db.query(
      "SELECT id FROM customers WHERE phone = ? LIMIT 1",
      [phone],
    );
    if (byPhone.length) return byPhone[0].id;
  }

  const { firstName, lastName } = splitFullName(rawName || "Walk-in Guest");

  const [byFullName] = await db.query(
    "SELECT id FROM customers WHERE first_name = ? AND last_name = ? LIMIT 1",
    [firstName, lastName],
  );
  if (byFullName.length) return byFullName[0].id;

  const [inserted] = await db.query(
    "INSERT INTO customers (first_name, last_name, phone) VALUES (?, ?, ?)",
    [firstName, lastName, phone || "N/A"],
  );
  return inserted.insertId;
}

export async function syncTableStatus(tableId, status) {
  if (!tableId) return;

  if (status === "cancelled" || status === "no_show") {
    await db.query("UPDATE tables SET status = ? WHERE id = ?", [
      "available",
      tableId,
    ]);
  } else if (status === "seated") {
    await db.query("UPDATE tables SET status = ? WHERE id = ?", [
      "occupied",
      tableId,
    ]);
  } else if (status === "confirmed") {
    await db.query("UPDATE tables SET status = ? WHERE id = ?", [
      "reserved",
      tableId,
    ]);
  }
}

export async function listReservations(filters = {}) {
  const { status, date, customer_id, table_id, search } = filters;

  let sql = `
    SELECT
      r.id,
      r.customer_id,
      r.table_id,
      r.reservation_date,
      r.reservation_time,
      r.guest_count,
      r.special_request,
      r.status,
      r.created_by,
      r.created_at,
      c.first_name,
      c.last_name,
      TRIM(CONCAT_WS(' ', c.first_name, c.last_name)) AS customer_name,
      c.phone AS customer_phone,
      t.table_number,
      t.restaurant_id,
      rest.name AS restaurant_name
    FROM reservations r
    INNER JOIN customers c ON r.customer_id = c.id
    INNER JOIN tables t ON r.table_id = t.id
    LEFT JOIN restaurants rest ON t.restaurant_id = rest.id
    WHERE 1=1
  `;
  const params = [];

  if (status && status !== "all") {
    sql += " AND r.status = ?";
    params.push(normalizeStatus(status));
  }

  if (date) {
    sql += " AND r.reservation_date = ?";
    params.push(formatDateOnly(date));
  }

  if (customer_id) {
    sql += " AND r.customer_id = ?";
    params.push(Number(customer_id));
  }

  if (table_id) {
    sql += " AND r.table_id = ?";
    params.push(Number(table_id));
  }

  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    sql +=
      " AND (c.first_name LIKE ? OR c.last_name LIKE ? OR CONCAT_WS(' ', c.first_name, c.last_name) LIKE ? OR c.phone LIKE ? OR CAST(r.id AS CHAR) LIKE ? OR CAST(t.table_number AS CHAR) LIKE ? OR rest.name LIKE ?)";
    params.push(q, q, q, q, q, q, q);
  }

  sql += " ORDER BY r.reservation_date ASC, r.reservation_time ASC, r.id DESC";

  const [rows] = await db.query(sql, params);
  return rows.map(formatReservationRow);
}

export async function getReservationRecordById(id) {
  const [rows] = await db.query(
    `
    SELECT
      r.id,
      r.customer_id,
      r.table_id,
      r.reservation_date,
      r.reservation_time,
      r.guest_count,
      r.special_request,
      r.status,
      r.created_by,
      r.created_at,
      c.first_name,
      c.last_name,
      TRIM(CONCAT_WS(' ', c.first_name, c.last_name)) AS customer_name,
      c.phone AS customer_phone,
      t.table_number,
      t.restaurant_id,
      rest.name AS restaurant_name
    FROM reservations r
    INNER JOIN customers c ON r.customer_id = c.id
    INNER JOIN tables t ON r.table_id = t.id
    LEFT JOIN restaurants rest ON t.restaurant_id = rest.id
    WHERE r.id = ?
    LIMIT 1
    `,
    [id],
  );

  return rows.length ? formatReservationRow(rows[0]) : null;
}

export async function createReservationRecord(payload, userId = null) {
  const resolvedTableId = Number(payload.table_id);
  if (!resolvedTableId) {
    const err = new Error("Valid table_id is required.");
    err.statusCode = 400;
    throw err;
  }

  const resolvedCustomerId = await resolveCustomerId(payload);
  if (!resolvedCustomerId) {
    const err = new Error(
      "Customer is required (customer_id or customer_name).",
    );
    err.statusCode = 400;
    throw err;
  }

  const dateStr = formatDateOnly(payload.reservation_date);
  if (!dateStr) {
    const err = new Error("reservation_date is required.");
    err.statusCode = 400;
    throw err;
  }

  const timeSql = toSqlTime(payload.reservation_time);
  const guests = Math.max(1, Number(payload.guest_count) || 1);
  const nextStatus = normalizeStatus(payload.status);
  const specialRequest = payload.special_request
    ? String(payload.special_request).trim()
    : null;

  const [result] = await db.query(
    `
    INSERT INTO reservations (
      customer_id,
      table_id,
      reservation_date,
      reservation_time,
      guest_count,
      special_request,
      status,
      created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      resolvedCustomerId,
      resolvedTableId,
      dateStr,
      timeSql,
      guests,
      specialRequest,
      nextStatus,
      userId,
    ],
  );

  await syncTableStatus(resolvedTableId, nextStatus);
  return getReservationRecordById(result.insertId);
}

export async function updateReservationRecord(id, payload) {
  const [existingRows] = await db.query(
    "SELECT * FROM reservations WHERE id = ? LIMIT 1",
    [id],
  );

  if (!existingRows.length) {
    return null;
  }

  const current = existingRows[0];

  let customerId = current.customer_id;
  if (
    payload.customer_id !== undefined ||
    payload.customer_name !== undefined ||
    payload.customer_phone !== undefined
  ) {
    const resolved = await resolveCustomerId({
      customer_id: payload.customer_id ?? current.customer_id,
      customer_name: payload.customer_name,
      customer_phone: payload.customer_phone,
    });
    if (resolved) customerId = resolved;
  }

  const tableId =
    payload.table_id !== undefined
      ? Number(payload.table_id)
      : current.table_id;

  const reservationDate =
    payload.reservation_date !== undefined
      ? formatDateOnly(payload.reservation_date)
      : formatDateOnly(current.reservation_date);

  const reservationTime =
    payload.reservation_time !== undefined
      ? toSqlTime(payload.reservation_time)
      : toSqlTime(current.reservation_time);

  const guestCount =
    payload.guest_count !== undefined
      ? Math.max(1, Number(payload.guest_count) || 1)
      : current.guest_count;

  const specialRequest =
    payload.special_request !== undefined
      ? String(payload.special_request || "").trim() || null
      : current.special_request;

  const status =
    payload.status !== undefined
      ? normalizeStatus(payload.status)
      : current.status;

  await db.query(
    `
    UPDATE reservations
    SET
      customer_id = ?,
      table_id = ?,
      reservation_date = ?,
      reservation_time = ?,
      guest_count = ?,
      special_request = ?,
      status = ?
    WHERE id = ?
    `,
    [
      customerId,
      tableId,
      reservationDate,
      reservationTime,
      guestCount,
      specialRequest,
      status,
      id,
    ],
  );

  await syncTableStatus(tableId, status);
  return getReservationRecordById(id);
}

export async function deleteReservationRecord(id) {
  const [rows] = await db.query(
    "SELECT * FROM reservations WHERE id = ? LIMIT 1",
    [id],
  );

  if (!rows.length) {
    return false;
  }

  const target = rows[0];
  await db.query("DELETE FROM reservations WHERE id = ?", [id]);

  if (target.table_id) {
    await db.query("UPDATE tables SET status = ? WHERE id = ?", [
      "available",
      target.table_id,
    ]);
  }

  return true;
}
