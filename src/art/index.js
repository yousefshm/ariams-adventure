import { PB } from './PixelBuffer.js';
import { makeAriamSheet, makeCreatureSheets, ARIAM_FRAMES } from './characters.js';
import { makeItemSheets, glowBuf } from './items.js';
import { makeTileset, movingPlatform, coverTile } from './tiles.js';
import { makeBackgrounds } from './backgrounds.js';
import { makeDecor } from './decor.js';

export { ARIAM_FRAMES };
export const WORLD_NAMES = ['forest', 'clouds', 'castle'];

function add(textures, key, sheet) {
  if (textures.exists(key)) textures.remove(key);
  if (sheet instanceof PB) { textures.addCanvas(key, sheet.toCanvas()); return; }
  if (sheet instanceof HTMLCanvasElement) { textures.addCanvas(key, sheet); return; }
  const tex = textures.addCanvas(key, sheet.canvas);
  for (let i = 0; i < sheet.count; i++) tex.add(i, 0, i * sheet.fw, 0, sheet.fw, sheet.fh);
}

// Each step is small so the loading bar can update between them.
export function artSteps(textures) {
  const steps = [];
  steps.push(() => add(textures, 'ariam', makeAriamSheet()));
  steps.push(() => { const c = makeCreatureSheets(); Object.keys(c).forEach((k) => add(textures, k, c[k])); });
  steps.push(() => { const i = makeItemSheets(); Object.keys(i).forEach((k) => add(textures, k, i[k])); add(textures, 'glow', glowBuf(14)); });
  steps.push(() => { const d = makeDecor(); Object.keys(d).forEach((k) => add(textures, k, d[k])); });
  for (const w of WORLD_NAMES) {
    steps.push(() => {
      add(textures, 'tiles_' + w, makeTileset(w));
      [2, 3, 4].forEach((n) => add(textures, `mplat_${w}_${n}`, movingPlatform(w, n)));
      add(textures, 'cover_' + w, coverTile(w));
    });
    steps.push(() => {
      makeBackgrounds(w).forEach((l) => add(textures, `bg_${w}_${l.key}`, l.canvas));
    });
  }
  return steps;
}

export function layerInfo(world) {
  // Mirrors makeBackgrounds order (keys, factors, drift) without drawing.
  const t = {
    forest: [['sky', 0, 0, true], ['clouds', 0.05, 3], ['far', 0.1], ['mid', 0.22], ['trees', 0.42], ['bushes', 0.65]],
    clouds: [['sky', 0, 0, true], ['farclouds', 0.05, 5], ['rainbow', 0.12, 0, false, 1024], ['farislands', 0.2], ['banks', 0.35, 2], ['wisps', 0.6, 6]],
    castle: [['sky', 0, 0, true], ['mountains', 0.07], ['skyline', 0.18], ['garden', 0.42]],
  };
  return t[world].map(([key, factor, drift = 0, isStatic = false, width = 512]) => ({ key: `bg_${world}_${key}`, factor, drift, isStatic, width }));
}
