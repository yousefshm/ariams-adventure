// On-screen controls (DOM overlay driven by Pointer Events).
// A DOM overlay gives reliable multi-touch (walk + jump at once), respects iPad
// safe areas through CSS env(), and never gets scaled by the game canvas.

const state = { left: false, right: false, jump: false };

const el = {};
const movePointers = new Map(); // pointerId -> 'left' | 'right'
const jumpPointers = new Set();
let touchSeen = false;
let wantVisible = false;

function refresh() {
  state.left = [...movePointers.values()].includes('left');
  state.right = [...movePointers.values()].includes('right');
  state.jump = jumpPointers.size > 0;
  el.left && el.left.classList.toggle('active', state.left);
  el.right && el.right.classList.toggle('active', state.right);
  el.jump && el.jump.classList.toggle('active', state.jump);
}

function dirFor(clientX) {
  const l = el.left.getBoundingClientRect();
  const r = el.right.getBoundingClientRect();
  const mid = (l.right + r.left) / 2;
  return clientX < mid ? 'left' : 'right';
}

function releaseAll() {
  movePointers.clear();
  jumpPointers.clear();
  refresh();
}

function updateVisibility() {
  const show = wantVisible && (touchSeen || matchMedia('(pointer: coarse)').matches);
  el.root.classList.toggle('show', show);
  if (!show) releaseAll();
}

export const TouchControls = {
  state,
  init() {
    el.root = document.getElementById('touch');
    el.zone = document.getElementById('movezone');
    el.left = document.getElementById('btn-left');
    el.right = document.getElementById('btn-right');
    el.jump = document.getElementById('btn-jump');

    const down = (map, id, v) => { map.set ? map.set(id, v) : map.add(id); };

    el.zone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { el.zone.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      movePointers.set(e.pointerId, dirFor(e.clientX));
      refresh();
    });
    el.zone.addEventListener('pointermove', (e) => {
      if (!movePointers.has(e.pointerId)) return;
      movePointers.set(e.pointerId, dirFor(e.clientX));
      refresh();
    });
    const upMove = (e) => { movePointers.delete(e.pointerId); refresh(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.zone.addEventListener(n, upMove));

    el.jump.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { el.jump.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      jumpPointers.add(e.pointerId);
      refresh();
    });
    const upJump = (e) => { jumpPointers.delete(e.pointerId); refresh(); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.jump.addEventListener(n, upJump));

    // Safety nets so a button can never stay stuck
    window.addEventListener('pointerup', (e) => { movePointers.delete(e.pointerId); jumpPointers.delete(e.pointerId); refresh(); }, true);
    window.addEventListener('pointercancel', (e) => { movePointers.delete(e.pointerId); jumpPointers.delete(e.pointerId); refresh(); }, true);
    window.addEventListener('blur', releaseAll);
    document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });
    window.addEventListener('touchcancel', releaseAll, true);

    // Block browser gestures (scroll, pinch, double-tap zoom, context menu) on the controls
    ['touchstart', 'touchmove'].forEach((n) => el.root.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
    el.root.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !touchSeen) { touchSeen = true; updateVisibility(); }
    }, true);
    void down;
  },
  show() { wantVisible = true; updateVisibility(); },
  hide() { wantVisible = false; updateVisibility(); },
  reset: releaseAll,
  get isTouch() { return touchSeen || matchMedia('(pointer: coarse)').matches; },
};
