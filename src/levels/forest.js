import { LevelBuilder } from './LevelBuilder.js';

// WORLD 1 - The Wishful Forest (very easy). Teaches walking, jumping, bopping,
// springs and checkpoints. Gaps are 3 tiles at most.
export function buildForest() {
  const L = new LevelBuilder(160);
  L.start(3, 12);

  // 1. meadow: walking + first jump
  L.ground(0, 34, 13);
  L.sign(6, 12, { kb: 'Walk with the ARROW KEYS or A and D', touch: 'Hold the arrow buttons to walk' });
  L.stars(11, 11, 3, 2);
  L.flower(18, 12).flower(20, 12, 1);
  L.sign(23, 12, { kb: 'Press SPACE or UP to jump', touch: 'Tap the green button to jump' });
  L.stars(27, 9, 3, 1);
  L.friend(32, 12, 'bunny');

  // 2. a gentle step and a first platform
  L.ground(35, 48, 12);
  L.plat(40, 9, 4).stars(41, 8, 2, 1).flower(43, 8);
  L.sign(46, 11, 'Jump over the gap!');

  // 3. first gap (3 tiles) and first friend
  L.ground(52, 72, 13);
  L.checkpoint(56, 12);
  L.sign(60, 12, 'Lanterns save your place. Hop on grumpy friends to bop them!');
  L.walker(66, 12);
  L.stars(65, 10, 3, 1);
  L.flower(70, 12);

  // 4. rolling hills with a bouncy mushroom
  L.ground(73, 82, 12).ground(83, 92, 11).ground(93, 106, 12);
  L.arc(75, 10, 7, 2);
  L.walker(79, 11);
  L.sign(84, 10, 'Springy mushrooms bounce you up high!');
  L.spring(88, 10);
  L.plat(86, 5, 6).stars(87, 4, 4, 1).heart(91, 4);
  // secret leafy nook
  L.plat(99, 9, 4).secretHeart(100, 8).star(101, 8).secret(98, 6, 103, 9);
  L.flower(95, 11, 1);

  // 5. wooden bridge over a little waterfall
  L.plat(107, 12, 8);
  L.stars(108, 10, 6, 1);
  L.deco('waterfall', 111, 13, { rows: 4 });

  // 6. bees and brambles
  L.ground(115, 130, 13);
  L.checkpoint(117, 12);
  L.walker(121, 12);
  L.flyer(125, 9, 3);
  L.spikes(127, 12, 1);
  L.arc(126, 10, 3, 1);
  L.heart(129, 11);
  L.ground(131, 140, 12);
  L.flyer(135, 8, 4);
  L.flower(133, 11).flower(136, 11, 1);

  // 7. last stretch
  L.ground(141, 159, 13);
  L.checkpoint(144, 12);
  L.walker(148, 12);
  L.stars(146, 10, 5, 1);
  L.goal(154, 12);
  L.friend(157, 12, 'chick');

  return L.build({ id: 1 });
}
