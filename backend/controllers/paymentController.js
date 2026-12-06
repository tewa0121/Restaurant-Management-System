// ============================================================================
// controllers/paymentController.js   -  LAYER 2: HTTP in, HTTP out (no SQL, no rules)
// ============================================================================
const billing = require("../services/billingService");
const { sendError } = require("../utils/httpError");

const actorOf = (req) => {
  if (!req.user || (!req.user.id && !req.user.userId)) {
    const err = new Error("Authentication required.");
    err.statusCode = 401;
    throw err;
  }

  return {
    id: req.user.id || req.user.userId,
    userId: req.user.id || req.user.userId,
    employeeId: req.user.employeeId || req.user.employee_id || null,
    role: req.user.role,
    restaurantId: req.user.restaurantId || req.user.restaurant_id || 1,
  };
};

// wraps one service call: ok -> JSON, error -> the same JSON shape every other module uses
const handle = (status, work) => async (req, res, next) => {
  try {
    const out = await work(actorOf(req), req);
    return res.status(status).json({ success: true, ...out });
  } catch (err) {
    return sendError(err, res, next);
  }
};

const callBilling = (fnNames, ...args) => {
  for (const name of fnNames) {
    if (typeof billing[name] === "function") {
      return billing[name](...args);
    }
  }
  const err = new Error(
    `Billing service method not implemented: ${fnNames.join(" / ")}`,
  );
  err.statusCode = 501;
  throw err;
};

exports.list = handle(200, async (a, req) => {
  const result = await billing.listPayments(a, req.query);
  const payments = result.payments || result.items || result.rows || [];
  const meta = result.meta || result.pagination || null;
  return {
    data: payments,
    payments,
    summary: result.summary || null,
    meta,
  };
});

exports.create = handle(201, async (a, req) => {
  const payment = await callBilling(
    ["createPayment", "recordPayment", "create"],
    a,
    req.body,
  );
  return { data: payment };
});

exports.update = handle(200, async (a, req) => {
  const payment = await callBilling(
    ["updatePayment", "editPayment", "update"],
    a,
    req.params.id,
    req.body,
  );
  return { data: payment };
});

exports.refund = handle(200, async (a, req) => {
  const payment = await callBilling(
    ["refundPaymentDirect", "refundPayment", "processRefund", "refund"],
    a,
    req.params.id,
    req.body,
  );
  return { data: payment };
});

exports.remove = handle(200, async (a, req) => {
  const result = await callBilling(
    ["deletePayment", "removePayment", "remove", "delete"],
    a,
    req.params.id,
  );
  return { data: result ?? { id: req.params.id, deleted: true } };
});

exports.getSettings = handle(200, async (a, req) => {
  const settings = await callBilling(
    ["getPaymentSettings", "getGatewaySettings", "getSettings"],
    a,
    req.query,
  );
  return { data: settings };
});

exports.updateSettings = handle(200, async (a, req) => {
  const settings = await callBilling(
    ["updatePaymentSettings", "savePaymentSettings", "updateSettings"],
    a,
    req.body,
  );
  return { data: settings };
});
