



// // backend/routes/userRoutes.js
// const express = require("express");
// const router = express.Router();
// const userController = require("../controllers/userController");

// const protect = (req, res, next) => {
//   if (typeof userController.protect === "function") {
//     return userController.protect(req, res, next);
//   }
//   return next();
// };

// const fn = (handlerName) => {
//   if (typeof userController[handlerName] === "function") {
//     return userController[handlerName];
//   }
//   return (_req, res) =>
//     res.status(501).json({
//       success: false,
//       message: `Handler '${handlerName}' is not implemented on userController`,
//     });
// };

// router.get("/profile", protect, fn("getMyProfile"));
// router.put("/profile", protect, fn("updateMe"));
// router.patch("/profile", protect, fn("updateMe"));

// router.get("/addresses", protect, fn("getMyAddresses"));
// router.put("/addresses", protect, fn("saveMyAddresses"));

// router.get("/", fn("getAllUsers"));
// router.post("/", fn("createUser"));
// router.put("/:id", fn("updateUser"));
// router.patch("/:id/status", fn("toggleStatus"));
// router.delete("/:id", fn("deleteUser"));

// module.exports = router;




// backend/routes/userRoutes.js
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

// Current user profile & addresses (must stay above /:id)
router.get("/profile", verifyToken, userController.getMyProfile);
router.put("/profile", verifyToken, userController.updateMe);
router.patch("/profile", verifyToken, userController.updateMe);

router.get("/addresses", verifyToken, userController.getMyAddresses);
router.put("/addresses", verifyToken, userController.saveMyAddresses);

// Staff & admin user management
router.get(
  "/",
  verifyToken,
  requireRole("admin", "manager"),
  userController.getAllUsers
);
router.post(
  "/",
  verifyToken,
  requireRole("admin"),
  userController.createUser
);
router.put(
  "/:id",
  verifyToken,
  requireRole("admin", "manager"),
  userController.updateUser
);
router.patch(
  "/:id/status",
  verifyToken,
  requireRole("admin", "manager"),
  userController.toggleStatus
);
router.delete(
  "/:id",
  verifyToken,
  requireRole("admin"),
  userController.deleteUser
);

module.exports = router;