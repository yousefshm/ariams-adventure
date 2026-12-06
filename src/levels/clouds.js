import { LevelBuilder } from './LevelBuilder.js';

// WORLD 2 - The Cloud Islands (easy). Wider jumps, moving clouds, springs and
// a couple of optional hidden nooks.
export function buildClouds() {
  const L = new LevelBuilder(200);
  L.start(3, 12);

  L.island(0, 16, 13, 4);
  L.sign(5, 12, 'The islands float here. Mind the gaps!');
  L.stars(8, 11, 4, 2).flower(11, 12).flower(14, 12, 1);

  L.island(21, 32, 12, 3);
  L.checkpoint(24, 11);
  L.flower(27, 11);
  L.walker(29, 11);
  L.sign(31, 11, 'Hop on the moving cloud!');

  L.mover(33, 12, 3, 4, 0, 30);
  L.stars(35, 9, 3, 1);

  L.island(40, 52, 12, 3);
  L.spikes(46, 11, 2);
  L.arc(45, 10, 4, 2);
  L.flower(50, 11, 1);

  L.island(57, 64, 11, 3);
  L.sign(58, 10, 'Cloud puffs bounce too. Try one!');
  L.spring(60, 10);
  L.plat(62, 5, 5).stars(62, 4, 4, 1).secretHeart(66, 4).secret(61, 2, 67, 5);

  L.plat(66, 10, 2).plat(70, 9, 2).plat(74, 10, 2);
  L.star(66, 8).star(67, 8).star(70, 7).star(71, 7).star(74, 8).star(75, 8);

  L.island(78, 92, 12, 3);
  L.checkpoint(80, 11);
  L.flower(83, 11, 1);
  L.flyer(85, 8, 3);
  L.walker(89, 11);

  L.plat(94, 11, 2).plat(97, 10, 2);
  L.island(100, 114, 10, 5);
  L.heart(103, 9);
  L.spikes(107, 9, 2);
  L.arc(106, 8, 4, 2);
  L.flyer(110, 6, 3);
  L.flower(112, 9);

  L.island(116, 130, 12, 4);
  L.checkpoint(118, 11);
  L.spring(123, 11);
  L.plat(125, 7, 4).stars(125, 6, 4, 1).flower(124, 6, 1);
  L.walker(127, 11);
  L.sign(129, 11, 'Two moving clouds ahead. Take your time!');

  L.mover(131, 12, 3, 5, 0, 32);
  L.plat(139, 12, 3);
  L.mover(142, 12, 3, 5, 0, 32);
  L.stars(132, 9, 4, 2).stars(143, 9, 4, 2);
  L.flyer(137, 8, 3);

  L.island(150, 168, 12, 4);
  L.checkpoint(152, 11);
  L.walker(158, 11);
  L.spikes(162, 11, 1);
  L.arc(160, 10, 5, 2);
  L.heart(166, 11);

  L.plat(170, 11, 2);
  L.island(174, 199, 11, 5);
  L.stars(176, 9, 5, 1);
  L.flyer(184, 7, 4);
  L.goal(190, 10);
  L.friend(195, 10, 'bunny');

  return L.build({ id: 2 });
}
