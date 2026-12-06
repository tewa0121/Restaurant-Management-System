// backend/models/supplierModel.js
const db = require("../config/database");

const supplierModel = {
  list: async (restaurantId, { search }) => {
    let sql = `
      SELECT s.*, 
             COUNT(i.id) AS ingredient_count
      FROM suppliers s
      LEFT JOIN ingredients i ON s.id = i.supplier_id
      WHERE s.restaurant_id = ?
    `;
    const params = [restaurantId];

    if (search) {
      sql += ` AND (s.name LIKE ? OR s.contact_person LIKE ? OR s.email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` GROUP BY s.id ORDER BY s.name ASC`;
    const [rows] = await db.query(sql, params);
    return rows;
  },

  find: async (conn, restaurantId, id) => {
    const executor = conn || db;
    const sql = `SELECT * FROM suppliers WHERE restaurant_id = ? AND id = ?`;
    const [rows] = await executor.query(sql, [restaurantId, id]);
    return rows[0] || null;
  },

  findByName: async (conn, restaurantId, name) => {
    const executor = conn || db;
    const sql = `SELECT id FROM suppliers WHERE restaurant_id = ? AND LOWER(name) = LOWER(?)`;
    const [rows] = await executor.query(sql, [restaurantId, name]);
    return rows[0] || null;
  },

  create: async (conn, restaurantId, data) => {
    const sql = `
      INSERT INTO suppliers (restaurant_id, name, contact_person, phone, email, address, payment_terms)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [res] = await conn.query(sql, [
      restaurantId,
      data.name,
      data.contactPerson || null,
      data.phone || null,
      data.email || null,
      data.address || null,
      data.paymentTerms || null,
    ]);
    return res.insertId;
  },

  update: async (conn, id, fields) => {
    const keys = Object.keys(fields);
    if (keys.length === 0) return;
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const sql = `UPDATE suppliers SET ${setClause} WHERE id = ?`;
    await conn.query(sql, [...Object.values(fields), id]);
  },

  remove: async (conn, id) => {
    await conn.query(`DELETE FROM suppliers WHERE id = ?`, [id]);
  },
};

module.exports = supplierModel;
