// Developer helpers, only loaded when the URL contains ?debug
// e.g. http://localhost:5173/?debug   then in the console:  __go('Castle'), __bot = __runBot(), __st()
import { Audio } from './systems/AudioManager.js';

export function installDebug(game) {
  window.__audio = Audio;
  window.__go = async (key) => {
    game.scene.getScenes(true).forEach((s) => game.scene.stop(s.scene.key));
    game.scene.start(key);
    await new Promise((r) => setTimeout(r, 1200));
  };
  window.__st = () => {
    const s = window.__scene;
    return JSON.stringify({ key: s.scene.key, x: Math.round(s.player.x), y: Math.round(s.player.y), hearts: s.hearts, stars: s.starsGot, spawn: s.spawn.x, done: s.levelDone });
  };
  // A very simple bot that holds RIGHT and jumps at gaps, walls and enemies (used to sanity-check levels)
  window.__runBot = () => {
    const key = (type, code, kc) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, keyCode: kc, which: kc, bubbles: true }));
    let jumpUntil = 0;
    key('keydown', 'ArrowRight', 39);
    const iv = setInterval(() => {
      const s = window.__scene, p = s && s.player;
      if (!p || !p.body) return;
      const now = performance.now();
      if (now > jumpUntil && jumpUntil > 0) { key('keyup', 'Space', 32); jumpUntil = 0; }
      if (!p.grounded || jumpUntil > 0) return;
      const L = s.layer, b = p.body;
      let need = false;
      const onMover = s.movers.some((m) => Math.abs(b.bottom - m.y) < 6 && b.right > m.x && b.left < m.x + m.width);
      if (!L.getTileAtWorldXY(p.x + 14, b.bottom + 3) && !onMover) need = true;
      if (onMover) { need = !!(L.getTileAtWorldXY(p.x + 18, b.bottom + 3) || L.getTileAtWorldXY(p.x + 18, b.bottom - 13)); if (!need) return; }
      const w = L.getTileAtWorldXY(p.x + 13, p.y - 10); if (w && w.collides && w.collideLeft) need = true;
      const w2 = L.getTileAtWorldXY(p.x + 13, p.y - 24); if (w2 && w2.collides && w2.collideLeft) need = true;
      s.enemies.getChildren().forEach((e) => { if (!e.dead && e.x > p.x && e.x - p.x < 44 && Math.abs(e.y - p.y) < 30) need = true; });
      s.spikes.getChildren().forEach((e) => { if (e.x > p.x && e.x - p.x < 40 && Math.abs(e.y - p.y) < 30) need = true; });
      if (need) { key('keydown', 'Space', 32); jumpUntil = now + 420; }
    }, 25);
    return { stop() { clearInterval(iv); key('keyup', 'ArrowRight', 39); key('keyup', 'Space', 32); } };
  };
}
