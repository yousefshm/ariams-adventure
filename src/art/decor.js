import { PB, strip } from './PixelBuffer.js';
import { OUT } from './characters.js';

const SOFT = '#5a4a86';

function tuft(c1, c2) {
  const b = new PB(10, 7);
  b.grid(0, 0, ['.g...g...', '.gg.ggg.g', 'ggg.ggg.g', 'gggggggg.'], { g: c1 });
  b.put(2, 3, c2); b.put(6, 3, c2); b.put(4, 2, c2);
  return b;
}
function smallFlower(petal, center = '#ffe27a', stem = '#4fb05f') {
  const b = new PB(9, 11);
  b.rect(4, 5, 1, 6, stem); b.put(3, 8, stem); b.put(5, 9, stem);
  [[4, 1], [1, 3], [7, 3], [2, 5], [6, 5]].forEach(([x, y]) => b.circle(x + 0.5, y + 0.5, 1.5, petal));
  b.circle(4.5, 3.5, 1.4, center);
  return b.outline(SOFT);
}
function mushroom(cap, dot, tall = false) {
  const b = new PB(14, 14);
  const h = tall ? 7 : 5;
  b.rect(5, 14 - h, 4, h, '#fff2dc'); b.rect(8, 14 - h, 1, h, '#f0d3b8');
  b.ellipse(7, 14 - h - 1, 6.5, 4.5, cap);
  b.rect(1, 14 - h - 1, 12, 2, cap);
  b.rect(3, 14 - h - 4, 2, 2, dot); b.rect(8, 14 - h - 3, 3, 2, dot);
  return b.outline(SOFT);
}
function bush(c1, c2, f1) {
  const b = new PB(28, 16);
  b.circle(8, 10, 6, c1); b.circle(19, 10, 6.5, c1); b.circle(14, 7, 7, c1); b.rect(3, 10, 22, 6, c1);
  b.circle(11, 5, 3, c2); b.circle(18, 7, 2.5, c2);
  [[6, 9], [13, 4], [20, 8], [16, 12], [9, 13]].forEach(([x, y], i) => b.rect(x, y, 2, 2, i % 2 ? f1 : '#ffffff'));
  return b.outline(SOFT);
}
function bigTree() {
  const b = new PB(48, 80);
  b.rect(20, 40, 8, 40, '#a0714e'); b.rect(26, 40, 2, 40, '#80583c'); b.rect(16, 74, 16, 6, '#a0714e');
  b.rect(14, 68, 8, 3, '#a0714e');
  const c1 = '#5fbf78', c2 = '#86dc90', c3 = '#bff5b8';
  b.circle(12, 30, 11, c1); b.circle(36, 30, 11, c1); b.circle(24, 22, 17, c1); b.circle(24, 40, 12, c1);
  b.circle(18, 16, 9, c2); b.circle(10, 28, 6, c2); b.circle(32, 24, 5, c2);
  b.circle(14, 11, 3, c3);
  [[10, 34], [22, 30], [36, 36], [28, 14], [16, 24]].forEach(([x, y], i) => { b.rect(x, y, 2, 2, i % 2 ? '#ffb3d1' : '#fff3a8'); });
  return b.outline(SOFT);
}
function waterfallFrames() {
  const arr = [];
  for (let f = 0; f < 4; f++) {
    const b = new PB(16, 16);
    b.rect(2, 0, 12, 16, '#8fd8ff');
    b.rect(2, 0, 2, 16, '#6bc0f0'); b.rect(12, 0, 2, 16, '#6bc0f0');
    for (let i = 0; i < 4; i++) { const y = (i * 4 + f * 4) % 16; b.rect(5 + (i % 2) * 4, y, 2, 3, '#ffffff'); }
    arr.push(b);
  }
  return strip(arr);
}
function splashFrames() {
  const arr = [];
  for (let f = 0; f < 3; f++) {
    const b = new PB(24, 10);
    for (let i = 0; i < 6; i++) { const x = 3 + i * 3.4, y = 6 - Math.abs(Math.sin((i + f * 1.7) * 1.3)) * 4; b.rect(x, y, 2, 2, '#ffffff'); }
    b.rect(2, 8, 20, 2, '#a8e4ff');
    arr.push(b);
  }
  return strip(arr);
}
function butterflies() {
  const arr = [];
  for (let f = 0; f < 2; f++) {
    const b = new PB(10, 8);
    const s = f === 0 ? 0 : 2;
    b.rect(4, 2, 1, 4, '#5a4a86');
    b.rect(1 + s, 1, 3 - s, 3, '#ffffff'); b.rect(5, 1, 3 - s, 3, '#ffffff');
    b.rect(1 + s, 4, 3 - s, 2, '#ffffff'); b.rect(5, 4, 3 - s, 2, '#ffffff');
    if (!s) { b.put(2, 2, '#bbbbbb'); b.put(7, 2, '#bbbbbb'); }
    arr.push(b);
  }
  return strip(arr);
}
function birds() {
  const arr = [];
  for (let f = 0; f < 2; f++) {
    const b = new PB(14, 8);
    if (f === 0) { b.line(0, 5, 3, 2, '#fff'); b.line(3, 2, 6, 5, '#fff'); b.line(6, 5, 9, 2, '#fff'); b.line(9, 2, 13, 5, '#fff'); }
    else { b.line(0, 2, 3, 5, '#fff'); b.line(3, 5, 6, 2, '#fff'); b.line(6, 2, 9, 5, '#fff'); b.line(9, 5, 13, 2, '#fff'); }
    arr.push(b);
  }
  return strip(arr);
}
function pinwheel() {
  const arr = [];
  for (let f = 0; f < 2; f++) {
    const b = new PB(14, 18);
    b.rect(6, 7, 2, 11, '#a8744f');
    const cols = ['#ff8fb8', '#8fd0ff', '#ffe27a', '#a9e3c8'];
    if (f === 0) { b.rect(1, 1, 5, 5, cols[0]); b.rect(8, 1, 5, 5, cols[1]); b.rect(1, 8, 4, 0, cols[2]); }
    else { b.rect(1, 3, 5, 3, cols[0]); b.rect(8, 1, 5, 3, cols[1]); b.rect(3, 0, 3, 4, cols[2]); b.rect(8, 4, 3, 4, cols[3]); }
    b.rect(6, 5, 2, 2, '#ffe27a');
    arr.push(b);
  }
  return strip(arr);
}
function crystal(c1, c2) {
  const b = new PB(12, 14);
  b.grid(0, 0, ['.....cc.....', '....cccc....', '...cccccc...', '..cccdcccc..', '..ccdddccc..', '..cccdcccc..', '..cccccccc..', '..cccccccc..', '...cccccc...', '....cccc....'], { c: c1, d: c2 });
  b.put(3, 2, '#ffffff'); b.put(3, 3, '#ffffff');
  return b.outline(SOFT);
}
function torch() {
  const arr = [];
  for (let f = 0; f < 2; f++) {
    const b = new PB(10, 26);
    b.rect(4, 8, 2, 18, '#7d5238'); b.rect(2, 6, 6, 4, '#c9a24a'); b.rect(2, 6, 6, 1, '#ffe27a');
    b.ellipse(5, 3, 3, 4, '#ff9a5c'); b.ellipse(5, 4, 2, 3, '#ffe27a');
    if (f) { b.put(5, -1, '#ff9a5c'); b.put(6, 0, '#ff9a5c'); b.put(4, 2, '#ffe27a'); }
    arr.push(b.outline(SOFT));
  }
  return strip(arr);
}
function lantern() {
  const b = new PB(14, 24);
  b.rect(6, 0, 2, 8, '#7d5238');
  b.rect(3, 8, 8, 2, '#c9a24a');
  b.grid(2, 10, ['hhhhhhhhhh', 'hhyyhhyyhh', 'hyyyyyyyyh', 'hhyyyyyyhh', '.hhyyyyhh.', '..hhyyhh..', '...hhhh...'], { h: '#ff7fae', y: '#ffe9a8' });
  return b.outline(SOFT);
}
function glowFlower(c) {
  const b = new PB(10, 12);
  b.rect(4, 5, 1, 7, '#58c4a1');
  b.circle(4.5, 3.5, 3.3, c); b.circle(4.5, 3.5, 1.4, '#fffbe0');
  b.put(2, 2, '#ffffff');
  return b.outline(SOFT);
}
function topiary() {
  const b = new PB(24, 26);
  b.rect(10, 20, 4, 6, '#7d5238');
  b.grid(1, 1, ['..hhhh....hhhh..', '.hhhhhh..hhhhhh.', 'hhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhh', 'hhhhhhhhhhhhhhhh', '.hhhhhhhhhhhhhh.', '..hhhhhhhhhhhh..', '...hhhhhhhhhh...', '....hhhhhhhh....', '.....hhhhhh.....', '......hhhh......', '.......hh.......'], { h: '#4fb58a' });
  [[4, 4], [9, 7], [13, 4], [7, 10], [15, 9]].forEach(([x, y], i) => b.rect(x, y, 1, 1, i % 2 ? '#ffe27a' : '#ff9fc4'));
  b.rect(3, 3, 2, 1, '#7fe3b8'); b.rect(2, 4, 1, 2, '#7fe3b8');
  return b.outline(SOFT);
}
function banner() {
  const b = new PB(14, 30);
  b.rect(0, 0, 14, 2, '#c9a24a');
  b.rect(1, 2, 12, 22, '#b04fd0'); b.rect(1, 2, 2, 22, '#c97fe6');
  b.grid(1, 24, ['hhhhhhhhhhhh', '.hhhhhhhhhh.', '..hhhhhhhh..', '...hhhhhh...', '....hhhh....'], { h: '#b04fd0' });
  b.grid(3, 7, ['..y..', '.yyy.', 'yyyyy', '.yyy.', 'y...y'], { y: '#ffe27a' });
  return b.outline(SOFT);
}
function archWindow() {
  const b = new PB(18, 30);
  b.rect(0, 10, 18, 20, '#2e2160'); b.ellipse(9, 10, 9, 9, '#2e2160');
  b.rect(2, 11, 14, 18, '#ffd88a'); b.ellipse(9, 11, 7, 8, '#ffd88a');
  b.rect(8, 3, 2, 26, '#7d5a9a'); b.rect(2, 16, 14, 2, '#7d5a9a');
  b.rect(4, 12, 3, 3, '#fff2c0');
  return b;
}
function heartDeco() {
  const b = new PB(9, 8);
  b.grid(0, 0, ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], { h: '#ff9fc4' });
  b.put(1, 1, '#ffe0ee');
  return b.outline(SOFT);
}
function heartFlower() {
  const b = new PB(11, 14);
  b.rect(5, 7, 1, 7, '#4fb05f'); b.put(4, 10, '#4fb05f'); b.put(6, 11, '#4fb05f');
  b.grid(0, 0, ['.hh.hh.', 'hhhhhhh', 'hhhhhhh', '.hhhhh.', '..hhh..', '...h...'], { h: '#ff7fae' });
  b.put(1, 1, '#ffd0e2'); b.put(2, 1, '#ffd0e2');
  const o = new PB(11, 14); o.stamp(b, 2, 0);
  return o.outline(SOFT);
}

export function makeDecor() {
  const o = {};
  o.tuft_forest = tuft('#6fd07a', '#a8ecA0'.replace('A', 'a'));
  o.tuft_clouds = tuft('#8fe3b8', '#d6fbe6');
  o.tuft_castle = tuft('#9a88d8', '#c4b6f5');
  o.flower_pink = smallFlower('#ff9fc4');
  o.flower_yellow = smallFlower('#ffe27a', '#ffffff');
  o.flower_lav = smallFlower('#c9b3ff', '#fff3a8');
  o.flower_white = smallFlower('#ffffff', '#ffd35c');
  o.mush_red = mushroom('#ff8fb8', '#ffffff');
  o.mush_tall = mushroom('#c9b3ff', '#ffffff', true);
  o.mush_gold = mushroom('#ffd35c', '#ffffff');
  o.bush_forest = bush('#58b86a', '#7fd68a', '#ff9fc4');
  o.bush_clouds = bush('#7fdcb0', '#a8f0c8', '#ffffff');
  o.bush_castle = bush('#3f9c80', '#5fc0a0', '#ffe27a');
  o.bigtree = bigTree();
  o.waterfall = waterfallFrames();
  o.splash = splashFrames();
  o.butterfly = butterflies();
  o.bird = birds();
  o.pinwheel = pinwheel();
  o.crystal_a = crystal('#bfe3ff', '#8fc4f0');
  o.crystal_b = crystal('#ffc9e6', '#f09ac4');
  o.torch = torch();
  o.lantern = lantern();
  o.gflower_pink = glowFlower('#ff7fae');
  o.gflower_gold = glowFlower('#ffe27a');
  o.gflower_blue = glowFlower('#8fd0ff');
  o.topiary = topiary();
  o.banner = banner();
  o.window = archWindow();
  o.heartdeco = heartDeco();
  o.heartflower = heartFlower();
  return o;
}
