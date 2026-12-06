// backend/routes/supplierRoutes.js
const express = require("express");
const router = express.Router();
const supplierController = require("../controllers/supplierController");
// Adjust this path to match your project's exact folder name (e.g., '../middleware/authMiddleware')
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.use(verifyToken);

router.get("/", supplierController.list);
router.post("/", requireRole(["manager", "admin"]), supplierController.create);
router.put(
  "/:id",
  requireRole(["manager", "admin"]),
  supplierController.update,
);
router.delete(
  "/:id",
  requireRole(["manager", "admin"]),
  supplierController.remove,
);

module.exports = router;
