// ---------------------------------------------------------------------------
//  Ariam's Little Adventure - central configuration
//  Edit the texts below to personalise the game. Everything else in the game
//  reads from this file.
// ---------------------------------------------------------------------------

export const TITLE = "Ariam's Little Adventure";

// The final message shown after the last star is restored.
// Use \n for line breaks. A heart emoji (the red-heart character) at the very end
// of the text is drawn as a pixel-art heart instead of a font glyph.
export const ENDING_MESSAGE =
  "To my favorite person,\n" +
  "Even in a world full of adventures, you're still my favorite destination.\n" +
  "Love, Yousef ❤️";

// A tiny secret note hidden in Starfall Castle (a hidden nook in the last world).
export const HIDDEN_MESSAGE = "Psst... every adventure is better with you.";

export const CREDITS = [
  'A gift made with love',
  'for Ariam',
  '',
  'Game design & story',
  'Yousef (with a little help)',
  '',
  'Pixel art, music & sounds',
  'Drawn and synthesised in code',
  '',
  'Built with Phaser 3',
  'Font: Press Start 2P (OFL)',
];

// --- Display ---------------------------------------------------------------
export const TILE = 16;
export const ROWS = 17;
export const VIEW_H = TILE * ROWS; // 272
export const MIN_VIEW_W = 400;
export const MAX_VIEW_W = 512;
export const FONT = '"Press Start 2P", monospace';

// --- Gameplay tuning ---------------------------------------------------------
export const PHYS = {
  gravity: 900,
  walk: 92,
  run: 132,
  runAfter: 0.35, // seconds of holding a direction before Ariam breaks into a run
  accelGround: 1000,
  accelAir: 700,
  decelGround: 1400,
  decelAir: 420,
  jump: 345,
  jumpCut: 0.45, // releasing jump early multiplies upward speed by this
  maxFall: 380,
  coyote: 0.11,
  buffer: 0.13,
  stompBounce: 250,
  springBounce: 470,
  maxHearts: 5,
  invulnerable: 1.7,
  knockback: 120,
};

// --- World list -------------------------------------------------------------
export const WORLDS = [
  { id: 1, key: 'Forest', title: 'The Wishful Forest', short: 'Wishful Forest', music: 'forest' },
  { id: 2, key: 'Clouds', title: 'The Cloud Islands', short: 'Cloud Islands', music: 'clouds' },
  { id: 3, key: 'Castle', title: 'Starfall Castle', short: 'Starfall Castle', music: 'castle' },
];

export const SAVE_KEY = 'ariams-little-adventure:save:v1';
