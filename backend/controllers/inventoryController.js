// backend/controllers/inventoryController.js
const inventoryService = require("../services/inventoryService");

exports.list = async (req, res, next) => {
  try {
    const data = await inventoryService.list(req.user, req.query);
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY LIST ERROR:", err);
    next(err);
  }
};

exports.summary = async (req, res, next) => {
  try {
    const data = await inventoryService.summary(req.user);
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY SUMMARY ERROR:", err);
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await inventoryService.create(req.user, req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY CREATE ERROR:", err);
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await inventoryService.update(
      req.user,
      req.params.id,
      req.body,
    );
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY UPDATE ERROR:", err);
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const data = await inventoryService.remove(req.user, req.params.id);
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY REMOVE ERROR:", err);
    next(err);
  }
};

exports.adjust = async (req, res, next) => {
  try {
    const data = await inventoryService.adjust(
      req.user,
      req.params.id,
      req.body,
    );
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY ADJUST ERROR:", err);
    next(err);
  }
};

exports.movements = async (req, res, next) => {
  try {
    const data = await inventoryService.movements(
      req.user,
      req.params.id,
      req.query,
    );
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY MOVEMENTS ERROR:", err);
    next(err);
  }
};

exports.dishes = async (req, res, next) => {
  try {
    const data = await inventoryService.dishes(req.user);
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY DISHES ERROR:", err);
    next(err);
  }
};

exports.getRecipe = async (req, res, next) => {
  try {
    const data = await inventoryService.getRecipe(req.user, req.params.dishId);
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY GET RECIPE ERROR:", err);
    next(err);
  }
};

exports.saveRecipe = async (req, res, next) => {
  try {
    const data = await inventoryService.saveRecipe(
      req.user,
      req.params.dishId,
      req.body,
    );
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY SAVE RECIPE ERROR:", err);
    next(err);
  }
};

exports.reorderSuggestions = async (req, res, next) => {
  try {
    const data = await inventoryService.reorderSuggestions(req.user);
    res.json({ success: true, data });
  } catch (err) {
    console.error("INVENTORY REORDER SUGGESTIONS ERROR:", err);
    next(err);
  }
};
