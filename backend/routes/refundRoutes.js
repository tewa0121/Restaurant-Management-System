// routes/refundRoutes.js  -  mounted at /api/refunds
//   GET /            cashier, manager   list
//   POST /           cashier, manager   ask for a refund { paymentId, amount, reason }
//   PATCH /:id       manager            { decision: "approve" | "reject" }
const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const c = require("../controllers/refundController");

router.use(verifyToken);
router.get("/", allowRoles("cashier", "manager"), c.list);
router.post("/", allowRoles("cashier", "manager"), c.request);
router.patch("/:id", allowRoles("manager"), c.decide);

module.exports = router;
