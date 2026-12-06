// backend/models/inventoryModel.js
const db = require("../config/database");

const inventoryModel = {
  listIngredients: async (restaurantId, { search, supplierId }) => {
    let sql = `
      SELECT i.*, s.name AS supplier_name
      FROM ingredients i
      LEFT JOIN suppliers s ON i.supplier_id = s.id
      WHERE i.restaurant_id = ?
    `;
    const params = [restaurantId];

    if (search) {
      sql += ` AND i.name LIKE ?`;
      params.push(`%${search}%`);
    }
    if (supplierId) {
      sql += ` AND i.supplier_id = ?`;
      params.push(supplierId);
    }
    sql += ` ORDER BY i.name ASC`;
    const [rows] = await db.query(sql, params);
    return rows;
  },

  findIngredient: async (conn, restaurantId, id, lock = false) => {
    const executor = conn || db;
    let sql = `
      SELECT i.*, s.name AS supplier_name
      FROM ingredients i
      LEFT JOIN suppliers s ON i.supplier_id = s.id
      WHERE i.restaurant_id = ? AND i.id = ?
    `;
    if (lock) sql += ` FOR UPDATE`;
    const [rows] = await executor.query(sql, [restaurantId, id]);
    return rows[0] || null;
  },

  findIngredientByName: async (conn, restaurantId, name) => {
    const executor = conn || db;
    const sql = `SELECT id FROM ingredients WHERE restaurant_id = ? AND LOWER(name) = LOWER(?)`;
    const [rows] = await executor.query(sql, [restaurantId, name]);
    return rows[0] || null;
  },

  summary: async (restaurantId) => {
    const sql = `
      SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN current_stock <= 0 THEN 1 ELSE 0 END) AS out_count,
        SUM(CASE WHEN current_stock > 0 AND current_stock <= min_stock_level THEN 1 ELSE 0 END) AS low_count,
        SUM(current_stock * cost_per_unit) AS stock_value
      FROM ingredients
      WHERE restaurant_id = ?
    `;
    const [rows] = await db.query(sql, [restaurantId]);
    return rows[0];
  },

  insertIngredient: async (conn, restaurantId, data) => {
    const sql = `
      INSERT INTO ingredients (restaurant_id, name, unit, min_stock_level, max_stock_level, cost_per_unit, image_url, supplier_id, current_stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [res] = await conn.query(sql, [
      restaurantId,
      data.name,
      data.unit,
      data.minStockLevel || 0,
      data.maxStockLevel || null,
      data.costPerUnit || 0,
      data.imageUrl || null,
      data.supplierId || null,
      data.currentStock || 0,
    ]);
    return res.insertId;
  },

  updateIngredient: async (conn, id, fields) => {
    const keys = Object.keys(fields);
    if (keys.length === 0) return;
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const sql = `UPDATE ingredients SET ${setClause} WHERE id = ?`;
    await conn.query(sql, [...Object.values(fields), id]);
  },

  deleteIngredient: async (conn, id) => {
    await conn.query(`DELETE FROM ingredients WHERE id = ?`, [id]);
  },

  usageCounts: async (conn, id) => {
    const [recipes] = await conn.query(
      `SELECT COUNT(*) as cnt FROM menu_item_ingredients WHERE ingredient_id = ?`,
      [id],
    );
    const [purchases] = await conn
      .query(
        `SELECT COUNT(*) as cnt FROM purchase_order_items WHERE ingredient_id = ?`,
        [id],
      )
      .catch(() => [[{ cnt: 0 }]]);
    const [orders] = await conn.query(
      `SELECT COUNT(*) as cnt FROM stock_movements WHERE ingredient_id = ? AND movement_type = 'usage'`,
      [id],
    );
    return {
      recipes: recipes[0].cnt,
      purchases: purchases[0].cnt,
      orders_used: orders[0].cnt,
    };
  },

  addStock: async (conn, id, delta) => {
    await conn.query(
      `UPDATE ingredients SET current_stock = current_stock + ? WHERE id = ?`,
      [delta, id],
    );
  },

  insertMovement: async (
    conn,
    { ingredientId, type, quantity, note, employeeId },
  ) => {
    const sql = `
      INSERT INTO stock_movements (ingredient_id, movement_type, quantity, note, created_by)
      VALUES (?, ?, ?, ?, ?)
    `;
    await conn.query(sql, [
      ingredientId,
      type,
      quantity,
      note,
      employeeId || null,
    ]);
  },

  listMovements: async (ingredientId, limit) => {
    const sql = `
      SELECT m.*, u.full_name AS created_by_name
      FROM stock_movements m
      LEFT JOIN employees e ON m.created_by = e.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE m.ingredient_id = ?
      ORDER BY m.created_at DESC LIMIT ?
    `;
    const [rows] = await db.query(sql, [ingredientId, limit]);
    return rows;
  },

  listDishes: async (restaurantId) => {
    const sql = `
      SELECT d.id, d.name, d.is_available, c.name AS category_name,
             COUNT(mii.ingredient_id) AS ingredient_count
      FROM menu_items d
      LEFT JOIN menu_categories c ON d.category_id = c.id
      LEFT JOIN menu_item_ingredients mii ON d.id = mii.menu_item_id
      WHERE d.restaurant_id = ?
      GROUP BY d.id
      ORDER BY d.name ASC
    `;
    const [rows] = await db.query(sql, [restaurantId]);
    return rows;
  },

  findDish: async (conn, restaurantId, dishId) => {
    const executor = conn || db;
    const [rows] = await executor.query(
      `SELECT * FROM menu_items WHERE restaurant_id = ? AND id = ?`,
      [restaurantId, dishId],
    );
    return rows[0] || null;
  },

  getRecipe: async (dishId) => {
    const sql = `
      SELECT mii.ingredient_id, mii.quantity_required, i.name, i.unit, i.cost_per_unit
      FROM menu_item_ingredients mii
      JOIN ingredients i ON mii.ingredient_id = i.id
      WHERE mii.menu_item_id = ?
    `;
    const [rows] = await db.query(sql, [dishId]);
    return rows;
  },

  findIngredientsByIds: async (conn, restaurantId, ids) => {
    if (!ids.length) return [];
    const [rows] = await conn.query(
      `SELECT id FROM ingredients WHERE restaurant_id = ? AND id IN (?)`,
      [restaurantId, ids],
    );
    return rows;
  },

  replaceRecipe: async (conn, dishId, items) => {
    await conn.query(
      `DELETE FROM menu_item_ingredients WHERE menu_item_id = ?`,
      [dishId],
    );
    if (items.length > 0) {
      const values = items.map((i) => [dishId, i.ingredientId, i.quantity]);
      await conn.query(
        `INSERT INTO menu_item_ingredients (menu_item_id, ingredient_id, quantity_required) VALUES ?`,
        [values],
      );
    }
  },
};

module.exports = inventoryModel;
