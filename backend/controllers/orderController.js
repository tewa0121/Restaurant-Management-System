// ============================================================================
// controllers/orderController.js   -  LAYER 2: HTTP in, HTTP out
// ----------------------------------------------------------------------------
// Each function: build the "actor" from the token -> call ONE service function
// -> send JSON. No SQL and no rules here.
//   req.user   comes from verifyToken: { id, role, restaurant_id }
// ============================================================================
const orderService = require("../services/orderService");
const { sendError } = require("../utils/httpError");

const actorOf = (req) => ({
  userId: req.user.id,
  role: req.user.role,
  restaurantId: req.user.restaurant_id || 1,
});

// GET /api/orders/pricing  (public)
exports.pricing = async (req, res, next) => {
  try {
    return res
      .status(200)
      .json({ success: true, data: await orderService.getPricingInfo(1) });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// POST /api/orders/quote
exports.quote = async (req, res, next) => {
  try {
    return res
      .status(200)
      .json({
        success: true,
        data: await orderService.quoteOrder(actorOf(req), req.body),
      });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// POST /api/orders
exports.create = async (req, res, next) => {
  try {
    return res
      .status(201)
      .json({
        success: true,
        data: await orderService.createOrder(actorOf(req), req.body),
      }); // 201 = Created
  } catch (err) {
    return sendError(err, res, next);
  }
};

// GET /api/orders
exports.list = async (req, res, next) => {
  try {
    const { orders, meta } = await orderService.listOrders(
      actorOf(req),
      req.query,
    );
    return res.status(200).json({ success: true, data: orders, meta });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// GET /api/orders/12
exports.getOne = async (req, res, next) => {
  try {
    return res
      .status(200)
      .json({
        success: true,
        data: await orderService.getOrder(actorOf(req), req.params.id),
      });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// PATCH /api/orders/12/status    body: { "status": "preparing" }
exports.changeStatus = async (req, res, next) => {
  try {
    return res
      .status(200)
      .json({
        success: true,
        data: await orderService.changeStatus(
          actorOf(req),
          req.params.id,
          req.body.status,
        ),
      });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// POST /api/orders/12/items    body: { "items": [{ "id": 3, "qty": 1 }] }
exports.addItems = async (req, res, next) => {
  try {
    return res
      .status(200)
      .json({
        success: true,
        data: await orderService.addItems(
          actorOf(req),
          req.params.id,
          req.body,
        ),
      });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// PATCH /api/orders/12/items/40    body: { "status": "preparing", "progress": 60 }
exports.updateItem = async (req, res, next) => {
  try {
    return res
      .status(200)
      .json({
        success: true,
        data: await orderService.updateItemProgress(
          actorOf(req),
          req.params.id,
          req.params.itemId,
          req.body,
        ),
      });
  } catch (err) {
    return sendError(err, res, next);
  }
};
