// FILE: background.js
let iconAnimInterval = null;
let iconPhase = 0;
let isRenderingIcon = false;
let isTimerActiveInMemory = false;

function updateActionTitle() {
  const isRu = /^ru\b/i.test(navigator.language || '');
  chrome.action.setTitle({ title: isRu ? 'Простой Таймер' : 'Simple Timer' });
}

function createIconCanvas(size) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(size, size);
  }
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

function renderIconToSize(size, scale, phase, isRunning) {
  const canvas = createIconCanvas(size);
  const ctx = canvas.getContext('2d');
  const s = size / 32;
  const cx = size / 2;
  const cy = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * s, scale * s);
  ctx.translate(-16, -16);

  if (!isRunning) {
    ctx.fillStyle = '#3b82f6';
    drawRoundedRect(ctx, 1, 1, 30, 30, 8);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(16, 16, 10.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(16, 9);
    ctx.moveTo(16, 16);
    ctx.lineTo(21.5, 16);
    ctx.stroke();
  } else {
    const mix = (Math.sin(phase) + 1) / 2;
    const r = Math.round(255 * (1 - mix));
    const g = Math.round(10 + 95 * mix);
    const b = Math.round(35 + 220 * mix);
    const fullColor = `rgb(${r}, ${g}, ${b})`;

    ctx.fillStyle = fullColor;
    drawRoundedRect(ctx, 0.5, 0.5, 31, 31, 8.5);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(10, 15, 28, 0.55)';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(16, 7);
    ctx.moveTo(16, 16);
    ctx.lineTo(23.5, 16);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(16, 16);
    ctx.lineTo(16, 7);
    ctx.moveTo(16, 16);
    ctx.lineTo(23.5, 16);
    ctx.stroke();
  }

  ctx.restore();
  return ctx.getImageData(0, 0, size, size);
}

function drawClockIcon(scale = 1.0, phase = 0, isRunning = false) {
  if (isRenderingIcon) return;
  isRenderingIcon = true;

  try {
    const img32 = renderIconToSize(32, scale, phase, isRunning);
    const img64 = renderIconToSize(64, scale, phase, isRunning);
    chrome.action.setIcon({ imageData: { 32: img32, 64: img64 } }, () => {
      void chrome.runtime.lastError;
      isRenderingIcon = false;
    });
  } catch (e) {
    isRenderingIcon = false;
  }
}

function startIconPulse() {
  isTimerActiveInMemory = true;
  if (iconAnimInterval) return;

  iconPhase = 0;
  isRenderingIcon = false;
  drawClockIcon(0.93, 0, true);
  chrome.alarms.create('iconKeepAlive', { periodInMinutes: 0.4 });

  iconAnimInterval = setInterval(() => {
    if (!isTimerActiveInMemory) return;
    iconPhase += 0.14;
    const pulse = (Math.sin(iconPhase) + 1) / 2;
    const scale = 0.86 + pulse * 0.14;
    drawClockIcon(scale, iconPhase, true);
  }, 55);
}

function stopIconPulse() {
  isTimerActiveInMemory = false;
  if (iconAnimInterval) {
    clearInterval(iconAnimInterval);
    iconAnimInterval = null;
  }
  chrome.alarms.clear('iconKeepAlive');
  isRenderingIcon = false;
  drawClockIcon(1.0, 0, false);
}

function triggerSingleAlert() {
  chrome.storage.local.get(['endTime', 'timerLabel', 'lastAlertEndTime'], (data) => {
    const endTime = data.endTime;
    if (!endTime || data.lastAlertEndTime === endTime) return;

    stopIconPulse();
    chrome.alarms.clear('timerAlarm');
    chrome.storage.local.set({ lastAlertEndTime: endTime }, () => {
      chrome.storage.local.remove(['endTime', 'timerLabel', 'activePresetIndex']);

      const alertUrl = chrome.runtime.getURL('alert.html');
      chrome.windows.getAll({ populate: true }, (wins) => {
        const existing = wins.find((w) => w.tabs && w.tabs.some((t) => t.url && t.url.startsWith(alertUrl)));
        if (existing) {
          chrome.windows.update(existing.id, { focused: true });
          return;
        }

        const winW = 340;
        const winH = 220;
        const query = encodeURIComponent(data.timerLabel || '');

        chrome.windows.getLastFocused((focusedWin) => {
          void chrome.runtime.lastError;
          const createOpts = {
            url: `alert.html?label=${query}`,
            type: 'popup',
            width: winW,
            height: winH,
            focused: true
          };

          if (focusedWin && typeof focusedWin.left === 'number' && typeof focusedWin.width === 'number') {
            createOpts.left = Math.round(focusedWin.left + (focusedWin.width - winW) / 2);
            createOpts.top = Math.round(focusedWin.top + (focusedWin.height - winH) / 2);
          }

          chrome.windows.create(createOpts);
        });
      });
    });
  });
}

function syncIconWithStorage() {
  updateActionTitle();
  chrome.storage.local.get(['endTime'], (data) => {
    if (data.endTime && data.endTime > Date.now()) {
      startIconPulse();
    } else if (!isTimerActiveInMemory) {
      stopIconPulse();
    }
  });
}

chrome.runtime.onInstalled.addListener(syncIconWithStorage);
chrome.runtime.onStartup.addListener(syncIconWithStorage);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.endTime) {
    const newVal = changes.endTime.newValue;
    if (newVal && newVal > Date.now()) {
      startIconPulse();
    } else {
      stopIconPulse();
    }
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'START_TIMER') {
    isTimerActiveInMemory = true;
    startIconPulse();
    chrome.storage.local.remove(['lastAlertEndTime']);
    chrome.storage.local.set({ endTime: msg.endTime, timerLabel: msg.label });
    chrome.alarms.create('timerAlarm', { when: msg.endTime });
  } else if (msg.action === 'STOP_TIMER') {
    stopIconPulse();
    chrome.alarms.clear('timerAlarm');
    chrome.storage.local.remove(['endTime', 'timerLabel', 'activePresetIndex', 'lastAlertEndTime']);
  } else if (msg.action === 'TIMER_DONE_NOW') {
    triggerSingleAlert();
  }
  if (sendResponse) sendResponse({ ok: true });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'iconKeepAlive') {
    syncIconWithStorage();
  } else if (alarm.name === 'timerAlarm') {
    triggerSingleAlert();
  }
});

syncIconWithStorage();
