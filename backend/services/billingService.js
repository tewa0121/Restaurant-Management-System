

// const inv = require("../models/invoiceModel");
// const orderModel = require("../models/orderModel");
// const userModel = require("../models/userModel");
// const orderService = require("./orderService");
// const { withTransaction } = require("../utils/transaction");
// const { httpError } = require("../utils/httpError");

// const toCents = (v) => Math.round(Number(v) * 100);
// const fromCents = (c) => Math.round(c) / 100;

// const METHODS = ["cash", "card", "mobile_banking", "telebirr", "cbe_birr", "paypal", "apple_pay", "other"];
// const NEEDS_REFERENCE = ["mobile_banking", "telebirr", "cbe_birr"]; // a transaction code must be written down
// const STAFF = ["cashier", "manager", "admin"];

// const ROLE_ALIASES = {
//   "super administrator": "admin", superadmin: "admin", admin: "admin",
//   "restaurant manager": "manager", manager: "manager", cashier: "cashier",
//   "kitchen staff": "kitchen", kitchen: "kitchen", waiter: "waiter", customer: "customer",
// };
// const normalizeRole = (v) => {
//   const key = String(v || "").trim().toLowerCase();
//   return ROLE_ALIASES[key] || key;
// };

// const resolveActor = async (actor) => {
//   const links = await userModel.findLinkedIds(actor.userId);
//   return {
//     userId: actor.userId,
//     role: normalizeRole(actor.role),
//     restaurantId: actor.restaurantId || 1,
//     customerId: links ? links.customer_id : null,
//     employeeId: links ? links.employee_id : null,
//   };
// };

// const requireStaff = (ctx) => {
//   if (!STAFF.includes(ctx.role)) throw httpError(403, "You do not have access to billing.");
// };
// // A payment is stored with the EMPLOYEE who took it, so the actor needs a staff profile
// const requireEmployee = (ctx) => {
//   if (!ctx.employeeId)
//     throw httpError(400, "Your account has no staff profile, so it cannot take payments.");
// };

// const parseId = (value, what) => {
//   const id = Number(value);
//   if (!Number.isInteger(id) || id <= 0) throw httpError(400, `Invalid ${what}.`);
//   return id;
// };

// // "12.5" / 12.5 -> 1250 cents. Rejects letters, negatives, more than 2 decimals.
// const parseMoney = (value, what, { allowZero = false } = {}) => {
//   const text = String(value ?? "").trim();
//   if (!/^\d{1,8}(\.\d{1,2})?$/.test(text)) throw httpError(400, `${what} must be a valid amount (for example 12.50).`);
//   const cents = Math.round(Number(text) * 100);
//   if (cents === 0 && !allowZero) throw httpError(400, `${what} must be more than 0.`);
//   return cents;
// };

// const parsePaging = (query) => {
//   const limit = Math.min(100, Math.max(1, Number(query.limit) || 25));
//   const page = Math.max(1, Number(query.page) || 1);
//   return { limit, offset: (page - 1) * limit, page };
// };
// const meta = (page, limit, total) => ({ page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });

// const parseDay = (text) => {
//   if (!text) return null;
//   if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw httpError(400, "Dates must look like 2026-11-04.");
//   const d = new Date(`${text}T00:00:00`);
//   if (Number.isNaN(d.getTime())) throw httpError(400, "That date does not exist.");
//   return d;
// };
// const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// const dateRange = (query) => {
//   const from = parseDay(query.from);
//   const to = parseDay(query.to);
//   return {
//     from: from ? inv.sqlTime(from) : null,
//     to: to ? inv.sqlTime(addDays(to, 1)) : null, // "to" day is included
//   };
// };

// // ------------------------------- mappers -------------------------------------
// const toPayment = (p) => {
//   const txRef =
//     p.order_transaction_reference ||
//     p.transaction_reference ||
//     p.transaction_id ||
//     null;
//   const orderId = p.order_id ?? null;
//   const orderNumber =
//     p.order_number || (orderId ? `ORD-${orderId}` : undefined);
//   const customerId = p.customer_id ?? p.order_customer_id ?? null;
//   const customerName =
//     p.customer_name ||
//     p.full_name ||
//     [p.first_name, p.last_name].filter(Boolean).join(" ").trim() ||
//     "Walk-in Customer";
//   const createdAt =
//     p.order_created_at || p.created_at || p.paid_at || null;

//   return {
//     id: p.id,
//     invoiceId: p.invoice_id,
//     invoiceNumber: p.invoice_number || undefined,
//     order_id: orderId,
//     orderId,
//     order_number: orderNumber,
//     orderNumber,
//     customer_id: customerId,
//     customerId,
//     customer_name: customerName,
//     customerName,
//     transaction_reference: txRef,
//     transaction_id: txRef,
//     amount: Number(p.amount),
//     method: p.payment_method,
//     payment_method: p.payment_method,
//     reference: txRef,
//     status: p.payment_status || p.status,
//     receivedBy: p.received_by_name || null,
//     paidAt: p.paid_at || createdAt,
//     created_at: createdAt,
//     createdAt,
//   };
// };

// const toRefund = (r) => ({
//   id: r.id,
//   paymentId: r.payment_id,
//   invoiceId: r.invoice_id,
//   invoiceNumber: r.invoice_number,
//   orderNumber: r.order_number,
//   method: r.payment_method,
//   amount: Number(r.amount),
//   reason: r.reason,
//   status: r.status,
//   requestedBy: r.requested_by_name || null,
//   approvedBy: r.approved_by_name || null,
//   createdAt: r.created_at,
//   processedAt: r.processed_at,
// });

// const toInvoice = (row) => {
//   const subtotal = toCents(row.subtotal), discount = toCents(row.discount), tax = toCents(row.tax), total = toCents(row.total);
//   return {
//     id: row.id,
//     invoiceNumber: row.invoice_number,
//     orderId: row.order_id,
//     orderNumber: row.order_number,
//     orderType: row.order_type,
//     orderStatus: row.order_status,
//     status: row.status,
//     subtotal: fromCents(subtotal),
//     discount: fromCents(discount),
//     tax: fromCents(tax),
//     // the invoice has no delivery column: whatever is left between the parts and the total is the fee
//     deliveryFee: fromCents(Math.max(0, total - (subtotal - discount + tax))),
//     total: fromCents(total),
//     paid: fromCents(toCents(row.paid_amount)),
//     balance: fromCents(total - toCents(row.paid_amount)),
//     customer: row.customer_id
//       ? { id: row.customer_id, name: row.customer_name, phone: row.customer_phone }
//       : null,
//     tables: row.table_numbers ? String(row.table_numbers).split(",") : [],
//     notes: row.order_notes,
//     createdAt: row.generated_at,
//   };
// };

// const readInvoice = async (id, restaurantId, conn) => {
//   const row = await inv.findInvoiceById(id, restaurantId, conn);
//   if (!row) return null;
//   const [items, payments, refunds] = await Promise.all([
//     inv.findOrderItemsForInvoice(row.order_id, conn),
//     inv.findPaymentsByInvoice(id, conn),
//     inv.findRefundsByInvoice(id, conn),
//   ]);
//   return {
//     ...toInvoice(row),
//     items: items.map((i) => ({ id: i.id, name: i.name, qty: i.quantity, price: Number(i.unit_price), subtotal: Number(i.subtotal) })),
//     payments: payments.map(toPayment),
//     refunds: refunds.map((r) => ({
//       id: r.id, paymentId: r.payment_id, amount: Number(r.amount), reason: r.reason, status: r.status, createdAt: r.created_at,
//     })),
//   };
// };

// // Status that matches the money. "held" is a manual park, so it is kept while nothing is paid.
// const statusFor = (paidCents, totalCents, wasHeld, hadRefund) => {
//   if (paidCents >= totalCents) return "paid";
//   if (paidCents > 0) return "partially_paid";
//   if (hadRefund) return "refunded";
//   return wasHeld ? "held" : "unpaid";
// };

// // =============================== INVOICES ====================================
// // POST /invoices  { orderId }   creates the bill, or returns the existing one (safe to press twice)
// exports.createInvoice = async (actor, body) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   requireEmployee(ctx);
//   const orderId = parseId(body && body.orderId, "order");

//   const invoiceId = await withTransaction(async (conn) => {
//     const order = await orderModel.lockOrder(conn, orderId, ctx.restaurantId); // the lock makes a double click safe
//     if (!order) throw httpError(404, "Order not found.");
//     if (order.status === "cancelled") throw httpError(409, "A cancelled order cannot be billed.");
//     const existing = await inv.findInvoiceByOrder(orderId, conn);
//     if (existing) return existing.id;

//     const id = await inv.insertInvoice(conn, {
//       orderId,
//       subtotalCents: toCents(order.subtotal),
//       taxCents: toCents(order.tax_amount),
//       discountCents: toCents(order.discount_amount),
//       totalCents: toCents(order.total_amount),
//       employeeId: ctx.employeeId,
//     });
//     const day = new Date();
//     const stamp = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, "0")}${String(day.getDate()).padStart(2, "0")}`;
//     await inv.setInvoiceNumber(conn, id, `INV-${stamp}-${String(id).padStart(4, "0")}`);
//     return id;
//   });
//   return readInvoice(invoiceId, ctx.restaurantId);
// };

// exports.getInvoice = async (actor, id) => {
//   const ctx = await resolveActor(actor);
//   const invoice = await readInvoice(parseId(id, "invoice"), ctx.restaurantId);
//   if (!invoice) throw httpError(404, "Invoice not found.");
//   // a customer sees only their own bills; the other roles (waiter, kitchen) see none
//   if (ctx.role === "customer") {
//     if (!invoice.customer || invoice.customer.id !== ctx.customerId) throw httpError(404, "Invoice not found.");
//   } else requireStaff(ctx);
//   return invoice;
// };

// exports.listInvoices = async (actor, query) => {
//   const ctx = await resolveActor(actor);
//   if (ctx.role !== "customer") requireStaff(ctx);
//   const { limit, offset, page } = parsePaging(query);
//   const STATUSES = ["unpaid", "held", "partially_paid", "paid", "refunded"];
//   if (query.status && !STATUSES.includes(query.status)) throw httpError(400, `Status must be one of: ${STATUSES.join(", ")}.`);
//   const { from, to } = dateRange(query);
//   const { rows, total } = await inv.listInvoices(ctx.restaurantId, {
//     status: query.status || null,
//     search: query.search ? String(query.search).trim().slice(0, 40) : null,
//     from, to, limit, offset,
//     customerId: ctx.role === "customer" ? ctx.customerId || 0 : null,
//   });
//   return { invoices: rows.map(toInvoice), meta: meta(page, limit, total) };
// };

// exports.billableOrders = async (actor) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const rows = await inv.listBillableOrders(ctx.restaurantId);
//   return rows.map((o) => ({
//     id: o.id, orderNumber: o.order_number, type: o.order_type, status: o.status,
//     total: Number(o.total_amount), customerName: o.customer_name || null,
//     tables: o.table_numbers ? String(o.table_numbers).split(",") : [], createdAt: o.ordered_at,
//   }));
// };

// // POST /invoices/:id/hold   and   /resume
// exports.setHold = async (actor, id, hold) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const invoiceId = parseId(id, "invoice");
//   await withTransaction(async (conn) => {
//     const row = await inv.lockInvoice(conn, invoiceId, ctx.restaurantId);
//     if (!row) throw httpError(404, "Invoice not found.");
//     if (hold) {
//       if (row.status !== "unpaid") throw httpError(409, "Only an unpaid bill can be put on hold.");
//       await inv.setInvoiceStatus(conn, invoiceId, "held");
//     } else {
//       if (row.status !== "held") throw httpError(409, "This bill is not on hold.");
//       await inv.setInvoiceStatus(conn, invoiceId, "unpaid");
//     }
//   });
//   return readInvoice(invoiceId, ctx.restaurantId);
// };

// // =============================== PAYMENTS ====================================
// // POST /invoices/:id/payments   { method, amount?, tendered?, transactionId? }
// exports.pay = async (actor, id, body = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   requireEmployee(ctx);
//   const invoiceId = parseId(id, "invoice");

//   const method = String(body.method || "").trim();
//   if (!METHODS.includes(method)) throw httpError(400, `Payment method must be one of: ${METHODS.join(", ")}.`);
//   const reference = body.transactionId ? String(body.transactionId).trim().slice(0, 100) : "";
//   if (NEEDS_REFERENCE.includes(method) && !reference)
//     throw httpError(400, "Enter the transaction reference for this payment method.");

//   let change = 0;
//   let completedOrder = false;

//   await withTransaction(async (conn) => {
//     const row = await inv.lockInvoice(conn, invoiceId, ctx.restaurantId); // two cashiers cannot pay the same bill at once
//     if (!row) throw httpError(404, "Invoice not found.");
//     if (row.status === "paid") throw httpError(409, "This bill is already paid.");
//     if (row.status === "refunded") throw httpError(409, "This bill was refunded and is closed.");
//     if (row.status === "held") throw httpError(409, "This bill is on hold. Resume it first.");
//     if (row.order_status === "cancelled") throw httpError(409, "The order was cancelled.");

//     const totalCents = toCents(row.total);
//     const paidCents = toCents(row.paid_amount);
//     const balanceCents = totalCents - paidCents;

//     // the amount defaults to the full balance (most payments are "pay it all")
//     const amountCents =
//       body.amount === undefined || body.amount === null || body.amount === ""
//         ? balanceCents
//         : parseMoney(body.amount, "The amount");
//     if (amountCents > balanceCents)
//       throw httpError(409, `The amount is more than the balance (${fromCents(balanceCents).toFixed(2)}).`);

//     if (method === "cash" && body.tendered !== undefined && body.tendered !== null && body.tendered !== "") {
//       const tenderedCents = parseMoney(body.tendered, "The cash received");
//       if (tenderedCents < amountCents) throw httpError(400, "The cash received is less than the amount to pay.");
//       change = tenderedCents - amountCents;
//     }

//     await inv.insertPayment(conn, { invoiceId, amountCents, method, transactionId: reference, employeeId: ctx.employeeId });
//     const newPaid = paidCents + amountCents;
//     await inv.setInvoicePaid(conn, invoiceId, newPaid, statusFor(newPaid, totalCents, false, false));

//     if (newPaid >= totalCents) completedOrder = await orderService.completeIfSettled(conn, row.order_id, ctx.restaurantId);
//   });

//   const invoice = await readInvoice(invoiceId, ctx.restaurantId);
//   return { invoice, change: fromCents(change), orderCompleted: completedOrder };
// };

// exports.listPayments = async (actor, query = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const { limit, offset, page } = parsePaging(query);
//   if (query.method && !METHODS.includes(query.method)) throw httpError(400, "Unknown payment method.");
//   const { from, to } = dateRange(query);
//   const { rows, total } = await inv.listPayments(ctx.restaurantId, {
//     method: query.method || null, status: query.status || null,
//     search: query.search ? String(query.search).trim().slice(0, 40) : null, from, to, limit, offset,
//   });
//   return { payments: rows.map(toPayment), meta: meta(page, limit, total) };
// };

// exports.createPayment = async (actor, body = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   if (body.invoiceId || body.invoice_id) {
//     const out = await exports.pay(actor, body.invoiceId || body.invoice_id, {
//       method: body.payment_method || body.method || "cash",
//       amount: body.amount,
//       tendered: body.tendered,
//       transactionId: body.transaction_reference || body.transaction_id || body.reference,
//     });
//     return out.invoice?.payments?.[0] || out;
//   }
//   requireEmployee(ctx);
//   const amountCents = parseMoney(body.amount, "The amount");
//   const method = String(body.payment_method || body.method || "cash").trim();
//   const reference = String(body.transaction_reference || body.transaction_id || body.reference || "").trim();
//   const orderId = body.order_id || body.orderId ? parseId(body.order_id || body.orderId, "order") : null;
//   const customerId = body.customer_id || body.customerId ? parseId(body.customer_id || body.customerId, "customer") : null;

//   if (typeof inv.createDirectPayment === "function") {
//     const created = await withTransaction((conn) =>
//       inv.createDirectPayment(conn, {
//         restaurantId: ctx.restaurantId,
//         employeeId: ctx.employeeId,
//         orderId,
//         customerId,
//         customerName: body.customer_name ? String(body.customer_name).trim() : null,
//         amount: fromCents(amountCents),
//         method,
//         reference,
//         status: body.status || "completed",
//         notes: body.notes || null,
//       })
//     );
//     return toPayment(created);
//   }
//   throw httpError(501, "Direct payment creation requires an invoice or inv.createDirectPayment.");
// };

// exports.updatePayment = async (actor, id, body = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const paymentId = parseId(id, "payment");
//   if (typeof inv.updatePaymentById === "function") {
//     const updated = await withTransaction((conn) =>
//       inv.updatePaymentById(conn, paymentId, ctx.restaurantId, body)
//     );
//     if (!updated) throw httpError(404, "Payment not found.");
//     return toPayment(updated);
//   }
//   throw httpError(501, "Updating payment records requires inv.updatePaymentById.");
// };

// exports.refundPayment = async (actor, id, body = {}) => {
//   const ctx = await resolveActor(actor);
//   if (!["manager", "admin"].includes(ctx.role)) {
//     throw httpError(403, "Only a manager or admin can process a direct refund.");
//   }
//   const paymentId = parseId(id, "payment");
//   if (typeof inv.markPaymentRefunded === "function") {
//     const updated = await withTransaction((conn) =>
//       inv.markPaymentRefunded(conn, paymentId, ctx.restaurantId, body.refund_reason || body.reason || null)
//     );
//     if (!updated) throw httpError(404, "Payment not found.");
//     return toPayment(updated);
//   }
//   throw httpError(501, "Refunding payment records requires inv.markPaymentRefunded.");
// };

// exports.deletePayment = async (actor, id) => {
//   const ctx = await resolveActor(actor);
//   if (!["manager", "admin"].includes(ctx.role)) {
//     throw httpError(403, "Only a manager or admin can delete payment records.");
//   }
//   const paymentId = parseId(id, "payment");
//   if (typeof inv.deletePaymentById === "function") {
//     const deleted = await withTransaction((conn) =>
//       inv.deletePaymentById(conn, paymentId, ctx.restaurantId)
//     );
//     if (!deleted) throw httpError(404, "Payment not found.");
//     return { id: paymentId, deleted: true };
//   }
//   throw httpError(501, "Deleting payment records requires inv.deletePaymentById.");
// };

// const DEFAULT_GATEWAY_SETTINGS = {
//   creditCardEnabled: true,
//   telebirrEnabled: true,
//   cbeBirrEnabled: true,
//   cashEnabled: true,
//   autoCapture: true,
// };

// exports.getPaymentSettings = async (actor) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   if (typeof inv.getGatewaySettings === "function") {
//     const row = await inv.getGatewaySettings(ctx.restaurantId);
//     if (row) {
//       return {
//         creditCardEnabled: Boolean(row.credit_card_enabled ?? row.creditCardEnabled ?? 1),
//         telebirrEnabled: Boolean(row.telebirr_enabled ?? row.telebirrEnabled ?? 1),
//         cbeBirrEnabled: Boolean(row.cbe_birr_enabled ?? row.cbeBirrEnabled ?? 1),
//         cashEnabled: Boolean(row.cash_enabled ?? row.cashEnabled ?? 1),
//         autoCapture: Boolean(row.auto_capture ?? row.autoCapture ?? 1),
//       };
//     }
//   }
//   return { ...DEFAULT_GATEWAY_SETTINGS };
// };

// exports.updatePaymentSettings = async (actor, body = {}) => {
//   const ctx = await resolveActor(actor);
//   if (!["manager", "admin"].includes(ctx.role)) {
//     throw httpError(403, "Only a manager or admin can change payment settings.");
//   }
//   const nextSettings = {
//     creditCardEnabled: Boolean(body.creditCardEnabled ?? true),
//     telebirrEnabled: Boolean(body.telebirrEnabled ?? true),
//     cbeBirrEnabled: Boolean(body.cbeBirrEnabled ?? true),
//     cashEnabled: Boolean(body.cashEnabled ?? true),
//     autoCapture: Boolean(body.autoCapture ?? true),
//   };
//   if (typeof inv.saveGatewaySettings === "function") {
//     await withTransaction((conn) =>
//       inv.saveGatewaySettings(conn, ctx.restaurantId, nextSettings)
//     );
//   }
//   return nextSettings;
// };

// // =============================== REFUNDS =====================================
// // POST /refunds   { paymentId, amount, reason }
// exports.requestRefund = async (actor, body = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const paymentId = parseId(body.paymentId, "payment");
//   const amountCents = parseMoney(body.amount, "The refund amount");
//   const reason = String(body.reason || "").trim();
//   if (reason.length < 3) throw httpError(400, "Write the reason for the refund (at least 3 letters).");

//   const refundId = await withTransaction(async (conn) => {
//     const payment = await inv.lockPayment(conn, paymentId);
//     if (!payment) throw httpError(404, "Payment not found.");
//     const invoice = await inv.lockInvoice(conn, payment.invoice_id, ctx.restaurantId); // also proves it is THIS restaurant's
//     if (!invoice) throw httpError(404, "Payment not found.");
//     if (payment.payment_status !== "completed" && payment.payment_status !== "refunded")
//       throw httpError(409, "Only a completed payment can be refunded.");

//     const taken = await inv.sumRefundsForPayment(paymentId, ["approved", "pending"], conn);
//     const refundable = toCents(payment.amount) - taken;
//     if (amountCents > refundable)
//       throw httpError(409, `At most ${fromCents(refundable).toFixed(2)} can still be refunded on this payment.`);

//     return inv.insertRefund(conn, { paymentId, invoiceId: payment.invoice_id, amountCents, reason: reason.slice(0, 255), userId: ctx.userId });
//   });
//   const { refunds } = await exports.listRefunds(actor, { limit: 1, id: refundId });
//   return refunds[0] || { id: refundId };
// };

// // PATCH /refunds/:id   { decision: "approve" | "reject" }
// exports.decideRefund = async (actor, id, body = {}) => {
//   const ctx = await resolveActor(actor);
//   if (!["manager", "admin"].includes(ctx.role)) throw httpError(403, "Only a manager can approve or reject refunds.");
//   const refundId = parseId(id, "refund");
//   const decision = String(body.decision || "").trim();
//   if (!["approve", "reject"].includes(decision)) throw httpError(400, 'Decision must be "approve" or "reject".');

//   await withTransaction(async (conn) => {
//     const refund = await inv.lockRefund(conn, refundId);
//     if (!refund) throw httpError(404, "Refund not found.");
//     if (refund.status !== "pending") throw httpError(409, `This refund was already ${refund.status}.`);
//     if (ctx.role !== "admin" && refund.requested_by === ctx.userId)
//       throw httpError(403, "You cannot approve your own refund request.");

//     const invoice = await inv.lockInvoice(conn, refund.invoice_id, ctx.restaurantId);
//     if (!invoice) throw httpError(404, "Refund not found.");

//     if (decision === "reject") {
//       await inv.decideRefund(conn, refundId, "rejected", ctx.userId);
//       return;
//     }

//     const payment = await inv.lockPayment(conn, refund.payment_id);
//     const refundCents = toCents(refund.amount);
//     const approvedBefore = await inv.sumRefundsForPayment(refund.payment_id, ["approved"], conn);
//     if (approvedBefore + refundCents > toCents(payment.amount))
//       throw httpError(409, "This refund is more than what is left on the payment.");

//     await inv.decideRefund(conn, refundId, "approved", ctx.userId);
//     if (approvedBefore + refundCents === toCents(payment.amount)) await inv.setPaymentStatus(conn, payment.id, "refunded");

//     const newPaid = Math.max(0, toCents(invoice.paid_amount) - refundCents);
//     await inv.setInvoicePaid(conn, invoice.id, newPaid, statusFor(newPaid, toCents(invoice.total), false, true));
//   });

//   const { refunds } = await exports.listRefunds(actor, { limit: 1, id: refundId });
//   return refunds[0];
// };

// exports.listRefunds = async (actor, query = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const { limit, offset, page } = parsePaging(query);
//   if (query.status && !["pending", "approved", "rejected"].includes(query.status)) throw httpError(400, "Unknown refund status.");
//   const { rows, total } = await inv.listRefunds(ctx.restaurantId, { status: query.status || null, limit, offset });
//   const mapped = rows.map(toRefund);
//   // internal use: the same function re-reads one refund after a change
//   return { refunds: query.id ? mapped.filter((r) => r.id === Number(query.id)) : mapped, meta: meta(page, limit, total) };
// };

// // ============================== CASH SESSION =================================
// const sessionView = async (s) => {
//   if (!s) return null;
//   const move = await inv.cashMovement(s.cashier_id, s.opened_at, s.closed_at || null);
//   const opening = toCents(s.opening_amount);
//   return {
//     id: s.id,
//     openedAt: s.opened_at,
//     closedAt: s.closed_at,
//     opening: fromCents(opening),
//     cashIn: fromCents(move.inCents),
//     cashOut: fromCents(move.outCents),
//     expected: fromCents(opening + move.inCents - move.outCents),
//     counted: s.counted_amount === null || s.counted_amount === undefined ? null : Number(s.counted_amount),
//     difference: s.counted_amount === null || s.counted_amount === undefined ? null
//       : fromCents(toCents(s.counted_amount) - (opening + move.inCents - move.outCents)),
//     cashier: s.cashier_name || undefined,
//     notes: s.notes,
//   };
// };

// exports.currentSession = async (actor) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   requireEmployee(ctx);
//   return sessionView(await inv.findOpenSession(ctx.employeeId));
// };

// exports.openSession = async (actor, body = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   requireEmployee(ctx);
//   const openingCents = parseMoney(body.openingAmount ?? "0", "The opening cash", { allowZero: true });
//   const id = await withTransaction(async (conn) => {
//     if (await inv.findOpenSession(ctx.employeeId, conn)) throw httpError(409, "You already have an open cash drawer. Close it first.");
//     return inv.insertSession(conn, ctx.employeeId, openingCents);
//   });
//   return sessionView(await inv.findOpenSession(ctx.employeeId)) || { id };
// };

// exports.closeSession = async (actor, body = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   requireEmployee(ctx);
//   const countedCents = parseMoney(body.countedAmount, "The counted cash", { allowZero: true });
//   const notes = body.notes ? String(body.notes).trim().slice(0, 500) : null;
//   let closedId;
//   await withTransaction(async (conn) => {
//     const open = await inv.findOpenSession(ctx.employeeId, conn);
//     if (!open) throw httpError(409, "You have no open cash drawer.");
//     await inv.lockSession(conn, open.id);
//     const move = await inv.cashMovement(ctx.employeeId, open.opened_at, null, conn);
//     const expected = toCents(open.opening_amount) + move.inCents - move.outCents;
//     await inv.closeSession(conn, open.id, countedCents, expected, notes);
//     closedId = open.id;
//   });
//   const sessions = await inv.listSessions(ctx.restaurantId, 50);
//   return sessionView(sessions.find((s) => s.id === closedId));
// };

// exports.listSessions = async (actor) => {
//   const ctx = await resolveActor(actor);
//   if (!["manager", "admin", "cashier"].includes(ctx.role)) throw httpError(403, "You do not have access to billing.");
//   const rows = await inv.listSessions(ctx.restaurantId, 30);
//   return Promise.all(rows.map(sessionView));
// };

// // =============================== SUMMARY =====================================
// // GET /invoices/summary?date=2026-11-04   the numbers for the cashier dashboard & daily report
// exports.summary = async (actor, query = {}) => {
//   const ctx = await resolveActor(actor);
//   requireStaff(ctx);
//   const day = parseDay(query.date) || new Date();
//   const start = new Date(day.getFullYear(), day.getMonth(), day.getDate());
//   const from = inv.sqlTime(start);
//   const to = inv.sqlTime(addDays(start, 1));

//   const [payments, refunds, open] = await Promise.all([
//     inv.paymentsBetween(ctx.restaurantId, from, to),
//     inv.refundsBetween(ctx.restaurantId, from, to),
//     inv.openInvoiceTotals(ctx.restaurantId),
//   ]);

//   const byMethod = {};
//   const hourly = Array.from({ length: 24 }, (_, h) => ({ hour: h, sales: 0, payments: 0 }));
//   let grossCents = 0;
//   for (const p of payments) {
//     const cents = toCents(p.amount);
//     grossCents += cents;
//     byMethod[p.payment_method] = (byMethod[p.payment_method] || 0) + cents;
//     const h = new Date(p.paid_at).getHours();
//     hourly[h].sales += cents;
//     hourly[h].payments += 1;
//   }
//   const refundedCents = refunds.reduce((sum, r) => sum + toCents(r.amount), 0);
//   const openBy = Object.fromEntries(open.map((o) => [o.status, o]));

//   return {
//     date: from.slice(0, 10),
//     gross: fromCents(grossCents),
//     refunded: fromCents(refundedCents),
//     net: fromCents(grossCents - refundedCents),
//     paymentCount: payments.length,
//     averagePayment: payments.length ? fromCents(Math.round(grossCents / payments.length)) : 0,
//     byMethod: Object.entries(byMethod).map(([method, cents]) => ({ method, amount: fromCents(cents) })),
//     hourly: hourly.map((h) => ({ hour: h.hour, sales: fromCents(h.sales), payments: h.payments })),
//     open: {
//       unpaid: { bills: Number(openBy.unpaid?.bills || 0), outstanding: Number(openBy.unpaid?.outstanding || 0) },
//       partial: { bills: Number(openBy.partially_paid?.bills || 0), outstanding: Number(openBy.partially_paid?.outstanding || 0) },
//       held: { bills: Number(openBy.held?.bills || 0), outstanding: Number(openBy.held?.outstanding || 0) },
//     },
//   };
// };








// ============================================================================
// services/billingService.js  -  LAYER 3: money rules for BILLING
// ----------------------------------------------------------------------------
// Money rules:
//   - all money math happens in integer CENTS (so $19.99 + $0.01 is exact)
//   - every write runs inside a transaction (`withTransaction`)
//   - if a column isn't in your DB schema yet, we catch ER_BAD_FIELD_ERROR and
//     return HTTP 501 with a clear message instead of crashing with a 500
// ============================================================================
const db = require("../config/database");
const inv = require("../models/invoiceModel");

const ROLES = {
  CASHIER: "cashier",
  MANAGER: "manager",
  ADMIN: "admin",
  CUSTOMER: "customer",
};
const STAFF = [ROLES.CASHIER, ROLES.MANAGER, ROLES.ADMIN];
const MANAGERS = [ROLES.MANAGER, ROLES.ADMIN];

const err = (status, message) => {
  const e = new Error(message);
  e.statusCode = status;
  return e;
};

const toCents = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return NaN;
  return Math.round(n * 100);
};

const cents = (value) => toCents(value);
const money = (c) => (Math.round(c) / 100).toFixed(2);
const clean = (s) => (typeof s === "string" ? s.trim() : "");

const assertRole = (actor, allowed) => {
  if (!allowed.includes(actor.role)) {
    throw err(403, `Role '${actor.role}' is not allowed to perform this action.`);
  }
};

const parsePage = ({ page = 1, limit = 25 }) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(200, Math.max(1, parseInt(limit, 10) || 25));
  return { page: p, limit: l, offset: (p - 1) * l };
};

const dayBounds = (dateStr) => {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) throw err(400, "Invalid date. Use YYYY-MM-DD.");
  const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0);
  const end = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1, 0, 0, 0);
  return { from: inv.sqlTime(start), to: inv.sqlTime(end), date: inv.sqlTime(start).slice(0, 10) };
};

const parseRange = ({ from, to }) => {
  const out = {};
  if (from) {
    const d = new Date(from);
    if (Number.isNaN(d.getTime())) throw err(400, "Invalid 'from' date.");
    out.from = inv.sqlTime(d);
  }
  if (to) {
    const d = new Date(to);
    if (Number.isNaN(d.getTime())) throw err(400, "Invalid 'to' date.");
    out.to = inv.sqlTime(d);
  }
  return out;
};

const withTransaction = async (fn) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (e) {
    try {
      await conn.rollback();
    } catch (_) {}
    throw e;
  } finally {
    conn.release();
  }
};

const resolveActor = async (user, { allowCustomer = false } = {}) => {
  if (!user || !user.id) throw err(401, "Authentication required.");
  const role = String(user.role || "").toLowerCase();

  if (role === ROLES.CUSTOMER) {
    if (!allowCustomer) throw err(403, "Customers cannot access staff billing endpoints.");
    const [rows] = await db.execute(
      "SELECT id, restaurant_id FROM customers WHERE user_id = ? LIMIT 1",
      [user.id],
    );
    return {
      userId: user.id,
      role,
      employeeId: null,
      customerId: rows[0] ? rows[0].id : null,
      restaurantId: user.restaurantId || user.restaurant_id || (rows[0] && rows[0].restaurant_id) || 1,
    };
  }

  let employeeId = user.employeeId || user.employee_id || null;
  let restaurantId = user.restaurantId || user.restaurant_id || null;

  if (!employeeId || !restaurantId) {
    const [rows] = await db.execute(
      "SELECT id, restaurant_id FROM employees WHERE user_id = ? LIMIT 1",
      [user.id],
    );
    if (rows[0]) {
      employeeId = employeeId || rows[0].id;
      restaurantId = restaurantId || rows[0].restaurant_id;
    }
  }

  if (!restaurantId) {
    const [rRows] = await db.execute("SELECT id FROM restaurants ORDER BY id ASC LIMIT 1");
    restaurantId = (rRows[0] && rRows[0].id) || 1;
  }

  return {
    userId: user.id,
    role: role || ROLES.CASHIER,
    employeeId,
    customerId: null,
    restaurantId,
  };
};

const refreshInvoice = async (conn, invoiceId) => {
  const [iRows] = await conn.execute("SELECT * FROM invoices WHERE id = ? FOR UPDATE", [invoiceId]);
  const invoice = iRows[0];
  if (!invoice) throw err(404, "Invoice not found.");

  const [pRows] = await conn.execute(
    "SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE invoice_id = ? AND payment_status = 'completed'",
    [invoiceId],
  );
  const paidCents = toCents(pRows[0].total);
  const totalCents = toCents(invoice.total);

  let status = invoice.status;
  if (status !== "void" && status !== "held") {
    if (paidCents >= totalCents && totalCents > 0) status = "paid";
    else if (paidCents > 0) status = "partially_paid";
    else status = "unpaid";
  }

  await inv.setInvoicePaid(conn, invoiceId, paidCents, status);
  return { paidCents, totalCents, status };
};

// ================================ INVOICES ===================================
exports.listInvoices = async (user, query = {}) => {
  const actor = await resolveActor(user, { allowCustomer: true });
  const { page, limit, offset } = parsePage(query);
  const range = parseRange(query);

  if (actor.role === ROLES.CUSTOMER) {
    if (!actor.customerId) return { items: [], pagination: { page, limit, total: 0, pages: 1 } };
    const { rows, total } = await inv.listInvoices(actor.restaurantId, {
      status: clean(query.status) || undefined,
      search: clean(query.search) || undefined,
      customerId: actor.customerId,
      from: range.from,
      to: range.to,
      limit,
      offset,
    });
    return {
      items: rows,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    };
  }

  assertRole(actor, [...STAFF, ROLES.CUSTOMER]);
  const { rows, total } = await inv.listInvoices(actor.restaurantId, {
    status: clean(query.status) || undefined,
    search: clean(query.search) || undefined,
    from: range.from,
    to: range.to,
    limit,
    offset,
  });
  return {
    items: rows,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  };
};

exports.listBillableOrders = async (user) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);
  return inv.listBillableOrders(actor.restaurantId);
};

exports.getInvoice = async (user, invoiceId) => {
  const actor = await resolveActor(user, { allowCustomer: true });
  const id = Number(invoiceId);
  if (!Number.isInteger(id) || id <= 0) throw err(400, "Invalid invoice id.");

  const invoice = await inv.findInvoiceById(id, actor.restaurantId);
  if (!invoice) throw err(404, "Invoice not found.");

  if (actor.role === ROLES.CUSTOMER && invoice.customer_id !== actor.customerId) {
    throw err(403, "You can only view your own invoices.");
  }

  const [items, payments, refunds] = await Promise.all([
    inv.findOrderItemsForInvoice(invoice.order_id),
    inv.findPaymentsByInvoice(invoice.id),
    inv.findRefundsByInvoice(invoice.id),
  ]);

  const balanceCents = Math.max(0, toCents(invoice.total) - toCents(invoice.paid_amount));
  return {
    ...invoice,
    balance_due: money(balanceCents),
    items,
    payments,
    refunds,
  };
};

exports.createInvoiceFromOrder = async (user, { orderId, order_id } = {}) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);

  const id = Number(orderId || order_id);
  if (!Number.isInteger(id) || id <= 0) throw err(400, "orderId is required.");

  return withTransaction(async (conn) => {
    const [oRows] = await conn.execute(
      "SELECT * FROM orders WHERE id = ? AND restaurant_id = ? FOR UPDATE",
      [id, actor.restaurantId],
    );
    const order = oRows[0];
    if (!order) throw err(404, "Order not found.");
    if (order.status === "cancelled") throw err(400, "Cannot invoice a cancelled order.");

    const existing = await inv.findInvoiceByOrder(id, conn);
    if (existing) {
      throw err(409, `Order already has an invoice (#${existing.id}).`);
    }

    const subtotalCents = toCents(order.subtotal || order.total_amount || 0);
    const taxCents = toCents(order.tax_amount || 0);
    const discountCents = toCents(order.discount_amount || 0);
    const totalCents = toCents(order.total_amount || subtotalCents + taxCents - discountCents);

    const newId = await inv.insertInvoice(conn, {
      orderId: id,
      subtotalCents,
      taxCents,
      discountCents,
      totalCents,
      employeeId: actor.employeeId,
    });

    const day = new Date();
    const stamp = `${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, "0")}${String(day.getDate()).padStart(2, "0")}`;
    await inv.setInvoiceNumber(conn, newId, `INV-${stamp}-${String(newId).padStart(4, "0")}`);

    return inv.findInvoiceById(newId, actor.restaurantId, conn);
  });
};

exports.holdInvoice = async (user, invoiceId) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);
  const id = Number(invoiceId);

  return withTransaction(async (conn) => {
    const invoice = await inv.lockInvoice(conn, id, actor.restaurantId);
    if (!invoice) throw err(404, "Invoice not found.");
    if (invoice.status === "paid") throw err(400, "Paid invoices cannot be put on hold.");
    if (invoice.status === "void") throw err(400, "Void invoices cannot be put on hold.");

    await inv.setInvoiceStatus(conn, id, "held");
    return inv.findInvoiceById(id, actor.restaurantId, conn);
  });
};

exports.voidInvoice = async (user, invoiceId) => {
  const actor = await resolveActor(user);
  assertRole(actor, MANAGERS);
  const id = Number(invoiceId);

  return withTransaction(async (conn) => {
    const invoice = await inv.lockInvoice(conn, id, actor.restaurantId);
    if (!invoice) throw err(404, "Invoice not found.");
    if (toCents(invoice.paid_amount) > 0) {
      throw err(400, "Cannot void an invoice that has received payments. Refund first.");
    }

    await inv.setInvoiceStatus(conn, id, "void");
    return inv.findInvoiceById(id, actor.restaurantId, conn);
  });
};

// ================================= PAYMENTS ==================================
const PAYMENT_METHODS = ["cash", "card", "mobile_payment", "bank_transfer", "voucher"];

exports.recordPayment = async (user, invoiceId, body = {}) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);
  const id = Number(invoiceId);

  const method = clean(body.payment_method || body.method || "cash").toLowerCase();
  if (!PAYMENT_METHODS.includes(method)) {
    throw err(400, `Unsupported payment_method '${method}'. Allowed: ${PAYMENT_METHODS.join(", ")}`);
  }

  const amountCents = toCents(body.amount);
  if (!Number.isFinite(amountCents) || amountCents <= 0) {
    throw err(400, "Payment amount must be greater than 0.");
  }

  const transactionId = clean(body.transaction_id || body.reference || "") || null;

  return withTransaction(async (conn) => {
    const invoice = await inv.lockInvoice(conn, id, actor.restaurantId);
    if (!invoice) throw err(404, "Invoice not found.");
    if (invoice.status === "void") throw err(400, "Cannot pay a void invoice.");
    if (invoice.status === "paid") throw err(400, "Invoice is already paid.");

    const remainingCents = toCents(invoice.total) - toCents(invoice.paid_amount);
    if (amountCents > remainingCents + 1) {
      throw err(400, `Payment ($${money(amountCents)}) exceeds remaining balance ($${money(remainingCents)}).`);
    }

    const paymentId = await inv.insertPayment(conn, {
      invoiceId: id,
      amountCents,
      method,
      transactionId,
      employeeId: actor.employeeId,
    });

    const summary = await refreshInvoice(conn, id);
    const changeCents = Math.max(0, amountCents - remainingCents);

    return {
      payment_id: paymentId,
      invoice: await inv.findInvoiceById(id, actor.restaurantId, conn),
      balance_due: money(Math.max(0, summary.totalCents - summary.paidCents)),
      change_given: method === "cash" ? money(changeCents) : "0.00",
    };
  });
};

exports.listPayments = async (user, query = {}) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, STAFF);

  const { page, limit, offset } = parsePage(query);
  const method = clean(query.method || query.payment_method) || undefined;
  const status = clean(query.status || query.payment_status) || undefined;
  const search = clean(query.search) || undefined;
  const { from, to } = parseRange(query);

  const [result, summary] = await Promise.all([
    inv.listPayments(actor.restaurantId, {
      method,
      status,
      from,
      to,
      search,
      limit,
      offset,
    }),
    typeof inv.getPaymentSummary === "function"
      ? inv.getPaymentSummary(actor.restaurantId)
      : Promise.resolve(null),
  ]);

  const total = Number(result?.total ?? result?.rows?.length ?? 0);
  return {
    items: result.rows,
    payments: result.rows,
    summary,
    pagination: {
      page,
      limit,
      total,
      pages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

exports.createPayment = async (user, body = {}) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, STAFF);

  const invoiceId = body.invoice_id || body.invoiceId;
  if (invoiceId) {
    return exports.recordPayment(user, invoiceId, body);
  }

  const orderId = body.order_id || body.orderId || null;
  const amount = body.amount;
  const method = body.payment_method || body.method || "cash";
  const reference = body.transaction_id || body.transaction_reference || body.reference || null;
  const status = body.payment_status || body.status || "completed";

  if (!Number.isFinite(cents(amount)) || cents(amount) <= 0) {
    throw err(400, "A positive payment amount is required");
  }

  if (typeof inv.createDirectPayment !== "function") {
    throw err(501, "Direct payment creation requires an invoice or inv.createDirectPayment.");
  }

  return withTransaction(async (conn) =>
    inv.createDirectPayment(conn, {
      restaurantId: actor.restaurantId,
      employeeId: actor.employeeId,
      orderId,
      amount,
      method,
      reference,
      status,
    }),
  );
};

exports.updatePayment = async (user, paymentId, body = {}) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, STAFF);

  if (typeof inv.updatePaymentById !== "function") {
    throw err(501, "Payment updates require inv.updatePaymentById in invoiceModel.js.");
  }

  return withTransaction(async (conn) => {
    const updated = await inv.updatePaymentById(conn, paymentId, actor.restaurantId, body);
    if (!updated) throw err(404, "Payment not found");
    return updated;
  });
};

exports.refundPaymentDirect = async (user, paymentId, body = {}) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, MANAGERS);

  if (typeof inv.markPaymentRefunded === "function") {
    return withTransaction(async (conn) => {
      const refunded = await inv.markPaymentRefunded(
        conn,
        paymentId,
        actor.restaurantId,
        body.reason || "Refunded from payment management",
      );
      if (!refunded) throw err(404, "Payment not found");
      return refunded;
    });
  }

  const amount = body.amount;
  return exports.requestRefund(user, {
    payment_id: paymentId,
    amount,
    reason: body.reason || "Refunded from payment management",
  });
};

exports.deletePayment = async (user, paymentId) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, MANAGERS);

  if (typeof inv.deletePaymentById !== "function") {
    throw err(501, "Payment deletion requires inv.deletePaymentById in invoiceModel.js.");
  }

  return withTransaction(async (conn) => {
    const deleted = await inv.deletePaymentById(conn, paymentId, actor.restaurantId);
    if (!deleted) throw err(404, "Payment not found");
    return deleted;
  });
};

const DEFAULT_GATEWAY_SETTINGS = {
  creditCardEnabled: true,
  telebirrEnabled: true,
  cbeBirrEnabled: true,
  cashEnabled: true,
  autoCapture: true,
};

exports.getGatewaySettings = async (user) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, STAFF);

  if (typeof inv.getGatewaySettings !== "function") {
    return { ...DEFAULT_GATEWAY_SETTINGS };
  }

  const row = await inv.getGatewaySettings(actor.restaurantId);
  if (!row) return { ...DEFAULT_GATEWAY_SETTINGS };

  return {
    creditCardEnabled: Boolean(row.credit_card_enabled ?? row.creditCardEnabled ?? true),
    telebirrEnabled: Boolean(row.telebirr_enabled ?? row.telebirrEnabled ?? true),
    cbeBirrEnabled: Boolean(row.cbe_birr_enabled ?? row.cbeBirrEnabled ?? true),
    cashEnabled: Boolean(row.cash_enabled ?? row.cashEnabled ?? true),
    autoCapture: Boolean(row.auto_capture ?? row.autoCapture ?? true),
  };
};

exports.updateGatewaySettings = async (user, body = {}) => {
  const actor = await resolveActor(user, { allowCustomer: false });
  assertRole(actor, MANAGERS);

  const current = await exports.getGatewaySettings(user);
  const next = {
    creditCardEnabled: Boolean(body.creditCardEnabled ?? body.credit_card_enabled ?? current.creditCardEnabled),
    telebirrEnabled: Boolean(body.telebirrEnabled ?? body.telebirr_enabled ?? current.telebirrEnabled),
    cbeBirrEnabled: Boolean(body.cbeBirrEnabled ?? body.cbe_birr_enabled ?? current.cbeBirrEnabled),
    cashEnabled: Boolean(body.cashEnabled ?? body.cash_enabled ?? current.cashEnabled),
    autoCapture: Boolean(body.autoCapture ?? body.auto_capture ?? current.autoCapture),
  };

  if (typeof inv.saveGatewaySettings === "function") {
    await withTransaction(async (conn) => inv.saveGatewaySettings(conn, actor.restaurantId, next));
  }

  return next;
};

// ================================== REFUNDS ==================================
exports.requestRefund = async (user, body = {}) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);

  const paymentId = Number(body.payment_id || body.paymentId);
  if (!Number.isInteger(paymentId) || paymentId <= 0) {
    throw err(400, "payment_id is required.");
  }

  const reason = clean(body.reason);
  if (!reason) throw err(400, "A refund reason is required.");

  const amountCents = toCents(body.amount);
  if (!Number.isFinite(amountCents) || amountCents <= 0) {
    throw err(400, "Refund amount must be greater than 0.");
  }

  return withTransaction(async (conn) => {
    const payment = await inv.lockPayment(conn, paymentId);
    if (!payment) throw err(404, "Payment not found.");
    if (payment.payment_status !== "completed") {
      throw err(400, "Only completed payments can be refunded.");
    }

    const invoice = await inv.lockInvoice(conn, payment.invoice_id, actor.restaurantId);
    if (!invoice) throw err(404, "Invoice not found for this payment.");

    const already = await inv.sumRefundsForPayment(paymentId, ["pending", "approved"], conn);
    const refundableCents = toCents(payment.amount) - already;
    if (amountCents > refundableCents) {
      throw err(400, `Refund ($${money(amountCents)}) exceeds refundable balance ($${money(refundableCents)}).`);
    }

    const refundId = await inv.insertRefund(conn, {
      paymentId,
      invoiceId: payment.invoice_id,
      amountCents,
      reason,
      userId: actor.userId,
    });

    const [rows] = await conn.execute("SELECT * FROM refunds WHERE id = ?", [refundId]);
    return rows[0];
  });
};

exports.listRefunds = async (user, query = {}) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);
  const { page, limit, offset } = parsePage(query);
  const status = clean(query.status) || undefined;

  const { rows, total } = await inv.listRefunds(actor.restaurantId, { status, limit, offset });
  return {
    items: rows,
    pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
  };
};

exports.decideRefund = async (user, refundId, rawDecision) => {
  const actor = await resolveActor(user);
  assertRole(actor, MANAGERS);

  const id = Number(refundId);
  const decision = clean(rawDecision).toLowerCase();
  if (!["approve", "approved", "reject", "rejected"].includes(decision)) {
    throw err(400, "Decision must be 'approve' or 'reject'.");
  }
  const nextStatus = decision.startsWith("approv") ? "approved" : "rejected";

  return withTransaction(async (conn) => {
    const refund = await inv.lockRefund(conn, id);
    if (!refund) throw err(404, "Refund request not found.");
    if (refund.status !== "pending") {
      throw err(400, `Refund is already '${refund.status}'.`);
    }

    const invoice = await inv.lockInvoice(conn, refund.invoice_id, actor.restaurantId);
    if (!invoice) throw err(404, "Invoice not found.");

    if (nextStatus === "approved") {
      const payment = await inv.lockPayment(conn, refund.payment_id);
      const approvedCents = await inv.sumRefundsForPayment(refund.payment_id, ["approved"], conn);
      if (approvedCents + toCents(refund.amount) > toCents(payment.amount)) {
        throw err(400, "Approved refunds would exceed the original payment.");
      }
    }

    await inv.decideRefund(conn, id, nextStatus, actor.userId);

    if (nextStatus === "approved") {
      const payment = await inv.lockPayment(conn, refund.payment_id);
      const approvedCents = await inv.sumRefundsForPayment(refund.payment_id, ["approved"], conn);
      if (approvedCents >= toCents(payment.amount)) {
        await inv.setPaymentStatus(conn, payment.id, "refunded");
      }

      const [refRows] = await conn.execute(
        "SELECT COALESCE(SUM(amount), 0) AS total FROM refunds WHERE invoice_id = ? AND status = 'approved'",
        [refund.invoice_id],
      );
      const totalRefundedCents = toCents(refRows[0].total);
      const currentPaidCents = toCents(invoice.paid_amount);
      const newPaidCents = Math.max(0, currentPaidCents - toCents(refund.amount));

      let newStatus = invoice.status;
      if (totalRefundedCents >= toCents(invoice.total)) newStatus = "refunded";
      else if (newPaidCents > 0) newStatus = "partially_paid";
      else if (totalRefundedCents > 0) newStatus = "refunded";

      await inv.setInvoicePaid(conn, refund.invoice_id, newPaidCents, newStatus);
    }

    const [rows] = await conn.execute("SELECT * FROM refunds WHERE id = ?", [id]);
    return rows[0];
  });
};

// ============================== CASH SESSIONS ================================
const requireCashier = (actor) => {
  assertRole(actor, STAFF);
  if (!actor.employeeId) {
    throw err(400, "Your user account is not linked to an employee record.");
  }
};

exports.getCurrentSession = async (user) => {
  const actor = await resolveActor(user);
  requireCashier(actor);

  const session = await inv.findOpenSession(actor.employeeId);
  if (!session) return { session: null };

  const since = inv.sqlTime(new Date(session.opened_at));
  const { inCents, outCents } = await inv.cashMovement(actor.employeeId, since, null);
  const openCents = toCents(session.opening_amount);

  return {
    session,
    running: {
      opening_amount: money(openCents),
      cash_in: money(inCents),
      cash_out: money(outCents),
      expected_amount: money(openCents + inCents - outCents),
    },
  };
};

exports.openSession = async (user, body = {}) => {
  const actor = await resolveActor(user);
  requireCashier(actor);

  const openCents = toCents(body.opening_amount ?? body.openingAmount ?? 0);
  if (!Number.isFinite(openCents) || openCents < 0) {
    throw err(400, "Opening amount must be $0.00 or more.");
  }

  return withTransaction(async (conn) => {
    const existing = await inv.findOpenSession(actor.employeeId, conn);
    if (existing) {
      throw err(409, `You already have an open cash session (#${existing.id}). Close it first.`);
    }
    const id = await inv.insertSession(conn, actor.employeeId, openCents);
    const [rows] = await conn.execute("SELECT * FROM cash_sessions WHERE id = ?", [id]);
    return rows[0];
  });
};

exports.closeSession = async (user, sessionId, body = {}) => {
  const actor = await resolveActor(user);
  requireCashier(actor);

  const id = Number(sessionId);
  const countedCents = toCents(body.counted_amount ?? body.countedAmount);
  if (!Number.isFinite(countedCents) || countedCents < 0) {
    throw err(400, "Counted cash amount is required and must be $0.00 or more.");
  }
  const notes = clean(body.notes) || null;

  return withTransaction(async (conn) => {
    const session = await inv.lockSession(conn, id);
    if (!session) throw err(404, "Cash session not found.");
    if (session.cashier_id !== actor.employeeId && !MANAGERS.includes(actor.role)) {
      throw err(403, "You can only close your own cash session.");
    }
    if (session.closed_at) throw err(400, "This cash session is already closed.");

    const since = inv.sqlTime(new Date(session.opened_at));
    const until = inv.sqlTime(new Date());
    const { inCents, outCents } = await inv.cashMovement(session.cashier_id, since, until, conn);
    const expectedCents = toCents(session.opening_amount) + inCents - outCents;

    await inv.closeSession(conn, id, countedCents, expectedCents, notes);

    const [rows] = await conn.execute("SELECT * FROM cash_sessions WHERE id = ?", [id]);
    return {
      session: rows[0],
      difference: money(countedCents - expectedCents),
    };
  });
};

exports.listSessions = async (user, query = {}) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);
  const { limit } = parsePage(query);
  return inv.listSessions(actor.restaurantId, limit);
};

// ================================= SUMMARY ===================================
exports.dailySummary = async (user, query = {}) => {
  const actor = await resolveActor(user);
  assertRole(actor, STAFF);

  const { from, to, date } = dayBounds(query.date);
  const [payments, refunds, openBills] = await Promise.all([
    inv.paymentsBetween(actor.restaurantId, from, to),
    inv.refundsBetween(actor.restaurantId, from, to),
    inv.openInvoiceTotals(actor.restaurantId),
  ]);

  const byMethodCents = {};
  let grossCents = 0;
  for (const p of payments) {
    const c = toCents(p.amount);
    grossCents += c;
    byMethodCents[p.payment_method] = (byMethodCents[p.payment_method] || 0) + c;
  }

  let refundedCents = 0;
  for (const r of refunds) refundedCents += toCents(r.amount);

  const by_method = {};
  for (const [m, c] of Object.entries(byMethodCents)) by_method[m] = money(c);

  return {
    date,
    payment_count: payments.length,
    gross_collected: money(grossCents),
    refunds_approved: money(refundedCents),
    net_collected: money(grossCents - refundedCents),
    by_method,
    open_invoices: openBills,
  };
};

exports.handleError = (e, res) => {
  if (e && e.statusCode) {
    return res.status(e.statusCode).json({ error: e.message });
  }
  if (e && e.code === "ER_BAD_FIELD_ERROR") {
    return res.status(501).json({
      error: "Database schema is missing a column expected by billing.",
      detail: e.sqlMessage,
    });
  }
  console.error("[billingService]", e);
  return res.status(500).json({ error: "Unexpected billing error." });
};

































