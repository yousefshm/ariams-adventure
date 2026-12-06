// Tiny pixel-art drawing toolkit. Every sprite in the game is drawn with this,
// which keeps outlines, palette and proportions consistent.

export class PB {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Array(w * h).fill(null);
  }

  put(x, y, c) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    this.d[y * this.w + x] = c;
    return this;
  }

  get(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.d[y * this.w + x];
  }

  rect(x, y, w, h, c) {
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) this.put(x + xx, y + yy, c);
    return this;
  }

  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.put(x, y, c);
      }
    }
    return this;
  }

  circle(cx, cy, r, c) { return this.ellipse(cx, cy, r, r, c); }

  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      this.put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
    return this;
  }

  // rows: array of strings; map: char -> colour ('.' and ' ' are transparent)
  grid(x0, y0, rows, map) {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const c = map[ch];
        if (c) this.put(x0 + x, y0 + y, c);
      }
    });
    return this;
  }

  stamp(other, ox, oy) {
    for (let y = 0; y < other.h; y++) {
      for (let x = 0; x < other.w; x++) {
        const c = other.d[y * other.w + x];
        if (c) this.put(ox + x, oy + y, c);
      }
    }
    return this;
  }

  outline(color) {
    const src = this.d.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? null : src[y * this.w + x]);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (at(x, y)) continue;
        if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) this.d[y * this.w + x] = color;
      }
    }
    return this;
  }

  flipX() {
    const n = new PB(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) n.d[y * this.w + (this.w - 1 - x)] = this.d[y * this.w + x];
    return n;
  }

  toCanvas() {
    const cv = document.createElement('canvas');
    cv.width = this.w;
    cv.height = this.h;
    const ctx = cv.getContext('2d');
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const c = this.d[y * this.w + x];
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    return cv;
  }
}

// Join several same-size buffers into one horizontal strip canvas.
export function strip(buffers) {
  const w = buffers[0].w, h = buffers[0].h;
  const cv = document.createElement('canvas');
  cv.width = w * buffers.length;
  cv.height = h;
  const ctx = cv.getContext('2d');
  buffers.forEach((b, i) => ctx.drawImage(b.toCanvas(), i * w, 0));
  return { canvas: cv, fw: w, fh: h, count: buffers.length };
}

// Deterministic RNG so generated art is identical every run.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  const r = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return '#' + r.map((v) => v.toString(16).padStart(2, '0')).join('');
}

export function newCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { cv, ctx };
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// Vertical gradient with ordered dithering between a few quantised colour bands.
// stops: [[t, '#hex'], ...] with t from 0 to 1.
export function ditherGradient(w, h, stops, levels = 14) {
  const { cv, ctx } = newCanvas(w, h);
  const img = ctx.createImageData(w, h);
  const colorAt = (t) => {
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const [t0, c0] = stops[i - 1], [t1, c1] = stops[i];
        return hex(mix(c0, c1, (t - t0) / (t1 - t0 || 1)));
      }
    }
    return hex(stops[stops.length - 1][1]);
  };
  const pal = [];
  for (let i = 0; i < levels; i++) pal.push(colorAt(i / (levels - 1)));
  for (let y = 0; y < h; y++) {
    const f = (y / (h - 1)) * (levels - 1);
    const lo = Math.floor(f);
    const frac = f - lo;
    for (let x = 0; x < w; x++) {
      const th = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
      const idx = Math.min(levels - 1, frac > th ? lo + 1 : lo);
      const c = pal[idx];
      const o = (y * w + x) * 4;
      img.data[o] = c[0]; img.data[o + 1] = c[1]; img.data[o + 2] = c[2]; img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}
