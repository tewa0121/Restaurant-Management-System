// backend/routes/inventoryRoutes.js
const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/inventoryController");
const { verifyToken } = require("../middleware/authMiddleware");

router.use(verifyToken);

router.get("/ingredients", ctrl.list);
router.get("/summary", ctrl.summary);
router.post("/ingredients", ctrl.create);
router.put("/ingredients/:id", ctrl.update);
router.delete("/ingredients/:id", ctrl.remove);

router.post("/ingredients/:id/adjust", ctrl.adjust);
router.get("/ingredients/:id/movements", ctrl.movements);

router.get("/dishes", ctrl.dishes);
router.get("/recipes/:dishId", ctrl.getRecipe);
router.put("/recipes/:dishId", ctrl.saveRecipe);

router.get("/reorder-suggestions", ctrl.reorderSuggestions);

module.exports = router;
