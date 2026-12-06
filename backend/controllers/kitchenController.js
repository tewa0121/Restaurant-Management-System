
// const kitchenService = require("../services/kitchenService");
// const { sendError } = require("../utils/httpError");

// const restaurantOf = (req) => (req.user && req.user.restaurant_id) || 1;

// const handler = (fn) => async (req, res, next) => {
//   try {
//     return res.status(200).json({ success: true, data: await fn(req) });
//   } catch (err) {
//     if (err && err.status) return sendError(err, res, next);
//     // An unexpected error (for example a missing table or column): print it in the
//     // server terminal and, while developing, also show the reason on the page.
//     console.error(`[kitchen] ${req.method} ${req.originalUrl} failed:`, err);
//     const reason = err && (err.sqlMessage || err.message);
//     return res.status(500).json({
//       success: false,
//       message:
//         process.env.NODE_ENV === "production"
//           ? "Kitchen data could not be loaded."
//           : `Kitchen error: ${reason}`,
//     });
//   }
// };

// exports.queue = handler((req) => kitchenService.queue(restaurantOf(req), req.query));
// exports.stats = handler((req) => kitchenService.stats(restaurantOf(req)));
// exports.ingredients = handler((req) => kitchenService.ingredients(restaurantOf(req), false));
// exports.stockAlerts = handler((req) => kitchenService.ingredients(restaurantOf(req), true));
// exports.performance = handler((req) =>
//   kitchenService.performance(restaurantOf(req), req.query.days),
// );



// ============================================================================
// controllers/kitchenController.js   -  LAYER 2: HTTP in, HTTP out (no SQL, no rules)
// ============================================================================
const kitchen = require("../services/kitchenService");
const { sendError } = require("../utils/httpError");

const actorOf = (req) => ({
  userId: req.user.id,
  role: req.user.role,
  restaurantId: req.user.restaurant_id || 1,
});

// one service call: ok -> JSON, error -> the same JSON shape every other module uses
const handle = (status, work) => async (req, res, next) => {
  try {
    return res.status(status).json({ success: true, ...(await work(actorOf(req), req)) });
  } catch (err) {
    return sendError(err, res, next);
  }
};

exports.stats = handle(200, async (a, req) => ({ data: await kitchen.stats(a, req.query) }));
exports.report = handle(200, async (a, req) => ({ data: await kitchen.report(a, req.query) }));
exports.getSettings = handle(200, async (a) => ({ data: await kitchen.getSettings(a) }));
exports.updateSettings = handle(200, async (a, req) => ({ data: await kitchen.updateSettings(a, req.body) }));
