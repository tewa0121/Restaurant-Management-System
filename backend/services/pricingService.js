// // ============================================================================
// // services/pricingService.js   -  HOW THE MONEY IS CALCULATED (server side only)
// // ----------------------------------------------------------------------------
// // The browser can show an estimate, but it can NEVER decide the real price:
// // anyone can edit prices in the browser's developer tools. So the server reads
// // the prices from the database and calculates everything here.
// //
// // The order of the calculation:
// //     subtotal  = sum of (database price x quantity)
// //     discount  = promo code OR loyalty discount (never both)
// //     taxable   = subtotal - discount
// //     tax       = taxable x tax rate
// //     delivery  = delivery fee (delivery orders only)
// //     total     = taxable + tax + delivery
// //
// // All maths is done in CENTS (whole numbers) to avoid decimal errors.
// // ============================================================================
// const orderModel = require("../models/orderModel");
// const { httpError } = require("../utils/httpError");

// const toCents = (value) => Math.round(Number(value) * 100);
// const fromCents = (cents) => Math.round(cents) / 100;
// exports.toCents = toCents;
// exports.fromCents = fromCents;

// const num = (value, fallback) =>
//   value !== undefined &&
//   value !== null &&
//   value !== "" &&
//   Number.isFinite(Number(value))
//     ? Number(value)
//     : fallback;

// // Reads the numbers from the restaurant_settings table (with safe defaults)
// exports.pricingFromSettings = (settings) => ({
//   taxRate: num(settings.tax_rate, 15), // percent
//   deliveryFeeCents: toCents(num(settings.delivery_fee, 0)),
//   currency: settings.currency || "ETB",
//   loyaltyMinOrders: Math.round(num(settings.loyalty_min_orders, 10)),
//   loyaltyPercent: num(settings.loyalty_percent, 10),
// });

// exports.computeTotals = ({
//   subtotalCents,
//   discountCents,
//   taxRate,
//   deliveryFeeCents,
//   orderType,
// }) => {
//   const taxableCents = Math.max(0, subtotalCents - discountCents);
//   const taxCents = Math.round((taxableCents * taxRate) / 100);
//   const feeCents = orderType === "delivery" ? deliveryFeeCents : 0;
//   return {
//     subtotalCents,
//     discountCents,
//     taxCents,
//     deliveryFeeCents: feeCents,
//     totalCents: taxableCents + taxCents + feeCents,
//   };
// };

// // How many orders (not cancelled) does the customer have, and do they earn the VIP / loyalty discount?
// exports.loyaltyStatus = async (customerId, pricing, conn) => {
//   if (!customerId)
//     return {
//       eligible: false,
//       completedOrders: 0,
//       required: pricing.loyaltyMinOrders,
//       percent: pricing.loyaltyPercent,
//     };
//   const completed = await orderModel.countCustomerOrders(
//     customerId,
//     {}, // every order that was not cancelled counts
//     conn,
//   );
//   return {
//     eligible: completed >= pricing.loyaltyMinOrders,
//     completedOrders: completed,
//     required: pricing.loyaltyMinOrders,
//     percent: pricing.loyaltyPercent,
//   };
// };

// const none = {
//   discountId: null,
//   discountCents: 0,
//   kind: null,
//   code: null,
//   message: null,
// };

// // Works out the discount. Returns { discountId, discountCents, kind, code, message }.
// //   strict = true   (placing a real order): a bad code STOPS the order with an error
// //   strict = false  (price preview): a bad code is only reported in `message`
// exports.resolveDiscount = async ({
//   conn,
//   restaurantId,
//   customerId,
//   promoCode,
//   useLoyalty,
//   subtotalCents,
//   pricing,
//   strict,
// }) => {
//   const code = promoCode ? String(promoCode).trim() : "";

//   try {
//     if (code && useLoyalty)
//       throw httpError(
//         400,
//         "Use either a promo code or the loyalty discount, not both.",
//       );

//     // ---------- promo code ----------
//     if (code) {
//       const d = await orderModel.findDiscountByCode(code, restaurantId, conn);
//       if (!d) throw httpError(400, "Promo code not found.");
//       if (!d.is_active)
//         throw httpError(400, "This promo code is no longer active.");
//       if (!d.in_window)
//         throw httpError(
//           400,
//           "This promo code has expired or has not started yet.",
//         );
//       if (d.used_count >= d.usage_limit)
//         throw httpError(400, "This promo code has reached its usage limit.");
//       if (subtotalCents < toCents(d.min_order_amount)) {
//         throw httpError(
//           400,
//           `The minimum order for this promo code is ${Number(d.min_order_amount).toFixed(2)}.`,
//         );
//       }
//       if (d.first_order_only) {
//         if (!customerId)
//           throw httpError(400, "This promo code needs a customer account.");
//         if ((await orderModel.countCustomerOrders(customerId, {}, conn)) > 0)
//           throw httpError(400, "This promo code is only for a first order.");
//       }
//       const discountCents =
//         d.discount_type === "percentage"
//           ? Math.round((subtotalCents * Number(d.value)) / 100)
//           : Math.min(toCents(d.value), subtotalCents);
//       return {
//         discountId: d.id,
//         discountCents,
//         kind: "promo",
//         code: d.code,
//         message: d.description || "Promo code applied.",
//       };
//     }

//     // ---------- VIP / loyalty discount ----------
//     // A customer with enough orders gets it AUTOMATICALLY (unless a promo code is used).
//     if (useLoyalty || customerId) {
//       if (!customerId)
//         throw httpError(400, "The loyalty discount needs a customer account.");
//       const loyalty = await exports.loyaltyStatus(customerId, pricing, conn);
//       if (!loyalty.eligible) {
//         if (useLoyalty) {
//           throw httpError(
//             400,
//             `The VIP discount needs ${loyalty.required} orders (you have ${loyalty.completedOrders}).`,
//           );
//         }
//         return none; // not a VIP yet
//       }
//       return {
//         discountId: null, // there is no discounts row for loyalty, so the amount lives on the order only
//         discountCents: Math.round(
//           (subtotalCents * pricing.loyaltyPercent) / 100,
//         ),
//         kind: "loyalty",
//         code: null,
//         message: `VIP discount ${pricing.loyaltyPercent}% applied.`,
//       };
//     }

//     return none;
//   } catch (err) {
//     if (!strict && err.status && err.status < 500)
//       return { ...none, message: err.message, rejected: true };
//     throw err;
//   }
// };





// ============================================================================
// services/pricingService.js   -  HOW THE MONEY IS CALCULATED (server side only)
// ----------------------------------------------------------------------------
// The browser can show an estimate, but it can NEVER decide the real price:
// anyone can edit prices in the browser's developer tools. So the server reads
// the prices from the database and calculates everything here.
//
// The order of the calculation:
//     subtotal  = sum of (database price x quantity)
//     discount  = promo code OR loyalty discount (never both)
//     taxable   = subtotal - discount
//     tax       = taxable x tax rate
//     delivery  = delivery fee (delivery orders only)
//     total     = taxable + tax + delivery
//
// All maths is done in CENTS (whole numbers) to avoid decimal errors.
// ============================================================================
const orderModel = require("../models/orderModel");
const { httpError } = require("../utils/httpError");

const toCents = (value) => Math.round(Number(value) * 100);
const fromCents = (cents) => Math.round(cents) / 100;
exports.toCents = toCents;
exports.fromCents = fromCents;

const num = (value, fallback) =>
  value !== undefined &&
  value !== null &&
  value !== "" &&
  Number.isFinite(Number(value))
    ? Number(value)
    : fallback;

// Reads the numbers from the restaurant_settings table (with safe defaults)
exports.pricingFromSettings = (settings) => ({
  taxRate: num(settings.tax_rate, 15), // percent
  deliveryFeeCents: toCents(num(settings.delivery_fee, 0)),
  currency: settings.currency || "ETB",
  loyaltyMinOrders: Math.round(num(settings.loyalty_min_orders, 10)),
  loyaltyPercent: num(settings.loyalty_percent, 10),
});

exports.computeTotals = ({
  subtotalCents,
  discountCents,
  taxRate,
  deliveryFeeCents,
  orderType,
}) => {
  const taxableCents = Math.max(0, subtotalCents - discountCents);
  const taxCents = Math.round((taxableCents * taxRate) / 100);
  const feeCents = orderType === "delivery" ? deliveryFeeCents : 0;
  return {
    subtotalCents,
    discountCents,
    taxCents,
    deliveryFeeCents: feeCents,
    totalCents: taxableCents + taxCents + feeCents,
  };
};

// How many completed orders does the customer have, and do they earn the loyalty discount?
exports.loyaltyStatus = async (customerId, pricing, conn) => {
  if (!customerId)
    return {
      eligible: false,
      completedOrders: 0,
      required: pricing.loyaltyMinOrders,
      percent: pricing.loyaltyPercent,
    };
  const completed = await orderModel.countCustomerOrders(
    customerId,
    { completedOnly: true },
    conn,
  );
  return {
    eligible: completed >= pricing.loyaltyMinOrders,
    completedOrders: completed,
    required: pricing.loyaltyMinOrders,
    percent: pricing.loyaltyPercent,
  };
};

const none = {
  discountId: null,
  discountCents: 0,
  kind: null,
  code: null,
  message: null,
};

// Works out the discount. Returns { discountId, discountCents, kind, code, message }.
//   strict = true   (placing a real order): a bad code STOPS the order with an error
//   strict = false  (price preview): a bad code is only reported in `message`
exports.resolveDiscount = async ({
  conn,
  restaurantId,
  customerId,
  promoCode,
  useLoyalty,
  subtotalCents,
  pricing,
  strict,
}) => {
  const code = promoCode ? String(promoCode).trim() : "";

  try {
    if (code && useLoyalty)
      throw httpError(
        400,
        "Use either a promo code or the loyalty discount, not both.",
      );

    // ---------- promo code ----------
    if (code) {
      const d = await orderModel.findDiscountByCode(code, restaurantId, conn);
      if (!d) throw httpError(400, "Promo code not found.");
      if (!d.is_active)
        throw httpError(400, "This promo code is no longer active.");
      if (!d.in_window)
        throw httpError(
          400,
          "This promo code has expired or has not started yet.",
        );
      if (d.used_count >= d.usage_limit)
        throw httpError(400, "This promo code has reached its usage limit.");
      if (subtotalCents < toCents(d.min_order_amount)) {
        throw httpError(
          400,
          `The minimum order for this promo code is ${Number(d.min_order_amount).toFixed(2)}.`,
        );
      }
      if (d.first_order_only) {
        if (!customerId)
          throw httpError(400, "This promo code needs a customer account.");
        if ((await orderModel.countCustomerOrders(customerId, {}, conn)) > 0)
          throw httpError(400, "This promo code is only for a first order.");
      }
      const discountCents =
        d.discount_type === "percentage"
          ? Math.round((subtotalCents * Number(d.value)) / 100)
          : Math.min(toCents(d.value), subtotalCents);
      return {
        discountId: d.id,
        discountCents,
        kind: "promo",
        code: d.code,
        message: d.description || "Promo code applied.",
      };
    }

    // ---------- loyalty discount ----------
    if (useLoyalty) {
      if (!customerId)
        throw httpError(400, "The loyalty discount needs a customer account.");
      const loyalty = await exports.loyaltyStatus(customerId, pricing, conn);
      if (!loyalty.eligible) {
        throw httpError(
          400,
          `The loyalty discount needs ${loyalty.required} completed orders (you have ${loyalty.completedOrders}).`,
        );
      }
      return {
        discountId: null, // there is no discounts row for loyalty, so the amount lives on the order only
        discountCents: Math.round(
          (subtotalCents * pricing.loyaltyPercent) / 100,
        ),
        kind: "loyalty",
        code: null,
        message: `Loyalty discount ${pricing.loyaltyPercent}% applied.`,
      };
    }

    return none;
  } catch (err) {
    if (!strict && err.status && err.status < 500)
      return { ...none, message: err.message, rejected: true };
    throw err;
  }
};