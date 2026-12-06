const db = require("../config/database");

function mapOrderStatus(status) {
  if (status === "on_the_way" || status === "delayed") return "ready";
  return status;
}

const DeliveryModel = {
  async findAll(filters = {}) {
    const { search, status, date } = filters;
    const conditions = [];
    const params = [];

    if (status && status !== "all") {
      if (status === "delivered") {
        conditions.push("do.actual_delivered_at IS NOT NULL");
      } else {
        conditions.push("o.status = ?");
        params.push(mapOrderStatus(String(status).trim()));
      }
    }

    if (date) {
      conditions.push("DATE(do.actual_delivered_at) = ?");
      params.push(String(date).slice(0, 10));
    }

    if (search && String(search).trim()) {
      const term = `%${String(search).trim()}%`;
      conditions.push(
        "(o.order_number LIKE ? OR do.delivery_address LIKE ? OR do.delivery_contact_phone LIKE ? OR do.delivery_instructions LIKE ? OR CAST(do.order_id AS CHAR) LIKE ?)",
      );
      params.push(term, term, term, term, term);
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await db.query(
      `SELECT
        do.order_id AS id,
        do.order_id,
        o.order_number,
        do.assigned_driver_id AS rider_id,
        CASE
          WHEN do.assigned_driver_id IS NOT NULL
          THEN CONCAT('Driver #', do.assigned_driver_id)
          ELSE NULL
        END AS rider_name,
        do.delivery_address,
        do.delivery_contact_phone,
        do.delivery_instructions,
        do.estimated_time AS eta_minutes,
        do.actual_delivered_at,
        do.delivery_fee,
        do.delivery_fee AS amount,
        CASE
          WHEN do.actual_delivered_at IS NOT NULL THEN 'delivered'
          WHEN o.status = 'cancelled' THEN 'cancelled'
          WHEN o.status = 'ready' THEN 'on_the_way'
          ELSE COALESCE(o.status, 'pending')
        END AS status
       FROM delivery_orders do
       LEFT JOIN orders o ON o.id = do.order_id
       ${whereSql}
       ORDER BY do.order_id DESC`,
      params,
    );

    return rows;
  },

  async findById(orderId) {
    const [rows] = await db.query(
      `SELECT
        do.order_id AS id,
        do.order_id,
        o.order_number,
        do.assigned_driver_id AS rider_id,
        CASE
          WHEN do.assigned_driver_id IS NOT NULL
          THEN CONCAT('Driver #', do.assigned_driver_id)
          ELSE NULL
        END AS rider_name,
        do.delivery_address,
        do.delivery_contact_phone,
        do.delivery_instructions,
        do.estimated_time AS eta_minutes,
        do.actual_delivered_at,
        do.delivery_fee,
        do.delivery_fee AS amount,
        CASE
          WHEN do.actual_delivered_at IS NOT NULL THEN 'delivered'
          WHEN o.status = 'cancelled' THEN 'cancelled'
          WHEN o.status = 'ready' THEN 'on_the_way'
          ELSE COALESCE(o.status, 'pending')
        END AS status
       FROM delivery_orders do
       LEFT JOIN orders o ON o.id = do.order_id
       WHERE do.order_id = ?`,
      [orderId],
    );

    return rows[0] || null;
  },

  async create(data) {
    const orderId = Number(data.order_id);
    const actualDeliveredAt =
      data.status === "delivered"
        ? data.actual_delivered_at || new Date()
        : null;

    await db.query(
      `INSERT INTO delivery_orders (
        order_id,
        delivery_address,
        delivery_contact_phone,
        delivery_instructions,
        assigned_driver_id,
        estimated_time,
        actual_delivered_at,
        delivery_fee
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        String(data.delivery_address).trim(),
        String(data.delivery_contact_phone).trim(),
        data.delivery_instructions
          ? String(data.delivery_instructions).trim()
          : null,
        data.assigned_driver_id ? Number(data.assigned_driver_id) : null,
        data.estimated_time !== undefined && data.estimated_time !== ""
          ? Number(data.estimated_time)
          : null,
        actualDeliveredAt,
        data.delivery_fee !== undefined && data.delivery_fee !== ""
          ? Number(data.delivery_fee)
          : 0.0,
      ],
    );

    if (data.status) {
      await db.query("UPDATE orders SET status = ? WHERE id = ?", [
        mapOrderStatus(data.status),
        orderId,
      ]);
    }

    return this.findById(orderId);
  },

  async updateById(orderId, data) {
    const existing = await this.findById(orderId);
    if (!existing) return null;

    const nextStatus = data.status || existing.status;
    const actualDeliveredAt =
      data.actual_delivered_at !== undefined
        ? data.actual_delivered_at
        : nextStatus === "delivered"
          ? existing.actual_delivered_at || new Date()
          : null;

    await db.query(
      `UPDATE delivery_orders SET
        delivery_address = ?,
        delivery_contact_phone = ?,
        delivery_instructions = ?,
        assigned_driver_id = ?,
        estimated_time = ?,
        actual_delivered_at = ?,
        delivery_fee = ?
       WHERE order_id = ?`,
      [
        data.delivery_address !== undefined
          ? String(data.delivery_address).trim()
          : existing.delivery_address,
        data.delivery_contact_phone !== undefined
          ? String(data.delivery_contact_phone).trim()
          : existing.delivery_contact_phone,
        data.delivery_instructions !== undefined
          ? data.delivery_instructions
            ? String(data.delivery_instructions).trim()
            : null
          : existing.delivery_instructions,
        data.assigned_driver_id !== undefined
          ? data.assigned_driver_id
            ? Number(data.assigned_driver_id)
            : null
          : existing.rider_id,
        data.estimated_time !== undefined && data.estimated_time !== ""
          ? Number(data.estimated_time)
          : existing.eta_minutes,
        actualDeliveredAt,
        data.delivery_fee !== undefined && data.delivery_fee !== ""
          ? Number(data.delivery_fee)
          : existing.delivery_fee,
        orderId,
      ],
    );

    if (data.status) {
      await db.query("UPDATE orders SET status = ? WHERE id = ?", [
        mapOrderStatus(data.status),
        orderId,
      ]);
    }

    return this.findById(orderId);
  },

  async deleteById(orderId) {
    const [result] = await db.query(
      "DELETE FROM delivery_orders WHERE order_id = ?",
      [orderId],
    );
    return result.affectedRows > 0;
  },
};

module.exports = DeliveryModel;
