


// // backend/services/userService.js
// const db = require("../config/database");
// const bcrypt = require("bcryptjs");

// const UserService = {
//   getAllUsers: async () => {
//     const query = `
//       SELECT 
//         u.id, 
//         u.username, 
//         u.email, 
//         u.full_name, 
//         u.phone, 
//         u.is_active AS active, 
//         u.created_at,
//         COALESCE(r.name, 'Staff') AS role,
//         r.id AS role_id
//       FROM users u
//       LEFT JOIN user_roles ur ON u.id = ur.user_id
//       LEFT JOIN roles r ON ur.role_id = r.id
//       ORDER BY u.id DESC
//     `;
//     const [rows] = await db.query(query);
//     return rows;
//   },

//   createUser: async (userData) => {
//     const { username, email, password, full_name, phone, role_id } = userData;
//     const passwordHash = password ? await bcrypt.hash(password, 10) : null;

//     const connection = await db.getConnection();
//     try {
//       await connection.beginTransaction();

//       const [userResult] = await connection.query(
//         `INSERT INTO users (username, email, password_hash, full_name, phone, is_active) VALUES (?, ?, ?, ?, ?, 1)`,
//         [username, email, passwordHash, full_name, phone || null],
//       );
//       const userId = userResult.insertId;

//       if (role_id) {
//         await connection.query(
//           `INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`,
//           [userId, role_id],
//         );
//       }

//       await connection.commit();
//       return userId;
//     } catch (err) {
//       await connection.rollback();
//       throw err;
//     } finally {
//       connection.release();
//     }
//   },

//   updateUser: async (id, userData) => {
//     const {
//       username,
//       email,
//       full_name,
//       first_name,
//       last_name,
//       phone,
//       role_id,
//       is_active,
//     } = userData || {};

//     const targetId =
//       userData?.userId ||
//       userData?.user_id ||
//       (id && id !== "profile" ? id : null);

//     if (!targetId) {
//       throw new Error("User not found");
//     }

//     let resolvedFirst = first_name;
//     let resolvedLast = last_name;
//     let resolvedFullName = full_name;

//     if (typeof resolvedFullName === "string" && resolvedFullName.trim()) {
//       const parts = resolvedFullName.trim().split(/\s+/);
//       if (!resolvedFirst) resolvedFirst = parts[0];
//       if (!resolvedLast) resolvedLast = parts.slice(1).join(" ") || parts[0];
//     } else if (resolvedFirst || resolvedLast) {
//       resolvedFullName = [resolvedFirst, resolvedLast].filter(Boolean).join(" ");
//     }

//     const connection = await db.getConnection();
//     try {
//       await connection.beginTransaction();

//       const [currentUserRows] = await connection.query(
//         `SELECT id, username, email, full_name, phone, is_active FROM users WHERE id = ?`,
//         [targetId],
//       );

//       const [customerRows] = await connection.query(
//         `SELECT id, user_id, first_name, last_name, email, phone
//          FROM customers
//          WHERE user_id = ? OR id = ?
//          LIMIT 1`,
//         [targetId, targetId],
//       );

//       if (!currentUserRows.length && !customerRows.length) {
//         throw new Error("User not found");
//       }

//       if (currentUserRows.length) {
//         const currentUser = currentUserRows[0];
//         const nextUsername = username ?? currentUser.username;
//         const nextEmail = email ?? currentUser.email;
//         const nextFullName = resolvedFullName ?? currentUser.full_name;
//         const nextPhone = phone !== undefined ? phone : currentUser.phone;
//         const activeStatus =
//           is_active !== undefined
//             ? is_active
//               ? 1
//               : 0
//             : currentUser.is_active;

//         await connection.query(
//           `UPDATE users SET username = ?, email = ?, full_name = ?, phone = ?, is_active = ? WHERE id = ?`,
//           [
//             nextUsername,
//             nextEmail,
//             nextFullName,
//             nextPhone || null,
//             activeStatus,
//             currentUser.id,
//           ],
//         );

//         if (role_id !== undefined && role_id !== "") {
//           await connection.query(`DELETE FROM user_roles WHERE user_id = ?`, [
//             currentUser.id,
//           ]);
//           if (role_id) {
//             await connection.query(
//               `INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`,
//               [currentUser.id, role_id],
//             );
//           }
//         }
//       }

//       if (customerRows.length) {
//         const cust = customerRows[0];
//         const nextFirst = resolvedFirst ?? cust.first_name;
//         const nextLast = resolvedLast ?? cust.last_name;
//         const nextCustEmail = email ?? cust.email;
//         const nextCustPhone = phone ?? cust.phone;

//         await connection.query(
//           `UPDATE customers
//            SET first_name = ?, last_name = ?, email = ?, phone = ?
//            WHERE id = ?`,
//           [nextFirst, nextLast, nextCustEmail, nextCustPhone, cust.id],
//         );
//       } else if (currentUserRows.length) {
//         const u = currentUserRows[0];
//         const parts = (
//           resolvedFullName ||
//           u.full_name ||
//           u.username ||
//           "Customer"
//         )
//           .trim()
//           .split(/\s+/);
//         const insertFirst = resolvedFirst || parts[0] || "Customer";
//         const insertLast = resolvedLast || parts.slice(1).join(" ") || "User";
//         const insertPhone = phone || u.phone || "";

//         if (insertPhone) {
//           await connection.query(
//             `INSERT INTO customers (user_id, first_name, last_name, email, phone)
//              VALUES (?, ?, ?, ?, ?)
//              ON DUPLICATE KEY UPDATE
//                first_name = VALUES(first_name),
//                last_name  = VALUES(last_name),
//                email      = COALESCE(VALUES(email), email),
//                phone      = VALUES(phone)`,
//             [
//               u.id,
//               insertFirst,
//               insertLast,
//               email ?? u.email ?? null,
//               insertPhone,
//             ],
//           );
//         }
//       }

//       await connection.commit();
//       return true;
//     } catch (err) {
//       await connection.rollback();
//       throw err;
//     } finally {
//       connection.release();
//     }
//   },

//   toggleStatus: async (id) => {
//     const [user] = await db.query(`SELECT is_active FROM users WHERE id = ?`, [
//       id,
//     ]);
//     if (!user.length) throw new Error("User not found");
//     const newStatus = user[0].is_active ? 0 : 1;

//     await db.query(`UPDATE users SET is_active = ? WHERE id = ?`, [
//       newStatus,
//       id,
//     ]);
//     return newStatus;
//   },

//   deleteUser: async (id) => {
//     const [result] = await db.query(`DELETE FROM users WHERE id = ?`, [id]);
//     return result.affectedRows > 0;
//   },
// };

// module.exports = UserService;






const db = require("../config/database");
const bcrypt = require("bcryptjs");

const USER_SELECT_BASE = `
  SELECT
    u.id,
    u.username,
    u.email,
    u.full_name,
    u.phone,
    u.is_active AS active,
    u.is_active,
    u.created_at,
    COALESCE(r.name, 'Staff') AS role,
    r.id AS role_id
  FROM users u
  LEFT JOIN user_roles ur ON u.id = ur.user_id
  LEFT JOIN roles r ON ur.role_id = r.id
`;

const UserService = {
  getAllUsers: async () => {
    const query = `
      ${USER_SELECT_BASE}
      ORDER BY u.id DESC
    `;
    const [rows] = await db.query(query);
    return rows;
  },

  getUserById: async (id) => {
    if (!id) return null;
    const query = `
      ${USER_SELECT_BASE}
      WHERE u.id = ?
      LIMIT 1
    `;
    const [rows] = await db.query(query, [id]);
    if (rows.length) return rows[0];

    // Fallback if a customer record exists without a linked users row
    const [custRows] = await db.query(
      `SELECT id, user_id, first_name, last_name, email, phone
       FROM customers
       WHERE id = ? OR user_id = ?
       LIMIT 1`,
      [id, id],
    );
    if (!custRows.length) return null;

    const c = custRows[0];
    return {
      id: c.user_id || c.id,
      customer_id: c.id,
      username: (c.email || `customer_${c.id}`).split("@")[0],
      email: c.email || "",
      full_name: [c.first_name, c.last_name].filter(Boolean).join(" ").trim(),
      first_name: c.first_name || "",
      last_name: c.last_name || "",
      phone: c.phone || "",
      active: 1,
      is_active: 1,
      role: "customer",
    };
  },

  createUser: async (userData) => {
    const { username, email, password, full_name, phone, role_id } = userData;
    const passwordHash = password ? await bcrypt.hash(password, 10) : null;

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const [userResult] = await connection.query(
        `INSERT INTO users (username, email, password_hash, full_name, phone, is_active) VALUES (?, ?, ?, ?, ?, 1)`,
        [username, email, passwordHash, full_name, phone || null],
      );
      const userId = userResult.insertId;

      if (role_id) {
        await connection.query(
          `INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`,
          [userId, role_id],
        );
      }

      await connection.commit();
      return userId;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  updateUser: async (id, userData) => {
    const {
      username,
      email,
      full_name,
      first_name,
      last_name,
      phone,
      role_id,
      is_active,
    } = userData || {};

    const targetId =
      userData?.userId ||
      userData?.user_id ||
      (id && id !== "profile" ? id : null);

    if (!targetId) {
      throw new Error("User not found");
    }

    let resolvedFirst = first_name;
    let resolvedLast = last_name;
    let resolvedFullName = full_name;

    if (typeof resolvedFullName === "string" && resolvedFullName.trim()) {
      const parts = resolvedFullName.trim().split(/\s+/);
      if (!resolvedFirst) resolvedFirst = parts[0];
      if (!resolvedLast) resolvedLast = parts.slice(1).join(" ") || parts[0];
    } else if (resolvedFirst || resolvedLast) {
      resolvedFullName = [resolvedFirst, resolvedLast].filter(Boolean).join(" ");
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const [currentUserRows] = await connection.query(
        `SELECT id, username, email, full_name, phone, is_active FROM users WHERE id = ?`,
        [targetId],
      );

      const [customerRows] = await connection.query(
        `SELECT id, user_id, first_name, last_name, email, phone
         FROM customers
         WHERE user_id = ? OR id = ?
         LIMIT 1`,
        [targetId, targetId],
      );

      if (!currentUserRows.length && !customerRows.length) {
        throw new Error("User not found");
      }

      if (currentUserRows.length) {
        const currentUser = currentUserRows[0];
        const nextUsername = username ?? currentUser.username;
        const nextEmail = email ?? currentUser.email;
        const nextFullName = resolvedFullName ?? currentUser.full_name;
        const nextPhone = phone !== undefined ? phone : currentUser.phone;
        const activeStatus =
          is_active !== undefined
            ? is_active
              ? 1
              : 0
            : currentUser.is_active;

        await connection.query(
          `UPDATE users SET username = ?, email = ?, full_name = ?, phone = ?, is_active = ? WHERE id = ?`,
          [
            nextUsername,
            nextEmail,
            nextFullName,
            nextPhone || null,
            activeStatus,
            currentUser.id,
          ],
        );

        if (role_id !== undefined && role_id !== "") {
          await connection.query(`DELETE FROM user_roles WHERE user_id = ?`, [
            currentUser.id,
          ]);
          if (role_id) {
            await connection.query(
              `INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)`,
              [currentUser.id, role_id],
            );
          }
        }
      }

      if (customerRows.length) {
        const cust = customerRows[0];
        const nextFirst = resolvedFirst ?? cust.first_name;
        const nextLast = resolvedLast ?? cust.last_name;
        const nextCustEmail = email ?? cust.email;
        const nextCustPhone = phone !== undefined ? phone : cust.phone;

        await connection.query(
          `UPDATE customers
           SET first_name = ?, last_name = ?, email = ?, phone = ?
           WHERE id = ?`,
          [nextFirst, nextLast, nextCustEmail, nextCustPhone || "", cust.id],
        );
      } else if (currentUserRows.length) {
        const u = currentUserRows[0];
        const parts = (
          resolvedFullName ||
          u.full_name ||
          u.username ||
          "Customer"
        )
          .trim()
          .split(/\s+/);
        const insertFirst = resolvedFirst || parts[0] || "Customer";
        const insertLast = resolvedLast || parts.slice(1).join(" ") || "User";
        const insertPhone = phone !== undefined ? phone : u.phone || "";

        await connection.query(
          `INSERT INTO customers (user_id, first_name, last_name, email, phone)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             first_name = VALUES(first_name),
             last_name  = VALUES(last_name),
             email      = COALESCE(VALUES(email), email),
             phone      = VALUES(phone)`,
          [
            u.id,
            insertFirst,
            insertLast,
            email ?? u.email ?? null,
            insertPhone || "",
          ],
        );
      }

      await connection.commit();
      return true;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  },

  toggleStatus: async (id) => {
    const [user] = await db.query(`SELECT is_active FROM users WHERE id = ?`, [
      id,
    ]);
    if (!user.length) throw new Error("User not found");
    const newStatus = user[0].is_active ? 0 : 1;

    await db.query(`UPDATE users SET is_active = ? WHERE id = ?`, [
      newStatus,
      id,
    ]);
    return newStatus;
  },

  deleteUser: async (id) => {
    const [result] = await db.query(`DELETE FROM users WHERE id = ?`, [id]);
    return result.affectedRows > 0;
  },
};

module.exports = UserService;