import Phaser from 'phaser';

// A floating platform that glides smoothly between two points. Only its top is
// solid, so Ariam can always jump up through it.
export default class MovingPlatform extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, world, tx, ty, len, dx, dy, speed) {
    super(scene, tx * 16, ty * 16, `mplat_${world}_${len}`);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0, 0).setDepth(9);
    this.body.setAllowGravity(false);
    this.body.setImmovable(true);
    this.body.setSize(len * 16, 8).setOffset(0, 0);
    this.body.checkCollision.down = false;
    this.body.checkCollision.left = false;
    this.body.checkCollision.right = false;
    this.sx = this.x;
    this.sy = this.y;
    this.ex = this.x + dx * 16;
    this.ey = this.y + dy * 16;
    const dist = Math.hypot(this.ex - this.sx, this.ey - this.sy) || 1;
    this.omega = (Math.PI * speed) / dist;
    this.phase = 0;
  }

  tick(dt) {
    dt = Math.min(dt, 1 / 30);
    this.phase += this.omega * dt;
    const k = 0.5 - 0.5 * Math.cos(this.phase);
    const tx = this.sx + (this.ex - this.sx) * k;
    const ty = this.sy + (this.ey - this.sy) * k;
    this.body.setVelocity((tx - this.x) / dt, (ty - this.y) / dt);
  }
}
