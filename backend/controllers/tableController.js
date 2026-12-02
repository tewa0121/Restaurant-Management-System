const tableService = require("../services/tableService");
const { sendError } = require("../utils/httpError");

const restaurantOf = (req) => (req.user && req.user.restaurant_id) || 1;

// GET /api/tables?status=available&section=Main%20Hall
exports.list = async (req, res, next) => {
  try {
    const data = await tableService.listTables(restaurantOf(req), req.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// GET /api/tables/:id
exports.getOne = async (req, res, next) => {
  try {
    const data = await tableService.getTable(req.params.id, restaurantOf(req));
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// POST /api/tables   { number, capacity, zone?, shape?, assignedWaiterId? }
exports.create = async (req, res, next) => {
  try {
    const data = await tableService.createTable(restaurantOf(req), req.body);
    return res.status(201).json({ success: true, data });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// PUT /api/tables/:id
exports.update = async (req, res, next) => {
  try {
    const data = await tableService.updateTable(
      req.params.id,
      restaurantOf(req),
      req.body,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// PATCH /api/tables/:id/status   { status: "occupied" }
exports.updateStatus = async (req, res, next) => {
  try {
    const data = await tableService.updateStatus(
      req.params.id,
      restaurantOf(req),
      req.body.status,
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(err, res, next);
  }
};

// DELETE /api/tables/:id
exports.remove = async (req, res, next) => {
  try {
    const data = await tableService.deleteTable(
      req.params.id,
      restaurantOf(req),
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return sendError(err, res, next);
  }
};
