// Everything drawn with code: trees, houses, the eight landmark structures,
// market stalls, villagers, Wren, the horse cart, the sailboat and the
// ember crystals. No image assets anywhere.
const TAU = Math.PI * 2;

export function shadow(ctx, x, y, rx, ry, alpha = 0.22) {
  ctx.fillStyle = `rgba(30,45,25,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function label(ctx, x, y, text, opts = {}) {
  ctx.save();
  ctx.font = `600 ${opts.size || 15}px "Segoe UI", system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 20;
  const h = (opts.size || 15) + 12;
  ctx.fillStyle = opts.bg || 'rgba(38,30,20,0.72)';
  roundRect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,160,0.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = opts.fg || '#fff6e0';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function drawTree(ctx, t, time) {
  const sway = Math.sin(time * 0.9 + t.seed) * 2.2;
  shadow(ctx, t.x + 14 * t.s, t.y + 6, 34 * t.s, 13 * t.s, 0.2);
  ctx.fillStyle = '#6e4a2c';
  ctx.fillRect(t.x - 4 * t.s, t.y - 16 * t.s, 8 * t.s, 20 * t.s);
  if (t.pine) {
    const tiers = [[46, -14], [38, -44], [28, -72], [17, -98]];
    tiers.forEach(([w, dy], i) => {
      ctx.fillStyle = ['#2f6b3e', '#35784a', '#3d8552', '#47945c'][i];
      ctx.beginPath();
      ctx.moveTo(t.x - w * t.s + sway * (i / 3), t.y + dy * t.s);
      ctx.lineTo(t.x + w * t.s + sway * (i / 3), t.y + dy * t.s);
      ctx.lineTo(t.x + sway * ((i + 1) / 3), t.y + (dy - 42) * t.s);
      ctx.closePath(); ctx.fill();
    });
  } else {
    const blobs = [[0, -58, 40], [-30, -38, 28], [30, -38, 28], [-14, -78, 27], [16, -80, 25]];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = ['#4d9142', '#57a04a', '#57a04a', '#67b154', '#67b154'][i];
      ctx.beginPath(); ctx.arc(t.x + dx * t.s + sway, t.y + dy * t.s, r * t.s, 0, TAU); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,240,170,0.35)';
    ctx.beginPath(); ctx.arc(t.x - 12 * t.s + sway, t.y - 72 * t.s, 15 * t.s, 0, TAU); ctx.fill();
    // a few apples on some round trees
    if (t.seed % 3 < 1) {
      ctx.fillStyle = '#d9534a';
      for (let i = 0; i < 6; i++) {
        const a = t.seed + i * 1.13;
        ctx.beginPath();
        ctx.arc(t.x + Math.cos(a) * 30 * t.s + sway, t.y - 52 * t.s + Math.sin(a) * 22 * t.s, 3.4 * t.s, 0, TAU);
        ctx.fill();
      }
    }
  }
}

export function drawHouse(ctx, h, time) {
  const { x, y, w, h: hh } = h;
  shadow(ctx, x + 16, y + hh * 0.52, w * 0.62, 20, 0.2);
  // walls
  ctx.fillStyle = h.wall;
  ctx.fillRect(x - w / 2, y - hh * 0.18, w, hh * 0.68);
  ctx.strokeStyle = 'rgba(120,90,55,0.5)'; ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, y - hh * 0.18, w, hh * 0.68);
  // timber beams
  ctx.strokeStyle = 'rgba(110,76,44,0.65)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - hh * 0.18); ctx.lineTo(x - w / 2, y + hh * 0.5);
  ctx.moveTo(x + w / 2, y - hh * 0.18); ctx.lineTo(x + w / 2, y + hh * 0.5);
  ctx.stroke();
  // roof
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 14, y - hh * 0.14);
  ctx.lineTo(x, y - hh * 0.78);
  ctx.lineTo(x + w / 2 + 14, y - hh * 0.14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(x, y - hh * 0.78); ctx.lineTo(x + w / 2 + 14, y - hh * 0.14); ctx.lineTo(x, y - hh * 0.14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x - (w / 2 + 14) * (1 - t), y - hh * 0.14 - hh * 0.64 * t);
    ctx.lineTo(x + (w / 2 + 14) * (1 - t), y - hh * 0.14 - hh * 0.64 * t);
    ctx.stroke();
  }
  // chimney + smoke
  ctx.fillStyle = '#9a8a76'; ctx.fillRect(x + w * 0.24, y - hh * 0.86, 16, 34);
  for (let i = 0; i < 3; i++) {
    const p = ((time * 0.24 + i / 3 + (x % 7) / 7) % 1);
    ctx.fillStyle = `rgba(245,245,245,${0.5 * (1 - p)})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.24 + 8 + p * 22, y - hh * 0.9 - p * 52, 6 + p * 11, 0, TAU);
    ctx.fill();
  }
  // door + windows
  ctx.fillStyle = '#6e4a2c';
  roundRect(ctx, x - 13, y + hh * 0.06, 26, hh * 0.44, 9); ctx.fill();
  ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.arc(x + 7, y + hh * 0.28, 3, 0, TAU); ctx.fill();
  for (const dx of [-w * 0.32, w * 0.32]) {
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x + dx - 13, y + hh * 0.02, 26, 26);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3; ctx.strokeRect(x + dx - 13, y + hh * 0.02, 26, 26);
    ctx.beginPath();
    ctx.moveTo(x + dx, y + hh * 0.02); ctx.lineTo(x + dx, y + hh * 0.02 + 26);
    ctx.moveTo(x + dx - 13, y + hh * 0.02 + 13); ctx.lineTo(x + dx + 13, y + hh * 0.02 + 13);
    ctx.stroke();
    ctx.fillStyle = '#c2543c'; ctx.fillRect(x + dx - 15, y + hh * 0.02 + 28, 30, 7);
  }
}

export function drawStall(ctx, x, y, color, goods) {
  shadow(ctx, x + 8, y + 30, 52, 14, 0.2);
  ctx.fillStyle = '#8a6a45'; ctx.fillRect(x - 46, y + 2, 92, 30);
  ctx.fillStyle = '#a37f52'; ctx.fillRect(x - 46, y + 2, 92, 9);
  // goods
  goods.forEach((g, i) => {
    ctx.fillStyle = g;
    for (let j = 0; j < 4; j++) {
      ctx.beginPath(); ctx.arc(x - 32 + i * 32 + (j % 2) * 13, y - 2 + ((j / 2) | 0) * 11, 7, 0, TAU); ctx.fill();
    }
  });
  // posts + striped awning
  ctx.fillStyle = '#6e5436';
  ctx.fillRect(x - 50, y - 44, 6, 78); ctx.fillRect(x + 44, y - 44, 6, 78);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#fff6e0' : color;
    ctx.beginPath();
    ctx.moveTo(x - 56 + i * 18.7, y - 34);
    ctx.lineTo(x - 56 + (i + 1) * 18.7, y - 34);
    ctx.lineTo(x - 48 + (i + 1) * 16, y - 62);
    ctx.lineTo(x - 48 + i * 16, y - 62);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = color;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(x - 47 + i * 18.7, y - 33, 9.3, 0, Math.PI); ctx.fill();
  }
}

export function drawClockTower(ctx, x, y, dayT) {
  shadow(ctx, x + 20, y + 78, 58, 18, 0.22);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x - 34, y - 120, 68, 198);
  ctx.fillStyle = '#d9cba6'; ctx.fillRect(x + 14, y - 120, 20, 198);
  ctx.strokeStyle = 'rgba(120,95,60,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x - 34, y - 120, 68, 198);
  ctx.fillStyle = '#b5543c';
  ctx.beginPath(); ctx.moveTo(x - 46, y - 118); ctx.lineTo(x, y - 196); ctx.lineTo(x + 46, y - 118); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.arc(x, y - 202, 7, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y - 196); ctx.lineTo(x, y - 210); ctx.stroke();
  // clock face: 06:00 at dayT 0, 20:00 at dayT 1
  const hours = 6 + dayT * 14;
  ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.arc(x, y - 82, 27, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#6e5436'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#6e5436';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    ctx.beginPath(); ctx.arc(x + Math.sin(a) * 21, y - 82 - Math.cos(a) * 21, 2, 0, TAU); ctx.fill();
  }
  const ha = ((hours % 12) / 12) * TAU, ma = (hours % 1) * TAU;
  ctx.strokeStyle = '#3a2c1c'; ctx.lineCap = 'round';
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y - 82);
  ctx.lineTo(x + Math.sin(ha) * 14, y - 82 - Math.cos(ha) * 14); ctx.stroke();
  ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x, y - 82);
  ctx.lineTo(x + Math.sin(ma) * 20, y - 82 - Math.cos(ma) * 20); ctx.stroke();
  // arched door + window
  ctx.fillStyle = '#6e4a2c'; roundRect(ctx, x - 14, y + 26, 28, 52, 12); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; roundRect(ctx, x - 10, y - 34, 20, 30, 9); ctx.fill();
  ctx.strokeStyle = '#6e5436'; ctx.lineWidth = 2.5; ctx.stroke();
}

export function drawWindmill(ctx, x, y, time) {
  shadow(ctx, x + 26, y + 92, 74, 20, 0.22);
  // tapered stone tower
  ctx.fillStyle = '#e3d3ae';
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 92); ctx.lineTo(x - 34, y - 96); ctx.lineTo(x + 34, y - 96); ctx.lineTo(x + 52, y + 92);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(150,120,80,0.35)';
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 96); ctx.lineTo(x + 34, y - 96); ctx.lineTo(x + 52, y + 92); ctx.lineTo(x + 22, y + 92);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,95,60,0.45)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) {
    const yy = y - 96 + i * 38, hw = 34 + i * 3.6;
    ctx.beginPath(); ctx.moveTo(x - hw, yy); ctx.lineTo(x + hw, yy); ctx.stroke();
  }
  ctx.fillStyle = '#8c4a3a';
  ctx.beginPath(); ctx.moveTo(x - 44, y - 94); ctx.lineTo(x, y - 150); ctx.lineTo(x + 44, y - 94); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4a2c'; roundRect(ctx, x - 15, y + 40, 30, 52, 12); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; roundRect(ctx, x - 11, y - 30, 22, 28, 8); ctx.fill();
  // four lattice sails, turning slowly
  const hubY = y - 104;
  ctx.save(); ctx.translate(x, hubY); ctx.rotate(time * 0.35);
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate((i / 4) * TAU);
    ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -128); ctx.stroke();
    ctx.fillStyle = 'rgba(255,246,224,0.92)';
    ctx.beginPath();
    ctx.moveTo(4, -34); ctx.lineTo(38, -40); ctx.lineTo(34, -122); ctx.lineTo(4, -124);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(122,90,56,0.7)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath();
    for (let j = 1; j <= 3; j++) { ctx.moveTo(4, -34 - j * 22); ctx.lineTo(37 - j, -40 - j * 21); }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = '#6e5436'; ctx.beginPath(); ctx.arc(x, hubY, 11, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.arc(x, hubY, 5, 0, TAU); ctx.fill();
  // sacks of flour by the door
  for (const [dx, dy] of [[-72, 84], [-48, 92], [62, 88]]) {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 17, 13, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,95,60,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  }
}

export function drawLighthouse(ctx, x, y, time, lit, dusk) {
  shadow(ctx, x + 24, y + 88, 66, 18, 0.22);
  // rotating beam when lit or at dusk
  if (lit || dusk > 0.25) {
    const a = time * 0.5;
    const grad = ctx.createRadialGradient(x, y - 128, 10, x, y - 128, 420);
    grad.addColorStop(0, `rgba(255,230,150,${0.4 * Math.max(dusk, lit ? 0.7 : 0)})`);
    grad.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y - 128, 420, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,238,170,${0.28 * Math.max(dusk, lit ? 0.8 : 0)})`;
    ctx.beginPath();
    ctx.moveTo(x, y - 128);
    ctx.lineTo(x + Math.cos(a - 0.14) * 460, y - 128 + Math.sin(a - 0.14) * 150);
    ctx.lineTo(x + Math.cos(a + 0.14) * 460, y - 128 + Math.sin(a + 0.14) * 150);
    ctx.closePath(); ctx.fill();
  }
  // striped tapered tower
  const bands = ['#f4efe2', '#c2543c', '#f4efe2', '#c2543c', '#f4efe2'];
  bands.forEach((col, i) => {
    const y0 = y + 88 - i * 42, y1 = y0 - 42;
    const w0 = 46 - i * 4.5, w1 = 46 - (i + 1) * 4.5;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w0, y0); ctx.lineTo(x - w1, y1); ctx.lineTo(x + w1, y1); ctx.lineTo(x + w0, y0);
    ctx.closePath(); ctx.fill();
  });
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 88); ctx.lineTo(x + 8, y - 122); ctx.lineTo(x + 24, y - 122); ctx.lineTo(x + 46, y + 88);
  ctx.closePath(); ctx.fill();
  // gallery + lamp room
  ctx.fillStyle = '#4a4238'; ctx.fillRect(x - 34, y - 134, 68, 12);
  ctx.fillStyle = lit ? '#ffe98a' : '#bcd6de';
  ctx.fillRect(x - 20, y - 166, 40, 32);
  ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 3; ctx.strokeRect(x - 20, y - 166, 40, 32);
  ctx.beginPath(); ctx.moveTo(x, y - 166); ctx.lineTo(x, y - 134); ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255,240,170,0.85)';
    ctx.beginPath(); ctx.arc(x, y - 150, 12 + Math.sin(time * 3) * 2, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#8c4a3a';
  ctx.beginPath(); ctx.moveTo(x - 30, y - 164); ctx.lineTo(x, y - 198); ctx.lineTo(x + 30, y - 164); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6e4a2c'; roundRect(ctx, x - 13, y + 38, 26, 50, 11); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; roundRect(ctx, x - 9, y - 58, 18, 24, 7); ctx.fill();
  // rocks at the base
  ctx.fillStyle = '#8d9299';
  for (const [dx, dy, r] of [[-70, 92, 26], [72, 96, 30], [-38, 104, 20], [40, 106, 18]]) {
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy, r, r * 0.55, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a8adb3';
    ctx.beginPath(); ctx.ellipse(x + dx - r * 0.25, y + dy - r * 0.22, r * 0.55, r * 0.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8d9299';
  }
}

export function drawObservatory(ctx, x, y, time) {
  shadow(ctx, x + 30, y + 84, 110, 24, 0.22);
  ctx.fillStyle = '#e6dcc4'; ctx.fillRect(x - 88, y - 6, 176, 92);
  ctx.fillStyle = '#d5c8a8'; ctx.fillRect(x + 40, y - 6, 48, 92);
  ctx.strokeStyle = 'rgba(120,95,60,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x - 88, y - 6, 176, 92);
  // dome
  ctx.fillStyle = '#54688f';
  ctx.beginPath(); ctx.arc(x, y - 6, 84, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.arc(x - 26, y - 34, 44, Math.PI * 0.9, Math.PI * 1.7); ctx.lineTo(x, y - 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,60,0.4)'; ctx.lineWidth = 2.5;
  for (const t of [0.25, 0.5, 0.75]) {
    ctx.beginPath(); ctx.ellipse(x, y - 6, 84 * Math.cos(t * Math.PI / 2), 84, 0, Math.PI, 0); ctx.stroke();
  }
  // slit + telescope poking out, slowly tracking
  ctx.save(); ctx.translate(x, y - 60); ctx.rotate(-0.6 + Math.sin(time * 0.12) * 0.1);
  ctx.fillStyle = '#2e3440'; ctx.fillRect(-13, -86, 26, 92);
  ctx.fillStyle = '#c9a44a'; ctx.fillRect(-16, -92, 32, 12);
  ctx.fillStyle = '#8fb8c9'; ctx.beginPath(); ctx.arc(0, -92, 9, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#3c4a66'; ctx.fillRect(x - 90, y - 14, 180, 12);
  // door, windows, star chart board
  ctx.fillStyle = '#6e4a2c'; roundRect(ctx, x - 15, y + 34, 30, 52, 12); ctx.fill();
  for (const dx of [-58, 58]) {
    ctx.fillStyle = '#ffe9a8'; roundRect(ctx, x + dx - 12, y + 16, 24, 30, 10); ctx.fill();
    ctx.strokeStyle = '#6e5436'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.fillStyle = '#2e3440'; ctx.fillRect(x + 104, y + 18, 52, 40);
  ctx.fillStyle = '#fff6e0';
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(x + 112 + ((i * 37) % 38), y + 26 + ((i * 23) % 26), 2, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,246,224,0.6)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + 112, y + 30); ctx.lineTo(x + 130, y + 44); ctx.lineTo(x + 146, y + 28); ctx.stroke();
}

export function drawWaterfall(ctx, x, y, time) {
  // cliff face behind the falls
  ctx.fillStyle = '#8d8578';
  ctx.beginPath();
  ctx.moveTo(x - 230, y + 95); ctx.lineTo(x - 205, y - 95); ctx.lineTo(x - 90, y - 140);
  ctx.lineTo(x + 110, y - 135); ctx.lineTo(x + 215, y - 80); ctx.lineTo(x + 235, y + 95);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a7264';
  for (const [dx, dy, w, h] of [[-190, -60, 70, 130], [120, -70, 80, 140], [-60, -120, 90, 60]]) {
    ctx.fillRect(x + dx, y + dy, w, h);
  }
  ctx.fillStyle = '#6d9c4f';
  ctx.beginPath(); ctx.ellipse(x, y - 128, 215, 34, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#7fb35e';
  ctx.beginPath(); ctx.ellipse(x - 60, y - 140, 130, 24, 0, 0, TAU); ctx.fill();
  // falling water: layered stripes scrolling down
  for (let i = 0; i < 7; i++) {
    const fx = x - 54 + i * 18;
    const grad = ctx.createLinearGradient(0, y - 118, 0, y + 92);
    grad.addColorStop(0, 'rgba(210,240,250,0.95)');
    grad.addColorStop(1, 'rgba(140,205,235,0.85)');
    ctx.fillStyle = grad;
    ctx.fillRect(fx, y - 118, 13, 212);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let j = 0; j < 4; j++) {
      const p = ((time * 0.9 + j / 4 + i * 0.17) % 1);
      ctx.fillRect(fx + 2, y - 118 + p * 200, 8, 22);
    }
  }
  // foam + mist at the pool
  for (let i = 0; i < 10; i++) {
    const p = ((time * 0.5 + i / 10) % 1);
    ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - p)})`;
    ctx.beginPath();
    ctx.ellipse(x - 70 + (i % 5) * 35, y + 96 + p * 26, 16 + p * 30, 8 + p * 12, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y + 100, 92 + Math.sin(time * 2) * 6, 22, 0, 0, TAU); ctx.stroke();
  // rainbow in the mist
  ctx.save(); ctx.globalAlpha = 0.34; ctx.lineWidth = 7;
  ['#e45a4a', '#f0a03c', '#f7d54a', '#6db35e', '#4a90c9'].forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.beginPath(); ctx.arc(x + 95, y + 95, 74 - i * 8, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  });
  ctx.restore();
}

export function drawRuins(ctx, x, y) {
  const column = (cx, cy, h, broken) => {
    shadow(ctx, cx + 8, cy + 6, 26, 9, 0.2);
    ctx.fillStyle = '#cfc6ae'; ctx.fillRect(cx - 15, cy - h, 30, h);
    ctx.fillStyle = '#bdb198'; ctx.fillRect(cx + 5, cy - h, 10, h);
    ctx.strokeStyle = 'rgba(100,88,64,0.55)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(cx - 15, cy - h + (h / 4) * i); ctx.lineTo(cx + 15, cy - h + (h / 4) * i); ctx.stroke();
    }
    ctx.fillStyle = '#ddd3ba'; ctx.fillRect(cx - 20, cy - h - 12, 40, 13);
    ctx.fillRect(cx - 20, cy - 4, 40, 10);
    if (broken) {
      ctx.fillStyle = '#cfc6ae';
      ctx.beginPath(); ctx.moveTo(cx - 15, cy - h); ctx.lineTo(cx + 2, cy - h - 16); ctx.lineTo(cx + 15, cy - h); ctx.closePath(); ctx.fill();
    }
    // moss
    ctx.fillStyle = 'rgba(90,140,70,0.7)';
    ctx.beginPath(); ctx.ellipse(cx - 8, cy - h * 0.55, 9, 16, 0.3, 0, TAU); ctx.fill();
  };
  column(x - 118, y + 40, 128, false);
  column(x - 40, y + 58, 74, true);
  column(x + 52, y + 52, 112, false);
  column(x + 128, y + 34, 58, true);
  column(x - 80, y - 52, 96, true);
  column(x + 92, y - 58, 130, false);
  // lintel across the two tall back columns
  ctx.fillStyle = '#d5c9ac'; ctx.fillRect(x - 138, y - 196, 268, 24);
  ctx.fillStyle = '#bfb294'; ctx.fillRect(x - 138, y - 178, 268, 6);
  // fallen column drum + blocks
  ctx.save(); ctx.translate(x + 10, y + 96); ctx.rotate(0.12);
  ctx.fillStyle = '#cfc6ae'; roundRect(ctx, -52, -15, 104, 30, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(100,88,64,0.55)'; ctx.lineWidth = 2;
  for (const dx of [-26, 0, 26]) { ctx.beginPath(); ctx.moveTo(dx, -15); ctx.lineTo(dx, 15); ctx.stroke(); }
  ctx.restore();
  for (const [dx, dy, s] of [[-150, 92, 30], [150, 88, 36], [-20, -96, 26]]) {
    ctx.fillStyle = '#c4b898'; ctx.fillRect(x + dx - s / 2, y + dy - s / 2, s, s * 0.8);
    ctx.fillStyle = 'rgba(90,140,70,0.65)';
    ctx.beginPath(); ctx.ellipse(x + dx, y + dy - s * 0.4, s * 0.42, 7, 0, 0, TAU); ctx.fill();
  }
}

export function drawCrystal(ctx, x, y, time, seed) {
  const bob = Math.sin(time * 2 + seed) * 5;
  const glow = ctx.createRadialGradient(x, y - 26 + bob, 4, x, y - 26 + bob, 62);
  glow.addColorStop(0, 'rgba(255,170,70,0.55)');
  glow.addColorStop(1, 'rgba(255,170,70,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 26 + bob, 62, 0, TAU); ctx.fill();
  shadow(ctx, x, y + 8, 20, 7, 0.25);
  const shard = (dx, h, w, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + dx - w, y + 4 + bob * 0.4);
    ctx.lineTo(x + dx, y - h + bob);
    ctx.lineTo(x + dx + w, y + 4 + bob * 0.4);
    ctx.lineTo(x + dx, y + 12 + bob * 0.4);
    ctx.closePath(); ctx.fill();
  };
  ctx.fillStyle = '#8d8578';
  ctx.beginPath(); ctx.ellipse(x, y + 10, 30, 11, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#a39a88';
  ctx.beginPath(); ctx.ellipse(x - 8, y + 6, 18, 7, 0, 0, TAU); ctx.fill();
  shard(-16, 38, 8, '#d96f26');
  shard(16, 46, 9, '#e87f2e');
  shard(0, 78, 12, '#ffa63e');
  // bright facet down the main shard
  ctx.fillStyle = 'rgba(255,236,190,0.9)';
  ctx.beginPath();
  ctx.moveTo(x, y - 76 + bob); ctx.lineTo(x + 7, y - 30 + bob); ctx.lineTo(x, y + 6 + bob * 0.4);
  ctx.lineTo(x - 3, y - 34 + bob);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(150,80,20,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x, y - 76 + bob); ctx.lineTo(x, y + 8 + bob * 0.4); ctx.stroke();
  // sparkles
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 4; i++) {
    const p = ((time * 0.7 + i / 4 + seed) % 1);
    const sx = x + Math.sin(seed * 7 + i * 2.4) * 34;
    const sy = y - 8 - p * 64;
    ctx.globalAlpha = 1 - p;
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A little person, top-down-ish 3/4 view. dir: -1 left, 1 right.
// walk: 0 idle .. 1 full stride phase in radians.
export function drawPerson(ctx, x, y, o) {
  const bob = Math.abs(Math.sin(o.walk)) * 3 * o.moving;
  const swing = Math.sin(o.walk) * 9 * o.moving;
  shadow(ctx, x, y + 4, 17, 7, 0.28);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(o.dir, 1);
  // legs + boots
  ctx.strokeStyle = o.pants || '#5a4632'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(-4 + swing, -1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -16); ctx.lineTo(5 - swing, -1); ctx.stroke();
  ctx.fillStyle = '#4a3421';
  ctx.beginPath(); ctx.ellipse(-3 + swing, 0, 6, 3.6, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6 - swing, 0, 6, 3.6, 0, 0, TAU); ctx.fill();
  // tunic / dress
  ctx.fillStyle = o.color;
  ctx.beginPath();
  ctx.moveTo(-11, -14); ctx.lineTo(-9, -40); ctx.quadraticCurveTo(0, -46, 9, -40);
  ctx.lineTo(11, -14); ctx.quadraticCurveTo(0, -9, -11, -14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(3, -42, 7, 28);
  ctx.fillStyle = '#6e5436'; ctx.fillRect(-10, -24, 20, 5);
  ctx.fillStyle = '#f7c948'; ctx.fillRect(-3, -24, 6, 5);
  // arms
  ctx.strokeStyle = o.color; ctx.lineWidth = 6.5;
  ctx.beginPath(); ctx.moveTo(-9, -38); ctx.lineTo(-13 - swing * 0.7, -20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -38); ctx.lineTo(13 + swing * 0.7, -20); ctx.stroke();
  ctx.fillStyle = o.skin || '#f0c297';
  ctx.beginPath(); ctx.arc(-13 - swing * 0.7, -19, 4, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(13 + swing * 0.7, -19, 4, 0, TAU); ctx.fill();
  if (o.parcel) {
    ctx.fillStyle = '#c9a44a'; ctx.fillRect(6, -34, 17, 14);
    ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 2; ctx.strokeRect(6, -34, 17, 14);
    ctx.beginPath(); ctx.moveTo(14.5, -34); ctx.lineTo(14.5, -20); ctx.stroke();
  }
  // head + hair/hat
  ctx.fillStyle = o.skin || '#f0c297';
  ctx.beginPath(); ctx.arc(0, -52, 11.5, 0, TAU); ctx.fill();
  ctx.fillStyle = o.hair;
  ctx.beginPath(); ctx.arc(0, -56, 11.5, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fill();
  ctx.fillRect(-11.5, -58, 4, 13); // side hair
  if (o.hat === 'cap') {
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.arc(0, -57, 12, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillRect(2, -58, 15, 4.5);
  } else if (o.hat === 'straw') {
    ctx.fillStyle = '#e3c878';
    ctx.beginPath(); ctx.ellipse(0, -59, 19, 6, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -59, 10.5, Math.PI, 0); ctx.closePath(); ctx.fill();
  } else if (o.hat === 'scarf') {
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath(); ctx.arc(0, -56, 12.5, Math.PI * 0.9, Math.PI * 2.1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-11, -52); ctx.lineTo(-16, -34); ctx.lineTo(-7, -38); ctx.closePath(); ctx.fill();
  } else if (o.hat === 'hood') {
    ctx.strokeStyle = o.color; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -52, 13, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  }
  // face (toward viewer, slight side)
  ctx.fillStyle = '#33241a';
  ctx.beginPath(); ctx.arc(4.5, -51, 1.7, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(120,70,40,0.8)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(5, -46.5, 3.4, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(240,140,120,0.5)';
  ctx.beginPath(); ctx.arc(9, -47, 3, 0, TAU); ctx.fill();
  if (o.scarf) {
    ctx.fillStyle = o.scarf;
    roundRect(ctx, -10, -44, 20, 7, 3.5); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9, -40); ctx.lineTo(-17 - swing * 0.5, -26); ctx.lineTo(-8, -30);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawCart(ctx, cart, time, driver) {
  const { x, y, angle } = cart;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  shadow(ctx, 0, 16, 86, 20, 0.25);
  const trot = cart.speed > 8 ? Math.sin(time * 9) : 0;
  // horse (front, +x)
  ctx.fillStyle = '#8a5a38';
  ctx.beginPath(); ctx.ellipse(52, -16, 34, 17, -0.08, 0, TAU); ctx.fill(); // body
  ctx.save(); ctx.translate(80, -26); ctx.rotate(0.5);
  ctx.fillStyle = '#96653f';
  roundRect(ctx, -8, -34, 17, 38, 8); ctx.fill();                            // neck+head
  ctx.beginPath(); ctx.ellipse(3, 6, 10, 7, 0.4, 0, TAU); ctx.fill();       // muzzle
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.moveTo(-7, -34); ctx.lineTo(-12, -48); ctx.lineTo(-1, -38); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(3, -36); ctx.lineTo(1, -50); ctx.lineTo(9, -38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#33241a'; ctx.beginPath(); ctx.arc(4, -26, 2.4, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#5a3a22';                                                 // mane + tail
  ctx.beginPath(); ctx.moveTo(66, -42); ctx.quadraticCurveTo(52, -30, 56, -8); ctx.lineTo(66, -10); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -24); ctx.quadraticCurveTo(2, -8, 8, 12); ctx.lineTo(18, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4e2e'; ctx.lineWidth = 7; ctx.lineCap = 'round';     // legs
  const leg = (lx, ph) => {
    ctx.beginPath(); ctx.moveTo(lx, -6);
    ctx.lineTo(lx + Math.sin(time * 9 + ph) * 10 * (cart.speed > 8 ? 1 : 0), 16);
    ctx.stroke();
  };
  leg(72, 0); leg(64, Math.PI); leg(34, Math.PI); leg(26, 0);
  ctx.fillStyle = '#c2543c'; ctx.fillRect(38, -34, 30, 12);                  // saddle blanket
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 4;                            // shafts
  ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(-6, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(30, 2); ctx.lineTo(-6, 6); ctx.stroke();
  // driver seated on the bench, upright in screen space; the cart bed
  // drawn next covers the legs so Wren reads as sitting, not standing
  if (driver) {
    ctx.save(); ctx.translate(-8, 4); ctx.rotate(-angle);
    drawPerson(ctx, 0, 6, { ...driver, moving: 0, walk: 0 });
    ctx.restore();
  }
  // cart bed with parcels + hay
  ctx.fillStyle = '#a37f52'; roundRect(ctx, -62, -30, 62, 46, 5); ctx.fill();
  ctx.strokeStyle = '#6e5436'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#8a6a45';
  for (let i = 0; i < 4; i++) ctx.fillRect(-62, -30 + i * 12, 62, 3);
  ctx.fillStyle = '#e3c878';
  ctx.beginPath(); ctx.ellipse(-42, -24, 20, 12, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#c9a44a'; ctx.fillRect(-24, -34, 20, 16);
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 2; ctx.strokeRect(-24, -34, 20, 16);
  ctx.fillStyle = '#b5543c'; ctx.beginPath(); ctx.arc(-52, -8, 9, 0, TAU); ctx.fill();
  // bench
  ctx.fillStyle = '#8a6a45'; ctx.fillRect(-14, -26, 12, 40);
  // big spoked wheels
  for (const wy of [20, -34]) {
    ctx.save(); ctx.translate(-34, wy);
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.stroke();
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = cart.wheel + (i / 6) * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.stroke();
    }
    ctx.fillStyle = '#f7c948'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawBoat(ctx, boat, time, driver) {
  const { x, y, angle } = boat;
  const bobY = Math.sin(time * 1.6) * 2.5;
  ctx.save(); ctx.translate(x, y + bobY); ctx.rotate(angle);
  ctx.fillStyle = 'rgba(20,60,80,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 14, 62, 17, 0, 0, TAU); ctx.fill();
  // sailor seated in the stern; the hull drawn next covers the legs
  if (driver) {
    ctx.save(); ctx.translate(-16, -4); ctx.rotate(-angle);
    drawPerson(ctx, 0, 4, { ...driver, moving: 0, walk: 0 });
    ctx.restore();
  }
  // hull
  ctx.fillStyle = '#8a5a38';
  ctx.beginPath();
  ctx.moveTo(-56, -8); ctx.quadraticCurveTo(0, 22, 58, -10);
  ctx.lineTo(48, -20); ctx.quadraticCurveTo(0, -8, -46, -20);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a3703f';
  ctx.beginPath();
  ctx.moveTo(-46, -20); ctx.quadraticCurveTo(0, -8, 48, -20); ctx.lineTo(42, -26);
  ctx.quadraticCurveTo(0, -15, -40, -26); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-52, -12); ctx.quadraticCurveTo(0, 14, 54, -13); ctx.stroke();
  // crates + lantern
  ctx.fillStyle = '#c9a44a'; ctx.fillRect(-38, -30, 17, 15);
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 2; ctx.strokeRect(-38, -30, 17, 15);
  ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(50, -26, 5, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#6e5436'; ctx.stroke();
  // mast + sail
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, -18); ctx.lineTo(2, -104); ctx.stroke();
  const billow = Math.sin(time * 1.3) * 5;
  ctx.fillStyle = '#fff6e0';
  ctx.beginPath();
  ctx.moveTo(6, -100);
  ctx.quadraticCurveTo(44 + billow, -64, 40, -26);
  ctx.lineTo(6, -26);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(150,120,80,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c2543c';
  ctx.beginPath(); ctx.moveTo(6, -100); ctx.lineTo(34, -88); ctx.lineTo(6, -80); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.beginPath();
  ctx.moveTo(-2, -96); ctx.quadraticCurveTo(-34 - billow, -62, -30, -28); ctx.lineTo(-2, -28);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // pennant
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(2, -104); ctx.lineTo(24 + Math.sin(time * 6) * 3, -99); ctx.lineTo(2, -93);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}
