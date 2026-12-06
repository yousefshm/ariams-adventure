// UI text. All user-visible strings live here so another language (e.g. Arabic)
// can be added later: add a new table below, set it as `lang`, and set
// `rtl: true` for right-to-left layout. Missing keys fall back to English.

const en = {
  rtl: false,
  start: 'New Game',
  cont: 'Continue',
  levels: 'Worlds',
  sound: 'Sound',
  credits: 'Credits',
  reset: 'Reset Progress',
  back: 'Back',
  resume: 'Resume',
  restart: 'Restart World',
  quit: 'Main Menu',
  paused: 'Paused',
  music: 'Music',
  volume: 'Volume',
  on: 'On',
  off: 'Off',
  locked: 'Locked',
  confirmReset: 'Erase all progress?',
  yes: 'Yes',
  no: 'No',
  tapStart: 'Tap to start',
  world: 'World',
  stars: 'Stars',
  flowers: 'Flowers',
  secrets: 'Secret hearts',
  nextWorld: 'Next World',
  replay: 'Replay',
  worldRestored: 'World restored!',
  oops: 'Oh no!',
  tryAgain: 'Let\'s try again!',
  thanks: 'Thank you for playing',
  thankBtn: 'Thank you >',
  playAgain: 'Play Again',
  toMenu: 'Main Menu',
  hint_keyboard_move: 'Use ARROW KEYS or A and D to walk',
  hint_keyboard_jump: 'Press SPACE or UP to jump',
  hint_touch_move: 'Hold the arrow buttons to walk',
  hint_touch_jump: 'Tap the jump button',
  portrait: 'Please turn your device sideways',
  portraitSub: 'Ariam plays best in landscape',
};

const tables = { en };
let lang = 'en';

export function setLanguage(l) { if (tables[l]) lang = l; }
export function t(key) { return (tables[lang] && tables[lang][key]) || en[key] || key; }
