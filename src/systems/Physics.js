import { PHYS, TILE } from '../config/gameConfig.js';

// Shared physics helpers. All tuning numbers live in config/gameConfig.js (PHYS).

export function approach(v, target, step) {
  if (v < target) return Math.min(v + step, target);
  return Math.max(v - step, target);
}

// Was the body falling onto the top of `other` (stomp / landing test)?
export function landedOnTop(body, otherBody, tolerance = 7) {
  return body.velocity.y > 0 && body.prev.y + body.height <= otherBody.top + tolerance + 1 && body.bottom <= otherBody.top + tolerance + 4;
}

export function applyWorldPhysics(scene, widthPx, heightPx) {
  scene.physics.world.gravity.y = PHYS.gravity;
  scene.physics.world.setBounds(0, -400, widthPx, heightPx + 400 + 120);
  scene.physics.world.setBoundsCollision(true, true, false, false);
}

export const tileToPx = (t) => t * TILE;
