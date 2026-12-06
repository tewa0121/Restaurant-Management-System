


// ============================================================================
// routes/orderRoutes.js   (mounted at /api/orders)
// ============================================================================
const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { verifyToken } = require("../middleware/authMiddleware");

router.get("/pricing", orderController.pricing); // public: tax rate and delivery fee

router.use(verifyToken);

router.post("/quote", orderController.quote);
router.get("/", orderController.list);
router.post("/", orderController.create);
router.get("/:id", orderController.getOne);
router.patch("/:id/status", orderController.changeStatus);
router.patch("/:id/payment", orderController.setPayment);
router.put("/:id", orderController.changeStatus);
router.patch("/:id", orderController.changeStatus);
router.post("/:id/items", orderController.addItems);
router.patch("/:id/items/:itemId", orderController.updateItem);
router.delete("/:id", orderController.remove);

module.exports = router;