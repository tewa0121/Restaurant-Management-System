const db = require("../config/database");

const FavoriteModel = {
  async findByCustomerId(customerId) {
    const [rows] = await db.query(
      `SELECT
         f.customer_id,
         f.menu_item_id,
         f.menu_item_id AS favorite_id,
         f.created_at,
         m.*
       FROM favorites f
       INNER JOIN menu_items m ON m.id = f.menu_item_id
       WHERE f.customer_id = ?
       ORDER BY f.created_at DESC`,
      [customerId],
    );
    return rows;
  },

  async findOne(customerId, menuItemId) {
    const [rows] = await db.query(
      `SELECT customer_id, menu_item_id, created_at
       FROM favorites
       WHERE customer_id = ? AND menu_item_id = ?
       LIMIT 1`,
      [customerId, menuItemId],
    );
    return rows[0] || null;
  },

  async add(customerId, menuItemId) {
    await db.query(
      `INSERT IGNORE INTO favorites (customer_id, menu_item_id)
       VALUES (?, ?)`,
      [customerId, menuItemId],
    );
    return this.findOne(customerId, menuItemId);
  },

  async remove(customerId, menuItemId) {
    const [result] = await db.query(
      `DELETE FROM favorites
       WHERE customer_id = ? AND menu_item_id = ?`,
      [customerId, menuItemId],
    );
    return result.affectedRows > 0;
  },

  async toggle(customerId, menuItemId) {
    const existing = await this.findOne(customerId, menuItemId);
    if (existing) {
      await this.remove(customerId, menuItemId);
      return { isFavorite: false, favorite: null };
    }
    const created = await this.add(customerId, menuItemId);
    return { isFavorite: true, favorite: created };
  },
};

module.exports = FavoriteModel;
