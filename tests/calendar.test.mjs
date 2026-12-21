import test from "node:test";
import assert from "node:assert/strict";

import {
  DEMO_VIEW,
  currentMonth,
  daysInMonth,
  firstWeekdayMonday,
  monthKey,
  parseDateKey,
  parseMonthKey,
  shiftMonth,
  toDateKey,
} from "../js/dates.js";
import {
  LEGEND_ORDER,
  EDITOR_ORDER,
  statusLegend,
  statusText,
} from "../js/statuses.js";
import {
  createDemoState,
  demoDays,
  exportState,
  getEffectiveDay,
  importState,
  normalizeState,
  setDay,
  usedStatusIds,
} from "../js/storage.js";

const dateKey = (year, month, day) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const orderedUsed = (state, year, month) => {
  const used = usedStatusIds(state, year, month);
  return LEGEND_ORDER.filter((id) => used.has(id));
};

test("date helpers work with local dates and reject impossible days", () => {
  assert.equal(toDateKey(new Date(2025, 9, 13)), "2025-10-13");
  assert.equal(parseDateKey("2025-10-13").getDate(), 13);
  assert.equal(parseDateKey("2025-02-30"), null);
  assert.equal(parseDateKey("13.10.2025"), null);
  assert.equal(daysInMonth(2025, 9), 31);
  assert.equal(daysInMonth(2024, 1), 29);
  assert.equal(firstWeekdayMonday(2025, 9), 2); // 1 October 2025 is Wednesday.
  assert.equal(firstWeekdayMonday(2025, 8), 0); // 1 September 2025 is Monday.
  assert.deepEqual(shiftMonth(2025, 11, 1), { year: 2026, month: 0 });
  assert.deepEqual(shiftMonth(2025, 0, -1), { year: 2024, month: 11 });
  assert.equal(monthKey(2025, 9), "2025-10");
  assert.deepEqual(parseMonthKey("2025-10"), { year: 2025, month: 9 });
  assert.equal(parseMonthKey("2025-13"), null);
  assert.deepEqual(DEMO_VIEW, { year: 2025, month: 9 });
  assert.deepEqual(currentMonth(new Date(2026, 11, 21, 23, 59)), {
    year: 2026,
    month: 11,
  });
});

test("reference demo reproduces September, October and November legends", () => {
  const state = createDemoState("ja");
  assert.deepEqual(orderedUsed(state, 2025, 8), ["tan", "green", "closed"]);
  assert.deepEqual(orderedUsed(state, 2025, 9), ["regular", "closed"]);
  assert.deepEqual(orderedUsed(state, 2025, 10), [
    "regular",
    "closedAlert",
    "event",
  ]);
});

test("demo day assignments match the supplied calendar screenshots", () => {
  const state = createDemoState("ja");
  assert.equal(getEffectiveDay(state, "2025-09-15").holiday, true);
  assert.equal(getEffectiveDay(state, "2025-09-15").status, "tan");
  assert.equal(getEffectiveDay(state, "2025-09-22").status, "closed");
  assert.equal(getEffectiveDay(state, "2025-09-23").status, "green");
  assert.equal(getEffectiveDay(state, "2025-09-23").holiday, true);
  assert.equal(getEffectiveDay(state, "2025-09-29").status, "closed");

  assert.equal(getEffectiveDay(state, "2025-10-13").status, "regular");
  assert.equal(getEffectiveDay(state, "2025-10-13").holiday, true);
  assert.equal(getEffectiveDay(state, "2025-10-17").status, "closed");
  assert.equal(getEffectiveDay(state, "2025-10-18").status, "closed");
  assert.equal(getEffectiveDay(state, "2025-10-01").status, "regular");

  assert.equal(getEffectiveDay(state, "2025-11-03").status, "event");
  assert.equal(getEffectiveDay(state, "2025-11-03").holiday, true);
  assert.equal(getEffectiveDay(state, "2025-11-08").status, "event");
  assert.equal(getEffectiveDay(state, "2025-11-10").status, "event");
  assert.equal(getEffectiveDay(state, "2025-11-11").status, "closedAlert");
  assert.equal(getEffectiveDay(state, "2025-11-23").holiday, true);
  assert.equal(getEffectiveDay(state, "2025-11-24").holiday, true);
  assert.equal(getEffectiveDay(state, "2025-11-25").status, "regular");
  assert.equal(getEffectiveDay(state, "2025-11-30").status, "closedAlert");

  assert.equal(Object.keys(demoDays()).length, 49);
});

test("legend order is the reference order, editor puts the default first", () => {
  assert.deepEqual(LEGEND_ORDER, [
    "tan",
    "green",
    "regular",
    "closed",
    "closedAlert",
    "event",
  ]);
  assert.equal(EDITOR_ORDER[0], "regular");
  assert.equal(statusLegend("regular", "ja"), "通常営業日（10:30-18:00最終受付）");
  assert.equal(statusLegend("tan", "ja"), "会津若松（10:30~18:00最終受付）");
  assert.deepEqual(statusText("green", "ru"), {
    label: "Точка в центре",
    detail: "10:00–19:00",
  });
});

test("setDay removes the implicit default and keeps explicit holidays", () => {
  const state = createDemoState("ja");
  const key = "2025-12-24";
  setDay(state, key, { status: "regular", holiday: false });
  assert.equal(state.days[key], undefined);
  setDay(state, key, { status: "regular", holiday: true });
  assert.deepEqual(state.days[key], { status: "regular", holiday: true });
  setDay(state, key, { status: "event", holiday: false });
  assert.deepEqual(state.days[key], { status: "event", holiday: false });

  setDay(state, "2025-10-13", { status: "regular", holiday: false });
  assert.equal(state.days["2025-10-13"], undefined);
  assert.deepEqual(orderedUsed(state, 2025, 9), ["regular", "closed"]);
});

test("normalisation drops unknown dates and statuses", () => {
  const normalized = normalizeState({
    settings: { locale: "de", view: "broken" },
    days: {
      "2025-10-01": { status: "regular", holiday: false },
      "2025-10-02": { status: "closed", holiday: true },
      "2025-10-03": { status: "nonsense", holiday: false },
      "not-a-date": { status: "event", holiday: false },
      "2025-10-04": null,
    },
  });
  assert.equal(normalized.settings.locale, "ja");
  assert.equal(normalized.settings.view, "2025-10");
  assert.deepEqual(Object.keys(normalized.days), ["2025-10-02"]);
  assert.deepEqual(normalized.days["2025-10-02"], {
    status: "closed",
    holiday: true,
  });
  assert.equal(normalizeState(null), null);
});

test("export and import round-trip the editable state", () => {
  const state = createDemoState("ru");
  setDay(state, "2025-12-31", { status: "event", holiday: true });
  const text = exportState(state);
  const imported = importState(text);
  assert.equal(imported.settings.locale, "ru");
  assert.equal(imported.settings.view, "2025-10");
  assert.deepEqual(imported.days["2025-12-31"], {
    status: "event",
    holiday: true,
  });
  assert.throws(() => importState("{not json"));
  assert.throws(() => importState("null"));
});
