// backend/controllers/purchaseOrderController.js
const purchaseOrders = require("../services/purchaseOrderService");
const handle = require("../utils/handle");
const { actorOf } = handle;

exports.list = handle((req) => purchaseOrders.list(actorOf(req), req.query));
exports.get = handle((req) => purchaseOrders.get(actorOf(req), req.params.id));
exports.create = handle(
  (req) => purchaseOrders.create(actorOf(req), req.body),
  201,
);
exports.setStatus = handle((req) =>
  purchaseOrders.setStatus(actorOf(req), req.params.id, req.body),
);
exports.receive = handle((req) =>
  purchaseOrders.receive(actorOf(req), req.params.id, req.body),
);
