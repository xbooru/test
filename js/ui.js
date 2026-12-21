import {
  getLocale,
  t,
  weekdays,
  formatLongDate,
  formatDayAria,
} from "./i18n.js";
import {
  EDITOR_ORDER,
  LEGEND_ORDER,
  STATUS_BY_ID,
  statusColorName,
  statusLegend,
  statusText,
} from "./statuses.js";
import {
  daysInMonth,
  firstWeekdayMonday,
  toDateKey,
} from "./dates.js";
import { getEffectiveDay, usedStatusIds } from "./storage.js";

const byId = (id) => document.getElementById(id);

export function initStaticText() {
  const locale = getLocale();
  document.documentElement.lang = locale;
  document.title = t("appTitle");
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  const about = byId("aboutText");
  if (about) about.textContent = t("about");
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderCalendar({ state, view, todayKey }) {
  const { year, month } = view;
  byId("year").textContent = String(year);
  byId("monthNumber").textContent = String(month + 1);

  const weekdayRow = byId("weekdays");
  weekdayRow.replaceChildren();
  weekdays().forEach((label, index) => {
    const item = el("span", "weekday", label);
    if (index === 5) item.classList.add("is-saturday");
    if (index === 6) item.classList.add("is-sunday");
    weekdayRow.append(item);
  });

  const grid = byId("days");
  grid.replaceChildren();
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < firstWeekdayMonday(year, month); index += 1) {
    const blank = el("span", "day-spacer");
    blank.setAttribute("aria-hidden", "true");
    fragment.append(blank);
  }

  const total = daysInMonth(year, month);
  for (let dayNumber = 1; dayNumber <= total; dayNumber += 1) {
    const date = new Date(year, month, dayNumber);
    const key = toDateKey(date);
    const effective = getEffectiveDay(state, key);
    const button = el("button", "day", String(dayNumber));
    button.type = "button";
    button.dataset.date = key;
    button.dataset.status = effective.status;
    if (effective.holiday) button.classList.add("is-holiday");
    if (key === todayKey) {
      button.classList.add("is-today");
      button.setAttribute("aria-current", "date");
    }
    button.setAttribute("aria-label", formatDayAria(key, effective));
    fragment.append(button);
  }

  grid.append(fragment);
  renderLegend(state, view);
}

function renderLegend(state, view) {
  const used = usedStatusIds(state, view.year, view.month);
  const legend = byId("legend");
  const wrap = byId("legendWrap");
  legend.replaceChildren();
  const fragment = document.createDocumentFragment();

  for (const id of LEGEND_ORDER) {
    if (!used.has(id)) continue;
    const item = el("li", "legend-item");
    const swatch = el("span", "legend-swatch");
    swatch.dataset.status = id;
    swatch.setAttribute("aria-hidden", "true");
    item.append(swatch, el("span", "legend-label", statusLegend(id, getLocale())));
    fragment.append(item);
  }

  legend.append(fragment);
  wrap.hidden = legend.childElementCount === 0;
}

function statusOptionLabel(id) {
  const copy = statusText(id, getLocale());
  return [copy.label, copy.detail, statusColorName(id, getLocale())]
    .filter(Boolean)
    .join(getLocale() === "ja" ? "、" : ", ");
}

export function openDayDialog({
  dateKey,
  day,
  canReset,
  onSave,
  onReset,
}) {
  const dialog = byId("dayDialog");
  const form = byId("dayForm");
  const title = byId("dayDialogTitle");
  const options = byId("statusOptions");
  const holidayInput = byId("holidayInput");
  const resetButton = byId("dayReset");
  const locale = getLocale();
  let selectedStatus = STATUS_BY_ID[day.status] ? day.status : "regular";

  title.textContent = formatLongDate(dateKey);
  holidayInput.checked = Boolean(day.holiday);
  resetButton.hidden = !canReset;

  options.replaceChildren();
  const fragment = document.createDocumentFragment();
  const optionButtons = [];

  for (const id of EDITOR_ORDER) {
    const copy = statusText(id, locale);
    const button = el("button", "status-option");
    button.type = "button";
    button.dataset.status = id;
    button.setAttribute("aria-label", statusOptionLabel(id));
    button.setAttribute("aria-pressed", String(id === selectedStatus));

    const swatch = el("span", "status-swatch");
    swatch.dataset.status = id;
    swatch.setAttribute("aria-hidden", "true");
    const text = el("span", "status-copy");
    text.append(el("span", "status-name", copy.label));
    if (copy.detail) text.append(el("span", "status-detail", copy.detail));
    button.append(swatch, text);

    button.addEventListener("click", () => {
      selectedStatus = id;
      for (const candidate of optionButtons) {
        candidate.setAttribute(
          "aria-pressed",
          String(candidate.dataset.status === selectedStatus),
        );
      }
    });

    optionButtons.push(button);
    fragment.append(button);
  }

  options.append(fragment);

  form.onsubmit = (event) => {
    event.preventDefault();
    const payload = {
      status: selectedStatus,
      holiday: holidayInput.checked,
    };
    dialog.close();
    onSave?.(payload);
  };

  const close = () => dialog.close();
  byId("dayCancel").onclick = close;
  byId("dayDialogClose").onclick = close;
  resetButton.onclick = () => {
    dialog.close();
    onReset?.();
  };
  dialog.oncancel = (event) => {
    event.preventDefault();
    close();
  };
  dialog.onclick = (event) => {
    if (event.target === dialog) close();
  };

  dialog.showModal();
  const selected = optionButtons.find(
    (button) => button.dataset.status === selectedStatus,
  );
  if (selected) {
    requestAnimationFrame(() => selected.focus({ preventScroll: true }));
  }
}

export function openSettingsDialog({
  installed,
  onLocale,
  onToday,
  onInstall,
  onExport,
  onImport,
}) {
  const dialog = byId("settingsDialog");
  const languageButtons = [
    ...document.querySelectorAll("#languageSeg button"),
  ];
  const installButton = byId("installButton");
  const importInput = byId("importInput");
  const exportButton = byId("exportButton");
  const importButton = byId("importButton");
  const message = byId("settingsMessage");
  let isInstalled = Boolean(installed);

  function setMessage(text, tone = "") {
    if (!message) return;
    message.textContent = text || "";
    message.hidden = !text;
    message.classList.toggle("is-error", tone === "error");
  }

  function refreshLanguage() {
    const current = getLocale();
    for (const button of languageButtons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.lang === current),
      );
    }
  }

  function refreshInstall() {
    installButton.textContent = t(isInstalled ? "installed" : "install");
    installButton.disabled = isInstalled;
  }

  for (const button of languageButtons) {
    button.onclick = () => {
      if (button.dataset.lang === getLocale()) return;
      onLocale?.(button.dataset.lang);
      refreshLanguage();
      refreshInstall();
      setMessage("");
    };
  }

  byId("todayAction").onclick = () => {
    dialog.close();
    onToday?.();
  };

  installButton.onclick = async () => {
    const reply = await onInstall?.();
    if (reply?.result === "installed") {
      isInstalled = true;
      setMessage(t("installDone"));
    } else if (reply?.result === "hint" && reply.message) {
      setMessage(reply.message);
    } else {
      setMessage("");
    }
    refreshInstall();
  };

  exportButton.onclick = async () => {
    const reply = await onExport?.();
    if (reply?.ok) setMessage(t("exportSuccess"));
    else setMessage(reply?.message || t("exportError"), "error");
  };
  importButton.onclick = () => importInput.click();
  importInput.onchange = async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    const text = await file.text().catch(() => "");
    importInput.value = "";
    const reply = await onImport?.(text);
    if (reply?.ok) {
      dialog.close();
      showToast(t("importSuccess"));
    } else if (!reply?.cancelled) {
      setMessage(reply?.message || t("importError"), "error");
    }
  };

  const close = () => dialog.close();
  byId("settingsClose").onclick = close;
  byId("settingsCloseBottom").onclick = close;
  dialog.oncancel = (event) => {
    event.preventDefault();
    close();
  };
  dialog.onclick = (event) => {
    if (event.target === dialog) close();
  };

  refreshLanguage();
  refreshInstall();
  setMessage("");
  dialog.showModal();
}

let toastTimer = 0;
export function showToast(message) {
  const toast = byId("toast");
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toast.classList.remove("is-visible");
  void toast.offsetWidth;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 220);
  }, 2600);
}
