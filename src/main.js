import Phaser from 'phaser';
import '@fontsource/press-start-2p/400.css';
import './style.css';
import { VIEW_H, MIN_VIEW_W, MAX_VIEW_W } from './config/gameConfig.js';
import { Save } from './systems/SaveSystem.js';
import { Audio } from './systems/AudioManager.js';
import { TouchControls } from './systems/TouchControls.js';
import BootScene from './scenes/BootScene.js';
import PreloadScene from './scenes/PreloadScene.js';
import MenuScene from './scenes/MenuScene.js';
import StoryScene from './scenes/StoryScene.js';
import ForestScene from './scenes/ForestScene.js';
import CloudsScene from './scenes/CloudsScene.js';
import CastleScene from './scenes/CastleScene.js';
import PauseScene from './scenes/PauseScene.js';
import EndingScene from './scenes/EndingScene.js';

// Logical resolution: always 272px tall (17 tiles); the width follows the screen shape
// (iPad 4:3 gets a narrower view, wide phones and desktops a wider one).
function viewWidth() {
  // always measure in landscape so a phone started upright still gets the right width once rotated
  const aspect = Math.max(window.innerWidth, window.innerHeight) / Math.max(1, Math.min(window.innerWidth, window.innerHeight));
  const w = Math.round((VIEW_H * aspect) / 2) * 2;
  return Math.max(MIN_VIEW_W, Math.min(MAX_VIEW_W, w));
}

function updateOrientationHint(game) {
  const portraitPhone = window.innerHeight > window.innerWidth && window.innerWidth < 600;
  document.body.classList.toggle('portrait-phone', portraitPhone);
  if (!game) return;
  if (portraitPhone && !game.isPaused) { game.pause(); TouchControls.reset(); }
  else if (!portraitPhone && game.isPaused) game.resume();
}

async function start() {
  Save.load();
  Audio.init();
  TouchControls.init();
  try { await Promise.race([document.fonts.load('8px "Press Start 2P"'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fall back to monospace */ }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: viewWidth(),
    height: VIEW_H,
    backgroundColor: '#2b1f63',
    pixelArt: true,
    roundPixels: true,
    antialias: false,
    audio: { noAudio: true },
    fps: { target: 60, smoothStep: true },
    input: { activePointers: 3, touch: { capture: true } },
    physics: { default: 'arcade', arcade: { gravity: { y: 900 }, debug: false, tileBias: 16 } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [BootScene, PreloadScene, MenuScene, StoryScene, ForestScene, CloudsScene, CastleScene, PauseScene, EndingScene],
  });
  window.__game = game;
  if (location.search.includes('debug')) import('./debug.js').then((m) => m.installDebug(game));

  const refit = () => { updateOrientationHint(game); game.scale.refresh(); };
  window.addEventListener('resize', refit);
  window.addEventListener('orientationchange', () => setTimeout(refit, 250));
  updateOrientationHint(game);

  // Stop the browser's own gestures (pull-to-refresh, pinch zoom, long-press menu) while playing
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    const register = () => navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register);
  }
}

start();
