// The catalog's delivery estimates assume an order placed on Monday, Dec 7, 2026,
// so the whole demo runs on that date.
export const TODAY = Date.UTC(2026, 11, 7);
export const DAY = 86_400_000;

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

export const formatDay = (t: number) =>
  new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });

/** Next time a month and day comes around, skipping years without a Feb 29. */
export function nextDate(month: number, day: number) {
  for (let year = 2026; ; year++) {
    const t = Date.UTC(year, month - 1, day);
    if (t >= TODAY && new Date(t).getUTCMonth() === month - 1) return t;
  }
}

/** "Wed Dec 09" from the catalog, as a date. */
export function catalogDate(text: string) {
  const [, month, day] = text.split(' ');
  return Date.UTC(2026, MONTHS.indexOf(month), Number(day));
}

/** Reads "Friday", "tomorrow", "this weekend", "next week" or "Dec 14". Null if it is none of those. */
export function parseDeadline(text: string) {
  const t = text.trim().toLowerCase();
  if (t === 'tomorrow') return TODAY + DAY;
  if (t === 'this weekend' || t === 'weekend') return TODAY + 5 * DAY;
  if (t === 'next week') return TODAY + 7 * DAY;
  const weekday = WEEKDAYS.indexOf(t);
  if (weekday >= 0) return TODAY + ((weekday + 6) % 7) * DAY; // TODAY is a Monday
  const date = t.match(/^([a-z]{3})[a-z]*\.?\s+(\d{1,2})$/);
  const month = date ? MONTHS.findIndex(m => m.toLowerCase() === date[1]) : -1;
  if (month < 0 || !date) return null;
  const day = Number(date[2]);
  return day >= 1 && day <= 31 ? nextDate(month + 1, day) : null;
}
