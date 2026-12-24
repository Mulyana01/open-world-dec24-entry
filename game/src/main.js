// Emberfall Vale — game state and loop: walking/running with stamina,
// riding the horse cart and sailboat, villagers and dialogue, the
// five-quest chain with its golden route, day cycle, and the deterministic
// ?shot=world|map|vehicle|task states used for screenshots.
import { WORLD, LANDMARKS, NPCS, CRYSTALS, QUESTS, CART_HOME, BOAT_HOME, PLAYER_HOME, landmark } from './config.js';
import { renderTerrain, isWater, SOLIDS } from './world.js';
import { drawScene } from './render.js';
import { drawHUD, drawFullMap, drawTitle } from './hud.js';
import { initInput, down, takePressed, takeClick, clearPressed } from './input.js';
import { initAudio, toggleMute, isMuted, sfx } from './audio.js';
import { clamp, dist } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const terrain = renderTerrain();
const view = { w: 1280, h: 800 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  view.w = window.innerWidth; view.h = window.innerHeight;
  canvas.width = Math.round(view.w * dpr);
  canvas.height = Math.round(view.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const state = {
  started: false, frozen: false, mapOpen: false, muted: false,
  time: 0, dayT: 0.16,
  player: { x: PLAYER_HOME.x, y: PLAYER_HOME.y, dir: 1, walk: 0, moving: 0, speed: 0, mode: 'foot', stamina: 1 },
  cart: { ...CART_HOME, speed: 0, wheel: 0 },
  boat: { ...BOAT_HOME, speed: 0 },
  npcs: NPCS.map((n) => ({ ...n, homeX: n.x, homeY: n.y, dir: 1, walk: Math.random() * 6, moving: 0, tx: n.x, ty: n.y, wait: Math.random() * 3, line: 0 })),
  questIndex: 0,
  crystals: CRYSTALS.map(() => false),
  lighthouseLit: false,
  routeTarget: null, routeDist: 0, questNpc: null,
  prompt: null, dialogue: null, banner: null, locationToast: null,
  particles: Array.from({ length: 90 }, () => ({
    x: Math.random() * WORLD.w, y: Math.random() * WORLD.h, seed: Math.random() * 100,
  })),
};
let lastLocation = null;
let stepTimer = 0, chirpTimer = 5, staminaDelay = 0;

initInput(canvas, initAudio);

const ROUTE_LABELS = ['Bram at the Windmill', 'The Lighthouse', 'Ember crystal', 'Sella at the Observatory', 'Mira at the Market'];
function resolveRoute() {
  state.questNpc = null;
  if (state.questIndex >= QUESTS.length) { state.routeTarget = null; state.routeDist = 0; return; }
  const q = QUESTS[state.questIndex];
  let target = null;
  if (q.target.npc) {
    const npc = state.npcs.find((n) => n.id === q.target.npc);
    target = { x: npc.x, y: npc.y };
    state.questNpc = npc.id;
  } else if (q.target.landmark) {
    const l = landmark(q.target.landmark);
    target = { x: l.x, y: l.y + 60 };
  } else if (q.target.crystals) {
    let best = Infinity;
    CRYSTALS.forEach((c, i) => {
      if (state.crystals[i]) return;
      const d = dist(state.player.x, state.player.y, c.x, c.y);
      if (d < best) { best = d; target = { x: c.x, y: c.y }; }
    });
  }
  state.routeTarget = target ? { ...target, label: ROUTE_LABELS[state.questIndex] } : null;
  state.routeDist = target ? dist(state.player.x, state.player.y, target.x, target.y) : 0;
}

function announce(text) { statusEl.textContent = text; }
function showBanner(kicker, title, sub) {
  state.banner = { kicker, title, sub, t: 4.2 };
}
function completeQuest() {
  const finished = QUESTS[state.questIndex];
  sfx.quest();
  state.questIndex += 1;
  if (state.questIndex >= QUESTS.length) {
    showBanner('QUEST COMPLETE', 'The Vale Glows Again', 'Every lamp lit, every crystal home. Wander free, Wren.');
    announce('All five quests complete. Free to wander Emberfall Vale.');
  } else {
    showBanner('QUEST COMPLETE', finished.title, `Next: ${QUESTS[state.questIndex].title}`);
    announce(`Quest complete: ${finished.title}. Next quest: ${QUESTS[state.questIndex].title}.`);
  }
  resolveRoute();
}

// ---- movement & collision -------------------------------------------------
function blocked(x, y, mode) {
  if (x < 36 || y < 36 || x > WORLD.w - 36 || y > WORLD.h - 30) return true;
  if (mode === 'boat') return !isWater(x, y);
  const r = mode === 'cart' ? 30 : 15;
  for (const [ox, oy] of [[0, 0], [r, 0], [-r, 0], [0, r * 0.7], [0, -r * 0.7]]) {
    if (isWater(x + ox, y + oy)) return true;
  }
  return false;
}
function pushOutOfSolids(p, r) {
  for (const s of SOLIDS) {
    const d = dist(p.x, p.y, s.x, s.y);
    const min = s.r + r;
    if (d > 0.01 && d < min) {
      p.x = s.x + ((p.x - s.x) / d) * min;
      p.y = s.y + ((p.y - s.y) / d) * min;
    }
  }
}
function moveEntity(p, vx, vy, dt, mode, radius) {
  const nx = p.x + vx * dt, ny = p.y + vy * dt;
  if (!blocked(nx, p.y, mode)) p.x = nx;
  if (!blocked(p.x, ny, mode)) p.y = ny;
  if (mode !== 'boat') pushOutOfSolids(p, radius);
}
const angleLerp = (a, b, t) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

function updatePlayer(dt) {
  const p = state.player;
  let ix = (down('d', 'arrowright') ? 1 : 0) - (down('a', 'arrowleft') ? 1 : 0);
  let iy = (down('s', 'arrowdown') ? 1 : 0) - (down('w', 'arrowup') ? 1 : 0);
  const len = Math.hypot(ix, iy);
  if (len > 0) { ix /= len; iy /= len; }
  if (ix !== 0) p.dir = ix > 0 ? 1 : -1;

  if (p.mode === 'foot') {
    const wantRun = down('shift') && len > 0 && p.stamina > 0.02;
    const speed = len > 0 ? (wantRun ? 302 : 192) : 0;
    if (wantRun) { p.stamina = clamp(p.stamina - dt * 0.21, 0, 1); staminaDelay = 0.7; }
    else {
      staminaDelay -= dt;
      if (staminaDelay <= 0) p.stamina = clamp(p.stamina + dt * 0.17, 0, 1);
    }
    p.speed += (speed - p.speed) * Math.min(1, dt * 10);
    moveEntity(p, ix * p.speed, iy * p.speed, dt, 'foot', 15);
    p.moving = len > 0 ? clamp(p.speed / 200, 0, 1.4) : 0;
    if (len > 0) {
      p.walk += dt * (wantRun ? 13 : 9.5);
      stepTimer -= dt;
      if (stepTimer <= 0) { sfx.step(); stepTimer = wantRun ? 0.27 : 0.38; }
    }
  } else {
    const vehicle = p.mode === 'cart' ? state.cart : state.boat;
    const maxSpeed = p.mode === 'cart' ? 345 : 405;
    const targetSpeed = len > 0 ? maxSpeed : 0;
    vehicle.speed += (targetSpeed - vehicle.speed) * Math.min(1, dt * (len > 0 ? 1.6 : 2.6));
    if (len > 0) vehicle.angle = angleLerp(vehicle.angle, Math.atan2(iy, ix), Math.min(1, dt * 3.4));
    const vx = Math.cos(vehicle.angle) * vehicle.speed;
    const vy = Math.sin(vehicle.angle) * vehicle.speed;
    const beforeX = vehicle.x, beforeY = vehicle.y;
    moveEntity(vehicle, vx, vy, dt, p.mode, p.mode === 'cart' ? 30 : 0);
    if (Math.abs(vehicle.x - beforeX) + Math.abs(vehicle.y - beforeY) < vehicle.speed * dt * 0.25 && vehicle.speed > 60) {
      vehicle.speed *= 0.55; // bumped into shore / wall
    }
    p.x = vehicle.x; p.y = vehicle.y; p.speed = vehicle.speed; p.moving = 0;
    if (p.mode === 'cart') vehicle.wheel += (vehicle.speed * dt) / 19;
  }
}

function nearestNpc(maxD) {
  let best = null, bestD = maxD;
  for (const n of state.npcs) {
    const d = dist(state.player.x, state.player.y, n.x, n.y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}
function questActionReady() {
  if (state.questIndex >= QUESTS.length) return false;
  const q = QUESTS[state.questIndex];
  if (!q.action || !state.routeTarget) return false;
  return state.routeDist < (q.target.landmark ? 150 : 105);
}

function updatePrompt() {
  const p = state.player;
  state.prompt = null;
  if (state.dialogue || state.mapOpen) return;
  if (p.mode !== 'foot') {
    state.prompt = p.mode === 'cart'
      ? 'F — step down from the cart'
      : 'F — step ashore (near land)';
    return;
  }
  if (questActionReady()) { state.prompt = QUESTS[state.questIndex].action; return; }
  if (dist(p.x, p.y, state.cart.x, state.cart.y) < 115) { state.prompt = 'F — ride the horse cart'; return; }
  if (dist(p.x, p.y, state.boat.x, state.boat.y) < 135) { state.prompt = 'F — sail the boat'; return; }
  const npc = nearestNpc(98);
  if (npc) state.prompt = `E — talk to ${npc.name}`;
}

function tryVehicleToggle() {
  const p = state.player;
  if (p.mode === 'cart') {
    p.mode = 'foot';
    const side = state.cart.angle + Math.PI / 2;
    for (const s of [1, -1]) {
      const nx = state.cart.x + Math.cos(side) * 58 * s;
      const ny = state.cart.y + Math.sin(side) * 58 * s;
      if (!blocked(nx, ny, 'foot')) { p.x = nx; p.y = ny; break; }
    }
    p.speed = 0; sfx.mount();
    return;
  }
  if (p.mode === 'boat') {
    for (let r = 64; r <= 190; r += 18) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const nx = state.boat.x + Math.cos(a) * r;
        const ny = state.boat.y + Math.sin(a) * r;
        if (!blocked(nx, ny, 'foot')) {
          p.mode = 'foot'; p.x = nx; p.y = ny; p.speed = 0; sfx.splash();
          return;
        }
      }
    }
    state.locationToast = { text: 'Sail closer to shore to step off', t: 2.2 };
    return;
  }
  if (dist(p.x, p.y, state.cart.x, state.cart.y) < 115) {
    p.mode = 'cart'; p.x = state.cart.x; p.y = state.cart.y; sfx.mount();
    state.locationToast = { text: 'Horse Cart — hold a direction to ride', t: 2.4 };
  } else if (dist(p.x, p.y, state.boat.x, state.boat.y) < 135) {
    p.mode = 'boat'; p.x = state.boat.x; p.y = state.boat.y; sfx.splash();
    state.locationToast = { text: 'Sailboat — the river and sea are yours', t: 2.4 };
  }
}

function talkTo(npc) {
  sfx.talk();
  state.dialogue = { name: npc.name, role: npc.role, text: npc.lines[npc.line % npc.lines.length], npc };
  npc.line += 1;
  npc.dir = state.player.x >= npc.x ? 1 : -1;
}

function updateInteractions() {
  if (takePressed('m')) { state.mapOpen = !state.mapOpen; sfx.blip(); }
  if (takePressed('escape')) state.mapOpen = false;
  if (takePressed('n')) {
    state.muted = toggleMute();
    state.locationToast = { text: state.muted ? 'Sound off' : 'Sound on', t: 1.6 };
  }
  const clicked = takeClick();
  if (state.mapOpen) { clearPressed(); return; }
  if (state.dialogue) {
    if (takePressed('e') || clicked) {
      const npc = state.dialogue.npc;
      if (npc.line < npc.lines.length) talkTo(npc);
      else { state.dialogue = null; sfx.blip(); }
    }
    clearPressed();
    return;
  }
  if (takePressed('f')) tryVehicleToggle();
  if (takePressed('e')) {
    if (questActionReady() && state.player.mode === 'foot') {
      if (state.questIndex === 1) state.lighthouseLit = true;
      const npc = nearestNpc(120);
      completeQuest();
      if (npc && (npc.id === 'bram' || npc.id === 'sella' || npc.id === 'mira')) talkTo(npc);
    } else {
      const npc = nearestNpc(98);
      if (npc && state.player.mode === 'foot') talkTo(npc);
    }
  }
  clearPressed();
}

function updateNpcs(dt) {
  for (const n of state.npcs) {
    if (state.dialogue && state.dialogue.npc === n) { n.moving = 0; continue; }
    n.wait -= dt;
    const d = dist(n.x, n.y, n.tx, n.ty);
    if (d < 8) {
      n.moving = 0;
      if (n.wait <= 0) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * n.wander;
        n.tx = n.homeX + Math.cos(a) * r;
        n.ty = n.homeY + Math.sin(a) * r * 0.7;
        if (isWater(n.tx, n.ty)) { n.tx = n.homeX; n.ty = n.homeY; }
        n.wait = 2 + Math.random() * 4;
      }
    } else {
      const vx = ((n.tx - n.x) / d) * 44, vy = ((n.ty - n.y) / d) * 44;
      n.x += vx * dt; n.y += vy * dt;
      n.dir = vx >= 0 ? 1 : -1;
      n.moving = 0.55;
      n.walk += dt * 8;
    }
  }
}

function updateWorld(dt) {
  state.time += dt;
  state.dayT += dt / 330;
  if (state.dayT >= 1) {
    state.dayT -= 1;
    state.locationToast = { text: 'A new day dawns over Emberfall Vale', t: 3 };
  }
  if (state.banner) state.banner.t -= dt;
  if (state.locationToast) state.locationToast.t -= dt;
  // particles drift with a soft breeze, wrapping around Wren
  for (const pt of state.particles) {
    pt.x += (14 + Math.sin(state.time + pt.seed) * 9) * dt;
    pt.y += Math.cos(state.time * 0.8 + pt.seed) * 8 * dt;
    if (dist(pt.x, pt.y, state.player.x, state.player.y) > 950) {
      pt.x = state.player.x + (Math.random() - 0.5) * 1400;
      pt.y = state.player.y + (Math.random() - 0.5) * 1000;
    }
  }
  chirpTimer -= dt;
  if (chirpTimer <= 0) {
    chirpTimer = 5 + Math.random() * 8;
    if (state.dayT > 0.05 && state.dayT < 0.8 && state.started) sfx.chirp();
  }
  // crystal pickup
  if (state.questIndex === 2) {
    CRYSTALS.forEach((c, i) => {
      if (!state.crystals[i] && dist(state.player.x, state.player.y, c.x, c.y) < 52) {
        state.crystals[i] = true;
        const got = state.crystals.filter(Boolean).length;
        sfx.pickup();
        state.locationToast = { text: `Ember crystal gathered — ${got} of 6`, t: 2.6 };
        announce(`Ember crystal gathered, ${got} of 6.`);
        if (got >= 6) completeQuest();
      }
    });
  }
  // location discovery toast
  let nearest = null, nearestD = 260;
  for (const l of LANDMARKS) {
    const d = dist(state.player.x, state.player.y, l.x, l.y);
    if (d < nearestD) { nearestD = d; nearest = l; }
  }
  if (nearest && nearest.id !== lastLocation && state.started) {
    lastLocation = nearest.id;
    if (!state.locationToast || state.locationToast.t <= 0) {
      state.locationToast = { text: nearest.name, t: 2.6 };
    }
  }
  resolveRoute();
  updatePrompt();
}

// ---- deterministic screenshot states --------------------------------------
function applyShot(name) {
  state.started = true;
  state.frozen = true;
  state.time = 12.35;
  const p = state.player;
  if (name === 'world') {
    p.x = 1042; p.y = 1278; p.dir = 1; p.speed = 0;
    state.questIndex = 0; state.dayT = 0.2;
  } else if (name === 'map') {
    p.x = 1050; p.y = 1245; p.dir = 1;
    state.questIndex = 1; state.dayT = 0.42; state.mapOpen = true;
  } else if (name === 'vehicle') {
    state.cart.x = 1635; state.cart.y = 862;
    state.cart.angle = Math.atan2(805 - 862, 1765 - 1635);
    state.cart.speed = 318; state.cart.wheel = 2.1;
    p.mode = 'cart'; p.x = state.cart.x; p.y = state.cart.y; p.dir = 1; p.speed = 318;
    state.questIndex = 0; state.dayT = 0.5;
  } else if (name === 'task') {
    p.x = 1360; p.y = 1842; p.dir = 1; p.speed = 0;
    state.questIndex = 2; state.dayT = 0.66;
    state.crystals = [true, false, false, true, false, false];
    state.lighthouseLit = true;
  } else {
    state.started = false; state.frozen = false;
    return;
  }
  // settle villagers at their posts for a stable frame
  for (const n of state.npcs) { n.x = n.homeX; n.y = n.homeY; n.moving = 0; }
  state.banner = null; state.locationToast = null; state.dialogue = null;
  resolveRoute();
  updatePrompt();
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);

// ---- main loop -------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.frozen) {
    if (!state.started) {
      state.time += dt;
      if (takePressed('enter') || takeClick()) {
        state.started = true;
        sfx.quest();
        showBanner('QUEST 1 OF 5', QUESTS[0].title, 'Follow the golden dashes east — or ride the cart (F).');
        announce('Emberfall Vale. Quest 1: deliver the parcel to Bram at the Windmill.');
      }
      clearPressed();
    } else {
      updateInteractions();
      if (!state.mapOpen && !state.dialogue) updatePlayer(dt);
      else state.player.speed = 0;
      updateNpcs(dt);
      updateWorld(dt);
    }
  }
  drawScene(ctx, view, terrain, state);
  if (!state.started) drawTitle(ctx, view, state);
  else {
    drawHUD(ctx, view, terrain, state);
    if (state.mapOpen) drawFullMap(ctx, view, terrain, state);
  }
  window.__valeReady = true;
  window.__valeState = state; // handy for debugging / automated checks
  requestAnimationFrame(frame);
}
resolveRoute();
requestAnimationFrame(frame);
