import { buildForest } from './forest.js';
import { buildClouds } from './clouds.js';
import { buildCastle } from './castle.js';

export function buildLevel(id) {
  return { 1: buildForest, 2: buildClouds, 3: buildCastle }[id]();
}
