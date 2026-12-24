// Keyboard state: held keys for movement, a pressed-queue for one-shot
// actions (E talk, F ride, M map, N mute, Enter start).
const held = new Set();
const pressed = new Set();
let clicked = false;

const GAME_KEYS = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ']);

export function initInput(canvas, onFirstGesture) {
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (GAME_KEYS.has(k)) e.preventDefault();
    if (!e.repeat) pressed.add(k);
    held.add(k);
    onFirstGesture();
  });
  window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', () => { clicked = true; onFirstGesture(); });
}
export const down = (...keys) => keys.some((k) => held.has(k));
export function takePressed(key) {
  if (!pressed.has(key)) return false;
  pressed.delete(key);
  return true;
}
export function takeClick() {
  const c = clicked; clicked = false; return c;
}
export function clearPressed() { pressed.clear(); clicked = false; }
