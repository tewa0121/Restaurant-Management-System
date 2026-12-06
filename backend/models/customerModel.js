// backend/models/customerModel.js
const db = require("../config/database");

const customerModel = {
  list: async (restaurantId, { search }) => {
    // Note: customers table schema doesn't have restaurant_id directly unless added,
    // or we can select all / join with users if needed. Let's select all or filter by search.
    let sql = `SELECT * FROM customers WHERE 1=1`;
    const params = [];

    if (search) {
      sql += ` AND (first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` ORDER BY registered_at DESC`;
    const [rows] = await db.query(sql, params);
    return rows;
  },

  find: async (conn, id) => {
    const executor = conn || db;
    const [rows] = await executor.query(
      `SELECT * FROM customers WHERE id = ?`,
      [id],
    );
    return rows[0] || null;
  },

  create: async (conn, data) => {
    const sql = `
      INSERT INTO customers (first_name, last_name, email, phone, loyalty_points, total_orders, total_spent, is_vip)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [res] = await conn.query(sql, [
      data.firstName,
      data.lastName,
      data.email || null,
      data.phone,
      data.loyaltyPoints || 0,
      data.totalOrders || 0,
      data.totalSpent || 0.0,
      data.isVip ? 1 : 0,
    ]);
    return res.insertId;
  },

  update: async (conn, id, fields) => {
    const keys = Object.keys(fields);
    if (keys.length === 0) return;
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const sql = `UPDATE customers SET ${setClause} WHERE id = ?`;
    await conn.query(sql, [...Object.values(fields), id]);
  },

  remove: async (conn, id) => {
    const executor = conn || db;
    await executor.query(`DELETE FROM customers WHERE id = ?`, [id]);
  },
};

module.exports = customerModel;
