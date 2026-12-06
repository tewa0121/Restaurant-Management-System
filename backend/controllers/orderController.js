
const pool = require("../config/database");

// ------------------------------------------------------------------ small helpers
const STAFF_ROLE = /admin|manager|waiter|cashier|kitchen|chef/;
const roleOf = (u) => String((u && (u.role || u.role_name)) || "").toLowerCase();
const isStaff = (u) => STAFF_ROLE.test(roleOf(u));
const canManage = (u) => /admin|manager/.test(roleOf(u));
const restaurantOf = (u) => (u && u.restaurant_id) || 1;

const STATUSES = ["pending", "preparing", "ready", "served", "completed", "cancelled"];
const ORDER_TYPES = ["dine_in", "takeaway", "delivery", "online"];
const PAY_METHODS = ["cash", "card", "mobile_banking", "telebirr", "cbe_birr", "paypal", "apple_pay", "other"];
const TRANSFER_METHODS = ["mobile_banking", "telebirr", "cbe_birr"]; // money sent to a restaurant account
const PAY_LABEL = {
  cash: "Cash", card: "Card", mobile_banking: "Bank transfer", telebirr: "Telebirr",
  cbe_birr: "CBE Birr", paypal: "PayPal", apple_pay: "Apple Pay", other: "Other",
};

const money = (v) => Number(Number(v || 0).toFixed(2));

const fail = (status, message) => {
  const e = new Error(message);
  e.status = status;
  return e;
};

const normalizeType = (raw) => {
  const t = String(raw || "takeaway").toLowerCase().replace(/[\s-]+/g, "_");
  if (t === "pickup") return "takeaway";
  return ORDER_TYPES.includes(t) ? t : "takeaway";
};

// Runs a handler and turns thrown errors into { success:false, message }
const handle = (fn, okStatus = 200) => async (req, res) => {
  try {
    const data = await fn(req);
    return res.status(okStatus).json({ success: true, data });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ success: false, message: err.message });
    console.error("order error:", err);
    return res.status(500).json({
      success: false,
      message: err.sqlMessage || err.message || "Something went wrong on the server.",
    });
  }
};

const withTx = async (fn) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const out = await fn(conn);
    await conn.commit();
    return out;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

// Columns that can be written. Generated columns (order_items.subtotal) are left out:
// MySQL refuses any value for them, which is what made every earlier order fail.
const colCache = {};
const writableCols = (table) => {
  if (!colCache[table]) {
    colCache[table] = pool
      .query(`SHOW COLUMNS FROM \`${table}\``)
      .then(([cols]) => new Set(cols.filter((c) => !/GENERATED/i.test(String(c.Extra || ""))).map((c) => c.Field)))
      .catch((e) => { delete colCache[table]; throw e; });
  }
  return colCache[table];
};

const insertDynamic = async (conn, table, data) => {
  const allowed = await writableCols(table);
  const keys = Object.keys(data).filter((k) => allowed.has(k) && data[k] !== undefined);
  const [r] = await conn.query(
    `INSERT INTO \`${table}\` (${keys.map((k) => `\`${k}\``).join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`,
    keys.map((k) => data[k]),
  );
  return r.insertId;
};

// ------------------------------------------------------------------ pricing
// tax_rate in restaurant_settings is a percent (15). The API returns a fraction (0.15).
const getRates = async (conn, restaurantId) => {
  const [rows] = await conn.query(
    "SELECT setting_key, setting_value FROM restaurant_settings WHERE restaurant_id = ? AND setting_key IN ('tax_rate', 'delivery_fee')",
    [restaurantId],
  );
  const s = {};
  rows.forEach((r) => { s[r.setting_key] = r.setting_value; });
  return { taxRate: (Number(s.tax_rate) || 0) / 100, deliveryFee: Number(s.delivery_fee) || 0 };
};

// [{ id | menuItemId | menu_item_id, qty | quantity }] -> Map(menuItemId -> qty)
const mergeItems = (items) => {
  const wanted = new Map();
  for (const it of Array.isArray(items) ? items : []) {
    const id = Number(it.menuItemId ?? it.menu_item_id ?? it.id);
    const qty = Math.floor(Number(it.qty ?? it.quantity ?? 1));
    if (!id || !(qty >= 1) || qty > 99) {
      throw fail(400, "Every item needs a valid id and a quantity between 1 and 99.");
    }
    wanted.set(id, (wanted.get(id) || 0) + qty);
  }
  return wanted;
};

const priceLines = async (conn, wanted) => {
  const ids = Array.from(wanted.keys());
  const [rows] = ids.length
    ? await conn.query("SELECT id, name, price, is_available FROM menu_items WHERE id IN (?)", [ids])
    : [[]];
  const menu = new Map(rows.map((m) => [Number(m.id), m]));
  const lines = [];
  for (const [id, qty] of wanted) {
    const m = menu.get(id);
    if (!m) throw fail(400, `Dish ${id} is not on the menu in the database. Pick dishes from the menu list.`);
    if (m.is_available === 0 || m.is_available === false) throw fail(400, `${m.name} is not available right now.`);
    const price = money(m.price);
    lines.push({ menuItemId: id, name: m.name, qty, price, subtotal: money(price * qty) });
  }
  return lines;
};

const totalsOf = (lines, orderType, rates) => {
  const subtotal = money(lines.reduce((s, l) => s + l.subtotal, 0));
  const tax = money(subtotal * rates.taxRate);
  const deliveryFee = orderType === "delivery" ? money(rates.deliveryFee) : 0;
  return { subtotal, tax, deliveryFee, total: money(subtotal + tax + deliveryFee) };
};

// ------------------------------------------------------------------ people
const customerIdsFor = async (user) => {
  const ids = new Set();
  if (!user || !user.id) return ids;
  const [rows] = await pool.query(
    "SELECT id FROM customers WHERE user_id = ? OR (email IS NOT NULL AND email <> '' AND email = ?)",
    [user.id, user.email || ""],
  );
  rows.forEach((r) => ids.add(r.id));
  return ids;
};

// customers.id of the logged-in user. Created the first time they order.
// (orders.customer_id points to customers.id, NOT to users.id.)
const customerIdForOrder = async (conn, user) => {
  if (!user || !user.id) return null;
  const [found] = await conn.query("SELECT id FROM customers WHERE user_id = ? LIMIT 1", [user.id]);
  if (found[0]) return found[0].id;

  const [u] = await conn.query("SELECT full_name, email, phone FROM users WHERE id = ? LIMIT 1", [user.id]);
  const info = u[0] || {};
  const email = info.email || user.email || null;
  if (email) {
    const [byEmail] = await conn.query("SELECT id FROM customers WHERE email = ? AND user_id IS NULL LIMIT 1", [email]);
    if (byEmail[0]) {
      await conn.query("UPDATE customers SET user_id = ? WHERE id = ?", [user.id, byEmail[0].id]);
      return byEmail[0].id;
    }
  }
  const parts = String(info.full_name || user.full_name || user.name || "Customer").trim().split(/\s+/);
  const [ins] = await conn.query(
    "INSERT INTO customers (user_id, first_name, last_name, email, phone) VALUES (?, ?, ?, ?, ?)",
    [user.id, parts[0] || "Customer", parts.slice(1).join(" ") || "-", email, info.phone || "-"],
  );
  return ins.insertId;
};

const assertCanSee = async (user, order) => {
  if (isStaff(user)) return;
  const ids = await customerIdsFor(user);
  if (!order || !ids.has(order.customer_id)) throw fail(404, "Order not found.");
};

// ------------------------------------------------------------------ shaping answers
const PAYMENT_COLS = `
  (SELECT p.payment_method FROM payments p JOIN invoices i ON i.id = p.invoice_id WHERE i.order_id = o.id ORDER BY p.id DESC LIMIT 1) AS payment_method,
  (SELECT p.payment_status FROM payments p JOIN invoices i ON i.id = p.invoice_id WHERE i.order_id = o.id ORDER BY p.id DESC LIMIT 1) AS payment_status,
  (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS item_count`;

const shapeItem = (i) => {
  const qty = Number(i.quantity ?? i.qty ?? 1);
  const price = Number(i.unit_price ?? i.price ?? 0);
  return {
    id: i.id,
    menuItemId: i.menu_item_id,
    name: i.menu_name || i.name || "Item",
    image: i.menu_image || i.image || "",
    qty,
    quantity: qty,
    price,
    subtotal: Number(i.subtotal ?? price * qty),
  };
};

const shapeOrder = (o, items = [], delivery = null) => ({
  ...o,
  id: o.id,
  orderNumber: o.order_number || `ORD-${o.id}`,
  type: o.order_type || "takeaway",
  status: o.status || "pending",
  subtotal: Number(o.subtotal || 0),
  tax: Number(o.tax_amount || 0),
  total: Number(o.total_amount || 0),
  itemCount: items.length || Number(o.item_count || 0),
  createdAt: o.ordered_at || o.created_at || null,
  delivery,
  items,
});

const itemsFor = async (orderIds) => {
  if (!orderIds.length) return [];
  const [rows] = await pool.query(
    `SELECT oi.*, m.name AS menu_name, m.image_url AS menu_image
       FROM order_items oi LEFT JOIN menu_items m ON m.id = oi.menu_item_id
      WHERE oi.order_id IN (?) ORDER BY oi.id`,
    [orderIds],
  );
  return rows;
};

const deliveriesFor = async (orderIds) => {
  const out = new Map();
  if (!orderIds.length) return out;
  try {
    const [rows] = await pool.query(
      "SELECT order_id, delivery_address, delivery_contact_phone FROM delivery_orders WHERE order_id IN (?)",
      [orderIds],
    );
    rows.forEach((r) => out.set(r.order_id, { address: r.delivery_address, phone: r.delivery_contact_phone }));
  } catch (_) { /* delivery table is optional */ }
  return out;
};

// Recalculates an existing order after dishes were added, changed or removed
const recalculate = async (conn, order) => {
  const rates = await getRates(conn, order.restaurant_id || 1);
  const [s] = await conn.query("SELECT COALESCE(SUM(quantity * unit_price), 0) AS s FROM order_items WHERE order_id = ?", [order.id]);
  const subtotal = money(s[0].s);
  const tax = money(subtotal * rates.taxRate);
  let deliveryFee = 0;
  if (order.order_type === "delivery") {
    const [d] = await conn.query("SELECT delivery_fee FROM delivery_orders WHERE order_id = ? LIMIT 1", [order.id]);
    deliveryFee = d[0] ? Number(d[0].delivery_fee) : 0;
  }
  const total = money(subtotal + tax + deliveryFee);
  await conn.query("UPDATE orders SET subtotal = ?, tax_amount = ?, total_amount = ? WHERE id = ?", [subtotal, tax, total, order.id]);
  return { subtotal, tax, deliveryFee, total };
};

// ------------------------------------------------------------------ handlers
exports.pricing = handle(async (req) => {
  const rates = await getRates(pool, restaurantOf(req.user));
  return { taxRate: rates.taxRate, taxPercent: rates.taxRate * 100, deliveryFee: rates.deliveryFee };
});

exports.quote = handle(async (req) => {
  const body = req.body || {};
  const orderType = normalizeType(body.orderType ?? body.type ?? body.order_type);
  const wanted = mergeItems(body.items);
  if (!wanted.size) throw fail(400, "Add at least one item.");
  const lines = await priceLines(pool, wanted);
  const rates = await getRates(pool, restaurantOf(req.user));
  return { orderType, lines, ...totalsOf(lines, orderType, rates) };
});

// GET /orders?limit=50&status=pending
exports.list = handle(async (req) => {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
  const where = ["1 = 1"];
  const params = [];

  if (!isStaff(req.user)) {
    const ids = Array.from(await customerIdsFor(req.user));
    if (!ids.length) return []; // not a customer yet: nothing ordered
    where.push("o.customer_id IN (?)");
    params.push(ids);
  }
  if (STATUSES.includes(req.query.status)) {
    where.push("o.status = ?");
    params.push(req.query.status);
  }

  const [orders] = await pool.query(
    `SELECT o.*, ${PAYMENT_COLS} FROM orders o WHERE ${where.join(" AND ")} ORDER BY o.id DESC LIMIT ?`,
    [...params, limit],
  );
  const orderIds = orders.map((o) => o.id);
  const [items, deliveries] = await Promise.all([itemsFor(orderIds), deliveriesFor(orderIds)]);
  const byOrder = new Map();
  items.forEach((i) => {
    if (!byOrder.has(i.order_id)) byOrder.set(i.order_id, []);
    byOrder.get(i.order_id).push(shapeItem(i));
  });
  return orders.map((o) => shapeOrder(o, byOrder.get(o.id) || [], deliveries.get(o.id) || null));
});

exports.getOne = handle(async (req) => {
  const [rows] = await pool.query(`SELECT o.*, ${PAYMENT_COLS} FROM orders o WHERE o.id = ? LIMIT 1`, [req.params.id]);
  const order = rows[0];
  if (!order) throw fail(404, "Order not found.");
  await assertCanSee(req.user, order);
  const [items, deliveries] = await Promise.all([itemsFor([order.id]), deliveriesFor([order.id])]);
  const [pay] = await pool.query(
    `SELECT p.payment_method, p.payment_status, p.transaction_id, p.amount
       FROM payments p JOIN invoices i ON i.id = p.invoice_id
      WHERE i.order_id = ? ORDER BY p.id DESC LIMIT 1`,
    [order.id],
  );
  return { ...shapeOrder(order, items.map(shapeItem), deliveries.get(order.id) || null), payment: pay[0] || null };
});

// POST /orders
// { orderType, items:[{id, qty}], paymentMethod, transactionReference, delivery:{address, phone, instructions},
//   notes, customerId (staff), tableId / tableIds (staff) }
exports.create = handle(async (req) => {
  const user = req.user;
  const body = req.body || {};

  const wanted = mergeItems(body.items);
  if (!wanted.size) throw fail(400, "Order must contain at least one item.");

  const orderType = normalizeType(body.orderType ?? body.type ?? body.order_type);
  const payMethod = String(body.paymentMethod ?? body.payment_method ?? "cash").toLowerCase();
  if (!PAY_METHODS.includes(payMethod)) throw fail(400, "Invalid payment method.");
  const reference = String(body.transactionReference ?? body.transaction_reference ?? "").trim();
  const isTransfer = TRANSFER_METHODS.includes(payMethod);
  const staff = isStaff(user);
  if (isTransfer && !staff && !reference) throw fail(400, "Please enter the transaction reference from your payment.");

  const delivery = body.delivery || {};
  if (orderType === "delivery" && !String(delivery.address || "").trim()) throw fail(400, "Delivery address is required.");

  const restaurantId = restaurantOf(user);

  return withTx(async (conn) => {
    const lines = await priceLines(conn, wanted);
    const rates = await getRates(conn, restaurantId);
    const totals = totalsOf(lines, orderType, rates);

    let customerId = null;
    let waiterId = null;
    if (staff) {
      customerId = body.customerId ? Number(body.customerId) : null;
      if (/waiter/.test(roleOf(user))) {
        const [emp] = await conn.query("SELECT id FROM employees WHERE user_id = ? LIMIT 1", [user.id]);
        waiterId = emp[0] ? emp[0].id : null;
      }
    } else {
      customerId = await customerIdForOrder(conn, user);
    }

    const noteParts = [];
    if (body.notes) noteParts.push(String(body.notes).slice(0, 500));
    if (!staff) noteParts.push(`Payment: ${PAY_LABEL[payMethod]}${reference ? `, reference ${reference}` : ""}`);

    // next order number ORD-1019, ORD-1020 ... (retries if two orders arrive at the same moment)
    let orderId = null;
    let orderNumber = null;
    for (let attempt = 0; attempt < 6 && !orderId; attempt += 1) {
      const [m] = await conn.query(
        "SELECT COALESCE(MAX(CAST(SUBSTRING(order_number, 5) AS UNSIGNED)), 1000) + 1 AS n FROM orders WHERE order_number REGEXP '^ORD-[0-9]+$'",
      );
      orderNumber = `ORD-${Number(m[0].n) + attempt}`;
      try {
        orderId = await insertDynamic(conn, "orders", {
          restaurant_id: restaurantId,
          customer_id: customerId,
          waiter_id: waiterId,
          order_number: orderNumber,
          order_type: orderType,
          status: "pending",
          subtotal: totals.subtotal,
          tax_amount: totals.tax,
          discount_amount: 0,
          total_amount: totals.total,
          notes: noteParts.join(" | ") || null,
        });
      } catch (e) {
        if (e.code !== "ER_DUP_ENTRY") throw e;
      }
    }
    if (!orderId) throw fail(500, "Could not create an order number. Please try again.");

    const items = [];
    for (const l of lines) {
      const itemId = await insertDynamic(conn, "order_items", {
        order_id: orderId,
        menu_item_id: l.menuItemId,
        quantity: l.qty,
        unit_price: l.price,
        subtotal: l.subtotal, // skipped automatically because the column is generated
      });
      items.push({ id: itemId, menuItemId: l.menuItemId, name: l.name, qty: l.qty, quantity: l.qty, price: l.price, subtotal: l.subtotal });
    }

    const tableIds = [].concat(body.tableIds || [], body.tableId ? [body.tableId] : []).map(Number).filter(Boolean);
    if (staff) {
      for (const t of tableIds) await conn.query("INSERT IGNORE INTO order_tables (order_id, table_id) VALUES (?, ?)", [orderId, t]);
    }

    if (orderType === "delivery") {
      let phone = String(delivery.phone || "").trim();
      if (!phone && user && user.id) {
        const [u] = await conn.query("SELECT phone FROM users WHERE id = ? LIMIT 1", [user.id]);
        phone = (u[0] && u[0].phone) || "";
      }
      if (!phone) throw fail(400, "A phone number is required for delivery.");
      await conn.query(
        "INSERT INTO delivery_orders (order_id, delivery_address, delivery_contact_phone, delivery_instructions, delivery_fee) VALUES (?, ?, ?, ?, ?)",
        [orderId, String(delivery.address).trim(), phone, delivery.instructions || null, totals.deliveryFee],
      );
    }

    try {
      await conn.query("INSERT IGNORE INTO kitchen_queue (order_id) VALUES (?)", [orderId]);
    } catch (e) {
      console.error("kitchen queue skipped:", e.sqlMessage || e.message);
    }

    // Money sent to a restaurant account: invoice + a PENDING payment that staff confirm later.
    let payment = { method: payMethod, status: isTransfer ? "pending" : "pay_at_restaurant", reference: reference || null };
    if (isTransfer && !staff) {
      await conn.query("SAVEPOINT customer_payment");
      try {
        const [d] = await conn.query("SELECT DATE_FORMAT(CURDATE(), '%Y%m%d') AS d");
        const [c] = await conn.query("SELECT COUNT(*) AS c FROM invoices WHERE DATE(generated_at) = CURDATE()");
        let seq = Number(c[0].c) + 1;
        let invoiceNumber = `INV-${d[0].d}-${String(seq).padStart(4, "0")}`;
        for (let i = 0; i < 25; i += 1) {
          const [taken] = await conn.query("SELECT id FROM invoices WHERE invoice_number = ? LIMIT 1", [invoiceNumber]);
          if (!taken.length) break;
          seq += 1;
          invoiceNumber = `INV-${d[0].d}-${String(seq).padStart(4, "0")}`;
        }
        const [inv] = await conn.query(
          "INSERT INTO invoices (order_id, invoice_number, subtotal, tax, discount, total, paid_amount, status) VALUES (?, ?, ?, ?, 0, ?, 0, 'unpaid')",
          [orderId, invoiceNumber, totals.subtotal, totals.tax, totals.total],
        );
        await conn.query(
          "INSERT INTO payments (invoice_id, amount, payment_method, transaction_id, payment_status) VALUES (?, ?, ?, ?, 'pending')",
          [inv.insertId, totals.total, payMethod, reference],
        );
        payment = { ...payment, invoice: invoiceNumber };
      } catch (payErr) {
        // The order is saved; the payment text stays in the order notes for the cashier.
        console.error("customer payment record skipped:", payErr.sqlMessage || payErr.message);
        await conn.query("ROLLBACK TO SAVEPOINT customer_payment");
      }
    }

    return {
      id: orderId,
      orderNumber,
      order_number: orderNumber,
      status: "pending",
      type: orderType,
      ...totals,
      total_amount: totals.total,
      items,
      payment,
    };
  }); // committed here; if anything above threw, the whole order is rolled back
}, 201);

// PATCH /orders/:id/status  { status }   staff: any status; customer: cancel their own pending order
exports.changeStatus = handle(async (req) => {
  const status = (req.body || {}).status;
  if (!status) throw fail(400, "Status is required.");
  if (!STATUSES.includes(status)) throw fail(400, `Status must be one of: ${STATUSES.join(", ")}.`);

  const [rows] = await pool.query("SELECT id, customer_id, status FROM orders WHERE id = ? LIMIT 1", [req.params.id]);
  const order = rows[0];
  if (!order) throw fail(404, "Order not found.");

  if (!isStaff(req.user)) {
    await assertCanSee(req.user, order);
    if (status !== "cancelled" || order.status !== "pending") {
      throw fail(403, "You can only cancel an order that has not started yet.");
    }
  }
  await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, order.id]);
  return { id: Number(order.id), status };
});

// PATCH /orders/:id/payment  { status: 'completed' | 'failed' }   staff only
exports.setPayment = handle(async (req) => {
  if (!isStaff(req.user)) throw fail(403, "Only staff can confirm a payment.");
  const status = (req.body || {}).status;
  if (!["completed", "failed"].includes(status)) throw fail(400, "Status must be completed or failed.");
  return withTx(async (conn) => {
    const [pay] = await conn.query(
      `SELECT p.id, p.invoice_id, p.amount FROM payments p JOIN invoices i ON i.id = p.invoice_id
        WHERE i.order_id = ? ORDER BY p.id DESC LIMIT 1 FOR UPDATE`,
      [req.params.id],
    );
    if (!pay[0]) throw fail(404, "This order has no payment to confirm.");
    await conn.query("UPDATE payments SET payment_status = ? WHERE id = ?", [status, pay[0].id]);
    if (status === "completed") {
      await conn.query("UPDATE invoices SET paid_amount = ?, status = 'paid' WHERE id = ?", [pay[0].amount, pay[0].invoice_id]);
    } else {
      await conn.query("UPDATE invoices SET paid_amount = 0, status = 'unpaid' WHERE id = ?", [pay[0].invoice_id]);
    }
    return { id: Number(req.params.id), payment_status: status };
  });
});

const editable = (user, order) => {
  if (!order) throw fail(404, "Order not found.");
  if (["completed", "cancelled"].includes(order.status)) throw fail(400, `A ${order.status} order cannot be changed.`);
  if (!isStaff(user) && order.status !== "pending") throw fail(403, "This order has already started and cannot be changed.");
};

exports.addItems = handle(async (req) => {
  const wanted = mergeItems((req.body || {}).items);
  if (!wanted.size) throw fail(400, "Add at least one item.");
  return withTx(async (conn) => {
    const [rows] = await conn.query("SELECT * FROM orders WHERE id = ? FOR UPDATE", [req.params.id]);
    const order = rows[0];
    editable(req.user, order);
    await assertCanSee(req.user, order);
    const lines = await priceLines(conn, wanted);
    for (const l of lines) {
      await insertDynamic(conn, "order_items", { order_id: order.id, menu_item_id: l.menuItemId, quantity: l.qty, unit_price: l.price, subtotal: l.subtotal });
    }
    return { id: Number(order.id), ...(await recalculate(conn, order)) };
  });
});

exports.updateItem = handle(async (req) => {
  const body = req.body || {};
  const n = Math.floor(Number(body.qty ?? body.quantity));
  if (!(n >= 0) || n > 99) throw fail(400, "Quantity must be between 0 and 99.");
  return withTx(async (conn) => {
    const [rows] = await conn.query("SELECT * FROM orders WHERE id = ? FOR UPDATE", [req.params.id]);
    const order = rows[0];
    editable(req.user, order);
    await assertCanSee(req.user, order);
    const [it] = await conn.query("SELECT id FROM order_items WHERE id = ? AND order_id = ? FOR UPDATE", [req.params.itemId, order.id]);
    if (!it[0]) throw fail(404, "Item not found on this order.");
    if (n === 0) await conn.query("DELETE FROM order_items WHERE id = ?", [it[0].id]);
    else await conn.query("UPDATE order_items SET quantity = ? WHERE id = ?", [n, it[0].id]);
    return { id: Number(order.id), ...(await recalculate(conn, order)) };
  });
});

exports.remove = handle(async (req) => {
  if (!canManage(req.user)) throw fail(403, "Only a manager or admin can delete an order.");
  return withTx(async (conn) => {
    await conn.query("DELETE FROM order_items WHERE order_id = ?", [req.params.id]);
    const [r] = await conn.query("DELETE FROM orders WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) throw fail(404, "Order not found.");
    return { id: Number(req.params.id) };
  });
});

// Older names, kept so any other file that uses them keeps working
exports.getOrders = exports.list;
exports.getOrderById = exports.getOne;
exports.createOrder = exports.create;
exports.updateOrder = exports.changeStatus;
exports.deleteOrder = exports.remove;