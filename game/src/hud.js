// Screen-space interface: quest objective panel, always-on minimap, full
// map (M), Wren's status card, clock, controls, banners, dialogue and the
// title screen. Warm parchment-and-timber styling throughout.
import { WORLD, LANDMARKS, CRYSTALS, QUESTS } from './config.js';
import { roundRect, label } from './sprites.js';
import { clamp } from './random.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Segoe UI", system-ui, sans-serif';

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,16,10,0.35)';
  roundRect(ctx, x + 3, y + 5, w, h, 14); ctx.fill();
  ctx.fillStyle = `rgba(43,33,22,${alpha})`;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.65)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,224,0.14)'; ctx.lineWidth = 1;
  roundRect(ctx, x + 4, y + 4, w - 8, h - 8, 11); ctx.stroke();
  ctx.restore();
}
function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy); line = word; yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lineH;
}
export const phaseName = (dayT) =>
  dayT < 0.14 ? 'Dawn' : dayT < 0.38 ? 'Morning' : dayT < 0.58 ? 'Midday'
  : dayT < 0.78 ? 'Afternoon' : dayT < 0.93 ? 'Dusk' : 'Nightfall';
export function clockText(dayT) {
  const mins = 360 + dayT * 840;
  const hh = String(Math.floor(mins / 60)).padStart(2, '0');
  const mm = String(Math.floor(mins % 60)).padStart(2, '0');
  return `${hh}:${mm}`;
}

function drawObjective(ctx, state) {
  const x = 16, y = 16, w = 348;
  const done = state.questIndex >= QUESTS.length;
  const q = QUESTS[Math.min(state.questIndex, QUESTS.length - 1)];
  ctx.font = `14.5px ${SANS}`;
  // measure body height by wrapping into a scratch pass
  const lines = [];
  {
    let line = '';
    for (const word of q.text.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > w - 36 && line) { lines.push(line); line = word; }
      else line = test;
    }
    if (line) lines.push(line);
  }
  const h = 96 + lines.length * 19 + (state.questIndex === 2 ? 30 : 0);
  panel(ctx, x, y, w, h);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#e8b64c'; ctx.font = `700 12.5px ${SANS}`;
  ctx.fillText(done ? 'THE VALE GLOWS AGAIN' : `QUEST ${state.questIndex + 1} OF ${QUESTS.length}`, x + 18, y + 28);
  ctx.fillStyle = '#fff6e0'; ctx.font = `700 21px ${SERIF}`;
  ctx.fillText(done ? 'Free to Wander' : q.title, x + 18, y + 56);
  ctx.fillStyle = 'rgba(255,246,224,0.88)'; ctx.font = `14.5px ${SANS}`;
  let yy = y + 80;
  for (const line of lines) { ctx.fillText(line, x + 18, yy); yy += 19; }
  if (!done && state.questIndex === 2) {
    const got = state.crystals.filter(Boolean).length;
    for (let i = 0; i < 6; i++) {
      const cx = x + 30 + i * 34, cy = yy + 12;
      ctx.fillStyle = i < got ? '#ffb347' : 'rgba(255,246,224,0.22)';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 8, cy); ctx.lineTo(cx, cy + 11); ctx.lineTo(cx - 8, cy);
      ctx.closePath(); ctx.fill();
      if (i < got) { ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 1.6; ctx.stroke(); }
    }
    ctx.fillStyle = '#ffcf4d'; ctx.font = `700 15px ${SANS}`;
    ctx.fillText(`${got} / 6 crystals`, x + 246, yy + 17);
    yy += 30;
  }
  if (!done && state.routeTarget) {
    ctx.fillStyle = '#ffcf4d'; ctx.font = `700 14.5px ${SANS}`;
    ctx.fillText(`Route: ${state.routeTarget.label} — ${Math.round(state.routeDist / 10)} m`, x + 18, yy + 4);
  } else if (done) {
    ctx.fillStyle = '#ffcf4d'; ctx.font = `700 14.5px ${SANS}`;
    ctx.fillText('Every road is yours. Press M for the map.', x + 18, yy + 4);
  }
}

function mapTransform(x, y, w, h) {
  return { sx: (wx) => x + (wx / WORLD.w) * w, sy: (wy) => y + (wy / WORLD.h) * h };
}
function drawMapContents(ctx, terrain, state, x, y, w, h, detailed) {
  const { sx, sy } = mapTransform(x, y, w, h);
  ctx.save();
  roundRect(ctx, x, y, w, h, detailed ? 12 : 10); ctx.clip();
  ctx.drawImage(terrain, x, y, w, h);
  ctx.fillStyle = 'rgba(255,244,214,0.10)'; ctx.fillRect(x, y, w, h);
  // route
  if (state.routeTarget && state.questIndex < QUESTS.length) {
    ctx.strokeStyle = 'rgba(90,60,10,0.6)'; ctx.lineWidth = detailed ? 5 : 3.5;
    ctx.setLineDash([9, 7]); ctx.lineDashOffset = -state.time * 26;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.lineTo(sx(state.routeTarget.x), sy(state.routeTarget.y));
    ctx.stroke();
    ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = detailed ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    ctx.lineTo(sx(state.routeTarget.x), sy(state.routeTarget.y));
    ctx.stroke();
    ctx.setLineDash([]);
    const pulse = (detailed ? 13 : 8) + Math.sin(state.time * 3.2) * 3;
    ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(sx(state.routeTarget.x), sy(state.routeTarget.y), pulse, 0, 7); ctx.stroke();
  }
  // crystals during quest 3
  if (state.questIndex === 2) {
    CRYSTALS.forEach((c, i) => {
      if (state.crystals[i]) return;
      ctx.fillStyle = '#ffb347';
      const cx = sx(c.x), cy = sy(c.y), r = detailed ? 7 : 4.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * 0.7, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * 0.7, cy);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,10,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
    });
  }
  // landmark pins
  for (const l of LANDMARKS) {
    const cx = sx(l.x), cy = sy(l.y);
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(cx, cy, detailed ? 6 : 3.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = detailed ? 2.4 : 1.6; ctx.stroke();
    ctx.fillStyle = '#c2543c';
    ctx.beginPath(); ctx.arc(cx, cy, detailed ? 2.8 : 1.8, 0, 7); ctx.fill();
  }
  // vehicles
  for (const v of [state.cart, state.boat]) {
    ctx.fillStyle = '#54688f';
    ctx.beginPath(); ctx.arc(sx(v.x), sy(v.y), detailed ? 5 : 3.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff6e0'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  // Wren
  const px = sx(state.player.x), py = sy(state.player.y);
  ctx.fillStyle = 'rgba(255,207,77,0.35)';
  ctx.beginPath(); ctx.arc(px, py, (detailed ? 15 : 10) + Math.sin(state.time * 3) * 2.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.arc(px, py, detailed ? 7.5 : 5, 0, 7); ctx.fill();
  ctx.strokeStyle = '#5a3c0a'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#5a3c0a';
  ctx.beginPath(); ctx.arc(px, py, 2.4, 0, 7); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, detailed ? 12 : 10); ctx.stroke();
}

function drawMinimap(ctx, view, terrain, state) {
  const w = 238, h = 178, x = view.w - w - 16, y = 16;
  panel(ctx, x - 7, y - 7, w + 14, h + 34, 0.78);
  drawMapContents(ctx, terrain, state, x, y, w, h, false);
  ctx.fillStyle = '#fff6e0'; ctx.font = `700 13px ${SERIF}`; ctx.textAlign = 'left';
  ctx.fillText('Emberfall Vale', x + 2, y + h + 20);
  ctx.fillStyle = 'rgba(255,246,224,0.75)'; ctx.font = `12px ${SANS}`; ctx.textAlign = 'right';
  ctx.fillText('M — full map', x + w - 2, y + h + 20);
  // compass
  ctx.fillStyle = 'rgba(43,33,22,0.85)';
  ctx.beginPath(); ctx.arc(x + w - 18, y + 18, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.moveTo(x + w - 18, y + 8); ctx.lineTo(x + w - 23, y + 20); ctx.lineTo(x + w - 13, y + 20);
  ctx.closePath(); ctx.fill();
  ctx.font = `800 9px ${SANS}`; ctx.textAlign = 'center';
  ctx.fillText('N', x + w - 18, y + 29);
}

export function drawFullMap(ctx, view, terrain, state) {
  ctx.fillStyle = 'rgba(24,20,14,0.72)';
  ctx.fillRect(0, 0, view.w, view.h);
  const w = Math.min(view.w - 90, (view.h - 156) / 0.75, 1040), h = w * 0.75;
  const x = (view.w - w) / 2, y = (view.h - h) / 2 + 14;
  panel(ctx, x - 16, y - 58, w + 32, h + 116, 0.94);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e0'; ctx.font = `700 30px ${SERIF}`;
  ctx.fillText('Map of Emberfall Vale', view.w / 2, y - 22);
  drawMapContents(ctx, terrain, state, x, y, w, h, true);
  const { sx, sy } = mapTransform(x, y, w, h);
  for (const l of LANDMARKS) {
    const dy = l.id === 'lake' ? 26 : l.id === 'market' ? 32 : l.id === 'harbour' ? 30 : -22;
    label(ctx, sx(l.x), sy(l.y) + dy, l.name, { size: 14.5, bg: 'rgba(43,33,22,0.85)' });
  }
  label(ctx, sx(state.player.x) - 92, sy(state.player.y) - 4, 'Wren — you are here',
    { size: 14, bg: 'rgba(90,58,10,0.92)' });
  if (state.routeTarget && state.questIndex < QUESTS.length) {
    label(ctx, sx(state.routeTarget.x) - 58, sy(state.routeTarget.y) + 54,
      `${state.routeTarget.label} · ${Math.round(state.routeDist / 10)} m`,
      { size: 14, bg: 'rgba(90,58,10,0.92)' });
  }
  ctx.fillStyle = 'rgba(255,246,224,0.85)'; ctx.font = `14px ${SANS}`; ctx.textAlign = 'center';
  ctx.fillText('Gold dashes — quest route   ·   White pins — landmarks   ·   Blue dots — cart & boat   ·   M or Esc — close',
    view.w / 2, y + h + 40);
}

function drawStatus(ctx, view, state) {
  const w = 252, h = 86, x = 16, y = view.h - h - 16;
  panel(ctx, x, y, w, h);
  const modeText = { foot: 'On foot', cart: 'Horse Cart', boat: 'Sailboat' }[state.player.mode];
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6e0'; ctx.font = `700 18px ${SERIF}`;
  ctx.fillText('Wren — Courier', x + 16, y + 28);
  ctx.fillStyle = '#e8b64c'; ctx.font = `700 13px ${SANS}`; ctx.textAlign = 'right';
  ctx.fillText(modeText.toUpperCase(), x + w - 14, y + 28);
  ctx.textAlign = 'left';
  // stamina / speed bar
  const frac = state.player.mode === 'foot'
    ? state.player.stamina
    : clamp(state.player.speed / (state.player.mode === 'cart' ? 340 : 400), 0, 1);
  ctx.fillStyle = 'rgba(255,246,224,0.16)';
  roundRect(ctx, x + 16, y + 42, w - 32, 13, 6.5); ctx.fill();
  const grad = ctx.createLinearGradient(x + 16, 0, x + w - 16, 0);
  grad.addColorStop(0, '#7ab35c'); grad.addColorStop(1, '#c9d95e');
  ctx.fillStyle = state.player.mode === 'foot' && frac < 0.25 ? '#e45a4a' : grad;
  if (frac > 0.01) { roundRect(ctx, x + 16, y + 42, (w - 32) * frac, 13, 6.5); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,246,224,0.8)'; ctx.font = `12.5px ${SANS}`;
  const speedText = `${Math.round(state.player.speed * 0.1)} km/h`;
  ctx.fillText(state.player.mode === 'foot' ? `Stamina · ${speedText}` : `Speed · ${speedText}`, x + 16, y + 74);
  if (state.questIndex === 2 || state.crystals.some(Boolean)) {
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffb347'; ctx.font = `700 13px ${SANS}`;
    ctx.fillText(`Crystals ${state.crystals.filter(Boolean).length}/6`, x + w - 14, y + 74);
  }
}

function drawClock(ctx, view, state) {
  const w = 196, h = 52, x = view.w / 2 - w / 2, y = 16;
  panel(ctx, x, y, w, h, 0.78);
  // sun arc
  const cx = x + 34, cy = y + 38;
  ctx.strokeStyle = 'rgba(255,246,224,0.35)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 20, Math.PI, 0); ctx.stroke();
  const a = Math.PI + state.dayT * Math.PI;
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff6e0'; ctx.font = `700 19px ${SERIF}`;
  ctx.fillText(clockText(state.dayT), x + 66, y + 27);
  ctx.fillStyle = 'rgba(255,246,224,0.8)'; ctx.font = `12.5px ${SANS}`;
  ctx.fillText(`${phaseName(state.dayT)} in the vale`, x + 66, y + 44);
}

function drawControls(ctx, view, state) {
  const lines = [
    'WASD / Arrows — walk      Shift — run',
    'E — talk / use      F — ride cart or boat',
    'M — map      N — sound on/off',
  ];
  ctx.font = `13px ${SANS}`;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 30;
  const h = 78, x = view.w - w - 16, y = view.h - h - 16;
  panel(ctx, x, y, w, h, 0.68);
  ctx.fillStyle = 'rgba(255,246,224,0.88)'; ctx.textAlign = 'left';
  lines.forEach((l, i) => ctx.fillText(l, x + 15, y + 24 + i * 20));
  if (state.muted) {
    ctx.fillStyle = '#e8b64c'; ctx.font = `700 12px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText('SOUND OFF', x + w - 12, y + 24);
  }
}

export function drawHUD(ctx, view, terrain, state) {
  drawObjective(ctx, state);
  drawMinimap(ctx, view, terrain, state);
  drawClock(ctx, view, state);
  drawStatus(ctx, view, state);
  drawControls(ctx, view, state);
  // location toast
  if (state.locationToast && state.locationToast.t > 0) {
    const a = clamp(state.locationToast.t, 0, 1);
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43,33,22,0.75)';
    const text = state.locationToast.text;
    ctx.font = `700 24px ${SERIF}`;
    const w = ctx.measureText(text).width + 56;
    roundRect(ctx, view.w / 2 - w / 2, 84, w, 48, 24); ctx.fill();
    ctx.strokeStyle = 'rgba(232,182,76,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.fillText(text, view.w / 2, 117);
    ctx.restore();
  }
  // quest banner
  if (state.banner && state.banner.t > 0) {
    const a = clamp(state.banner.t, 0, 1);
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.6);
    const w = 560, h = 104, x = view.w / 2 - w / 2, y = 150;
    panel(ctx, x, y, w, h, 0.92);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8b64c'; ctx.font = `700 13px ${SANS}`;
    ctx.fillText(state.banner.kicker, view.w / 2, y + 32);
    ctx.fillStyle = '#fff6e0'; ctx.font = `700 27px ${SERIF}`;
    ctx.fillText(state.banner.title, view.w / 2, y + 64);
    ctx.fillStyle = 'rgba(255,246,224,0.85)'; ctx.font = `14.5px ${SANS}`;
    ctx.fillText(state.banner.sub, view.w / 2, y + 88);
    ctx.restore();
  }
  // interaction prompt
  if (state.prompt && !state.dialogue) {
    label(ctx, view.w / 2, view.h - 128, state.prompt, { size: 16, bg: 'rgba(43,33,22,0.9)' });
  }
  // dialogue
  if (state.dialogue) {
    const w = Math.min(680, view.w - 80), h = 118;
    const x = view.w / 2 - w / 2, y = view.h - h - 26;
    panel(ctx, x, y, w, h, 0.94);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#e8b64c'; ctx.font = `700 17px ${SERIF}`;
    ctx.fillText(`${state.dialogue.name} · ${state.dialogue.role}`, x + 22, y + 34);
    ctx.fillStyle = '#fff6e0'; ctx.font = `16.5px ${SANS}`;
    wrap(ctx, state.dialogue.text, x + 22, y + 62, w - 44, 22);
    ctx.fillStyle = 'rgba(255,246,224,0.65)'; ctx.font = `12.5px ${SANS}`; ctx.textAlign = 'right';
    ctx.fillText('E / click — continue', x + w - 18, y + h - 14);
  }
}

export function drawTitle(ctx, view, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, view.h);
  grad.addColorStop(0, 'rgba(30,26,38,0.42)');
  grad.addColorStop(0.45, 'rgba(30,26,38,0.10)');
  grad.addColorStop(1, 'rgba(24,20,14,0.66)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, view.w, view.h);
  ctx.textAlign = 'center';
  // title with soft shadow
  ctx.font = `700 84px ${SERIF}`;
  ctx.fillStyle = 'rgba(30,20,8,0.55)';
  ctx.fillText('Emberfall Vale', view.w / 2 + 3, 138 + 4);
  const tg = ctx.createLinearGradient(0, 70, 0, 145);
  tg.addColorStop(0, '#fff3cf'); tg.addColorStop(1, '#f0b95e');
  ctx.fillStyle = tg;
  ctx.fillText('Emberfall Vale', view.w / 2, 138);
  ctx.fillStyle = '#fff6e0'; ctx.font = `italic 20px ${SERIF}`;
  ctx.fillText('One small courier. One wide vale. Five quests before dusk.', view.w / 2, 176);
  // ornament line
  ctx.strokeStyle = 'rgba(232,182,76,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(view.w / 2 - 210, 198); ctx.lineTo(view.w / 2 - 22, 198); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(view.w / 2 + 22, 198); ctx.lineTo(view.w / 2 + 210, 198); ctx.stroke();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(view.w / 2, 186); ctx.lineTo(view.w / 2 + 11, 198); ctx.lineTo(view.w / 2, 210); ctx.lineTo(view.w / 2 - 11, 198);
  ctx.closePath(); ctx.fill();
  // how-to panel
  const w = 640, h = 196, x = view.w / 2 - w / 2, y = view.h - h - 96;
  panel(ctx, x, y, w, h, 0.88);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8b64c'; ctx.font = `700 13px ${SANS}`;
  ctx.fillText('HOW TO PLAY', x + 26, y + 34);
  ctx.fillStyle = '#fff6e0'; ctx.font = `15.5px ${SANS}`;
  const rows = [
    ['Walk / run', 'WASD or arrow keys · hold Shift to run (stamina)'],
    ['Talk & use', 'E near a villager, the lighthouse lamp, a parcel drop'],
    ['Ride', 'F beside the horse cart or the harbour sailboat — much faster'],
    ['Map', 'M opens the full map · gold dashes always lead to your quest'],
    ['Quests', 'Deliver, light, gather 6 ember crystals, climb, come home'],
  ];
  rows.forEach(([k, v], i) => {
    ctx.fillStyle = '#ffcf4d'; ctx.font = `700 15px ${SANS}`;
    ctx.fillText(k, x + 26, y + 64 + i * 27);
    ctx.fillStyle = 'rgba(255,246,224,0.92)'; ctx.font = `15px ${SANS}`;
    ctx.fillText(v, x + 128, y + 64 + i * 27);
  });
  // start prompt, gently pulsing
  const pulse = 0.72 + Math.sin(state.time * 2.6) * 0.28;
  ctx.save(); ctx.globalAlpha = pulse;
  label(ctx, view.w / 2, view.h - 52, 'Press ENTER or click to begin', { size: 19, bg: 'rgba(90,58,10,0.92)' });
  ctx.restore();
}
