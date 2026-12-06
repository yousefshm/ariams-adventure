import { Save } from './SaveSystem.js';

// Everything is synthesised with the Web Audio API: no audio files to download,
// nothing to license. Audio only starts after the first user gesture.

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) return null;
  return 12 * (parseInt(m[3], 10) + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

const MAJ = [0, 4, 7, 12], MIN = [0, 3, 7, 12];
const chord = (root, minor = false) => ({ root, tones: minor ? MIN : MAJ });
const C3 = 48, D3 = 50, E3 = 52, F3 = 41 + 0, G3 = 43, A3 = 45, Bb = 46;

const TRACKS = {
  menu: {
    bpm: 96, lead: 'triangle', leadGain: 0.09, arp: 'sine',
    bars: [chord(48), chord(45, true), chord(41), chord(43), chord(48), chord(45, true), chord(41), chord(43)],
    melody: [
      'G5 . E5 . C5 . E5 .', 'A5 . E5 . C5 . E5 .', 'A5 . C6 . F6 . C6 .', 'B5 . D6 . G5 . . .',
      'E6 . C6 . G5 . C6 .', 'E6 . A5 . C6 . E6 .', 'F6 . E6 . C6 . A5 .', 'G5 . B5 . D6 . . .',
    ],
  },
  forest: {
    bpm: 120, lead: 'square', leadGain: 0.045, arp: 'triangle', hat: true,
    bars: [chord(48), chord(43), chord(45, true), chord(41), chord(48), chord(43), chord(41), chord(43)],
    melody: [
      'E5 G5 E5 G5 C6 . G5 .', 'B5 . G5 . D5 . G5 .', 'A5 . C6 . E6 . C6 A5', 'A5 . F5 . A5 C6 A5 .',
      'G5 E5 G5 C6 . G5 E5 .', 'D5 G5 B5 D6 . B5 G5 .', 'F5 A5 C6 A5 F5 . A5 .', 'G5 . B5 . D6 . . .',
    ],
  },
  clouds: {
    bpm: 104, lead: 'triangle', leadGain: 0.1, arp: 'sine', hat: true, shimmer: true,
    bars: [chord(41), chord(48), chord(50, true), chord(46), chord(41), chord(48), chord(46), chord(48)],
    melody: [
      'A5 . C6 . F6 . C6 .', 'E6 . G5 . C6 . . .', 'D6 . F6 . A5 . D6 .', 'D6 . F6 . Bb5 . . .',
      'C6 . A5 . F5 . A5 C6', 'G5 . E6 . D6 . C6 .', 'D6 . Bb5 . F6 . D6 .', 'E6 . G6 . C6 . . .',
    ],
  },
  castle: {
    bpm: 94, lead: 'square', leadGain: 0.035, arp: 'triangle', hat: true, shimmer: true,
    bars: [chord(45, true), chord(41), chord(48), chord(43), chord(45, true), chord(41), chord(52), chord(45, true)],
    melody: [
      'A5 . C6 . E6 . C6 .', 'F6 . E6 . C6 . A5 .', 'G5 . C6 . E6 . G6 .', 'D6 . B5 . G5 . . .',
      'C6 . E6 . A6 . E6 .', 'A5 . C6 . F6 . E6 D6', 'E6 . G#5 . B5 . E6 .', 'A5 . . . . . . .',
    ],
  },
  ending: {
    bpm: 108, lead: 'triangle', leadGain: 0.11, arp: 'sine', shimmer: true,
    bars: [chord(48), chord(41), chord(43), chord(48), chord(45, true), chord(41), chord(43), chord(48)],
    melody: [
      'E6 . G6 . C6 . E6 .', 'F6 . A5 . C6 . F6 .', 'D6 . G5 . B5 . D6 .', 'C6 . E6 . G6 . . .',
      'E6 . A5 . C6 . E6 .', 'F6 . A5 . C6 . A5 .', 'D6 . B5 . G5 . B5 D6', 'C6 . . . . . . .',
    ],
  },
};
Object.values(TRACKS).forEach((t) => { t.notes = t.melody.join(' ').split(/\s+/); });

// Set to true to bring the background music back.
const MUSIC_ENABLED = false;


class AudioManagerImpl {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.pending = null;
    this.current = null;
    this.timer = null;
    this.muted = false;
    this.volume = 0.7;
  }

  init() {
    const a = Save.data.audio;
    this.muted = !!a.muted;
    this.volume = a.volume ?? 0.7;
    const unlock = () => this.unlock();
    ['pointerdown', 'touchend', 'keydown', 'click'].forEach((e) => window.addEventListener(e, unlock, { passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else this.ctx.resume().catch(() => {});
    });
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.connect(this.ctx.destination);
        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.value = 0.55;
        this.musicBus.connect(this.master);
        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.value = 0.9;
        this.sfxBus.connect(this.master);
        this.applyVolume();
        const len = this.ctx.sampleRate;
        this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        // (An earlier "silent looping <audio>" trick for the iOS silent switch was removed: a
        // zero-length looping file made Chrome on Windows run out of memory.)
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      this.unlocked = true;
      if (this.pending) { const p = this.pending; this.pending = null; this.playMusic(p); }
    } catch (e) { /* audio unavailable: game remains playable */ }
  }

  applyVolume() {
    if (!this.master) return;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
  }
  setMuted(m) { this.muted = m; Save.setAudio({ muted: m }); this.applyVolume(); }
  toggleMute() { this.setMuted(!this.muted); return this.muted; }
  setVolume(v) { this.volume = Math.max(0, Math.min(1, v)); Save.setAudio({ volume: this.volume }); this.applyVolume(); }

  // ---------------------------------------------------------------- music
  playMusic(name) {
    if (!MUSIC_ENABLED) return; // music switched off for testing; sound effects still work
    if (!this.unlocked || !this.ctx) { this.pending = name; return; }
    if (this.current && this.current.name === name) return;
    this.stopMusic(0.5);
    const tr = TRACKS[name];
    if (!tr) return;
    const bus = this.ctx.createGain();
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(1, this.ctx.currentTime, 0.2);
    bus.connect(this.musicBus);
    const cur = { name, tr, bus, step: 0, next: this.ctx.currentTime + 0.1, src: null };
    this.current = cur;
    // The whole loop is rendered once into a single buffer and looped: one audio node
    // instead of thousands of short-lived oscillators (which exhausted memory on some PCs).
    this.trackBuffer(name).then((buf) => {
      if (this.current !== cur) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.loopStart = 0;
      src.loopEnd = buf.loopLen;
      src.connect(bus);
      src.start();
      cur.src = src;
    }).catch(() => {
      if (this.current !== cur) return; // fallback: live note scheduler
      this.timer = setInterval(() => this.schedule(), 40);
      this.schedule();
    });
  }

  trackBuffer(name) {
    this.buffers = this.buffers || {};
    if (!this.buffers[name]) this.buffers[name] = this.renderTrack(name);
    return this.buffers[name];
  }

  renderTrack(name) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return Promise.reject(new Error('no offline audio'));
    const tr = TRACKS[name];
    const sd = 60 / tr.bpm / 2, loopLen = sd * 64, tail = 0.7, sr = 32000;
    const off = new OAC(1, Math.ceil((loopLen + tail) * sr), sr);
    const real = this.ctx;
    this.ctx = off; // tone()/hat() build their nodes on whichever context is current
    try {
      const bus = off.createGain();
      bus.connect(off.destination);
      for (let s = 0; s < 64; s++) this.playStep({ tr, bus }, s, s * sd, sd);
    } finally { this.ctx = real; }
    return off.startRendering().then((buf) => {
      // fold the ring-out of the last notes back onto the start so the loop is seamless
      const d = buf.getChannelData(0), n = Math.round(loopLen * sr);
      for (let i = 0; i + n < d.length; i++) d[i] += d[n + i];
      buf.loopLen = loopLen;
      return buf;
    });
  }

  stopMusic(fade = 0.4) {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    const c = this.current;
    this.current = null;
    this.pending = null;
    if (c && this.ctx) {
      c.bus.gain.setTargetAtTime(0, this.ctx.currentTime, fade / 3);
      setTimeout(() => {
        try { if (c.src) c.src.stop(); } catch (e) { /* ignore */ }
        try { c.bus.disconnect(); } catch (e) { /* ignore */ }
      }, fade * 1000 + 600);
    }
  }

  schedule() {
    const c = this.current;
    if (!c || !this.ctx) return;
    const stepDur = 60 / c.tr.bpm / 2;
    while (c.next < this.ctx.currentTime + 0.3) {
      this.playStep(c, c.step % 64, c.next, stepDur);
      c.step++;
      c.next += stepDur;
    }
  }

  tone(bus, type, freq, t, dur, gain, attack = 0.01, slideTo = null) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus);
    o.start(t); o.stop(t + dur + 0.05);
  }

  hat(bus, t, gain = 0.03) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 7000;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(bus);
    s.start(t, Math.random() * 0.5); s.stop(t + 0.06);
  }

  playStep(c, s, t, sd) {
    const tr = c.tr, bus = c.bus;
    const bar = Math.floor(s / 8), pos = s % 8;
    const ch = tr.bars[bar];
    // lead
    const tok = tr.notes[s];
    if (tok && tok !== '.') {
      const m = midi(tok);
      if (m) {
        let len = 1;
        while (len < 4 && tr.notes[(s + len) % 64] === '.') len++;
        const dur = sd * len * 0.92;
        this.tone(bus, tr.lead, hz(m), t, dur, tr.leadGain, 0.012);
        if (tr.shimmer) this.tone(bus, 'sine', hz(m + 12), t + 0.01, dur * 0.7, tr.leadGain * 0.35, 0.01);
      }
    }
    // bass
    if (pos === 0 || pos === 4) this.tone(bus, 'triangle', hz(ch.root - 12 + 12), t, sd * 3.6, 0.13, 0.015);
    else if (pos === 2 || pos === 6) this.tone(bus, 'triangle', hz(ch.root + 7), t, sd * 1.6, 0.07, 0.015);
    // arpeggio
    if (pos % 2 === 0 || tr.arp === 'sine') {
      const tone = ch.tones[(pos >> 1) % 4] + 12;
      this.tone(bus, tr.arp, hz(ch.root + tone), t, sd * 1.4, 0.035, 0.005);
    }
    if (tr.hat && pos % 2 === 1) this.hat(bus, t, 0.022);
  }

  // ------------------------------------------------------------------ sfx
  sfx(name) {
    if (!this.ctx || !this.unlocked || this.muted) return;
    const t = this.ctx.currentTime;
    const b = this.sfxBus;
    const T = (type, f, dt, dur, g, slide) => this.tone(b, type, f, t + dt, dur, g, 0.005, slide);
    switch (name) {
      case 'jump': T('square', 330, 0, 0.16, 0.1, 700); break;
      case 'land': T('sine', 140, 0, 0.08, 0.12, 70); break;
      case 'star': T('square', hz(81), 0, 0.09, 0.08); T('square', hz(88), 0.07, 0.22, 0.08); T('sine', hz(93), 0.07, 0.3, 0.05); break;
      case 'flower': T('sine', hz(84), 0, 0.12, 0.12); T('sine', hz(91), 0.08, 0.2, 0.1); break;
      case 'heart': [72, 76, 79, 84].forEach((m, i) => T('triangle', hz(m), i * 0.07, 0.2, 0.14)); break;
      case 'secret': [76, 83, 88, 91, 95].forEach((m, i) => T('sine', hz(m), i * 0.08, 0.35, 0.1)); break;
      case 'hurt': T('sawtooth', 380, 0, 0.3, 0.1, 90); T('square', 200, 0.05, 0.25, 0.06, 60); break;
      case 'stomp': T('square', 420, 0, 0.1, 0.1, 160); T('sine', 800, 0.04, 0.1, 0.06, 1200); break;
      case 'spring': T('sine', 200, 0, 0.3, 0.16, 900); break;
      case 'checkpoint': [72, 76, 79, 84, 88].forEach((m, i) => T('triangle', hz(m), i * 0.09, 0.4, 0.12)); break;
      case 'respawn': T('sine', 300, 0, 0.35, 0.1, 700); break;
      case 'complete': [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => { T('square', hz(m), i * 0.12, 0.3, 0.06); T('triangle', hz(m - 12), i * 0.12, 0.3, 0.1); }); break;
      case 'click': T('square', 660, 0, 0.05, 0.06); break;
      case 'back': T('square', 440, 0, 0.06, 0.06, 330); break;
      case 'firework': {
        const s = this.ctx.createBufferSource(); s.buffer = this.noise;
        const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(3500, t + 0.4); f.Q.value = 1.2;
        const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
        s.connect(f); f.connect(g); g.connect(b); s.start(t, Math.random() * 0.3); s.stop(t + 0.65);
        T('sine', 90, 0, 0.3, 0.2, 40);
        for (let i = 0; i < 4; i++) T('sine', hz(90 + Math.floor(Math.random() * 12)), 0.1 + i * 0.05, 0.25, 0.04);
        break;
      }
      default: break;
    }
  }
}

export const Audio = new AudioManagerImpl();
