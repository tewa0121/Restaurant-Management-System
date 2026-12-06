// backend/models/kitchenModel.js - LAYER 4: SQL for the kitchen screens (read only).
// Changing an order's status or a dish's progress is done by the orders module
// (PATCH /api/orders/:id/status and /api/orders/:id/items/:itemId).
const db = require("../config/database");

const marks = (list) => list.map(() => "?").join(", ");

// Orders for the kitchen screens, with the waiting / cooking minutes calculated by MySQL.
exports.listOrders = async (restaurantId, statuses, limit) => {
  const [rows] = await db.execute(
    `SELECT o.id, o.order_number, o.order_type, o.status, o.notes, o.ordered_at, o.updated_at,
            COALESCE(k.priority, 0) AS priority,
            k.cooking_started_at, k.cooking_finished_at,
            COALESCE(c.is_vip, FALSE) AS is_vip,
            TRIM(CONCAT_WS(' ', c.first_name, c.last_name)) AS customer_name,
            TRIM(CONCAT_WS(' ', e.first_name, e.last_name)) AS waiter_name,
            TIMESTAMPDIFF(MINUTE, o.ordered_at, NOW()) AS waiting_minutes,
            TIMESTAMPDIFF(MINUTE, k.cooking_started_at, COALESCE(k.cooking_finished_at, NOW())) AS cooking_minutes,
            (SELECT GROUP_CONCAT(t.table_number ORDER BY CAST(t.table_number AS UNSIGNED) SEPARATOR ',')
               FROM order_tables ot JOIN tables t ON t.id = ot.table_id WHERE ot.order_id = o.id) AS table_numbers
     FROM orders o
     LEFT JOIN kitchen_queue k ON k.order_id = o.id
     LEFT JOIN customers c ON c.id = o.customer_id
     LEFT JOIN employees e ON e.id = o.waiter_id
     WHERE o.restaurant_id = ? AND o.status IN (${marks(statuses)})
     ORDER BY o.ordered_at DESC, o.id DESC
     LIMIT ${Number(limit)}`,
    [restaurantId, ...statuses],
  );
  return rows;
};

// All dishes of many orders in ONE query (no query per order)
exports.itemsForOrders = async (orderIds) => {
  if (orderIds.length === 0) return [];
  const [rows] = await db.execute(
    `SELECT oi.id, oi.order_id, oi.menu_item_id, oi.quantity, oi.special_instructions,
            oi.item_status, oi.preparation_progress, m.name, m.image_url
     FROM order_items oi JOIN menu_items m ON m.id = oi.menu_item_id
     WHERE oi.order_id IN (${marks(orderIds)}) ORDER BY oi.order_id, oi.id`,
    orderIds,
  );
  return rows;
};

exports.stats = async (restaurantId, delayedAfterMinutes) => {
  const [[counts]] = await db.execute(
    `SELECT COALESCE(SUM(o.status = 'pending'), 0) AS pending,
            COALESCE(SUM(o.status = 'preparing'), 0) AS preparing,
            COALESCE(SUM(o.status = 'ready'), 0) AS ready,
            COALESCE(SUM(o.status IN ('served', 'completed') AND DATE(o.updated_at) = CURDATE()), 0) AS done_today,
            COALESCE(SUM(o.status = 'pending' AND TIMESTAMPDIFF(MINUTE, o.ordered_at, NOW()) >= ?), 0) AS delayed_count,
            COALESCE(SUM(o.status = 'pending' AND COALESCE(c.is_vip, FALSE)), 0) AS vip_waiting
     FROM orders o LEFT JOIN customers c ON c.id = o.customer_id
     WHERE o.restaurant_id = ? AND (o.status IN ('pending', 'preparing', 'ready') OR DATE(o.updated_at) = CURDATE())`,
    [delayedAfterMinutes, restaurantId],
  );
  const [[times]] = await db.execute(
    `SELECT AVG(TIMESTAMPDIFF(SECOND, k.cooking_started_at, k.cooking_finished_at)) / 60 AS avg_cooking,
            AVG(TIMESTAMPDIFF(SECOND, o.ordered_at, k.cooking_started_at)) / 60 AS avg_wait
     FROM kitchen_queue k JOIN orders o ON o.id = k.order_id
     WHERE o.restaurant_id = ? AND k.cooking_started_at IS NOT NULL AND DATE(k.cooking_started_at) = CURDATE()`,
    [restaurantId],
  );
  return { ...counts, ...times };
};

// One row per day for the last N days
exports.daily = async (restaurantId, days) => {
  const n = Number(days);
  const [rows] = await db.execute(
    `SELECT DATE(k.cooking_started_at) AS report_day,
            COUNT(*) AS orders,
            AVG(TIMESTAMPDIFF(SECOND, k.cooking_started_at, k.cooking_finished_at)) / 60 AS avg_cooking,
            AVG(TIMESTAMPDIFF(SECOND, o.ordered_at, k.cooking_started_at)) / 60 AS avg_wait
     FROM kitchen_queue k JOIN orders o ON o.id = k.order_id
     WHERE o.restaurant_id = ? AND k.cooking_started_at IS NOT NULL
       AND k.cooking_started_at >= DATE_SUB(CURDATE(), INTERVAL ${n - 1} DAY)
     GROUP BY DATE(k.cooking_started_at) ORDER BY report_day DESC`,
    [restaurantId],
  );
  return rows;
};

exports.topDishes = async (restaurantId, days) => {
  const n = Number(days);
  const [rows] = await db.execute(
    `SELECT m.name, SUM(oi.quantity) AS quantity
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     JOIN menu_items m ON m.id = oi.menu_item_id
     WHERE o.restaurant_id = ? AND o.status IN ('preparing', 'ready', 'served', 'completed')
       AND o.ordered_at >= DATE_SUB(CURDATE(), INTERVAL ${n - 1} DAY)
     GROUP BY m.id, m.name ORDER BY quantity DESC LIMIT 5`,
    [restaurantId],
  );
  return rows;
};

// Ingredients with the amount already promised to pending orders (stock is taken when cooking starts)
exports.ingredients = async (restaurantId) => {
  const [rows] = await db.execute(
    `SELECT i.*,
            (SELECT COALESCE(SUM(oi.quantity * mii.quantity_required), 0)
               FROM order_items oi
               JOIN orders o ON o.id = oi.order_id
               JOIN menu_item_ingredients mii ON mii.menu_item_id = oi.menu_item_id
               WHERE mii.ingredient_id = i.id AND o.status = 'pending' AND o.restaurant_id = ?) AS reserved
     FROM ingredients i WHERE i.restaurant_id = ? ORDER BY i.name`,
    [restaurantId, restaurantId],
  );
  return rows;
};
