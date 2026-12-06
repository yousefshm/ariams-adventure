import { PB, strip } from './PixelBuffer.js';
import { OUT } from './characters.js';

const Y = '#ffd95c', YH = '#fff3a8', YD = '#f0a93c';

export function starBuf(size = 13) {
  const rows = [
    '......y......',
    '......y......',
    '.....yyy.....',
    '.....yyy.....',
    'yyyyyyyyyyyyy',
    '.yyyyyyyyyyy.',
    '..yyyyyyyyy..',
    '...yyyyyyy...',
    '...yyyyyyy...',
    '..yyyy.yyyy..',
    '..yyy...yyy..',
    '.yy.......yy.',
    '.y.........y.',
  ];
  const b = new PB(15, 15);
  b.grid(1, 1, rows, { y: Y });
  // highlights / shading
  b.put(6, 3, YH); b.put(6, 4, YH); b.put(5, 5, YH); b.put(4, 6, YH); b.put(3, 7, YH); b.put(2, 8, YH);
  b.put(10, 9, YD); b.put(9, 10, YD); b.put(8, 11, YD); b.put(11, 8, YD);
  // sleepy-happy face
  b.put(6, 8, OUT); b.put(10, 8, OUT); b.put(8, 10, '#e0607f'); b.put(7, 9, '#ff9db8'); b.put(11, 9, '#ff9db8');
  return b.outline(OUT);
}

export function flowerBuf(petal = '#ff9fc4', petalHi = '#ffd0e2') {
  const b = new PB(14, 14);
  [[7, 3], [3, 6], [11, 6], [5, 10], [9, 10]].forEach(([x, y]) => b.circle(x, y, 2.6, petal));
  b.circle(7, 7, 2.2, '#ffe27a');
  b.put(7, 3, petalHi); b.put(3, 5, petalHi); b.put(11, 5, petalHi);
  b.put(6, 6, '#fff3a8');
  return b.outline(OUT);
}

export function heartBuf(c = '#ff5c8a', hi = '#ffb3cc', dk = '#d93a6c') {
  const b = new PB(14, 13);
  const rows = [
    '..hhh...hhh..',
    '.hhhhh.hhhhh.',
    'hhhhhhhhhhhhh',
    'hhhhhhhhhhhhh',
    'hhhhhhhhhhhhh',
    '.hhhhhhhhhhh.',
    '..hhhhhhhhh..',
    '...hhhhhhh...',
    '....hhhhh....',
    '.....hhh.....',
    '......h......',
  ];
  b.grid(0, 1, rows, { h: c });
  b.put(2, 2, hi); b.put(3, 2, hi); b.put(1, 3, hi); b.put(1, 4, hi);
  b.put(11, 6, dk); b.put(10, 7, dk); b.put(9, 8, dk); b.put(8, 9, dk);
  return b.outline(OUT);
}

export function smallHeart(c = '#ff7fae') {
  const b = new PB(9, 8);
  b.grid(0, 0, ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], { h: c });
  b.put(1, 1, '#ffd0e2');
  return b.outline(OUT);
}

export function emptyHeart() {
  const b = new PB(9, 8);
  b.grid(0, 0, ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], { h: '#8d7aa8' });
  return b.outline(OUT);
}

export function secretHeartBuf() {
  const b = heartBuf('#ff7fd0', '#ffe0f5', '#b04fd0');
  // golden sparkles baked in
  const big = new PB(18, 17);
  big.stamp(b, 2, 2);
  big.put(1, 3, Y); big.put(0, 3, YH); big.put(2, 3, Y); big.put(1, 2, Y); big.put(1, 4, Y);
  big.put(16, 12, Y); big.put(15, 12, YH); big.put(17, 12, Y); big.put(16, 11, Y); big.put(16, 13, Y);
  return big;
}

export function spikeBuf(tipColor, bodyColor, baseColor) {
  const b = new PB(16, 16);
  for (let i = 0; i < 3; i++) {
    const cx = 2.5 + i * 5.5;
    for (let y = 0; y < 11; y++) {
      const half = (y / 11) * 2.6;
      for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) b.put(x, 4 + y, y < 3 ? tipColor : bodyColor);
    }
    b.put(Math.round(cx) - 1, 8, baseColor);
  }
  b.rect(0, 14, 16, 2, baseColor);
  return b.outline(OUT);
}

export function springBuf(world, pressed) {
  const b = new PB(16, 16);
  const h = pressed ? 5 : 8;
  if (world === 'forest') {
    // bouncy mushroom
    b.rect(5, 16 - h, 6, h, '#fff2dc');
    b.ellipse(8, 16 - h - 1, 8, pressed ? 4 : 5.5, '#ff8fb8');
    b.rect(0, 16 - h - 1, 16, 2, '#ff8fb8');
    b.rect(3, 16 - h - 4, 3, 2, '#fff'); b.rect(10, 16 - h - 3, 2, 2, '#fff');
  } else if (world === 'clouds') {
    b.ellipse(8, 14 - (pressed ? 0 : 2), 7.5, pressed ? 3 : 5, '#ffffff');
    b.rect(2, 12, 12, 3, '#ffffff'); b.rect(2, 14, 12, 1, '#d6cdf5');
    b.put(6, 10, '#ffb0d0'); b.put(10, 10, '#ffb0d0');
  } else {
    b.rect(7, 16 - h, 2, h, '#58c4a1');
    b.circle(8, 16 - h - 2, 4, '#ff7fae'); b.circle(8, 16 - h - 2, 1.5, '#ffe27a');
    b.rect(3, 14, 10, 2, '#7f62c9');
  }
  return b.outline(OUT);
}

export function checkpointBuf(lit) {
  const b = new PB(16, 32);
  b.rect(7, 12, 2, 20, '#a8744f'); b.rect(7, 12, 1, 20, '#7d5238');
  b.rect(4, 28, 8, 4, '#8d7aa8'); b.rect(4, 28, 8, 1, '#b7a6d6');
  const glow = lit ? '#ffe27a' : '#9a8cb8';
  const inner = lit ? '#fffbe0' : '#b9acd3';
  b.rect(3, 3, 10, 11, glow); b.rect(4, 4, 8, 9, inner);
  b.rect(2, 2, 12, 2, lit ? '#ff7fae' : '#7f6fa0'); b.rect(2, 13, 12, 2, lit ? '#ff7fae' : '#7f6fa0');
  b.rect(7, 0, 2, 2, lit ? '#ff7fae' : '#7f6fa0');
  if (lit) { b.grid(5, 5, ['.hh.hh', 'hhhhhh', 'hhhhhh', '.hhhh.', '..hh..'], { h: '#ff5c8a' }); }
  else { b.grid(5, 6, ['.h.h.h', 'hhhhhh', '.hhhh.'], { h: '#8d7aa8' }); }
  return b.outline(OUT);
}

export function goalBase() {
  const b = new PB(40, 28);
  b.rect(6, 18, 28, 10, '#c4b0ff'); b.rect(6, 18, 28, 2, '#e6dcff'); b.rect(6, 26, 28, 2, '#9a84e6');
  b.rect(10, 8, 20, 10, '#d9ccff'); b.rect(10, 8, 20, 2, '#f1eaff'); b.rect(10, 16, 20, 2, '#9a84e6');
  for (let i = 0; i < 4; i++) b.rect(12 + i * 5, 11, 2, 4, '#fff');
  b.grid(18, 21, ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..'], { h: '#ff7fae' });
  return b.outline(OUT);
}

export function bigStar() {
  const b = new PB(30, 30);
  const s = starBuf();
  // scale x2 by nearest neighbour
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const c = s.get(x, y);
    if (c) { b.put(x * 2, y * 2, c); b.put(x * 2 + 1, y * 2, c); b.put(x * 2, y * 2 + 1, c); b.put(x * 2 + 1, y * 2 + 1, c); }
  }
  return b;
}

export function signBuf() {
  const b = new PB(16, 16);
  b.rect(7, 9, 2, 7, '#a8744f');
  b.rect(1, 1, 14, 9, '#e0b07a'); b.rect(1, 1, 14, 1, '#f3cf9e'); b.rect(1, 9, 14, 1, '#b07a4a');
  b.rect(4, 4, 8, 1, '#8d5f3a'); b.rect(4, 6, 6, 1, '#8d5f3a');
  return b.outline(OUT);
}

export function noteBuf() { // secret love note (castle)
  const b = new PB(16, 16);
  b.rect(2, 3, 12, 10, '#fff2cf'); b.rect(2, 3, 12, 1, '#fffbe8'); b.rect(2, 12, 12, 1, '#e0c892');
  b.grid(4, 5, ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..'], { h: '#ff5c8a' });
  return b.outline(OUT);
}

// ---------------------------------------------------------------------------
//  Particles & UI
// ---------------------------------------------------------------------------
export function sparkBuf() {
  const b = new PB(5, 5);
  b.put(2, 0, '#fff'); b.put(2, 1, '#fff'); b.put(2, 2, '#fff'); b.put(2, 3, '#fff'); b.put(2, 4, '#fff');
  b.put(0, 2, '#fff'); b.put(1, 2, '#fff'); b.put(3, 2, '#fff'); b.put(4, 2, '#fff');
  return b;
}
export function dotBuf(n = 2) { const b = new PB(n, n); b.rect(0, 0, n, n, '#fff'); return b; }
export function petalBuf() { const b = new PB(3, 3); b.put(1, 0, '#fff'); b.put(0, 1, '#fff'); b.put(1, 1, '#fff'); b.put(2, 1, '#fff'); b.put(1, 2, '#fff'); return b; }
export function miniHeartBuf() { const b = new PB(5, 4); b.grid(0, 0, ['.h.h.', 'hhhhh', '.hhh.', '..h..'], { h: '#fff' }); return b; }
export function glowBuf(r = 12) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = r * 2;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, r * 2, r * 2);
  return cv;
}

export function iconBuf(kind) {
  const b = new PB(12, 12);
  const W = '#ffffff';
  if (kind === 'pause') { b.rect(3, 2, 2, 8, W); b.rect(7, 2, 2, 8, W); }
  else if (kind === 'play') { b.grid(3, 2, ['h...', 'hh..', 'hhh.', 'hhhh', 'hhh.', 'hh..', 'h...'], { h: W }); }
  else if (kind === 'sound') {
    b.rect(1, 4, 2, 4, W); b.rect(3, 3, 1, 6, W); b.rect(4, 2, 1, 8, W);
    b.put(7, 4, W); b.put(8, 5, W); b.put(8, 6, W); b.put(7, 7, W); b.put(9, 3, W); b.put(10, 4, W); b.put(10, 7, W); b.put(9, 8, W); b.put(10, 5, W); b.put(10, 6, W);
  } else if (kind === 'mute') {
    b.rect(1, 4, 2, 4, W); b.rect(3, 3, 1, 6, W); b.rect(4, 2, 1, 8, W);
    b.line(7, 3, 11, 8, '#ff9db8'); b.line(11, 3, 7, 8, '#ff9db8');
  }
  return b;
}

// 9-slice panel texture (24x24, 8px corners)
export function panelBuf(fill = '#fff6e6', border = OUT, hi = '#ffffff', shade = '#e7d6f5') {
  const b = new PB(24, 24);
  const rr = (x, y, w, h, c) => {
    b.rect(x + 1, y, w - 2, h, c); b.rect(x, y + 1, w, h - 2, c);
  };
  rr(0, 0, 24, 24, border);
  rr(1, 1, 22, 22, fill);
  b.rect(2, 2, 20, 1, hi);
  b.rect(2, 21, 20, 1, shade);
  return b;
}
export function buttonBuf(fill, hi, shade) {
  const b = new PB(24, 24);
  const rr = (x, y, w, h, c) => { b.rect(x + 1, y, w - 2, h, c); b.rect(x, y + 1, w, h - 2, c); };
  rr(0, 0, 24, 24, OUT);
  rr(1, 1, 22, 21, fill);
  b.rect(2, 2, 20, 2, hi);
  b.rect(2, 19, 20, 3, shade);
  b.rect(3, 23, 18, 1, OUT);
  return b;
}

export function makeItemSheets() {
  const out = {};
  out.star = starBuf();
  out.flower = flowerBuf();
  out.flower2 = flowerBuf('#c9b3ff', '#ece3ff');
  out.heart = heartBuf();
  out.secretheart = secretHeartBuf();
  out.hudheart = smallHeart();
  out.hudheart_empty = emptyHeart();
  out.spike_forest = spikeBuf('#ff7fa0', '#4fb05f', '#2f7d4a');
  out.spike_clouds = spikeBuf('#ffffff', '#8fa8ff', '#5f6fd0');
  out.spike_castle = spikeBuf('#ffe27a', '#d04fb0', '#6f2f8a');
  for (const w of ['forest', 'clouds', 'castle']) out['spring_' + w] = strip([springBuf(w, false), springBuf(w, true)]);
  out.cp_off = checkpointBuf(false);
  out.cp_on = checkpointBuf(true);
  out.goal_base = goalBase();
  out.bigstar = bigStar();
  out.sign = signBuf();
  out.note = noteBuf();
  out.spark = sparkBuf();
  out.dot = dotBuf(2);
  out.petal = petalBuf();
  out.miniheart = miniHeartBuf();
  out.icon_pause = iconBuf('pause');
  out.icon_play = iconBuf('play');
  out.icon_sound = iconBuf('sound');
  out.icon_mute = iconBuf('mute');
  out.panel = panelBuf();
  out.panel_dark = panelBuf('#4a3a78', OUT, '#6e5aa8', '#392c60');
  out.btn = buttonBuf('#ff9fc4', '#ffd0e2', '#e0709a');
  out.btn_alt = buttonBuf('#a9e3c8', '#d6f5e6', '#6fc09c');
  out.btn_lav = buttonBuf('#c9b3ff', '#e6dcff', '#9a84e6');
  out.btn_off = buttonBuf('#a79fba', '#cbc4dc', '#7b7391');
  return out;
}
