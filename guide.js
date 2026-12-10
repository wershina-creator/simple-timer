// FILE: guide.js
const guideOverlay = mk('div', 'guide-overlay hidden', 'guideOverlay');
const card = mk('div', 'guide-card');
const closeGuideBtn = mk('button', '', 'closeGuideBtn', isRu ? 'Понятно' : 'Got it');

card.appendChild(mk('h4', '', '', isRu ? 'Как пользоваться таймером' : 'How to Use Simple Timer'));

const guideItems = isRu ? [
  ['Настройка на круге: ', 'крутите колёсико мышки или зажмите левую кнопку мыши и тяните вверх/вниз (курсор можно уводить в сторону).'],
  ['Быстрый запуск: ', 'клик по блоку запускает таймер.'],
  ['Настройка блоков: ', 'колёсико мышки или перетаскивание вверх/вниз (слева — минуты, справа — секунды).'],
  ['Сброс ↻ и Стоп: ', 'обнуляют время или прерывают отсчёт.'],
  ['Сигнал: ', 'по окончании по центру экрана откроется окно со звуком.']
] : [
  ['Main Dial: ', 'scroll the mouse wheel or click and drag up/down on hours, minutes, or seconds (even if the cursor moves aside).'],
  ['Quick Launch: ', 'click any of the 8 preset blocks to start immediately.'],
  ['Edit Presets: ', 'scroll or drag up/down on the left half (minutes) or right half (seconds).'],
  ['Reset ↻ & Stop: ', 'clear the dial or cancel the active countdown.'],
  ['Alarm: ', 'a centered popup window with a gentle chime opens when time is up.']
];

guideItems.forEach((pair) => {
  const p = mk('p', 'guide-text');
  p.append(mk('b', '', '', pair.at(0)), document.createTextNode(pair.at(1)));
  card.appendChild(p);
});

closeGuideBtn.type = 'button';
card.appendChild(closeGuideBtn);
guideOverlay.appendChild(card);
document.body.appendChild(guideOverlay);

(function startSmoothSphereRender() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const size = 276;
  dialCanvas.width = size * dpr;
  dialCanvas.height = size * dpr;
  const ctx = dialCanvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cx = size / 2, cy = size / 2;
  let warmMix = 0, lastT = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const isCounting = mainDial.classList.contains('counting');
    warmMix += ((isCounting ? 1 : 0) - warmMix) * Math.min(1, dt * 6);

    ctx.clearRect(0, 0, size, size);
    const wave = (Math.sin((now / 5200) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
    const r = 108 + wave * 3.4 * warmMix;

    if (warmMix > 0.01) {
      const auraR = r + 14 + wave * 12;
      const aura = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, auraR);
      aura.addColorStop(0, `rgba(245, 218, 178, ${(0.34 + wave * 0.28) * warmMix})`);
      aura.addColorStop(1, 'rgba(245, 218, 178, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.shadowColor = `rgba(0, 0, 0, ${0.28 + wave * 0.05 * warmMix})`;
    ctx.shadowBlur = 14 + wave * 7 * warmMix;
    ctx.shadowOffsetY = 5 + wave * 3 * warmMix;

    if (warmMix < 0.99) {
      ctx.globalAlpha = 1 - warmMix;
      ctx.fillStyle = '#94abc7';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#2d3f54';
      ctx.stroke();
    }

    if (warmMix > 0.01) {
      ctx.globalAlpha = warmMix;
      const sph = ctx.createRadialGradient(cx - r * 0.16, cy - r * 0.32, r * 0.08, cx, cy, r);
      sph.addColorStop(0, '#f5dfc2');
      sph.addColorStop(0.58, '#e6c69e');
      sph.addColorStop(1, '#cfa87c');
      ctx.fillStyle = sph;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    if (warmMix > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      const dx = (1 - wave * 2) * 4;
      const dy = (1 - wave * 2) * 2.5;
      const caustic = ctx.createRadialGradient(cx + 12 + dx, cy + r * 0.56 + dy, 4, cx + 12 + dx, cy + r * 0.56 + dy, r * 0.72);
      caustic.addColorStop(0, `rgba(255, 242, 214, ${(0.25 + wave * 0.38) * warmMix})`);
      caustic.addColorStop(0.55, `rgba(242, 200, 148, ${(0.1 + wave * 0.16) * warmMix})`);
      caustic.addColorStop(1, 'rgba(242, 200, 148, 0)');
      ctx.fillStyle = caustic;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
