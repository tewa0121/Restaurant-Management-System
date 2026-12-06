// backend/routes/customerRoutes.js
const express = require("express");
const router = express.Router();
const customerController = require("../controllers/customerController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.use(verifyToken);

router.get("/", customerController.list);
router.post(
  "/",
  requireRole(["manager", "admin", "cashier"]),
  customerController.create,
);
router.put(
  "/:id",
  requireRole(["manager", "admin"]),
  customerController.update,
);
router.delete(
  "/:id",
  requireRole(["manager", "admin"]),
  customerController.remove,
);

module.exports = router;
