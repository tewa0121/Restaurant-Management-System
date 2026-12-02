// Small date/time helpers. Dates are plain "YYYY-MM-DD" strings in local time,
// times are "HH:MM".

const pad = (n) => String(n).padStart(2, '0');

export const toDateString = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDate = (value) => {
  const [y, m, d] = String(value || '').slice(0, 10).split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
};

export const todayString = () => toDateString(new Date());

export const addDays = (value, days) => {
  const date = typeof value === 'string' ? parseDate(value) : new Date(value);
  date.setDate(date.getDate() + days);
  return date;
};

// Monday of the week that contains the given date.
export const startOfWeek = (value) => {
  const date = typeof value === 'string' ? parseDate(value) : new Date(value);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date;
};

// "08:00:00" -> "08:00"
export const trimTime = (value) => String(value || '').slice(0, 5);

export const nowTime = () => {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
};

export const formatLongDate = (value) =>
  parseDate(value).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

export const formatShortWeekday = (date) => date.toLocaleDateString(undefined, { weekday: 'short' });

export const formatDayMonth = (date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });