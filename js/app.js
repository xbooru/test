import {
  currentMonth,
  monthKey,
  parseDateKey,
  parseMonthKey,
  todayKey,
} from "./dates.js";
import {
  getLocale,
  installHint,
  setLocale,
  t,
} from "./i18n.js";
import {
  exportState,
  getEffectiveDay,
  importState,
  loadState,
  saveState,
  setDay,
} from "./storage.js";
import {
  initStaticText,
  openDayDialog,
  openSettingsDialog,
  renderCalendar,
  showToast,
} from "./ui.js";

const byId = (id) => document.getElementById(id);
const query = new URLSearchParams(window.location.search);
const queryLocale = query.get("lang");
const forceLocale = query.get("setlang") === "1" && ["ja", "ru"].includes(queryLocale);
const initialLocale =
  queryLocale === "ru" || queryLocale === "ja" ? queryLocale : "ja";

let state = loadState(initialLocale);
if (forceLocale) state.settings.locale = queryLocale;
setLocale(state.settings.locale);

let currentToday = todayKey();
// A calendar should open on the month the person is actually in. Demo months
// stay available through the arrows, but never become the launch screen.
let view = currentMonth();
state.settings.view = monthKey(view.year, view.month);

let deferredInstallPrompt = null;
let suppressClickUntil = 0;
let swipe = null;

function cleanQuery() {
  if (!query.has("setlang") && !query.has("lang")) return;
  const url = new URL(window.location.href);
  url.searchParams.delete("setlang");
  url.searchParams.delete("lang");
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

function persist() {
  const ok = saveState(state);
  if (!ok) showToast(t("storageError"));
  return ok;
}

function render() {
  renderCalendar({ state, view, todayKey: currentToday });
}

function setView(year, month, { save = true } = {}) {
  view = { year, month };
  state.settings.view = monthKey(year, month);
  render();
  if (save) persist();
}

function shiftMonth(delta) {
  const date = new Date(view.year, view.month + delta, 1);
  setView(date.getFullYear(), date.getMonth());
}

function goToday() {
  const now = new Date();
  currentToday = todayKey();
  setView(now.getFullYear(), now.getMonth());
}

function focusDate(dateKey) {
  requestAnimationFrame(() => {
    const node = document.querySelector(`.day[data-date="${dateKey}"]`);
    node?.focus({ preventScroll: true });
  });
}

function openDay(dateKey) {
  if (!parseDateKey(dateKey)) return;
  const effective = getEffectiveDay(state, dateKey);
  const canReset = Boolean(state.days[dateKey]);

  openDayDialog({
    dateKey,
    day: effective,
    canReset,
    onSave(payload) {
      setDay(state, dateKey, payload);
      persist();
      render();
      focusDate(dateKey);
    },
    onReset() {
      delete state.days[dateKey];
      persist();
      render();
      focusDate(dateKey);
    },
  });
}

function changeLocale(locale) {
  const next = locale === "ru" ? "ru" : "ja";
  if (next === getLocale() && state.settings.locale === next) return;
  state.settings.locale = next;
  setLocale(next);
  initStaticText();
  render();
  persist();
}

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

async function installApp() {
  if (deferredInstallPrompt) {
    const prompt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice?.outcome === "accepted") {
        return { result: "installed" };
      }
      return { result: "dismissed" };
    } catch {
      return { result: "hint", message: installHint() };
    }
  }
  return { result: "hint", message: installHint() };
}

function exportData() {
  try {
    const blob = new Blob([exportState(state)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hibi-${currentToday}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
    return { ok: true };
  } catch {
    return { ok: false, message: t("exportError") };
  }
}

async function importData(text) {
  if (!text) {
    return { ok: false, message: t("importError") };
  }
  if (!window.confirm(t("importConfirm"))) return { ok: false, cancelled: true };
  try {
    const imported = importState(text);
    state = imported;
    setLocale(state.settings.locale);
    view = parseMonthKey(state.settings.view) || currentMonth();
    state.settings.view = monthKey(view.year, view.month);
    currentToday = todayKey();
    initStaticText();
    render();
    persist();
    return { ok: true };
  } catch {
    return { ok: false, message: t("importError") };
  }
}

function openSettings() {
  openSettingsDialog({
    installed: isStandalone(),
    onLocale: changeLocale,
    onToday: goToday,
    onInstall: installApp,
    onExport: exportData,
    onImport: importData,
  });
}

function refreshToday() {
  const next = todayKey();
  if (next === currentToday) return;
  currentToday = next;
  render();
}

function bindEvents() {
  byId("prevMonth").onclick = () => shiftMonth(-1);
  byId("nextMonth").onclick = () => shiftMonth(1);
  byId("todayButton").onclick = goToday;
  byId("settingsButton").onclick = openSettings;

  byId("days").addEventListener("click", (event) => {
    if (Date.now() < suppressClickUntil) return;
    const button = event.target.closest("button.day[data-date]");
    if (button) openDay(button.dataset.date);
  });

  const calendar = byId("calendar");
  calendar.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  calendar.addEventListener("pointerup", (event) => {
    if (!swipe || swipe.id !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    suppressClickUntil = Date.now() + 350;
    shiftMonth(dx < 0 ? 1 : -1);
  });
  calendar.addEventListener("pointercancel", () => {
    swipe = null;
  });

  document.addEventListener("keydown", (event) => {
    if (document.querySelector("dialog[open]")) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      shiftMonth(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      shiftMonth(1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goToday();
    }
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    const button = byId("installButton");
    if (button) {
      button.disabled = true;
      button.textContent = t("installed");
    }
    const settingsDialog = byId("settingsDialog");
    const message = byId("settingsMessage");
    if (settingsDialog?.open && message) {
      message.textContent = t("installDone");
      message.hidden = false;
      message.classList.remove("is-error");
    } else {
      showToast(t("installDone"));
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshToday();
  });
  window.setInterval(refreshToday, 60000);
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const start = async () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    try {
      const scope = new URL("../", import.meta.url);
      const registration = await navigator.serviceWorker.register(
        new URL("sw.js", scope),
        {
          scope: scope.href,
          updateViaCache: "none",
        },
      );
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) registration.update().catch(() => {});
      });
    } catch (error) {
      console.warn("Hibi: service worker не зарегистрирован", error);
    }
  };
  if (document.readyState === "complete") {
    start();
  } else {
    window.addEventListener("load", start, { once: true });
  }
}

function init() {
  initStaticText();
  render();
  bindEvents();
  persist();
  cleanQuery();
  registerServiceWorker();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
