// // ============================================================================
// // models/invoiceModel.js   -  LAYER 4: the only file that runs SQL for BILLING
// // ----------------------------------------------------------------------------
// // Tables:
// //   invoices        one bill per order (totals copied from the order, paid_amount, status)
// //   payments        every payment received for an invoice
// //   refunds         money given back (needs a manager's approval)
// //   cash_sessions   a cashier's drawer: opened with a float, closed with a count
// //
// // Same conventions as orderModel.js:
// //   - every function takes an optional `conn` (transaction connection) as its LAST argument
// //   - money comes IN as cents (integers) and is stored as DECIMAL dollars ("11.99")
// //   - the SQL avoids MySQL-only functions (no HOUR(), no GREATEST) so it stays easy to test
// // ============================================================================
// const db = require("../config/database");

// const exec = (conn) => conn || db;
// const money = (cents) => (Math.round(cents) / 100).toFixed(2);
// const marks = (list) => list.map(() => "?").join(", ");
// const toCents = (value) => Math.round(Number(value) * 100);

// // "YYYY-MM-DD HH:MM:SS" in the server's local time, for date-range filters
// const pad = (n) => String(n).padStart(2, "0");
// exports.sqlTime = (d) =>
//   `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

// // ================================ INVOICES ===================================
// const INVOICE_SELECT = `
//   SELECT i.*, o.order_number, o.order_type, o.status AS order_status, o.customer_id,
//          o.notes AS order_notes, o.restaurant_id,
//          TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) AS customer_name,
//          c.phone AS customer_phone,
//          (SELECT GROUP_CONCAT(t.table_number)
//             FROM order_tables ot JOIN tables t ON t.id = ot.table_id
//            WHERE ot.order_id = o.id) AS table_numbers
//   FROM invoices i
//   JOIN orders o ON o.id = i.order_id
//   LEFT JOIN customers c ON c.id = o.customer_id`;

// exports.findInvoiceById = async (id, restaurantId, conn) => {
//   const [rows] = await exec(conn).execute(
//     `${INVOICE_SELECT} WHERE i.id = ? AND o.restaurant_id = ?`,
//     [id, restaurantId],
//   );
//   return rows[0] || null;
// };

// exports.findInvoiceByOrder = async (orderId, conn) => {
//   const [rows] = await exec(conn).execute(
//     "SELECT id FROM invoices WHERE order_id = ? LIMIT 1",
//     [orderId],
//   );
//   return rows[0] || null;
// };

// exports.lockInvoice = async (conn, id, restaurantId) => {
//   const [rows] = await conn.execute(
//     `SELECT i.*, o.status AS order_status, o.restaurant_id, o.customer_id
//        FROM invoices i JOIN orders o ON o.id = i.order_id
//       WHERE i.id = ? AND o.restaurant_id = ? FOR UPDATE`,
//     [id, restaurantId],
//   );
//   return rows[0] || null;
// };

// exports.listInvoices = async (
//   restaurantId,
//   { status, search, from, to, customerId, limit, offset },
//   conn,
// ) => {
//   let where = " WHERE o.restaurant_id = ?";
//   const params = [restaurantId];
//   if (status) {
//     where += " AND i.status = ?";
//     params.push(status);
//   }
//   if (customerId) {
//     where += " AND o.customer_id = ?";
//     params.push(customerId);
//   }
//   if (from) {
//     where += " AND i.generated_at >= ?";
//     params.push(from);
//   }
//   if (to) {
//     where += " AND i.generated_at < ?";
//     params.push(to);
//   }
//   if (search) {
//     where += " AND (i.invoice_number LIKE ? OR o.order_number LIKE ?)";
//     params.push(`%${search}%`, `%${search}%`);
//   }
//   const [rows] = await exec(conn).execute(
//     `${INVOICE_SELECT} ${where} ORDER BY i.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
//     params,
//   );
//   const [count] = await exec(conn).execute(
//     `SELECT COUNT(*) AS total FROM invoices i JOIN orders o ON o.id = i.order_id ${where}`,
//     params,
//   );
//   return { rows, total: Number(count[0].total) };
// };

// // Orders that can still be billed: not cancelled and with no invoice yet
// exports.listBillableOrders = async (restaurantId, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT o.id, o.order_number, o.order_type, o.status, o.total_amount, o.ordered_at,
//             TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) AS customer_name,
//             (SELECT GROUP_CONCAT(t.table_number)
//                FROM order_tables ot JOIN tables t ON t.id = ot.table_id
//               WHERE ot.order_id = o.id) AS table_numbers
//        FROM orders o
//        LEFT JOIN customers c ON c.id = o.customer_id
//       WHERE o.restaurant_id = ? AND o.status <> 'cancelled'
//         AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.order_id = o.id)
//       ORDER BY o.id DESC LIMIT 200`,
//     [restaurantId],
//   );
//   return rows;
// };

// exports.insertInvoice = async (conn, d) => {
//   // The real number (INV-20261104-0007) needs the new id, so insert a temporary unique one first.
//   const temp =
//     `T${Date.now().toString(36)}${Math.floor(Math.random() * 1e8).toString(36)}`.slice(
//       0,
//       20,
//     );
//   const [result] = await conn.execute(
//     `INSERT INTO invoices (order_id, invoice_number, subtotal, tax, discount, total, paid_amount, status, generated_by)
//      VALUES (?, ?, ?, ?, ?, ?, 0, 'unpaid', ?)`,
//     [
//       d.orderId,
//       temp,
//       money(d.subtotalCents),
//       money(d.taxCents),
//       money(d.discountCents),
//       money(d.totalCents),
//       d.employeeId,
//     ],
//   );
//   return result.insertId;
// };

// exports.setInvoiceNumber = async (conn, id, number) => {
//   await conn.execute("UPDATE invoices SET invoice_number = ? WHERE id = ?", [
//     number,
//     id,
//   ]);
// };

// exports.setInvoicePaid = async (conn, id, paidCents, status) => {
//   await conn.execute(
//     "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
//     [money(paidCents), status, id],
//   );
// };

// exports.setInvoiceStatus = async (conn, id, status) => {
//   await conn.execute("UPDATE invoices SET status = ? WHERE id = ?", [
//     status,
//     id,
//   ]);
// };

// exports.findOrderItemsForInvoice = async (orderId, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT oi.id, oi.quantity, oi.unit_price, oi.subtotal, m.name
//        FROM order_items oi JOIN menu_items m ON m.id = oi.menu_item_id
//       WHERE oi.order_id = ? ORDER BY oi.id`,
//     [orderId],
//   );
//   return rows;
// };

// // ================================= PAYMENTS ==================================
// const PAYMENT_LIST_SELECT = `
//   SELECT p.*,
//          i.invoice_number,
//          o.id AS order_id,
//          o.order_number,
//          o.customer_id AS order_customer_id,
//          o.ordered_at AS order_created_at,
//          c.id AS customer_id,
//          NULLIF(TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))), '') AS customer_name,
//          TRIM(CONCAT(COALESCE(e.first_name, ''), ' ', COALESCE(e.last_name, ''))) AS received_by_name
// `;

// const PAYMENT_LIST_FROM = `
//   FROM payments p
//   JOIN invoices i ON i.id = p.invoice_id
//   JOIN orders o ON o.id = i.order_id
//   LEFT JOIN customers c ON c.id = o.customer_id
//   LEFT JOIN employees e ON e.id = p.received_by
// `;

// exports.insertPayment = async (conn, p) => {
//   const [result] = await conn.execute(
//     `INSERT INTO payments (invoice_id, amount, payment_method, transaction_id, payment_status, received_by)
//      VALUES (?, ?, ?, ?, 'completed', ?)`,
//     [
//       p.invoiceId,
//       money(p.amountCents),
//       p.method,
//       p.transactionId || null,
//       p.employeeId,
//     ],
//   );
//   return result.insertId;
// };

// exports.findPaymentsByInvoice = async (invoiceId, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT p.*, TRIM(CONCAT(COALESCE(e.first_name, ''), ' ', COALESCE(e.last_name, ''))) AS received_by_name
//        FROM payments p LEFT JOIN employees e ON e.id = p.received_by
//       WHERE p.invoice_id = ? ORDER BY p.id`,
//     [invoiceId],
//   );
//   return rows;
// };

// exports.lockPayment = async (conn, id) => {
//   const [rows] = await conn.execute(
//     "SELECT * FROM payments WHERE id = ? FOR UPDATE",
//     [id],
//   );
//   return rows[0] || null;
// };

// exports.setPaymentStatus = async (conn, id, status) => {
//   await conn.execute("UPDATE payments SET payment_status = ? WHERE id = ?", [
//     status,
//     id,
//   ]);
// };

// exports.listPayments = async (
//   restaurantId,
//   { method, status, from, to, search, limit, offset },
//   conn,
// ) => {
//   let where = " WHERE o.restaurant_id = ?";
//   const params = [restaurantId];
//   if (method) {
//     where += " AND p.payment_method = ?";
//     params.push(method);
//   }
//   if (status) {
//     where += " AND p.payment_status = ?";
//     params.push(status);
//   }
//   if (from) {
//     where += " AND COALESCE(o.ordered_at, p.paid_at) >= ?";
//     params.push(from);
//   }
//   if (to) {
//     where += " AND COALESCE(o.ordered_at, p.paid_at) < ?";
//     params.push(to);
//   }
//   if (search) {
//     where +=
//       " AND (i.invoice_number LIKE ? OR o.order_number LIKE ? OR p.transaction_id LIKE ? OR c.first_name LIKE ? OR c.last_name LIKE ?)";
//     params.push(
//       `%${search}%`,
//       `%${search}%`,
//       `%${search}%`,
//       `%${search}%`,
//       `%${search}%`,
//     );
//   }
//   const [rows] = await exec(conn).execute(
//     `${PAYMENT_LIST_SELECT} ${PAYMENT_LIST_FROM} ${where} ORDER BY p.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
//     params,
//   );
//   const [count] = await exec(conn).execute(
//     `SELECT COUNT(*) AS total ${PAYMENT_LIST_FROM} ${where}`,
//     params,
//   );
//   return { rows, total: Number(count[0].total) };
// };

// const findPaymentJoinedById = async (conn, paymentId, restaurantId) => {
//   const [rows] = await exec(conn).execute(
//     `${PAYMENT_LIST_SELECT} ${PAYMENT_LIST_FROM} WHERE p.id = ? AND o.restaurant_id = ? LIMIT 1`,
//     [paymentId, restaurantId],
//   );
//   return rows[0] || null;
// };

// exports.createDirectPayment = async (
//   conn,
//   {
//     restaurantId,
//     employeeId,
//     orderId = null,
//     amount,
//     method = "cash",
//     reference = null,
//     status = "completed",
//   },
// ) => {
//   const amountCents = toCents(amount);
//   let invoiceId = null;

//   if (orderId) {
//     const [orderRows] = await conn.execute(
//       `SELECT id, subtotal, tax_amount, discount_amount, total_amount, status
//          FROM orders
//         WHERE id = ? AND restaurant_id = ? FOR UPDATE`,
//       [orderId, restaurantId],
//     );
//     const order = orderRows[0];
//     if (!order) {
//       const err = new Error("Order not found.");
//       err.statusCode = 404;
//       throw err;
//     }

//     const [invRows] = await conn.execute(
//       "SELECT id, total, paid_amount, status FROM invoices WHERE order_id = ? LIMIT 1 FOR UPDATE",
//       [orderId],
//     );

//     if (invRows[0]) {
//       invoiceId = invRows[0].id;
//     } else {
//       const temp =
//         `T${Date.now().toString(36)}${Math.floor(Math.random() * 1e8).toString(36)}`.slice(
//           0,
//           20,
//         );
//       const [insInv] = await conn.execute(
//         `INSERT INTO invoices (order_id, invoice_number, subtotal, tax, discount, total, paid_amount, status, generated_by)
//          VALUES (?, ?, ?, ?, ?, ?, 0, 'unpaid', ?)`,
//         [
//           orderId,
//           temp,
//           money(toCents(order.subtotal)),
//           money(toCents(order.tax_amount)),
//           money(toCents(order.discount_amount)),
//           money(toCents(order.total_amount)),
//           employeeId || null,
//         ],
//       );
//       invoiceId = insInv.insertId;
//       const day = new Date();
//       const stamp = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, "0")}${String(day.getDate()).padStart(2, "0")}`;
//       await conn.execute(
//         "UPDATE invoices SET invoice_number = ? WHERE id = ?",
//         [`INV-${stamp}-${String(invoiceId).padStart(4, "0")}`, invoiceId],
//       );
//     }
//   }

//   const validStatus = ["pending", "completed", "failed", "refunded"].includes(
//     status,
//   )
//     ? status
//     : "completed";

//   const [payRes] = await conn.execute(
//     `INSERT INTO payments (invoice_id, amount, payment_method, transaction_id, payment_status, received_by)
//      VALUES (?, ?, ?, ?, ?, ?)`,
//     [
//       invoiceId,
//       money(amountCents),
//       method,
//       reference || null,
//       validStatus,
//       employeeId || null,
//     ],
//   );

//   if (invoiceId) {
//     const [paidRows] = await conn.execute(
//       `SELECT COALESCE(SUM(amount), 0) AS paid_total
//          FROM payments
//         WHERE invoice_id = ? AND payment_status = 'completed'`,
//       [invoiceId],
//     );
//     const paidCents = toCents(paidRows[0]?.paid_total || 0);
//     const [invAfter] = await conn.execute(
//       "SELECT total, status FROM invoices WHERE id = ?",
//       [invoiceId],
//     );
//     if (invAfter[0]) {
//       const totalCents = toCents(invAfter[0].total);
//       const nextStatus =
//         paidCents >= totalCents
//           ? "paid"
//           : paidCents > 0
//             ? "partially_paid"
//             : invAfter[0].status === "held"
//               ? "held"
//               : "unpaid";
//       await conn.execute(
//         "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
//         [money(paidCents), nextStatus, invoiceId],
//       );
//     }
//   }

//   const [rows] = await conn.execute(
//     `${PAYMENT_LIST_SELECT} ${PAYMENT_LIST_FROM} WHERE p.id = ? LIMIT 1`,
//     [payRes.insertId],
//   );
//   return (
//     rows[0] || {
//       id: payRes.insertId,
//       amount: money(amountCents),
//       payment_method: method,
//       payment_status: validStatus,
//     }
//   );
// };

// exports.updatePaymentById = async (
//   conn,
//   paymentId,
//   restaurantId,
//   body = {},
// ) => {
//   const existing = await findPaymentJoinedById(conn, paymentId, restaurantId);
//   if (!existing) return null;

//   const fields = [];
//   const params = [];

//   const txRef =
//     body.transaction_reference ?? body.transaction_id ?? body.reference;
//   if (txRef !== undefined) {
//     fields.push("transaction_id = ?");
//     params.push(txRef || null);
//   }

//   if (body.amount !== undefined && body.amount !== "") {
//     fields.push("amount = ?");
//     params.push(money(toCents(body.amount)));
//   }

//   const method = body.payment_method ?? body.method;
//   if (method !== undefined) {
//     fields.push("payment_method = ?");
//     params.push(method);
//   }

//   const status = body.status ?? body.payment_status;
//   if (status !== undefined) {
//     fields.push("payment_status = ?");
//     params.push(status);
//   }

//   if (fields.length > 0) {
//     params.push(paymentId);
//     await conn.execute(
//       `UPDATE payments SET ${fields.join(", ")} WHERE id = ?`,
//       params,
//     );
//   }

//   return findPaymentJoinedById(conn, paymentId, restaurantId);
// };

// exports.markPaymentRefunded = async (
//   conn,
//   paymentId,
//   restaurantId,
//   reason = null,
// ) => {
//   const existing = await findPaymentJoinedById(conn, paymentId, restaurantId);
//   if (!existing) return null;

//   await conn.execute(
//     "UPDATE payments SET payment_status = 'refunded' WHERE id = ?",
//     [paymentId],
//   );

//   if (existing.invoice_id) {
//     const [paidRows] = await conn.execute(
//       `SELECT COALESCE(SUM(amount), 0) AS paid_total
//          FROM payments
//         WHERE invoice_id = ? AND payment_status = 'completed'`,
//       [existing.invoice_id],
//     );
//     const paidCents = toCents(paidRows[0]?.paid_total || 0);
//     const [invRows] = await conn.execute(
//       "SELECT total, status FROM invoices WHERE id = ?",
//       [existing.invoice_id],
//     );
//     if (invRows[0]) {
//       const totalCents = toCents(invRows[0].total);
//       const nextInvStatus =
//         paidCents >= totalCents
//           ? "paid"
//           : paidCents > 0
//             ? "partially_paid"
//             : "refunded";
//       await conn.execute(
//         "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
//         [money(paidCents), nextInvStatus, existing.invoice_id],
//       );
//     }
//   }

//   if (reason) {
//     await conn.execute(
//       `INSERT INTO refunds (payment_id, invoice_id, amount, reason, status)
//        VALUES (?, ?, ?, ?, 'approved')`,
//       [
//         paymentId,
//         existing.invoice_id,
//         existing.amount,
//         String(reason).slice(0, 255),
//       ],
//     );
//   }

//   return findPaymentJoinedById(conn, paymentId, restaurantId);
// };

// exports.deletePaymentById = async (conn, paymentId, restaurantId) => {
//   const existing = await findPaymentJoinedById(conn, paymentId, restaurantId);
//   if (!existing) return null;

//   const [result] = await conn.execute("DELETE FROM payments WHERE id = ?", [
//     paymentId,
//   ]);
//   if (!result.affectedRows) return null;

//   if (existing.invoice_id) {
//     const [paidRows] = await conn.execute(
//       `SELECT COALESCE(SUM(amount), 0) AS paid_total
//          FROM payments
//         WHERE invoice_id = ? AND payment_status = 'completed'`,
//       [existing.invoice_id],
//     );
//     const paidCents = toCents(paidRows[0]?.paid_total || 0);
//     const [invRows] = await conn.execute(
//       "SELECT total, status FROM invoices WHERE id = ?",
//       [existing.invoice_id],
//     );
//     if (invRows[0]) {
//       const totalCents = toCents(invRows[0].total);
//       const nextStatus =
//         paidCents >= totalCents
//           ? "paid"
//           : paidCents > 0
//             ? "partially_paid"
//             : invRows[0].status === "held"
//               ? "held"
//               : "unpaid";
//       await conn.execute(
//         "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
//         [money(paidCents), nextStatus, existing.invoice_id],
//       );
//     }
//   }

//   return { id: paymentId, deleted: true };
// };

// const ensureGatewaySettingsTable = async (conn) => {
//   await exec(conn).execute(`
//     CREATE TABLE IF NOT EXISTS payment_gateway_settings (
//       restaurant_id INT PRIMARY KEY,
//       credit_card_enabled TINYINT(1) DEFAULT 1,
//       telebirr_enabled TINYINT(1) DEFAULT 1,
//       cbe_birr_enabled TINYINT(1) DEFAULT 1,
//       cash_enabled TINYINT(1) DEFAULT 1,
//       auto_capture TINYINT(1) DEFAULT 1,
//       updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
//     )
//   `);
// };

// exports.getGatewaySettings = async (restaurantId, conn) => {
//   await ensureGatewaySettingsTable(conn);
//   const [rows] = await exec(conn).execute(
//     "SELECT * FROM payment_gateway_settings WHERE restaurant_id = ? LIMIT 1",
//     [restaurantId],
//   );
//   return rows[0] || null;
// };

// exports.saveGatewaySettings = async (conn, restaurantId, settings) => {
//   await ensureGatewaySettingsTable(conn);
//   await conn.execute(
//     `INSERT INTO payment_gateway_settings
//        (restaurant_id, credit_card_enabled, telebirr_enabled, cbe_birr_enabled, cash_enabled, auto_capture)
//      VALUES (?, ?, ?, ?, ?, ?)
//      ON DUPLICATE KEY UPDATE
//        credit_card_enabled = VALUES(credit_card_enabled),
//        telebirr_enabled = VALUES(telebirr_enabled),
//        cbe_birr_enabled = VALUES(cbe_birr_enabled),
//        cash_enabled = VALUES(cash_enabled),
//        auto_capture = VALUES(auto_capture)`,
//     [
//       restaurantId,
//       settings.creditCardEnabled ? 1 : 0,
//       settings.telebirrEnabled ? 1 : 0,
//       settings.cbeBirrEnabled ? 1 : 0,
//       settings.cashEnabled ? 1 : 0,
//       settings.autoCapture ? 1 : 0,
//     ],
//   );
// };

// // ================================== REFUNDS ==================================
// exports.insertRefund = async (conn, r) => {
//   const [result] = await conn.execute(
//     `INSERT INTO refunds (payment_id, invoice_id, amount, reason, status, requested_by)
//      VALUES (?, ?, ?, ?, 'pending', ?)`,
//     [r.paymentId, r.invoiceId, money(r.amountCents), r.reason, r.userId],
//   );
//   return result.insertId;
// };

// exports.lockRefund = async (conn, id) => {
//   const [rows] = await conn.execute(
//     "SELECT * FROM refunds WHERE id = ? FOR UPDATE",
//     [id],
//   );
//   return rows[0] || null;
// };

// exports.decideRefund = async (conn, id, status, userId) => {
//   await conn.execute(
//     "UPDATE refunds SET status = ?, approved_by = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?",
//     [status, userId, id],
//   );
// };

// // Cents already approved (or still waiting for a decision) on ONE payment
// exports.sumRefundsForPayment = async (paymentId, statuses, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT COALESCE(SUM(amount), 0) AS total FROM refunds
//       WHERE payment_id = ? AND status IN (${marks(statuses)})`,
//     [paymentId, ...statuses],
//   );
//   return toCents(rows[0].total);
// };

// exports.listRefunds = async (restaurantId, { status, limit, offset }, conn) => {
//   let where = " WHERE o.restaurant_id = ?";
//   const params = [restaurantId];
//   if (status) {
//     where += " AND r.status = ?";
//     params.push(status);
//   }
//   const base = `FROM refunds r
//        JOIN invoices i ON i.id = r.invoice_id
//        JOIN orders o ON o.id = i.order_id
//        JOIN payments p ON p.id = r.payment_id
//        LEFT JOIN users ur ON ur.id = r.requested_by
//        LEFT JOIN users ua ON ua.id = r.approved_by`;
//   const [rows] = await exec(conn).execute(
//     `SELECT r.*, i.invoice_number, o.order_number, p.payment_method,
//             ur.full_name AS requested_by_name, ua.full_name AS approved_by_name
//        ${base} ${where} ORDER BY r.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
//     params,
//   );
//   const [count] = await exec(conn).execute(
//     `SELECT COUNT(*) AS total ${base} ${where}`,
//     params,
//   );
//   return { rows, total: Number(count[0].total) };
// };

// exports.findRefundsByInvoice = async (invoiceId, conn) => {
//   const [rows] = await exec(conn).execute(
//     "SELECT * FROM refunds WHERE invoice_id = ? ORDER BY id",
//     [invoiceId],
//   );
//   return rows;
// };

// // ============================== CASH SESSIONS ================================
// exports.findOpenSession = async (employeeId, conn) => {
//   const [rows] = await exec(conn).execute(
//     "SELECT * FROM cash_sessions WHERE cashier_id = ? AND closed_at IS NULL ORDER BY id DESC LIMIT 1",
//     [employeeId],
//   );
//   return rows[0] || null;
// };

// exports.insertSession = async (conn, employeeId, openingCents) => {
//   const [result] = await conn.execute(
//     "INSERT INTO cash_sessions (cashier_id, opening_amount) VALUES (?, ?)",
//     [employeeId, money(openingCents)],
//   );
//   return result.insertId;
// };

// exports.closeSession = async (conn, id, countedCents, expectedCents, notes) => {
//   await conn.execute(
//     `UPDATE cash_sessions SET closed_at = CURRENT_TIMESTAMP, counted_amount = ?, expected_amount = ?, notes = ?
//       WHERE id = ?`,
//     [money(countedCents), money(expectedCents), notes || null, id],
//   );
// };

// exports.lockSession = async (conn, id) => {
//   const [rows] = await conn.execute(
//     "SELECT * FROM cash_sessions WHERE id = ? FOR UPDATE",
//     [id],
//   );
//   return rows[0] || null;
// };

// exports.listSessions = async (restaurantId, limit, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT s.*, TRIM(CONCAT(e.first_name, ' ', e.last_name)) AS cashier_name
//        FROM cash_sessions s JOIN employees e ON e.id = s.cashier_id
//       WHERE e.restaurant_id = ? ORDER BY s.id DESC LIMIT ${Number(limit)}`,
//     [restaurantId],
//   );
//   return rows;
// };

// // Cash taken and given back by ONE cashier in a time window (cents)
// exports.cashMovement = async (employeeId, since, until, conn) => {
//   const upperPay = until ? " AND p.paid_at <= ?" : "";
//   const [paid] = await exec(conn).execute(
//     `SELECT COALESCE(SUM(p.amount), 0) AS total FROM payments p
//       WHERE p.received_by = ? AND p.payment_method = 'cash' AND p.paid_at >= ?${upperPay}`,
//     until ? [employeeId, since, until] : [employeeId, since],
//   );
//   const upperRef = until ? " AND r.processed_at <= ?" : "";
//   const [back] = await exec(conn).execute(
//     `SELECT COALESCE(SUM(r.amount), 0) AS total FROM refunds r
//        JOIN payments p ON p.id = r.payment_id
//       WHERE p.received_by = ? AND p.payment_method = 'cash' AND r.status = 'approved'
//         AND r.processed_at >= ?${upperRef}`,
//     until ? [employeeId, since, until] : [employeeId, since],
//   );
//   return { inCents: toCents(paid[0].total), outCents: toCents(back[0].total) };
// };

// // ================================= SUMMARY ===================================
// exports.paymentsBetween = async (restaurantId, from, to, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT p.id, p.amount, p.payment_method, p.paid_at
//        FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN orders o ON o.id = i.order_id
//       WHERE o.restaurant_id = ? AND p.payment_status IN ('completed', 'refunded')
//         AND p.paid_at >= ? AND p.paid_at < ?`,
//     [restaurantId, from, to],
//   );
//   return rows;
// };

// exports.refundsBetween = async (restaurantId, from, to, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT r.amount, r.processed_at
//        FROM refunds r JOIN invoices i ON i.id = r.invoice_id JOIN orders o ON o.id = i.order_id
//       WHERE o.restaurant_id = ? AND r.status = 'approved'
//         AND r.processed_at >= ? AND r.processed_at < ?`,
//     [restaurantId, from, to],
//   );
//   return rows;
// };

// exports.openInvoiceTotals = async (restaurantId, conn) => {
//   const [rows] = await exec(conn).execute(
//     `SELECT i.status, COUNT(*) AS bills, COALESCE(SUM(i.total - i.paid_amount), 0) AS outstanding
//        FROM invoices i JOIN orders o ON o.id = i.order_id
//       WHERE o.restaurant_id = ? AND i.status IN ('unpaid', 'held', 'partially_paid')
//       GROUP BY i.status`,
//     [restaurantId],
//   );
//   return rows;
// };












// ============================================================================
// models/invoiceModel.js   -  LAYER 4: the only file that runs SQL for BILLING
// ----------------------------------------------------------------------------
// Tables:
//   invoices        one bill per order (totals copied from the order, paid_amount, status)
//   payments        every payment received for an invoice
//   refunds         money given back (needs a manager's approval)
//   cash_sessions   a cashier's drawer: opened with a float, closed with a count
//
// Same conventions as orderModel.js:
//   - every function takes an optional `conn` (transaction connection) as its LAST argument
//   - money comes IN as cents (integers) and is stored as DECIMAL dollars ("11.99")
//   - the SQL avoids MySQL-only functions (no HOUR(), no GREATEST) so it stays easy to test
// ============================================================================
const db = require("../config/database");

const exec = (conn) => conn || db;
const money = (cents) => (Math.round(cents) / 100).toFixed(2);
const marks = (list) => list.map(() => "?").join(", ");
const toCents = (value) => Math.round(Number(value) * 100);

// "YYYY-MM-DD HH:MM:SS" in the server's local time, for date-range filters
const pad = (n) => String(n).padStart(2, "0");
exports.sqlTime = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

// ================================ INVOICES ===================================
const INVOICE_SELECT = `
  SELECT i.*, o.order_number, o.order_type, o.status AS order_status, o.customer_id,
         o.notes AS order_notes, o.restaurant_id,
         TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) AS customer_name,
         c.phone AS customer_phone,
         (SELECT GROUP_CONCAT(t.table_number)
            FROM order_tables ot JOIN tables t ON t.id = ot.table_id
           WHERE ot.order_id = o.id) AS table_numbers
  FROM invoices i
  JOIN orders o ON o.id = i.order_id
  LEFT JOIN customers c ON c.id = o.customer_id`;

exports.findInvoiceById = async (id, restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `${INVOICE_SELECT} WHERE i.id = ? AND o.restaurant_id = ?`,
    [id, restaurantId],
  );
  return rows[0] || null;
};

exports.findInvoiceByOrder = async (orderId, conn) => {
  const [rows] = await exec(conn).execute(
    "SELECT id FROM invoices WHERE order_id = ? LIMIT 1",
    [orderId],
  );
  return rows[0] || null;
};

exports.lockInvoice = async (conn, id, restaurantId) => {
  const [rows] = await conn.execute(
    `SELECT i.*, o.status AS order_status, o.restaurant_id, o.customer_id
       FROM invoices i JOIN orders o ON o.id = i.order_id
      WHERE i.id = ? AND o.restaurant_id = ? FOR UPDATE`,
    [id, restaurantId],
  );
  return rows[0] || null;
};

exports.listInvoices = async (
  restaurantId,
  { status, search, from, to, customerId, limit, offset },
  conn,
) => {
  let where = " WHERE o.restaurant_id = ?";
  const params = [restaurantId];
  if (status) {
    where += " AND i.status = ?";
    params.push(status);
  }
  if (customerId) {
    where += " AND o.customer_id = ?";
    params.push(customerId);
  }
  if (from) {
    where += " AND i.generated_at >= ?";
    params.push(from);
  }
  if (to) {
    where += " AND i.generated_at < ?";
    params.push(to);
  }
  if (search) {
    where += " AND (i.invoice_number LIKE ? OR o.order_number LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  const [rows] = await exec(conn).execute(
    `${INVOICE_SELECT} ${where} ORDER BY i.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params,
  );
  const [count] = await exec(conn).execute(
    `SELECT COUNT(*) AS total FROM invoices i JOIN orders o ON o.id = i.order_id ${where}`,
    params,
  );
  return { rows, total: Number(count[0].total) };
};

// Orders that can still be billed: not cancelled and with no invoice yet
exports.listBillableOrders = async (restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT o.id, o.order_number, o.order_type, o.status, o.total_amount, o.ordered_at,
            TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))) AS customer_name,
            (SELECT GROUP_CONCAT(t.table_number)
               FROM order_tables ot JOIN tables t ON t.id = ot.table_id
              WHERE ot.order_id = o.id) AS table_numbers
       FROM orders o
       LEFT JOIN customers c ON c.id = o.customer_id
      WHERE o.restaurant_id = ? AND o.status <> 'cancelled'
        AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.order_id = o.id)
      ORDER BY o.id DESC LIMIT 200`,
    [restaurantId],
  );
  return rows;
};

exports.insertInvoice = async (conn, d) => {
  const temp = `T${Date.now().toString(36)}${Math.floor(Math.random() * 1e8).toString(36)}`.slice(0, 20);
  const [result] = await conn.execute(
    `INSERT INTO invoices (order_id, invoice_number, subtotal, tax, discount, total, paid_amount, status, generated_by)
     VALUES (?, ?, ?, ?, ?, ?, 0, 'unpaid', ?)`,
    [
      d.orderId,
      temp,
      money(d.subtotalCents),
      money(d.taxCents),
      money(d.discountCents),
      money(d.totalCents),
      d.employeeId,
    ],
  );
  return result.insertId;
};

exports.setInvoiceNumber = async (conn, id, number) => {
  await conn.execute("UPDATE invoices SET invoice_number = ? WHERE id = ?", [number, id]);
};

exports.setInvoicePaid = async (conn, id, paidCents, status) => {
  await conn.execute("UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?", [
    money(paidCents),
    status,
    id,
  ]);
};

exports.setInvoiceStatus = async (conn, id, status) => {
  await conn.execute("UPDATE invoices SET status = ? WHERE id = ?", [status, id]);
};

exports.findOrderItemsForInvoice = async (orderId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT oi.id, oi.quantity, oi.unit_price, oi.subtotal, m.name
       FROM order_items oi JOIN menu_items m ON m.id = oi.menu_item_id
      WHERE oi.order_id = ? ORDER BY oi.id`,
    [orderId],
  );
  return rows;
};

// ================================= PAYMENTS ==================================
const PAYMENT_LIST_SELECT = `
  SELECT p.*,
         i.invoice_number,
         o.id AS order_id,
         o.order_number,
         o.customer_id AS order_customer_id,
         o.ordered_at AS order_created_at,
         c.id AS customer_id,
         NULLIF(TRIM(CONCAT(COALESCE(c.first_name, ''), ' ', COALESCE(c.last_name, ''))), '') AS customer_name,
         TRIM(CONCAT(COALESCE(e.first_name, ''), ' ', COALESCE(e.last_name, ''))) AS received_by_name
`;

const PAYMENT_LIST_FROM = `
  FROM payments p
  JOIN invoices i ON i.id = p.invoice_id
  JOIN orders o ON o.id = i.order_id
  LEFT JOIN customers c ON c.id = o.customer_id
  LEFT JOIN employees e ON e.id = p.received_by
`;

exports.insertPayment = async (conn, p) => {
  const [result] = await conn.execute(
    `INSERT INTO payments (invoice_id, amount, payment_method, transaction_id, payment_status, received_by)
     VALUES (?, ?, ?, ?, 'completed', ?)`,
    [p.invoiceId, money(p.amountCents), p.method, p.transactionId || null, p.employeeId],
  );
  return result.insertId;
};

exports.findPaymentsByInvoice = async (invoiceId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT p.*, TRIM(CONCAT(COALESCE(e.first_name, ''), ' ', COALESCE(e.last_name, ''))) AS received_by_name
       FROM payments p LEFT JOIN employees e ON e.id = p.received_by
      WHERE p.invoice_id = ? ORDER BY p.id`,
    [invoiceId],
  );
  return rows;
};

exports.lockPayment = async (conn, id) => {
  const [rows] = await conn.execute("SELECT * FROM payments WHERE id = ? FOR UPDATE", [id]);
  return rows[0] || null;
};

exports.setPaymentStatus = async (conn, id, status) => {
  await conn.execute("UPDATE payments SET payment_status = ? WHERE id = ?", [status, id]);
};

exports.listPayments = async (
  restaurantId,
  { method, status, from, to, search, limit, offset },
  conn,
) => {
  let where = " WHERE o.restaurant_id = ?";
  const params = [restaurantId];
  if (method) {
    where += " AND p.payment_method = ?";
    params.push(method);
  }
  if (status) {
    where += " AND p.payment_status = ?";
    params.push(status);
  }
  if (from) {
    where += " AND COALESCE(o.ordered_at, p.paid_at) >= ?";
    params.push(from);
  }
  if (to) {
    where += " AND COALESCE(o.ordered_at, p.paid_at) < ?";
    params.push(to);
  }
  if (search) {
    where +=
      " AND (i.invoice_number LIKE ? OR o.order_number LIKE ? OR p.transaction_id LIKE ? OR c.first_name LIKE ? OR c.last_name LIKE ?)";
    params.push(
      `%${search}%`,
      `%${search}%`,
      `%${search}%`,
      `%${search}%`,
      `%${search}%`,
    );
  }
  const [rows] = await exec(conn).execute(
    `${PAYMENT_LIST_SELECT} ${PAYMENT_LIST_FROM} ${where} ORDER BY p.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params,
  );
  const [count] = await exec(conn).execute(
    `SELECT COUNT(*) AS total ${PAYMENT_LIST_FROM} ${where}`,
    params,
  );
  return { rows, total: Number(count[0].total) };
};

exports.getPaymentSummary = async (restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT
       COALESCE(SUM(p.amount), 0) AS total_amount,
       COALESCE(SUM(CASE WHEN p.payment_status = 'completed' THEN p.amount ELSE 0 END), 0) AS successful_amount,
       COALESCE(SUM(CASE WHEN p.payment_status = 'pending' THEN p.amount ELSE 0 END), 0) AS pending_amount,
       COALESCE(SUM(CASE WHEN p.payment_status = 'failed' THEN p.amount ELSE 0 END), 0) AS failed_amount,
       COALESCE(SUM(CASE WHEN p.payment_status = 'refunded' THEN p.amount ELSE 0 END), 0) AS refunded_amount,
       COUNT(*) AS total_count,
       SUM(CASE WHEN p.payment_status = 'completed' THEN 1 ELSE 0 END) AS successful_count,
       SUM(CASE WHEN p.payment_status = 'pending' THEN 1 ELSE 0 END) AS pending_count,
       SUM(CASE WHEN p.payment_status = 'failed' THEN 1 ELSE 0 END) AS failed_count
     FROM payments p
     JOIN invoices i ON i.id = p.invoice_id
     JOIN orders o ON o.id = i.order_id
     WHERE o.restaurant_id = ?`,
    [restaurantId],
  );

  const r = rows[0] || {};
  return {
    totalPayments: Number(r.total_amount || 0),
    successfulPayments: Number(r.successful_amount || 0),
    pendingPayments: Number(r.pending_amount || 0),
    failedPayments: Number(r.failed_amount || 0),
    refundedPayments: Number(r.refunded_amount || 0),
    counts: {
      total: Number(r.total_count || 0),
      successful: Number(r.successful_count || 0),
      pending: Number(r.pending_count || 0),
      failed: Number(r.failed_count || 0),
    },
  };
};

const findPaymentJoinedById = async (conn, paymentId, restaurantId) => {
  const [rows] = await exec(conn).execute(
    `${PAYMENT_LIST_SELECT} ${PAYMENT_LIST_FROM} WHERE p.id = ? AND o.restaurant_id = ? LIMIT 1`,
    [paymentId, restaurantId],
  );
  return rows[0] || null;
};

exports.createDirectPayment = async (
  conn,
  {
    restaurantId,
    employeeId,
    orderId = null,
    amount,
    method = "cash",
    reference = null,
    status = "completed",
  },
) => {
  const amountCents = toCents(amount);
  let invoiceId = null;

  if (orderId) {
    const [orderRows] = await conn.execute(
      `SELECT id, subtotal, tax_amount, discount_amount, total_amount, status
         FROM orders
        WHERE id = ? AND restaurant_id = ? FOR UPDATE`,
      [orderId, restaurantId],
    );
    const order = orderRows[0];
    if (!order) {
      const err = new Error("Order not found.");
      err.statusCode = 404;
      throw err;
    }

    const [invRows] = await conn.execute(
      "SELECT id, total, paid_amount, status FROM invoices WHERE order_id = ? LIMIT 1 FOR UPDATE",
      [orderId],
    );

    if (invRows[0]) {
      invoiceId = invRows[0].id;
    } else {
      const temp = `T${Date.now().toString(36)}${Math.floor(Math.random() * 1e8).toString(36)}`.slice(0, 20);
      const [insInv] = await conn.execute(
        `INSERT INTO invoices (order_id, invoice_number, subtotal, tax, discount, total, paid_amount, status, generated_by)
         VALUES (?, ?, ?, ?, ?, ?, 0, 'unpaid', ?)`,
        [
          orderId,
          temp,
          money(toCents(order.subtotal)),
          money(toCents(order.tax_amount)),
          money(toCents(order.discount_amount)),
          money(toCents(order.total_amount)),
          employeeId || null,
        ],
      );
      invoiceId = insInv.insertId;
      const day = new Date();
      const stamp = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, "0")}${String(day.getDate()).padStart(2, "0")}`;
      await conn.execute("UPDATE invoices SET invoice_number = ? WHERE id = ?", [
        `INV-${stamp}-${String(invoiceId).padStart(4, "0")}`,
        invoiceId,
      ]);
    }
  }

  const validStatus = ["pending", "completed", "failed", "refunded"].includes(status)
    ? status
    : "completed";

  const [payRes] = await conn.execute(
    `INSERT INTO payments (invoice_id, amount, payment_method, transaction_id, payment_status, received_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      invoiceId,
      money(amountCents),
      method,
      reference || null,
      validStatus,
      employeeId || null,
    ],
  );

  if (invoiceId) {
    const [paidRows] = await conn.execute(
      `SELECT COALESCE(SUM(amount), 0) AS paid_total
         FROM payments
        WHERE invoice_id = ? AND payment_status = 'completed'`,
      [invoiceId],
    );
    const paidCents = toCents(paidRows[0]?.paid_total || 0);
    const [invAfter] = await conn.execute(
      "SELECT total, status FROM invoices WHERE id = ?",
      [invoiceId],
    );
    if (invAfter[0]) {
      const totalCents = toCents(invAfter[0].total);
      const nextStatus =
        paidCents >= totalCents
          ? "paid"
          : paidCents > 0
            ? "partially_paid"
            : invAfter[0].status === "held"
              ? "held"
              : "unpaid";
      await conn.execute(
        "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
        [money(paidCents), nextStatus, invoiceId],
      );
    }
  }

  const [rows] = await conn.execute(
    `${PAYMENT_LIST_SELECT} ${PAYMENT_LIST_FROM} WHERE p.id = ? LIMIT 1`,
    [payRes.insertId],
  );
  return (
    rows[0] || {
      id: payRes.insertId,
      amount: money(amountCents),
      payment_method: method,
      payment_status: validStatus,
    }
  );
};

exports.updatePaymentById = async (conn, paymentId, restaurantId, body = {}) => {
  const existing = await findPaymentJoinedById(conn, paymentId, restaurantId);
  if (!existing) return null;

  const fields = [];
  const params = [];

  const txRef = body.transaction_reference ?? body.transaction_id ?? body.reference;
  if (txRef !== undefined) {
    fields.push("transaction_id = ?");
    params.push(txRef || null);
  }

  if (body.amount !== undefined && body.amount !== "") {
    fields.push("amount = ?");
    params.push(money(toCents(body.amount)));
  }

  const method = body.payment_method ?? body.method;
  if (method !== undefined) {
    fields.push("payment_method = ?");
    params.push(method);
  }

  const status = body.status ?? body.payment_status;
  if (status !== undefined) {
    fields.push("payment_status = ?");
    params.push(status);
  }

  if (fields.length > 0) {
    params.push(paymentId);
    await conn.execute(`UPDATE payments SET ${fields.join(", ")} WHERE id = ?`, params);
  }

  return findPaymentJoinedById(conn, paymentId, restaurantId);
};

exports.markPaymentRefunded = async (conn, paymentId, restaurantId, reason = null) => {
  const existing = await findPaymentJoinedById(conn, paymentId, restaurantId);
  if (!existing) return null;

  await conn.execute("UPDATE payments SET payment_status = 'refunded' WHERE id = ?", [
    paymentId,
  ]);

  if (existing.invoice_id) {
    const [paidRows] = await conn.execute(
      `SELECT COALESCE(SUM(amount), 0) AS paid_total
         FROM payments
        WHERE invoice_id = ? AND payment_status = 'completed'`,
      [existing.invoice_id],
    );
    const paidCents = toCents(paidRows[0]?.paid_total || 0);
    const [invRows] = await conn.execute(
      "SELECT total, status FROM invoices WHERE id = ?",
      [existing.invoice_id],
    );
    if (invRows[0]) {
      const totalCents = toCents(invRows[0].total);
      const nextInvStatus =
        paidCents >= totalCents
          ? "paid"
          : paidCents > 0
            ? "partially_paid"
            : "refunded";
      await conn.execute(
        "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
        [money(paidCents), nextInvStatus, existing.invoice_id],
      );
    }
  }

  if (reason) {
    await conn.execute(
      `INSERT INTO refunds (payment_id, invoice_id, amount, reason, status)
       VALUES (?, ?, ?, ?, 'approved')`,
      [paymentId, existing.invoice_id, existing.amount, String(reason).slice(0, 255)],
    );
  }

  return findPaymentJoinedById(conn, paymentId, restaurantId);
};

exports.deletePaymentById = async (conn, paymentId, restaurantId) => {
  const existing = await findPaymentJoinedById(conn, paymentId, restaurantId);
  if (!existing) return null;

  const [result] = await conn.execute("DELETE FROM payments WHERE id = ?", [paymentId]);
  if (!result.affectedRows) return null;

  if (existing.invoice_id) {
    const [paidRows] = await conn.execute(
      `SELECT COALESCE(SUM(amount), 0) AS paid_total
         FROM payments
        WHERE invoice_id = ? AND payment_status = 'completed'`,
      [existing.invoice_id],
    );
    const paidCents = toCents(paidRows[0]?.paid_total || 0);
    const [invRows] = await conn.execute(
      "SELECT total, status FROM invoices WHERE id = ?",
      [existing.invoice_id],
    );
    if (invRows[0]) {
      const totalCents = toCents(invRows[0].total);
      const nextStatus =
        paidCents >= totalCents
          ? "paid"
          : paidCents > 0
            ? "partially_paid"
            : invRows[0].status === "held"
              ? "held"
              : "unpaid";
      await conn.execute(
        "UPDATE invoices SET paid_amount = ?, status = ? WHERE id = ?",
        [money(paidCents), nextStatus, existing.invoice_id],
      );
    }
  }

  return { id: paymentId, deleted: true };
};

const ensureGatewaySettingsTable = async (conn) => {
  await exec(conn).execute(`
    CREATE TABLE IF NOT EXISTS payment_gateway_settings (
      restaurant_id INT PRIMARY KEY,
      credit_card_enabled TINYINT(1) DEFAULT 1,
      telebirr_enabled TINYINT(1) DEFAULT 1,
      cbe_birr_enabled TINYINT(1) DEFAULT 1,
      cash_enabled TINYINT(1) DEFAULT 1,
      auto_capture TINYINT(1) DEFAULT 1,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};

exports.getGatewaySettings = async (restaurantId, conn) => {
  await ensureGatewaySettingsTable(conn);
  const [rows] = await exec(conn).execute(
    "SELECT * FROM payment_gateway_settings WHERE restaurant_id = ? LIMIT 1",
    [restaurantId],
  );
  return rows[0] || null;
};

exports.saveGatewaySettings = async (conn, restaurantId, settings) => {
  await ensureGatewaySettingsTable(conn);
  await conn.execute(
    `INSERT INTO payment_gateway_settings
       (restaurant_id, credit_card_enabled, telebirr_enabled, cbe_birr_enabled, cash_enabled, auto_capture)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       credit_card_enabled = VALUES(credit_card_enabled),
       telebirr_enabled = VALUES(telebirr_enabled),
       cbe_birr_enabled = VALUES(cbe_birr_enabled),
       cash_enabled = VALUES(cash_enabled),
       auto_capture = VALUES(auto_capture)`,
    [
      restaurantId,
      settings.creditCardEnabled ? 1 : 0,
      settings.telebirrEnabled ? 1 : 0,
      settings.cbeBirrEnabled ? 1 : 0,
      settings.cashEnabled ? 1 : 0,
      settings.autoCapture ? 1 : 0,
    ],
  );
};

// ================================== REFUNDS ==================================
exports.insertRefund = async (conn, r) => {
  const [result] = await conn.execute(
    `INSERT INTO refunds (payment_id, invoice_id, amount, reason, status, requested_by)
     VALUES (?, ?, ?, ?, 'pending', ?)`,
    [r.paymentId, r.invoiceId, money(r.amountCents), r.reason, r.userId],
  );
  return result.insertId;
};

exports.lockRefund = async (conn, id) => {
  const [rows] = await conn.execute("SELECT * FROM refunds WHERE id = ? FOR UPDATE", [id]);
  return rows[0] || null;
};

exports.decideRefund = async (conn, id, status, userId) => {
  await conn.execute(
    "UPDATE refunds SET status = ?, approved_by = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?",
    [status, userId, id],
  );
};

exports.sumRefundsForPayment = async (paymentId, statuses, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT COALESCE(SUM(amount), 0) AS total FROM refunds
      WHERE payment_id = ? AND status IN (${marks(statuses)})`,
    [paymentId, ...statuses],
  );
  return toCents(rows[0].total);
};

exports.listRefunds = async (restaurantId, { status, limit, offset }, conn) => {
  let where = " WHERE o.restaurant_id = ?";
  const params = [restaurantId];
  if (status) {
    where += " AND r.status = ?";
    params.push(status);
  }
  const base = `FROM refunds r
       JOIN invoices i ON i.id = r.invoice_id
       JOIN orders o ON o.id = i.order_id
       JOIN payments p ON p.id = r.payment_id
       LEFT JOIN users ur ON ur.id = r.requested_by
       LEFT JOIN users ua ON ua.id = r.approved_by`;
  const [rows] = await exec(conn).execute(
    `SELECT r.*, i.invoice_number, o.order_number, p.payment_method,
            ur.full_name AS requested_by_name, ua.full_name AS approved_by_name
       ${base} ${where} ORDER BY r.id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`,
    params,
  );
  const [count] = await exec(conn).execute(`SELECT COUNT(*) AS total ${base} ${where}`, params);
  return { rows, total: Number(count[0].total) };
};

exports.findRefundsByInvoice = async (invoiceId, conn) => {
  const [rows] = await exec(conn).execute(
    "SELECT * FROM refunds WHERE invoice_id = ? ORDER BY id",
    [invoiceId],
  );
  return rows;
};

// ============================== CASH SESSIONS ================================
exports.findOpenSession = async (employeeId, conn) => {
  const [rows] = await exec(conn).execute(
    "SELECT * FROM cash_sessions WHERE cashier_id = ? AND closed_at IS NULL ORDER BY id DESC LIMIT 1",
    [employeeId],
  );
  return rows[0] || null;
};

exports.insertSession = async (conn, employeeId, openingCents) => {
  const [result] = await conn.execute(
    "INSERT INTO cash_sessions (cashier_id, opening_amount) VALUES (?, ?)",
    [employeeId, money(openingCents)],
  );
  return result.insertId;
};

exports.closeSession = async (conn, id, countedCents, expectedCents, notes) => {
  await conn.execute(
    `UPDATE cash_sessions SET closed_at = CURRENT_TIMESTAMP, counted_amount = ?, expected_amount = ?, notes = ?
      WHERE id = ?`,
    [money(countedCents), money(expectedCents), notes || null, id],
  );
};

exports.lockSession = async (conn, id) => {
  const [rows] = await conn.execute("SELECT * FROM cash_sessions WHERE id = ? FOR UPDATE", [id]);
  return rows[0] || null;
};

exports.listSessions = async (restaurantId, limit, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT s.*, TRIM(CONCAT(e.first_name, ' ', e.last_name)) AS cashier_name
       FROM cash_sessions s JOIN employees e ON e.id = s.cashier_id
      WHERE e.restaurant_id = ? ORDER BY s.id DESC LIMIT ${Number(limit)}`,
    [restaurantId],
  );
  return rows;
};

exports.cashMovement = async (employeeId, since, until, conn) => {
  const upperPay = until ? " AND p.paid_at <= ?" : "";
  const [paid] = await exec(conn).execute(
    `SELECT COALESCE(SUM(p.amount), 0) AS total FROM payments p
      WHERE p.received_by = ? AND p.payment_method = 'cash' AND p.paid_at >= ?${upperPay}`,
    until ? [employeeId, since, until] : [employeeId, since],
  );
  const upperRef = until ? " AND r.processed_at <= ?" : "";
  const [back] = await exec(conn).execute(
    `SELECT COALESCE(SUM(r.amount), 0) AS total FROM refunds r
       JOIN payments p ON p.id = r.payment_id
      WHERE p.received_by = ? AND p.payment_method = 'cash' AND r.status = 'approved'
        AND r.processed_at >= ?${upperRef}`,
    until ? [employeeId, since, until] : [employeeId, since],
  );
  return { inCents: toCents(paid[0].total), outCents: toCents(back[0].total) };
};

// ================================= SUMMARY ===================================
exports.paymentsBetween = async (restaurantId, from, to, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT p.id, p.amount, p.payment_method, p.paid_at
       FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN orders o ON o.id = i.order_id
      WHERE o.restaurant_id = ? AND p.payment_status IN ('completed', 'refunded')
        AND p.paid_at >= ? AND p.paid_at < ?`,
    [restaurantId, from, to],
  );
  return rows;
};

exports.refundsBetween = async (restaurantId, from, to, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT r.amount, r.processed_at
       FROM refunds r JOIN invoices i ON i.id = r.invoice_id JOIN orders o ON o.id = i.order_id
      WHERE o.restaurant_id = ? AND r.status = 'approved'
        AND r.processed_at >= ? AND r.processed_at < ?`,
    [restaurantId, from, to],
  );
  return rows;
};

exports.openInvoiceTotals = async (restaurantId, conn) => {
  const [rows] = await exec(conn).execute(
    `SELECT i.status, COUNT(*) AS bills, COALESCE(SUM(i.total - i.paid_amount), 0) AS outstanding
       FROM invoices i JOIN orders o ON o.id = i.order_id
      WHERE o.restaurant_id = ? AND i.status IN ('unpaid', 'held', 'partially_paid')
      GROUP BY i.status`,
    [restaurantId],
  );
  return rows;
};