// backend/models/userModel.js
const db = require("../config/database");

const userModel = {
  findUserByEmail: async (email) => {
    const [rows] = await db.query(
      `SELECT u.*, r.name AS role 
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE u.email = ? LIMIT 1`,
      [email],
    );
    return rows[0] || null;
  },

  findUserById: async (id) => {
    const [rows] = await db.query(
      `SELECT u.*, r.name AS role 
       FROM users u
       LEFT JOIN user_roles ur ON u.id = ur.user_id
       LEFT JOIN roles r ON ur.role_id = r.id
       WHERE u.id = ? LIMIT 1`,
      [id],
    );
    return rows[0] || null;
  },

  updateLastLogin: async (id) => {
    await db.query(
      `UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [id],
    );
  },

  findLinkedIds: async (userId) => {
    const [empRows] = await db.query(
      `SELECT id AS employee_id, restaurant_id FROM employees WHERE user_id = ? LIMIT 1`,
      [userId],
    );

    const [custRows] = await db.query(
      `SELECT id AS customer_id FROM customers WHERE user_id = ? LIMIT 1`,
      [userId],
    );

    return {
      employee_id: empRows[0]?.employee_id || null,
      customer_id: custRows[0]?.customer_id || null,
      restaurant_id: empRows[0]?.restaurant_id || 1,
    };
  },
};
module.exports = userModel;
exports.findLinkedIds = userModel.findLinkedIds;
