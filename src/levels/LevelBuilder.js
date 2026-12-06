import { ROWS } from '../config/gameConfig.js';

// A tiny DSL for authoring levels. Coordinates are TILES (16px).
// x = column, y = row (0 = top, 16 = bottom). Objects sit in the tile they are given.
export class LevelBuilder {
  constructor(width, height = ROWS) {
    this.w = width;
    this.h = height;
    this.solid = Array.from({ length: height }, () => new Array(width).fill(0));
    this.plats = Array.from({ length: height }, () => new Array(width).fill(0));
    this.objs = [];
    this.secrets = [];
    this.walls = [];
    this.decor = [];
    this.startPos = { x: 2, y: 12 };
    this.goalPos = null;
  }

  // --- terrain -------------------------------------------------------------
  block(x0, y0, x1, y1) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (this.inside(x, y)) this.solid[y][x] = 1;
    return this;
  }
  ground(x0, x1, top) { return this.block(x0, top, x1, this.h - 1); }
  island(x0, x1, top, depth = 3) {
    for (let d = 0; d < depth; d++) {
      const shrink = Math.max(0, d - 1);
      const a = x0 + shrink, b = x1 - shrink;
      if (a <= b) this.block(a, top + d, b, top + d);
    }
    return this;
  }
  plat(x, y, len) {
    for (let i = 0; i < len; i++) if (this.inside(x + i, y)) this.plats[y][x + i] = 1;
    return this;
  }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }

  // --- hidden things & scenery ----------------------------------------------
  secret(x0, y0, x1, y1) { this.secrets.push({ x0, y0, x1, y1 }); return this; }
  backwall(x0, y0, x1, y1) { this.walls.push({ x0, y0, x1, y1 }); return this; }
  deco(type, x, y, extra = {}) { this.decor.push({ type, x, y, ...extra }); return this; }

  // --- objects ---------------------------------------------------------------
  add(t, x, y, extra = {}) { this.objs.push({ t, x, y, ...extra }); return this; }
  start(x, y) { this.startPos = { x, y }; return this; }
  goal(x, y) { this.goalPos = { x, y }; return this.add('goal', x, y); }
  star(x, y) { return this.add('star', x, y); }
  stars(x, y, n, dx = 1, dy = 0) { for (let i = 0; i < n; i++) this.star(x + i * dx, y + i * dy); return this; }
  arc(x, y, n, h = 2) { // a little rainbow of stars
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); this.star(x + i, Math.round(y - Math.sin(t * Math.PI) * h)); }
    return this;
  }
  flower(x, y, kind = 0) { return this.add('flower', x, y, { kind }); }
  heart(x, y) { return this.add('heart', x, y); }
  secretHeart(x, y) { return this.add('secretheart', x, y); }
  walker(x, y) { return this.add('walker', x, y); }
  flyer(x, y, range = 3) { return this.add('flyer', x, y, { range }); }
  spikes(x, y, len = 1) { return this.add('spikes', x, y, { len }); }
  spring(x, y) { return this.add('spring', x, y); }
  checkpoint(x, y) { return this.add('checkpoint', x, y); }
  sign(x, y, text) { return this.add('sign', x, y, { text }); }
  note(x, y) { return this.add('note', x, y); }
  friend(x, y, kind = 'bunny') { return this.add('friend', x, y, { kind }); }
  // moving platform: top-left tile (x,y), `len` tiles wide, travels (dx,dy) tiles, speed px/s
  mover(x, y, len, dx, dy, speed = 30) { return this.add('mover', x, y, { len, dx, dy, speed }); }

  build(extra = {}) {
    return {
      width: this.w, height: this.h,
      solid: this.solid, plats: this.plats,
      objs: this.objs, secrets: this.secrets, walls: this.walls, decor: this.decor,
      start: this.startPos, goal: this.goalPos,
      ...extra,
    };
  }
}
