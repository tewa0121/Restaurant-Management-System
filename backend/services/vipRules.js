// backend/services/vipRules.js
// The VIP rules in ONE place. Nothing here touches the database, so it is easy to test.

const VIP_MIN_VISITS = 10;       // visits needed to become VIP
const VIP_DISCOUNT_PERCENT = 10; // discount for VIP customers
const VIP_CODE = "VIP10";        // the discount code VIP customers can use

// Money is calculated in whole cents (0.1 + 0.2 gives 0.30000000000000004 in decimals)
const toCents = (amount) => Math.round(Number(amount) * 100);
const fromCents = (cents) => cents / 100;

// visits -> { visits, isVip, required, remaining, progressPercent }
function getVipStatus(visits) {
  const count = Math.max(0, Number.parseInt(visits, 10) || 0);
  const isVip = count >= VIP_MIN_VISITS;
  return {
    visits: count,
    isVip,
    required: VIP_MIN_VISITS,
    remaining: isVip ? 0 : VIP_MIN_VISITS - count,
    progressPercent: Math.min(100, Math.floor((count / VIP_MIN_VISITS) * 100)),
  };
}

// (subtotal, visits) -> { eligible, percent, amount, total }
function vipDiscount(subtotal, visits) {
  const { isVip } = getVipStatus(visits);
  const subtotalCents = toCents(subtotal);

  if (!isVip || subtotalCents <= 0) {
    return {
      eligible: isVip,
      percent: 0,
      amount: 0,
      total: fromCents(Math.max(0, subtotalCents)),
    };
  }

  const discountCents = Math.round((subtotalCents * VIP_DISCOUNT_PERCENT) / 100);
  return {
    eligible: true,
    percent: VIP_DISCOUNT_PERCENT,
    amount: fromCents(discountCents),
    total: fromCents(subtotalCents - discountCents),
  };
}

module.exports = {
  VIP_MIN_VISITS,
  VIP_DISCOUNT_PERCENT,
  VIP_CODE,
  getVipStatus,
  vipDiscount,
};
