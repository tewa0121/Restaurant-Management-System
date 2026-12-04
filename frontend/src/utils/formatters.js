// src/utils/formatters.js

/**
 * Format a numeric price to currency format.
 * @param {number|string} amount 
 * @param {string} currencySymbol 
 * @returns {string}
 */
export const formatCurrency = (amount, currencySymbol = '$') => {
  const numericAmount = parseFloat(amount);
  if (isNaN(numericAmount)) return `${currencySymbol}0.00`;
  return `${currencySymbol}${numericAmount.toFixed(2)}`;
};

/**
 * Format date string to readable format.
 * @param {string|Date} date 
 * @returns {string}
 */
// src/utils/format.js
export const formatStatus = (status) => {
  switch (status) {
    case 'pending': return 'Pending';
    case 'preparing': return 'Preparing';
    case 'ready': return 'Ready';
    case 'completed': return 'Completed';
    default: return status;
  }
};

/**
 * Format an amount with the currency code the backend reports (e.g. ETB, USD).
 * Falls back to a plain number when no currency is given.
 */
export const formatMoney = (amount, currency = '') => {
  const n = Number(amount);
  const formatted = (Number.isFinite(n) ? n : 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (currency === 'USD') return `$${formatted}`;
  return currency ? `${currency} ${formatted}` : formatted;
};

/** "John Smith" -> "JS" (used where the backend sends no photo). */
export const getInitials = (name = '') =>
  String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase() || '?';
