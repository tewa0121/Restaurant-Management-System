// backend/routes/purchaseOrderRoutes.js   mounted at /api/purchase-orders   (manager and admin)
//   GET  /?status=draft|sent|received|cancelled        GET /:id
//   POST /  { supplierId, expectedDelivery?, items: [{ ingredientId, quantity, unitCost? }] }
//   PATCH /:id/status   { status: "sent" | "cancelled" }
//   POST /:id/receive   { items?: [{ itemId, quantity }] }   (no items = receive everything missing)
const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const purchaseOrders = require("../controllers/purchaseOrderController");

router.use(verifyToken);
router.use(allowRoles("manager"));

router.get("/", purchaseOrders.list);
router.post("/", purchaseOrders.create);
router.get("/:id", purchaseOrders.get);
router.patch("/:id/status", purchaseOrders.setStatus);
router.post("/:id/receive", purchaseOrders.receive);

module.exports = router;
