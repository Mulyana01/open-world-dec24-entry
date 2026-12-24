// Scene renderer: camera over the prerendered terrain, water sparkle, the
// golden quest route, depth-sorted trees/houses/landmarks/people/vehicles,
// landmark name plates, day-cycle tint and drifting particles.
import { WORLD, LANDMARKS, HOUSES, CRYSTALS } from './config.js';
import { TREES, ROCKS, BUSHES, FLOWERS, TUFTS, SPARKLES } from './world.js';
import {
  shadow, label, drawTree, drawHouse, drawStall, drawClockTower, drawWindmill,
  drawLighthouse, drawObservatory, drawWaterfall, drawRuins, drawCrystal,
  drawPerson, drawCart, drawBoat,
} from './sprites.js';
import { clamp } from './random.js';

const STALLS = [
  { x: 952, y: 1118, color: '#2e8b7a', goods: ['#e45a4a', '#f0a03c', '#7ab35c'] },
  { x: 1152, y: 1128, color: '#c2543c', goods: ['#f7d54a', '#e8b64c', '#b5543c'] },
  { x: 968, y: 1252, color: '#7a5aa0', goods: ['#9b7ec9', '#e45a4a', '#f2e3c2'] },
  { x: 1148, y: 1248, color: '#d97b2e', goods: ['#7ab35c', '#f0a03c', '#e45a4a'] },
];
const LAMPS = [[985, 1065], [1120, 1065], [985, 1300], [1120, 1300], [2620, 1995], [2900, 2055], [1780, 900], [1965, 1040]];
const CRATES = [[2545, 2095], [2585, 2135], [2685, 2085], [2725, 2125], [990, 1085], [1835, 875]];

export const duskFactor = (dayT) => clamp((dayT - 0.66) / 0.26, 0, 1);

function dayTint(dayT) {
  const stops = [
    [0, [255, 165, 85, 0.20]], [0.22, [255, 220, 160, 0.04]], [0.5, [255, 240, 200, 0.0]],
    [0.72, [255, 185, 95, 0.13]], [0.88, [225, 105, 60, 0.24]], [1, [35, 40, 95, 0.36]],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i], [t1, c1] = stops[i + 1];
    if (dayT >= t0 && dayT <= t1) {
      const f = (dayT - t0) / (t1 - t0);
      const c = c0.map((v, j) => v + (c1[j] - v) * f);
      return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3].toFixed(3)})`;
    }
  }
  return 'rgba(0,0,0,0)';
}

export function cameraFor(state, view) {
  return {
    x: clamp(state.player.x - view.w / 2, 0, Math.max(0, WORLD.w - view.w)),
    y: clamp(state.player.y - view.h / 2, 0, Math.max(0, WORLD.h - view.h)),
  };
}

export function drawScene(ctx, view, terrain, state) {
  const cam = cameraFor(state, view);
  const { time, dayT } = state;
  const dusk = duskFactor(dayT);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.drawImage(terrain, cam.x, cam.y, view.w, view.h, cam.x, cam.y, view.w, view.h);

  const vx0 = cam.x - 160, vy0 = cam.y - 200, vx1 = cam.x + view.w + 160, vy1 = cam.y + view.h + 160;
  const visible = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;

  // water sparkle
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (const s of SPARKLES) {
    if (!visible(s.x, s.y)) continue;
    const tw = Math.sin(time * 2.2 + s.seed);
    if (tw < 0.25) continue;
    const len = 9 + tw * 12;
    ctx.globalAlpha = (tw - 0.25) * 0.9;
    ctx.beginPath(); ctx.moveTo(s.x - len / 2, s.y); ctx.lineTo(s.x + len / 2, s.y); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // flat decor
  for (const f of FLOWERS) {
    if (!visible(f.x, f.y)) continue;
    ctx.fillStyle = ['#f7d54a', '#ef8fb0', '#fff6e0', '#c99be0'][(f.seed * 7 | 0) % 4];
    ctx.beginPath(); ctx.arc(f.x, f.y, 3.2 * f.s, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,60,0.9)';
    ctx.beginPath(); ctx.arc(f.x, f.y, 1.4 * f.s, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(70,130,55,0.8)'; ctx.lineWidth = 2;
  for (const t of TUFTS) {
    if (!visible(t.x, t.y)) continue;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y); ctx.lineTo(t.x - 4, t.y - 9 * t.s);
    ctx.moveTo(t.x + 3, t.y); ctx.lineTo(t.x + 4, t.y - 11 * t.s);
    ctx.moveTo(t.x - 3, t.y); ctx.lineTo(t.x - 8, t.y - 7 * t.s);
    ctx.stroke();
  }

  // golden quest route on the ground
  const target = state.routeTarget;
  if (target && state.started) {
    const p = state.player;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([16, 14]);
    ctx.lineDashOffset = -time * 46;
    ctx.strokeStyle = 'rgba(90,60,10,0.55)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 6); ctx.lineTo(target.x, target.y + 6); ctx.stroke();
    ctx.strokeStyle = '#ffcf4d'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 6); ctx.lineTo(target.x, target.y + 6); ctx.stroke();
    ctx.setLineDash([]);
    // pulsing ring + bouncing marker at the target
    const pulse = 26 + Math.sin(time * 3.2) * 6;
    ctx.strokeStyle = 'rgba(255,207,77,0.95)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(target.x, target.y + 8, pulse, pulse * 0.42, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,207,77,0.45)';
    ctx.beginPath(); ctx.ellipse(target.x, target.y + 8, pulse + 14, (pulse + 14) * 0.42, 0, 0, 7); ctx.stroke();
    const by = target.y - 92 + Math.sin(time * 3.2) * 7;
    ctx.fillStyle = '#ffcf4d';
    ctx.beginPath();
    ctx.moveTo(target.x, by + 26); ctx.lineTo(target.x - 13, by); ctx.lineTo(target.x + 13, by);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,10,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // depth-sorted entities
  const ents = [];
  for (const t of TREES) if (visible(t.x, t.y)) ents.push({ y: t.y, draw: () => drawTree(ctx, t, time) });
  for (const b of BUSHES) if (visible(b.x, b.y)) ents.push({ y: b.y, draw: () => {
    shadow(ctx, b.x + 5, b.y + 4, 20 * b.s, 8 * b.s, 0.18);
    ctx.fillStyle = '#4d8a42';
    ctx.beginPath(); ctx.arc(b.x, b.y - 8 * b.s, 15 * b.s, 0, 7); ctx.fill();
    ctx.fillStyle = '#5da04e';
    ctx.beginPath(); ctx.arc(b.x - 10 * b.s, b.y - 4 * b.s, 10 * b.s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x + 11 * b.s, b.y - 5 * b.s, 11 * b.s, 0, 7); ctx.fill();
    if (b.seed % 2 < 1) {
      ctx.fillStyle = '#e45a4a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(b.seed + i * 1.7) * 12 * b.s, b.y - 9 * b.s + Math.sin(b.seed + i * 2.3) * 7 * b.s, 2.6, 0, 7);
        ctx.fill();
      }
    }
  } });
  for (const r of ROCKS) if (visible(r.x, r.y)) ents.push({ y: r.y, draw: () => {
    shadow(ctx, r.x + 6, r.y + 5, 20 * r.s, 8 * r.s, 0.2);
    ctx.fillStyle = '#969ca3';
    ctx.beginPath(); ctx.ellipse(r.x, r.y - 6 * r.s, 19 * r.s, 13 * r.s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b4bac0';
    ctx.beginPath(); ctx.ellipse(r.x - 6 * r.s, r.y - 11 * r.s, 11 * r.s, 7 * r.s, -0.4, 0, 7); ctx.fill();
  } });
  for (const h of HOUSES) if (visible(h.x, h.y)) ents.push({ y: h.y + h.h * 0.5, draw: () => drawHouse(ctx, h, time) });
  for (const s of STALLS) if (visible(s.x, s.y)) ents.push({ y: s.y + 32, draw: () => drawStall(ctx, s.x, s.y, s.color, s.goods) });
  // village well
  if (visible(1050, 1180)) ents.push({ y: 1206, draw: () => {
    shadow(ctx, 1056, 1202, 34, 12, 0.22);
    ctx.fillStyle = '#a89a80'; ctx.beginPath(); ctx.ellipse(1050, 1188, 30, 17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3790b8'; ctx.beginPath(); ctx.ellipse(1050, 1184, 23, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6e5436'; ctx.fillRect(1024, 1136, 6, 52); ctx.fillRect(1070, 1136, 6, 52);
    ctx.fillStyle = '#b5543c';
    ctx.beginPath(); ctx.moveTo(1014, 1140); ctx.lineTo(1060, 1112); ctx.lineTo(1106, 1140); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(1060, 1132); ctx.lineTo(1060, 1162); ctx.stroke();
    ctx.fillStyle = '#8a6a45'; ctx.fillRect(1052, 1160, 16, 13);
  } });
  for (const [lx, ly] of LAMPS) if (visible(lx, ly)) ents.push({ y: ly, draw: () => {
    ctx.fillStyle = '#4a4238'; ctx.fillRect(lx - 3, ly - 62, 6, 62);
    const glowA = 0.25 + dusk * 0.75;
    const g = ctx.createRadialGradient(lx, ly - 70, 3, lx, ly - 70, 52);
    g.addColorStop(0, `rgba(255,225,140,${0.65 * glowA})`); g.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly - 70, 52, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe98a'; roundLamp(ctx, lx, ly - 70);
  } });
  for (const [cx, cy] of CRATES) if (visible(cx, cy)) ents.push({ y: cy + 16, draw: () => {
    shadow(ctx, cx + 5, cy + 15, 26, 9, 0.2);
    ctx.fillStyle = '#b08b57'; ctx.fillRect(cx - 19, cy - 16, 38, 32);
    ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 3; ctx.strokeRect(cx - 19, cy - 16, 38, 32);
    ctx.beginPath(); ctx.moveTo(cx - 19, cy - 16); ctx.lineTo(cx + 19, cy + 16);
    ctx.moveTo(cx + 19, cy - 16); ctx.lineTo(cx - 19, cy + 16); ctx.stroke();
    ctx.fillStyle = '#c9a44a'; ctx.beginPath(); ctx.ellipse(cx + 30, cy + 8, 13, 16, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx + 18, cy + 2); ctx.lineTo(cx + 42, cy + 2); ctx.stroke();
  } });

  // landmark structures
  const lm = Object.fromEntries(LANDMARKS.map((l) => [l.id, l]));
  if (visible(lm.clocktower.x, lm.clocktower.y)) ents.push({ y: lm.clocktower.y + 80, draw: () => drawClockTower(ctx, lm.clocktower.x, lm.clocktower.y, dayT) });
  if (visible(lm.windmill.x, lm.windmill.y)) ents.push({ y: lm.windmill.y + 94, draw: () => drawWindmill(ctx, lm.windmill.x, lm.windmill.y, time) });
  if (visible(lm.lighthouse.x, lm.lighthouse.y)) ents.push({ y: lm.lighthouse.y + 90, draw: () => drawLighthouse(ctx, lm.lighthouse.x, lm.lighthouse.y, time, state.lighthouseLit, dusk) });
  if (visible(lm.observatory.x, lm.observatory.y)) ents.push({ y: lm.observatory.y + 88, draw: () => drawObservatory(ctx, lm.observatory.x, lm.observatory.y, time) });
  if (visible(lm.waterfall.x, lm.waterfall.y)) ents.push({ y: lm.waterfall.y + 105, draw: () => drawWaterfall(ctx, lm.waterfall.x, lm.waterfall.y, time) });
  if (visible(lm.ruins.x, lm.ruins.y)) ents.push({ y: lm.ruins.y + 110, draw: () => drawRuins(ctx, lm.ruins.x, lm.ruins.y) });

  // crystals still waiting
  CRYSTALS.forEach((c, i) => {
    if (state.crystals[i] || !visible(c.x, c.y)) return;
    ents.push({ y: c.y + 10, draw: () => drawCrystal(ctx, c.x, c.y, time, i * 1.7) });
  });

  // vehicles (driver drawn seated when ridden)
  const driverLook = { color: '#2e7d8c', hair: '#3a2415', hat: 'none', scarf: '#e8762e', dir: state.player.dir };
  ents.push({ y: state.cart.y + 22, draw: () => drawCart(ctx, state.cart, time, state.player.mode === 'cart' ? driverLook : null) });
  ents.push({ y: state.boat.y + 16, draw: () => drawBoat(ctx, state.boat, time, state.player.mode === 'boat' ? driverLook : null) });

  // villagers
  for (const n of state.npcs) {
    if (!visible(n.x, n.y)) continue;
    ents.push({ y: n.y, draw: () => drawPerson(ctx, n.x, n.y, n) });
  }
  // Wren on foot
  if (state.player.mode === 'foot') {
    const p = state.player;
    ents.push({ y: p.y, draw: () => drawPerson(ctx, p.x, p.y, {
      ...driverLook, walk: p.walk, moving: p.moving, parcel: state.questIndex === 0,
    }) });
  }

  ents.sort((a, b) => a.y - b.y);
  for (const e of ents) e.draw();

  // name plates: landmarks, villagers, Wren (only once playing, and only
  // when the place itself is on screen — no orphan labels at the edges)
  const inView = (x, y) => x > cam.x - 10 && x < cam.x + view.w + 10 && y > cam.y - 10 && y < cam.y + view.h + 10;
  for (const l of LANDMARKS) {
    if (!state.started || !inView(l.x, l.y)) continue;
    const yOff = { windmill: -252, lighthouse: -232, observatory: -128, clocktower: -238,
                   waterfall: -196, ruins: -232, market: -118, harbour: -96, bridge: -84, lake: -30 }[l.id] || -90;
    label(ctx, l.x, l.y + yOff, l.name, { size: 16 });
  }
  for (const n of state.npcs) {
    if (!state.started || !inView(n.x, n.y)) continue;
    label(ctx, n.x, n.y - 82, n.name, { size: 13.5, bg: 'rgba(38,30,20,0.55)' });
    if (state.questNpc === n.id) {
      const by = n.y - 118 + Math.sin(time * 3.4) * 5;
      ctx.fillStyle = '#ffcf4d';
      ctx.beginPath(); ctx.arc(n.x, by, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,10,0.85)'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#5a3c0a'; ctx.font = '800 17px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', n.x, by + 1);
    }
  }
  // golden chevron over Wren
  const p = state.player;
  if (state.started) {
  const cy = p.y - (p.mode === 'foot' ? 96 : 118) + Math.sin(time * 3) * 4;
  ctx.fillStyle = '#ffcf4d';
  ctx.beginPath(); ctx.moveTo(p.x, cy + 14); ctx.lineTo(p.x - 10, cy); ctx.lineTo(p.x + 10, cy); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, p.x, cy - 18, 'Wren', { size: 13.5, bg: 'rgba(90,58,10,0.75)' });
  }

  // drifting pollen by day, fireflies toward dusk
  for (const pt of state.particles) {
    if (!visible(pt.x, pt.y)) continue;
    const tw = 0.5 + 0.5 * Math.sin(time * 2.4 + pt.seed);
    ctx.fillStyle = dusk > 0.35
      ? `rgba(255,230,140,${0.25 + tw * 0.65})`
      : `rgba(255,252,220,${0.18 + tw * 0.3})`;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, dusk > 0.35 ? 2.8 : 2.1, 0, 7); ctx.fill();
  }

  ctx.restore();

  // day-cycle tint + gentle vignette (screen space)
  ctx.fillStyle = dayTint(dayT);
  ctx.fillRect(0, 0, view.w, view.h);
  const vg = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.42, view.w / 2, view.h / 2, view.h * 0.95);
  vg.addColorStop(0, 'rgba(20,26,18,0)');
  vg.addColorStop(1, 'rgba(20,26,18,0.20)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, view.w, view.h);

  // off-screen quest target arrow at the screen edge
  if (target && state.started) {
    const sx = target.x - cam.x, sy = target.y - cam.y;
    if (sx < 30 || sx > view.w - 30 || sy < 30 || sy > view.h - 30) {
      const cx = view.w / 2, cyy = view.h / 2;
      const ang = Math.atan2(sy - cyy, sx - cx);
      const ex = clamp(sx, 64, view.w - 64), ey = clamp(sy, 84, view.h - 84);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
      ctx.fillStyle = '#ffcf4d';
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-12, -15); ctx.lineTo(-4, 0); ctx.lineTo(-12, 15);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,10,0.85)'; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.restore();
      label(ctx, ex, ey + 34, `${target.label} · ${Math.round(state.routeDist / 10)} m`, { size: 14 });
    }
  }
}

function roundLamp(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#4a4238';
  ctx.beginPath(); ctx.moveTo(x - 11, y - 6); ctx.lineTo(x, y - 17); ctx.lineTo(x + 11, y - 6); ctx.closePath(); ctx.fill();
}
