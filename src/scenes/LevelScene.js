import Phaser from 'phaser';
import { TILE, VIEW_H, PHYS, WORLDS, HIDDEN_MESSAGE } from '../config/gameConfig.js';
import { t } from '../config/strings.js';
import { buildLevel } from '../levels/index.js';
import { layerInfo, WORLD_NAMES } from '../art/index.js';
import { rng } from '../art/PixelBuffer.js';
import { createAnimations } from '../art/anims.js';
import { tileIndex, TI } from '../art/tiles.js';
import { applyWorldPhysics } from '../systems/Physics.js';
import { Save } from '../systems/SaveSystem.js';
import { Audio } from '../systems/AudioManager.js';
import { TouchControls } from '../systems/TouchControls.js';
import { label, button, panel } from '../systems/UI.js';
import Player from '../entities/Player.js';
import { Walker, Flyer } from '../entities/Enemy.js';
import Collectible from '../entities/Collectible.js';
import MovingPlatform from '../entities/MovingPlatform.js';

// Static bodies reset their size whenever they sync with the sprite, so size/offset them in this order.
function fitStatic(sprite, w, h, ox, oy) {
  sprite.body.updateFromGameObject();
  sprite.body.setSize(w, h, false);
  sprite.body.setOffset(ox, oy);
}

const DECOR_PLANS = {
  forest: {
    ground: [['tuft_forest', 34], ['flower_pink', 9], ['flower_yellow', 9], ['flower_lav', 7], ['flower_white', 7], ['mush_red', 6], ['mush_tall', 4], ['bush_forest', 6], ['heartflower', 4]],
  },
  clouds: {
    ground: [['tuft_clouds', 30], ['flower_white', 10], ['flower_pink', 9], ['flower_lav', 9], ['crystal_a', 7], ['crystal_b', 7], ['pinwheel', 5], ['bush_clouds', 6], ['heartflower', 5]],
  },
  castle: {
    ground: [['tuft_castle', 26], ['gflower_pink', 10], ['gflower_gold', 8], ['gflower_blue', 8], ['bush_castle', 8], ['topiary', 4], ['torch', 5], ['heartflower', 5]],
  },
};

export default class LevelScene extends Phaser.Scene {
  constructor(key, levelId) {
    super(key);
    this.levelId = levelId;
  }

  init() {
    this.hearts = PHYS.maxHearts;
    this.starsGot = 0;
    this.flowersGot = 0;
    this.secretsGot = 0;
    this.levelDone = false;
    this.dying = false;
    this.paused = false;
    this.signs = [];
    this.friends = [];
    this.covers = [];
    this.layers = [];
    this.lastSave = 0;
  }

  create() {
    createAnimations(this);
    this.worldInfo = WORLDS[this.levelId - 1];
    this.theme = WORLD_NAMES[this.levelId - 1];
    this.level = buildLevel(this.levelId);
    this.viewW = this.scale.width;
    this.worldW = this.level.width * TILE;
    this.worldH = VIEW_H;
    this.cameras.main.setBackgroundColor(this.theme === 'castle' ? '#241a5c' : '#9fd8ff');
    applyWorldPhysics(this, this.worldW, this.worldH);

    this.makeBackground();
    this.makeTilemap();
    this.makeParticles();
    this.makeDecor();
    this.makeObjects();
    this.makePlayer();
    this.makeColliders();
    this.makeCamera();
    this.makeHud();
    this.makeInput();
    this.makeAmbient();

    this.spawn = { x: this.level.start.x * TILE + 8, y: (this.level.start.y + 1) * TILE };
    this.player.setPosition(this.spawn.x, this.spawn.y);
    this.totalStars = this.level.objs.filter((o) => o.t === 'star').length;
    this.refreshHud();

    Audio.playMusic(this.worldInfo.music);
    TouchControls.show();
    this.cameras.main.fadeIn(450, 36, 26, 92);
    this.events.on('resume', () => { this.paused = false; if (TouchControls) TouchControls.show(); });
    this.events.once('shutdown', () => this.cleanup());
    this.events.once('destroy', () => this.cleanup());
    window.__scene = this; // handy for manual testing in the console
  }

  cleanup() {
    this.saveCollected();
    TouchControls.reset();
  }

  saveCollected() {
    if (!this.level) return;
    Save.recordCollect(this.levelId, this.starsGot, this.flowersGot, this.secretsGot);
  }

  // ---------------------------------------------------------------- background
  makeBackground() {
    const info = layerInfo(this.theme);
    info.forEach((l, i) => {
      const depth = -100 + i;
      if (l.isStatic) {
        this.add.image(0, 0, l.key).setOrigin(0).setScrollFactor(0).setDepth(depth);
        return;
      }
      const n = Math.ceil(this.viewW / l.width) + 1;
      const imgs = [];
      for (let k = 0; k < n; k++) imgs.push(this.add.image(0, 0, l.key).setOrigin(0).setScrollFactor(0).setDepth(depth));
      this.layers.push({ ...l, imgs });
    });
  }

  updateBackground(time) {
    const sx = this.cameras.main.scrollX;
    for (const l of this.layers) {
      const off = (sx * l.factor + (time / 1000) * l.drift) % l.width;
      l.imgs.forEach((img, k) => { img.x = Math.round(-off + k * l.width); });
    }
  }

  // ---------------------------------------------------------------- tilemap
  makeTilemap() {
    const { solid, plats, width: W, height: H } = this.level;
    const sol = (x, y) => (x < 0 || x >= W || y >= H ? 1 : y < 0 ? 0 : solid[y][x]);
    const data = [];
    for (let y = 0; y < H; y++) {
      const row = [];
      for (let x = 0; x < W; x++) {
        if (solid[y][x]) {
          const top = sol(x, y - 1) ? 0 : 1;
          const bot = sol(x, y + 1) ? 0 : 1;
          const l = sol(x - 1, y) ? 0 : 1;
          const r = sol(x + 1, y) ? 0 : 1;
          let idx = tileIndex(top, bot, l, r);
          if (idx === 0) { const v = (x * 7 + y * 13) % 5; idx = v === 0 ? TI.v1 : v === 1 ? TI.v2 : 0; }
          row.push(idx);
        } else if (plats[y][x]) {
          const hasL = plats[y][x - 1] || sol(x - 1, y);
          const hasR = (x + 1 < W && plats[y][x + 1]) || sol(x + 1, y);
          row.push(!hasL && !hasR ? TI.pOne : !hasL ? TI.pL : !hasR ? TI.pR : TI.pMid);
        } else row.push(-1);
      }
      data.push(row);
    }
    this.map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE, width: W, height: H });
    const ts = this.map.addTilesetImage('tiles', 'tiles_' + this.theme, TILE, TILE, 0, 0);
    this.layer = this.map.createLayer(0, ts, 0, 0).setDepth(0);
    this.layer.setCollisionBetween(0, TI.v2);
    this.layer.forEachTile((tile) => {
      if (tile.index >= TI.pMid && tile.index <= TI.pOne) tile.setCollision(false, false, true, false);
    });
  }

  // ---------------------------------------------------------------- particles
  makeParticles() {
    const mk = (tex, cfg, depth = 35) => this.add.particles(0, 0, tex, { emitting: false, ...cfg }).setDepth(depth);
    this.fxStar = mk('spark', { speed: { min: 40, max: 120 }, angle: { min: 0, max: 360 }, lifespan: { min: 350, max: 650 }, scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xffe27a, 0xffffff, 0xffb3d1], gravityY: 100 });
    this.fxHeart = mk('miniheart', { speed: { min: 30, max: 90 }, angle: { min: 200, max: 340 }, lifespan: { min: 600, max: 900 }, scale: { start: 1.2, end: 0.4 }, alpha: { start: 1, end: 0 }, tint: [0xff7fae, 0xffb3d1, 0xff5c8a], gravityY: -20 });
    this.fxPetal = mk('petal', { speed: { min: 30, max: 90 }, angle: { min: 0, max: 360 }, lifespan: { min: 400, max: 700 }, scale: { start: 1, end: 0.2 }, alpha: { start: 1, end: 0 }, tint: [0xffb3d1, 0xc9b3ff, 0xfff3a8], gravityY: 140 });
    this.fxPoof = mk('dot', { speed: { min: 30, max: 110 }, angle: { min: 0, max: 360 }, lifespan: { min: 250, max: 500 }, scale: { start: 2, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xffffff, 0xffe0ef, 0xe6f5ff] });
    this.fxDust = mk('dot', { speed: { min: 10, max: 35 }, angle: { min: 190, max: 350 }, lifespan: { min: 180, max: 320 }, scale: { start: 1.5, end: 0 }, alpha: { start: 0.7, end: 0 }, tint: 0xffffff }, 19);
  }

  dust(x, y, n = 4) { this.fxDust.explode(n, x, y); }

  // ---------------------------------------------------------------- decor
  makeDecor() {
    const { solid, plats, width: W, height: H } = this.level;
    const R = rng(this.levelId * 991);
    const plan = DECOR_PLANS[this.theme].ground;
    const total = plan.reduce((a, p) => a + p[1], 0);
    const occupied = new Set();
    this.level.objs.forEach((o) => {
      const span = o.t === 'spikes' ? o.len : o.t === 'mover' ? o.len : 1;
      for (let i = -1; i <= span; i++) occupied.add(o.x + i);
    });
    let lastTree = -99, lastTorch = -99;
    for (let x = 1; x < W - 1; x++) {
      for (let y = 1; y < H; y++) {
        const topOpen = solid[y][x] && !solid[y - 1][x];
        const platTop = plats[y][x] && !solid[y - 1][x];
        if (!(topOpen || platTop)) continue;
        if (occupied.has(x) && y > 0) {
          // keep gameplay objects clear, but allow decor right on their column when it is not an object row
        }
        const blocked = this.level.objs.some((o) => o.x === x && Math.abs(o.y - (y - 1)) <= 1 && o.t !== 'star' && o.t !== 'flower' && o.t !== 'heart' && o.t !== 'secretheart');
        if (blocked || (topOpen && occupied.has(x))) continue;
        if (R() > 0.34) continue;
        let pick = R() * total, name = plan[0][0];
        for (const p of plan) { if (pick < p[1]) { name = p[0]; break; } pick -= p[1]; }
        if (name === 'torch') { if (x - lastTorch < 12 || !topOpen) name = 'tuft_castle'; else lastTorch = x; }
        if (name === 'topiary' && !topOpen) name = 'tuft_castle';
        const px = x * TILE + 8 + (R() * 4 - 2);
        const py = y * TILE + (platTop && !topOpen ? 2 : 0);
        const d = this.add.sprite(px, py, name).setOrigin(0.5, 1).setDepth(-2);
        if (name === 'pinwheel') d.play('pinwheel');
        if (name === 'torch') { d.play('torch'); this.addGlow(px, py - 20, 0xffb060, 1.4); }
        if (name.startsWith('gflower')) this.addGlow(px, py - 8, name.endsWith('gold') ? 0xffe27a : name.endsWith('blue') ? 0x8fd0ff : 0xff7fae, 0.7);
        if (name === 'heartflower') this.tweens.add({ targets: d, angle: { from: -4, to: 4 }, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }
    // big trees behind the forest ground
    if (this.theme === 'forest') {
      for (let x = 4; x < W - 4; x += 1) {
        if (x - lastTree < 9) continue;
        let y = 0;
        while (y < H && !solid[y][x]) y++;
        if (y >= H || R() > 0.22) continue;
        if (this.level.objs.some((o) => Math.abs(o.x - x) < 3 && (o.t === 'checkpoint' || o.t === 'goal' || o.t === 'sign'))) continue;
        lastTree = x;
        this.add.image(x * TILE + 8, y * TILE + 3, 'bigtree').setOrigin(0.5, 1).setDepth(-6);
      }
    }
    // hanging heart lanterns under castle platforms
    if (this.theme === 'castle') {
      for (let y = 0; y < H - 2; y++) for (let x = 0; x < W; x++) {
        if (plats[y][x] && !solid[y + 1][x] && !plats[y + 1][x] && R() < 0.35) this.add.image(x * TILE + 8, y * TILE + 10, 'lantern').setOrigin(0.5, 0).setDepth(-1);
      }
    }
    // manual decor
    for (const d of this.level.decor) {
      if (d.type === 'waterfall') {
        for (let i = 0; i < d.rows; i++) this.add.sprite(d.x * TILE + 8, (d.y + i) * TILE, 'waterfall').setOrigin(0.5, 0).setDepth(-3).play('waterfall');
        this.add.sprite(d.x * TILE + 8, (d.y + d.rows) * TILE, 'splash').setOrigin(0.5, 1).setDepth(-2).play('splash');
      } else if (d.type === 'window') {
        this.add.image(d.x * TILE + 8, d.y * TILE + 8, 'window').setOrigin(0.5, 0.5).setDepth(-4.5);
        this.addGlow(d.x * TILE + 8, d.y * TILE + 8, 0xffd88a, 1.6);
      } else if (d.type === 'banner') {
        this.add.image(d.x * TILE + 8, d.y * TILE, 'banner').setOrigin(0.5, 0).setDepth(-4.4);
      } else if (d.type === 'torch') {
        const s = this.add.sprite(d.x * TILE + 8, (d.y + 1) * TILE, 'torch').setOrigin(0.5, 1).setDepth(-1).play('torch');
        this.addGlow(s.x, s.y - 20, 0xffb060, 1.4);
      }
    }
    // castle interior walls
    for (const w of this.level.walls) {
      for (let y = w.y0; y <= w.y1; y++) for (let x = w.x0; x <= w.x1; x++) {
        if (!this.level.solid[y][x]) this.add.image(x * TILE, y * TILE, 'tiles_' + this.theme, TI.wall).setOrigin(0).setDepth(-5);
      }
    }
  }

  addGlow(x, y, tint, scale = 1) {
    const g = this.add.image(x, y, 'glow').setTint(tint).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55).setScale(scale).setDepth(-1.5);
    this.tweens.add({ targets: g, alpha: { from: 0.35, to: 0.65 }, scale: { from: scale * 0.9, to: scale * 1.08 }, duration: 700 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return g;
  }

  // ---------------------------------------------------------------- objects
  makeObjects() {
    this.collectibles = this.add.group();
    this.enemies = this.add.group();
    this.spikes = this.add.group();
    this.springs = this.add.group();
    this.checkpoints = this.add.group();
    this.movers = [];
    this.walkers = [];
    this.flyers = [];
    this.goal = null;
    const w = this.theme;

    for (const o of this.level.objs) {
      const cx = o.x * TILE + 8, cy = o.y * TILE + 8, bottom = (o.y + 1) * TILE;
      switch (o.t) {
        case 'star': case 'flower': case 'heart': case 'secretheart': {
          const c = new Collectible(this, o.t, cx, cy, o.kind || 0);
          this.collectibles.add(c);
          if (o.t === 'secretheart') this.addGlow(cx, cy, 0xff7fd0, 1.1).setDepth(10);
          break;
        }
        case 'walker': {
          const e = new Walker(this, cx, bottom, w);
          this.enemies.add(e); this.walkers.push(e);
          break;
        }
        case 'flyer': {
          const e = new Flyer(this, cx, cy, w, o.range);
          this.enemies.add(e); this.flyers.push(e);
          break;
        }
        case 'spikes':
          for (let i = 0; i < o.len; i++) {
            const s = this.physics.add.staticSprite((o.x + i) * TILE + 8, bottom, 'spike_' + w).setOrigin(0.5, 1).setDepth(11);
            fitStatic(s, 12, 8, 2, 8);
            this.spikes.add(s);
          }
          break;
        case 'spring': {
          const s = this.physics.add.staticSprite(cx, bottom, 'spring_' + w, 0).setOrigin(0.5, 1).setDepth(11);
          fitStatic(s, 14, 8, 1, 8);
          this.springs.add(s);
          break;
        }
        case 'checkpoint': {
          const s = this.physics.add.staticSprite(cx, bottom, 'cp_off').setOrigin(0.5, 1).setDepth(10);
          fitStatic(s, 12, 30, 2, 2);
          s.lit = false;
          s.spawn = { x: cx, y: bottom };
          this.checkpoints.add(s);
          break;
        }
        case 'sign': {
          const s = this.add.image(cx, bottom, 'sign').setOrigin(0.5, 1).setDepth(-1);
          this.signs.push({ sprite: s, text: o.text, bubble: null });
          break;
        }
        case 'note': {
          const s = this.add.image(cx, bottom, 'note').setOrigin(0.5, 1).setDepth(-1);
          this.addGlow(cx, bottom - 8, 0xff7fae, 0.8);
          this.signs.push({ sprite: s, text: HIDDEN_MESSAGE, bubble: null, love: true });
          break;
        }
        case 'friend': {
          const s = this.add.sprite(cx, bottom, o.kind).setOrigin(0.5, 1).setDepth(8).play(o.kind);
          this.friends.push({ sprite: s, helped: false });
          break;
        }
        case 'mover': {
          const m = new MovingPlatform(this, w, o.x, o.y, o.len, o.dx, o.dy, o.speed);
          this.movers.push(m);
          break;
        }
        case 'goal': {
          const base = this.physics.add.staticSprite(cx, bottom, 'goal_base').setOrigin(0.5, 1).setDepth(10);
          fitStatic(base, 26, 40, 7, -12);
          const glow = this.addGlow(cx, bottom - 40, 0xfff0a0, 2.2);
          glow.setDepth(10);
          const star = this.add.image(cx, bottom - 40, 'bigstar').setDepth(12);
          this.tweens.add({ targets: star, y: bottom - 46, duration: 1000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.tweens.add({ targets: star, angle: { from: -8, to: 8 }, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          this.goal = { base, star, glow };
          this.goalX = cx;
          break;
        }
        default: break;
      }
    }

    // secret covers
    for (const s of this.level.secrets) {
      const imgs = [];
      for (let y = s.y0; y <= s.y1; y++) for (let x = s.x0; x <= s.x1; x++) {
        if (this.level.solid[y][x]) continue;
        imgs.push(this.add.image(x * TILE, y * TILE, 'cover_' + this.theme).setOrigin(0).setDepth(25));
      }
      this.covers.push({ rect: new Phaser.Geom.Rectangle(s.x0 * TILE, s.y0 * TILE, (s.x1 - s.x0 + 1) * TILE, (s.y1 - s.y0 + 1) * TILE), imgs, open: false });
    }
  }

  // ---------------------------------------------------------------- player & physics
  makePlayer() {
    this.player = new Player(this, 0, 0);
  }

  makeColliders() {
    const p = this.player;
    this.physics.add.collider(p, this.layer);
    this.physics.add.collider(this.walkers, this.layer);
    this.movers.forEach((m) => this.physics.add.collider(p, m, () => { p.ridePlat = m; }));
    this.physics.add.overlap(p, this.collectibles, (pl, c) => this.onCollect(c));
    this.physics.add.overlap(p, this.enemies, (pl, e) => this.onEnemy(e));
    this.physics.add.overlap(p, this.spikes, (pl, s) => this.damage(s.x));
    this.physics.add.overlap(p, this.springs, (pl, s) => this.onSpring(s));
    this.physics.add.overlap(p, this.checkpoints, (pl, c) => this.onCheckpoint(c));
    if (this.goal) this.physics.add.overlap(p, this.goal.base, () => this.finish());
  }

  makeCamera() {
    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.worldW, this.worldH);
    cam.startFollow(this.player, true, 0.12, 0.12);
    cam.setDeadzone(24, 40);
    cam.roundPixels = true;
    this.camLook = 0;
  }

  makeInput() {
    const kb = this.input.keyboard;
    this.keys = kb.addKeys({ left: 'LEFT', right: 'RIGHT', up: 'UP', a: 'A', d: 'D', w: 'W', space: 'SPACE' });
    kb.on('keydown-ESC', () => this.pauseGame());
    kb.on('keydown-P', () => this.pauseGame());
    this.prevJump = false;
  }

  controls() {
    const k = this.keys, tc = TouchControls.state;
    const left = k.left.isDown || k.a.isDown || tc.left;
    const right = k.right.isDown || k.d.isDown || tc.right;
    const jumpHeld = k.space.isDown || k.up.isDown || k.w.isDown || tc.jump;
    const jumpPressed = jumpHeld && !this.prevJump;
    this.prevJump = jumpHeld;
    return { left, right, jumpHeld, jumpPressed };
  }

  // ---------------------------------------------------------------- HUD
  makeHud() {
    const D = 100;
    this.hudHearts = [];
    for (let i = 0; i < PHYS.maxHearts; i++) {
      this.hudHearts.push(this.add.image(12 + i * 12, 11, 'hudheart').setScrollFactor(0).setDepth(D));
    }
    this.add.image(11, 28, 'star').setScale(0.8).setScrollFactor(0).setDepth(D);
    this.hudStars = label(this, 21, 29, '0/0', 8, '#fff3a8', { ox: 0 }).setScrollFactor(0).setDepth(D);
    this.hudWorld = label(this, this.viewW / 2, 10, `${t('world')} ${this.levelId}`, 8, '#ffffff').setScrollFactor(0).setDepth(D);
    const mk = (x, icon, cb) => {
      const b = this.add.nineslice(x, 14, 'btn_lav', null, 24, 20, 8, 8, 8, 8).setScrollFactor(0).setDepth(D).setInteractive({ useHandCursor: true });
      const i = this.add.image(x, 13, icon).setScrollFactor(0).setDepth(D + 1);
      b.on('pointerdown', () => { b.setScale(0.92); });
      b.on('pointerout', () => b.setScale(1));
      b.on('pointerup', () => { b.setScale(1); Audio.sfx('click'); cb(); });
      return i;
    };
    mk(this.viewW - 14, 'icon_pause', () => this.pauseGame());
    this.hudMute = mk(this.viewW - 42, Audio.muted ? 'icon_mute' : 'icon_sound', () => { Audio.toggleMute(); this.hudMute.setTexture(Audio.muted ? 'icon_mute' : 'icon_sound'); });
  }

  refreshHud() {
    this.hudHearts.forEach((h, i) => h.setTexture(i < this.hearts ? 'hudheart' : 'hudheart_empty'));
    this.hudStars.setText(`${this.starsGot}/${this.totalStars}`);
  }

  // ---------------------------------------------------------------- ambient life
  makeAmbient() {
    const cam = this.cameras.main;
    const R = Math.random;
    if (this.theme === 'forest') {
      const tints = [0xffb3d1, 0xfff3a8, 0xc9b3ff, 0xa9e3c8];
      for (let i = 0; i < 7; i++) {
        const b = this.add.sprite(R() * this.worldW, 90 + R() * 100, 'butterfly').setDepth(6).setTint(tints[i % 4]).play('butterfly');
        const loop = () => {
          this.tweens.add({ targets: b, x: Phaser.Math.Clamp(b.x + (R() - 0.5) * 160, 20, this.worldW - 20), y: Phaser.Math.Clamp(b.y + (R() - 0.5) * 70, 50, 200), duration: 2200 + R() * 2000, ease: 'Sine.easeInOut', onUpdate: (tw, tg) => tg.setFlipX(tg.x < (tg._lx || 0)) , onComplete: loop });
        };
        loop();
      }
      this.add.particles(0, 0, 'petal', { x: { min: 0, max: this.viewW + 60 }, y: -6, lifespan: 6000, speedY: { min: 14, max: 26 }, speedX: { min: -18, max: -4 }, scale: { start: 1, end: 1 }, alpha: { start: 0.9, end: 0.2 }, frequency: 420, tint: [0xffb3d1, 0xffffff, 0xfff3a8] }).setScrollFactor(0).setDepth(40);
    } else if (this.theme === 'clouds') {
      for (let i = 0; i < 5; i++) {
        const y = 40 + R() * 90;
        const bird = this.add.sprite(R() * this.viewW, y, 'bird').setScrollFactor(0.12).setDepth(-60).play('bird');
        bird.anims.timeScale = 0.8 + R() * 0.6;
        this.tweens.add({ targets: bird, x: { from: this.viewW + 40, to: -40 }, y: { from: y + 8, to: y - 12 }, duration: 16000 + R() * 12000, repeat: -1, delay: R() * 8000, ease: 'Sine.easeInOut' });
      }
      this.add.particles(0, 0, 'spark', { x: { min: 0, max: this.viewW }, y: { min: 0, max: VIEW_H }, lifespan: 1600, scale: { start: 0.7, end: 0 }, alpha: { start: 0.9, end: 0 }, frequency: 380, tint: [0xffffff, 0xfff3a8, 0xffd0e8], speed: 0 }).setScrollFactor(0).setDepth(40);
    } else {
      for (let i = 0; i < 26; i++) {
        const f = this.add.image(R() * this.viewW, 30 + R() * 210, 'glow').setScrollFactor(0.35 + R() * 0.3).setDepth(-20).setBlendMode(Phaser.BlendModes.ADD).setTint([0xff7fae, 0xffe27a, 0x8fd0ff][i % 3]).setScale(0.25 + R() * 0.25).setAlpha(0.2);
        this.tweens.add({ targets: f, y: f.y - 30 - R() * 40, x: f.x + (R() - 0.5) * 60, alpha: { from: 0.1, to: 0.85 }, duration: 2500 + R() * 3000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: R() * 2000 });
      }
      for (let i = 0; i < 40; i++) {
        const s = this.add.image(R() * this.viewW, R() * 150, 'dot').setScrollFactor(0).setDepth(-95).setAlpha(0.2);
        this.tweens.add({ targets: s, alpha: { from: 0.15, to: 1 }, duration: 800 + R() * 1600, yoyo: true, repeat: -1, delay: R() * 2000 });
      }
    }
  }

  // ---------------------------------------------------------------- events
  onCollect(c) {
    if (!c.active || this.levelDone) return;
    if (c.kind === 'heart' && this.hearts >= PHYS.maxHearts) return; // keep it for later
    const x = c.x, y = c.y;
    c.destroy();
    this.player.collectT = 0.28;
    switch (c.kind) {
      case 'star':
        this.starsGot++; Audio.sfx('star'); this.fxStar.explode(14, x, y); this.flashRing(x, y, 0xffe27a);
        break;
      case 'flower':
        this.flowersGot++; Audio.sfx('flower'); this.fxPetal.explode(10, x, y);
        break;
      case 'heart':
        this.hearts = Math.min(PHYS.maxHearts, this.hearts + 1); Audio.sfx('heart'); this.fxHeart.explode(8, x, y);
        break;
      case 'secretheart':
        this.secretsGot++; this.hearts = Math.min(PHYS.maxHearts, this.hearts + 1); Audio.sfx('secret');
        this.fxHeart.explode(20, x, y); this.fxStar.explode(16, x, y); this.flashRing(x, y, 0xff7fd0);
        this.toast('A secret heart!');
        break;
      default: break;
    }
    this.refreshHud();
  }

  flashRing(x, y, color) {
    const r = this.add.circle(x, y, 4, color, 0.7).setDepth(34);
    this.tweens.add({ targets: r, radius: 16, alpha: 0, duration: 320, onComplete: () => r.destroy() });
  }

  toast(text) {
    const tx = label(this, this.viewW / 2, 52, text, 8, '#ffe0ef').setScrollFactor(0).setDepth(120).setAlpha(0);
    this.tweens.add({ targets: tx, alpha: 1, y: 46, duration: 250, yoyo: false, hold: 1400, onComplete: () => this.tweens.add({ targets: tx, alpha: 0, duration: 400, onComplete: () => tx.destroy() }) });
  }

  onEnemy(e) {
    const p = this.player;
    if (e.dead || p.frozen || this.levelDone) return;
    const fromAbove = p.body.velocity.y > 10 && p.body.bottom - e.body.top < 11 && p.y < e.y;
    if (fromAbove) {
      e.bop();
      Audio.sfx('stomp');
      this.fxPoof.explode(10, e.x, e.y - 6);
      this.fxHeart.explode(3, e.x, e.y - 8);
      p.bounce(this.keys.space.isDown || this.keys.up.isDown || TouchControls.state.jump ? 330 : PHYS.stompBounce);
    } else this.damage(e.x);
  }

  onSpring(s) {
    const p = this.player;
    if (p.body.velocity.y < -20 || p.frozen) return;
    if (p.body.bottom - s.body.top > 12) return;
    p.bounce(PHYS.springBounce);
    Audio.sfx('spring');
    s.setFrame(1);
    this.time.delayedCall(180, () => s.active && s.setFrame(0));
    this.fxPoof.explode(6, s.x, s.y - 12);
  }

  onCheckpoint(c) {
    if (c.lit) return;
    c.lit = true;
    c.setTexture('cp_on');
    this.spawn = { x: c.spawn.x, y: c.spawn.y };
    Audio.sfx('checkpoint');
    this.fxStar.explode(16, c.x, c.y - 24);
    this.fxHeart.explode(6, c.x, c.y - 24);
    this.addGlow(c.x, c.y - 22, 0xffd88a, 1.2);
    if (this.hearts < PHYS.maxHearts) { this.hearts++; this.refreshHud(); }
    this.toast('Checkpoint!');
    this.saveCollected();
  }

  damage(fromX) {
    if (this.dying || this.levelDone) return;
    if (!this.player.hurt(fromX)) return;
    this.hearts--;
    this.refreshHud();
    this.cameras.main.shake(120, 0.004);
    if (this.hearts <= 0) this.gameOver();
  }

  gameOver() {
    this.dying = true;
    this.player.frozen = true;
    this.time.delayedCall(450, () => {
      const cam = this.cameras.main;
      cam.fadeOut(350, 36, 26, 92);
      const o = label(this, this.viewW / 2, VIEW_H / 2 - 10, t('oops'), 16, '#ffffff').setScrollFactor(0).setDepth(150).setAlpha(0);
      const s = label(this, this.viewW / 2, VIEW_H / 2 + 14, t('tryAgain'), 8, '#ffe0ef').setScrollFactor(0).setDepth(150).setAlpha(0);
      this.tweens.add({ targets: [o, s], alpha: 1, duration: 300 });
      cam.once('camerafadeoutcomplete', () => {
        this.time.delayedCall(700, () => {
          this.hearts = PHYS.maxHearts;
          this.refreshHud();
          this.doRespawn();
          o.destroy(); s.destroy();
          cam.fadeIn(350, 36, 26, 92);
          this.dying = false;
        });
      });
    });
  }

  fell() {
    if (this.dying || this.levelDone) return;
    if (this.hearts > 1) { this.hearts--; this.refreshHud(); Audio.sfx('hurt'); }
    this.dying = true;
    const cam = this.cameras.main;
    cam.fadeOut(220, 36, 26, 92);
    cam.once('camerafadeoutcomplete', () => {
      this.doRespawn();
      cam.fadeIn(260, 36, 26, 92);
      this.dying = false;
    });
  }

  doRespawn() {
    this.player.respawnAt(this.spawn.x, this.spawn.y);
    Audio.sfx('respawn');
    this.cameras.main.centerOn(this.spawn.x, this.worldH / 2);
    this.fxStar.explode(10, this.spawn.x, this.spawn.y - 10);
  }

  finish() {
    if (this.levelDone || this.dying) return;
    this.levelDone = true;
    const p = this.player;
    p.celebrate();
    p.setPosition(Phaser.Math.Clamp(p.x, 0, this.worldW), p.y);
    Audio.sfx('complete');
    Audio.stopMusic(0.8);
    this.fxStar.explode(30, this.goalX, this.goal.star.y);
    this.fxHeart.explode(10, this.goalX, this.goal.star.y);
    this.tweens.add({ targets: this.goal.star, y: this.goal.star.y - 60, scale: 2, alpha: 0, duration: 1400, ease: 'Sine.easeIn' });
    Save.recordCollect(this.levelId, this.starsGot, this.flowersGot, this.secretsGot);
    Save.completeWorld(this.levelId);
    TouchControls.hide();
    if (this.levelId >= 3) {
      this.time.delayedCall(2000, () => {
        this.cameras.main.fadeOut(900, 255, 255, 255);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Ending', { stars: this.starsGot, total: this.totalStars }));
      });
    } else this.time.delayedCall(1600, () => this.showComplete());
  }

  showComplete() {
    const cx = this.viewW / 2, cy = VIEW_H / 2;
    const dim = this.add.rectangle(0, 0, this.viewW, VIEW_H, 0x241a5c, 0.55).setOrigin(0).setScrollFactor(0).setDepth(150);
    const pn = panel(this, cx, cy, 250, 170).setScrollFactor(0).setDepth(151);
    const items = [pn, dim];
    const add = (o) => { o.setScrollFactor(0).setDepth(152); items.push(o); return o; };
    add(label(this, cx, cy - 66, t('worldRestored'), 12, '#ff7fae', { strokeColor: '#ffffff', strokeSize: 3 }));
    add(label(this, cx, cy - 46, this.worldInfo.title, 8, '#42305a', { stroke: false }));
    const row = (y, icon, str) => { add(this.add.image(cx - 70, y, icon).setScale(0.9)); add(label(this, cx - 54, y, str, 8, '#42305a', { ox: 0, stroke: false })); };
    row(cy - 24, 'star', `${t('stars')}  ${this.starsGot} / ${this.totalStars}`);
    row(cy - 6, 'flower', `${t('flowers')}  ${this.flowersGot}`);
    row(cy + 12, 'secretheart', `${t('secrets')}  ${this.secretsGot}`);
    const b1 = add(button(this, cx, cy + 40, 160, t('nextWorld'), () => this.scene.start('Story', { kind: 'world', world: this.levelId + 1 })));
    const b2 = add(button(this, cx - 47, cy + 66, 88, t('replay'), () => this.scene.restart(), { key: 'btn_alt', size: 8 }));
    const b3 = add(button(this, cx + 47, cy + 66, 88, t('toMenu'), () => this.scene.start('Menu'), { key: 'btn_lav', size: 8 }));
    [b1, b2, b3].forEach((b) => b.setDepth(152));
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Story', { kind: 'world', world: this.levelId + 1 }));
    pn.setAlpha(0); this.tweens.add({ targets: items.filter((i) => i !== dim), alpha: 1, duration: 300 });
  }

  pauseGame() {
    if (this.paused || this.levelDone || this.dying) return;
    this.paused = true;
    TouchControls.reset();
    TouchControls.hide();
    this.saveCollected();
    this.scene.launch('Pause', { from: this.scene.key });
    this.scene.pause();
  }

  // ---------------------------------------------------------------- per-frame
  update(time, delta) {
    const dt = delta / 1000;
    const p = this.player;
    this.movers.forEach((m) => m.tick(dt));
    this.flyers.forEach((f) => f.tick(dt));
    this.walkers.forEach((w) => w.patrol(this.layer));
    p.update(time, delta, this.levelDone ? { left: false, right: false, jumpHeld: false, jumpPressed: false } : this.controls());

    // camera look-ahead
    this.camLook += (p.facing * 26 - this.camLook) * Math.min(1, dt * 2.5);
    this.cameras.main.setFollowOffset(-this.camLook, 0);

    this.updateBackground(time);
    this.updateSigns();
    this.updateFriends();
    this.updateCovers();

    if (!this.levelDone && p.y > VIEW_H + 40) this.fell();
    // gentle ground sparkles on the goal
    if (this.goal && !this.levelDone && time % 400 < 20) this.fxStar.explode(1, this.goalX + Phaser.Math.Between(-8, 8), this.goal.star.y + Phaser.Math.Between(-8, 8));

    if (time - this.lastSave > 2500 && this.goalX) {
      this.lastSave = time;
      Save.recordProgress(this.levelId, (p.x / this.goalX) * 100);
    }
  }

  signText(s) {
    const tx = s.text;
    if (typeof tx === 'string') return tx;
    return TouchControls.isTouch ? tx.touch : tx.kb;
  }

  updateSigns() {
    const p = this.player;
    for (const s of this.signs) {
      const near = Math.abs(p.x - s.sprite.x) < 34 && Math.abs(p.y - s.sprite.y) < 40;
      if (near && !s.bubble) {
        const txt = label(this, 0, 0, this.signText(s), 8, '#42305a', { stroke: false, wrap: 150, lineSpacing: 5 });
        const w = Math.min(170, txt.width + 16), h = txt.height + 14;
        const bg = panel(this, 0, 0, w, h);
        const c = this.add.container(s.sprite.x, s.sprite.y - 22 - h / 2, [bg, txt]).setDepth(60).setAlpha(0);
        if (s.love) c.add(this.add.image(w / 2 - 2, -h / 2 + 2, 'heart').setScale(0.6));
        s.bubble = c;
        this.tweens.add({ targets: c, alpha: 1, duration: 180 });
        if (s.love) { Audio.sfx('flower'); this.fxHeart.explode(8, s.sprite.x, s.sprite.y - 12); }
      } else if (!near && s.bubble) {
        const b = s.bubble; s.bubble = null;
        this.tweens.add({ targets: b, alpha: 0, duration: 200, onComplete: () => b.destroy() });
      }
    }
  }

  updateFriends() {
    const p = this.player;
    for (const f of this.friends) {
      if (f.helped) continue;
      if (Math.abs(p.x - f.sprite.x) < 30 && Math.abs(p.y - f.sprite.y) < 30) {
        f.helped = true;
        Audio.sfx('flower');
        this.fxHeart.explode(10, f.sprite.x, f.sprite.y - 10);
        this.tweens.add({ targets: f.sprite, y: f.sprite.y - 12, duration: 180, yoyo: true, repeat: 2, ease: 'Sine.easeOut' });
        if (this.hearts < PHYS.maxHearts) { this.hearts++; this.refreshHud(); }
        this.toast('A happy friend!');
      }
    }
  }

  updateCovers() {
    const b = this.player.body;
    for (const c of this.covers) {
      if (c.open) continue;
      const r = c.rect;
      if (b.right > r.x && b.left < r.right && b.bottom > r.y && b.top < r.bottom) {
        c.open = true;
        Audio.sfx('secret');
        this.fxStar.explode(18, r.centerX, r.centerY);
        this.tweens.add({ targets: c.imgs, alpha: 0, duration: 500, onComplete: () => c.imgs.forEach((i) => i.destroy()) });
      }
    }
  }
}
