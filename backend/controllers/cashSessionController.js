// ============================================================================
// controllers/cashSessionController.js   -  LAYER 2: HTTP in, HTTP out (no SQL, no rules)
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

exports.current = handle(200, async (a) => ({ data: await billing.currentSession(a) }));
exports.history = handle(200, async (a) => ({ data: await billing.listSessions(a) }));
exports.open = handle(201, async (a, req) => ({ data: await billing.openSession(a, req.body) }));
exports.close = handle(200, async (a, req) => ({ data: await billing.closeSession(a, req.body) }));
