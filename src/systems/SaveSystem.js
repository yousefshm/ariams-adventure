import { SAVE_KEY } from '../config/gameConfig.js';

const defaults = () => ({
  version: 1,
  unlocked: 1, // highest unlocked world
  completed: {}, // { 1: true }
  stars: {}, // best collected per world  { 1: 12 }
  flowers: {},
  secrets: {},
  best: {}, // best progress percent per world
  started: false,
  finishedGame: false,
  audio: { muted: false, volume: 0.7 },
});

let data = defaults();

function merge(target, src) {
  for (const k of Object.keys(src || {})) {
    if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && target[k] && typeof target[k] === 'object') merge(target[k], src[k]);
    else target[k] = src[k];
  }
  return target;
}

export const Save = {
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      data = raw ? merge(defaults(), JSON.parse(raw)) : defaults();
    } catch (e) {
      data = defaults();
    }
    return data;
  },
  persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* private mode: play on without saving */ }
  },
  get data() { return data; },
  hasProgress() { return data.started || Object.keys(data.completed).length > 0; },
  isUnlocked(id) { return id <= data.unlocked; },
  markStarted() { data.started = true; this.persist(); },
  recordProgress(id, pct) {
    if (pct > (data.best[id] || 0)) { data.best[id] = Math.min(100, Math.round(pct)); this.persist(); }
  },
  recordCollect(id, stars, flowers, secrets) {
    data.stars[id] = Math.max(data.stars[id] || 0, stars);
    data.flowers[id] = Math.max(data.flowers[id] || 0, flowers);
    data.secrets[id] = Math.max(data.secrets[id] || 0, secrets);
    this.persist();
  },
  completeWorld(id) {
    data.completed[id] = true;
    data.best[id] = 100;
    if (id + 1 > data.unlocked) data.unlocked = Math.min(3, id + 1);
    if (id >= 3) data.finishedGame = true;
    this.persist();
  },
  nextWorldToPlay() {
    for (let i = 1; i <= 3; i++) if (!data.completed[i]) return i;
    return 1;
  },
  setAudio(patch) { Object.assign(data.audio, patch); this.persist(); },
  reset() {
    const audio = data.audio;
    data = defaults();
    data.audio = audio;
    this.persist();
  },
};
