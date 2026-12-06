import { PB, strip } from './PixelBuffer.js';

export const OUT = '#42305a';

const AR = {
  hair: '#6a3d52', hairHi: '#94607a', skin: '#ffdcc2', skinSh: '#f2b99b', eye: '#3a2548', white: '#ffffff',
  blush: '#ff9db8', mouth: '#d4577f', ribbon: '#ff7fae', ribbonHi: '#ffb3d1', mint: '#8be6c4', mintDk: '#58c4a1',
  cream: '#fff2cf', gold: '#ffd35c', brown: '#a8744f', brownDk: '#7d5238', lav: '#c4b0ff', lavDk: '#9a84e6',
  boot: '#8a5a44', bootDk: '#6a4333',
};

const HEAD = [
  '..hhhhh..',
  '.hhHHHhh.',
  'hhHHhhhhh',
  'hhhhhhhhh',
  'hhhshhhsh',
  'hsssssssd',
  'hsssssssd',
  'hsssssssd',
  'hsssssssd',
  '.dsssssd.',
];

function drawHead(P, x, y, pose) {
  const rows = HEAD.map((r) => r.split(''));
  const set = (c, r, ch) => { rows[r][c] = ch; };
  const eyes = pose.eyes || 'open';
  if (eyes === 'open') {
    set(2, 5, 'w'); set(3, 5, 'e'); set(2, 6, 'e'); set(3, 6, 'e');
    set(5, 5, 'w'); set(6, 5, 'e'); set(5, 6, 'e'); set(6, 6, 'e');
  } else if (eyes === 'closed') {
    [2, 3, 5, 6].forEach((c) => set(c, 6, 'e'));
  } else if (eyes === 'happy') {
    set(3, 5, 'e'); set(6, 5, 'e'); set(2, 6, 'e'); set(4, 6, 'e'); set(5, 6, 'e'); set(7, 6, 'e');
  } else if (eyes === 'hurt') {
    [2, 3, 5, 6].forEach((c) => { set(c, 5, 'e'); set(c, 6, 'e'); });
    set(2, 7, 'w');
  }
  set(1, 7, 'b'); set(7, 7, 'b');
  if (pose.mouth === 'open') { set(3, 8, 'm'); set(4, 8, 'm'); set(5, 8, 'm'); set(4, 9, 'm'); }
  else { set(3, 8, 'm'); set(5, 8, 'm'); set(4, 9, 'm'); }
  const map = {
    h: AR.hair, H: AR.hairHi, s: AR.skin, d: AR.skinSh, e: AR.eye, w: AR.white, b: AR.blush, m: AR.mouth,
  };
  rows.forEach((r, ry) => r.forEach((ch, rx) => {
    if (ch !== '.' && map[ch]) P(x + rx, y + ry, map[ch]);
  }));
  // star hair clip
  P(x + 6, y + 1, AR.gold);
}

export function drawAriam(pose = {}) {
  const b = new PB(20, 26);
  const ox = 2, oy = 1;
  const P = (x, y, c) => b.put(x + ox, y + oy, c);
  const R = (x, y, w, h, c) => b.rect(x + ox, y + oy, w, h, c);
  const U = pose.crouch || 0;
  const hb = pose.bob || 0;
  const lean = pose.lean || 0;
  const sway = pose.sway || 0;
  const legs = pose.legs || [[0, 0], [0, 0]];

  // ponytail (behind everything)
  const hx = 4 + lean, hy = 1 + U + hb;
  for (let i = 0; i < 8; i++) {
    const px = 3 + lean - Math.floor(i * 0.3) - Math.round((sway * i) / 7);
    const py = hy + 3 + i;
    R(px, py, 2, 1, i % 3 === 1 ? AR.hairHi : AR.hair);
  }
  // backpack + bedroll
  R(2, 12 + U, 4, 5, AR.brown); R(2, 12 + U, 1, 5, AR.brownDk); R(3, 11 + U, 4, 2, AR.lav); R(3, 12 + U, 4, 1, AR.lavDk);
  P(4, 14 + U, AR.gold);

  // back arm
  const arm = (x, y, len, up, sleeve, hand) => {
    if (up) { R(x, y, 2, 2, hand); R(x, y + 2, 2, len - 2, sleeve); }
    else { R(x, y, 2, len - 2, sleeve); R(x, y + len - 2, 2, 2, hand); }
  };
  const ab = pose.armB || [3, 12, 4, false];
  arm(ab[0] + lean, ab[1] + U, ab[2], ab[3], AR.mintDk, AR.skinSh);

  // legs + boots
  const leg = (x, dx, lift, shade) => {
    const len = Math.max(1, 3 - lift - U);
    R(x + dx, 18 + U + (lift ? 0 : 0), 2, len, shade ? AR.skinSh : AR.skin);
    R(x + dx, 21 - lift, 3, 2, shade ? AR.bootDk : AR.boot);
    P(x + dx + 2, 21 - lift, shade ? AR.boot : '#a87258');
  };
  leg(6, legs[0][0], legs[0][1], true);
  leg(9, legs[1][0], legs[1][1], false);

  // skirt, torso
  R(4, 15 + U, 8, 2, AR.mint); R(4, 17 + U, 8, 1, AR.cream); R(10, 15 + U, 2, 2, AR.mintDk);
  P(5, 17 + U, AR.mintDk); P(8, 17 + U, AR.mintDk);
  R(5, 12 + U, 6, 3, AR.mint); R(9, 12 + U, 2, 3, AR.mintDk);
  R(5, 14 + U, 6, 1, AR.cream); P(8, 14 + U, AR.gold);

  // head
  drawHead(P, hx, hy, pose);
  // ribbon at the ponytail root
  R(3 + lean, hy + 2, 2, 2, AR.ribbon); P(3 + lean, hy + 2, AR.ribbonHi);
  // scarf
  R(5, 11 + U, 6, 1, AR.ribbon); P(5, 11 + U, AR.ribbonHi);
  P(4, 12 + U, AR.ribbon); P(4 - Math.max(0, sway > 1 ? 1 : 0), 13 + U, AR.ribbon);

  // front arm
  const af = pose.armF || [11, 12, 4, false];
  arm(af[0] + lean, af[1] + U, af[2], af[3], AR.mint, AR.skin);

  b.outline(OUT);
  return b;
}

const POSES = {
  idle0: {},
  idle1: { bob: 1, armF: [11, 13, 4, false], armB: [3, 13, 4, false] },
  walk0: { legs: [[-2, 0], [2, 1]], armF: [10, 12, 4, false], armB: [4, 12, 4, false], sway: 1 },
  walk1: { bob: 1, legs: [[0, 0], [0, 0]], armF: [11, 12, 4, false], armB: [3, 12, 4, false], sway: 0 },
  walk2: { legs: [[2, 1], [-2, 0]], armF: [12, 12, 4, false], armB: [2, 12, 4, false], sway: 1 },
  walk3: { bob: 1, legs: [[0, 0], [0, 0]], armF: [11, 12, 4, false], armB: [3, 12, 4, false], sway: 0 },
  run0: { lean: 1, legs: [[-3, 0], [3, 2]], armF: [12, 12, 4, false], armB: [2, 13, 3, false], sway: 3, mouth: 'open' },
  run1: { lean: 1, bob: 1, legs: [[0, 1], [0, 1]], armF: [11, 13, 3, false], armB: [3, 13, 3, false], sway: 2, mouth: 'open' },
  run2: { lean: 1, legs: [[3, 2], [-3, 0]], armF: [2, 12, 4, false], armB: [12, 13, 3, false], sway: 3, mouth: 'open' },
  run3: { lean: 1, bob: 1, legs: [[0, 1], [0, 1]], armF: [11, 13, 3, false], armB: [3, 13, 3, false], sway: 2, mouth: 'open' },
  jump: { legs: [[-1, 2], [2, 1]], armF: [12, 4, 6, true], armB: [2, 4, 6, true], eyes: 'happy', mouth: 'open', sway: -2 },
  fall: { legs: [[-1, 0], [2, 0]], armF: [13, 11, 4, true], armB: [1, 11, 4, true], mouth: 'open', sway: -3 },
  land: { crouch: 2, legs: [[-2, 0], [2, 0]], armF: [12, 12, 3, false], armB: [2, 12, 3, false], eyes: 'closed', sway: 0 },
  collect: { armF: [11, 3, 7, true], armB: [3, 12, 4, false], eyes: 'happy' },
  hurt: { lean: -1, legs: [[-2, 0], [3, 0]], armF: [13, 11, 4, true], armB: [1, 11, 4, true], eyes: 'hurt', mouth: 'open', sway: 2 },
  win0: { legs: [[-1, 0], [1, 0]], armF: [11, 3, 7, true], armB: [3, 3, 7, true], eyes: 'happy', mouth: 'open', sway: 1 },
  win1: { bob: 1, legs: [[-2, 0], [2, 0]], armF: [12, 4, 6, true], armB: [2, 4, 6, true], eyes: 'happy', mouth: 'open', sway: -1 },
};

export const ARIAM_FRAMES = Object.keys(POSES);

export function makeAriamSheet() {
  const bufs = ARIAM_FRAMES.map((k) => drawAriam(POSES[k]));
  return strip(bufs);
}

// ---------------------------------------------------------------------------
//  Creatures
// ---------------------------------------------------------------------------

export const CREATURES = {
  forest: { body: '#fff2dc', shade: '#f0d3b8', cap: '#ff8fb8', capHi: '#ffd0e2', dot: '#ffffff', eye: OUT, cheek: '#ffb0c4', kind: 'cap' },
  clouds: { body: '#efe8ff', shade: '#c9bcf2', cap: '#bfe3ff', capHi: '#e6f5ff', dot: '#ffffff', eye: OUT, cheek: '#ffb0d0', kind: 'puff' },
  castle: { body: '#a98bea', shade: '#7f62c9', cap: '#ffd35c', capHi: '#fff1a8', dot: '#ffffff', eye: '#ffeb99', cheek: '#ff8fb8', kind: 'gloom' },
};

function walkerFrame(c, frame, happy = false) {
  const b = new PB(16, 16);
  const bob = frame === 1 ? 1 : 0;
  // feet
  const fx = frame === 0 ? [3, 9] : [4, 8];
  b.ellipse(fx[0] + 1.5, 14, 2.2, 1.4, c.shade); b.ellipse(fx[1] + 1.5, 14, 2.2, 1.4, c.shade);
  if (frame === 1) { b.put(fx[0] + 1, 14, c.shade); b.put(fx[1] + 1, 14, c.shade); }
  // body
  b.ellipse(8, 9.5 + bob * 0.5, 6, 5, c.body);
  b.ellipse(8, 11.5 + bob * 0.5, 4.5, 2.5, c.body);
  b.rect(3, 12, 10, 1, c.shade);
  if (c.kind === 'cap') {
    b.ellipse(8, 5 + bob, 7, 4.5, c.cap);
    b.rect(1, 7 + bob, 14, 1, c.cap);
    b.rect(2, 5 + bob, 3, 1, c.capHi);
    [[4, 4], [9, 3], [12, 6], [7, 6]].forEach(([x, y]) => b.rect(x, y + bob, 2, 2, c.dot));
  } else if (c.kind === 'puff') {
    b.circle(5, 5 + bob, 2.6, c.body); b.circle(11, 5 + bob, 2.6, c.body); b.circle(8, 4 + bob, 3, c.body);
    b.rect(7, 1 + bob, 2, 2, c.cap); b.put(7, 0 + bob, c.capHi);
  } else {
    b.rect(5, 3 + bob, 1, 2, c.body); b.rect(10, 3 + bob, 1, 2, c.body); // little ears
    b.rect(7, 2 + bob, 2, 2, c.cap); b.put(8, 1 + bob, c.capHi); // little flame crown
  }
  // face
  const ey = 8 + bob;
  if (happy) {
    b.put(5, ey, c.eye); b.put(6, ey - 1, c.eye); b.put(7, ey, c.eye);
    b.put(9, ey, c.eye); b.put(10, ey - 1, c.eye); b.put(11, ey, c.eye);
  } else {
    b.rect(5, ey, 2, 2, c.eye); b.rect(10, ey, 2, 2, c.eye);
    if (c.kind !== 'gloom') { b.put(5, ey, '#ffffff'); b.put(10, ey, '#ffffff'); }
  }
  b.put(4, ey + 2, c.cheek); b.put(12, ey + 2, c.cheek);
  b.put(8, ey + 2, c.eye === OUT ? '#d4577f' : '#ffeb99'); b.put(9, ey + 2, c.eye === OUT ? '#d4577f' : '#ffeb99');
  return b.outline(OUT);
}

function flyerFrame(kind, frame, happy = false) {
  const b = new PB(16, 16);
  const up = frame === 0;
  if (kind === 'forest') {
    // bumble bee
    const wy = up ? 2 : 5;
    b.ellipse(5, wy + 2, 2.6, 3, '#ffffff'); b.ellipse(11, wy + 2, 2.6, 3, '#ffffff');
    b.ellipse(8, 9, 5.5, 4.5, '#ffd95c');
    b.rect(6, 5, 2, 9, '#7a4f6a'); b.rect(10, 6, 2, 7, '#7a4f6a');
    b.put(13, 10, '#7a4f6a'); b.put(14, 10, '#7a4f6a');
    b.put(4, 8, OUT); b.put(4, 9, OUT);
    b.put(3, 10, '#ffb0c4');
    if (happy) { b.put(3, 8, OUT); b.put(4, 7, OUT); } else { b.rect(3, 7, 2, 2, OUT); b.put(3, 7, '#fff'); }
  } else if (kind === 'clouds') {
    // chubby blue bird
    const wy = up ? 4 : 8;
    b.ellipse(8, 9, 5.5, 4.5, '#8fcdf5');
    b.ellipse(8, 11, 3.5, 2.5, '#e6f5ff');
    b.ellipse(5, wy + 1, 2, 3, '#5fb0e6');
    b.rect(12, 8, 3, 2, '#ffd35c');
    if (happy) { b.put(9, 7, OUT); b.put(10, 6, OUT); b.put(11, 7, OUT); } else { b.rect(10, 6, 2, 2, OUT); b.put(10, 6, '#fff'); }
    b.put(8, 10, '#ffb0c4');
  } else {
    // pink wisp
    b.ellipse(8, 8, 5, 5, '#ffb0d6');
    b.rect(3, 9, 10, 5, '#ffb0d6');
    const t = up ? [3, 6, 9, 12] : [4, 7, 10, 13];
    t.forEach((x) => { b.put(x, 14, '#ffb0d6'); b.put(x, 15, '#ffb0d6'); });
    b.ellipse(8, 7, 3, 3, '#ffe0ef');
    b.put(8, 1, '#ffd35c'); b.put(8, 2, '#ffd35c'); b.put(7, 3, '#ffd35c'); b.put(9, 3, '#ffd35c');
    if (happy) { b.put(5, 9, OUT); b.put(6, 8, OUT); b.put(7, 9, OUT); b.put(9, 9, OUT); b.put(10, 8, OUT); b.put(11, 9, OUT); }
    else { b.rect(5, 8, 2, 2, OUT); b.rect(10, 8, 2, 2, OUT); b.put(5, 8, '#fff'); b.put(10, 8, '#fff'); }
    b.put(4, 11, '#ff8fb8'); b.put(12, 11, '#ff8fb8'); b.put(8, 11, '#d4577f');
  }
  return b.outline(OUT);
}

export function bunnyFrame(frame) {
  const b = new PB(16, 16);
  const hop = frame === 1 ? 1 : 0;
  b.ellipse(8, 11 - hop, 5, 4, '#ffffff');
  b.ellipse(8, 7 - hop, 4, 3.5, '#ffffff');
  b.rect(5, 0 - hop + 1, 2, 5, '#ffffff'); b.rect(9, 0 - hop + 1, 2, 5, '#ffffff');
  b.rect(6, 2 - hop, 1, 3, '#ffb0c4'); b.rect(9, 2 - hop, 1, 3, '#ffb0c4');
  b.put(6, 7 - hop, OUT); b.put(10, 7 - hop, OUT); b.put(8, 8 - hop, '#ff8fb8');
  b.put(5, 8 - hop, '#ffb0c4'); b.put(11, 8 - hop, '#ffb0c4');
  b.ellipse(12.5, 12 - hop, 1.6, 1.6, '#e8e0ff');
  b.rect(5, 14, 3, 1, '#e8e0ff'); b.rect(9, 14, 3, 1, '#e8e0ff');
  return b.outline(OUT);
}

export function chickFrame(frame) {
  const b = new PB(16, 16);
  const hop = frame === 1 ? 1 : 0;
  b.ellipse(8, 9 - hop, 5.5, 5, '#ffe27a');
  b.put(8, 3 - hop, '#ffd35c'); b.put(7, 4 - hop, '#ffd35c'); b.put(9, 4 - hop, '#ffd35c');
  b.rect(6, 7 - hop, 1, 2, OUT); b.rect(10, 7 - hop, 1, 2, OUT);
  b.rect(8, 9 - hop, 2, 1, '#ff9a5c');
  b.put(5, 9 - hop, '#ffb0c4'); b.put(11, 9 - hop, '#ffb0c4');
  b.rect(6, 14, 1, 1, '#ff9a5c'); b.rect(10, 14, 1, 1, '#ff9a5c');
  return b.outline(OUT);
}

export function makeCreatureSheets() {
  const out = {};
  for (const w of ['forest', 'clouds', 'castle']) {
    const c = CREATURES[w];
    out['walk_' + w] = strip([walkerFrame(c, 0), walkerFrame(c, 1)]);
    out['fly_' + w] = strip([flyerFrame(w, 0), flyerFrame(w, 1)]);
    out['happy_walk_' + w] = strip([walkerFrame(c, 0, true), walkerFrame(c, 1, true)]);
    out['happy_fly_' + w] = strip([flyerFrame(w, 0, true), flyerFrame(w, 1, true)]);
  }
  out.bunny = strip([bunnyFrame(0), bunnyFrame(1)]);
  out.chick = strip([chickFrame(0), chickFrame(1)]);
  return out;
}
