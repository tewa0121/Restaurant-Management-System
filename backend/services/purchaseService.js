// backend/services/purchaseOrderService.js - LAYER 3: buying from suppliers and receiving the goods.
//   draft --send--> sent --receive (all goods)--> received          draft / sent --cancel--> cancelled
// Receiving adds the goods to the ingredient stock and writes a "purchase" stock movement.
const purchaseOrderModel = require("../models/purchaseOrderModel");
const inventoryModel = require("../models/inventoryModel");
const supplierModel = require("../models/supplierModel");
const inventory = require("./inventoryService");
const { withTransaction } = require("../utils/transaction");
const { httpError } = require("../utils/httpError");

const { contextOf, parseId, toNumber } = inventory;
const round2 = (n) => Math.round(n * 100) / 100;

const toHeader = (r) => ({
  id: r.id,
  number: r.po_number,
  supplierId: r.supplier_id,
  supplierName: r.supplier_name,
  orderDate: r.order_date,
  expectedDelivery: r.expected_delivery || null,
  status: r.status,
  total: Number(r.total_amount),
  itemCount: r.item_count === undefined ? undefined : Number(r.item_count),
  createdAt: r.created_at,
});

const toItem = (i) => ({
  id: i.id,
  ingredientId: i.ingredient_id,
  name: i.name,
  unit: i.unit,
  ordered: Number(i.quantity_ordered),
  received: Number(i.quantity_received),
  remaining: round2(Number(i.quantity_ordered) - Number(i.quantity_received)),
  unitCost: Number(i.unit_cost),
  lineTotal: round2(Number(i.quantity_ordered) * Number(i.unit_cost)),
});

exports.list = async (actor, query = {}) => {
  const ctx = await contextOf(actor);
  const status = query.status ? String(query.status) : null;
  if (status && !["draft", "sent", "received", "cancelled"].includes(status))
    throw httpError(400, "Unknown status.");
  const rows = await purchaseOrderModel.list(
    ctx.restaurantId,
    status,
    Math.min(300, Math.max(1, Number(query.limit) || 100)),
  );
  return rows.map(toHeader);
};

exports.get = async (actor, idRaw) => {
  const ctx = await contextOf(actor);
  const id = parseId(idRaw, "purchase order id");
  const po = await purchaseOrderModel.find(null, ctx.restaurantId, id);
  if (!po) throw httpError(404, "Purchase order not found.");
  const items = (await purchaseOrderModel.items(null, id)).map(toItem);
  return { ...toHeader(po), items };
};

// body: { supplierId, expectedDelivery?, items: [{ ingredientId, quantity, unitCost? }] }
exports.create = async (actor, body = {}) => {
  const ctx = await contextOf(actor);
  const supplierId = parseId(body.supplierId, "supplier");
  if (!Array.isArray(body.items) || body.items.length === 0)
    throw httpError(400, "Add at least one ingredient to the order.");
  if (body.items.length > 100)
    throw httpError(400, "An order can have at most 100 lines.");
  let expectedDelivery = null;
  if (body.expectedDelivery) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(body.expectedDelivery)))
      throw httpError(400, "The delivery date must look like 2026-11-20.");
    expectedDelivery = String(body.expectedDelivery);
  }

  const id = await withTransaction(async (conn) => {
    if (!(await supplierModel.find(conn, ctx.restaurantId, supplierId)))
      throw httpError(400, "The selected supplier does not exist.");

    const merged = new Map();
    for (const raw of body.items) {
      const ingredientId = parseId(raw && raw.ingredientId, "ingredient");
      const quantity = toNumber(raw && raw.quantity, "Quantity", {
        min: 0.01,
        max: 1000000,
      });
      const entry = merged.get(ingredientId) || {
        ingredientId,
        quantity: 0,
        unitCost: raw && raw.unitCost,
      };
      entry.quantity = round2(entry.quantity + quantity);
      merged.set(ingredientId, entry);
    }
    const ingredients = await inventoryModel.findIngredientsByIds(
      conn,
      ctx.restaurantId,
      [...merged.keys()],
    );
    if (ingredients.length !== merged.size)
      throw httpError(400, "One of the ingredients does not exist.");
    const byId = new Map(ingredients.map((i) => [i.id, i]));

    const lines = [...merged.values()].map((l) => ({
      ingredientId: l.ingredientId,
      quantity: l.quantity,
      unitCost:
        l.unitCost === undefined || l.unitCost === null || l.unitCost === ""
          ? Number(byId.get(l.ingredientId).cost_per_unit)
          : toNumber(l.unitCost, "Unit cost", { decimals: 4 }),
    }));
    const total = round2(
      lines.reduce((s, l) => s + l.quantity * l.unitCost, 0),
    );
    const po = await purchaseOrderModel.insert(conn, {
      supplierId,
      expectedDelivery,
      total,
    });
    for (const line of lines)
      await purchaseOrderModel.insertItem(conn, po.id, line);
    return po.id;
  });
  return exports.get(actor, id);
};

// body: { status: "sent" | "cancelled" }
exports.setStatus = async (actor, idRaw, body = {}) => {
  const ctx = await contextOf(actor);
  const id = parseId(idRaw, "purchase order id");
  const next = String(body.status || "");
  if (!["sent", "cancelled"].includes(next))
    throw httpError(400, 'status must be "sent" or "cancelled".');

  await withTransaction(async (conn) => {
    const po = await purchaseOrderModel.find(conn, ctx.restaurantId, id, true);
    if (!po) throw httpError(404, "Purchase order not found.");
    if (next === "sent") {
      if (po.status !== "draft")
        throw httpError(409, `A ${po.status} order cannot be sent.`);
    } else {
      if (!["draft", "sent"].includes(po.status))
        throw httpError(409, `A ${po.status} order cannot be cancelled.`);
      const items = await purchaseOrderModel.items(conn, id);
      if (items.some((i) => Number(i.quantity_received) > 0))
        throw httpError(
          409,
          "Goods were already received on this order, so it cannot be cancelled.",
        );
    }
    await purchaseOrderModel.setStatus(conn, id, next, null);
  });
  return exports.get(actor, id);
};

// body: { items?: [{ itemId, quantity }] }   no items = receive everything that is still missing
exports.receive = async (actor, idRaw, body = {}) => {
  const ctx = await contextOf(actor);
  const id = parseId(idRaw, "purchase order id");

  await withTransaction(async (conn) => {
    const po = await purchaseOrderModel.find(conn, ctx.restaurantId, id, true);
    if (!po) throw httpError(404, "Purchase order not found.");
    if (po.status === "draft")
      throw httpError(409, "Send the order to the supplier first.");
    if (po.status !== "sent")
      throw httpError(409, `A ${po.status} order cannot receive goods.`);

    const items = await purchaseOrderModel.items(conn, id);
    const byId = new Map(items.map((i) => [i.id, i]));

    let wanted;
    if (Array.isArray(body.items) && body.items.length > 0) {
      wanted = new Map();
      for (const raw of body.items) {
        const itemId = parseId(raw && raw.itemId, "order line");
        if (!byId.has(itemId))
          throw httpError(400, "One of the lines is not on this order.");
        wanted.set(
          itemId,
          round2(
            (wanted.get(itemId) || 0) +
              toNumber(raw.quantity, "Quantity received", {
                min: 0.01,
                max: 1000000,
              }),
          ),
        );
      }
    } else {
      wanted = new Map(
        items
          .filter(
            (i) => Number(i.quantity_ordered) > Number(i.quantity_received),
          )
          .map((i) => [
            i.id,
            round2(Number(i.quantity_ordered) - Number(i.quantity_received)),
          ]),
      );
    }
    if (wanted.size === 0)
      throw httpError(409, "There is nothing left to receive.");

    // lock the ingredients in id order so two deliveries never deadlock
    const lines = [...wanted.entries()]
      .map(([itemId, quantity]) => ({ item: byId.get(itemId), quantity }))
      .sort((a, b) => a.item.ingredient_id - b.item.ingredient_id);
    for (const { item, quantity } of lines) {
      const remaining = round2(
        Number(item.quantity_ordered) - Number(item.quantity_received),
      );
      if (quantity > remaining + 1e-9)
        throw httpError(
          409,
          `${item.name}: only ${remaining} ${item.unit} is still expected.`,
        );
      await inventoryModel.findIngredient(
        conn,
        ctx.restaurantId,
        item.ingredient_id,
        true,
      );
      await inventoryModel.addStock(conn, item.ingredient_id, quantity);
      await inventoryModel.updateIngredient(conn, item.ingredient_id, {
        cost_per_unit: Number(item.unit_cost),
      }); // latest price
      await inventoryModel.insertMovement(conn, {
        ingredientId: item.ingredient_id,
        type: "purchase",
        quantity,
        reference: po.po_number,
        note: `Received from ${po.supplier_name}`,
        employeeId: ctx.employeeId,
      });
      await purchaseOrderModel.setReceived(
        conn,
        item.id,
        round2(Number(item.quantity_received) + quantity),
      );
    }

    const fresh = await purchaseOrderModel.items(conn, id);
    if (
      fresh.every(
        (i) => Number(i.quantity_received) >= Number(i.quantity_ordered) - 1e-9,
      )
    ) {
      await purchaseOrderModel.setStatus(conn, id, "received", ctx.employeeId);
    }
  });
  return exports.get(actor, id);
};
