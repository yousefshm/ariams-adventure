import Phaser from 'phaser';
import { artSteps } from '../art/index.js';
import { createAnimations } from '../art/anims.js';
import { label } from '../systems/UI.js';

// There are no image files: every sprite, tile and backdrop is drawn in code,
// one small step per frame so the loading bar stays alive.
export default class PreloadScene extends Phaser.Scene {
  constructor() { super('Preload'); }

  create() {
    const w = this.scale.width, h = this.scale.height;
    this.cameras.main.setBackgroundColor('#2b1f63');
    label(this, w / 2, h / 2 - 22, "ARIAM'S LITTLE ADVENTURE", 12, '#ffe0ef').setOrigin(0.5);
    this.add.rectangle(w / 2, h / 2 + 6, 164, 12, 0x42305a).setStrokeStyle(2, 0xffffff);
    this.bar = this.add.rectangle(w / 2 - 80, h / 2 + 6, 1, 6, 0xff7fae).setOrigin(0, 0.5);
    label(this, w / 2, h / 2 + 30, 'Painting the world...', 8, '#c9b3ff');
    this.steps = artSteps(this.textures);
    this.i = 0;
  }

  update() {
    if (!this.steps) return;
    if (this.i < this.steps.length) {
      this.steps[this.i++]();
      this.bar.width = Math.max(1, (160 * this.i) / this.steps.length);
    } else {
      this.steps = null;
      createAnimations(this);
      this.scene.start('Menu');
    }
  }
}
