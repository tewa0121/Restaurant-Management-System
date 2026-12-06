// routes/cashSessionRoutes.js  -  mounted at /api/cash-sessions   (the cashier's drawer)
//   GET /current   POST /open { openingAmount }   POST /close { countedAmount, notes }   GET /  history
const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const c = require("../controllers/cashSessionController");

router.use(verifyToken);
router.get("/current", allowRoles("cashier", "manager"), c.current);
router.post("/open", allowRoles("cashier", "manager"), c.open);
router.post("/close", allowRoles("cashier", "manager"), c.close);
router.get("/", allowRoles("cashier", "manager"), c.history);

module.exports = router;
