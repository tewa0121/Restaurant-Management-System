const vipService = require("../services/vipService");
const { sendError } = require("../utils/httpError");

const restaurantOf = (req) => (req.user && req.user.restaurant_id) || 1;

// GET /api/vip/me : the logged-in customer's VIP progress.
// The code is only revealed once the customer has earned it.
exports.getMine = async (req, res, next) => {
  try {
    const customerId = await vipService.customerIdForUser(req.user.id);
    if (!customerId) {
      return res.status(404).json({
        success: false,
        message: "No customer profile found for this account.",
      });
    }
    const status = await vipService.getVipStatusForCustomer(
      customerId,
      restaurantOf(req),
    );
    return res.status(200).json({
      success: true,
      data: {
        ...status, // visits, isVip, required, remaining, progressPercent, discountPercent
        code: null, // the VIP discount is applied automatically at checkout
      },
    });
  } catch (err) {
    return sendError(err, res, next);
  }
};
