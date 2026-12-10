// FILE: particles.js
var particleLayer = document.getElementById('particleLayer');
let particleTimerId = null, hasActivePresetStream = false;

function spawnInnerGoldWave(dialEl, angleRad) {
  if (!hasActivePresetStream || !dialEl || !dialEl.classList.contains('counting')) return;
  const activeWaves = dialEl.querySelectorAll('.surface-spark');
  if (activeWaves.length >= 10) activeWaves.item(0).remove();
  const radius = dialEl.offsetWidth / 2, hitX = radius + Math.cos(angleRad) * radius, hitY = radius + Math.sin(angleRad) * radius;
  const ripple = document.createElement('span');
  ripple.className = 'surface-spark';
  Object.assign(ripple.style, { width: '26px', height: '26px', left: `${(hitX - 13).toFixed(1)}px`, top: `${(hitY - 13).toFixed(1)}px`, borderRadius: '50%', background: 'transparent', border: '1.4px solid rgba(255,250,232,0.42)', boxShadow: '0 0 8px 1px rgba(255,244,205,0.24)', filter: 'blur(1.4px)' });
  dialEl.appendChild(ripple);
  const anim = ripple.animate([{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1.4)', opacity: 0.28, offset: 0.12 }, { transform: 'scale(8.68)', opacity: 0.14, offset: 0.52 }, { transform: 'scale(15.5)', opacity: 0 }], { duration: 13800 + Math.random() * 2700, easing: 'cubic-bezier(0.14,0.72,0.3,1)', fill: 'forwards' });
  anim.onfinish = () => ripple.remove();
}

function spawnEnergyPixel(slotEl, dialEl, initProg = 0) {
  const layer = window.particleLayer || document.getElementById('particleLayer');
  if (!hasActivePresetStream || !slotEl || !dialEl || !layer) return;
  const sR = slotEl.getBoundingClientRect(), dR = dialEl.getBoundingClientRect(), rad = dR.width / 2;
  const startX = sR.left + 6 + Math.random() * (sR.width - 12), startY = sR.top + 3 + Math.random() * 8;
  const angle = (32 + Math.random() * 116) * (Math.PI / 180);
  const dx = dR.left + rad + Math.cos(angle) * (rad - 1) - startX, dy = dR.top + rad + Math.sin(angle) * (rad - 1) - startY;
  const px = document.createElement('span'); px.className = 'energy-pixel';
  const sz = (1.8 + Math.random() * 1.5).toFixed(1), dur = 8580 + Math.random() * 3630, sway = (Math.random() - 0.5) * 11, ph = Math.random() * Math.PI * 2;
  Object.assign(px.style, { width: `${sz}px`, height: `${sz}px`, left: `${startX}px`, top: `${startY}px` });
  layer.appendChild(px);
  const kf = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14, ease = t * t * (3 - 2 * t), x = dx * ease + Math.sin(t * Math.PI * 2 + ph) * sway * Math.sin(t * Math.PI), y = dy * ease;
    const op = t < 0.14 ? (t / 0.14) * 0.82 : (t < 0.88 ? 0.82 + ((t - 0.14) / 0.74) * 0.18 : (1 - t) / 0.12);
    const mix = Math.pow(t, 0.9), r = Math.round(58 + 187 * mix), g = Math.round(178 + 24 * mix), b = Math.round(156 - 14 * mix);
    return { transform: `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${(0.5 + Math.sin(t * Math.PI * 0.85) * 0.55).toFixed(2)})`, opacity: Math.max(0, op).toFixed(2), backgroundColor: `rgb(${r},${g},${b})`, boxShadow: `0 0 6px 1px rgba(${r},${g},${b},0.65)`, filter: `brightness(${(1.05 + mix * 0.25).toFixed(2)})` };
  });
  const anim = px.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' });
  if (initProg > 0) anim.currentTime = dur * initProg;
  anim.onfinish = () => { px.remove(); if (hasActivePresetStream) spawnInnerGoldWave(dialEl, angle); };
}

function spawnRadialOutwardPixel(dialEl, initProg = 0) {
  const layer = window.particleLayer || document.getElementById('particleLayer');
  if (!dialEl || !layer) return;
  const dR = dialEl.getBoundingClientRect(), rad = dR.width / 2, ang = Math.random() * Math.PI * 2, dX = Math.cos(ang), dY = Math.sin(ang);
  const startX = dR.left + rad + dX * (rad - 1), startY = dR.top + rad + dY * (rad - 1);
  const maxX = dX > 0.001 ? (window.innerWidth - 10 - startX) / dX : (dX < -0.001 ? (10 - startX) / dX : Infinity);
  const maxY = dY > 0.001 ? (window.innerHeight - 10 - startY) / dY : (dY < -0.001 ? (10 - startY) / dY : Infinity);
  const dist = Math.max(24, Math.min(maxX, maxY)) * (0.82 + Math.random() * 0.16), dx = dX * dist, dy = dY * dist;
  const px = document.createElement('span'); px.className = 'energy-pixel';
  const sz = (1.7 + Math.random() * 1.6).toFixed(1), dur = 8400 + Math.random() * 3600, sway = (Math.random() - 0.5) * 12, ph = Math.random() * Math.PI * 2;
  Object.assign(px.style, { width: `${sz}px`, height: `${sz}px`, left: `${startX.toFixed(1)}px`, top: `${startY.toFixed(1)}px`, boxShadow: '0 0 6px 1px rgba(245,202,142,0.55)' });
  layer.appendChild(px);
  const kf = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14, ease = 1 - Math.pow(1 - t, 1.55), w = Math.sin(t * Math.PI * 2 + ph) * sway * Math.sin(t * Math.PI);
    const op = t < 0.15 ? (t / 0.15) * 0.88 : 0.88 * Math.pow(1 - (t - 0.15) / 0.85, 1.7), fc = Math.pow(t, 0.9);
    return { transform: `translate3d(${(dx * ease - dY * w).toFixed(2)}px,${(dy * ease + dX * w).toFixed(2)}px,0) scale(${Math.max(0.25, 0.95 - t * 0.55).toFixed(2)})`, opacity: Math.max(0, op).toFixed(3), backgroundColor: `rgb(${Math.round(245 - 130 * fc)},${Math.round(202 - 57 * fc)},${Math.round(142 - 22 * fc)})`, filter: `brightness(${(1.25 - fc * 0.75).toFixed(2)})` };
  });
  const anim = px.animate(kf, { duration: dur, easing: 'linear', fill: 'forwards' });
  if (initProg > 0) anim.currentTime = dur * initProg;
  anim.onfinish = () => px.remove();
}

function startPixelStream(slotEl, dialEl) {
  stopPixelStream();
  if (!dialEl) return;
  if (!slotEl) { hasActivePresetStream = false; for (let i = 1; i <= 24; i++) spawnRadialOutwardPixel(dialEl, (i / 25) * 0.92); particleTimerId = setInterval(() => spawnRadialOutwardPixel(dialEl, 0), 315); return; }
  hasActivePresetStream = true;
  for (let i = 1; i <= 32; i++) spawnEnergyPixel(slotEl, dialEl, (i / 33) * 0.94);
  particleTimerId = setInterval(() => spawnEnergyPixel(slotEl, dialEl, 0), 202);
}

function stopPixelStream() {
  hasActivePresetStream = false; clearInterval(particleTimerId); particleTimerId = null;
  const layer = window.particleLayer || document.getElementById('particleLayer');
  if (layer) layer.innerHTML = '';
  document.querySelectorAll('.surface-spark').forEach((el) => el.remove());
}
