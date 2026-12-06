// // backend/controllers/dashboardController.js
// const db = require("../config/database");

// const n = (v) => Number(v || 0);
// const rows = async (sql) => (await db.query(sql))[0];
// const first = async (sql) => (await rows(sql))[0] || {};

// // GET /api/dashboard/admin  -> everything the Admin dashboard needs, in one call
// const adminOverview = async (req, res) => {
//   try {
//     const [
//       revenue,
//       orders,
//       tables,
//       customers,
//       employees,
//       stock,
//       reservations,
//       unpaid,
//       sales7,
//       byMethod,
//       byStatus,
//       topItems,
//       recentOrders,
//       lowStock,
//     ] = await Promise.all([
//       // Money actually collected (completed payments)
//       first(`
//         SELECT
//           COALESCE(SUM(CASE WHEN DATE(paid_at) = CURDATE() THEN amount END), 0) AS today,
//           COALESCE(SUM(CASE WHEN DATE(paid_at) = CURDATE() - INTERVAL 1 DAY THEN amount END), 0) AS yesterday,
//           COALESCE(SUM(CASE WHEN YEAR(paid_at) = YEAR(CURDATE()) AND MONTH(paid_at) = MONTH(CURDATE()) THEN amount END), 0) AS month
//         FROM payments
//         WHERE payment_status = 'completed'
//       `),
//       // Orders (cancelled ones are not counted)
//       first(`
//         SELECT
//           COALESCE(SUM(DATE(ordered_at) = CURDATE()), 0) AS today,
//           COALESCE(SUM(DATE(ordered_at) = CURDATE() - INTERVAL 1 DAY), 0) AS yesterday,
//           COALESCE(SUM(status IN ('pending','preparing','ready')), 0) AS active
//         FROM orders
//         WHERE status <> 'cancelled'
//       `),
//       first(`
//         SELECT COUNT(*) AS total, COALESCE(SUM(status = 'occupied'), 0) AS occupied
//         FROM \`tables\`
//       `),
//       first(`
//         SELECT COUNT(*) AS total, COALESCE(SUM(registered_at >= CURDATE() - INTERVAL 7 DAY), 0) AS new_week
//         FROM customers
//       `),
//       first(`SELECT COUNT(*) AS total FROM employees WHERE is_active = 1`),
//       first(
//         `SELECT COUNT(*) AS low FROM ingredients WHERE current_stock <= min_stock_level`,
//       ),
//       first(`
//         SELECT COUNT(*) AS today
//         FROM reservations
//         WHERE reservation_date = CURDATE() AND status IN ('pending','confirmed')
//       `),
//       first(`
//         SELECT COUNT(*) AS cnt, COALESCE(SUM(balance), 0) AS amount
//         FROM invoices
//         WHERE status IN ('unpaid','partially_paid','held')
//       `),
//       // Last 7 days of collected money (days with no sales return 0)
//       rows(`
//         SELECT
//           DATE_FORMAT(CURDATE() - INTERVAL d.i DAY, '%Y-%m-%d') AS day,
//           COALESCE((
//             SELECT SUM(p.amount) FROM payments p
//             WHERE p.payment_status = 'completed' AND DATE(p.paid_at) = CURDATE() - INTERVAL d.i DAY
//           ), 0) AS total
//         FROM (
//           SELECT 0 AS i UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
//           UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
//         ) d
//         ORDER BY d.i DESC
//       `),
//       // Payment methods, last 30 days
//       rows(`
//         SELECT payment_method AS method, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total
//         FROM payments
//         WHERE payment_status = 'completed' AND paid_at >= CURDATE() - INTERVAL 29 DAY
//         GROUP BY payment_method
//         ORDER BY total DESC
//       `),
//       // Today's orders by status
//       rows(`
//         SELECT status, COUNT(*) AS count
//         FROM orders
//         WHERE DATE(ordered_at) = CURDATE()
//         GROUP BY status
//       `),
//       // Best sellers, last 30 days
//       rows(`
//         SELECT mi.name, SUM(oi.quantity) AS qty, COALESCE(SUM(oi.subtotal), 0) AS revenue
//         FROM order_items oi
//         JOIN orders o ON o.id = oi.order_id
//         JOIN menu_items mi ON mi.id = oi.menu_item_id
//         WHERE o.status <> 'cancelled' AND o.ordered_at >= CURDATE() - INTERVAL 29 DAY
//         GROUP BY mi.id, mi.name
//         ORDER BY qty DESC
//         LIMIT 5
//       `),
//       rows(`
//         SELECT id, order_number, order_type, status, total_amount, ordered_at
//         FROM orders
//         ORDER BY ordered_at DESC, id DESC
//         LIMIT 8
//       `),
//       rows(`
//         SELECT name, unit, current_stock, min_stock_level
//         FROM ingredients
//         WHERE current_stock <= min_stock_level
//         ORDER BY (current_stock - min_stock_level) ASC
//         LIMIT 5
//       `),
//     ]);

//     res.json({
//       success: true,
//       data: {
//         revenue: {
//           today: n(revenue.today),
//           yesterday: n(revenue.yesterday),
//           month: n(revenue.month),
//         },
//         orders: {
//           today: n(orders.today),
//           yesterday: n(orders.yesterday),
//           active: n(orders.active),
//         },
//         tables: { total: n(tables.total), occupied: n(tables.occupied) },
//         customers: {
//           total: n(customers.total),
//           newThisWeek: n(customers.new_week),
//         },
//         employees: { total: n(employees.total) },
//         lowStockCount: n(stock.low),
//         reservationsToday: n(reservations.today),
//         unpaidInvoices: { count: n(unpaid.cnt), amount: n(unpaid.amount) },
//         sales7: sales7.map((r) => ({ day: r.day, total: n(r.total) })),
//         byMethod: byMethod.map((r) => ({
//           method: r.method,
//           count: n(r.count),
//           total: n(r.total),
//         })),
//         byStatus: byStatus.map((r) => ({
//           status: r.status,
//           count: n(r.count),
//         })),
//         topItems: topItems.map((r) => ({
//           name: r.name,
//           qty: n(r.qty),
//           revenue: n(r.revenue),
//         })),
//         recentOrders: recentOrders.map((r) => ({
//           id: r.id,
//           orderNumber: r.order_number,
//           orderType: r.order_type,
//           status: r.status,
//           total: n(r.total_amount),
//           orderedAt: r.ordered_at,
//         })),
//         lowStock: lowStock.map((r) => ({
//           name: r.name,
//           unit: r.unit,
//           current: n(r.current_stock),
//           min: n(r.min_stock_level),
//         })),
//       },
//     });
//   } catch (err) {
//     console.error("admin dashboard error:", err);
//     res
//       .status(500)
//       .json({ success: false, message: "Could not load the dashboard" });
//   }
// };

// module.exports = { adminOverview };




// backend/controllers/dashboardController.js
const db = require("../config/database");

const n = (v) => Number(v || 0);
const rows = async (sql, params = []) => (await db.query(sql, params))[0];
const first = async (sql, params = []) => (await rows(sql, params))[0] || null;

// GET /api/dashboard/admin?days=7|14|30  -> everything the Admin dashboard shows, in one call
const adminOverview = async (req, res) => {
  const requested = Number(req.query.days);
  const days = [7, 14, 30].includes(requested) ? requested : 7;

  try {
    const [
      kOrders, kRevenue, kTables, kCustomers, kPending, kStock,
      sales, categories, recent,
      users, restaurants, dbSize, sessions,
      alerts, aUser, aOrder, aPayment, aStock,
    ] = await Promise.all([
      // ---- KPI cards ----
      first(`
        SELECT
          COALESCE(SUM(status <> 'cancelled'), 0) AS total,
          COALESCE(SUM(status <> 'cancelled' AND DATE(ordered_at) = CURDATE()), 0) AS today,
          COALESCE(SUM(status <> 'cancelled' AND DATE(ordered_at) = CURDATE() - INTERVAL 1 DAY), 0) AS yesterday
        FROM orders
      `),
      first(`
        SELECT
          COALESCE(SUM(CASE WHEN DATE(paid_at) = CURDATE() THEN amount END), 0) AS today,
          COALESCE(SUM(CASE WHEN DATE(paid_at) = CURDATE() - INTERVAL 1 DAY THEN amount END), 0) AS yesterday
        FROM payments WHERE payment_status = 'completed'
      `),
      first(`SELECT COUNT(*) AS total, COALESCE(SUM(status = 'available'), 0) AS available FROM \`tables\``),
      first(`
        SELECT COUNT(*) AS total, COALESCE(SUM(registered_at >= CURDATE() - INTERVAL 7 DAY), 0) AS new_week
        FROM customers
      `),
      first(`
        SELECT COALESCE(SUM(status = 'pending'), 0) AS pending, COALESCE(SUM(status = 'preparing'), 0) AS preparing
        FROM orders
      `),
      first(`SELECT COUNT(*) AS low FROM ingredients WHERE current_stock <= min_stock_level`),

      // ---- Sales overview: money collected per day (days with no sales return 0) ----
      rows(`
        SELECT
          DATE_FORMAT(CURDATE() - INTERVAL t.i DAY, '%Y-%m-%d') AS day,
          COALESCE((
            SELECT SUM(p.amount) FROM payments p
            WHERE p.payment_status = 'completed' AND DATE(p.paid_at) = CURDATE() - INTERVAL t.i DAY
          ), 0) AS total
        FROM (
          SELECT a.n + b.n * 10 AS i
          FROM (SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4
                UNION ALL SELECT 5 UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9) a
          CROSS JOIN (SELECT 0 AS n UNION ALL SELECT 1 UNION ALL SELECT 2) b
        ) t
        WHERE t.i < ?
        ORDER BY t.i DESC
      `, [days]),

      // ---- Revenue by menu category ----
      rows(`
        SELECT COALESCE(mc.name, 'Other') AS name, COALESCE(SUM(oi.subtotal), 0) AS total
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN menu_items mi ON mi.id = oi.menu_item_id
        LEFT JOIN menu_categories mc ON mc.id = mi.category_id
        WHERE o.status <> 'cancelled' AND o.ordered_at >= CURDATE() - INTERVAL ? DAY
        GROUP BY mc.id, mc.name
        ORDER BY total DESC
      `, [days - 1]),

      // ---- Recent orders ----
      rows(`
        SELECT
          o.id, o.order_number, o.order_type, o.status, o.total_amount, o.ordered_at,
          TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) AS customer,
          (SELECT GROUP_CONCAT(t.table_number ORDER BY t.table_number SEPARATOR ', ')
             FROM order_tables ot JOIN \`tables\` t ON t.id = ot.table_id
            WHERE ot.order_id = o.id) AS table_numbers,
          (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS items
        FROM orders o
        LEFT JOIN customers c ON c.id = o.customer_id
        ORDER BY o.ordered_at DESC, o.id DESC
        LIMIT 5
      `),

      // ---- System overview ----
      first(`SELECT COUNT(*) AS total, COALESCE(SUM(is_active = 1), 0) AS active FROM users`),
      first(`SELECT COUNT(*) AS total, COALESCE(SUM(is_active = 1), 0) AS active FROM restaurants`),
      first(`
        SELECT ROUND(COALESCE(SUM(data_length + index_length), 0) / 1024 / 1024, 2) AS mb
        FROM information_schema.tables WHERE table_schema = DATABASE()
      `),
      first(`SELECT COUNT(*) AS c FROM user_sessions WHERE revoked_at IS NULL AND expires_at > NOW()`),

      // ---- Inventory alerts ----
      rows(`
        SELECT name, unit, current_stock, min_stock_level, image_url
        FROM ingredients
        WHERE current_stock <= min_stock_level
        ORDER BY (current_stock - min_stock_level) ASC
        LIMIT 4
      `),

      // ---- System activity (latest of each kind) ----
      first(`
        SELECT u.full_name, u.created_at,
               (SELECT r.name FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id LIMIT 1) AS role
        FROM users u ORDER BY u.created_at DESC, u.id DESC LIMIT 1
      `),
      first(`SELECT order_number, total_amount, ordered_at FROM orders ORDER BY ordered_at DESC, id DESC LIMIT 1`),
      first(`
        SELECT p.amount, p.paid_at, o.order_number
        FROM payments p
        JOIN invoices i ON i.id = p.invoice_id
        JOIN orders o ON o.id = i.order_id
        WHERE p.payment_status = 'completed'
        ORDER BY p.paid_at DESC, p.id DESC LIMIT 1
      `),
      first(`
        SELECT name, updated_at FROM ingredients
        WHERE current_stock <= min_stock_level
        ORDER BY updated_at DESC LIMIT 1
      `),
    ]);

    // Top 3 categories + "Others"
    const catTop = categories.slice(0, 3).map((c) => ({ name: c.name, total: n(c.total) }));
    const catRest = categories.slice(3).reduce((s, c) => s + n(c.total), 0);
    if (catRest > 0) catTop.push({ name: 'Others', total: catRest });

    res.json({
      success: true,
      data: {
        days,
        kpis: {
          totalOrders: n(kOrders.total),
          ordersToday: n(kOrders.today),
          ordersYesterday: n(kOrders.yesterday),
          revenueToday: n(kRevenue.today),
          revenueYesterday: n(kRevenue.yesterday),
          availableTables: n(kTables.available),
          totalTables: n(kTables.total),
          totalCustomers: n(kCustomers.total),
          newCustomersWeek: n(kCustomers.new_week),
          pendingOrders: n(kPending.pending),
          preparingOrders: n(kPending.preparing),
          lowStockCount: n(kStock.low),
        },
        sales: sales.map((r) => ({ day: r.day, total: n(r.total) })),
        categories: catTop,
        recentOrders: recent.map((r) => ({
          id: r.id,
          orderNumber: r.order_number,
          orderType: r.order_type,
          status: r.status,
          total: n(r.total_amount),
          orderedAt: r.ordered_at,
          customer: r.customer || '',
          tables: r.table_numbers || '',
          items: n(r.items),
        })),
        system: {
          status: 'Operational',
          totalUsers: n(users.total),
          activeUsers: n(users.active),
          totalRestaurants: n(restaurants.total),
          activeRestaurants: n(restaurants.active),
          dbSizeMb: n(dbSize && dbSize.mb),
          activeSessions: n(sessions && sessions.c),
        },
        inventoryAlerts: alerts.map((r) => ({
          name: r.name,
          unit: r.unit,
          current: n(r.current_stock),
          min: n(r.min_stock_level),
          imageUrl: r.image_url || '',
        })),
        activity: {
          user: aUser ? { name: aUser.full_name, role: aUser.role || '', at: aUser.created_at } : null,
          order: aOrder ? { orderNumber: aOrder.order_number, total: n(aOrder.total_amount), at: aOrder.ordered_at } : null,
          payment: aPayment ? { amount: n(aPayment.amount), orderNumber: aPayment.order_number, at: aPayment.paid_at } : null,
          lowStock: aStock ? { name: aStock.name, at: aStock.updated_at } : null,
        },
      },
    });
  } catch (err) {
    console.error("admin dashboard error:", err);
    res.status(500).json({ success: false, message: "Could not load the dashboard" });
  }
};

module.exports = { adminOverview };