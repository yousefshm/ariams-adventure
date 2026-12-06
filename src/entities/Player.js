import Phaser from 'phaser';
import { PHYS } from '../config/gameConfig.js';
import { approach } from '../systems/Physics.js';
import { Audio } from '../systems/AudioManager.js';

// Ariam. Handles movement feel: coyote time, jump buffering, variable jump height,
// gentle acceleration, knock-back and an invulnerability window.
export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'ariam', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 24 / 26);
    this.body.setSize(10, 20).setOffset(5, 4);
    this.setCollideWorldBounds(true);
    this.body.setMaxVelocityY(PHYS.maxFall);
    this.setDepth(20);

    this.vx = 0;
    this.holdTime = 0;
    this.coyote = 0;
    this.buffer = 0;
    this.jumping = false;
    this.cutDone = false;
    this.wasGrounded = false;
    this.lastVy = 0;
    this.landT = 0;
    this.hurtT = 0;
    this.collectT = 0;
    this.invT = 0;
    this.frozen = false; // cutscene / level complete
    this.celebrating = false;
    this.ridePlat = null;
    this.facing = 1;
    this.play('ariam-idle');
  }

  get grounded() { return this.body.blocked.down || this.body.touching.down; }

  update(time, delta, c) {
    const dt = Math.min(delta, 50) / 1000;
    const b = this.body;
    const plat = this.ridePlat;
    this.ridePlat = null;
    const grounded = this.grounded;
    if (b.blocked.left || b.blocked.right) this.vx = 0;

    // timers
    this.coyote = grounded ? PHYS.coyote : this.coyote - dt;
    this.buffer = c.jumpPressed ? PHYS.buffer : this.buffer - dt;
    this.hurtT = Math.max(0, this.hurtT - dt);
    this.collectT = Math.max(0, this.collectT - dt);
    this.landT = Math.max(0, this.landT - dt);

    // invulnerability blink
    if (this.invT > 0) {
      this.invT -= dt;
      this.setAlpha(Math.floor(this.invT / 0.07) % 2 ? 0.35 : 1);
      if (this.invT <= 0) this.setAlpha(1);
    }

    if (this.frozen) {
      b.setVelocityX(plat && grounded ? plat.body.velocity.x : 0);
      this.pickAnim(grounded);
      this.wasGrounded = grounded;
      return;
    }

    const locked = this.hurtT > 0.18; // brief knock-back with no control
    const dir = locked ? 0 : (c.right ? 1 : 0) - (c.left ? 1 : 0);

    if (dir !== 0) {
      if (dir !== this.facing && grounded) this.holdTime = 0;
      this.facing = dir;
      this.holdTime += dt;
    } else this.holdTime = 0;
    const speed = this.holdTime > PHYS.runAfter ? PHYS.run : PHYS.walk;
    const target = dir * speed;
    if (!locked) {
      const accel = dir === 0 ? (grounded ? PHYS.decelGround : PHYS.decelAir) : grounded ? PHYS.accelGround : PHYS.accelAir;
      this.vx = approach(this.vx, target, accel * dt);
    } else this.vx = approach(this.vx, 0, 200 * dt);

    // jump
    if (!locked && this.buffer > 0 && this.coyote > 0) {
      b.setVelocityY(-PHYS.jump);
      this.jumping = true;
      this.cutDone = false;
      this.coyote = 0;
      this.buffer = 0;
      Audio.sfx('jump');
      this.scene.dust(this.x, this.y, 4);
    }
    // variable jump height
    if (this.jumping && !this.cutDone && !c.jumpHeld && b.velocity.y < -80) {
      b.setVelocityY(b.velocity.y * PHYS.jumpCut);
      this.cutDone = true;
    }
    if (b.velocity.y >= 0) this.jumping = false;

    // moving platform carry
    let carry = 0;
    if (plat && grounded && plat.body) {
      carry = plat.body.velocity.x;
      if (plat.body.velocity.y > 0 && b.velocity.y < plat.body.velocity.y) b.setVelocityY(plat.body.velocity.y + 20);
    }
    b.setVelocityX(this.vx + carry);

    // landing
    if (grounded && !this.wasGrounded && this.lastVy > 140) {
      this.landT = 0.1;
      Audio.sfx('land');
      this.scene.dust(this.x, this.y, 5);
      this.scene.tweens.add({ targets: this, scaleX: 1.18, scaleY: 0.82, duration: 60, yoyo: true, ease: 'Sine.easeOut', onComplete: () => this.setScale(1) });
    }
    this.lastVy = b.velocity.y;
    this.wasGrounded = grounded;

    this.setFlipX(this.facing < 0);
    this.pickAnim(grounded);
  }

  pickAnim(grounded) {
    let key;
    const speed = Math.abs(this.vx);
    if (this.celebrating) key = 'ariam-win';
    else if (this.hurtT > 0) key = 'ariam-hurt';
    else if (this.collectT > 0) key = 'ariam-collect';
    else if (!grounded) key = this.body.velocity.y < 0 ? 'ariam-jump' : 'ariam-fall';
    else if (this.landT > 0) key = 'ariam-land';
    else if (speed > 8) key = this.holdTime > PHYS.runAfter || speed > PHYS.walk + 12 ? 'ariam-run' : 'ariam-walk';
    else key = 'ariam-idle';
    this.anims.play(key, true);
  }

  bounce(strength) {
    this.body.setVelocityY(-strength);
    this.jumping = false;
    this.coyote = 0;
    this.landT = 0;
  }

  // returns true if the hit counts
  hurt(fromX) {
    if (this.invT > 0 || this.frozen) return false;
    this.invT = PHYS.invulnerable;
    this.hurtT = 0.4;
    const dir = this.x < fromX ? -1 : 1;
    this.vx = dir * PHYS.knockback;
    this.body.setVelocity(this.vx, -170);
    Audio.sfx('hurt');
    return true;
  }

  celebrate() {
    this.frozen = true;
    this.celebrating = true;
    this.vx = 0;
  }

  respawnAt(x, y) {
    this.setPosition(x, y);
    this.body.setVelocity(0, 0);
    this.vx = 0;
    this.hurtT = 0;
    this.invT = 1.6;
    this.frozen = false;
    this.setScale(1);
  }
}
