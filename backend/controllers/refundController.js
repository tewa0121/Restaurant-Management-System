// ============================================================================
// controllers/refundController.js   -  LAYER 2: HTTP in, HTTP out (no SQL, no rules)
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
  const { refunds, meta } = await billing.listRefunds(a, req.query);
  return { data: refunds, meta };
});
exports.request = handle(201, async (a, req) => ({ data: await billing.requestRefund(a, req.body) }));
exports.decide = handle(200, async (a, req) => ({ data: await billing.decideRefund(a, req.params.id, req.body) }));
