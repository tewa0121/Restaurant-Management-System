// ============================================================================
// routes/invoiceRoutes.js   -  the doors of BILLING (mounted at /api/invoices)
//   GET   /                      cashier, manager (customer: own only)   list bills
//   GET   /summary               cashier, manager                        today's numbers
//   GET   /billable-orders       cashier, manager                        orders with no bill yet
//   POST  /                      cashier, manager                        create bill { orderId }
//   GET   /:id                   cashier, manager (customer: own only)   bill + items + payments
//   POST  /:id/payments          cashier, manager                        take a payment
//   POST  /:id/hold | /resume    cashier, manager
// Admin passes every allowRoles check.
// ============================================================================
const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const c = require("../controllers/invoiceController");

router.use(verifyToken);
router.get("/", allowRoles("cashier", "manager", "customer"), c.list);
router.get("/summary", allowRoles("cashier", "manager"), c.summary);
router.get("/billable-orders", allowRoles("cashier", "manager"), c.billable);
router.post("/", allowRoles("cashier", "manager"), c.create);
router.get("/:id", allowRoles("cashier", "manager", "customer"), c.getOne);
router.post("/:id/payments", allowRoles("cashier", "manager"), c.pay);
router.post("/:id/hold", allowRoles("cashier", "manager"), c.hold);
router.post("/:id/resume", allowRoles("cashier", "manager"), c.resume);

module.exports = router;
