/**
 * KIT2D — THE SOUND OF A FLAT WORLD (GAME_WORLD.md §0 A13, « kit2d »): one audio context, synthesised tones, RECORDED
 * effects with a synthesised fallback, and the MUSIC with its levels. Born in « Ligne Express » (owner, 2026-12-07:
 * « integrate real sounds effect into the lesson and a real music »); its sound folder is a PARAMETER — each world keeps
 * its own (`public/sounds/<folder>/<name>.mp3`, its SOURCES.md beside them; Ligne Express: `ligne-express`).
 *
 *   const A = createAudio({
 *     folder: 'ma-fete',                       // public/sounds/ma-fete/
 *     recorded: { tap: { g: 0.3, spread: 0.05 }, … },   // the recordings: gain, speed jitter (a repeat never sounds copied)
 *     music: 'music',                          // its file name in the folder, or null (no music)
 *     levels: { road: 0.48, place: 0.2, duck: 0.1, talking: 0.05 },
 *     on: () => soundOn, musicOn: () => save.music, silent: () => labOpen,
 *   });
 *   A.context()            the service's one AudioContext (the voice needs it even with effects off); `A.ac` the current one
 *   A.tone(f, d, type, v, when, slide)   a synthesised tone;  A.powder(d, cutoff, v)  a dry puff of noise
 *   A.play(name, synth, rate)            a recording — `synth()` answers until it is decoded, or if it never loads
 *   A.music.start() / stop() / place(on) / duck(on) / fade(tc) / level()   — `talking` is set by the voice (`voice.js`)
 *   A.gesture()  his first click or key: the browser lets the sound start;  A.mayPlay()
 *   A.close()    on dispose
 * The music plays from the title card to the end, on a loop: full on the road, DOWN in a place (`place(true)`), lower
 * still under a window or a copy (`duck(true)`), very low while Zéro speaks (`talking`), silent while the lab is open
 * (`silent()`); 🎵 off FADES it, never cuts it. Before his first gesture the browser keeps it silent.
 *
 * SINCE 2026-12-10 everything goes through THE SOUND SERVICE (`src/sound/service.js`, docs/architecture/SOUND.md): its
 * one audio context and effects bus, its switches (🔊 = the student's effects switch, 🎵 his music switch, 🗣 his voice
 * switch — the same values everywhere), and its music: `music` is a TRACK of the service (`'lesson'` = « Quiet Study
 * Groove », the default, owner 2026-12-10: « it must play in ALL lessons »), claimed while the world is on screen; the
 * levels below are this claim's level. A recording's file is `<folder>/<name>.mp3`, or `src` (a path under
 * public/sounds/, e.g. `'fx/press'`): a world with no effects of its own plays the shared ones.
 */

import {
  audioContext,
  bufferOf,
  claimMusic,
  fxBus,
  decodeWith,
  hasGesture,
  preload,
  soundPrefs,
  voiceBus,
} from '../../../../sound/service';

const BASE = () => import.meta.env?.BASE_URL ?? '/';

/** The URL of a sound of a world's folder. */
export const soundUrl = (folder, name) => `${BASE()}sounds/${folder}/${name}.mp3`;

export const MUSIC_LEVELS = { road: 0.48, place: 0.2, duck: 0.1, talking: 0.05 };

let owners = 0;

export function createAudio({
  folder,
  recorded = {},
  music: musicName = 'lesson',
  levels = MUSIC_LEVELS,
  on = () => true,
  musicOn = () => true,
  silent = () => false,
} = {}) {
  const owner = `world-${(owners += 1)}`;
  const pathOf = (name) => recorded[name]?.src ?? `${folder}/${name}`;
  const fxOn = () => on() && soundPrefs().fx;
  /** THE page's context (the service's) — the voice plays on it even while the effects are off. */
  const context = () => audioContext();
  /** The context for an EFFECT: null while the effects are off. */
  const fxContext = () => (fxOn() ? audioContext() : null);
  const out = () => fxBus();
  let loaded = false;
  const decodeAll = () => {
    if (loaded) return;
    loaded = true;
    preload(Object.keys(recorded).map(pathOf));
  };
  const tone = (f, d = 0.12, type = 'sine', v = 0.08, when = 0, slide = 0) => {
    const a = fxContext();
    if (!a) return;
    const t = a.currentTime + when;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(out());
    o.start(t);
    o.stop(t + d + 0.02);
  };
  /** A dry puff: a short burst of noise, muffled, that falls off fast (flour, sand, a soft landing). */
  const powder = (d = 0.2, cutoff = 1500, v = 0.1) => {
    const a = fxContext();
    if (!a) return;
    const n = Math.floor(a.sampleRate * d);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < n; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const src = a.createBufferSource();
    src.buffer = buf;
    const low = a.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = cutoff;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, a.currentTime);
    g.gain.exponentialRampToValueAtTime(v, a.currentTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d);
    src.connect(low).connect(g).connect(out());
    src.start();
  };
  const decode = (a) => decodeWith(a);
  /** The decoded recordings, by name (what a walk reads). */
  const buffers = new Proxy(
    {},
    {
      get: (_, name) => (typeof name === 'string' && name in recorded ? bufferOf(pathOf(name)) : undefined),
      ownKeys: () => Object.keys(recorded).filter((name) => bufferOf(pathOf(name))),
      getOwnPropertyDescriptor: (_, name) =>
        name in recorded && bufferOf(pathOf(name)) ? { enumerable: true, configurable: true } : undefined,
    },
  );
  /**
   * One recording, a little faster or slower each time so a repeated sound never sounds copied. `synth` answers only
   * while the file is not decoded or if it failed: the safety net, never the designed sound.
   */
  const play = (name, synth, rate = 1) => {
    const a = fxContext();
    if (!a) return;
    decodeAll();
    const buf = bufferOf(pathOf(name));
    if (!buf) {
      synth?.();
      return;
    }
    try {
      const src = a.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * (rate === 1 ? (recorded[name]?.spread ?? 0) : 0));
      const g = a.createGain();
      g.gain.value = recorded[name]?.g ?? 0.4;
      src.connect(g).connect(out());
      src.start();
      if (import.meta.env?.DEV) (window.__soundLog ??= []).push(pathOf(name));
    } catch {
      synth?.();
    }
  };

  /** The browser lets sound start only after a gesture on the page: a click that opened the lesson counts. */
  let gestured = false;
  const mayPlay = () => gestured || hasGesture() || Boolean(globalThis.navigator?.userActivation?.hasBeenActive);
  const music = {
    claim: null,
    wanted: false,
    ducked: false,
    inPlace: false,
    talking: false,
    /** The claim while the world wants its music (a walk reads it as « the music is on »). */
    get nodes() {
      return this.claim;
    },
    /** This world's share of its track: 0 while 🎵 is off or the lab is open (the service also applies his switch). */
    level() {
      if (!musicOn() || silent()) return 0;
      if (this.talking) return levels.talking;
      if (this.ducked) return levels.duck;
      return this.inPlace ? levels.place : levels.road;
    },
    place(isIn) {
      if (isIn === this.inPlace) return;
      this.inPlace = isIn;
      this.fade();
    },
    start() {
      this.wanted = true;
      if (!musicName) return;
      if (this.claim) {
        this.fade();
        return;
      }
      this.claim = claimMusic(owner, { track: musicName, level: this.level() });
    },
    ready() {
      if (this.wanted) this.start();
    },
    fade() {
      this.claim?.level(this.level());
    },
    duck(isOn) {
      if (isOn === this.ducked) return;
      this.ducked = isOn;
      this.fade();
    },
    stop() {
      this.wanted = false;
      this.claim?.release();
      this.claim = null;
    },
  };
  return {
    context,
    get ac() {
      return context();
    },
    /** Where Zéro's voice plays: the service's voice bus (the page's speakers when there is none). */
    voiceOut: (a) => voiceBus() ?? a.destination,
    tone,
    powder,
    play,
    decode,
    buffers,
    music,
    mayPlay,
    get gestured() {
      return gestured || hasGesture();
    },
    gesture() {
      gestured = true;
    },
    /** On dispose: the music claim is released; the page's context is the service's and stays open. */
    close() {
      music.stop();
    },
  };
}
