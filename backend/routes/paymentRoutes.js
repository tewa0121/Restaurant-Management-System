// // backend/routes/paymentRoutes.js   (mounted at /api/payments)
// // The restaurant's Telebirr / CBE / bank accounts are served by
// // /api/payment-accounts (paymentAccountRoutes.js), so nothing about them is needed here.
// const router = require("express").Router();
// const { verifyToken } = require("../middleware/authMiddleware");
// const { allowRoles } = require("../middleware/roleMiddleware");
// const c = require("../controllers/paymentController");

// router.use(verifyToken);

// // Payment history list (used by the cashier Payment History page).
// // Registered only if the controller exports a list function, so the server never crashes on a wrong name.
// const listHandler = c.list || c.getAll || c.listPayments || c.history;
// if (listHandler) {
//   router.get("/", allowRoles("cashier", "manager"), listHandler);
// } else {
//   console.warn(
//     "paymentController has no list function: GET /api/payments is not registered",
//   );
// }

// module.exports = router;



// backend/routes/paymentRoutes.js   (mounted at /api/payments)
// The restaurant's Telebirr / CBE / bank accounts are served by
// /api/payment-accounts (paymentAccountRoutes.js), so nothing about them is needed here.
const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const c = require("../controllers/paymentController");

router.use(verifyToken);

const pickHandler = (...candidates) =>
  candidates.find((fn) => typeof fn === "function") || null;

const registerIfPresent = (method, path, roles, ...candidates) => {
  const handler = pickHandler(...candidates);
  if (typeof handler === "function") {
    router[method](path, allowRoles(...roles), handler);
  }
};

// Payment history list (used by the cashier / manager Payment pages).
// Registered only if the controller exports a list function, so the server never crashes on a wrong name.
const listHandler = pickHandler(c.list, c.getAll, c.listPayments, c.history);
if (listHandler) {
  router.get("/", allowRoles("cashier", "manager", "admin"), listHandler);
} else {
  console.warn(
    "paymentController has no list function: GET /api/payments is not registered"
  );
}

// Create / record payment
registerIfPresent(
  "post",
  "/",
  ["cashier", "manager", "admin"],
  c.create,
  c.createPayment,
  c.store,
  c.add
);

// Gateway settings (registered before /:id so "settings" is never matched as an :id)
registerIfPresent(
  "get",
  "/settings",
  ["manager", "admin"],
  c.getSettings,
  c.getPaymentSettings,
  c.settings
);
registerIfPresent(
  "put",
  "/settings",
  ["manager", "admin"],
  c.updateSettings,
  c.saveSettings,
  c.updatePaymentSettings
);

// Refund payment
registerIfPresent(
  "patch",
  "/:id/refund",
  ["cashier", "manager", "admin"],
  c.refund,
  c.refundPayment
);

// Update payment (PUT & PATCH)
const updateHandler = pickHandler(c.update, c.updatePayment, c.edit);
if (updateHandler) {
  router.put("/:id", allowRoles("cashier", "manager", "admin"), updateHandler);
  router.patch("/:id", allowRoles("cashier", "manager", "admin"), updateHandler);
}

// Delete payment
registerIfPresent(
  "delete",
  "/:id",
  ["manager", "admin"],
  c.remove,
  c.delete,
  c.deletePayment,
  c.destroy
);

module.exports = router;