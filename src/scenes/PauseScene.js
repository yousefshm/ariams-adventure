import Phaser from 'phaser';
import { VIEW_H } from '../config/gameConfig.js';
import { t } from '../config/strings.js';
import { label, button, panel } from '../systems/UI.js';
import { Audio } from '../systems/AudioManager.js';
import { TouchControls } from '../systems/TouchControls.js';

export default class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  init(data) { this.from = data.from; }

  create() {
    const w = this.scale.width, cx = w / 2, cy = VIEW_H / 2;
    this.add.rectangle(0, 0, w, VIEW_H, 0x241a5c, 0.6).setOrigin(0);
    panel(this, cx, cy, 200, 196);
    label(this, cx, cy - 78, t('paused'), 12, '#ff7fae', { strokeColor: '#ffffff', strokeSize: 3 });
    const resume = () => { this.scene.resume(this.from); this.scene.stop(); };
    button(this, cx, cy - 48, 150, t('resume'), resume);
    button(this, cx, cy - 20, 150, t('restart'), () => { this.scene.stop(this.from); this.scene.start(this.from); }, { key: 'btn_alt' });
    this.snd = button(this, cx, cy + 8, 150, '', () => { Audio.toggleMute(); this.sync(); }, { key: 'btn_lav' });
    label(this, cx, cy + 36, t('volume'), 8, '#42305a', { stroke: false });
    button(this, cx - 62, cy + 54, 26, '-', () => { Audio.setVolume(Audio.volume - 0.1); this.sync(); }, { key: 'btn_lav' });
    button(this, cx + 62, cy + 54, 26, '+', () => { Audio.setVolume(Audio.volume + 0.1); this.sync(); }, { key: 'btn_lav' });
    this.volText = label(this, cx, cy + 54, '', 8, '#42305a', { stroke: false });
    button(this, cx, cy + 82, 150, t('quit'), () => { this.scene.stop(this.from); this.scene.start('Menu'); }, { key: 'btn_off' });
    this.sync();
    this.input.keyboard.on('keydown-ESC', resume);
    this.input.keyboard.on('keydown-P', resume);
    TouchControls.hide();
  }

  sync() {
    this.snd.setLabel(`${t('sound')}: ${Audio.muted ? t('off') : t('on')}`);
    this.volText.setText(Math.round(Audio.volume * 100) + '%');
  }
}
