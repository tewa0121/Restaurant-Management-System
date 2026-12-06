// backend/routes/deliveryRoutes.js
const express = require("express");
const router = express.Router();
const deliveryController = require("../controllers/deliveryController");

router.get("/", deliveryController.index);
router.get("/:id", deliveryController.show);
router.post("/", deliveryController.store);
router.put("/:id", deliveryController.update);
router.patch("/:id", deliveryController.update);
router.delete("/:id", deliveryController.destroy);

module.exports = router;
