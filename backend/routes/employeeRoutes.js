// backend/routes/employeeRoutes.js
const express = require("express");
const router = express.Router();
const employeeController = require("../controllers/employeeController");

// Change '../middlewares/authMiddleware' to '../middleware/authMiddleware' (singular)
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.use(verifyToken);

router.get("/", employeeController.list);
router.post("/", requireRole(["manager", "admin"]), employeeController.create);
router.put(
  "/:id",
  requireRole(["manager", "admin"]),
  employeeController.update,
);
router.delete(
  "/:id",
  requireRole(["manager", "admin"]),
  employeeController.remove,
);

module.exports = router;
