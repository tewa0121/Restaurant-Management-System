// Shared helpers for showing order status on the customer pages.

const META = {
  pending: { label: 'Order placed', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  preparing: { label: 'Preparing', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  ready: { label: 'Ready', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  served: { label: 'Served', cls: 'bg-teal-50 text-teal-700 border-teal-200' },
  completed: { label: 'Completed', cls: 'bg-gray-100 text-gray-700 border-gray-200' },
  cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export const ACTIVE_STATUSES = ['pending', 'preparing', 'ready', 'served'];

const normalize = (status) => String(status || '').trim().toLowerCase();

export const statusMeta = (status) => {
  const key = normalize(status);
  if (META[key]) return META[key];
  const label = key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Unknown';
  return { label, cls: 'bg-gray-100 text-gray-700 border-gray-200' };
};

export const isActiveStatus = (status) => ACTIVE_STATUSES.includes(normalize(status));

export const orderTypeLabel = (type) => {
  const key = normalize(type);
  if (key === 'dine_in') return 'Dine-in';
  if (key === 'takeaway') return 'Takeaway';
  if (key === 'delivery') return 'Delivery';
  return key ? key.replace(/_/g, ' ') : '';
};

// A short, friendly sentence telling the customer what is happening now.
export const statusHint = (status, orderType) => {
  const key = normalize(status);
  const type = normalize(orderType);
  switch (key) {
    case 'pending':
      return 'We have received your order and will start preparing it shortly.';
    case 'preparing':
      return 'The kitchen is preparing your order.';
    case 'ready':
      if (type === 'delivery') return 'Your order is ready and will be on its way soon.';
      if (type === 'takeaway') return 'Your order is ready for pickup.';
      return 'Your order is ready and will be brought to your table.';
    case 'served':
      return 'Your order has been served. Enjoy your meal!';
    case 'completed':
      return 'This order is complete. Thank you for choosing us!';
    case 'cancelled':
      return 'This order was cancelled.';
    default:
      return '';
  }
};

export const formatDateTime = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Newest order first.
export const byNewest = (a, b) => {
  const timeA = new Date(a.orderedAt || a.ordered_at || 0).getTime() || 0;
  const timeB = new Date(b.orderedAt || b.ordered_at || 0).getTime() || 0;
  if (timeB !== timeA) return timeB - timeA;
  return Number(b.id) - Number(a.id);
};