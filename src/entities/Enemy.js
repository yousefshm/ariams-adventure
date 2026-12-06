import Phaser from 'phaser';

// Gentle "grumpy friends". Walkers patrol and turn at ledges/walls; flyers bob
// back and forth. Jumping on them bops them away in a puff of sparkles.
export class Walker extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, world) {
    super(scene, x, y, 'walk_' + world, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(12);
    this.body.setSize(11, 11).setOffset(2.5, 4);
    this.dir = -1;
    this.speed = 24;
    this.world = world;
    this.dead = false;
    this.play('walk_' + world);
  }

  patrol(layer) {
    if (this.dead) return;
    const b = this.body;
    if (b.blocked.left) this.dir = 1;
    else if (b.blocked.right) this.dir = -1;
    else if (b.blocked.down) {
      const t = layer.getTileAtWorldXY(this.x + this.dir * 9, b.bottom + 3);
      if (!t) this.dir *= -1;
    }
    b.setVelocityX(this.dir * this.speed);
    this.setFlipX(this.dir > 0);
  }

  bop() {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.anims.stop();
    this.scene.tweens.add({ targets: this, scaleY: 0.15, scaleX: 1.3, alpha: 0, duration: 220, onComplete: () => this.destroy() });
  }
}

export class Flyer extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, world, range) {
    super(scene, x, y, 'fly_' + world, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 0.5).setDepth(12);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(11, 11).setOffset(2.5, 2.5);
    this.x0 = x;
    this.y0 = y;
    this.range = range * 16;
    this.t = Math.random() * 6;
    this.dead = false;
    this.prevX = x;
    this.play('fly_' + world);
  }

  tick(dt) {
    if (this.dead) return;
    this.t += dt;
    const nx = this.x0 + Math.sin(this.t * 0.9) * this.range;
    this.setPosition(nx, this.y0 + Math.sin(this.t * 2.4) * 6);
    this.setFlipX(nx > this.prevX);
    this.prevX = nx;
  }

  bop() {
    if (this.dead) return;
    this.dead = true;
    this.body.enable = false;
    this.scene.tweens.add({ targets: this, y: this.y - 14, scaleX: 0.2, scaleY: 0.2, alpha: 0, duration: 260, onComplete: () => this.destroy() });
  }
}
