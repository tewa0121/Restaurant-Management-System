const {
  round2,
  calculateDiscount,
  assertDiscountUsable,
  calculateTotals,
} = require('../services/pricingService');

// YYYY-MM-DD for today +/- N days, in the same local-time format pricingService compares against.
const dayOffset = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const promo = (overrides = {}) => ({
  is_active: 1,
  discount_type: 'percentage',
  value: 10,
  min_order_amount: 0,
  start_date: dayOffset(-1),
  end_date: dayOffset(1),
  usage_limit: null,
  used_count: 0,
  first_order_only: 0,
  ...overrides,
});

const codeOf = (fn) => {
  try {
    fn();
  } catch (err) {
    return err.code;
  }
  return null;
};

describe('round2', () => {
  it('rounds half up to 2 decimals', () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(2.5)).toBe(2.5);
    expect(round2(0.1 + 0.2)).toBe(0.3);
  });
});

describe('calculateDiscount', () => {
  it('returns 0 when there is no discount', () => {
    expect(calculateDiscount(null, 200)).toBe(0);
  });

  it('applies a percentage to the subtotal', () => {
    expect(calculateDiscount(promo({ value: 10 }), 200)).toBe(20);
  });

  it('never takes more than 100 percent', () => {
    expect(calculateDiscount(promo({ value: 250 }), 80)).toBe(80);
  });

  it('caps a fixed amount at the subtotal', () => {
    expect(calculateDiscount(promo({ discount_type: 'fixed', value: 500 }), 120)).toBe(120);
    expect(calculateDiscount(promo({ discount_type: 'fixed', value: 50 }), 120)).toBe(50);
  });

  it('gives nothing below the minimum order amount', () => {
    expect(calculateDiscount(promo({ min_order_amount: 300 }), 200)).toBe(0);
  });
});

describe('calculateTotals', () => {
  it('charges tax on the discounted subtotal, then adds delivery', () => {
    const t = calculateTotals({ subtotal: 200, discountAmount: 20, taxRate: 15, deliveryFee: 30 });
    expect(t.discountAmount).toBe(20);
    expect(t.taxAmount).toBe(27); // 15% of 180
    expect(t.total).toBe(237); // 180 + 27 + 30
  });

  it('caps the discount at the subtotal', () => {
    const t = calculateTotals({ subtotal: 50, discountAmount: 999, taxRate: 15, deliveryFee: 10 });
    expect(t.discountAmount).toBe(50);
    expect(t.taxAmount).toBe(0);
    expect(t.total).toBe(10);
  });

  it('works with no tax, no discount and no delivery fee', () => {
    const t = calculateTotals({ subtotal: 99.99 });
    expect(t.total).toBe(99.99);
    expect(t.taxAmount).toBe(0);
    expect(t.deliveryFee).toBe(0);
  });

  it('rounds tax to cents', () => {
    const t = calculateTotals({ subtotal: 33.33, discountAmount: 0, taxRate: 15, deliveryFee: 0 });
    expect(t.taxAmount).toBe(5);
    expect(t.total).toBe(38.33);
  });
});

describe('assertDiscountUsable', () => {
  const ctx = { subtotal: 200, customerId: 7, hasPreviousOrders: false };

  it('accepts a valid promo', () => {
    expect(codeOf(() => assertDiscountUsable(promo(), ctx))).toBe(null);
  });

  it('rejects a missing or inactive promo', () => {
    expect(codeOf(() => assertDiscountUsable(null, ctx))).toBe('INVALID_DISCOUNT');
    expect(codeOf(() => assertDiscountUsable(promo({ is_active: 0 }), ctx))).toBe('INVALID_DISCOUNT');
  });

  it('rejects a promo that has not started or has expired', () => {
    expect(codeOf(() => assertDiscountUsable(promo({ start_date: dayOffset(2), end_date: dayOffset(5) }), ctx))).toBe('INVALID_DISCOUNT');
    expect(codeOf(() => assertDiscountUsable(promo({ start_date: dayOffset(-5), end_date: dayOffset(-2) }), ctx))).toBe('INVALID_DISCOUNT');
  });

  it('rejects a promo whose usage limit is reached', () => {
    expect(codeOf(() => assertDiscountUsable(promo({ usage_limit: 5, used_count: 5 }), ctx))).toBe('INVALID_DISCOUNT');
    expect(codeOf(() => assertDiscountUsable(promo({ usage_limit: 5, used_count: 4 }), ctx))).toBe(null);
  });

  it('rejects an order below the minimum amount', () => {
    expect(codeOf(() => assertDiscountUsable(promo({ min_order_amount: 500 }), ctx))).toBe('INVALID_DISCOUNT');
  });

  it('enforces first-order-only promos', () => {
    const firstOnly = promo({ first_order_only: 1 });
    expect(codeOf(() => assertDiscountUsable(firstOnly, { ...ctx, customerId: null }))).toBe('INVALID_DISCOUNT');
    expect(codeOf(() => assertDiscountUsable(firstOnly, { ...ctx, hasPreviousOrders: true }))).toBe('INVALID_DISCOUNT');
    expect(codeOf(() => assertDiscountUsable(firstOnly, ctx))).toBe(null);
  });
});
