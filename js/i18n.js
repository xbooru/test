import { statusText } from "./statuses.js";
import { parseDateKey } from "./dates.js";

const STRINGS = {
  appTitle: { ja: "Hibi カレンダー", ru: "Hibi — календарь" },
  settings: { ja: "設定", ru: "Настройки" },
  prevMonth: { ja: "前の月", ru: "Предыдущий месяц" },
  nextMonth: { ja: "次の月", ru: "Следующий месяц" },
  todayJump: { ja: "今日に移動", ru: "Перейти к сегодняшнему дню" },
  dayDialog: { ja: "日の設定", ru: "Настройки дня" },
  statusHeading: { ja: "日の種類", ru: "Тип дня" },
  holiday: { ja: "祝日", ru: "Праздник" },
  holidayHint: {
    ja: "日付の数字がオレンジ色になります",
    ru: "Число выделится цветом",
  },
  save: { ja: "保存", ru: "Сохранить" },
  cancel: { ja: "キャンセル", ru: "Отмена" },
  reset: { ja: "リセット", ru: "Сбросить" },
  close: { ja: "閉じる", ru: "Закрыть" },
  language: { ja: "言語", ru: "Язык" },
  todayAction: { ja: "今日へ", ru: "К сегодняшнему дню" },
  install: { ja: "アプリをインストール", ru: "Установить приложение" },
  installed: { ja: "インストール済み", ru: "Приложение установлено" },
  exportData: { ja: "JSONを書き出す", ru: "Экспорт JSON" },
  importData: { ja: "JSONを読み込む", ru: "Импорт JSON" },
  dataNote: {
    ja: "データはこの端末だけに保存されます",
    ru: "Данные хранятся только на этом устройстве",
  },
  about: {
    ja: "Hibi 1.2.2 · オフラインカレンダー",
    ru: "Hibi 1.2.2 · офлайн-календарь",
  },
  importConfirm: {
    ja: "今のデータを、ファイルの内容に置き換えますか？",
    ru: "Заменить текущие данные содержимым файла?",
  },
  importError: {
    ja: "ファイルを読み込めませんでした",
    ru: "Не удалось загрузить файл",
  },
  importSuccess: { ja: "読み込みました", ru: "Данные загружены" },
  exportSuccess: { ja: "書き出しました", ru: "Файл сохранён" },
  exportError: {
    ja: "書き出しに失敗しました",
    ru: "Не удалось сохранить файл",
  },
  storageError: {
    ja: "データを保存できませんでした",
    ru: "Не удалось сохранить данные",
  },
  installDone: {
    ja: "インストールしました",
    ru: "Приложение установлено",
  },
  installIos: {
    ja: "共有ボタン →「ホーム画面に追加」",
    ru: "«Поделиться» → «На экран „Домой“»",
  },
  installAndroid: {
    ja: "ブラウザのメニューから「アプリをインストール」",
    ru: "Меню браузера → «Установить приложение»",
  },
  installGeneric: {
    ja: "ブラウザのメニューからインストールしてください",
    ru: "Откройте меню браузера и выберите установку приложения",
  },
};

const WEEKDAYS = {
  ja: ["M", "T", "W", "T", "F", "S", "S"],
  ru: ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"],
};

const WEEKDAY_LONG = {
  ja: ["日", "月", "火", "水", "木", "金", "土"],
  ru: [
    "воскресенье",
    "понедельник",
    "вторник",
    "среда",
    "четверг",
    "пятница",
    "суббота",
  ],
};

const MONTHS_GENITIVE = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

let currentLocale = "ja";

export function getLocale() {
  return currentLocale;
}

export function setLocale(locale) {
  currentLocale = locale === "ru" ? "ru" : "ja";
  return currentLocale;
}

export function t(key, vars = {}) {
  const entry = STRINGS[key];
  if (!entry) return key;
  const text = entry[currentLocale] ?? entry.ja ?? key;
  return String(text).replace(/\{(\w+)\}/g, (_, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : "",
  );
}

export function weekdays() {
  return WEEKDAYS[currentLocale];
}

export function formatLongDate(dateKey) {
  const date = parseDateKey(dateKey);
  if (!date) return "";
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const weekday = WEEKDAY_LONG[currentLocale][date.getDay()];
  if (currentLocale === "ja") {
    return `${year}年${month + 1}月${day}日（${weekday}）`;
  }
  return `${weekday}, ${day} ${MONTHS_GENITIVE[month]} ${year}\u00a0г.`;
}

export function formatDayAria(dateKey, day) {
  const date = parseDateKey(dateKey);
  if (!date) return "";
  const status = statusText(day.status, currentLocale);
  const parts = [formatLongDate(dateKey)];
  parts.push(
    status.detail ? `${status.label}、${status.detail}` : status.label,
  );
  if (day.holiday) parts.push(currentLocale === "ja" ? "祝日" : "праздник");
  return parts.join(currentLocale === "ja" ? "、" : ", ");
}

export function installHint() {
  const ua = navigator.userAgent || "";
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIos) return t("installIos");
  if (/Android/i.test(ua)) return t("installAndroid");
  return t("installGeneric");
}
