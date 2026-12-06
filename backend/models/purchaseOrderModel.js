// backend/models/purchaseOrderModel.js - LAYER 4: SQL for purchase orders (what we buy from suppliers).
const db = require("../config/database");

exports.insert = async (conn, { supplierId, expectedDelivery, total }) => {
  // the real number needs the id, so a unique temporary number is used first
  const temp = `TMP-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
  const [result] = await conn.execute(
    `INSERT INTO purchase_orders (supplier_id, po_number, order_date, expected_delivery, status, total_amount)
     VALUES (?, ?, CURDATE(), ?, 'draft', ?)`,
    [supplierId, temp, expectedDelivery, total],
  );
  const id = result.insertId;
  const number = `PO-${1000 + id}`;
  await conn.execute("UPDATE purchase_orders SET po_number = ? WHERE id = ?", [
    number,
    id,
  ]);
  return { id, number };
};

exports.insertItem = async (conn, poId, item) => {
  await conn.execute(
    "INSERT INTO purchase_order_items (purchase_order_id, ingredient_id, quantity_ordered, unit_cost) VALUES (?, ?, ?, ?)",
    [poId, item.ingredientId, item.quantity, item.unitCost],
  );
};

exports.list = async (restaurantId, status, limit) => {
  const params = [restaurantId];
  let where = "";
  if (status) {
    where = " AND po.status = ?";
    params.push(status);
  }
  const [rows] = await db.execute(
    `SELECT po.id, po.po_number, po.order_date, po.expected_delivery, po.status, po.total_amount, po.created_at,
            s.id AS supplier_id, s.name AS supplier_name,
            (SELECT COUNT(*) FROM purchase_order_items poi WHERE poi.purchase_order_id = po.id) AS item_count
     FROM purchase_orders po JOIN suppliers s ON s.id = po.supplier_id
     WHERE s.restaurant_id = ?${where}
     ORDER BY po.id DESC LIMIT ${Number(limit)}`,
    params,
  );
  return rows;
};

exports.find = async (conn, restaurantId, id, lock) => {
  const [rows] = await (conn || db).execute(
    `SELECT po.id, po.po_number, po.order_date, po.expected_delivery, po.status, po.total_amount, po.created_at,
            s.id AS supplier_id, s.name AS supplier_name
     FROM purchase_orders po JOIN suppliers s ON s.id = po.supplier_id
     WHERE po.id = ? AND s.restaurant_id = ?${lock ? " FOR UPDATE" : ""}`,
    [id, restaurantId],
  );
  return rows[0] || null;
};

exports.items = async (conn, poId) => {
  const [rows] = await (conn || db).execute(
    `SELECT poi.id, poi.ingredient_id, poi.quantity_ordered, poi.quantity_received, poi.unit_cost, i.name, i.unit
     FROM purchase_order_items poi JOIN ingredients i ON i.id = poi.ingredient_id
     WHERE poi.purchase_order_id = ? ORDER BY poi.id`,
    [poId],
  );
  return rows;
};

exports.setStatus = async (conn, id, status, employeeId) => {
  await conn.execute(
    "UPDATE purchase_orders SET status = ?, received_by = COALESCE(?, received_by) WHERE id = ?",
    [status, status === "received" ? employeeId : null, id],
  );
};

exports.setReceived = async (conn, itemId, quantityReceived) => {
  await conn.execute(
    "UPDATE purchase_order_items SET quantity_received = ? WHERE id = ?",
    [quantityReceived, itemId],
  );
};

exports.supplierOpenOrders = async (restaurantId) => {
  const [rows] = await db.execute(
    `SELECT poi.ingredient_id, SUM(poi.quantity_ordered - poi.quantity_received) AS on_order
     FROM purchase_order_items poi
     JOIN purchase_orders po ON po.id = poi.purchase_order_id
     JOIN suppliers s ON s.id = po.supplier_id
     WHERE s.restaurant_id = ? AND po.status IN ('draft', 'sent')
     GROUP BY poi.ingredient_id`,
    [restaurantId],
  );
  return rows;
};
