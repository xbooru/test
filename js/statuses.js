/**
 * Visual day types. `closed` (white) and `closedAlert` (red) share a label on
 * purpose: the reference uses the same word in September/October and November
 * with two different fills. Both stay available in the editor.
 */
export const STATUSES = Object.freeze([
  {
    id: "regular",
    legendOrder: 3,
    editorOrder: 1,
    labels: {
      ja: { label: "通常営業日", detail: "10:30-18:00 最終受付" },
      ru: { label: "Обычный день", detail: "10:30–18:00" },
    },
  },
  {
    id: "tan",
    legendOrder: 1,
    editorOrder: 5,
    labels: {
      ja: { label: "会津若松", detail: "10:30-18:00 最終受付" },
      ru: { label: "Точка на Садовой", detail: "10:30–18:00" },
    },
  },
  {
    id: "green",
    legendOrder: 2,
    editorOrder: 6,
    labels: {
      ja: { label: "仲町台", detail: "10:00-19:00" },
      ru: { label: "Точка в центре", detail: "10:00–19:00" },
    },
  },
  {
    id: "closed",
    legendOrder: 4,
    editorOrder: 2,
    labels: {
      ja: { label: "お休み", detail: "" },
      ru: { label: "Выходной", detail: "" },
    },
  },
  {
    id: "closedAlert",
    legendOrder: 5,
    editorOrder: 3,
    labels: {
      ja: { label: "お休み", detail: "" },
      ru: { label: "Выходной", detail: "" },
    },
  },
  {
    id: "event",
    legendOrder: 6,
    editorOrder: 4,
    labels: {
      ja: { label: "イベント出店日", detail: "" },
      ru: { label: "Выездное событие", detail: "" },
    },
  },
]);

export const STATUS_BY_ID = Object.freeze(
  Object.fromEntries(STATUSES.map((status) => [status.id, status])),
);

export const LEGEND_ORDER = Object.freeze(
  [...STATUSES].sort((a, b) => a.legendOrder - b.legendOrder).map((s) => s.id),
);

export const EDITOR_ORDER = Object.freeze(
  [...STATUSES].sort((a, b) => a.editorOrder - b.editorOrder).map((s) => s.id),
);

export function isStatusId(id) {
  return Object.prototype.hasOwnProperty.call(STATUS_BY_ID, id);
}

export function statusText(id, locale = "ja") {
  const status = STATUS_BY_ID[id] || STATUS_BY_ID.regular;
  const copy = status.labels[locale] || status.labels.ja;
  return { label: copy.label, detail: copy.detail };
}

export function statusLegend(id, locale = "ja") {
  const { label, detail } = statusText(id, locale);
  if (!detail) return label;
  return locale === "ja" ? `${label}（${detail}）` : `${label} · ${detail}`;
}

export function statusColorName(id, locale = "ja") {
  const names = {
    regular: { ja: "地の色", ru: "без плашки" },
    tan: { ja: "ベージュ", ru: "песочная плашка" },
    green: { ja: "緑", ru: "зелёная плашка" },
    closed: { ja: "白", ru: "белая плашка" },
    closedAlert: { ja: "赤", ru: "красная плашка" },
    event: { ja: "黄色", ru: "жёлтая плашка" },
  };
  return (names[id] || names.regular)[locale] || names.regular.ja;
}
