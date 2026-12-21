export const DEMO_VIEW = Object.freeze({ year: 2025, month: 9 });

export function pad2(value) {
  return String(value).padStart(2, "0");
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isValidDateKey(key) {
  return parseDateKey(key) !== null;
}

export function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

/** Monday-first index: 0 = Monday, 6 = Sunday. */
export function firstWeekdayMonday(year, month) {
  return (new Date(year, month, 1).getDay() + 6) % 7;
}

export function monthKey(year, month) {
  return `${year}-${pad2(month + 1)}`;
}

export function parseMonthKey(key) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(key));
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  if (month < 0 || month > 11 || year < 1970 || year > 2200) return null;
  return { year, month };
}

export function shiftMonth(year, month, delta) {
  const date = new Date(year, month + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function todayKey() {
  return toDateKey(new Date());
}

export function currentMonth(now = new Date()) {
  return { year: now.getFullYear(), month: now.getMonth() };
}

export function eachDayOfMonth(year, month) {
  const total = daysInMonth(year, month);
  const out = [];
  for (let day = 1; day <= total; day += 1) {
    out.push(toDateKey(new Date(year, month, day)));
  }
  return out;
}
