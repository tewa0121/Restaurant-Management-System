// ============================================================================
// controllers/invoiceController.js   -  LAYER 2: HTTP in, HTTP out (no SQL, no rules)
// ============================================================================
const billing = require("../services/billingService");
const { sendError } = require("../utils/httpError");

const actorOf = (req) => ({
  userId: req.user.id,
  role: req.user.role,
  restaurantId: req.user.restaurant_id || 1,
});

// wraps one service call: ok -> JSON, error -> the same JSON shape every other module uses
const handle = (status, work) => async (req, res, next) => {
  try {
    const out = await work(actorOf(req), req);
    return res.status(status).json({ success: true, ...out });
  } catch (err) {
    return sendError(err, res, next);
  }
};

exports.list = handle(200, async (a, req) => {
  const { invoices, meta } = await billing.listInvoices(a, req.query);
  return { data: invoices, meta };
});
exports.billable = handle(200, async (a) => ({ data: await billing.billableOrders(a) }));
exports.summary = handle(200, async (a, req) => ({ data: await billing.summary(a, req.query) }));
exports.getOne = handle(200, async (a, req) => ({ data: await billing.getInvoice(a, req.params.id) }));
exports.create = handle(201, async (a, req) => ({ data: await billing.createInvoice(a, req.body) }));
exports.hold = handle(200, async (a, req) => ({ data: await billing.setHold(a, req.params.id, true) }));
exports.resume = handle(200, async (a, req) => ({ data: await billing.setHold(a, req.params.id, false) }));
exports.pay = handle(201, async (a, req) => ({ data: await billing.pay(a, req.params.id, req.body) }));
