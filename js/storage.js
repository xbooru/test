import {
  DEMO_VIEW,
  isValidDateKey,
  monthKey,
  parseMonthKey,
} from "./dates.js";
import { isStatusId } from "./statuses.js";

export const STORAGE_KEY = "hibi_calendar_v1";
export const STATE_VERSION = 1;

function addDay(days, dateKey, status, holiday = false) {
  days[dateKey] = { status, holiday };
}

function addRange(days, year, month, from, to, status) {
  for (let day = from; day <= to; day += 1) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    addDay(days, key, status);
  }
}

export function demoDays() {
  const days = {};

  // September 2025 — two locations (tan/green) and soft-white closed days.
  addRange(days, 2025, 8, 1, 19, "tan");
  addRange(days, 2025, 8, 20, 21, "green");
  addRange(days, 2025, 8, 22, 22, "closed");
  addRange(days, 2025, 8, 23, 28, "green");
  addRange(days, 2025, 8, 29, 30, "closed");
  days["2025-09-15"].holiday = true;
  days["2025-09-23"].holiday = true;

  // October 2025 — mostly implicit regular days; 17 and 18 are closed.
  addRange(days, 2025, 9, 17, 18, "closed");
  addDay(days, "2025-10-13", "regular", true);

  // November 2025 — events, red closed days, two holidays.
  addRange(days, 2025, 10, 3, 3, "event");
  addRange(days, 2025, 10, 8, 8, "event");
  addRange(days, 2025, 10, 10, 10, "event");
  addRange(days, 2025, 10, 11, 13, "closedAlert");
  addRange(days, 2025, 10, 17, 24, "closedAlert");
  addRange(days, 2025, 10, 29, 30, "closedAlert");
  days["2025-11-03"].holiday = true;
  days["2025-11-23"].holiday = true;
  days["2025-11-24"].holiday = true;

  return days;
}

export function createDemoState(locale = "ja") {
  return {
    version: STATE_VERSION,
    settings: {
      locale: locale === "ru" ? "ru" : "ja",
      view: monthKey(DEMO_VIEW.year, DEMO_VIEW.month),
    },
    days: demoDays(),
  };
}

export function getEffectiveDay(state, dateKey) {
  const entry = state?.days?.[dateKey];
  return {
    status: isStatusId(entry?.status) ? entry.status : "regular",
    holiday: Boolean(entry?.holiday),
  };
}

export function setDay(state, dateKey, { status, holiday }) {
  const safeStatus = isStatusId(status) ? status : "regular";
  const safeHoliday = Boolean(holiday);
  if (safeStatus === "regular" && !safeHoliday) {
    delete state.days[dateKey];
    return;
  }
  state.days[dateKey] = { status: safeStatus, holiday: safeHoliday };
}

export function usedStatusIds(state, year, month) {
  const total = new Date(year, month + 1, 0).getDate();
  const used = new Set();
  for (let day = 1; day <= total; day += 1) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    used.add(getEffectiveDay(state, key).status);
  }
  return used;
}

export function normalizeState(raw) {
  if (!raw || typeof raw !== "object") return null;
  const locale = raw.settings?.locale === "ru" ? "ru" : "ja";
  const view = parseMonthKey(raw.settings?.view)
    ? raw.settings.view
    : monthKey(DEMO_VIEW.year, DEMO_VIEW.month);

  const days = {};
  if (raw.days && typeof raw.days === "object") {
    for (const [key, value] of Object.entries(raw.days)) {
      if (!isValidDateKey(key) || !value || typeof value !== "object") continue;
      if (!isStatusId(value.status)) continue;
      const status = value.status;
      const holiday = Boolean(value.holiday);
      if (status === "regular" && !holiday) continue;
      days[key] = { status, holiday };
    }
  }

  return {
    version: STATE_VERSION,
    settings: { locale, view },
    days,
  };
}

export function loadState(initialLocale = "ja") {
  let raw = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (!raw) return createDemoState(initialLocale);
  try {
    const parsed = JSON.parse(raw);
    return (
      normalizeState(parsed) ||
      createDemoState(initialLocale)
    );
  } catch {
    return createDemoState(initialLocale);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: STATE_VERSION,
        settings: state.settings,
        days: state.days,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export function exportState(state) {
  return JSON.stringify(
    {
      version: STATE_VERSION,
      settings: state.settings,
      days: state.days,
    },
    null,
    2,
  );
}

export function importState(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("invalid state");
  }
  const normalized = normalizeState(parsed);
  if (!normalized) throw new Error("invalid state");
  return normalized;
}

export function countDays(state, year, month) {
  const total = new Date(year, month + 1, 0).getDate();
  let holidays = 0;
  let explicit = 0;
  for (let day = 1; day <= total; day += 1) {
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const entry = state.days[key];
    if (entry) explicit += 1;
    if (entry?.holiday) holidays += 1;
  }
  return { explicit, holidays, total };
}
