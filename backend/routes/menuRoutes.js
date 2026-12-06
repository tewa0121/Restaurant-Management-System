
// const router = require("express").Router();
// const { verifyToken } = require("../middleware/authMiddleware");
// const { allowRoles } = require("../middleware/roleMiddleware");
// const menu = require("../controllers/menuController");

// // ---------- PUBLIC ----------
// router.get("/", menu.list);
// router.get("/categories", menu.listCategories);

// // ---------- fixed words BEFORE /:id ----------
// router.get(
//   "/manage",
//   verifyToken,
//   allowRoles("manager", "kitchen"),
//   menu.listAll,
// );
// router.post(
//   "/categories",
//   verifyToken,
//   allowRoles("manager"),
//   menu.createCategory,
// );
// router.put(
//   "/categories/:id",
//   verifyToken,
//   allowRoles("manager"),
//   menu.updateCategory,
// );
// router.delete(
//   "/categories/:id",
//   verifyToken,
//   allowRoles("manager"),
//   menu.removeCategory,
// );

// // ---------- one dish ----------
// router.get("/:id", menu.getOne); // PUBLIC
// router.post("/", verifyToken, allowRoles("manager"), menu.create);
// router.put("/:id", verifyToken, allowRoles("manager"), menu.update);
// router.patch(
//   "/:id/availability",
//   verifyToken,
//   allowRoles("manager", "kitchen"),
//   menu.setAvailability,
// ); // the kitchen can mark "sold out"
// router.delete("/:id", verifyToken, allowRoles("manager"), menu.remove);

// module.exports = router;




const router = require("express").Router();
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const menu = require("../controllers/menuController");

const uploadDir = path.join(__dirname, "..", "uploads", "dishes");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)
      ? ext
      : ".jpg";
    cb(null, `dish-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`);
  },
});

const uploadDishImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// ---------- PUBLIC ----------
router.get("/", menu.list);
router.get("/categories", menu.listCategories);

// ---------- fixed words BEFORE /:id ----------
router.get(
  "/manage",
  verifyToken,
  allowRoles("manager", "kitchen"),
  menu.listAll,
);
router.post(
  "/categories",
  verifyToken,
  allowRoles("manager"),
  menu.createCategory,
);
router.put(
  "/categories/:id",
  verifyToken,
  allowRoles("manager"),
  menu.updateCategory,
);
router.delete(
  "/categories/:id",
  verifyToken,
  allowRoles("manager"),
  menu.removeCategory,
);

// ---------- one dish ----------
router.get("/:id", menu.getOne); // PUBLIC
router.post(
  "/",
  verifyToken,
  allowRoles("manager"),
  uploadDishImage.single("image"),
  menu.create,
);
router.put(
  "/:id",
  verifyToken,
  allowRoles("manager"),
  uploadDishImage.single("image"),
  menu.update,
);
router.patch(
  "/:id/availability",
  verifyToken,
  allowRoles("manager", "kitchen"),
  menu.setAvailability,
); // the kitchen can mark "sold out"
router.delete("/:id", verifyToken, allowRoles("manager"), menu.remove);

module.exports = router;