import Phaser from 'phaser';
import { VIEW_H, TITLE, CREDITS, WORLDS } from '../config/gameConfig.js';
import { t } from '../config/strings.js';
import { Save } from '../systems/SaveSystem.js';
import { Audio } from '../systems/AudioManager.js';
import { TouchControls } from '../systems/TouchControls.js';
import { label, button, panel, FocusList } from '../systems/UI.js';
import { layerInfo } from '../art/index.js';

export default class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    const w = this.scale.width, cx = w / 2;
    this.panels = {};
    this.layers = [];
    TouchControls.hide();
    Audio.playMusic('menu');
    this.cameras.main.fadeIn(400, 36, 26, 92);

    // backdrop: forest sky and hills, drifting gently
    layerInfo('forest').forEach((l, i) => {
      if (l.isStatic) { this.add.image(0, 0, l.key).setOrigin(0).setDepth(-50); return; }
      const imgs = [];
      for (let k = 0; k < Math.ceil(w / l.width) + 1; k++) imgs.push(this.add.image(0, 0, l.key).setOrigin(0).setDepth(-49 + i));
      this.layers.push({ ...l, imgs, speed: 4 + l.factor * 40 });
    });
    // grassy foreground
    const g = this.add.graphics().setDepth(5);
    g.fillStyle(0x7fd67f, 1).fillRect(0, VIEW_H - 40, w, 40);
    g.fillStyle(0xb5f2a8, 1).fillRect(0, VIEW_H - 40, w, 3);
    g.fillStyle(0x4fb05f, 1).fillRect(0, VIEW_H - 37, w, 3);
    g.fillStyle(0xb98a6a, 1).fillRect(0, VIEW_H - 28, w, 28);
    for (let x = 0; x < w; x += 18) { g.fillStyle(0xa57656, 1).fillRect(x + (x % 7), VIEW_H - 18 + (x % 5) * 3, 4, 2); }
    for (let x = 6; x < w; x += 29) this.add.image(x, VIEW_H - 40, ['flower_pink', 'flower_yellow', 'flower_lav'][(x / 29 | 0) % 3]).setOrigin(0.5, 1).setDepth(6);

    // title
    const title = this.add.container(cx, 48).setDepth(20);
    title.add(label(this, 0, -12, 'ARIAM\'S', 24, '#ffffff', { strokeColor: '#ff7fae', strokeSize: 8 }));
    title.add(label(this, 0, 16, 'LITTLE ADVENTURE', 12, '#fff3a8', { strokeColor: '#42305a', strokeSize: 5 }));
    title.add(this.add.image(-96, -12, 'star').setScale(1.4));
    title.add(this.add.image(96, -12, 'star').setScale(1.4));
    this.tweens.add({ targets: title, y: 52, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    label(this, cx, 84, 'a gift of love', 8, '#ffe0ef').setDepth(20);

    // animated Ariam
    this.hero = this.add.sprite(w * 0.8, VIEW_H - 40, 'ariam').setOrigin(0.5, 24 / 26).setScale(3).setDepth(10);
    this.hero.play('ariam-idle');
    this.add.sprite(w * 0.8 - 62, VIEW_H - 40, 'bunny').setOrigin(0.5, 1).setScale(2).setDepth(9).play('bunny');
    this.heroDir = -1;
    this.time.addEvent({ delay: 5000, loop: true, callback: () => this.heroWave() });

    this.buildMain();
    this.buildWorlds();
    this.buildSettings();
    this.buildCredits();
    this.buildConfirm();
    this.show('main');
    this.input.keyboard.on('keydown-ESC', () => { if (this.current !== 'main') this.show('main'); });
    this.input.on('pointerdown', () => Audio.unlock());
  }

  heroWave() {
    this.hero.play('ariam-win');
    this.tweens.add({ targets: this.hero, y: this.hero.y - 18, duration: 200, yoyo: true, repeat: 2, ease: 'Sine.easeOut', onComplete: () => this.hero.play('ariam-idle') });
  }

  update(time, delta) {
    for (const l of this.layers) {
      l.x = ((l.x || 0) + (delta / 1000) * l.speed) % l.width;
      l.imgs.forEach((img, k) => { img.x = Math.round(-l.x + k * l.width); });
    }
  }

  // ---------------------------------------------------------------- panels
  group(name) {
    const g = { items: [], buttons: [] };
    this.panels[name] = g;
    return g;
  }
  reg(g, o, isBtn = false) { o.setDepth(30); g.items.push(o); if (isBtn) g.buttons.push(o); return o; }

  show(name) {
    this.current = name;
    for (const [n, g] of Object.entries(this.panels)) {
      const on = n === name;
      g.items.forEach((o) => { o.setVisible(on); if (o.input) o.input.enabled = on; });
    }
    if (name === 'main') {
      this.focus.setItems(this.mainButtons);
      this.focus.marker.setVisible(true);
    } else this.focus.marker.setVisible(false);
    if (name === 'worlds') this.refreshWorlds();
    if (name === 'settings') this.syncSettings();
  }

  buildMain() {
    const w = this.scale.width, cx = w * 0.32;
    const g = this.group('main');
    const hasProgress = Save.hasProgress();
    let y = 112;
    this.mainButtons = [];
    const add = (text, cb, opts) => {
      const b = this.reg(g, button(this, cx, y, 142, text, cb, opts), true);
      this.mainButtons.push(b);
      y += 27;
      return b;
    };
    const cont = add(t('cont'), () => this.go({ kind: 'world', world: Save.nextWorldToPlay() }), { key: 'btn_alt' });
    cont.setEnabled(hasProgress);
    add(t('start'), () => { Save.markStarted(); this.go({ kind: 'prologue' }); });
    add(t('levels'), () => this.show('worlds'), { key: 'btn_lav' });
    add(t('sound'), () => this.show('settings'), { key: 'btn_lav' });
    add(t('credits'), () => this.show('credits'), { key: 'btn_lav' });
    this.focus = new FocusList(this, this.mainButtons);
    if (!hasProgress) this.focus.i = 1;
    this.focus.place();
    this.reg(g, this.focus.marker);
    const hint = label(this, cx, VIEW_H - 8, 'v1.0  -  made with love', 8, '#42305a', { stroke: false }).setAlpha(0.7);
    this.reg(g, hint);
  }

  go(data) {
    Audio.sfx('click');
    this.cameras.main.fadeOut(300, 36, 26, 92);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Story', data));
  }

  buildWorlds() {
    const w = this.scale.width, cx = w / 2, cy = VIEW_H / 2 + 8;
    const g = this.group('worlds');
    this.reg(g, panel(this, cx, cy, 330, 200));
    this.reg(g, label(this, cx, cy - 84, t('levels'), 12, '#ff7fae', { strokeColor: '#ffffff', strokeSize: 3 }));
    this.worldCards = [];
    const colors = [0x9fd8ff, 0xc9b3ff, 0x6a3f9c];
    WORLDS.forEach((wd, i) => {
      const y = cy - 46 + i * 44;
      const card = this.add.container(cx, y);
      const bg = this.add.nineslice(0, 0, 'panel_dark', null, 290, 38, 8, 8, 8, 8);
      const swatch = this.add.rectangle(-128, 0, 24, 24, colors[i]).setStrokeStyle(2, 0x42305a);
      const name = label(this, -108, -7, `${wd.id}. ${wd.short}`, 8, '#ffffff', { ox: 0 });
      const info = label(this, -108, 8, '', 8, '#c9b3ff', { ox: 0, stroke: false });
      const star = this.add.image(112, 0, 'star').setScale(1);
      card.add([bg, swatch, name, info, star]);
      card.setSize(290, 38).setInteractive({ useHandCursor: true });
      card.on('pointerup', () => { if (Save.isUnlocked(wd.id)) this.go({ kind: 'world', world: wd.id }); else Audio.sfx('back'); });
      card.refs = { info, star, bg, name };
      this.worldCards.push(card);
      this.reg(g, card);
    });
    this.reg(g, button(this, cx, cy + 84, 100, t('back'), () => this.show('main'), { key: 'btn_off' }), true);
  }

  refreshWorlds() {
    const d = Save.data;
    this.worldCards.forEach((card, i) => {
      const id = i + 1, ok = Save.isUnlocked(id);
      const done = d.completed[id];
      card.refs.info.setText(!ok ? t('locked') : done ? `${d.stars[id] || 0} ${t('stars').toLowerCase()}  ${d.flowers[id] || 0} ${t('flowers').toLowerCase()}` : `${d.best[id] || 0}%`);
      card.refs.star.setVisible(!!done);
      card.setAlpha(ok ? 1 : 0.55);
    });
  }

  buildSettings() {
    const w = this.scale.width, cx = w / 2, cy = VIEW_H / 2 + 6;
    const g = this.group('settings');
    this.reg(g, panel(this, cx, cy, 250, 190));
    this.reg(g, label(this, cx, cy - 76, t('sound'), 12, '#ff7fae', { strokeColor: '#ffffff', strokeSize: 3 }));
    this.sndBtn = this.reg(g, button(this, cx, cy - 46, 160, '', () => { Audio.toggleMute(); this.syncSettings(); }, { key: 'btn_lav' }), true);
    this.reg(g, label(this, cx, cy - 20, t('volume'), 8, '#42305a', { stroke: false }));
    this.reg(g, button(this, cx - 70, cy, 28, '-', () => { Audio.setVolume(Audio.volume - 0.1); Audio.sfx('star'); this.syncSettings(); }, { key: 'btn_lav' }), true);
    this.reg(g, button(this, cx + 70, cy, 28, '+', () => { Audio.setVolume(Audio.volume + 0.1); Audio.sfx('star'); this.syncSettings(); }, { key: 'btn_lav' }), true);
    this.volBar = this.add.graphics();
    this.reg(g, this.volBar);
    this.reg(g, button(this, cx, cy + 34, 160, t('reset'), () => this.show('confirm'), { key: 'btn_off' }), true);
    this.reg(g, button(this, cx, cy + 66, 100, t('back'), () => this.show('main')), true);
  }

  syncSettings() {
    this.sndBtn.setLabel(`${t('sound')}: ${Audio.muted ? t('off') : t('on')}`);
    const cx = this.scale.width / 2, cy = VIEW_H / 2 + 6;
    this.volBar.clear().setDepth(30);
    this.volBar.fillStyle(0x42305a, 1).fillRect(cx - 50, cy - 5, 100, 10);
    this.volBar.fillStyle(0xffffff, 1).fillRect(cx - 49, cy - 4, 98, 8);
    this.volBar.fillStyle(0xff7fae, 1).fillRect(cx - 49, cy - 4, Math.round(98 * Audio.volume), 8);
  }

  buildCredits() {
    const w = this.scale.width, cx = w / 2, cy = VIEW_H / 2 + 6;
    const g = this.group('credits');
    this.reg(g, panel(this, cx, cy, 300, 214));
    this.reg(g, label(this, cx, cy - 92, t('credits'), 12, '#ff7fae', { strokeColor: '#ffffff', strokeSize: 3 }));
    CREDITS.forEach((line, i) => this.reg(g, label(this, cx, cy - 66 + i * 13, line, 8, i % 3 === 0 && line ? '#ff7fae' : '#42305a', { stroke: false })));
    this.reg(g, button(this, cx, cy + 92, 100, t('back'), () => this.show('main')), true);
  }

  buildConfirm() {
    const w = this.scale.width, cx = w / 2, cy = VIEW_H / 2;
    const g = this.group('confirm');
    this.reg(g, panel(this, cx, cy, 250, 110));
    this.reg(g, label(this, cx, cy - 26, t('confirmReset'), 8, '#42305a', { stroke: false }));
    this.reg(g, button(this, cx - 50, cy + 14, 80, t('yes'), () => {
      Save.reset();
      Audio.sfx('back');
      this.scene.restart();
    }, { key: 'btn_off' }), true);
    this.reg(g, button(this, cx + 50, cy + 14, 80, t('no'), () => this.show('settings')), true);
  }
}
