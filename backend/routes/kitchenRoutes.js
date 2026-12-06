const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const c = require("../controllers/kitchenController");

router.use(verifyToken);
router.get("/stats", allowRoles("kitchen", "manager"), c.stats);
router.get("/report", allowRoles("kitchen", "manager"), c.report);
router.get("/settings", allowRoles("kitchen", "manager"), c.getSettings);
router.put("/settings", allowRoles("manager"), c.updateSettings);

module.exports = router;
