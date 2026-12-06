// backend/controllers/dashboardController.js
const db = require("../config/database");

const n = (v) => Number(v || 0);
const rows = async (sql) => (await db.query(sql))[0];
const first = async (sql) => (await rows(sql))[0] || {};

// GET /api/dashboard/admin  -> everything the Admin dashboard needs, in one call
const adminOverview = async (req, res) => {
  try {
    const [
      revenue,
      orders,
      tables,
      customers,
      employees,
      stock,
      reservations,
      unpaid,
      sales7,
      byMethod,
      byStatus,
      topItems,
      recentOrders,
      lowStock,
    ] = await Promise.all([
      // Money actually collected (completed payments)
      first(`
        SELECT
          COALESCE(SUM(CASE WHEN DATE(paid_at) = CURDATE() THEN amount END), 0) AS today,
          COALESCE(SUM(CASE WHEN DATE(paid_at) = CURDATE() - INTERVAL 1 DAY THEN amount END), 0) AS yesterday,
          COALESCE(SUM(CASE WHEN YEAR(paid_at) = YEAR(CURDATE()) AND MONTH(paid_at) = MONTH(CURDATE()) THEN amount END), 0) AS month
        FROM payments
        WHERE payment_status = 'completed'
      `),
      // Orders (cancelled ones are not counted)
      first(`
        SELECT
          COALESCE(SUM(DATE(ordered_at) = CURDATE()), 0) AS today,
          COALESCE(SUM(DATE(ordered_at) = CURDATE() - INTERVAL 1 DAY), 0) AS yesterday,
          COALESCE(SUM(status IN ('pending','preparing','ready')), 0) AS active
        FROM orders
        WHERE status <> 'cancelled'
      `),
      first(`
        SELECT COUNT(*) AS total, COALESCE(SUM(status = 'occupied'), 0) AS occupied
        FROM \`tables\`
      `),
      first(`
        SELECT COUNT(*) AS total, COALESCE(SUM(registered_at >= CURDATE() - INTERVAL 7 DAY), 0) AS new_week
        FROM customers
      `),
      first(`SELECT COUNT(*) AS total FROM employees WHERE is_active = 1`),
      first(
        `SELECT COUNT(*) AS low FROM ingredients WHERE current_stock <= min_stock_level`,
      ),
      first(`
        SELECT COUNT(*) AS today
        FROM reservations
        WHERE reservation_date = CURDATE() AND status IN ('pending','confirmed')
      `),
      first(`
        SELECT COUNT(*) AS cnt, COALESCE(SUM(balance), 0) AS amount
        FROM invoices
        WHERE status IN ('unpaid','partially_paid','held')
      `),
      // Last 7 days of collected money (days with no sales return 0)
      rows(`
        SELECT
          DATE_FORMAT(CURDATE() - INTERVAL d.i DAY, '%Y-%m-%d') AS day,
          COALESCE((
            SELECT SUM(p.amount) FROM payments p
            WHERE p.payment_status = 'completed' AND DATE(p.paid_at) = CURDATE() - INTERVAL d.i DAY
          ), 0) AS total
        FROM (
          SELECT 0 AS i UNION ALL SELECT 1 UNION ALL SELECT 2 UNION ALL SELECT 3
          UNION ALL SELECT 4 UNION ALL SELECT 5 UNION ALL SELECT 6
        ) d
        ORDER BY d.i DESC
      `),
      // Payment methods, last 30 days
      rows(`
        SELECT payment_method AS method, COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total
        FROM payments
        WHERE payment_status = 'completed' AND paid_at >= CURDATE() - INTERVAL 29 DAY
        GROUP BY payment_method
        ORDER BY total DESC
      `),
      // Today's orders by status
      rows(`
        SELECT status, COUNT(*) AS count
        FROM orders
        WHERE DATE(ordered_at) = CURDATE()
        GROUP BY status
      `),
      // Best sellers, last 30 days
      rows(`
        SELECT mi.name, SUM(oi.quantity) AS qty, COALESCE(SUM(oi.subtotal), 0) AS revenue
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN menu_items mi ON mi.id = oi.menu_item_id
        WHERE o.status <> 'cancelled' AND o.ordered_at >= CURDATE() - INTERVAL 29 DAY
        GROUP BY mi.id, mi.name
        ORDER BY qty DESC
        LIMIT 5
      `),
      rows(`
        SELECT id, order_number, order_type, status, total_amount, ordered_at
        FROM orders
        ORDER BY ordered_at DESC, id DESC
        LIMIT 8
      `),
      rows(`
        SELECT name, unit, current_stock, min_stock_level
        FROM ingredients
        WHERE current_stock <= min_stock_level
        ORDER BY (current_stock - min_stock_level) ASC
        LIMIT 5
      `),
    ]);

    res.json({
      success: true,
      data: {
        revenue: {
          today: n(revenue.today),
          yesterday: n(revenue.yesterday),
          month: n(revenue.month),
        },
        orders: {
          today: n(orders.today),
          yesterday: n(orders.yesterday),
          active: n(orders.active),
        },
        tables: { total: n(tables.total), occupied: n(tables.occupied) },
        customers: {
          total: n(customers.total),
          newThisWeek: n(customers.new_week),
        },
        employees: { total: n(employees.total) },
        lowStockCount: n(stock.low),
        reservationsToday: n(reservations.today),
        unpaidInvoices: { count: n(unpaid.cnt), amount: n(unpaid.amount) },
        sales7: sales7.map((r) => ({ day: r.day, total: n(r.total) })),
        byMethod: byMethod.map((r) => ({
          method: r.method,
          count: n(r.count),
          total: n(r.total),
        })),
        byStatus: byStatus.map((r) => ({
          status: r.status,
          count: n(r.count),
        })),
        topItems: topItems.map((r) => ({
          name: r.name,
          qty: n(r.qty),
          revenue: n(r.revenue),
        })),
        recentOrders: recentOrders.map((r) => ({
          id: r.id,
          orderNumber: r.order_number,
          orderType: r.order_type,
          status: r.status,
          total: n(r.total_amount),
          orderedAt: r.ordered_at,
        })),
        lowStock: lowStock.map((r) => ({
          name: r.name,
          unit: r.unit,
          current: n(r.current_stock),
          min: n(r.min_stock_level),
        })),
      },
    });
  } catch (err) {
    console.error("admin dashboard error:", err);
    res
      .status(500)
      .json({ success: false, message: "Could not load the dashboard" });
  }
};

module.exports = { adminOverview };
