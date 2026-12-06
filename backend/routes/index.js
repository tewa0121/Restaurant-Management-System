// const express = require('express');
// const router = express.Router();

// const authRoutes = require('./authRoutes');
// router.use("/tables", require("./tableRoutes"));
// router.use("/orders", require("./orderRoutes"));

// router.use('/auth', authRoutes);

// module.exports = router;



const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
router.use("/tables", require("./tableRoutes"));
router.use("/orders", require("./orderRoutes"));
router.use("/invoices", require("./invoiceRoutes"));
router.use("/payments", require("./paymentRoutes"));
router.use("/refunds", require("./refundRoutes"));
router.use("/cash-sessions", require("./cashSessionRoutes"));
router.use("/inventory", require("./inventoryRoutes"));
router.use("/kitchen", require("./kitchenRoutes"));
router.use("/customers", require("./customerRoutes"));

router.use("/users", require("./userRoutes"));
router.use("/roles", require("./roleRoutes"));

router.use('/auth', authRoutes);

module.exports = router;