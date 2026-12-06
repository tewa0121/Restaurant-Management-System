async function insertUserNotification(db, { userId, title, message, type = 'system' }) {
  if (!userId) return;
  const allowedTypes = new Set(['order', 'reservation', 'inventory', 'payment', 'system']);
  const safeType = allowedTypes.has(type) ? type : 'system';

  await db.query(
    `INSERT INTO notifications (user_id, title, message, type)
     VALUES (?, ?, ?, ?)`,
    [userId, String(title).slice(0, 100), String(message), safeType]
  );
}

// Example: notify all users with a given role (e.g. 'admin', 'kitchen', 'cashier', 'manager', 'waiter')
async function insertRoleNotifications(db, { role, title, message, type = 'order' }) {
  const [users] = await db.query(
    `SELECT id FROM users WHERE LOWER(role) = LOWER(?)`,
    [role]
  );
  for (const u of users) {
    await insertUserNotification(db, { userId: u.id, title, message, type });
  }
}

module.exports = { insertUserNotification, insertRoleNotifications };