// FILE: ui.js
const isRu = /^ru\b/i.test(navigator.language || '');
const st = document.createElement('style');
st.textContent = [
  '*{box-sizing:border-box;user-select:none}',
  'body{width:350px;margin:0;padding:22px 18px 20px;overflow:hidden;background:radial-gradient(circle at 50% 42%,#3e6da8,#314c70 46%,#243242);font-family:sans-serif;text-align:center}',
  '#particleLayer{position:fixed;inset:0;pointer-events:none;z-index:4}',
  '.energy-pixel,.surface-spark{position:absolute;border-radius:50%;pointer-events:none}',
  '.dial-wrapper{position:relative;z-index:3;display:flex;justify-content:center;align-items:center;margin-bottom:22px}',
  '#dialCanvas{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:276px;height:276px;pointer-events:none;z-index:0}',
  '.main-dial{position:relative;z-index:1;overflow:hidden;width:216px;height:216px;border-radius:50%;background:transparent}',
  '.dial-display{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;pointer-events:none;font-variant-numeric:tabular-nums}',
  '.time-part{width:60px;font-size:52px;font-weight:600;padding:14px 0;border-radius:8px;cursor:ns-resize;line-height:1;pointer-events:auto;color:#243447;transition:color .2s}',
  '.main-dial:not(.counting)+.dial-display .time-part:hover{color:#162230}',
  '.main-dial.counting+.dial-display .time-part,.main-dial.counting+.dial-display .sep{color:#2d5f99!important;text-shadow:0 0 8px #f8f6ee88;cursor:default}',
  '.sep{width:9px;font-size:22px;font-weight:600;padding-bottom:4px;opacity:.65;color:#243447}',
  '.side-icon-btn{position:absolute;top:50%;z-index:10;width:20px;height:20px;padding:0;background:transparent;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:.15s}',
  '#helpBtn{left:calc(50% - 141.5px);transform:translate(-50%,-50%);color:#e4eef8;opacity:.82;font-size:12px;font-weight:700;line-height:1;border-radius:50%;border:1px solid #e4eef888;background:#fff1}',
  '#helpBtn:hover:not(:disabled){opacity:1;color:#fff;border-color:#fff;background:#fff3;transform:translate(-50%,-50%) scale(1.12)}',
  '#helpBtn:disabled{opacity:.22;pointer-events:none}',
  '#resetTimeBtn{left:calc(50% + 141.5px);transform:translate(-50%,-50%);color:#cad8e8;font-size:18px;font-weight:700;line-height:1}',
  '#resetTimeBtn:hover:not(:disabled){color:#fff;transform:translate(-50%,-50%) scale(1.15)}',
  '#resetTimeBtn:disabled{opacity:.32;pointer-events:none}',
  '.presets{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}',
  '.preset-slot{height:48px;display:flex;align-items:center;justify-content:center;border-radius:10px;border:1px solid #2d3f54;background:#94abc7;color:#0e1824;font-size:19px;font-weight:700;cursor:pointer;font-variant-numeric:tabular-nums;transition:.25s}',
  '.preset-slot:hover{background:#a5bbd4}',
  '.presets.locked .preset-slot{opacity:.45;background:#677e99;cursor:default}',
  '.presets.locked .preset-slot.active,.preset-slot.active{opacity:.96;background:#24695c;border-color:#16473e;color:#e8faf6;box-shadow:0 0 12px 2px #2da89166}',
  '.buttons{display:flex;gap:12px}',
  '.btn{flex:1;padding:11px 8px;border-radius:8px;font-size:15px;font-weight:700;white-space:nowrap;color:#fff;cursor:pointer;box-shadow:0 3px 7px #0004;transition:.2s}',
  '@keyframes pulseBtn{0%,100%{opacity:.58}50%{opacity:.92}}',
  '#startBtn{background:#389989;border:1px solid #206358}',
  '#startBtn.running{background:#3b7d72;font-size:14px;pointer-events:none;animation:pulseBtn 2s ease-in-out infinite}',
  '#stopBtn{background:#d96069;border:1px solid #91373e}',
  '.guide-overlay{position:fixed;inset:0;z-index:30;background:#101824e0;backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:16px;transition:.2s}',
  '.guide-overlay.hidden{opacity:0;pointer-events:none}',
  '.guide-card{width:100%;background:linear-gradient(160deg,#2b3c52,#1d2938);border:1px solid #455d7a;border-radius:14px;padding:15px;color:#e6effa;text-align:left}',
  '.guide-card h4{margin:0 0 10px;font-size:15px;color:#f5dfc2;text-align:center}',
  '.guide-text{margin:0 0 8px;font-size:12px;line-height:1.36;color:#d3e1f2}',
  '#closeGuideBtn{width:100%;margin-top:6px;padding:8px;font-size:13px;background:#389989;border:1px solid #206358;border-radius:8px;color:#fff;font-weight:700;cursor:pointer}'
].join('');
document.head.appendChild(st);

const mk = (t, c, i, txt) => { const n = document.createElement(t); if (c) n.className = c; if (i) n.id = i; if (txt !== undefined) n.textContent = txt; return n; };
const pLayer = mk('div', '', 'particleLayer'); document.body.prepend(pLayer); window.particleLayer = pLayer;
const dialWrap = mk('div', 'dial-wrapper'), helpBtn = mk('button', 'side-icon-btn', 'helpBtn', '?'), dialCanvas = mk('canvas', '', 'dialCanvas'), mainDial = mk('div', 'main-dial', 'mainDial'), display = mk('div', 'dial-display'), hourEl = mk('span', 'time-part', 'hours', '00'), minEl = mk('span', 'time-part', 'minutes', '00'), secEl = mk('span', 'time-part', 'seconds', '00'), resetTimeBtn = mk('button', 'side-icon-btn', 'resetTimeBtn', '↻');
helpBtn.type = 'button'; resetTimeBtn.type = 'button';
display.append(hourEl, mk('span', 'sep', '', ':'), minEl, mk('span', 'sep', '', ':'), secEl);
dialWrap.append(helpBtn, dialCanvas, mainDial, display, resetTimeBtn);
const presetsContainer = mk('div', 'presets', 'presets');
['00:30', '01:00', '03:00', '05:00', '10:00', '15:00', '20:00', '30:00'].forEach((v) => presetsContainer.appendChild(mk('div', 'preset-slot', '', v)));
const btnBox = mk('div', 'buttons'), startBtn = mk('button', 'btn', 'startBtn', isRu ? 'Старт' : 'Start'), stopBtn = mk('button', 'btn', 'stopBtn', isRu ? 'Стоп' : 'Stop');
startBtn.type = 'button'; stopBtn.type = 'button'; btnBox.append(startBtn, stopBtn);
document.body.append(dialWrap, presetsContainer, btnBox);
