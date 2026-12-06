// backend/routes/paymentAccountRoutes.js
// Public: any payer can see where to send money (no login needed).
const router = require("express").Router();
const db = require("../config/database");

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, method, provider, account_name, account_number
         FROM payment_accounts
        WHERE is_active = 1
        ORDER BY sort_order, id`
    );
    res.json({ success: true, data: rows });
  } catch (e) {
    console.error("payment accounts error:", e);
    res.status(500).json({ success: false, message: "Could not load payment accounts" });
  }
});

module.exports = router;
