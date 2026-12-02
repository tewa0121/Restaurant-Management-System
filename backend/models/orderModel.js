// ============================================================================
// models/orderModel.js   -  LAYER 4: the only file that runs SQL for ORDERS
// ----------------------------------------------------------------------------
// Tables:
//   orders          one row per order (status, totals, type)
//   order_items     the dishes of an order (quantity, unit_price, kitchen progress)
//   order_tables    which table(s) a dine-in order is for
//   kitchen_queue   when cooking started / finished
//   delivery_orders address + phone for delivery orders
//   discounts       promo codes
//   tables          table status (available / occupied / cleaning ...)
//   ingredients, menu_item_ingredients, stock_movements   stock usage
//
// Every function takes an optional `conn`.
//   - inside a transaction we pass the transaction's connection, so all the
//     SQL belongs to the same BEGIN ... COMMIT
//   - outside a transaction we pass nothing and the normal pool is used
// Money is received in CENTS (integers) and stored as DECIMAL dollars: 1199 -> "11.99".
// This avoids the classic bug 0.1 + 0.2 = 0.30000000000000004.
// ============================================================================
const db = require("../config/database");

const exec = (conn) => conn || db; // pool and connection both have .execute
const money = (cents) => (Math.round(cents) / 100).toFixed(2);
const marks = (list) => list.map(() => "?").join(", "); // [1,2,3] -> "?, ?, ?"

// ------------------------------- visibility rules ---------------------------
// A customer only sees THEIR orders. A waiter sees orders they took or orders on
// the tables assigned to them. Everyone else (cashier, kitchen, manager, admin)
// sees all. The same piece of SQL is used for lists, detail, status changes ...
// so a user can never reach an order that the list would hide.
const scopeClause = (scope) => {
  if (!scope) return { sql: "", params: [] };
  if (scope.type === "customer")
    return { sql: " AND o.customer_id = ?", params: [scope.id] };
  if (scope.type === "waiter") {
    return {
      sql: ` AND (o.waiter_id = ? OR EXISTS (
               SELECT 1 FROM order_tables ot2
               JOIN tables t2 ON t2.id = ot2.table_id
               WHERE ot2.order_id = o.id AND t2.assigned_waiter_id = ?))`,
      params: [scope.id, scope.id],
    };
  }
  return { sql: "", params: [] };
};

// =============================== reading data ===============================
exports.getSettings = async (restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    "SELECT setting_key, setting_value FROM restaurant_settings WHERE restaurant_id = ?",
    [restaurantId],
  );
  return Object.fromEntries(rows.map((r) => [r.setting_key, r.setting_value]));
};

exports.findMenuItemsByIds = async (ids, restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT m.id, m.name, m.price, m.image_url, m.is_available, c.is_active AS category_active
     FROM menu_items m
     JOIN menu_categories c ON c.id = m.category_id
     WHERE m.restaurant_id = ? AND m.id IN (${marks(ids)})`,
    [restaurantId, ...ids],
  );
  return rows;
};

exports.findTablesByIds = async (ids, restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT id, table_number, status FROM tables WHERE restaurant_id = ? AND id IN (${marks(ids)})`,
    [restaurantId, ...ids],
  );
  return rows;
};

exports.findCustomerById = async (id, conn) => {
  const [rows] = await exec(conn).execute(
    "SELECT id FROM customers WHERE id = ?",
    [id],
  );
  return rows[0] || null;
};

// in_window is computed by the DATABASE clock, so no JavaScript date/timezone mistakes
exports.findDiscountByCode = async (code, restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT d.*, (CURDATE() BETWEEN d.start_date AND d.end_date) AS in_window
     FROM discounts d
     WHERE d.restaurant_id = ? AND UPPER(d.code) = UPPER(?) LIMIT 1`,
    [restaurantId, code],
  );
  return rows[0] || null;
};

exports.findDiscountById = async (id, conn) => {
  const [rows] = await exec(conn).execute(
    "SELECT * FROM discounts WHERE id = ?",
    [id],
  );
  return rows[0] || null;
};

exports.countCustomerOrders = async (
  customerId,
  { completedOnly = false } = {},
  conn,
) => {
  const sql = completedOnly
    ? "SELECT COUNT(*) AS total FROM orders WHERE customer_id = ? AND status = 'completed'"
    : "SELECT COUNT(*) AS total FROM orders WHERE customer_id = ? AND status <> 'cancelled'";
  const [rows] = await exec(conn).execute(sql, [customerId]);
  return rows[0].total;
};

// One order with everything the detail screen needs (the visibility rule is applied here)
exports.findOrderRow = async (id, restaurantId, scope, conn) => {
  const sc = scopeClause(scope);
  const [rows] = await exec(conn).execute(
    `SELECT o.*,
            TRIM(CONCAT_WS(' ', c.first_name, c.last_name)) AS customer_name,
            c.phone AS customer_phone,
            TRIM(CONCAT_WS(' ', e.first_name, e.last_name)) AS waiter_name,
            d.delivery_address, d.delivery_contact_phone, d.delivery_instructions, d.delivery_fee,
            k.cooking_started_at, k.cooking_finished_at
     FROM orders o
     LEFT JOIN customers c ON c.id = o.customer_id
     LEFT JOIN employees e ON e.id = o.waiter_id
     LEFT JOIN delivery_orders d ON d.order_id = o.id
     LEFT JOIN kitchen_queue k ON k.order_id = o.id
     WHERE o.id = ? AND o.restaurant_id = ?${sc.sql}`,
    [id, restaurantId, ...sc.params],
  );
  return rows[0] || null;
};

exports.findItemsByOrder = async (orderId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT oi.*, m.name, m.image_url
     FROM order_items oi
     JOIN menu_items m ON m.id = oi.menu_item_id
     WHERE oi.order_id = ? ORDER BY oi.id`,
    [orderId],
  );
  return rows;
};

exports.findTablesByOrder = async (orderId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT t.id, t.table_number, t.section
     FROM order_tables ot JOIN tables t ON t.id = ot.table_id
     WHERE ot.order_id = ? ORDER BY CAST(t.table_number AS UNSIGNED), t.table_number`,
    [orderId],
  );
  return rows;
};

// The list screen. Filters are optional and combined with AND.
exports.listOrders = async (restaurantId, f, scope) => {
  let where = " WHERE o.restaurant_id = ?";
  const params = [restaurantId];

  if (f.statuses && f.statuses.length) {
    where += ` AND o.status IN (${marks(f.statuses)})`;
    params.push(...f.statuses);
  }
  if (f.type) {
    where += " AND o.order_type = ?";
    params.push(f.type);
  }
  if (f.tableId) {
    where +=
      " AND EXISTS (SELECT 1 FROM order_tables ot WHERE ot.order_id = o.id AND ot.table_id = ?)";
    params.push(f.tableId);
  }
  if (f.search) {
    where += " AND o.order_number LIKE ?";
    params.push(`%${f.search}%`);
  }
  if (f.from) {
    where += " AND DATE(o.ordered_at) >= ?";
    params.push(f.from);
  }
  if (f.to) {
    where += " AND DATE(o.ordered_at) <= ?";
    params.push(f.to);
  }
  const sc = scopeClause(scope);
  where += sc.sql;
  params.push(...sc.params);

  const [countRows] = await db.execute(
    `SELECT COUNT(*) AS total FROM orders o${where}`,
    params,
  );

  // LIMIT/OFFSET are validated whole numbers, so they are written into the SQL directly.
  // (Binding them with "?" fails on MySQL 8 with mysql2's execute().)
  const limit = Number(f.limit);
  const offset = (Number(f.page) - 1) * limit;
  const [rows] = await db.execute(
    `SELECT o.id, o.order_number, o.order_type, o.status, o.subtotal, o.tax_amount, o.discount_amount,
            o.total_amount, o.notes, o.ordered_at, o.updated_at, o.customer_id, o.waiter_id,
            TRIM(CONCAT_WS(' ', c.first_name, c.last_name)) AS customer_name,
            c.phone AS customer_phone,
            TRIM(CONCAT_WS(' ', e.first_name, e.last_name)) AS waiter_name,
            (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
            (SELECT GROUP_CONCAT(t.table_number ORDER BY CAST(t.table_number AS UNSIGNED) SEPARATOR ',')
               FROM order_tables ot JOIN tables t ON t.id = ot.table_id WHERE ot.order_id = o.id) AS table_numbers
     FROM orders o
     LEFT JOIN customers c ON c.id = o.customer_id
     LEFT JOIN employees e ON e.id = o.waiter_id${where}
     ORDER BY o.ordered_at DESC, o.id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    params,
  );
  return { rows, total: countRows[0].total };
};

// ============================ writing (inside a transaction) =================
// Locks the order row until COMMIT. If two people change the same order at the
// same moment, the second one WAITS and then sees the new status. This is what
// stops stock from being deducted twice.
exports.lockOrder = async (conn, id, restaurantId) => {
  const [rows] = await conn.execute(
    "SELECT * FROM orders WHERE id = ? AND restaurant_id = ? FOR UPDATE",
    [id, restaurantId],
  );
  return rows[0] || null;
};

exports.insertOrder = async (conn, d) => {
  // The real number (ORD-1001) needs the new id, so we insert a temporary unique number first.
  const temp = `TMP-${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  const [result] = await conn.execute(
    `INSERT INTO orders (restaurant_id, order_number, customer_id, waiter_id, discount_id, order_type,
                         subtotal, tax_amount, discount_amount, total_amount, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      d.restaurantId,
      temp,
      d.customerId,
      d.waiterId,
      d.discountId,
      d.orderType,
      money(d.subtotalCents),
      money(d.taxCents),
      money(d.discountCents),
      money(d.totalCents),
      d.notes,
    ],
  );
  const orderNumber = `ORD-${1000 + result.insertId}`;
  await conn.execute("UPDATE orders SET order_number = ? WHERE id = ?", [
    orderNumber,
    result.insertId,
  ]);
  return { id: result.insertId, orderNumber };
};

// Returns the new row ids (used when stock must be deducted for just these lines)
exports.insertOrderItems = async (conn, orderId, lines) => {
  const ids = [];
  for (const l of lines) {
    const [r] = await conn.execute(
      "INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, special_instructions) VALUES (?, ?, ?, ?, ?)",
      [orderId, l.menuItemId, l.qty, money(l.unitPriceCents), l.notes || null],
    );
    ids.push(r.insertId);
  }
  return ids;
};

exports.insertOrderTables = async (conn, orderId, tableIds) => {
  for (const tableId of tableIds) {
    await conn.execute(
      "INSERT INTO order_tables (order_id, table_id) VALUES (?, ?)",
      [orderId, tableId],
    );
  }
};

exports.insertKitchenQueue = async (conn, orderId) => {
  await conn.execute("INSERT INTO kitchen_queue (order_id) VALUES (?)", [
    orderId,
  ]);
};

exports.insertDelivery = async (conn, orderId, d) => {
  await conn.execute(
    `INSERT INTO delivery_orders (order_id, delivery_address, delivery_contact_phone, delivery_instructions, delivery_fee)
     VALUES (?, ?, ?, ?, ?)`,
    [orderId, d.address, d.phone, d.instructions, money(d.feeCents)],
  );
};

// Counts one use of a promo code, but ONLY if the limit is not reached yet.
// The "AND used_count < usage_limit" is checked by MySQL itself, so two customers
// ordering at the same second cannot both take the last use.
exports.bumpDiscountUsage = async (conn, id) => {
  const [r] = await conn.execute(
    "UPDATE discounts SET used_count = used_count + 1 WHERE id = ? AND used_count < usage_limit",
    [id],
  );
  return r.affectedRows;
};

exports.releaseDiscountUsage = async (conn, id) => {
  await conn.execute(
    "UPDATE discounts SET used_count = GREATEST(used_count - 1, 0) WHERE id = ?",
    [id],
  );
};

exports.updateOrderStatus = async (conn, id, status) => {
  await conn.execute("UPDATE orders SET status = ? WHERE id = ?", [status, id]);
};

exports.updateOrderTotals = async (conn, id, t) => {
  await conn.execute(
    "UPDATE orders SET subtotal = ?, tax_amount = ?, discount_amount = ?, total_amount = ? WHERE id = ?",
    [
      money(t.subtotalCents),
      money(t.taxCents),
      money(t.discountCents),
      money(t.totalCents),
      id,
    ],
  );
};

exports.sumItemsCents = async (conn, orderId) => {
  const [rows] = await conn.execute(
    "SELECT COALESCE(SUM(subtotal), 0) AS total FROM order_items WHERE order_id = ?",
    [orderId],
  );
  return Math.round(Number(rows[0].total) * 100);
};

// ------------------------------ tables --------------------------------------
exports.occupyTables = async (conn, tableIds) => {
  await conn.execute(
    `UPDATE tables SET status = 'occupied' WHERE id IN (${marks(tableIds)}) AND status IN ('available', 'reserved', 'cleaning')`,
    tableIds,
  );
};

exports.countActiveOrdersOnTable = async (conn, tableId, excludeOrderId) => {
  const [rows] = await conn.execute(
    `SELECT COUNT(*) AS total FROM order_tables ot JOIN orders o ON o.id = ot.order_id
     WHERE ot.table_id = ? AND o.id <> ? AND o.status NOT IN ('completed', 'cancelled')`,
    [tableId, excludeOrderId],
  );
  return rows[0].total;
};

exports.markTableForCleaning = async (conn, tableId) => {
  await conn.execute(
    "UPDATE tables SET status = 'cleaning' WHERE id = ? AND status = 'occupied'",
    [tableId],
  );
};

// ------------------------------ kitchen -------------------------------------
exports.markCookingStarted = async (conn, orderId) => {
  await conn.execute(
    "UPDATE kitchen_queue SET cooking_started_at = COALESCE(cooking_started_at, NOW()) WHERE order_id = ?",
    [orderId],
  );
};

exports.markCookingFinished = async (conn, orderId) => {
  await conn.execute(
    "UPDATE kitchen_queue SET cooking_finished_at = COALESCE(cooking_finished_at, NOW()) WHERE order_id = ?",
    [orderId],
  );
};

exports.setAllItems = async (conn, orderId, { onlyFrom, status, progress }) => {
  let sql =
    "UPDATE order_items SET item_status = ?, preparation_progress = ? WHERE order_id = ?";
  const params = [status, progress, orderId];
  if (onlyFrom) {
    sql += " AND item_status = ?";
    params.push(onlyFrom);
  }
  await conn.execute(sql, params);
};

exports.findOrderItem = async (conn, orderId, itemId) => {
  const [rows] = await conn.execute(
    "SELECT * FROM order_items WHERE id = ? AND order_id = ? FOR UPDATE",
    [itemId, orderId],
  );
  return rows[0] || null;
};

exports.updateOrderItem = async (conn, itemId, status, progress) => {
  await conn.execute(
    "UPDATE order_items SET item_status = ?, preparation_progress = ? WHERE id = ?",
    [status, progress, itemId],
  );
};

exports.countItemsNotReady = async (conn, orderId) => {
  const [rows] = await conn.execute(
    "SELECT COUNT(*) AS total FROM order_items WHERE order_id = ? AND item_status <> 'ready'",
    [orderId],
  );
  return rows[0].total;
};

// ------------------------------ inventory -----------------------------------
// How much of each ingredient the dishes of this order need:
//   quantity ordered x quantity the recipe needs per dish
exports.findRecipeNeeds = async (conn, orderId, itemIds) => {
  let sql = `SELECT mii.ingredient_id, SUM(oi.quantity * mii.quantity_required) AS needed
             FROM order_items oi
             JOIN menu_item_ingredients mii ON mii.menu_item_id = oi.menu_item_id
             WHERE oi.order_id = ?`;
  const params = [orderId];
  if (itemIds && itemIds.length) {
    sql += ` AND oi.id IN (${marks(itemIds)})`;
    params.push(...itemIds);
  }
  sql += " GROUP BY mii.ingredient_id";
  const [rows] = await conn.execute(sql, params);
  return rows;
};

exports.changeIngredientStock = async (conn, ingredientId, delta) => {
  await conn.execute(
    "UPDATE ingredients SET current_stock = current_stock + ? WHERE id = ?",
    [delta, ingredientId],
  );
};

exports.insertStockMovement = async (conn, m) => {
  await conn.execute(
    "INSERT INTO stock_movements (ingredient_id, movement_type, quantity, reference_id, note, created_by) VALUES (?, ?, ?, ?, ?, ?)",
    [m.ingredientId, m.type, m.quantity, m.reference, m.note, m.employeeId],
  );
};

// What this order used minus what was already returned (so a restore can never happen twice)
exports.findNetUsage = async (conn, reference) => {
  const [rows] = await conn.execute(
    `SELECT ingredient_id,
            SUM(CASE WHEN movement_type = 'usage' THEN quantity WHEN movement_type = 'return' THEN -quantity ELSE 0 END) AS net
     FROM stock_movements WHERE reference_id = ? GROUP BY ingredient_id HAVING net > 0`,
    [reference],
  );
  return rows;
};

// ------------------------------ customers -----------------------------------
exports.bumpCustomerStats = async (conn, customerId, totalCents) => {
  await conn.execute(
    "UPDATE customers SET total_orders = total_orders + 1, total_spent = total_spent + ? WHERE id = ?",
    [money(totalCents), customerId],
  );
};
