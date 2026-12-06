import Phaser from 'phaser';

// Stars, flowers, hearts and secret hearts. Static trigger bodies with a gentle bob.
const TEX = { star: 'star', flower: 'flower', heart: 'heart', secretheart: 'secretheart' };

export default class Collectible extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, kind, x, y, variant = 0) {
    const key = kind === 'flower' && variant ? 'flower2' : TEX[kind];
    super(scene, x, y, key);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.kind = kind;
    this.setDepth(11);
    const s = this.width;
    this.body.setSize(s - 2, this.height - 2).setOffset(1, 1);
    this.body.updateFromGameObject();
    scene.tweens.add({
      targets: this, y: y - 2.5, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      onUpdate: () => { /* static body keeps its original position, which is fine for a 2px bob */ },
    });
    if (kind === 'star' || kind === 'secretheart') {
      scene.tweens.add({ targets: this, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }
}
