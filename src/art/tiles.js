import { PB, rng, strip } from './PixelBuffer.js';

// Tile index layout shared by every world:
//  0-15  ground combos: idx = top*8 + bottom*4 + left*2 + right  (1 = open edge)
//  16,17 interior variants     18 plat mid  19 plat left  20 plat right  21 plat single
//  22    back wall (decorative)
export const TI = { inner: 0, v1: 16, v2: 17, pMid: 18, pL: 19, pR: 20, pOne: 21, wall: 22 };
export const tileIndex = (t, b, l, r) => t * 8 + b * 4 + l * 2 + r;

const THEMES = {
  forest: {
    base: '#b98a6a', dark: '#a57656', light: '#d3a785', rim: '#7c5646',
    g1: '#7fd67f', g2: '#4fb05f', g3: '#b5f2a8',
  },
  clouds: {
    base: '#cdb0e0', dark: '#b394cc', light: '#e6d3f3', rim: '#8a6ca8',
    g1: '#a8f0c8', g2: '#6fd0a0', g3: '#dcfbea',
  },
  castle: {
    base: '#8473c0', dark: '#6a5aa6', light: '#a594dc', rim: '#4a3c80',
    g1: '#c4b6f5', g2: '#9a88d8', g3: '#efe8ff',
  },
};

function fillTexture(b, th, world, variant) {
  const R = rng(1000 + variant * 77 + world.length);
  b.rect(0, 0, 16, 16, th.base);
  if (world === 'castle') {
    for (let row = 0; row < 2; row++) {
      const y = row * 8;
      b.rect(0, y + 7, 16, 1, th.dark);
      const off = row === 0 ? 7 : 3;
      b.rect(off, y, 1, 7, th.dark);
      if (row === 1) b.rect(off + 8, y, 1, 7, th.dark);
      b.rect(0, y, 16, 1, th.light);
      if (variant) b.put(2 + variant * 3, y + 3, th.light);
    }
  } else {
    const n = 7 + variant * 2;
    for (let i = 0; i < n; i++) {
      const x = Math.floor(R() * 15), y = Math.floor(R() * 15);
      b.put(x, y, th.dark); if (R() > 0.5) b.put(x + 1, y, th.dark);
    }
    for (let i = 0; i < 4; i++) b.put(Math.floor(R() * 16), Math.floor(R() * 16), th.light);
    if (world === 'forest' && variant === 1) { b.rect(5, 9, 3, 2, th.light); b.rect(5, 11, 3, 1, th.dark); }
  }
}

function groundTile(world, t, bt, l, r, variant = 0) {
  const th = THEMES[world];
  const b = new PB(16, 16);
  fillTexture(b, th, world, variant);
  if (t) {
    if (world === 'castle') {
      b.rect(0, 0, 16, 4, th.g1); b.rect(0, 0, 16, 1, th.g3); b.rect(0, 3, 16, 1, th.g2);
      for (let x = 3; x < 16; x += 8) b.rect(x, 0, 1, 3, th.g2);
      for (let x = 1; x < 16; x += 5) b.put(x, 4, th.g2);
    } else {
      for (let x = 0; x < 16; x++) {
        const depth = 3 + (((x * 5 + 2) % 7) < 2 ? 1 : 0) + (((x * 3) % 5) === 0 ? 1 : 0);
        for (let y = 0; y < depth; y++) b.put(x, y, y === 0 ? th.g3 : y >= depth - 1 ? th.g2 : th.g1);
      }
      b.rect(0, 0, 16, 1, th.g1);
      for (let x = 2; x < 16; x += 5) b.put(x, 0, th.g3);
    }
  }
  const y0 = t ? 4 : 0;
  if (l) b.rect(0, y0, 1, 16 - y0, th.rim);
  if (r) b.rect(15, y0, 1, 16 - y0, th.rim);
  if (bt) b.rect(0, 15, 16, 1, th.rim);
  if (bt) b.rect(0, 14, 16, 1, th.dark);
  const clear = (...pts) => pts.forEach(([x, y]) => b.d[y * 16 + x] = null);
  if (t && l) clear([0, 0], [1, 0], [0, 1]);
  if (t && r) clear([15, 0], [14, 0], [15, 1]);
  if (bt && l) clear([0, 15], [1, 15], [0, 14]);
  if (bt && r) clear([15, 15], [14, 15], [15, 14]);
  return b;
}

function platTile(world, kind) { // kind: mid | L | R | one
  const b = new PB(16, 16);
  const L = kind === 'L' || kind === 'one', Rr = kind === 'R' || kind === 'one';
  if (world === 'forest') {
    b.rect(0, 0, 16, 6, '#c98f5a');
    b.rect(0, 0, 16, 1, '#e8b985');
    b.rect(0, 5, 16, 1, '#8d5f3a');
    [3, 7, 11, 15].forEach((x) => b.rect(x, 1, 1, 4, '#9c6a40'));
    b.rect(0, 6, 16, 1, '#6e4a30');
    for (let x = 1; x < 16; x += 4) b.put(x, 2, '#e0a870');
    if (L) { b.rect(0, 0, 3, 13, '#a8744f'); b.rect(0, 0, 1, 13, '#7d5238'); b.rect(0, 0, 3, 1, '#e8b985'); b.put(1, 6, '#ffb0c4'); }
    if (Rr) { b.rect(13, 0, 3, 13, '#a8744f'); b.rect(15, 0, 1, 13, '#7d5238'); b.rect(13, 0, 3, 1, '#e8b985'); b.put(14, 6, '#ffb0c4'); }
  } else if (world === 'clouds') {
    b.rect(0, 2, 16, 5, '#ffffff');
    for (let x = 0; x < 16; x++) {
      const bump = ((x + 2) % 8) < 4 ? 2 : 1;
      b.rect(x, 2 - bump + 1, 1, bump, '#ffffff');
      b.put(x, 7, ((x + 1) % 8) < 4 ? '#ffffff' : '#d6cdf5');
    }
    b.rect(0, 5, 16, 2, '#e9e3fb'); b.rect(0, 6, 16, 1, '#cfc4f2');
    if (L) { b.put(0, 2, null); b.put(0, 3, null); b.put(0, 6, null); b.put(0, 7, null); }
    if (Rr) { b.put(15, 2, null); b.put(15, 3, null); b.put(15, 6, null); b.put(15, 7, null); }
    for (let x = 2; x < 16; x += 6) b.put(x, 2, '#ffd0e8');
  } else {
    b.rect(0, 0, 16, 6, '#b7a6f0');
    b.rect(0, 0, 16, 1, '#efe8ff');
    b.rect(0, 4, 16, 2, '#8473c0');
    b.rect(0, 5, 16, 1, '#5a4a9a');
    for (let x = 1; x < 16; x += 4) b.put(x, 2, '#ffd35c');
    b.rect(0, 6, 16, 1, '#ff9fd0');
    if (L) { b.put(0, 0, null); b.put(0, 6, null); }
    if (Rr) { b.put(15, 0, null); b.put(15, 6, null); }
  }
  return b;
}

function wallTile(world) {
  const b = new PB(16, 16);
  const c = world === 'castle' ? ['#4a3c86', '#3a2f70', '#5b4c9a'] : ['#8f78b8', '#7a64a4', '#a690d0'];
  b.rect(0, 0, 16, 16, c[0]);
  b.rect(0, 7, 16, 1, c[1]); b.rect(0, 15, 16, 1, c[1]);
  b.rect(7, 0, 1, 7, c[1]); b.rect(3, 8, 1, 7, c[1]); b.rect(11, 8, 1, 7, c[1]);
  b.rect(0, 0, 16, 1, c[2]); b.rect(0, 8, 16, 1, c[2]);
  return b;
}

export function makeTileset(world) {
  const tiles = [];
  for (let i = 0; i < 16; i++) {
    const t = (i >> 3) & 1, bt = (i >> 2) & 1, l = (i >> 1) & 1, r = i & 1;
    tiles.push(groundTile(world, t, bt, l, r, 0));
  }
  tiles.push(groundTile(world, 0, 0, 0, 0, 1));
  tiles.push(groundTile(world, 0, 0, 0, 0, 2));
  tiles.push(platTile(world, 'mid'), platTile(world, 'L'), platTile(world, 'R'), platTile(world, 'one'));
  tiles.push(wallTile(world));
  return strip(tiles);
}

// Moving platform textures (3 tile wide strip, drawn at 48x16)
export function movingPlatform(world, len = 3) {
  const b = new PB(len * 16, 16);
  for (let i = 0; i < len; i++) {
    const kind = len === 1 ? 'one' : i === 0 ? 'L' : i === len - 1 ? 'R' : 'mid';
    let t = platTile(world, kind);
    if (world === 'forest') {
      // floating wooden raft: no posts, add rope trim
      t = platTile(world, 'mid');
      if (i === 0) { t.d[0] = null; t.d[16 * 5] = null; }
    }
    b.stamp(t, i * 16, 0);
  }
  if (world === 'clouds') { b.rect(0, 8, len * 16, 1, null); }
  if (world === 'castle') {
    for (let i = 0; i < len; i++) { b.put(i * 16 + 7, 6, '#ff7fae'); b.put(i * 16 + 8, 6, '#ff7fae'); b.put(i * 16 + 7, 7, '#ffb0d6'); b.put(i * 16 + 8, 7, '#ffb0d6'); }
  }
  return b.outline('#42305a');
}

// Hidden-nook cover tile: looks like a patch of scenery until Ariam walks into it.
export function coverTile(world) {
  const R = rng(4242);
  const b = new PB(16, 16);
  if (world === 'forest') {
    b.rect(0, 0, 16, 16, '#58b86a');
    for (let i = 0; i < 10; i++) b.circle(R() * 16, R() * 16, 2 + R() * 2, i % 2 ? '#74cf86' : '#4aa35a');
    for (let i = 0; i < 4; i++) b.put(Math.floor(R() * 16), Math.floor(R() * 16), i % 2 ? '#ffb3d1' : '#fff3a8');
  } else if (world === 'clouds') {
    b.rect(0, 0, 16, 16, '#ffffff');
    for (let i = 0; i < 6; i++) b.circle(R() * 16, R() * 16, 3, '#f4efff');
    b.rect(0, 12, 16, 4, '#e6defa');
    for (let x = 0; x < 16; x += 5) b.put(x, 3 + (x % 3), '#d6e8ff');
  } else {
    const g = groundTile('castle', 0, 0, 0, 0, 0);
    b.stamp(g, 0, 0);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { if (((i + j) & 1) === 0 && R() > 0.8) b.put(i, j, '#8f7fd0'); }
  }
  return b;
}
