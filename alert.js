// FILE: alert.js
(function centerAlertWindow() {
  try {
    const w = window.outerWidth || 340;
    const h = window.outerHeight || 220;
    const left = Math.round((screen.availLeft || 0) + (screen.availWidth - w) / 2);
    const top = Math.round((screen.availTop || 0) + (screen.availHeight - h) / 2);
    window.moveTo(left, top);
  } catch (e) {}
})();

const isRu = /^ru\b/i.test(navigator.language || '');
document.title = isRu ? 'Простой Таймер' : 'Simple Timer';
document.getElementById('title').textContent = isRu ? 'Время вышло!' : "Time's up!";
document.getElementById('okBtn').textContent = isRu ? 'ОК' : 'OK';

chrome.windows.getAll({ populate: true }, (wins) => {
  const myUrl = chrome.runtime.getURL('alert.html');
  const alertWins = wins.filter((w) => w.tabs && w.tabs.some((t) => t.url && t.url.startsWith(myUrl)));
  if (alertWins.length > 1) {
    chrome.windows.getCurrent((cur) => {
      if (cur && alertWins.at(0) && cur.id !== alertWins.at(0).id) {
        window.close();
      }
    });
  }
});

const params = new URLSearchParams(window.location.search);
const labelEl = document.getElementById('label');
labelEl.textContent = params.get('label') || (isRu ? 'Таймер завершён' : 'Timer finished');

let audioCtx = null;
let chimeTimer = null;

function playMelodicChime() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const notes = [440.00, 554.37, 659.25, 830.61, 987.77];

    notes.forEach((freq, idx) => {
      const startTime = now + idx * 0.24;
      const osc = audioCtx.createOscillator();
      const subOsc = audioCtx.createOscillator();
      const mainGain = audioCtx.createGain();
      const subGain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(freq * 2, startTime);

      mainGain.gain.setValueAtTime(0.00001, startTime);
      mainGain.gain.exponentialRampToValueAtTime(0.085, startTime + 0.09);
      mainGain.gain.exponentialRampToValueAtTime(0.00001, startTime + 2.25);
      mainGain.gain.linearRampToValueAtTime(0, startTime + 2.35);

      subGain.gain.setValueAtTime(0.00001, startTime);
      subGain.gain.exponentialRampToValueAtTime(0.012, startTime + 0.07);
      subGain.gain.exponentialRampToValueAtTime(0.00001, startTime + 1.4);
      subGain.gain.linearRampToValueAtTime(0, startTime + 1.5);

      osc.connect(mainGain);
      subOsc.connect(subGain);
      mainGain.connect(audioCtx.destination);
      subGain.connect(audioCtx.destination);

      osc.start(startTime);
      subOsc.start(startTime);
      osc.stop(startTime + 2.4);
      subOsc.stop(startTime + 2.4);
    });
  } catch (e) {}
}

playMelodicChime();
chimeTimer = setInterval(playMelodicChime, 4800);

function closeWin() {
  clearInterval(chimeTimer);
  if (audioCtx) audioCtx.close().catch(() => {});
  window.close();
}

document.getElementById('okBtn').addEventListener('click', closeWin);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') closeWin();
});
