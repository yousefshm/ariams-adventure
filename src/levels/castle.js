import { LevelBuilder } from './LevelBuilder.js';

// WORLD 3 - Starfall Castle (easy to moderate). Stairs, towers, moving platforms,
// crystal hazards, a secret room and the final star.
export function buildCastle() {
  const L = new LevelBuilder(215);
  L.start(3, 12);

  // garden terrace
  L.ground(0, 30, 13);
  L.sign(6, 12, 'The last star waits at the top of the castle!');
  L.stars(9, 11, 4, 2).flower(12, 12).flower(15, 12, 1);
  L.walker(24, 12);
  L.checkpoint(28, 12);

  // stairs
  L.ground(31, 35, 12).ground(36, 40, 11).ground(41, 46, 12);
  L.spikes(38, 10, 1);
  L.arc(37, 8, 3, 1);
  L.walker(43, 11);
  L.plat(48, 11, 2);
  L.stars(48, 9, 2, 1);

  // terrace two
  L.ground(52, 70, 13);
  L.checkpoint(54, 12);
  L.flyer(58, 9, 3);
  L.walker(61, 12);
  L.spikes(65, 12, 2);
  L.arc(64, 10, 4, 2);
  L.flower(68, 12);

  // tower climb
  L.ground(71, 74, 11).ground(75, 78, 9).ground(79, 84, 7);
  L.backwall(72, 0, 86, 12);
  L.deco('window', 74, 8).deco('window', 80, 5).deco('banner', 77, 6);
  L.stars(72, 9, 2, 1).stars(76, 7, 2, 1).stars(80, 5, 3, 1);
  L.heart(83, 6);
  L.checkpoint(82, 6);
  L.sign(84, 6, 'Ride the floating platform across!');

  L.mover(85, 7, 3, 4, 0, 30);
  L.stars(86, 4, 4, 1);

  L.ground(92, 106, 9);
  L.checkpoint(94, 8);
  L.flower(96, 8, 1);
  L.flyer(99, 5, 3);
  L.walker(102, 8);

  // drop down to the secret room terrace
  L.ground(107, 112, 11);
  L.ground(113, 135, 13);
  L.sign(110, 10, 'Some walls are not what they seem...');
  // secret room: roof + right wall are solid, the front is a hidden doorway
  L.block(114, 9, 121, 10).block(121, 11, 121, 12);
  L.secret(114, 11, 120, 12);
  L.stars(115, 11, 3, 2).secretHeart(119, 11).note(118, 12);
  L.deco('torch', 116, 12).deco('torch', 120, 12);
  L.flyer(125, 8, 3);
  L.walker(127, 12);
  L.spring(130, 12);
  L.plat(131, 7, 5).stars(131, 6, 4, 1).secretHeart(135, 6);
  L.heart(133, 12);

  // vertical elevator
  L.mover(137, 13, 3, 0, -3, 24);
  L.ground(141, 155, 11);
  L.checkpoint(143, 10);
  L.walker(147, 10);
  L.flyer(151, 7, 3);
  L.spikes(152, 10, 1);
  L.arc(150, 8, 4, 2);

  // final climb
  L.plat(157, 9, 2).plat(160, 7, 2).plat(163, 5, 2);
  L.stars(157, 7, 2, 1).stars(160, 5, 2, 1).star(163, 3);

  L.ground(167, 214, 6);
  L.backwall(168, 0, 214, 5);
  L.deco('window', 172, 3).deco('window', 184, 3).deco('window', 196, 3);
  L.deco('banner', 178, 1).deco('banner', 190, 1);
  L.checkpoint(169, 5);
  L.walker(176, 5);
  L.flyer(182, 2, 3);
  L.stars(174, 4, 4, 2).stars(186, 3, 3, 2);
  L.heart(180, 5);
  L.spikes(188, 5, 1);
  L.walker(193, 5);
  L.goal(207, 5);

  return L.build({ id: 3 });
}
