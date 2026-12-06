import Phaser from 'phaser';
import { VIEW_H, WORLDS } from '../config/gameConfig.js';
import { t } from '../config/strings.js';
import { label, panel } from '../systems/UI.js';
import { Audio } from '../systems/AudioManager.js';
import { TouchControls } from '../systems/TouchControls.js';
import { layerInfo } from '../art/index.js';

const PROLOGUE = [
  'In the kingdom of Lumina, wishing stars twinkled over every rooftop and hill.',
  'One night, the stars slipped away. Without them, the colors began to fade...',
  'Brave little Ariam packed her bag. "I will bring every star home!"',
];

const WORLD_TEXT = {
  1: 'A star hid among the flowers. Follow the sparkles and say hello to the grumpy little friends.',
  2: 'High above the world, islands float on clouds. Hop across the sky and wake the sleepy stars.',
  3: 'At last: Starfall Castle. The final star waits at the very top. Nearly there!',
};

// Prologue pages and world introduction cards.
export default class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }

  init(data) { this.data0 = data; }

  create() {
    TouchControls.hide();
    this.w = this.scale.width;
    this.cameras.main.fadeIn(350, 36, 26, 92);
    this.ready = false;
    this.leaving = false; // scene objects are reused by Phaser: reset per visit
    this.time.delayedCall(350, () => { this.ready = true; });
    const advance = () => { if (this.ready) this.next(); };
    this.input.on('pointerup', advance);
    this.input.keyboard.on('keydown-SPACE', advance);
    this.input.keyboard.on('keydown-ENTER', advance);
    if (this.data0.kind === 'prologue') { this.page = 0; Audio.playMusic('menu'); this.drawPrologue(); }
    else this.drawWorld(this.data0.world);
  }

  bgLayers(world, tint) {
    const out = [];
    layerInfo(world).forEach((l, i) => {
      const img = this.add.image(0, 0, l.key).setOrigin(0).setDepth(-50 + i);
      if (tint !== undefined) img.setTint(tint);
      if (!l.isStatic) img.x = -((i * 70) % 200);
      out.push(img);
    });
    return out;
  }

  textBox(str) {
    const cx = this.w / 2, y = VIEW_H - 54;
    const box = panel(this, cx, y, this.w - 60, 76).setDepth(40);
    const tx = label(this, cx, y - 4, str, 8, '#42305a', { stroke: false, wrap: this.w - 100, lineSpacing: 6 }).setDepth(41);
    const more = label(this, this.w - 52, VIEW_H - 22, '>', 8, '#ff7fae', { stroke: false }).setDepth(41);
    this.tweens.add({ targets: more, x: this.w - 48, duration: 400, yoyo: true, repeat: -1 });
    return [box, tx, more];
  }

  clear() { (this.pageObjs || []).forEach((o) => o.destroy()); this.pageObjs = []; this.children.list.slice().forEach((o) => { if (o.pageTemp) o.destroy(); }); }

  drawPrologue() {
    this.clear();
    const w = this.w, i = this.page;
    const objs = [];
    const keep = (o) => { o.pageTemp = true; objs.push(o); return o; };
    if (i === 0) {
      this.bgLayers('castle').forEach(keep);
      for (let k = 0; k < 14; k++) {
        const s = keep(this.add.image(20 + Math.random() * (w - 40), 20 + Math.random() * 110, 'star').setScale(0.5 + Math.random() * 0.5).setDepth(-10));
        this.tweens.add({ targets: s, alpha: { from: 0.6, to: 1 }, scale: s.scale * 1.15, duration: 700 + Math.random() * 800, yoyo: true, repeat: -1 });
      }
    } else if (i === 1) {
      this.bgLayers('castle', 0x9a9aa8).forEach(keep);
      for (let k = 0; k < 14; k++) {
        const s = keep(this.add.image(20 + Math.random() * (w - 40), 60 + Math.random() * 80, 'star').setScale(0.6).setDepth(-10));
        this.tweens.add({ targets: s, y: -30, x: s.x + (Math.random() - 0.5) * 120, alpha: 0, angle: 360, duration: 2600 + Math.random() * 1800, delay: k * 140, repeat: -1 });
      }
    } else {
      this.bgLayers('forest').forEach(keep);
      const g = keep(this.add.graphics().setDepth(-5));
      g.fillStyle(0x7fd67f, 1).fillRect(0, 170, w, 20).fillStyle(0xb98a6a, 1).fillRect(0, 190, w, 90);
      const a = keep(this.add.sprite(w / 2, 170, 'ariam').setOrigin(0.5, 24 / 26).setScale(4).setDepth(5).play('ariam-idle'));
      this.tweens.add({ targets: a, y: 160, duration: 380, yoyo: true, repeat: -1, delay: 700, ease: 'Sine.easeOut', repeatDelay: 900 });
      keep(this.add.image(w / 2 + 62, 160, 'star').setScale(1.4).setDepth(5));
    }
    this.textBox(PROLOGUE[i]).forEach(keep);
    const skip = keep(label(this, w - 30, 12, 'SKIP', 8, '#ffffff').setDepth(50).setInteractive({ useHandCursor: true }));
    skip.on('pointerup', (p, x, y, e) => { e.stopPropagation(); this.finishPrologue(); });
    this.pageObjs = objs;
  }

  finishPrologue() {
    this.go({ kind: 'world', world: 1 });
  }

  next() {
    if (this.leaving) return;
    if (this.data0.kind === 'prologue') {
      Audio.sfx('click');
      if (this.page < PROLOGUE.length - 1) { this.page++; this.drawPrologue(); } else this.finishPrologue();
    } else {
      Audio.sfx('checkpoint');
      this.leaving = true;
      this.cameras.main.fadeOut(350, 36, 26, 92);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(WORLDS[this.data0.world - 1].key));
    }
  }

  go(data) {
    this.leaving = true;
    this.cameras.main.fadeOut(350, 36, 26, 92);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart(data));
  }

  drawWorld(id) {
    const w = this.w, cx = w / 2;
    const wd = WORLDS[id - 1];
    const worldKey = ['forest', 'clouds', 'castle'][id - 1];
    this.bgLayers(worldKey);
    this.add.rectangle(0, 0, w, VIEW_H, 0x241a5c, 0.25).setOrigin(0).setDepth(-1);
    label(this, cx, 34, `${t('world').toUpperCase()} ${id}`, 12, '#ffffff', { strokeColor: '#ff7fae', strokeSize: 6 });
    label(this, cx, 60, wd.title.toUpperCase(), 12, '#fff3a8', { strokeSize: 5 });
    const a = this.add.sprite(cx, 168, 'ariam').setOrigin(0.5, 24 / 26).setScale(3).play('ariam-run');
    this.tweens.add({ targets: a, x: { from: cx - 40, to: cx + 40 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => a.setFlipX(!a.flipX), onRepeat: () => a.setFlipX(!a.flipX) });
    const g = this.add.graphics();
    g.fillStyle(0x7fd67f, 1).fillRect(0, 168, w, 8).fillStyle(0xb98a6a, 1).fillRect(0, 176, w, 100);
    const box = panel(this, cx, 212, w - 70, 72);
    label(this, cx, 212, WORLD_TEXT[id], 8, '#42305a', { stroke: false, wrap: w - 110, lineSpacing: 5 });
    const hint = TouchControls.isTouch ? t('hint_touch_jump') : t('hint_keyboard_jump');
    void box; void hint;
    const tap = label(this, cx, VIEW_H - 12, t('tapStart'), 8, '#ffffff');
    this.tweens.add({ targets: tap, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    Audio.playMusic(wd.music);
  }
}
