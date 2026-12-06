import { FONT } from '../config/gameConfig.js';
import { Audio } from './AudioManager.js';

export const COLORS = { plum: '#42305a', cream: '#fff6e6', pink: '#ff7fae', gold: '#ffe27a', mint: '#a9e3c8' };

export function label(scene, x, y, str, size = 8, color = '#ffffff', opts = {}) {
  const t = scene.add.text(x, y, str, {
    fontFamily: FONT,
    fontSize: size + 'px',
    color,
    stroke: opts.stroke === false ? undefined : (opts.strokeColor || COLORS.plum),
    strokeThickness: opts.stroke === false ? 0 : (opts.strokeSize ?? Math.max(2, Math.round(size / 3))),
    align: opts.align || 'center',
    wordWrap: opts.wrap ? { width: opts.wrap } : undefined,
    lineSpacing: opts.lineSpacing ?? 4,
  });
  t.setOrigin(opts.ox ?? 0.5, opts.oy ?? 0.5);
  return t;
}

// Pixel-art button (nine-slice texture + text). Returns a container with .setLabel / .setEnabled.
export function button(scene, x, y, w, text, onClick, opts = {}) {
  const key = opts.key || 'btn';
  const h = opts.h || 22;
  const bg = scene.add.nineslice(0, 0, key, null, w, h, 8, 8, 8, 8);
  const txt = label(scene, 0, -1, text, opts.size || 8, '#ffffff', { strokeColor: '#9c3f6c' });
  const c = scene.add.container(x, y, [bg, txt]);
  c.setSize(w, h);
  c.bg = bg;
  c.txt = txt;
  c.enabled = true;
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => { if (c.enabled) c.setScale(1.05); });
  c.on('pointerout', () => { c.setScale(1); c.pressed = false; });
  c.on('pointerdown', () => { if (!c.enabled) return; c.pressed = true; c.setScale(0.96); });
  c.on('pointerup', () => {
    c.setScale(1);
    if (!c.enabled || !c.pressed) return;
    c.pressed = false;
    Audio.sfx('click');
    onClick();
  });
  c.setLabel = (s) => txt.setText(s);
  c.setEnabled = (e) => { c.enabled = e; bg.setTexture(e ? key : 'btn_off'); c.setAlpha(e ? 1 : 0.8); };
  return c;
}

export function panel(scene, x, y, w, h, key = 'panel') {
  return scene.add.nineslice(x, y, key, null, w, h, 8, 8, 8, 8);
}

// Vertical keyboard / pointer menu helper: highlights the focused button.
export class FocusList {
  constructor(scene, items) {
    this.scene = scene;
    this.items = items;
    this.i = 0;
    this.marker = scene.add.image(0, 0, 'miniheart').setTint(0xff7fae).setDepth(100);
    scene.input.keyboard.on('keydown-UP', () => this.move(-1));
    scene.input.keyboard.on('keydown-DOWN', () => this.move(1));
    scene.input.keyboard.on('keydown-W', () => this.move(-1));
    scene.input.keyboard.on('keydown-S', () => this.move(1));
    scene.input.keyboard.on('keydown-ENTER', () => this.activate());
    scene.input.keyboard.on('keydown-SPACE', () => this.activate());
    this.place();
  }
  setItems(items) { this.items = items; this.i = Math.max(0, items.findIndex((it) => it.enabled !== false)); this.place(); }
  move(d) {
    const n = this.items.length;
    if (!n) return;
    for (let k = 0; k < n; k++) {
      this.i = (this.i + d + n) % n;
      if (this.items[this.i].enabled !== false) break;
    }
    Audio.sfx('click');
    this.place();
  }
  place() {
    const it = this.items[this.i];
    if (!it) { this.marker.setVisible(false); return; }
    this.marker.setVisible(true).setPosition(it.x - it.width / 2 - 8, it.y);
  }
  activate() {
    const it = this.items[this.i];
    if (it && it.enabled !== false) { it.pressed = true; it.emit('pointerup'); }
  }
}

// Draw a heart-ended text line: replaces a trailing heart emoji with the pixel heart sprite.
export function heartLine(scene, x, y, str, size, color) {
  const has = /❤️?\s*$/.test(str);
  const clean = str.replace(/❤️?\s*$/, '').trimEnd();
  const t = label(scene, x, y, clean, size, color, { ox: 0.5 });
  if (!has) return [t];
  const hw = 14;
  t.x -= hw / 2;
  const h = scene.add.image(t.x + t.width / 2 + 9, y, 'heart').setScale(size / 10);
  return [t, h];
}
