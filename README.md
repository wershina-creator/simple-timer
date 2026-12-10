<!-- FILE: README.md -->
# Simple Timer / Простой Таймер

[English](#simple-timer) | [Русский](#простой-таймер)

<table>
  <tr>
    <th align="center">Idle / Ожидание</th>
    <th align="center">Active / Отсчёт</th>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/idle.png" height="320"></td>
    <td align="center"><img src="screenshots/active.png" height="320"></td>
  </tr>
  <tr>
    <th align="center">Active 2 / Отсчёт 2</th>
    <th align="center">Alert / Сигнал</th>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/active2.png" height="320"></td>
    <td align="center"><img src="screenshots/alert.png" height="220"></td>
  </tr>
</table>

---

## Simple Timer

An aesthetic, lightweight countdown timer extension for Chromium-based browsers (Google Chrome, Microsoft Edge, Brave, Yandex Browser) and Mozilla Firefox (`Manifest V3`).

### Features
* **Automatic Language Detection:** Automatically adapts the interface, built-in user guide, and completion alert to your browser language (Russian for `ru`, English for all other locales).
* **Live Particle Physics:** Clicking a quick preset sends a stream of glowing energy particles from the selected slot into the central dial, creating gentle golden surface ripples on impact. Starting a custom timer radiates ambient particles outward from the dial.
* **Smooth Animated Dial:** 60 FPS hardware-accelerated glow and caustic light reflection rendered on `<canvas>`.
* **Intuitive Pointer & Wheel Controls:**
  * Scroll the **mouse wheel** or **click and drag up/down** directly on hours, minutes, or seconds (pointer capture keeps adjusting smoothly even if the cursor moves horizontally outside the dial).
  * Click any of the **8 quick preset slots** to launch immediately; scroll or drag vertically over the left half of a slot to adjust minutes (`00..59`) or the right half for seconds (`00..59`).
* **Dynamic Toolbar Icon:** While a timer is running, the browser toolbar icon smoothly pulses and shifts between bright red and bright blue.
* **Centered Polyphonic Alert:** When time is up, a centered popup window opens with a gentle, synthesized A-major harmonic chime (`Web Audio API`) that can be dismissed with a click or `Enter`, `Esc`, or `Space`.

### Installation

#### Google Chrome / Microsoft Edge / Brave
1. Download the archive from the **Releases** section (or click **Code** -> **Download ZIP**) and extract it to a folder.
2. Open your browser's extensions page (`chrome://extensions`, `edge://extensions`, or `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted folder.

#### Mozilla Firefox
1. Open **`about:debugging#/runtime/this-firefox`** in the address bar.
2. Click **Load Temporary Add-on…** and select the `manifest.json` file from the project folder.

### Project Structure
* `manifest.json` — Extension configuration (`Manifest V3`) for Chromium and Firefox.
* `popup.html` / `ui.js` — Layout, styles, and auto-localized interface controls.
* `guide.js` — Built-in localized user guide and smooth `<canvas>` dial renderer.
* `particles.js` — Particle stream engine and surface ripple animations.
* `popup.js` — Countdown logic, wheel/pointer-capture drag controls, and local storage persistence.
* `background.js` — Background service worker (`chrome.alarms` scheduling, duplicate-window protection, and animated toolbar icon).
* `alert.html` / `alert.js` — Screen-centered completion popup window and `Web Audio API` chime synthesizer.

---

## Простой Таймер

Эстетичный и лёгкий таймер обратного отсчёта для браузеров на базе Chromium (Google Chrome, Microsoft Edge, Яндекс.Браузер, Brave) и Mozilla Firefox (`Manifest V3`).

### Особенности
* **Автоопределение языка браузера:** интерфейс, встроенный гайд и окно уведомления автоматически переключаются на русский для русскоязычных браузеров (`ru`) и на английский для всех остальных.
* **Живая физика частиц:** при запуске готового интервала поток светящихся частиц перетекает из выбранного блока в центральный круг и вызывает на его поверхности мягкую золотую рябь. При ручном запуске шар излучает радиальные частицы.
* **Плавная анимация циферблата:** свечение и каустический блик отрисовываются на `<canvas>` с частотой 60 FPS без нагрузки на процессор.
* **Удобное управление мышью:**
  * Крутите **колёсико мыши** или **зажмите левую кнопку мыши и тяните вверх/вниз** на часах, минутах или секундах (захват указателя продолжает менять цифры, даже если увести курсор влево или вправо за пределы блока).
  * Клик по любому из **8 быстрых блоков** мгновенно запускает отсчёт; прокрутка колёсиком или перетаскивание вверх/вниз над левой половиной блока настраивает минуты (`00..59`), над правой — секунды (`00..59`).
* **Динамическая иконка в панели браузера:** во время активного отсчёта иконка расширения плавно пульсирует и переливается с ярко-красного в ярко-синий.
* **Мягкий звуковой сигнал:** по завершении строго по центру экрана открывается окно с бархатистым аккордовым перезвоном (Ля мажор, `Web Audio API`), который закрывается кликом или клавишами `Enter`, `Esc`, `Пробел`.

### Установка

#### Google Chrome / Microsoft Edge / Яндекс.Браузер
1. Скачайте архив из раздела **Releases** (или нажмите **Code** -> **Download ZIP**) и распакуйте его в любую папку.
2. Откройте страницу управления расширениями (`chrome://extensions`, `edge://extensions` или `browser://extensions`).
3. Включите **«Режим разработчика»** (переключатель в правом верхнем углу).
4. Нажмите **«Загрузить распакованное расширение»** и выберите распакованную папку.

#### Mozilla Firefox
1. Откройте в адресной строке **`about:debugging#/runtime/this-firefox`**.
2. Нажмите **«Загрузить временное дополнение…»** и выберите файл `manifest.json` из папки проекта.

### Структура проекта
* `manifest.json` — конфигурация расширения (`Manifest V3`) для Chromium и Firefox.
* `popup.html` / `ui.js` — разметка, стили и локализованные элементы управления.
* `guide.js` — встроенный гайд и плавная `<canvas>`-отрисовка циферблата.
* `particles.js` — движок потоков частиц и поверхностных волн.
* `popup.js` — логика обратного отсчёта, управление колёсиком/перетаскиванием и сохранение настроек.
* `background.js` — фоновый воркер (системные будильники `chrome.alarms`, защита от дублей окон и анимация иконки в трее).
* `alert.html` / `alert.js` — центрированное окно оповещения и синтезатор звукового сигнала (`Web Audio API`).
