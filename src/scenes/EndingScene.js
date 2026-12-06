import Phaser from 'phaser';
import { VIEW_H, ENDING_MESSAGE, CREDITS } from '../config/gameConfig.js';
import { t } from '../config/strings.js';
import { layerInfo } from '../art/index.js';
import { label, button, panel, heartLine } from '../systems/UI.js';
import { Audio } from '../systems/AudioManager.js';
import { TouchControls } from '../systems/TouchControls.js';

const FIRE_COLORS = [0xff7fae, 0xffe27a, 0x8fd0ff, 0xc9b3ff, 0xa9e3c8, 0xffffff];

// The finale: colours return, stars fill the sky, fireworks, happy friends,
// Ariam's victory dance and the personal message.
export default class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }

  create() {
    TouchControls.hide();
    const w = this.scale.width, cx = w / 2;
    this.w = w;
    this.cameras.main.fadeIn(900, 255, 255, 255);
    Audio.stopMusic(0.3);
    this.time.delayedCall(500, () => Audio.playMusic('ending'));

    // castle twilight backdrop, starting grey and fading into colour
    this.layers = layerInfo('castle').map((l, i) => {
      const img = this.add.image(0, 0, l.key).setOrigin(0).setDepth(-50 + i).setTint(0x6c6c7c);
      if (!l.isStatic) img.x = -40 * i;
      return img;
    });
    // ground
    const g = this.add.graphics().setDepth(-5);
    g.fillStyle(0xc4b6f5, 1).fillRect(0, 214, w, 4).fillStyle(0x9a88d8, 1).fillRect(0, 218, w, 3).fillStyle(0x8473c0, 1).fillRect(0, 221, w, 60);
    for (let x = 0; x < w; x += 16) { g.fillStyle(0x6a5aa6, 1).fillRect(x + 7, 221, 1, 8).fillRect(x, 229, 16, 1); g.fillRect(x + 3, 230, 1, 8); }
    this.ground = g;

    // fireworks emitters, one colour each
    this.fire = FIRE_COLORS.map((c) => this.add.particles(0, 0, 'spark', {
      emitting: false, speed: { min: 60, max: 170 }, angle: { min: 0, max: 360 }, lifespan: { min: 1000, max: 1700 },
      scale: { start: 2, end: 0 }, alpha: { start: 1, end: 0 }, gravityY: 70, tint: c,
    }).setDepth(-20));
    this.sparkle = this.add.particles(0, 0, 'miniheart', { emitting: false, speed: { min: 20, max: 70 }, angle: { min: 200, max: 340 }, lifespan: 1100, scale: { start: 1.4, end: 0.3 }, alpha: { start: 1, end: 0 }, tint: [0xff7fae, 0xffb3d1], gravityY: -10 }).setDepth(30);

    // Ariam
    this.ariam = this.add.sprite(cx, 214, 'ariam').setOrigin(0.5, 24 / 26).setScale(2).setDepth(10).play('ariam-idle');

    // the final star rises and bursts, then the world wakes up
    const star = this.add.image(cx, 190, 'bigstar').setDepth(30);
    this.tweens.add({ targets: star, y: 70, scale: 1.8, duration: 2200, delay: 900, ease: 'Sine.easeOut', onComplete: () => this.restoreColours(star) });

    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Menu'));
  }

  restoreColours(star) {
    Audio.sfx('complete');
    this.cameras.main.flash(600, 255, 245, 200);
    this.fire[1].explode(60, star.x, star.y);
    this.tweens.add({ targets: star, scale: 0, alpha: 0, duration: 400, onComplete: () => star.destroy() });
    // colour comes back
    const from = Phaser.Display.Color.ValueToColor(0x6c6c7c), to = Phaser.Display.Color.ValueToColor(0xffffff);
    this.tweens.addCounter({
      from: 0, to: 100, duration: 2200,
      onUpdate: (tw) => {
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, to, 100, tw.getValue());
        const col = Phaser.Display.Color.GetColor(c.r, c.g, c.b);
        this.layers.forEach((l) => l.setTint(col));
      },
      onComplete: () => this.layers.forEach((l) => l.clearTint()),
    });
    this.fillSky();
    this.time.delayedCall(1200, () => this.startParty());
  }

  fillSky() {
    for (let i = 0; i < 70; i++) {
      const s = this.add.image(Math.random() * this.w, Math.random() * 150, i % 5 === 0 ? 'star' : 'spark').setDepth(-40).setAlpha(0).setScale(i % 5 === 0 ? 0.45 : 0.8);
      if (i % 5 === 0) s.setTint(0xffffff);
      this.tweens.add({ targets: s, alpha: { from: 0, to: 1 }, duration: 600, delay: i * 45, onComplete: () => this.tweens.add({ targets: s, alpha: 0.35, duration: 700 + Math.random() * 900, yoyo: true, repeat: -1 }) });
    }
  }

  startParty() {
    const w = this.w;
    this.ariam.play('ariam-win');
    this.tweens.add({ targets: this.ariam, y: 196, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeOut' });
    this.time.addEvent({ delay: 650, loop: true, callback: () => this.firework() });
    this.firework();
    // friends celebrate
    const friends = [['happy_walk_forest', 'happy_walk_forest'], ['bunny', 'bunny'], ['happy_walk_clouds', 'happy_walk_clouds'], ['chick', 'chick'], ['happy_walk_castle', 'happy_walk_castle'], ['happy_fly_forest', null], ['happy_fly_clouds', null], ['happy_fly_castle', null]];
    friends.forEach(([key, anim], i) => {
      const side = i % 2 ? 1 : -1;
      const x = w / 2 + side * (50 + Math.floor(i / 2) * 32);
      const flying = anim === null;
      const s = this.add.sprite(x, flying ? 130 + (i % 3) * 14 : 214, key).setOrigin(0.5, flying ? 0.5 : 1).setScale(1.5).setDepth(9).play(flying ? key : anim);
      if (flying) this.tweens.add({ targets: s, y: s.y - 14, x: s.x + 18 * side, duration: 900 + i * 90, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      else this.tweens.add({ targets: s, y: 202, duration: 260 + (i % 3) * 40, yoyo: true, repeat: -1, delay: i * 90, ease: 'Sine.easeOut' });
    });
    this.time.delayedCall(5200, () => this.showMessage());
  }

  firework() {
    const x = 50 + Math.random() * (this.w - 100), y = 30 + Math.random() * 90;
    const e = Phaser.Utils.Array.GetRandom(this.fire);
    const rocket = this.add.rectangle(x, 214, 2, 6, 0xffffff).setDepth(-20);
    this.tweens.add({ targets: rocket, y, duration: 420, ease: 'Quad.easeOut', onComplete: () => {
      rocket.destroy();
      Audio.sfx('firework');
      e.explode(64, x, y);
    } });
  }

  showMessage() {
    const w = this.w, cx = w / 2, cy = 80;
    const pw = Math.min(w - 30, 380), ph = 124;
    const box = panel(this, cx, cy, pw, ph, 'panel_dark').setDepth(50).setAlpha(0);
    const frame = this.add.rectangle(cx, cy, pw - 10, ph - 10).setStrokeStyle(1, 0xffe27a).setDepth(51).setAlpha(0);
    const stars = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => this.add.image(cx + sx * (pw / 2 - 6), cy + sy * (ph / 2 - 6), 'star').setScale(0.7).setDepth(52).setAlpha(0));
    this.tweens.add({ targets: [box, frame, ...stars], alpha: 1, duration: 600 });
    const lines = ENDING_MESSAGE.split('\n');
    const objs = [];
    const wrapW = pw - 40;
    let y = cy - ph / 2 + 20;
    const gap = [8, 6, 0];
    lines.forEach((ln, i) => {
      const last = i === lines.length - 1;
      let made;
      if (last) made = heartLine(this, cx + 40, y + 6, ln, 8, '#ffb3d1');
      else {
        const tx = label(this, cx, y, ln, 8, '#fff6e6', { stroke: false, wrap: wrapW, lineSpacing: 7, oy: 0 }).setAlpha(0);
        made = [tx];
        y += tx.height;
        tx.fullText = ln;
        tx.setText('');
      }
      made.forEach((o) => o.setDepth(53));
      if (last) made.forEach((o) => o.setAlpha(0));
      objs.push({ made, last, ln });
      y += gap[Math.min(i, 2)] + 10;
    });
    // type the text out
    let delay = 900;
    objs.forEach((o) => {
      if (o.last) {
        this.time.delayedCall(delay, () => { o.made.forEach((m) => this.tweens.add({ targets: m, alpha: 1, duration: 600 })); this.sparkle.explode(10, cx + 70, y - 10); Audio.sfx('heart'); });
      } else {
        const tx = o.made[0];
        tx.setAlpha(1);
        for (let k = 1; k <= o.ln.length; k++) this.time.delayedCall(delay + k * 38, () => tx.setText(o.ln.slice(0, k)));
        delay += o.ln.length * 38 + 500;
      }
    });
    this.time.delayedCall(delay + 1500, () => {
      const b1 = button(this, cx - 62, cy + ph / 2 + 18, 112, t('replay'), () => { this.cameras.main.fadeOut(400); this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Story', { kind: 'prologue' })); }, { key: 'btn_alt' }).setDepth(60).setAlpha(0);
      const b2 = button(this, cx + 62, cy + ph / 2 + 18, 112, t('thankBtn'), () => this.thankYou()).setDepth(60).setAlpha(0);
      this.tweens.add({ targets: [b1, b2], alpha: 1, duration: 500 });
    });
  }

  thankYou() {
    this.cameras.main.fadeOut(500, 36, 26, 92);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.children.removeAll(true);
      this.time.removeAllEvents();
      this.tweens.killAll();
      const w = this.w, cx = w / 2;
      this.cameras.main.setBackgroundColor('#2b1f63');
      this.cameras.main.fadeIn(600, 36, 26, 92);
      for (let i = 0; i < 60; i++) {
        const s = this.add.image(Math.random() * w, Math.random() * VIEW_H, 'spark').setAlpha(0.3).setScale(0.6 + Math.random() * 0.6);
        this.tweens.add({ targets: s, alpha: { from: 0.15, to: 1 }, duration: 600 + Math.random() * 1400, yoyo: true, repeat: -1, delay: Math.random() * 1500 });
      }
      label(this, cx, 36, t('thanks').toUpperCase(), 12, '#fff3a8', { strokeSize: 5 });
      this.add.image(cx, 70, 'heart').setScale(2);
      const a = this.add.sprite(cx, 168, 'ariam').setOrigin(0.5, 24 / 26).setScale(3).play('ariam-win');
      this.tweens.add({ targets: a, y: 156, duration: 300, yoyo: true, repeat: -1, ease: 'Sine.easeOut' });
      CREDITS.slice(0, 3).forEach((l, i) => label(this, cx, 98 + i * 12, l, 8, i === 1 ? '#ff7fae' : '#c9b3ff'));
      button(this, cx - 62, 226, 112, t('playAgain'), () => this.scene.start('Story', { kind: 'prologue' }), { key: 'btn_alt' });
      button(this, cx + 62, 226, 112, t('toMenu'), () => this.scene.start('Menu'));
    });
  }
}
