// FILE: popup.js
const presetSlots = Array.from(document.querySelectorAll('.preset-slot'));
document.addEventListener('selectstart', (e) => e.preventDefault());
document.addEventListener('dragstart', (e) => e.preventDefault());
helpBtn.addEventListener('click', () => { if (!isTimerRunning) guideOverlay.classList.remove('hidden'); });
closeGuideBtn.addEventListener('click', () => guideOverlay.classList.add('hidden'));
guideOverlay.addEventListener('click', (e) => { if (e.target === guideOverlay) guideOverlay.classList.add('hidden'); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !guideOverlay.classList.contains('hidden')) guideOverlay.classList.add('hidden'); });
let intervalId = null, isTimerRunning = false, lastSecondRendered = null, currentH = 0, currentM = 0, currentS = 0;
const DEFAULT_PRESETS = ['00:30', '01:00', '03:00', '05:00', '10:00', '15:00', '20:00', '30:00'];
const pad2 = (n) => String(Math.max(0, n)).padStart(2, '0'), formatMS = (t) => `${pad2(Math.min(59, Math.floor(t / 60)))}:${pad2(t % 60)}`, formatHMS = (t) => { const h = Math.floor(t / 3600); return h > 0 ? `${pad2(h)}:${formatMS(t % 3600)}` : formatMS(t); };
const renderDial = (h, m, s) => { hourEl.textContent = pad2(h); minEl.textContent = pad2(m); secEl.textContent = pad2(s); }, saveMainTime = (h, m, s) => chrome.storage.local.set({ savedHours: h, savedMinutes: m, savedSeconds: s });
function setMainTime(h, m, s, save = true) { currentH = Math.max(0, Math.min(99, parseInt(h, 10) || 0)); currentM = Math.max(0, Math.min(59, parseInt(m, 10) || 0)); currentS = Math.max(0, Math.min(59, parseInt(s, 10) || 0)); renderDial(currentH, currentM, currentS); if (save) saveMainTime(currentH, currentM, currentS); }
function parsePresetText(raw) { const c = String(raw || '').trim(); if (!c) return 0; if (c.includes(':')) { const p = c.split(':'); return Math.max(0, Math.min(59, parseInt(p.at(0), 10) || 0)) * 60 + Math.max(0, Math.min(59, parseInt(p.at(1), 10) || 0)); } return Math.max(0, Math.min(59, parseInt(c, 10) || 0)) * 60; }
const savePresets = () => chrome.storage.local.set({ customPresets: presetSlots.map((s) => s.textContent) }), restoreSavedTime = () => chrome.storage.local.get(['savedHours', 'savedMinutes', 'savedSeconds'], (d) => setMainTime(d.savedHours || 0, d.savedMinutes || 0, d.savedSeconds || 0, false));
function bindPartControls(el, getV, setV, maxV, wrap = true) {
  const stepVal = (dir) => { if (isTimerRunning) return; let v = getV() + dir; setV(wrap ? (v > maxV ? 0 : (v < 0 ? maxV : v)) : Math.max(0, Math.min(maxV, v))); renderDial(currentH, currentM, currentS); saveMainTime(currentH, currentM, currentS); };
  el.addEventListener('wheel', (e) => { e.preventDefault(); stepVal(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  let startY = null, acc = 0, activeId = null;
  el.addEventListener('pointerdown', (e) => { if (!isTimerRunning && e.button === 0) { e.preventDefault(); startY = e.clientY; acc = 0; activeId = e.pointerId; el.setPointerCapture(e.pointerId); } });
  el.addEventListener('pointermove', (e) => { if (startY === null || e.pointerId !== activeId) return; acc += startY - e.clientY; startY = e.clientY; while (Math.abs(acc) >= 12) { stepVal(acc > 0 ? 1 : -1); acc += acc > 0 ? -12 : 12; } });
  const endDrag = (e) => { if (e.pointerId === activeId) { startY = null; activeId = null; if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId); } };
  el.addEventListener('pointerup', endDrag);
  el.addEventListener('pointercancel', endDrag);
}
bindPartControls(hourEl, () => currentH, (v) => { currentH = v; }, 99, false); bindPartControls(minEl, () => currentM, (v) => { currentM = v; }, 59, true); bindPartControls(secEl, () => currentS, (v) => { currentS = v; }, 59, true);
function setRunningState(run) { isTimerRunning = run; startBtn.disabled = run; resetTimeBtn.disabled = run; helpBtn.disabled = run; if (run) guideOverlay.classList.add('hidden'); mainDial.classList.toggle('counting', run); presetsContainer.classList.toggle('locked', run); if (!run) { lastSecondRendered = null; if (typeof stopPixelStream === 'function') stopPixelStream(); startBtn.classList.remove('running'); startBtn.textContent = isRu ? 'Старт' : 'Start'; presetSlots.forEach((s) => s.classList.remove('active')); chrome.storage.local.remove(['activePresetIndex']); } else { startBtn.classList.add('running'); startBtn.textContent = isRu ? 'Отсчёт' : 'Running'; } }
function launchTimer(sec, idx = -1) { if (isTimerRunning || sec <= 0) return; presetSlots.forEach((s, i) => s.classList.toggle('active', i === idx)); const endTime = Date.now() + sec * 1000; const tStr = formatHMS(sec); chrome.storage.local.set({ activePresetIndex: idx }); chrome.runtime.sendMessage({ action: 'START_TIMER', endTime, label: isRu ? `Таймер на ${tStr}` : `Timer: ${tStr}` }); startCountdown(endTime, idx); }
function startCountdown(endTime, idx = -1) { clearInterval(intervalId); lastSecondRendered = null; setRunningState(true); requestAnimationFrame(() => { if (isTimerRunning && typeof startPixelStream === 'function') startPixelStream(idx >= 0 ? presetSlots.at(idx) : null, mainDial); }); const tick = () => { const rem = Math.max(0, Math.ceil((endTime - Date.now()) / 1000)); if (rem !== lastSecondRendered) { lastSecondRendered = rem; renderDial(Math.floor(rem / 3600), Math.floor((rem % 3600) / 60), rem % 60); } if (rem <= 0) { clearInterval(intervalId); setRunningState(false); restoreSavedTime(); chrome.runtime.sendMessage({ action: 'TIMER_DONE_NOW' }); } }; tick(); intervalId = setInterval(tick, 100); }
resetTimeBtn.addEventListener('click', () => { if (!isTimerRunning) setMainTime(0, 0, 0, true); });
presetSlots.forEach((slot, i) => {
  const adjustSlot = (isMin, dir) => { const tot = parsePresetText(slot.textContent); let m = Math.floor(tot / 60), s = tot % 60; if (isMin) { m += dir; if (m > 59) m = 0; if (m < 0) m = 59; } else { s += dir; if (s > 59) s = 0; if (s < 0) s = 59; } slot.textContent = formatMS(m * 60 + s); savePresets(); };
  slot.addEventListener('wheel', (e) => { e.preventDefault(); if (!isTimerRunning) adjustSlot((e.clientX - slot.getBoundingClientRect().left) < (slot.getBoundingClientRect().width / 2), e.deltaY < 0 ? 1 : -1); }, { passive: false });
  let sY = null, acc = 0, dragged = false, isLeft = true, activeId = null;
  slot.addEventListener('pointerdown', (e) => { if (!isTimerRunning && e.button === 0) { e.preventDefault(); sY = e.clientY; acc = 0; dragged = false; activeId = e.pointerId; isLeft = (e.clientX - slot.getBoundingClientRect().left) < (slot.getBoundingClientRect().width / 2); slot.setPointerCapture(e.pointerId); } });
  slot.addEventListener('pointermove', (e) => { if (sY === null || e.pointerId !== activeId) return; const dy = sY - e.clientY; if (Math.abs(dy) > 3) dragged = true; acc += dy; sY = e.clientY; while (Math.abs(acc) >= 12) { adjustSlot(isLeft, acc > 0 ? 1 : -1); acc += acc > 0 ? -12 : 12; } });
  const endSlotDrag = (e) => { if (e.pointerId === activeId) { sY = null; activeId = null; if (slot.hasPointerCapture(e.pointerId)) slot.releasePointerCapture(e.pointerId); } };
  slot.addEventListener('pointerup', endSlotDrag);
  slot.addEventListener('pointercancel', endSlotDrag);
  slot.addEventListener('click', () => { if (isTimerRunning || dragged) { dragged = false; return; } const sec = parsePresetText(slot.textContent); if (sec > 0) { setMainTime(0, Math.floor(sec / 60), sec % 60, true); launchTimer(sec, i); } });
});
startBtn.addEventListener('click', () => { if (!isTimerRunning) { saveMainTime(currentH, currentM, currentS); launchTimer(currentH * 3600 + currentM * 60 + currentS, -1); } });
stopBtn.addEventListener('click', () => { clearInterval(intervalId); setRunningState(false); chrome.runtime.sendMessage({ action: 'STOP_TIMER' }); restoreSavedTime(); });
chrome.storage.local.get(['endTime', 'customPresets', 'savedHours', 'savedMinutes', 'savedSeconds', 'activePresetIndex'], (d) => { const saved = Array.isArray(d.customPresets) && d.customPresets.length === 8 ? d.customPresets : DEFAULT_PRESETS; presetSlots.forEach((s, i) => { const v = saved.at(i); if (v) s.textContent = formatMS(parsePresetText(v)); }); setMainTime(d.savedHours || 0, d.savedMinutes || 0, d.savedSeconds || 0, false); if (d.endTime && d.endTime > Date.now()) { const idx = typeof d.activePresetIndex === 'number' ? d.activePresetIndex : -1; presetSlots.forEach((s, i) => s.classList.toggle('active', i === idx)); startCountdown(d.endTime, idx); } });
