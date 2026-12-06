const router = require("express").Router();
const { verifyToken } = require("../middleware/authMiddleware");
const { allowRoles } = require("../middleware/roleMiddleware");
const vip = require("../controllers/vipController");

router.get("/me", verifyToken, allowRoles("customer"), vip.getMine);

module.exports = router;
