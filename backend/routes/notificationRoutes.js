const express = require("express");
const router = express.Router();
const pool = require("../config/database");

const ALLOWED_TYPES = new Set(["order", "reservation", "inventory", "payment", "system"]);

function resolveUserId(req) {
  // Prefer authenticated user id when auth middleware populates req.user
  const authId = req.user?.id ?? req.user?.userId;
  if (authId !== undefined && authId !== null) {
    const numAuthId = Number(authId);
    return Number.isFinite(numAuthId) && numAuthId > 0 ? numAuthId : null;
  }

  const fallbackId = req.query?.userId ?? req.body?.userId ?? null;
  const numFallbackId = Number(fallbackId);
  return Number.isFinite(numFallbackId) && numFallbackId > 0 ? numFallbackId : null;
}

// GET /api/notifications?userId=1&type=order&unreadOnly=1
router.get("/", async (req, res) => {
  try {
    const userId = resolveUserId(req);
    if (!userId) {
      return res.json({ success: true, notifications: [] });
    }

    const where = ["user_id = ?"];
    const params = [userId];

    if (req.query.type && ALLOWED_TYPES.has(String(req.query.type).toLowerCase())) {
      where.push("type = ?");
      params.push(String(req.query.type).toLowerCase());
    }

    if (req.query.unreadOnly === "1" || req.query.unreadOnly === "true") {
      where.push("is_read = FALSE");
    }

    const [rows] = await pool.query(
      `SELECT id, user_id, title, message, type, is_read, created_at
         FROM notifications
        WHERE ${where.join(" AND ")}
        ORDER BY created_at DESC
        LIMIT 50`,
      params
    );

    return res.json({ success: true, notifications: rows });
  } catch (err) {
    console.error("GET /api/notifications error:", err);
    return res.status(500).json({ success: false, message: "Failed to fetch notifications." });
  }
});

// PATCH /api/notifications/read-all
router.patch("/read-all", async (req, res) => {
  try {
    const userId = resolveUserId(req);
    if (!userId) {
      return res.json({ success: true });
    }

    await pool.query(
      `UPDATE notifications
          SET is_read = TRUE
        WHERE user_id = ? AND is_read = FALSE`,
      [userId]
    );

    return res.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/notifications/read-all error:", err);
    return res.status(500).json({ success: false, message: "Failed to mark all notifications as read." });
  }
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Invalid notification id." });
    }

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "User context is required." });
    }

    await pool.query(
      `UPDATE notifications
          SET is_read = TRUE
        WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    return res.json({ success: true });
  } catch (err) {
    console.error("PATCH /api/notifications/:id/read error:", err);
    return res.status(500).json({ success: false, message: "Failed to mark notification as read." });
  }
});

// DELETE /api/notifications/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ success: false, message: "Invalid notification id." });
    }

    const userId = resolveUserId(req);
    if (!userId) {
      return res.status(401).json({ success: false, message: "User context is required." });
    }

    await pool.query(
      `DELETE FROM notifications
        WHERE id = ? AND user_id = ?`,
      [id, userId]
    );

    return res.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/notifications/:id error:", err);
    return res.status(500).json({ success: false, message: "Failed to delete notification." });
  }
});

module.exports = router;