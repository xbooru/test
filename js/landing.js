import { installHint, setLocale } from "./i18n.js";
import { daysInMonth, firstWeekdayMonday } from "./dates.js";

setLocale("ru");

function buildPreview() {
  const container = document.getElementById("previewDays");
  if (!container) return;

  const fragment = document.createDocumentFragment();
  const first = firstWeekdayMonday(2025, 9);
  for (let index = 0; index < first; index += 1) {
    const blank = document.createElement("span");
    blank.className = "preview-day preview-day--empty";
    fragment.append(blank);
  }

  const closed = new Set([17, 18]);
  const total = daysInMonth(2025, 9);
  for (let day = 1; day <= total; day += 1) {
    const cell = document.createElement("span");
    cell.className = "preview-day";
    cell.textContent = String(day);
    if (closed.has(day)) cell.dataset.status = "closed";
    if (day === 13) cell.classList.add("is-holiday");
    fragment.append(cell);
  }

  container.append(fragment);
}

function setupInstall() {
  const button = document.getElementById("installButton");
  const label = document.getElementById("installLabel");
  const hint = document.getElementById("installHint");
  if (!button) return;

  let deferredPrompt = null;

  function showHint(message) {
    if (!hint) return;
    hint.textContent = message;
    hint.hidden = false;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
  });

  button.addEventListener("click", async () => {
    if (!deferredPrompt) {
      showHint(installHint());
      return;
    }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice?.outcome === "accepted") {
        if (label) label.textContent = "Установлено";
        button.disabled = true;
        if (hint) hint.hidden = true;
      }
    } catch {
      showHint(installHint());
    }
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (label) label.textContent = "Установлено";
    button.disabled = true;
    if (hint) hint.hidden = true;
  });
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const start = async () => {
    try {
      await navigator.serviceWorker.register(
        new URL("../sw.js", import.meta.url),
        {
          scope: new URL("../", import.meta.url).href,
          updateViaCache: "none",
        },
      );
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

buildPreview();
setupInstall();
registerServiceWorker();
