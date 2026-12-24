// Tiny WebAudio voice: soft chimes and blips, no audio files. Starts on the
// first user gesture (browser policy); N toggles mute.
let ctx = null;
let master = null;
let muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}
export const isMuted = () => muted;
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.16;
  return muted;
}
function tone(freq, dur = 0.16, type = 'sine', vol = 0.6, when = 0, slide = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}
export const sfx = {
  blip: () => tone(660, 0.09, 'triangle', 0.35),
  talk: () => { tone(520, 0.08, 'triangle', 0.3); tone(700, 0.1, 'triangle', 0.3, 0.07); },
  pickup: () => { tone(880, 0.14, 'sine', 0.5); tone(1320, 0.22, 'sine', 0.45, 0.09); },
  quest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.5, i * 0.11)),
  mount: () => tone(330, 0.16, 'triangle', 0.4, 0, 140),
  splash: () => tone(300, 0.3, 'sine', 0.3, 0, -160),
  step: () => tone(180 + Math.random() * 40, 0.05, 'sine', 0.07),
  chirp: () => { const f = 2100 + Math.random() * 700; tone(f, 0.09, 'sine', 0.12); tone(f * 1.18, 0.11, 'sine', 0.1, 0.12); },
};
