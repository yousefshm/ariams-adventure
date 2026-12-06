import { ARIAM_FRAMES } from './characters.js';

const fi = (name) => ARIAM_FRAMES.indexOf(name);

export function createAnimations(scene) {
  const a = scene.anims;
  if (a.exists('ariam-idle')) return;
  const f = (names) => names.map((n) => ({ key: 'ariam', frame: fi(n) }));
  a.create({ key: 'ariam-idle', frames: f(['idle0', 'idle0', 'idle0', 'idle1', 'idle1']), frameRate: 4, repeat: -1 });
  a.create({ key: 'ariam-walk', frames: f(['walk0', 'walk1', 'walk2', 'walk3']), frameRate: 8, repeat: -1 });
  a.create({ key: 'ariam-run', frames: f(['run0', 'run1', 'run2', 'run3']), frameRate: 12, repeat: -1 });
  a.create({ key: 'ariam-jump', frames: f(['jump']), frameRate: 1 });
  a.create({ key: 'ariam-fall', frames: f(['fall']), frameRate: 1 });
  a.create({ key: 'ariam-land', frames: f(['land']), frameRate: 1 });
  a.create({ key: 'ariam-collect', frames: f(['collect']), frameRate: 1 });
  a.create({ key: 'ariam-hurt', frames: f(['hurt']), frameRate: 1 });
  a.create({ key: 'ariam-win', frames: f(['win0', 'win1']), frameRate: 5, repeat: -1 });

  for (const w of ['forest', 'clouds', 'castle']) {
    a.create({ key: 'walk_' + w, frames: [{ key: 'walk_' + w, frame: 0 }, { key: 'walk_' + w, frame: 1 }], frameRate: 5, repeat: -1 });
    a.create({ key: 'fly_' + w, frames: [{ key: 'fly_' + w, frame: 0 }, { key: 'fly_' + w, frame: 1 }], frameRate: 7, repeat: -1 });
    a.create({ key: 'happy_walk_' + w, frames: [{ key: 'happy_walk_' + w, frame: 0 }, { key: 'happy_walk_' + w, frame: 1 }], frameRate: 5, repeat: -1 });
    a.create({ key: 'happy_fly_' + w, frames: [{ key: 'happy_fly_' + w, frame: 0 }, { key: 'happy_fly_' + w, frame: 1 }], frameRate: 7, repeat: -1 });
  }
  ['bunny', 'chick', 'waterfall', 'splash', 'butterfly', 'bird', 'pinwheel', 'torch'].forEach((k) => {
    const n = { bunny: 2, chick: 2, waterfall: 4, splash: 3, butterfly: 2, bird: 2, pinwheel: 2, torch: 2 }[k];
    const rate = { bunny: 3, chick: 3, waterfall: 10, splash: 6, butterfly: 8, bird: 6, pinwheel: 6, torch: 7 }[k];
    a.create({ key: k, frames: Array.from({ length: n }, (_, i) => ({ key: k, frame: i })), frameRate: rate, repeat: -1 });
  });
}
