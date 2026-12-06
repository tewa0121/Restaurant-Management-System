// backend/controllers/deliveryController.js
const deliveryService = require("../services/deliveryService");

async function index(req, res) {
  try {
    const rows = await deliveryService.getAllDeliveries(req.query);
    return res.status(200).json({ success: true, data: rows });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch delivery orders",
    });
  }
}

async function show(req, res) {
  try {
    const row = await deliveryService.getDeliveryById(req.params.id);
    if (!row) {
      return res.status(404).json({
        success: false,
        message: "Delivery order not found",
      });
    }
    return res.status(200).json({ success: true, data: row });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to fetch delivery order",
    });
  }
}

async function store(req, res) {
  try {
    const { order_id, delivery_address, delivery_contact_phone } = req.body;
    if (!order_id || !delivery_address || !delivery_contact_phone) {
      return res.status(400).json({
        success: false,
        message:
          "order_id, delivery_address, and delivery_contact_phone are required",
      });
    }

    const created = await deliveryService.createDelivery(req.body);
    return res.status(201).json({
      success: true,
      message: "Delivery order created",
      data: created,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to create delivery order",
    });
  }
}

async function update(req, res) {
  try {
    const updated = await deliveryService.updateDelivery(
      req.params.id,
      req.body,
    );
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Delivery order not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Delivery order updated",
      data: updated,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to update delivery order",
    });
  }
}

async function destroy(req, res) {
  try {
    const deleted = await deliveryService.deleteDelivery(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Delivery order not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Delivery order deleted",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "Failed to delete delivery order",
    });
  }
}

module.exports = { index, show, store, update, destroy };
