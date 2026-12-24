// The vale itself: seeded scatter (trees, rocks, flowers), water/land tests
// for walking, riding and sailing, and the one-time prerendered terrain
// (grass, fields, river, lake, sea, roads, plaza, bridge, pier) that the
// camera, minimap and full map all share.
import { WORLD, RIVER, RIVER_HALF, LAKE, POOL, BRIDGES, ROADS, HOUSES, LANDMARKS, shoreY } from './config.js';
import { mulberry32, dist } from './random.js';

const rng = mulberry32(20261224);

export function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return dist(px, py, x1 + dx * t, y1 + dy * t);
}
export function distToPolyline(px, py, line) {
  let best = Infinity;
  for (let i = 0; i < line.length - 1; i++) {
    best = Math.min(best, distToSegment(px, py, line[i][0], line[i][1], line[i + 1][0], line[i + 1][1]));
  }
  return best;
}
const inEllipse = (x, y, e, s = 1) =>
  ((x - e.x) / (e.rx * s)) ** 2 + ((y - e.y) / (e.ry * s)) ** 2 < 1;

export function onBridge(x, y) {
  return BRIDGES.some((b) => distToSegment(x, y, b.x1, b.y1, b.x2, b.y2) < b.half);
}
export function isWater(x, y) {
  if (onBridge(x, y)) return false;
  if (y > shoreY(x)) return true;                       // the sea
  if (inEllipse(x, y, LAKE)) return true;               // Mirror Lake
  if (inEllipse(x, y, POOL)) return true;               // falls pool
  if (distToPolyline(x, y, RIVER) < RIVER_HALF) return true;
  return false;
}
export const isSand = (x, y) =>
  (y > shoreY(x) - 135 && y <= shoreY(x)) || inEllipse(x, y, LAKE, 1.14) && !inEllipse(x, y, LAKE);
const nearRoad = (x, y, pad) => ROADS.some((r) => distToPolyline(x, y, r) < pad);
const nearLandmark = (x, y, pad) => LANDMARKS.some((l) => dist(x, y, l.x, l.y) < pad);

// ---- seeded scatter -------------------------------------------------------
function scatter(count, accept) {
  const out = [];
  let guard = count * 40;
  while (out.length < count && guard-- > 0) {
    const x = 40 + rng() * (WORLD.w - 80);
    const y = 40 + rng() * (WORLD.h - 120);
    if (accept(x, y)) out.push({ x, y, s: 0.75 + rng() * 0.6, seed: rng() * 1000 });
  }
  return out;
}
const clearOfVillage = (x, y) => dist(x, y, 1050, 1180) > 360;
const inFields = (x, y) => x > 1360 && x < 1720 && y > 590 && y < 920;

export const TREES = [];
{
  const clusters = [
    [330, 720, 330], [250, 1150, 260], [2450, 240, 360], [2380, 1180, 320],
    [900, 2080, 330], [2050, 2050, 240], [2900, 900, 300], [1300, 320, 300],
    [420, 2050, 240], [1750, 1500, 200],
  ];
  for (const [cx, cy, r] of clusters) {
    for (let i = 0; i < 46; i++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * r;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
      if (x < 30 || y < 30 || x > WORLD.w - 30 || y > WORLD.h - 60) continue;
      if (isWater(x, y) || isSand(x, y) || nearRoad(x, y, 62) || nearLandmark(x, y, 150)) continue;
      if (!clearOfVillage(x, y) || inFields(x, y)) continue;
      TREES.push({ x, y, s: 0.8 + rng() * 0.65, pine: rng() < 0.62, seed: rng() * 1000 });
    }
  }
  for (const t of scatter(90, (x, y) =>
    !isWater(x, y) && !isSand(x, y) && !nearRoad(x, y, 58) && !nearLandmark(x, y, 140) &&
    clearOfVillage(x, y) && !inFields(x, y))) {
    TREES.push({ ...t, pine: rng() < 0.5 });
  }
}
export const ROCKS = scatter(70, (x, y) => !isWater(x, y) && !nearRoad(x, y, 46) && nearLandmark(x, y, 9999));
export const BUSHES = scatter(150, (x, y) => !isWater(x, y) && !nearRoad(x, y, 44) && clearOfVillage(x, y));
export const FLOWERS = scatter(420, (x, y) => !isWater(x, y) && !nearRoad(x, y, 40));
export const TUFTS = scatter(650, (x, y) => !isWater(x, y) && !isSand(x, y));
// Sparkle points that live on water (river, lake, sea, pool).
export const SPARKLES = [];
{
  let guard = 4000;
  while (SPARKLES.length < 240 && guard-- > 0) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (isWater(x, y)) SPARKLES.push({ x, y, seed: rng() * 1000 });
  }
}
// Solid circles the walker/cart cannot pass through.
export const SOLIDS = [
  ...HOUSES.map((h) => ({ x: h.x, y: h.y + 6, r: Math.max(h.w, h.h) * 0.52 })),
  ...TREES.map((t) => ({ x: t.x, y: t.y, r: 15 * t.s })),
  { x: 1780, y: 745, r: 62 }, { x: 1195, y: 1045, r: 46 }, { x: 2760, y: 420, r: 92 },
  { x: 2985, y: 1965, r: 58 }, { x: 1520, y: 1780, r: 40 },
];

// ---- terrain prerender ----------------------------------------------------
function strokeLine(ctx, line, width, style, dash) {
  ctx.save();
  ctx.strokeStyle = style; ctx.lineWidth = width;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (dash) ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(line[0][0], line[0][1]);
  for (let i = 1; i < line.length - 1; i++) {
    const mx = (line[i][0] + line[i + 1][0]) / 2, my = (line[i][1] + line[i + 1][1]) / 2;
    ctx.quadraticCurveTo(line[i][0], line[i][1], mx, my);
  }
  ctx.lineTo(line[line.length - 1][0], line[line.length - 1][1]);
  ctx.stroke();
  ctx.restore();
}

export function renderTerrain() {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const ctx = c.getContext('2d');
  const r = mulberry32(777);

  // meadow base with soft patchwork
  const base = ctx.createLinearGradient(0, 0, 0, WORLD.h);
  base.addColorStop(0, '#7fb85c'); base.addColorStop(0.55, '#74ad52'); base.addColorStop(1, '#86b95e');
  ctx.fillStyle = base; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  const greens = ['#6da34b', '#87c064', '#79b657', '#8fbf6a', '#71a950'];
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = greens[(r() * greens.length) | 0];
    ctx.globalAlpha = 0.16 + r() * 0.2;
    ctx.beginPath();
    ctx.ellipse(r() * WORLD.w, r() * WORLD.h, 60 + r() * 220, 40 + r() * 130, r() * 3, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // forest floor shade under tree clusters
  for (const t of TREES) {
    ctx.fillStyle = 'rgba(46,84,38,0.12)';
    ctx.beginPath(); ctx.ellipse(t.x, t.y + 8, 52 * t.s, 30 * t.s, 0, 0, 7); ctx.fill();
  }
  // observatory hill + north-west cliff shelf
  for (const [hx, hy, hr] of [[2760, 430, 360], [560, 260, 430]]) {
    for (let i = 4; i >= 1; i--) {
      ctx.fillStyle = `rgba(${140 + i * 8},${150 + i * 6},${86 + i * 4},0.35)`;
      ctx.beginPath(); ctx.ellipse(hx, hy, hr * i / 4, hr * 0.72 * i / 4, 0, 0, 7); ctx.fill();
    }
  }
  // wheat fields west of the windmill
  const fields = [[1380, 600, 320, 150, '#dcb95e'], [1380, 765, 320, 140, '#cfa64e'], [1180, 600, 185, 305, '#93bd5e']];
  for (const [fx, fy, fw, fh, col] of fields) {
    ctx.fillStyle = col; ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = 'rgba(120,90,30,0.35)'; ctx.lineWidth = 3;
    for (let x = fx + 14; x < fx + fw; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, fy + 4); ctx.lineTo(x, fy + fh - 4); ctx.stroke();
    }
    ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 5; ctx.strokeRect(fx, fy, fw, fh);
  }
  // village gardens
  for (const [gx, gy] of [[860, 1010], [1250, 1400], [820, 1390], [1370, 1170]]) {
    ctx.fillStyle = '#5d9448'; ctx.fillRect(gx, gy, 120, 74);
    ctx.fillStyle = '#7ab35c';
    for (let i = 0; i < 5; i++) ctx.fillRect(gx + 8, gy + 8 + i * 14, 104, 6);
  }

  // sand: beach + lake shore + river banks
  ctx.fillStyle = '#ecd9a3';
  ctx.beginPath(); ctx.moveTo(0, WORLD.h);
  for (let x = 0; x <= WORLD.w; x += 40) ctx.lineTo(x, shoreY(x) - 135);
  ctx.lineTo(WORLD.w, WORLD.h); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx * 1.14, LAKE.ry * 1.14, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(POOL.x, POOL.y, POOL.rx * 1.18, POOL.ry * 1.22, 0, 0, 7); ctx.fill();
  strokeLine(ctx, RIVER, RIVER_HALF * 2 + 34, '#e6d29b');

  // water: sea, lake, pool, river
  const sea = ctx.createLinearGradient(0, 2050, 0, WORLD.h);
  sea.addColorStop(0, '#4fa8c9'); sea.addColorStop(1, '#2d7ba8');
  ctx.fillStyle = sea;
  ctx.beginPath(); ctx.moveTo(0, WORLD.h);
  for (let x = 0; x <= WORLD.w; x += 40) ctx.lineTo(x, shoreY(x));
  ctx.lineTo(WORLD.w, WORLD.h); ctx.closePath(); ctx.fill();
  const lakeG = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 70, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeG.addColorStop(0, '#63bcd6'); lakeG.addColorStop(1, '#3790b8');
  ctx.fillStyle = lakeG;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#55b2cf';
  ctx.beginPath(); ctx.ellipse(POOL.x, POOL.y, POOL.rx, POOL.ry, 0, 0, 7); ctx.fill();
  strokeLine(ctx, RIVER, RIVER_HALF * 2, '#45a5c9');
  strokeLine(ctx, RIVER, RIVER_HALF * 1.15, '#5cb6d4');
  // foam edge along the shore
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = 0; x <= WORLD.w; x += 40) {
    const y = shoreY(x) + 4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // roads over grass (bridge deck drawn later, over the river)
  for (const road of ROADS) {
    strokeLine(ctx, road, 56, '#b08b57');
    strokeLine(ctx, road, 44, '#c4a06a');
    strokeLine(ctx, road, 30, '#cdb07c');
  }
  // worn wheel ruts on the main road
  strokeLine(ctx, ROADS[0], 3, 'rgba(120,90,50,0.35)', [26, 30]);

  // market plaza: stone rings
  for (let ring = 5; ring >= 1; ring--) {
    ctx.fillStyle = ring % 2 ? '#cfc4ab' : '#bfb294';
    ctx.beginPath(); ctx.ellipse(1050, 1180, ring * 34, ring * 26, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(110,95,70,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(1050 + Math.cos(a) * 20, 1180 + Math.sin(a) * 15);
    ctx.lineTo(1050 + Math.cos(a) * 168, 1180 + Math.sin(a) * 128);
    ctx.stroke();
  }
  // observatory terrace + ruins floor + lighthouse point
  ctx.fillStyle = '#c9bfa4';
  ctx.beginPath(); ctx.ellipse(2760, 445, 150, 105, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#b7ab90';
  ctx.beginPath(); ctx.ellipse(1520, 1780, 175, 125, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(90,80,60,0.45)'; ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath(); ctx.ellipse(1520, 1780, i * 55, i * 40, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#d9c491';
  ctx.beginPath(); ctx.ellipse(2985, 1990, 240, 140, 0, 0, 7); ctx.fill();

  // bridge decks over the river (stone on the main road, wood elsewhere)
  for (const b of BRIDGES) {
    ctx.save();
    ctx.translate((b.x1 + b.x2) / 2, (b.y1 + b.y2) / 2);
    ctx.rotate(Math.atan2(b.y2 - b.y1, b.x2 - b.x1));
    const bl = dist(b.x1, b.y1, b.x2, b.y2);
    ctx.fillStyle = b.stone ? '#a89a80' : '#8a6a45'; ctx.fillRect(-bl / 2, -46, bl, 92);
    ctx.fillStyle = b.stone ? '#bcb096' : '#a37f52'; ctx.fillRect(-bl / 2, -38, bl, 76);
    ctx.strokeStyle = b.stone ? 'rgba(90,78,58,0.55)' : 'rgba(70,50,28,0.6)'; ctx.lineWidth = 3;
    for (let x = -bl / 2 + 18; x < bl / 2; x += 36) {
      ctx.beginPath(); ctx.moveTo(x, -38); ctx.lineTo(x, 38); ctx.stroke();
    }
    ctx.fillStyle = b.stone ? '#8d7f66' : '#6e5436';
    ctx.fillRect(-bl / 2, -52, bl, 12); ctx.fillRect(-bl / 2, 40, bl, 12);
    ctx.restore();
  }

  // harbour pier
  ctx.fillStyle = '#8a6a45'; ctx.fillRect(2592, 2060, 56, 235);
  ctx.fillStyle = '#a37f52'; ctx.fillRect(2598, 2060, 44, 235);
  ctx.strokeStyle = 'rgba(70,50,28,0.6)'; ctx.lineWidth = 3;
  for (let y = 2072; y < 2295; y += 26) {
    ctx.beginPath(); ctx.moveTo(2598, y); ctx.lineTo(2642, y); ctx.stroke();
  }
  ctx.fillStyle = '#6e5436';
  for (const y of [2090, 2170, 2250]) { ctx.fillRect(2586, y, 12, 12); ctx.fillRect(2642, y, 12, 12); }

  // grass speckle + meadow colour
  for (let i = 0; i < 9000; i++) {
    const x = r() * WORLD.w, y = r() * WORLD.h;
    if (isWater(x, y)) continue;
    ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,220,0.10)' : 'rgba(40,80,30,0.12)';
    ctx.fillRect(x, y, 3, 3);
  }
  return c;
}
