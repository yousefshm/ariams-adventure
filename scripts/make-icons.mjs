// Generates the PWA icons (pure Node, no dependencies). Run: node scripts/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';

const N = 32; // logical pixel grid
const px = Array.from({ length: N }, () => Array(N).fill(null));
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

// sky gradient with ordered dither
const top = hexRGB('#2b1f63'), mid = hexRGB('#8a4fb0'), bot = hexRGB('#ff9fc4');
for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
  const t = y / (N - 1);
  const c = t < 0.6 ? lerp(top, mid, t / 0.6) : lerp(mid, bot, (t - 0.6) / 0.4);
  px[y][x] = c;
}
const put = (x, y, h) => { if (x >= 0 && y >= 0 && x < N && y < N) px[y][x] = hexRGB(h); };
const grid = (x0, y0, rows, map) => rows.forEach((r, y) => [...r].forEach((ch, x) => { if (map[ch]) put(x0 + x, y0 + y, map[ch]); }));
// stars
[[3, 4], [27, 6], [8, 10], [24, 12], [5, 20], [28, 22]].forEach(([x, y]) => put(x, y, '#ffffff'));
// big star
grid(9, 3, [
  '......yy......', '......yy......', '.....yyyy.....', '.....yyyy.....', 'yyyyyyyyyyyyyy', '.yyyyyyyyyyyy.',
  '..yyyyyyyyyy..', '...yyyyyyyy...', '...yyyyyyyy...', '..yyyyyyyyyy..', '..yyyy..yyyy..', '.yyy......yyy.',
], { y: '#ffd95c' });
grid(9, 3, ['', '', '', '', '', '', ''], {});
put(14, 7, '#fff3a8'); put(13, 8, '#fff3a8'); put(12, 9, '#fff3a8');
// heart
grid(10, 17, [
  '..hhh..hhh..', '.hhhhhhhhhh.', 'hhhhhhhhhhhh', 'hhhhhhhhhhhh', '.hhhhhhhhhh.', '..hhhhhhhh..', '...hhhhhh...', '....hhhh....', '.....hh.....',
], { h: '#ff5c8a' });
put(11, 18, '#ffb3cc'); put(12, 18, '#ffb3cc'); put(11, 19, '#ffb3cc');
// hills
for (let x = 0; x < N; x++) { const h = 27 + Math.round(Math.sin(x / 3.2) * 1.2); for (let y = h; y < N; y++) put(x, y, y === h ? '#b5f2a8' : '#6fd07a'); }

const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc = (buf) => { let c = -1; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };

function png(size, pad = 0) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const inner = size - pad * 2;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const gx = Math.min(N - 1, Math.max(0, Math.floor(((x - pad) / inner) * N)));
      const gy = Math.min(N - 1, Math.max(0, Math.floor(((y - pad) / inner) * N)));
      const c = px[gy][gx];
      const o = y * (size * 3 + 1) + 1 + x * 3;
      raw[o] = c[0]; raw[o + 1] = c[1]; raw[o + 2] = c[2];
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

mkdirSync('public/icons', { recursive: true });
writeFileSync('public/icons/icon-192.png', png(192));
writeFileSync('public/icons/icon-512.png', png(512));
writeFileSync('public/icons/apple-touch-icon.png', png(180));
writeFileSync('public/icons/icon-maskable-512.png', png(512, 0));
console.log('icons written');
