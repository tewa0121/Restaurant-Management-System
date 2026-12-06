// const pool = require("../config/database");
// const pricing = require("../services/pricingService");

// const dbConn = (conn) => conn || pool;

// const columnCache = new Map();
// const getColumns = async (conn, table) => {
//   const key = table;
//   if (columnCache.has(key)) return columnCache.get(key);
//   try {
//     const [rows] = await dbConn(conn).query(`SHOW COLUMNS FROM \`${table}\``);
//     const cols = new Set(rows.map((r) => r.Field));
//     columnCache.set(key, cols);
//     return cols;
//   } catch (_) {
//     return new Set();
//   }
// };

// const hasTable = async (conn, table) => {
//   try {
//     await dbConn(conn).query(`SELECT 1 FROM \`${table}\` LIMIT 1`);
//     return true;
//   } catch (_) {
//     return false;
//   }
// };

// const scopeWhere = (scope, alias = "o", params = []) => {
//   if (!scope || !scope.type) return "";
//   if (scope.type === "customer") {
//     params.push(scope.id);
//     return ` AND ${alias}.customer_id = ?`;
//   }
//   if (scope.type === "waiter") {
//     params.push(scope.id);
//     return ` AND ${alias}.waiter_id = ?`;
//   }
//   return "";
// };

// exports.getSettings = async (restaurantId = 1, conn) => {
//   if (await hasTable(conn, "restaurant_settings")) {
//     const cols = await getColumns(conn, "restaurant_settings");
//     const where = cols.has("restaurant_id") ? "WHERE restaurant_id = ?" : "";
//     const params = cols.has("restaurant_id") ? [restaurantId] : [];
//     const [rows] = await dbConn(conn).query(
//       `SELECT * FROM restaurant_settings ${where} LIMIT 1`,
//       params,
//     );
//     if (rows.length) return rows[0];
//   }
//   return {
//     tax_rate: 0.08,
//     delivery_fee: 2.99,
//     currency: "USD",
//     loyalty_min_orders: 5,
//     loyalty_percent: 10,
//   };
// };

// exports.findMenuItemsByIds = async (ids, restaurantId = 1, conn) => {
//   if (!Array.isArray(ids) || ids.length === 0) return [];
//   const cols = await getColumns(conn, "menu_items");
//   const hasCat = await hasTable(conn, "menu_categories");

//   let sql = `
//     SELECT m.id, m.name, m.price,
//            ${cols.has("is_available") ? "m.is_available" : "1 AS is_available"},
//            ${hasCat ? "COALESCE(c.is_active, 1)" : "1"} AS category_active
//     FROM menu_items m
//     ${hasCat ? "LEFT JOIN menu_categories c ON c.id = m.category_id" : ""}
//     WHERE m.id IN (?)
//   `;
//   const params = [ids];

//   if (cols.has("restaurant_id")) {
//     sql += " AND (m.restaurant_id = ? OR m.restaurant_id IS NULL)";
//     params.push(restaurantId);
//   }

//   const [rows] = await dbConn(conn).query(sql, params);
//   return rows.map((r) => ({
//     ...r,
//     is_available: r.is_available === undefined ? true : Boolean(r.is_available),
//     category_active:
//       r.category_active === undefined ? true : Boolean(r.category_active),
//   }));
// };

// exports.findCustomerById = async (customerId, conn) => {
//   if (!(await hasTable(conn, "customers"))) return { id: customerId };
//   const [rows] = await dbConn(conn).query(
//     "SELECT * FROM customers WHERE id = ? LIMIT 1",
//     [customerId],
//   );
//   return rows[0] || null;
// };

// exports.findTablesByIds = async (ids, restaurantId = 1, conn) => {
//   if (
//     !Array.isArray(ids) ||
//     ids.length === 0 ||
//     !(await hasTable(conn, "restaurant_tables"))
//   ) {
//     return [];
//   }
//   const cols = await getColumns(conn, "restaurant_tables");
//   let sql = "SELECT * FROM restaurant_tables WHERE id IN (?)";
//   const params = [ids];
//   if (cols.has("restaurant_id")) {
//     sql += " AND restaurant_id = ?";
//     params.push(restaurantId);
//   }
//   const [rows] = await dbConn(conn).query(sql, params);
//   return rows;
// };

// exports.findDiscountById = async (discountId, conn) => {
//   if (!discountId || !(await hasTable(conn, "discounts"))) return null;
//   const [rows] = await dbConn(conn).query(
//     "SELECT * FROM discounts WHERE id = ? LIMIT 1",
//     [discountId],
//   );
//   return rows[0] || null;
// };

// exports.bumpDiscountUsage = async (conn, discountId) => {
//   if (!discountId || !(await hasTable(conn, "discounts"))) return true;
//   const cols = await getColumns(conn, "discounts");
//   if (!cols.has("used_count")) return true;
//   const limitCond = cols.has("usage_limit")
//     ? " AND (usage_limit IS NULL OR used_count < usage_limit)"
//     : "";
//   const [res] = await dbConn(conn).query(
//     `UPDATE discounts SET used_count = used_count + 1 WHERE id = ?${limitCond}`,
//     [discountId],
//   );
//   return res.affectedRows > 0;
// };

// exports.releaseDiscountUsage = async (conn, discountId) => {
//   if (!discountId || !(await hasTable(conn, "discounts"))) return;
//   const cols = await getColumns(conn, "discounts");
//   if (!cols.has("used_count")) return;
//   await dbConn(conn).query(
//     "UPDATE discounts SET used_count = GREATEST(0, used_count - 1) WHERE id = ?",
//     [discountId],
//   );
// };

// exports.insertOrder = async (conn, data) => {
//   const cols = await getColumns(conn, "orders");
//   const orderNumber =
//     data.orderNumber || `ORD-${Date.now().toString().slice(-6)}`;
//   const subtotal = pricing.fromCents(data.subtotalCents);
//   const tax = pricing.fromCents(data.taxCents);
//   const discount = pricing.fromCents(data.discountCents);
//   const total = pricing.fromCents(data.totalCents);

//   const fields = [];
//   const vals = [];
//   const add = (col, val) => {
//     if (cols.has(col)) {
//       fields.push(`\`${col}\``);
//       vals.push(val);
//     }
//   };

//   add("restaurant_id", data.restaurantId || 1);
//   add("order_number", orderNumber);
//   add("customer_id", data.customerId ?? null);
//   add("waiter_id", data.waiterId ?? null);
//   add("discount_id", data.discountId ?? null);
//   add("order_type", data.orderType);
//   add("type", data.orderType);
//   add("status", "pending");
//   add("subtotal", subtotal);
//   add("discount_amount", discount);
//   add("tax_amount", tax);
//   add("tax", tax);
//   add("total_amount", total);
//   add("total", total);
//   add("notes", data.notes ?? null);

//   const [res] = await dbConn(conn).query(
//     `INSERT INTO orders (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
//     vals,
//   );
//   return { id: res.insertId, orderNumber };
// };

// exports.insertOrderItems = async (conn, orderId, lines) => {
//   const cols = await getColumns(conn, "order_items");
//   const insertedIds = [];

//   for (const line of lines) {
//     const unitPrice = pricing.fromCents(line.unitPriceCents);
//     const subtotal = pricing.fromCents(line.unitPriceCents * line.qty);
//     const fields = [];
//     const vals = [];
//     const add = (col, val) => {
//       if (cols.has(col)) {
//         fields.push(`\`${col}\``);
//         vals.push(val);
//       }
//     };

//     add("order_id", orderId);
//     add("menu_item_id", line.menuItemId);
//     add("name", line.name);
//     add("quantity", line.qty);
//     add("qty", line.qty);
//     add("unit_price", unitPrice);
//     add("price", unitPrice);
//     add("subtotal", subtotal);
//     add("special_instructions", line.notes || null);
//     add("notes", line.notes || null);
//     add("item_status", "pending");
//     add("preparation_progress", 0);

//     const [res] = await dbConn(conn).query(
//       `INSERT INTO order_items (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
//       vals,
//     );
//     insertedIds.push(res.insertId);
//   }
//   return insertedIds;
// };

// exports.insertKitchenQueue = async (conn, orderId) => {
//   if (!(await hasTable(conn, "kitchen_queue"))) return;
//   const cols = await getColumns(conn, "kitchen_queue");
//   const fields = ["order_id"];
//   const vals = [orderId];
//   if (cols.has("status")) {
//     fields.push("status");
//     vals.push("pending");
//   }
//   await dbConn(conn).query(
//     `INSERT INTO kitchen_queue (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
//     vals,
//   );
// };

// exports.insertOrderTables = async (conn, orderId, tableIds) => {
//   if (!tableIds?.length || !(await hasTable(conn, "order_tables"))) return;
//   for (const tableId of tableIds) {
//     await dbConn(conn).query(
//       "INSERT INTO order_tables (order_id, table_id) VALUES (?, ?)",
//       [orderId, tableId],
//     );
//   }
// };

// exports.occupyTables = async (conn, tableIds) => {
//   if (!tableIds?.length || !(await hasTable(conn, "restaurant_tables"))) return;
//   await dbConn(conn).query(
//     "UPDATE restaurant_tables SET status = 'occupied' WHERE id IN (?)",
//     [tableIds],
//   );
// };

// exports.insertDelivery = async (conn, orderId, delivery) => {
//   if (!delivery || !(await hasTable(conn, "deliveries"))) return;
//   const cols = await getColumns(conn, "deliveries");
//   const fields = ["order_id"];
//   const vals = [orderId];
//   const add = (col, val) => {
//     if (cols.has(col)) {
//       fields.push(`\`${col}\``);
//       vals.push(val);
//     }
//   };
//   add("delivery_address", delivery.address);
//   add("address", delivery.address);
//   add("delivery_contact_phone", delivery.phone);
//   add("phone", delivery.phone);
//   add("delivery_instructions", delivery.instructions || null);
//   add("instructions", delivery.instructions || null);
//   add("delivery_fee", pricing.fromCents(delivery.feeCents || 0));

//   await dbConn(conn).query(
//     `INSERT INTO deliveries (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
//     vals,
//   );
// };

// exports.findOrderRow = async (id, restaurantId = 1, scope = null, conn) => {
//   const cols = await getColumns(conn, "orders");
//   const params = [id];
//   let sql = "SELECT o.* FROM orders o WHERE o.id = ?";
//   if (cols.has("restaurant_id")) {
//     sql += " AND o.restaurant_id = ?";
//     params.push(restaurantId);
//   }
//   sql += scopeWhere(scope, "o", params);
//   sql += " LIMIT 1";

//   const [rows] = await dbConn(conn).query(sql, params);
//   return rows[0] || null;
// };

// exports.findItemsByOrder = async (orderId, conn) => {
//   const hasMenu = await hasTable(conn, "menu_items");
//   const [rows] = await dbConn(conn).query(
//     `SELECT oi.*, ${hasMenu ? "COALESCE(oi.image_url, m.image)" : "oi.image_url"} AS image_url
//      FROM order_items oi
//      ${hasMenu ? "LEFT JOIN menu_items m ON m.id = oi.menu_item_id" : ""}
//      WHERE oi.order_id = ?
//      ORDER BY oi.id ASC`,
//     [orderId],
//   );
//   return rows;
// };

// exports.findTablesByOrder = async (orderId, conn) => {
//   if (
//     !(await hasTable(conn, "order_tables")) ||
//     !(await hasTable(conn, "restaurant_tables"))
//   ) {
//     return [];
//   }
//   const [rows] = await dbConn(conn).query(
//     `SELECT rt.id, rt.table_number, rt.section
//      FROM order_tables ot
//      JOIN restaurant_tables rt ON rt.id = ot.table_id
//      WHERE ot.order_id = ?`,
//     [orderId],
//   );
//   return rows;
// };

// exports.listOrders = async (
//   restaurantId = 1,
//   filters = {},
//   scope = null,
//   conn,
// ) => {
//   const cols = await getColumns(conn, "orders");
//   const itemCols = await getColumns(conn, "order_items");
//   const qtyExpr = itemCols.has("quantity")
//     ? "oi.quantity"
//     : itemCols.has("qty")
//       ? "oi.qty"
//       : "1";
//   const totalExpr = cols.has("total_amount") ? "o.total_amount" : "o.total";
//   const dateCol = cols.has("ordered_at")
//     ? "o.ordered_at"
//     : cols.has("created_at")
//       ? "o.created_at"
//       : "o.id";

//   const whereParts = ["1=1"];
//   const params = [];

//   if (cols.has("restaurant_id")) {
//     whereParts.push("o.restaurant_id = ?");
//     params.push(restaurantId);
//   }
//   if (filters.statuses?.length) {
//     whereParts.push(
//       `o.status IN (${filters.statuses.map(() => "?").join(", ")})`,
//     );
//     params.push(...filters.statuses);
//   }
//   if (filters.type) {
//     const typeCol = cols.has("order_type") ? "o.order_type" : "o.type";
//     whereParts.push(`${typeCol} = ?`);
//     params.push(filters.type);
//   }
//   if (filters.search) {
//     const numCol = cols.has("order_number")
//       ? "o.order_number"
//       : "CAST(o.id AS CHAR)";
//     whereParts.push(`${numCol} LIKE ?`);
//     params.push(`%${filters.search}%`);
//   }
//   if (filters.from) {
//     whereParts.push(`DATE(${dateCol}) >= ?`);
//     params.push(filters.from);
//   }
//   if (filters.to) {
//     whereParts.push(`DATE(${dateCol}) <= ?`);
//     params.push(filters.to);
//   }

//   let scopedWhere = `WHERE ${whereParts.join(" AND ")}`;
//   const scopedParams = [...params];
//   const extraScope = scopeWhere(scope, "o", scopedParams);
//   if (extraScope) scopedWhere += extraScope;

//   const [countRows] = await dbConn(conn).query(
//     `SELECT COUNT(*) AS total FROM orders o ${scopedWhere}`,
//     scopedParams,
//   );
//   const total = Number(countRows[0]?.total || 0);

//   const page = filters.page || 1;
//   const limit = filters.limit || 50;
//   const offset = (page - 1) * limit;

//   const [rows] = await dbConn(conn).query(
//     `SELECT o.id,
//             ${cols.has("order_number") ? "o.order_number" : "o.id AS order_number"},
//             ${cols.has("order_type") ? "o.order_type" : "o.type AS order_type"},
//             o.status,
//             ${totalExpr} AS total_amount,
//             ${cols.has("notes") ? "o.notes" : "NULL AS notes"},
//             ${dateCol} AS ordered_at,
//             ${cols.has("updated_at") ? "o.updated_at" : "NULL AS updated_at"},
//             COALESCE((SELECT SUM(${qtyExpr}) FROM order_items oi WHERE oi.order_id = o.id), 0) AS item_count
//      FROM orders o
//      ${scopedWhere}
//      ORDER BY o.id DESC
//      LIMIT ${limit} OFFSET ${offset}`,
//     scopedParams,
//   );

//   return { rows, total };
// };

// exports.lockOrder = async (conn, orderId, restaurantId = 1) => {
//   const cols = await getColumns(conn, "orders");
//   const params = [orderId];
//   let sql = "SELECT * FROM orders WHERE id = ?";
//   if (cols.has("restaurant_id")) {
//     sql += " AND restaurant_id = ?";
//     params.push(restaurantId);
//   }
//   sql += " FOR UPDATE";
//   const [rows] = await dbConn(conn).query(sql, params);
//   return rows[0] || null;
// };

// exports.updateOrderStatus = async (conn, orderId, status) => {
//   await dbConn(conn).query("UPDATE orders SET status = ? WHERE id = ?", [
//     status,
//     orderId,
//   ]);
// };

// exports.markCookingStarted = async (conn, orderId) => {
//   const cols = await getColumns(conn, "orders");
//   if (cols.has("cooking_started_at")) {
//     await dbConn(conn).query(
//       "UPDATE orders SET cooking_started_at = COALESCE(cooking_started_at, NOW()) WHERE id = ?",
//       [orderId],
//     );
//   }
// };

// exports.markCookingFinished = async (conn, orderId) => {
//   const cols = await getColumns(conn, "orders");
//   if (cols.has("cooking_finished_at")) {
//     await dbConn(conn).query(
//       "UPDATE orders SET cooking_finished_at = COALESCE(cooking_finished_at, NOW()) WHERE id = ?",
//       [orderId],
//     );
//   }
// };

// exports.setAllItems = async (conn, orderId, { onlyFrom, status, progress }) => {
//   const cols = await getColumns(conn, "order_items");
//   const sets = [];
//   const params = [];
//   if (cols.has("item_status")) {
//     sets.push("item_status = ?");
//     params.push(status);
//   }
//   if (cols.has("preparation_progress")) {
//     sets.push("preparation_progress = ?");
//     params.push(progress);
//   }
//   if (!sets.length) return;
//   let sql = `UPDATE order_items SET ${sets.join(", ")} WHERE order_id = ?`;
//   params.push(orderId);
//   if (onlyFrom && cols.has("item_status")) {
//     sql += " AND item_status = ?";
//     params.push(onlyFrom);
//   }
//   await dbConn(conn).query(sql, params);
// };

// exports.findOrderItem = async (conn, orderId, itemId) => {
//   const [rows] = await dbConn(conn).query(
//     "SELECT * FROM order_items WHERE id = ? AND order_id = ? LIMIT 1",
//     [itemId, orderId],
//   );
//   return rows[0] || null;
// };

// exports.updateOrderItem = async (conn, itemId, status, progress) => {
//   const cols = await getColumns(conn, "order_items");
//   const sets = [];
//   const params = [];
//   if (cols.has("item_status")) {
//     sets.push("item_status = ?");
//     params.push(status);
//   }
//   if (cols.has("preparation_progress")) {
//     sets.push("preparation_progress = ?");
//     params.push(progress);
//   }
//   if (!sets.length) return;
//   params.push(itemId);
//   await dbConn(conn).query(
//     `UPDATE order_items SET ${sets.join(", ")} WHERE id = ?`,
//     params,
//   );
// };

// exports.countItemsNotReady = async (conn, orderId) => {
//   const cols = await getColumns(conn, "order_items");
//   if (!cols.has("item_status")) return 0;
//   const [rows] = await dbConn(conn).query(
//     "SELECT COUNT(*) AS cnt FROM order_items WHERE order_id = ? AND item_status <> 'ready'",
//     [orderId],
//   );
//   return Number(rows[0]?.cnt || 0);
// };

// exports.sumItemsCents = async (conn, orderId) => {
//   const [rows] = await dbConn(conn).query(
//     "SELECT COALESCE(SUM(subtotal), 0) AS sub FROM order_items WHERE order_id = ?",
//     [orderId],
//   );
//   return pricing.toCents(rows[0]?.sub || 0);
// };

// exports.updateOrderTotals = async (conn, orderId, totals) => {
//   const cols = await getColumns(conn, "orders");
//   const sets = [];
//   const params = [];
//   const add = (col, val) => {
//     if (cols.has(col)) {
//       sets.push(`\`${col}\` = ?`);
//       params.push(val);
//     }
//   };
//   add("subtotal", pricing.fromCents(totals.subtotalCents));
//   add("discount_amount", pricing.fromCents(totals.discountCents));
//   add("tax_amount", pricing.fromCents(totals.taxCents));
//   add("tax", pricing.fromCents(totals.taxCents));
//   add("total_amount", pricing.fromCents(totals.totalCents));
//   add("total", pricing.fromCents(totals.totalCents));
//   if (!sets.length) return;
//   params.push(orderId);
//   await dbConn(conn).query(
//     `UPDATE orders SET ${sets.join(", ")} WHERE id = ?`,
//     params,
//   );
// };

// exports.countActiveOrdersOnTable = async (conn, tableId, excludeOrderId) => {
//   if (!(await hasTable(conn, "order_tables"))) return 0;
//   const [rows] = await dbConn(conn).query(
//     `SELECT COUNT(*) AS cnt
//      FROM order_tables ot
//      JOIN orders o ON o.id = ot.order_id
//      WHERE ot.table_id = ?
//        AND o.id <> ?
//        AND o.status IN ('pending', 'preparing', 'ready', 'served')`,
//     [tableId, excludeOrderId],
//   );
//   return Number(rows[0]?.cnt || 0);
// };

// exports.markTableForCleaning = async (conn, tableId) => {
//   if (!(await hasTable(conn, "restaurant_tables"))) return;
//   await dbConn(conn).query(
//     "UPDATE restaurant_tables SET status = 'cleaning' WHERE id = ?",
//     [tableId],
//   );
// };

// exports.bumpCustomerStats = async (conn, customerId, totalCents) => {
//   if (!customerId || !(await hasTable(conn, "customers"))) return;
//   const cols = await getColumns(conn, "customers");
//   const sets = [];
//   const params = [];
//   if (cols.has("total_orders"))
//     sets.push("total_orders = COALESCE(total_orders, 0) + 1");
//   if (cols.has("total_spent")) {
//     sets.push("total_spent = COALESCE(total_spent, 0) + ?");
//     params.push(pricing.fromCents(totalCents));
//   }
//   if (!sets.length) return;
//   params.push(customerId);
//   await dbConn(conn).query(
//     `UPDATE customers SET ${sets.join(", ")} WHERE id = ?`,
//     params,
//   );
// };

// exports.findRecipeNeeds = async (conn, orderId, itemIds) => {
//   if (
//     !(await hasTable(conn, "recipes")) ||
//     !(await hasTable(conn, "ingredients"))
//   )
//     return [];
//   const params = [orderId];
//   let itemFilter = "";
//   if (Array.isArray(itemIds) && itemIds.length > 0) {
//     itemFilter = " AND oi.id IN (?)";
//     params.push(itemIds);
//   }
//   const [rows] = await dbConn(conn).query(
//     `SELECT r.ingredient_id, SUM(r.quantity * oi.quantity) AS needed
//      FROM order_items oi
//      JOIN recipes r ON r.menu_item_id = oi.menu_item_id
//      WHERE oi.order_id = ?${itemFilter}
//      GROUP BY r.ingredient_id`,
//     params,
//   );
//   return rows;
// };

// exports.changeIngredientStock = async (conn, ingredientId, delta) => {
//   if (!(await hasTable(conn, "ingredients"))) return;
//   await dbConn(conn).query(
//     "UPDATE ingredients SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) + ?) WHERE id = ?",
//     [Number(delta), ingredientId],
//   );
// };

// exports.insertStockMovement = async (conn, movement) => {
//   if (!(await hasTable(conn, "stock_movements"))) return;
//   const cols = await getColumns(conn, "stock_movements");
//   const fields = [];
//   const vals = [];
//   const add = (col, val) => {
//     if (cols.has(col)) {
//       fields.push(`\`${col}\``);
//       vals.push(val);
//     }
//   };
//   add("ingredient_id", movement.ingredientId);
//   add("movement_type", movement.type);
//   add("type", movement.type);
//   add("quantity", movement.quantity);
//   add("reference", movement.reference);
//   add("notes", movement.note);
//   add("employee_id", movement.employeeId);
//   if (!fields.length) return;
//   await dbConn(conn).query(
//     `INSERT INTO stock_movements (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
//     vals,
//   );
// };

// exports.findNetUsage = async (conn, reference) => {
//   if (!(await hasTable(conn, "stock_movements"))) return [];
//   const cols = await getColumns(conn, "stock_movements");
//   const typeCol = cols.has("movement_type") ? "movement_type" : "type";
//   const [rows] = await dbConn(conn).query(
//     `SELECT ingredient_id,
//             SUM(CASE WHEN ${typeCol} = 'usage' THEN quantity WHEN ${typeCol} = 'return' THEN -quantity ELSE 0 END) AS net
//      FROM stock_movements
//      WHERE reference = ?
//      GROUP BY ingredient_id
//      HAVING net > 0`,
//     [reference],
//   );
//   return rows;
// };

const pool = require("../config/database");
const pricing = require("../services/pricingService");

const dbConn = (conn) => conn || pool;

const columnCache = new Map();
const getColumns = async (conn, table) => {
  const key = table;
  if (columnCache.has(key)) return columnCache.get(key);
  try {
    const [rows] = await dbConn(conn).query(`SHOW COLUMNS FROM \`${table}\``);
    const cols = new Set(rows.map((r) => r.Field));
    columnCache.set(key, cols);
    return cols;
  } catch (_) {
    return new Set();
  }
};

const hasTable = async (conn, table) => {
  try {
    await dbConn(conn).query(`SELECT 1 FROM \`${table}\` LIMIT 1`);
    return true;
  } catch (_) {
    return false;
  }
};

const scopeWhere = (scope, alias = "o", params = []) => {
  if (!scope || !scope.type) return "";
  if (scope.type === "customer") {
    params.push(scope.id);
    return ` AND ${alias}.customer_id = ?`;
  }
  if (scope.type === "waiter") {
    params.push(scope.id);
    return ` AND ${alias}.waiter_id = ?`;
  }
  return "";
};

exports.getSettings = async (restaurantId = 1, conn) => {
  if (await hasTable(conn, "restaurant_settings")) {
    const cols = await getColumns(conn, "restaurant_settings");
    const where = cols.has("restaurant_id") ? "WHERE restaurant_id = ?" : "";
    const params = cols.has("restaurant_id") ? [restaurantId] : [];
    const [rows] = await dbConn(conn).query(
      `SELECT * FROM restaurant_settings ${where} LIMIT 1`,
      params,
    );
    if (rows.length) return rows[0];
  }
  return {
    tax_rate: 0.08,
    delivery_fee: 2.99,
    currency: "USD",
    loyalty_min_orders: 5,
    loyalty_percent: 10,
  };
};

exports.findMenuItemsByIds = async (ids, restaurantId = 1, conn) => {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const cols = await getColumns(conn, "menu_items");
  const hasCat = await hasTable(conn, "menu_categories");

  let sql = `
    SELECT m.id, m.name, m.price,
           ${cols.has("is_available") ? "m.is_available" : "1 AS is_available"},
           ${hasCat ? "COALESCE(c.is_active, 1)" : "1"} AS category_active
    FROM menu_items m
    ${hasCat ? "LEFT JOIN menu_categories c ON c.id = m.category_id" : ""}
    WHERE m.id IN (?)
  `;
  const params = [ids];

  if (cols.has("restaurant_id")) {
    sql += " AND (m.restaurant_id = ? OR m.restaurant_id IS NULL)";
    params.push(restaurantId);
  }

  const [rows] = await dbConn(conn).query(sql, params);
  return rows.map((r) => ({
    ...r,
    is_available: r.is_available === undefined ? true : Boolean(r.is_available),
    category_active:
      r.category_active === undefined ? true : Boolean(r.category_active),
  }));
};

exports.findCustomerById = async (customerId, conn) => {
  if (!(await hasTable(conn, "customers"))) return { id: customerId };
  const [rows] = await dbConn(conn).query(
    "SELECT * FROM customers WHERE id = ? LIMIT 1",
    [customerId],
  );
  return rows[0] || null;
};

exports.findTablesByIds = async (ids, restaurantId = 1, conn) => {
  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !(await hasTable(conn, "restaurant_tables"))
  ) {
    return [];
  }
  const cols = await getColumns(conn, "restaurant_tables");
  let sql = "SELECT * FROM restaurant_tables WHERE id IN (?)";
  const params = [ids];
  if (cols.has("restaurant_id")) {
    sql += " AND restaurant_id = ?";
    params.push(restaurantId);
  }
  const [rows] = await dbConn(conn).query(sql, params);
  return rows;
};

exports.findDiscountById = async (discountId, conn) => {
  if (!discountId || !(await hasTable(conn, "discounts"))) return null;
  const [rows] = await dbConn(conn).query(
    "SELECT * FROM discounts WHERE id = ? LIMIT 1",
    [discountId],
  );
  return rows[0] || null;
};

exports.bumpDiscountUsage = async (conn, discountId) => {
  if (!discountId || !(await hasTable(conn, "discounts"))) return true;
  const cols = await getColumns(conn, "discounts");
  if (!cols.has("used_count")) return true;
  const limitCond = cols.has("usage_limit")
    ? " AND (usage_limit IS NULL OR used_count < usage_limit)"
    : "";
  const [res] = await dbConn(conn).query(
    `UPDATE discounts SET used_count = used_count + 1 WHERE id = ?${limitCond}`,
    [discountId],
  );
  return res.affectedRows > 0;
};

exports.releaseDiscountUsage = async (conn, discountId) => {
  if (!discountId || !(await hasTable(conn, "discounts"))) return;
  const cols = await getColumns(conn, "discounts");
  if (!cols.has("used_count")) return;
  await dbConn(conn).query(
    "UPDATE discounts SET used_count = GREATEST(0, used_count - 1) WHERE id = ?",
    [discountId],
  );
};

exports.insertOrder = async (conn, data) => {
  const cols = await getColumns(conn, "orders");
  const orderNumber =
    data.orderNumber || `ORD-${Date.now().toString().slice(-6)}`;
  const subtotal = pricing.fromCents(data.subtotalCents);
  const tax = pricing.fromCents(data.taxCents);
  const discount = pricing.fromCents(data.discountCents);
  const total = pricing.fromCents(data.totalCents);

  const fields = [];
  const vals = [];
  const add = (col, val) => {
    if (cols.has(col)) {
      fields.push(`\`${col}\``);
      vals.push(val);
    }
  };

  add("restaurant_id", data.restaurantId || 1);
  add("order_number", orderNumber);
  add("customer_id", data.customerId ?? null);
  add("waiter_id", data.waiterId ?? null);
  add("discount_id", data.discountId ?? null);
  add("order_type", data.orderType);
  add("type", data.orderType);
  add("status", "pending");
  add("subtotal", subtotal);
  add("discount_amount", discount);
  add("tax_amount", tax);
  add("tax", tax);
  add("total_amount", total);
  add("total", total);
  add("notes", data.notes ?? null);

  const [res] = await dbConn(conn).query(
    `INSERT INTO orders (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
    vals,
  );
  return { id: res.insertId, orderNumber };
};

exports.insertOrderItems = async (conn, orderId, lines) => {
  const cols = await getColumns(conn, "order_items");
  const insertedIds = [];

  for (const line of lines) {
    const unitPrice = pricing.fromCents(line.unitPriceCents);
    const subtotal = pricing.fromCents(line.unitPriceCents * line.qty);
    const fields = [];
    const vals = [];
    const add = (col, val) => {
      if (cols.has(col)) {
        fields.push(`\`${col}\``);
        vals.push(val);
      }
    };

    add("order_id", orderId);
    add("menu_item_id", line.menuItemId);
    add("name", line.name);
    add("quantity", line.qty);
    add("qty", line.qty);
    add("unit_price", unitPrice);
    add("price", unitPrice);
    add("subtotal", subtotal);
    add("special_instructions", line.notes || null);
    add("notes", line.notes || null);
    add("item_status", "pending");
    add("preparation_progress", 0);

    const [res] = await dbConn(conn).query(
      `INSERT INTO order_items (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
      vals,
    );
    insertedIds.push(res.insertId);
  }
  return insertedIds;
};

exports.insertKitchenQueue = async (conn, orderId) => {
  if (!(await hasTable(conn, "kitchen_queue"))) return;
  const cols = await getColumns(conn, "kitchen_queue");
  const fields = ["order_id"];
  const vals = [orderId];
  if (cols.has("status")) {
    fields.push("status");
    vals.push("pending");
  }
  await dbConn(conn).query(
    `INSERT INTO kitchen_queue (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
    vals,
  );
};

exports.insertOrderTables = async (conn, orderId, tableIds) => {
  if (!tableIds?.length || !(await hasTable(conn, "order_tables"))) return;
  for (const tableId of tableIds) {
    await dbConn(conn).query(
      "INSERT INTO order_tables (order_id, table_id) VALUES (?, ?)",
      [orderId, tableId],
    );
  }
};

exports.occupyTables = async (conn, tableIds) => {
  if (!tableIds?.length || !(await hasTable(conn, "restaurant_tables"))) return;
  await dbConn(conn).query(
    "UPDATE restaurant_tables SET status = 'occupied' WHERE id IN (?)",
    [tableIds],
  );
};

exports.insertDelivery = async (conn, orderId, delivery) => {
  if (!delivery || !(await hasTable(conn, "deliveries"))) return;
  const cols = await getColumns(conn, "deliveries");
  const fields = ["order_id"];
  const vals = [orderId];
  const add = (col, val) => {
    if (cols.has(col)) {
      fields.push(`\`${col}\``);
      vals.push(val);
    }
  };
  add("delivery_address", delivery.address);
  add("address", delivery.address);
  add("delivery_contact_phone", delivery.phone);
  add("phone", delivery.phone);
  add("delivery_instructions", delivery.instructions || null);
  add("instructions", delivery.instructions || null);
  add("delivery_fee", pricing.fromCents(delivery.feeCents || 0));

  await dbConn(conn).query(
    `INSERT INTO deliveries (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
    vals,
  );
};

exports.findOrderRow = async (id, restaurantId = 1, scope = null, conn) => {
  const cols = await getColumns(conn, "orders");
  const params = [id];
  let sql = "SELECT o.* FROM orders o WHERE o.id = ?";
  if (cols.has("restaurant_id")) {
    sql += " AND o.restaurant_id = ?";
    params.push(restaurantId);
  }
  sql += scopeWhere(scope, "o", params);
  sql += " LIMIT 1";

  const [rows] = await dbConn(conn).query(sql, params);
  return rows[0] || null;
};

exports.findItemsByOrder = async (orderId, conn) => {
  const hasMenu = await hasTable(conn, "menu_items");
  const [rows] = await dbConn(conn).query(
    `SELECT oi.*, ${hasMenu ? "COALESCE(oi.image_url, m.image)" : "oi.image_url"} AS image_url
     FROM order_items oi
     ${hasMenu ? "LEFT JOIN menu_items m ON m.id = oi.menu_item_id" : ""}
     WHERE oi.order_id = ?
     ORDER BY oi.id ASC`,
    [orderId],
  );
  return rows;
};

exports.findTablesByOrder = async (orderId, conn) => {
  if (
    !(await hasTable(conn, "order_tables")) ||
    !(await hasTable(conn, "restaurant_tables"))
  ) {
    return [];
  }
  const [rows] = await dbConn(conn).query(
    `SELECT rt.id, rt.table_number, rt.section
     FROM order_tables ot
     JOIN restaurant_tables rt ON rt.id = ot.table_id
     WHERE ot.order_id = ?`,
    [orderId],
  );
  return rows;
};

exports.listOrders = async (
  restaurantId = 1,
  filters = {},
  scope = null,
  conn,
) => {
  const cols = await getColumns(conn, "orders");
  const itemCols = await getColumns(conn, "order_items");
  const qtyExpr = itemCols.has("quantity")
    ? "oi.quantity"
    : itemCols.has("qty")
      ? "oi.qty"
      : "1";
  const totalExpr = cols.has("total_amount") ? "o.total_amount" : "o.total";
  const dateCol = cols.has("ordered_at")
    ? "o.ordered_at"
    : cols.has("created_at")
      ? "o.created_at"
      : "o.id";

  const whereParts = ["1=1"];
  const params = [];

  if (cols.has("restaurant_id")) {
    whereParts.push("o.restaurant_id = ?");
    params.push(restaurantId);
  }
  if (filters.statuses?.length) {
    whereParts.push(
      `o.status IN (${filters.statuses.map(() => "?").join(", ")})`,
    );
    params.push(...filters.statuses);
  }
  if (filters.type) {
    const typeCol = cols.has("order_type") ? "o.order_type" : "o.type";
    whereParts.push(`${typeCol} = ?`);
    params.push(filters.type);
  }
  if (filters.search) {
    const numCol = cols.has("order_number")
      ? "o.order_number"
      : "CAST(o.id AS CHAR)";
    whereParts.push(`${numCol} LIKE ?`);
    params.push(`%${filters.search}%`);
  }
  if (filters.from) {
    whereParts.push(`DATE(${dateCol}) >= ?`);
    params.push(filters.from);
  }
  if (filters.to) {
    whereParts.push(`DATE(${dateCol}) <= ?`);
    params.push(filters.to);
  }

  let scopedWhere = `WHERE ${whereParts.join(" AND ")}`;
  const scopedParams = [...params];
  const extraScope = scopeWhere(scope, "o", scopedParams);
  if (extraScope) scopedWhere += extraScope;

  const [countRows] = await dbConn(conn).query(
    `SELECT COUNT(*) AS total FROM orders o ${scopedWhere}`,
    scopedParams,
  );
  const total = Number(countRows[0]?.total || 0);

  const page = filters.page || 1;
  const limit = filters.limit || 50;
  const offset = (page - 1) * limit;

  const [rows] = await dbConn(conn).query(
    `SELECT o.id,
            ${cols.has("order_number") ? "o.order_number" : "o.id AS order_number"},
            ${cols.has("order_type") ? "o.order_type" : "o.type AS order_type"},
            o.status,
            ${totalExpr} AS total_amount,
            ${cols.has("notes") ? "o.notes" : "NULL AS notes"},
            ${dateCol} AS ordered_at,
            ${cols.has("updated_at") ? "o.updated_at" : "NULL AS updated_at"},
            COALESCE((SELECT SUM(${qtyExpr}) FROM order_items oi WHERE oi.order_id = o.id), 0) AS item_count
     FROM orders o
     ${scopedWhere}
     ORDER BY o.id DESC
     LIMIT ${limit} OFFSET ${offset}`,
    scopedParams,
  );

  return { rows, total };
};

exports.countCustomerOrders = async (customerId, restaurantId = 1, conn) => {
  if (!customerId || !(await hasTable(conn, "orders"))) return 0;
  const cols = await getColumns(conn, "orders");
  const whereParts = ["customer_id = ?"];
  const params = [customerId];

  if (cols.has("restaurant_id")) {
    whereParts.push("restaurant_id = ?");
    params.push(restaurantId);
  }
  if (cols.has("status")) {
    whereParts.push("status <> 'cancelled'");
  }

  const [rows] = await dbConn(conn).query(
    `SELECT COUNT(*) AS cnt FROM orders WHERE ${whereParts.join(" AND ")}`,
    params,
  );
  return Number(rows[0]?.cnt || 0);
};

exports.lockOrder = async (conn, orderId, restaurantId = 1) => {
  const cols = await getColumns(conn, "orders");
  const params = [orderId];
  let sql = "SELECT * FROM orders WHERE id = ?";
  if (cols.has("restaurant_id")) {
    sql += " AND restaurant_id = ?";
    params.push(restaurantId);
  }
  sql += " FOR UPDATE";
  const [rows] = await dbConn(conn).query(sql, params);
  return rows[0] || null;
};

exports.updateOrderStatus = async (conn, orderId, status) => {
  await dbConn(conn).query("UPDATE orders SET status = ? WHERE id = ?", [
    status,
    orderId,
  ]);
};

exports.markCookingStarted = async (conn, orderId) => {
  const cols = await getColumns(conn, "orders");
  if (cols.has("cooking_started_at")) {
    await dbConn(conn).query(
      "UPDATE orders SET cooking_started_at = COALESCE(cooking_started_at, NOW()) WHERE id = ?",
      [orderId],
    );
  }
};

exports.markCookingFinished = async (conn, orderId) => {
  const cols = await getColumns(conn, "orders");
  if (cols.has("cooking_finished_at")) {
    await dbConn(conn).query(
      "UPDATE orders SET cooking_finished_at = COALESCE(cooking_finished_at, NOW()) WHERE id = ?",
      [orderId],
    );
  }
};

exports.setAllItems = async (conn, orderId, { onlyFrom, status, progress }) => {
  const cols = await getColumns(conn, "order_items");
  const sets = [];
  const params = [];
  if (cols.has("item_status")) {
    sets.push("item_status = ?");
    params.push(status);
  }
  if (cols.has("preparation_progress")) {
    sets.push("preparation_progress = ?");
    params.push(progress);
  }
  if (!sets.length) return;
  let sql = `UPDATE order_items SET ${sets.join(", ")} WHERE order_id = ?`;
  params.push(orderId);
  if (onlyFrom && cols.has("item_status")) {
    sql += " AND item_status = ?";
    params.push(onlyFrom);
  }
  await dbConn(conn).query(sql, params);
};

exports.findOrderItem = async (conn, orderId, itemId) => {
  const [rows] = await dbConn(conn).query(
    "SELECT * FROM order_items WHERE id = ? AND order_id = ? LIMIT 1",
    [itemId, orderId],
  );
  return rows[0] || null;
};

exports.updateOrderItem = async (conn, itemId, status, progress) => {
  const cols = await getColumns(conn, "order_items");
  const sets = [];
  const params = [];
  if (cols.has("item_status")) {
    sets.push("item_status = ?");
    params.push(status);
  }
  if (cols.has("preparation_progress")) {
    sets.push("preparation_progress = ?");
    params.push(progress);
  }
  if (!sets.length) return;
  params.push(itemId);
  await dbConn(conn).query(
    `UPDATE order_items SET ${sets.join(", ")} WHERE id = ?`,
    params,
  );
};

exports.countItemsNotReady = async (conn, orderId) => {
  const cols = await getColumns(conn, "order_items");
  if (!cols.has("item_status")) return 0;
  const [rows] = await dbConn(conn).query(
    "SELECT COUNT(*) AS cnt FROM order_items WHERE order_id = ? AND item_status <> 'ready'",
    [orderId],
  );
  return Number(rows[0]?.cnt || 0);
};

exports.sumItemsCents = async (conn, orderId) => {
  const [rows] = await dbConn(conn).query(
    "SELECT COALESCE(SUM(subtotal), 0) AS sub FROM order_items WHERE order_id = ?",
    [orderId],
  );
  return pricing.toCents(rows[0]?.sub || 0);
};

exports.updateOrderTotals = async (conn, orderId, totals) => {
  const cols = await getColumns(conn, "orders");
  const sets = [];
  const params = [];
  const add = (col, val) => {
    if (cols.has(col)) {
      sets.push(`\`${col}\` = ?`);
      params.push(val);
    }
  };
  add("subtotal", pricing.fromCents(totals.subtotalCents));
  add("discount_amount", pricing.fromCents(totals.discountCents));
  add("tax_amount", pricing.fromCents(totals.taxCents));
  add("tax", pricing.fromCents(totals.taxCents));
  add("total_amount", pricing.fromCents(totals.totalCents));
  add("total", pricing.fromCents(totals.totalCents));
  if (!sets.length) return;
  params.push(orderId);
  await dbConn(conn).query(
    `UPDATE orders SET ${sets.join(", ")} WHERE id = ?`,
    params,
  );
};

exports.countActiveOrdersOnTable = async (conn, tableId, excludeOrderId) => {
  if (!(await hasTable(conn, "order_tables"))) return 0;
  const [rows] = await dbConn(conn).query(
    `SELECT COUNT(*) AS cnt
     FROM order_tables ot
     JOIN orders o ON o.id = ot.order_id
     WHERE ot.table_id = ?
       AND o.id <> ?
       AND o.status IN ('pending', 'preparing', 'ready', 'served')`,
    [tableId, excludeOrderId],
  );
  return Number(rows[0]?.cnt || 0);
};

exports.markTableForCleaning = async (conn, tableId) => {
  if (!(await hasTable(conn, "restaurant_tables"))) return;
  await dbConn(conn).query(
    "UPDATE restaurant_tables SET status = 'cleaning' WHERE id = ?",
    [tableId],
  );
};

exports.bumpCustomerStats = async (conn, customerId, totalCents) => {
  if (!customerId || !(await hasTable(conn, "customers"))) return;
  const cols = await getColumns(conn, "customers");
  const sets = [];
  const params = [];
  if (cols.has("total_orders"))
    sets.push("total_orders = COALESCE(total_orders, 0) + 1");
  if (cols.has("total_spent")) {
    sets.push("total_spent = COALESCE(total_spent, 0) + ?");
    params.push(pricing.fromCents(totalCents));
  }
  if (!sets.length) return;
  params.push(customerId);
  await dbConn(conn).query(
    `UPDATE customers SET ${sets.join(", ")} WHERE id = ?`,
    params,
  );
};

exports.findRecipeNeeds = async (conn, orderId, itemIds) => {
  if (
    !(await hasTable(conn, "recipes")) ||
    !(await hasTable(conn, "ingredients"))
  )
    return [];
  const params = [orderId];
  let itemFilter = "";
  if (Array.isArray(itemIds) && itemIds.length > 0) {
    itemFilter = " AND oi.id IN (?)";
    params.push(itemIds);
  }
  const [rows] = await dbConn(conn).query(
    `SELECT r.ingredient_id, SUM(r.quantity * oi.quantity) AS needed
     FROM order_items oi
     JOIN recipes r ON r.menu_item_id = oi.menu_item_id
     WHERE oi.order_id = ?${itemFilter}
     GROUP BY r.ingredient_id`,
    params,
  );
  return rows;
};

exports.changeIngredientStock = async (conn, ingredientId, delta) => {
  if (!(await hasTable(conn, "ingredients"))) return;
  await dbConn(conn).query(
    "UPDATE ingredients SET stock_quantity = GREATEST(0, COALESCE(stock_quantity, 0) + ?) WHERE id = ?",
    [Number(delta), ingredientId],
  );
};

exports.insertStockMovement = async (conn, movement) => {
  if (!(await hasTable(conn, "stock_movements"))) return;
  const cols = await getColumns(conn, "stock_movements");
  const fields = [];
  const vals = [];
  const add = (col, val) => {
    if (cols.has(col)) {
      fields.push(`\`${col}\``);
      vals.push(val);
    }
  };
  add("ingredient_id", movement.ingredientId);
  add("movement_type", movement.type);
  add("type", movement.type);
  add("quantity", movement.quantity);
  add("reference", movement.reference);
  add("notes", movement.note);
  add("employee_id", movement.employeeId);
  if (!fields.length) return;
  await dbConn(conn).query(
    `INSERT INTO stock_movements (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
    vals,
  );
};

exports.findNetUsage = async (conn, reference) => {
  if (!(await hasTable(conn, "stock_movements"))) return [];
  const cols = await getColumns(conn, "stock_movements");
  const typeCol = cols.has("movement_type") ? "movement_type" : "type";
  const [rows] = await dbConn(conn).query(
    `SELECT ingredient_id,
            SUM(CASE WHEN ${typeCol} = 'usage' THEN quantity WHEN ${typeCol} = 'return' THEN -quantity ELSE 0 END) AS net
     FROM stock_movements
     WHERE reference = ?
     GROUP BY ingredient_id
     HAVING net > 0`,
    [reference],
  );
  return rows;
};