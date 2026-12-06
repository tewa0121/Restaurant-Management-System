// backend/controllers/supplierController.js
const supplierService = require("../services/supplierService");

exports.list = async (req, res, next) => {
  try {
    const data = await supplierService.list(req.user, req.query);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await supplierService.create(req.user, req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await supplierService.update(
      req.user,
      req.params.id,
      req.body,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const data = await supplierService.remove(req.user, req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};
