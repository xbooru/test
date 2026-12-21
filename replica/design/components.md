# Hibi — component specs

Все компоненты строятся на `css/tokens.css`. Цвета — только через роли, не через hex
в разметке или JavaScript.

## BrandMarks

```
SunDisc
  роль     красный круг-солнце за месяцем (::before) и за карточкой лендинга
  tokens   --color-sun, --radius-pill
  a11y     декоративный слой, aria-hidden
  used on  S01, L01

VerticalWordmark
  роли     «日々» в левом поле приложения, «日々の暦» на лендинге
  tokens   --font-serif, --color-text, --text-*, clamp, safe-area
  a11y     aria-hidden; текст не озвучивается
  used on  S01, L01

PaperGrain
  роль     img/paper-grain.png на body и карточке превью
  tokens   --color-bg
  a11y     декоративный фон, не влияет на контраст текста
  used on  S01, L01
```

Иконка бренда — красный круг `--color-sun` с иероглифом `日` на бумажном
фоне. Прежние четыре цветных квадрата в 1.1.0 заменены.

## MonthHeader

```
MonthHeader
  части    год-кнопка (слева), стрелки ‹ ›, h1 месяц, кнопка настроек (справа)
  layout   год и настройки абсолютно по краям; группа месяца центрируется
  states   default, hover, focus-visible, active, disabled (стрелки на границах нет)
  tokens   --font-serif (через --font-display), --text-month, --color-text,
           --color-text-muted, --color-sun, --shadow-focus, --radius-md
  a11y     h1 = номер месяца; стрелки — <button> с aria-label;
           год — <button> «Перейти к сегодняшнему дню»; настройки — <button> с aria-label
  used on  S01
```

## WeekdayRow

```
WeekdayRow
  layout   7 колонок, M T W T F S S в японской локали; ПН…ВС в русской
  states   default; суббота — --color-weekend-sat; воскресенье — --color-weekend-sun
  tokens   --text-weekday, --font-sans, --color-text
  a11y     aria-hidden; смысл дублируется в aria-label каждой даты
  used on  S01
```

## DayCell

```
DayCell
  variants regular (без заливки), location-a (песочный), location-b (зелёный),
           event (жёлтый), closed-soft (белый), closed-alert (красный)
  sizes    fluid: 7 колонок, пропорция 65:57, минимум 24×24, на 390px ≈ 35×31;
           дата 17px/600, месяц 58px/700
  states   default, hover, active, focus-visible, today (чёрная точка), holiday
           (--color-holiday / --color-holiday-strong), selected (в диалоге)
  tokens   --radius-sm, --text-date, --color-text, --color-holiday*, --color-*
  a11y     <button>, aria-label = дата + тип дня + праздник; пустые клетки aria-hidden
  used on  S01, S03
```

Почему holiday-strong: на песочной, зелёной и красной плашках базовый оранжевый не даёт
4.5:1 для даты 17px. На них используется `.is-holiday` с тёмным `#4F1805`; на фоне,
белой, жёлтой плашке и обычном дне — `#9A3E0B`.

## Legend

```
Legend
  части    swatch 14×14 (без скругления), подпись
  variants regular (контур), filled (заливка), закрытый белый (заливка + hairline)
  tokens   --text-legend, --color-legend-border, статусные цвета
  a11y     <ul>; swatch aria-hidden; текст читается как «Название (часы)»
  used on  S01
```

Показываются только статусы, встречающиеся в текущем месяце, в порядке:
песочная точка → зелёная точка → обычный день → белый выходной → красный выходной →
событие. Это повторяет порядок референсов.

## IconButton

```
IconButton
  sizes    44×44 (touch), 40×40 (desktop compact)
  variants ghost, bordered
  states   default, hover, active, focus-visible, disabled
  tokens   --color-text-muted, --color-accent, --radius-pill, --focus-ring
  a11y     aria-label обязателен; svg aria-hidden
  used on  S01, S02, S03
```

## Button

```
Button
  variants primary (accent), secondary (surface + border), ghost, danger-ghost
  sizes    sm 36px, md 44px, lg 52px
  states   default, hover, active, focus-visible, disabled, loading (сохраняет label)
  tokens   --color-accent/on-accent, --color-surface, --radius-md, --text-base
  a11y     <button>; focus-visible; loading через aria-busy; disabled не убирает label
  used on  S02, S03, S04, L01
```

## SegmentedControl

```
SegmentedControl
  части    группа кнопок в общей рамке
  states   default, selected (accent + on-accent), focus-visible
  tokens   --color-surface-soft, --color-accent, --radius-md
  a11y     role=group + aria-pressed
  used on  S04
```

## DaySheet

```
DaySheet
  размер   bottom sheet на mobile, до 460px; центрируется на desktop
  states   open/closed; выбранный статус; праздник вкл/выкл; ошибка сохранения
  tokens   --color-surface, --radius-lg, --shadow-sheet, --color-text
  a11y     <dialog>, aria-labelledby, Esc, клик по фону, возврат фокуса;
           варианты статуса — <button aria-pressed>
  used on  S02
```

## StatusOption

```
StatusOption
  части    swatch 18×18, название, деталь (часы) 12px
  states   default, hover, selected (2px accent inset), focus-visible
  tokens   --color-surface-soft, --color-accent, статусные цвета
  a11y     aria-pressed; детали читаются вместе с названием
  used on  S02
```

## ToggleRow

```
ToggleRow
  части    видимый чекбокс + название + подсказка
  states   checked, unchecked, focus-visible
  tokens   --color-accent, --color-text-muted
  a11y     настоящий <input type=checkbox> внутри <label>
  used on  S02
```

## SettingsSheet

```
SettingsSheet
  части    язык, «сегодня», установка, экспорт/импорт, версия
  states   install unavailable / installed; toast после импорта
  tokens   --color-surface, --radius-lg, --shadow-sheet
  a11y     <dialog>, заголовок, Esc, focus trap браузера
  used on  S04
```

## Toast

```
Toast
  states   hidden, visible; auto-hide 2600ms
  tokens   --color-text, --color-surface, --shadow-pop, --radius-pill
  a11y     role=status, aria-live=polite; не перехватывает клики
  used on  S01–S04, L01
```

## Landing

```
Landing
  части    wordmark Hibi (Noto Serif), иконка, h1 (Noto Serif), лид, установка,
           ссылка на календарь, примечание, красное солнце за карточкой и
           вертикальное «日々の暦» на широком экране
  states   install prompt доступен / недоступен / iOS; standalone → редирект в app/
  tokens   --color-bg, --color-text, --color-accent, --color-sun, --font-serif
  a11y     один h1, кнопка установки — <button>, ссылка — <a>
  used on  L01
```

## Breakpoints and layout

- Основной экран: `max-width: 448px`, контент 73% ширины, по центру.
- До 360px: уменьшаются поля и межстрочные интервалы, шрифт месяца через `clamp`.
- 600px+: landing становится двухколоночным; приложение остаётся узкой колонкой.
- До 1100px вертикальная надпись на лендинге скрывается, чтобы не выходить за
  поля; в приложении «日々» остаётся в левом поле на всех ширинах.
- Высота: композиция прижата к верху с полем 40–60px на всех экранах. На низких
  экранах контент не вылезает из `100svh` за счёт допустимой прокрутки.
- Поддерживаются `prefers-reduced-motion` и safe-area insets.
