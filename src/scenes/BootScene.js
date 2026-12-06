import Phaser from 'phaser';
import { Save } from '../systems/SaveSystem.js';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    Save.load();
    this.scene.start('Preload');
  }
}
