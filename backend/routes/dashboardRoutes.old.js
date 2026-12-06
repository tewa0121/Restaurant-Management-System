// backend/routes/dashboardRoutes.js   (mounted at /api/dashboard)
//   GET  /admin    admin only    all numbers for the Admin dashboard
const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const c = require("../controllers/dashboardController");

router.use(verifyToken);

router.get("/admin", allowRoles("admin"), c.adminOverview);

module.exports = router;
