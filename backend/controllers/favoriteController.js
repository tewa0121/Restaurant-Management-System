const db = require("../config/database");
const FavoriteModel = require("../models/favoriteModel");

async function resolveCustomerId(req) {
  const rawId =
    req.query?.customerId ??
    req.query?.customer_id ??
    req.query?.userId ??
    req.query?.user_id ??
    req.body?.customerId ??
    req.body?.customer_id ??
    req.body?.userId ??
    req.body?.user_id ??
    req.params?.customerId ??
    req.user?.customer_id ??
    req.user?.customerId ??
    req.user?.id ??
    null;

  if (rawId === null || rawId === undefined || rawId === "") {
    return null;
  }

  const [direct] = await db.query(
    "SELECT id FROM customers WHERE id = ? LIMIT 1",
    [rawId],
  );
  if (direct.length > 0) return direct[0].id;

  try {
    const [byUser] = await db.query(
      "SELECT id FROM customers WHERE user_id = ? LIMIT 1",
      [rawId],
    );
    if (byUser.length > 0) return byUser[0].id;
  } catch {
    // Ignore if customers table has no user_id column
  }

  return rawId;
}

const FavoriteController = {
  // GET /api/favorites?userId=116 (or ?customerId=116)
  async getFavorites(req, res) {
    try {
      const customerId = await resolveCustomerId(req);
      if (customerId === null) {
        return res
          .status(400)
          .json({ message: "customerId or userId is required" });
      }

      const favorites = await FavoriteModel.findByCustomerId(customerId);
      return res.status(200).json({
        success: true,
        count: favorites.length,
        favorites,
      });
    } catch (err) {
      console.error("Error fetching favorites:", err);
      return res.status(500).json({ message: "Failed to load favorites" });
    }
  },

  // POST /api/favorites/toggle
  async toggleFavorite(req, res) {
    const menuItemId =
      req.body?.menu_item_id ?? req.body?.menuItemId ?? req.body?.id ?? null;

    try {
      const customerId = await resolveCustomerId(req);

      console.log("TOGGLE FAVORITE HIT:", {
        customerId,
        menuItemId,
        body: req.body,
      });

      if (customerId === null || menuItemId === null || menuItemId === "") {
        return res.status(400).json({
          message: "customerId/userId and menu_item_id are required",
        });
      }

      const result = await FavoriteModel.toggle(customerId, menuItemId);
      return res.status(200).json({
        success: true,
        ...result,
      });
    } catch (err) {
      console.error("Error toggling favorite:", err);
      return res.status(500).json({ message: "Failed to toggle favorite" });
    }
  },

  // DELETE /api/favorites/:menuItemId?userId=116
  async removeFavorite(req, res) {
    try {
      const customerId = await resolveCustomerId(req);
      const menuItemId = req.params?.menuItemId;

      if (customerId === null || !menuItemId) {
        return res.status(400).json({
          message: "customerId/userId and menuItemId are required",
        });
      }

      await FavoriteModel.remove(customerId, menuItemId);
      return res.status(200).json({
        success: true,
        isFavorite: false,
      });
    } catch (err) {
      console.error("Error removing favorite:", err);
      return res.status(500).json({ message: "Failed to remove favorite" });
    }
  },
};

module.exports = FavoriteController;
