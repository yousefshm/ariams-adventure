import { ditherGradient, newCanvas, rng, mix } from './PixelBuffer.js';

const W = 512, H = 272;

function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    const dy = y + 0.5 - cy;
    const q = r * r - dy * dy;
    if (q < 0) continue;
    const half = Math.sqrt(q);
    ctx.fillRect(Math.round(cx - half), y, Math.max(1, Math.round(2 * half)), 1);
  }
}
// draw something at x, x-W and x+W so layers tile seamlessly
function wrap(fn, x, margin = 80, width = W) {
  fn(x);
  if (x < margin) fn(x + width);
  if (x > width - margin) fn(x - width);
}

function hills(ctx, base, a1, k1, p1, a2, k2, p2, fill, top, width = W) {
  for (let x = 0; x < width; x++) {
    const y = Math.round(base + a1 * Math.sin((2 * Math.PI * k1 * x) / width + p1) + a2 * Math.sin((2 * Math.PI * k2 * x) / width + p2));
    ctx.fillStyle = fill; ctx.fillRect(x, y, 1, H - y);
    ctx.fillStyle = top; ctx.fillRect(x, y, 1, 2);
  }
}

function puffCloud(ctx, x, y, w, seed, main, shade, hi) {
  const R = rng(seed);
  const n = Math.max(3, Math.round(w / 14));
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const r = 7 + R() * 7 + Math.sin(t * Math.PI) * 6;
    puffs.push([x + t * w, y - r * 0.55, r]);
  }
  puffs.forEach(([cx, cy, r]) => disc(ctx, cx, cy + 2, r, shade));
  ctx.fillStyle = shade; ctx.fillRect(x - 6, y - 2, w + 12, 6);
  puffs.forEach(([cx, cy, r]) => disc(ctx, cx, cy, r, main));
  ctx.fillStyle = main; ctx.fillRect(x - 6, y - 4, w + 12, 5);
  puffs.forEach(([cx, cy, r]) => { disc(ctx, cx - r * 0.25, cy - r * 0.35, r * 0.45, hi); });
}

function roundTree(ctx, x, base, h, trunk, c1, c2, c3) {
  ctx.fillStyle = trunk; ctx.fillRect(x - 3, base - h * 0.6, 6, h * 0.6);
  ctx.fillStyle = mix(trunk, '#000000', 0.2); ctx.fillRect(x + 1, base - h * 0.6, 2, h * 0.6);
  const cy = base - h * 0.7;
  disc(ctx, x - 12, cy + 6, 11, c1); disc(ctx, x + 12, cy + 6, 11, c1); disc(ctx, x, cy - 4, 15, c1);
  disc(ctx, x - 4, cy - 8, 8, c2); disc(ctx, x - 10, cy + 2, 5, c2);
  disc(ctx, x - 6, cy - 12, 3, c3);
}

export function makeBackgrounds(world) {
  if (world === 'forest') return forest();
  if (world === 'clouds') return clouds();
  return castle();
}

function forest() {
  const layers = [];
  // sky
  {
    const cv = ditherGradient(W, H, [[0, '#8fd3ff'], [0.45, '#c9ecff'], [0.75, '#ffe9f1'], [1, '#fff3d9']]);
    const ctx = cv.getContext('2d');
    disc(ctx, 410, 58, 30, '#fff1c7'); disc(ctx, 410, 58, 22, '#fff7da'); disc(ctx, 410, 58, 15, '#fffbe9');
    layers.push({ key: 'sky', canvas: cv, factor: 0, static: true });
  }
  // clouds
  {
    const { cv, ctx } = newCanvas(W, H);
    wrap((x) => puffCloud(ctx, x, 70, 70, 3, '#ffffff', '#e1ecff', '#ffffff'), 60);
    wrap((x) => puffCloud(ctx, x, 40, 48, 8, '#ffffff', '#e1ecff', '#ffffff'), 300);
    wrap((x) => puffCloud(ctx, x, 110, 56, 12, '#fff7fb', '#f0e0f5', '#ffffff'), 180);
    layers.push({ key: 'clouds', canvas: cv, factor: 0.05, drift: 3 });
  }
  // far hills
  {
    const { cv, ctx } = newCanvas(W, H);
    hills(ctx, 165, 16, 2, 0.5, 8, 5, 1.2, '#c3c8f0', '#dde0fa');
    const R = rng(21);
    for (let i = 0; i < 9; i++) wrap((x) => { disc(ctx, x, 150 + R() * 8, 7, '#b4bbe8'); }, Math.floor(i * 57 + 10), 20);
    layers.push({ key: 'far', canvas: cv, factor: 0.1 });
  }
  // mid hills with small trees
  {
    const { cv, ctx } = newCanvas(W, H);
    hills(ctx, 192, 14, 3, 2.1, 6, 7, 0.3, '#a8e3a4', '#c9f3be');
    const R = rng(5);
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(i * 51.2 + R() * 20);
      const y = Math.round(192 + 14 * Math.sin((2 * Math.PI * 3 * x) / W + 2.1) + 6 * Math.sin((2 * Math.PI * 7 * x) / W + 0.3));
      wrap((xx) => { disc(ctx, xx, y - 9, 9, '#86d28a'); disc(ctx, xx - 3, y - 12, 4, '#a4e6a0'); ctx.fillStyle = '#8a6a50'; ctx.fillRect(xx - 1, y - 2, 2, 4); }, x, 20);
    }
    layers.push({ key: 'mid', canvas: cv, factor: 0.22 });
  }
  // tree line
  {
    const { cv, ctx } = newCanvas(W, H);
    const R = rng(77);
    for (let i = 0; i < 8; i++) {
      const x = Math.floor(i * 64 + 10 + R() * 30);
      const h = 80 + R() * 40;
      wrap((xx) => {
        roundTree(ctx, xx, 232, h, '#a0714e', '#5fbf78', '#86dc90', '#bff5b8');
        for (let f = 0; f < 5; f++) { ctx.fillStyle = f % 2 ? '#ffb3d1' : '#fff3a8'; ctx.fillRect(xx - 18 + Math.floor(R() * 36), 232 - h * 0.7 - 12 + Math.floor(R() * 28), 2, 2); }
      }, x, 40);
    }
    layers.push({ key: 'trees', canvas: cv, factor: 0.42 });
  }
  // near bushes
  {
    const { cv, ctx } = newCanvas(W, H);
    const R = rng(33);
    for (let i = 0; i < 14; i++) {
      const x = Math.floor(i * 37 + R() * 14);
      wrap((xx) => {
        disc(ctx, xx, 246, 14 + R() * 6, '#4fa76a'); disc(ctx, xx - 3, 242, 8, '#74cf86');
        for (let f = 0; f < 4; f++) { ctx.fillStyle = f % 2 ? '#ff9fc4' : '#ffffff'; ctx.fillRect(xx - 10 + Math.floor(R() * 20), 236 + Math.floor(R() * 12), 2, 2); }
      }, x, 20);
    }
    ctx.fillStyle = '#4fa76a'; ctx.fillRect(0, 250, W, 22);
    layers.push({ key: 'bushes', canvas: cv, factor: 0.65 });
  }
  return layers;
}

function clouds() {
  const layers = [];
  {
    const cv = ditherGradient(W, H, [[0, '#6fb7ff'], [0.5, '#a9dcff'], [0.8, '#ffd9ec'], [1, '#fff0d6']]);
    const ctx = cv.getContext('2d');
    disc(ctx, 90, 52, 26, '#fff4c4'); disc(ctx, 90, 52, 18, '#fffbe6');
    layers.push({ key: 'sky', canvas: cv, factor: 0, static: true });
  }
  {
    const { cv, ctx } = newCanvas(W, H);
    wrap((x) => puffCloud(ctx, x, 62, 90, 4, '#ffffff', '#d9e6ff', '#ffffff'), 30);
    wrap((x) => puffCloud(ctx, x, 38, 60, 9, '#ffffff', '#d9e6ff', '#ffffff'), 280);
    wrap((x) => puffCloud(ctx, x, 100, 70, 15, '#fff6fb', '#ecdcf7', '#ffffff'), 380);
    layers.push({ key: 'farclouds', canvas: cv, factor: 0.05, drift: 5 });
  }
  { // rainbow, 1024 wide
    const w = 1024;
    const { cv, ctx } = newCanvas(w, H);
    const cols = ['#ff8f9f', '#ffb98f', '#fff08f', '#a8f0a0', '#8fd0ff', '#b9a3ff'];
    ctx.globalAlpha = 0.6;
    const cx = 512, cy = 330, r0 = 200;
    cols.forEach((c, i) => { ctx.fillStyle = c; for (let y = 60; y < H; y++) for (let x = 250; x < 780; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d >= r0 + i * 6 && d < r0 + (i + 1) * 6) ctx.fillRect(x, y, 1, 1); } });
    ctx.globalAlpha = 1;
    layers.push({ key: 'rainbow', canvas: cv, factor: 0.12, width: w });
  }
  { // far floating islands
    const { cv, ctx } = newCanvas(W, H);
    const spots = [[60, 140, 34], [230, 118, 26], [380, 150, 40], [470, 96, 20]];
    spots.forEach(([x, y, w]) => wrap((xx) => {
      for (let i = 0; i < w / 2; i++) { const half = Math.round((w / 2) * (1 - i / (w / 2 + 2))); ctx.fillStyle = i < 2 ? '#bfe6c8' : '#cdbbea'; ctx.fillRect(xx - half, y + i, half * 2, 1); }
      ctx.fillStyle = '#9fd8b0'; ctx.fillRect(xx - w / 2, y - 2, w, 3);
      disc(ctx, xx + 4, y - 8, 6, '#a8dcb4'); ctx.fillStyle = '#9a7ab8'; ctx.fillRect(xx + 3, y - 3, 2, 3);
    }, x, 50));
    layers.push({ key: 'farislands', canvas: cv, factor: 0.2 });
  }
  { // mid cloud banks
    const { cv, ctx } = newCanvas(W, H);
    wrap((x) => puffCloud(ctx, x, 236, 130, 21, '#ffffff', '#dcd4f7', '#ffffff'), 20);
    wrap((x) => puffCloud(ctx, x, 252, 150, 34, '#ffffff', '#dcd4f7', '#ffffff'), 250);
    wrap((x) => puffCloud(ctx, x, 190, 50, 5, '#fffafd', '#eddcf5', '#ffffff'), 160);
    ctx.fillStyle = '#dcd4f7'; ctx.fillRect(0, 258, W, 14);
    layers.push({ key: 'banks', canvas: cv, factor: 0.35, drift: 2 });
  }
  { // near wisps
    const { cv, ctx } = newCanvas(W, H);
    wrap((x) => puffCloud(ctx, x, 266, 120, 40, '#ffffff', '#e6defa', '#ffffff'), 60);
    wrap((x) => puffCloud(ctx, x, 270, 160, 51, '#ffffff', '#e6defa', '#ffffff'), 330);
    layers.push({ key: 'wisps', canvas: cv, factor: 0.6, drift: 6 });
  }
  return layers;
}

function castle() {
  const layers = [];
  {
    const cv = ditherGradient(W, H, [[0, '#241a5c'], [0.4, '#5f3a98'], [0.72, '#c9719f'], [1, '#ffbf9f']]);
    const ctx = cv.getContext('2d');
    const R = rng(404);
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(R() * W), y = Math.floor(R() * 150);
      ctx.fillStyle = R() > 0.7 ? '#ffffff' : '#d9ccff'; ctx.fillRect(x, y, 1, 1);
      if (R() > 0.9) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    }
    disc(ctx, 120, 62, 26, '#fff6d6'); disc(ctx, 120, 62, 22, '#fffbe9');
    disc(ctx, 112, 56, 4, '#f0e6c4'); disc(ctx, 129, 70, 3, '#f0e6c4'); disc(ctx, 126, 52, 2, '#f0e6c4');
    layers.push({ key: 'sky', canvas: cv, factor: 0, static: true });
  }
  {
    const { cv, ctx } = newCanvas(W, H);
    hills(ctx, 172, 20, 2, 1.0, 8, 6, 0.4, '#6d4fa8', '#8f6fc8');
    layers.push({ key: 'mountains', canvas: cv, factor: 0.07 });
  }
  { // castle skyline
    const { cv, ctx } = newCanvas(W, H);
    const body = '#3d2d78', edge = '#5a47a0', win = '#ffe27a', roof = '#2e2160';
    const tower = (x, base, w, h, rh) => {
      ctx.fillStyle = body; ctx.fillRect(x - w / 2, base - h, w, h);
      ctx.fillStyle = edge; ctx.fillRect(x - w / 2, base - h, 1, h);
      for (let i = 0; i < rh; i++) { ctx.fillStyle = roof; ctx.fillRect(x - w / 2 - 2 + Math.floor(i * (w + 4) / (2 * rh)), base - h - i - 1, (w + 4) - Math.floor(i * (w + 4) / rh), 1); }
      ctx.fillStyle = '#ff7fae'; ctx.fillRect(x, base - h - rh - 6, 1, 6); ctx.fillRect(x + 1, base - h - rh - 6, 4, 3);
      for (let wy = base - h + 10; wy < base - 14; wy += 18) { ctx.fillStyle = win; ctx.fillRect(x - 2, wy, 4, 7); ctx.fillStyle = '#fff6c2'; ctx.fillRect(x - 1, wy + 1, 2, 3); }
    };
    wrap((x) => { tower(x, 240, 30, 110, 26); tower(x - 36, 240, 22, 70, 18); tower(x + 34, 240, 24, 84, 20); ctx.fillStyle = body; ctx.fillRect(x - 52, 190, 108, 50); for (let i = 0; i < 9; i++) ctx.fillRect(x - 52 + i * 13, 184, 8, 6); ctx.fillStyle = win; ctx.fillRect(x - 20, 210, 4, 7); ctx.fillRect(x + 18, 210, 4, 7); }, 90, 90);
    wrap((x) => { tower(x, 240, 26, 90, 22); tower(x + 26, 240, 18, 56, 14); ctx.fillStyle = body; ctx.fillRect(x - 40, 205, 40, 35); }, 330, 70);
    ctx.fillStyle = body; ctx.fillRect(0, 238, W, 34);
    layers.push({ key: 'skyline', canvas: cv, factor: 0.18 });
  }
  { // garden trees
    const { cv, ctx } = newCanvas(W, H);
    const R = rng(909);
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(i * 57 + R() * 20);
      const h = 36 + R() * 30;
      wrap((xx) => {
        disc(ctx, xx, 250 - h, 16, '#2f2565'); disc(ctx, xx - 10, 256 - h, 11, '#2f2565'); disc(ctx, xx + 10, 256 - h, 11, '#2f2565');
        ctx.fillRect(xx - 2, 250 - h, 4, h);
        for (let f = 0; f < 6; f++) { ctx.fillStyle = f % 2 ? '#ff7fae' : '#ffe27a'; ctx.fillRect(xx - 14 + Math.floor(R() * 28), 250 - h - 14 + Math.floor(R() * 28), 2, 2); }
      }, x, 30);
    }
    ctx.fillStyle = '#2f2565'; ctx.fillRect(0, 248, W, 24);
    layers.push({ key: 'garden', canvas: cv, factor: 0.42 });
  }
  return layers;
}
