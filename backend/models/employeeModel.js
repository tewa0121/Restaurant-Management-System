// backend/models/employeeModel.js
const db = require("../config/database");

const employeeModel = {
  list: async (restaurantId, { search }) => {
    let sql = `
      SELECT e.*, u.username, u.email, u.full_name, u.phone AS user_phone,
             COALESCE(r.name, 'Staff') AS role_name
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.id
      LEFT JOIN user_roles ur ON u.id = ur.user_id
      LEFT JOIN roles r ON ur.role_id = r.id
      WHERE e.restaurant_id = ?
    `;
    const params = [restaurantId];

    if (search) {
      sql += ` AND (e.first_name LIKE ? OR e.last_name LIKE ? OR u.email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ` ORDER BY e.created_at DESC`;
    const [rows] = await db.query(sql, params);
    return rows;
  },

  find: async (conn, restaurantId, id) => {
    const executor = conn || db;
    const sql = `
      SELECT e.*, u.username, u.email, u.full_name 
      FROM employees e
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.restaurant_id = ? AND e.id = ?
    `;
    const [rows] = await executor.query(sql, [restaurantId, id]);
    return rows[0] || null;
  },

  create: async (conn, restaurantId, data) => {
    // Automatically generate a unique employee code to satisfy database constraints
    const employeeCode =
      data.employeeCode || `EMP-${Date.now().toString().slice(-6)}`;

    const sql = `
      INSERT INTO employees (restaurant_id, user_id, employee_code, first_name, last_name, position, phone, hire_date, salary, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [res] = await conn.query(sql, [
      restaurantId,
      data.userId || null,
      employeeCode,
      data.firstName,
      data.lastName,
      data.position || "Staff",
      data.phone || null,
      data.hireDate || new Date(),
      data.salary || 0.0,
      data.isActive !== undefined ? data.isActive : true,
    ]);
    return res.insertId;
  },

  update: async (conn, id, fields) => {
    const keys = Object.keys(fields);
    if (keys.length === 0) return;
    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const sql = `UPDATE employees SET ${setClause} WHERE id = ?`;
    await conn.query(sql, [...Object.values(fields), id]);
  },

  remove: async (conn, id) => {
    await conn.query(`DELETE FROM employees WHERE id = ?`, [id]);
  },
};

module.exports = employeeModel;
