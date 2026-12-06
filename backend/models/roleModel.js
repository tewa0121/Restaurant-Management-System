// backend/models/roleModel.js
const db = require("../config/database");

const RoleModel = {
  findAll: async () => {
    const query = `
      SELECT id, name, description 
      FROM roles 
      ORDER BY 
        CASE name
          WHEN 'Admin'    THEN 1
          WHEN 'Manager'  THEN 2
          WHEN 'Cashier'  THEN 3
          WHEN 'Waiter'   THEN 4
          WHEN 'Kitchen'  THEN 5
          WHEN 'Customer' THEN 6
          ELSE 99
        END ASC
    `;
    const [rows] = await db.query(query);
    return rows;
  },

  findById: async (id) => {
    const query = `SELECT id, name, description FROM roles WHERE id = ?`;
    const [rows] = await db.query(query, [id]);
    return rows[0] || null;
  },
};

module.exports = RoleModel;
