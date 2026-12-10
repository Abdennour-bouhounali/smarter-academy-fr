/**
 * Game sound of the worlds (3D, the island, the great zoom, the gallery, the slab yard): recorded effects through the
 * sound service (SOUND.md), the counting notes played by the browser, and the shared lesson track.
 * Nothing sounds before the first user gesture (`unlock()` is called from the « start » button).
 */
import { audioContext, bufferOf, claimMusic, fxBus, preload } from '../../../../sound/service';

/** The world's share of the lesson track (the service sets the rest). */
const MUSIC_LEVEL = 0.4;
let owners = 0;

const NOTE = (semi) => 220 * 2 ** (semi / 12);
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
/** A count that is heard: one step of the scale every two steps of the count, from `base` semitones up. */
const CLIMB = (p, base) => NOTE(PENTA[(p >> 1) % PENTA.length] + 12 * Math.floor((p >> 1) / PENTA.length) + base);

/**
 * RECORDED effects. The sounds of MATERIALS are real recordings, CC0 (public/sounds/world/SOURCES.md, 2026-12-07); since
 * 2026-12-10 the SIGNALS are too — right, wrong, a gate, a key, a star, the finale are the shared interface set
 * (`fx/`, SOUND.md §3), so a right answer sounds the same in a 3D world, a 2D world, the deck and the games. `src` is the
 * file under public/sounds/ (default `world/<name>`); `g` the gain; `layer`: the recording plays UNDER the synthesised
 * note (a plank keeps its climbing pitch: the count is still heard); `rate(p)`: a pitch that follows a count. The
 * counting notes (`sweep`, `spark`, the plank's note) stay played by the browser: they are an instrument of the count,
 * like the lab's (owner, 2026-12-10). A recording not decoded yet, or that fails, falls back on the synth below.
 */
const RECORDED = {
  jump: { g: 0.55 },
  wind: { g: 0.8 },
  hit: { g: 0.7 },
  crumble: { g: 0.9 },
  paper: { g: 0.7 },
  pick: { g: 0.45 },
  plank: { g: 0.3, layer: true },
  success: { g: 0.5, src: 'fx/right' },
  fail: { g: 0.5, src: 'fx/wrong' },
  gate: { g: 0.45, src: 'fx/open' },
  key: { g: 0.55, src: 'fx/level' },
  finale: { g: 0.6, src: 'fx/medal' },
  crystal: { g: 0.45, src: 'fx/reward' },
  star: { g: 0.45, src: 'fx/reward', rate: (p) => 2 ** (Math.min(12, 4 * p) / 12) },
  ui: { g: 0.35, src: 'fx/press' },
  lane: { g: 0.25, src: 'ligne-express/whoosh', rate: () => 1.6 },
  fall: { g: 0.6, src: 'world/wind', rate: () => 0.8 },
};
const pathOf = (name) => RECORDED[name]?.src ?? `world/${name}`;

export class GameAudio {
  constructor() {
    owners += 1;
    this.owner = `game-world-${owners}`;
    this.ctx = null;
    this.enabled = true;
    this.musicOn = false;
    this.timer = null;
    this.step = 0;
  }

  /** THE page's context (the sound service's); this world's mix goes into the service's effects bus. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const ctx = audioContext();
    if (!ctx) return;
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.enabled ? 0.9 : 0;
    this.master.connect(fxBus());
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = 0.5;
    this.sfxGain.connect(this.master);
    preload(Object.keys(RECORDED).map(pathOf));
  }

  /** One recording, with a small change of speed each time so a repeated sound never sounds copied. */
  sample(buf, g, spread = 0.06, rate = 1) {
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * spread);
    const v = this.ctx.createGain();
    v.gain.value = g;
    src.connect(v);
    v.connect(this.sfxGain);
    src.start(now);
  }

  /** The paper mode: an exam has no music. The effects stay (a right answer still chimes). */
  setMusic(on) {
    this.musicWanted = on;
    this.claim?.level(on ? MUSIC_LEVEL : 0);
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(on ? 0.9 : 0, this.ctx.currentTime, 0.05);
  }

  tone({ f = 440, t = 0, d = 0.2, type = 'sine', g = 0.5, slide = 0, out = null, attack = 0.005 }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + t;
    const o = this.ctx.createOscillator();
    const v = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, now);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), now + d);
    v.gain.setValueAtTime(0.0001, now);
    v.gain.exponentialRampToValueAtTime(g, now + attack);
    v.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(v);
    v.connect(out ?? this.sfxGain);
    o.start(now);
    o.stop(now + d + 0.05);
  }

  noise({ t = 0, d = 0.3, g = 0.3, from = 2000, to = 300 }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + t;
    const len = Math.floor(this.ctx.sampleRate * d);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.Q.value = 0.8;
    filt.frequency.setValueAtTime(from, now);
    filt.frequency.exponentialRampToValueAtTime(to, now + d);
    const v = this.ctx.createGain();
    v.gain.setValueAtTime(g, now);
    v.gain.exponentialRampToValueAtTime(0.0001, now + d);
    src.connect(filt);
    filt.connect(v);
    v.connect(this.sfxGain);
    src.start(now);
  }

  play(name, p = 0) {
    if (!this.ctx || !this.enabled) return;
    const rec = RECORDED[name];
    const buf = rec && bufferOf(pathOf(name));
    if (buf) {
      try {
        this.sample(buf, rec.g, 0.06, rec.rate?.(p) ?? 1);
        if (!rec.layer) return;
      } catch {
        /* a sound never breaks the game: fall back to the synth below */
      }
    }
    switch (name) {
      case 'plank':
        this.tone({
          f: NOTE(PENTA[p % PENTA.length] + 12 * Math.floor(p / PENTA.length) + 3),
          d: 0.16,
          type: 'triangle',
          g: 0.5,
        });
        if (!buf) this.noise({ d: 0.05, g: 0.12, from: 3000, to: 900 }); // the recorded knock replaces the click
        break;
      case 'success':
        [0, 4, 7, 12, 16].forEach((s, i) =>
          this.tone({ f: NOTE(s + 12), t: i * 0.09, d: 0.5, type: 'triangle', g: 0.4 }),
        );
        break;
      case 'fail':
        this.tone({ f: 220, d: 0.35, type: 'sawtooth', g: 0.18, slide: 0.55 });
        this.tone({ f: 165, t: 0.12, d: 0.4, type: 'sawtooth', g: 0.14, slide: 0.6 });
        break;
      case 'crumble':
        this.noise({ d: 0.7, g: 0.35, from: 900, to: 120 });
        break;
      case 'pick':
        this.tone({ f: 660, d: 0.09, type: 'square', g: 0.15 });
        this.tone({ f: 990, t: 0.07, d: 0.12, type: 'square', g: 0.15 });
        break;
      case 'jump':
        this.tone({ f: 300, d: 0.18, type: 'sine', g: 0.3, slide: 2.2 });
        break;
      case 'fall':
        this.tone({ f: 700, d: 0.8, type: 'sine', g: 0.3, slide: 0.15 });
        break;
      case 'crystal':
        this.tone({ f: 1320, d: 0.12, type: 'sine', g: 0.3 });
        this.tone({ f: 1760, t: 0.06, d: 0.22, type: 'sine', g: 0.25 });
        break;
      case 'gate':
        this.tone({ f: 880, d: 0.1, type: 'triangle', g: 0.35 });
        this.tone({ f: 1320, t: 0.08, d: 0.25, type: 'triangle', g: 0.35 });
        break;
      case 'hit':
        this.tone({ f: 140, d: 0.3, type: 'square', g: 0.3, slide: 0.5 });
        this.noise({ d: 0.25, g: 0.3, from: 600, to: 100 });
        break;
      case 'key':
        [0, 7, 12, 16, 19, 24].forEach((s, i) =>
          this.tone({ f: NOTE(s + 12), t: i * 0.11, d: 0.7, type: 'sine', g: 0.35 }),
        );
        break;
      case 'star':
        this.tone({ f: NOTE(24 + 4 * p), d: 0.35, type: 'triangle', g: 0.35 });
        break;
      case 'ui':
        this.tone({ f: 520, d: 0.06, type: 'sine', g: 0.2 });
        break;
      case 'wind':
        this.noise({ d: 1.8, g: 0.5, from: 300, to: 1800 });
        break;
      case 'paper':
        this.noise({ d: 0.35, g: 0.18, from: 5000, to: 1800 });
        break;
      // a chart that fills by itself: `sweep` is one step of the count (it climbs with p), `spark` a cell that lights in it
      case 'sweep':
        this.tone({ f: CLIMB(p, 12), d: 0.07, type: 'sine', g: 0.12 });
        break;
      case 'spark':
        this.tone({ f: CLIMB(p, 24), t: 0.02, d: 0.16, type: 'triangle', g: 0.16 });
        break;
      case 'lane':
        this.tone({ f: 500, d: 0.07, type: 'sine', g: 0.15, slide: 1.4 });
        break;
      case 'finale':
        [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((s, i) =>
          this.tone({ f: NOTE(s + 12), t: i * 0.16, d: 0.9, type: 'triangle', g: 0.4 }),
        );
        break;
      default:
        break;
    }
  }

  /**
   * THE MUSIC is the shared lesson track (« Quiet Study Groove », music/SOURCES.md; owner, 2026-12-10: « it must play in
   * ALL lessons »), claimed from the sound service while the world plays — the loop generated here in code until
   * 2026-12-10 is gone (a designed sound is a recording). `mood` and `fast` are kept as fields the worlds still set.
   */
  startMusic() {
    if (this.musicOn) return;
    this.musicOn = true;
    this.mood = 0;
    this.fast = false;
    this.claim = claimMusic(this.owner, { track: 'lesson', level: this.musicWanted === false ? 0 : MUSIC_LEVEL });
  }

  stopMusic() {
    this.musicOn = false;
    this.claim?.release();
    this.claim = null;
  }

  /** The music claim is released; the page's context is the service's and stays open. */
  dispose() {
    this.stopMusic();
    try {
      this.master?.disconnect();
    } catch {
      /* already gone */
    }
    this.ctx = null;
  }
}
