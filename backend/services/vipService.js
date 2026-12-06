// backend/services/vipService.js
// VIP status of a customer. The rule is the same one the order price uses:
// a customer with at least `loyalty_min_orders` orders (default 10, cancelled ones do not count)
// is a VIP and gets `loyalty_percent` (default 10) off automatically.
const userModel = require("../models/userModel");
const orderModel = require("../models/orderModel");
const pricing = require("./pricingService");

// The login (users.id) -> the customer profile (customers.id)
exports.customerIdForUser = async (userId) => {
  const links = await userModel.findLinkedIds(userId);
  return links ? links.customer_id : null;
};

exports.getVipStatusForCustomer = async (customerId, restaurantId) => {
  const rules = pricing.pricingFromSettings(
    await orderModel.getSettings(restaurantId),
  );
  const visits =
    Number(await orderModel.countCustomerOrders(customerId, {})) || 0;
  const required = Math.max(1, rules.loyaltyMinOrders);
  const isVip = visits >= required;
  return {
    visits,
    isVip,
    required,
    remaining: isVip ? 0 : required - visits,
    progressPercent: Math.min(100, Math.floor((visits / required) * 100)),
    discountPercent: rules.loyaltyPercent,
  };
};
