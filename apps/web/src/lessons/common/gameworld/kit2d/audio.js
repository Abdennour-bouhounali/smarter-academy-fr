/**
 * KIT2D — THE SOUND OF A FLAT WORLD (GAME_WORLD.md §0 A13, « kit2d »): one audio context, synthesised tones, RECORDED
 * effects with a synthesised fallback, and the MUSIC with its levels. Born in « Ligne Express » (owner, 2026-12-07:
 * « integrate real sounds effect into the lesson and a real music »); its sound folder is a PARAMETER — each world keeps
 * its own (`public/sounds/<folder>/<name>.mp3`, its CREDITS.md beside them; Ligne Express: `ligne-express`).
 *
 *   const A = createAudio({
 *     folder: 'ma-fete',                       // public/sounds/ma-fete/
 *     recorded: { tap: { g: 0.3, spread: 0.05 }, … },   // the recordings: gain, speed jitter (a repeat never sounds copied)
 *     music: 'music',                          // its file name in the folder, or null (no music)
 *     levels: { road: 0.48, place: 0.2, duck: 0.1, talking: 0.05 },
 *     on: () => soundOn, musicOn: () => save.music, silent: () => labOpen,
 *   });
 *   A.context()            the AudioContext (null while the sound is off); `A.ac` the current one
 *   A.tone(f, d, type, v, when, slide)   a synthesised tone;  A.powder(d, cutoff, v)  a dry puff of noise
 *   A.play(name, synth, rate)            a recording — `synth()` answers until it is decoded, or if it never loads
 *   A.music.start() / stop() / place(on) / duck(on) / fade(tc) / level()   — `talking` is set by the voice (`voice.js`)
 *   A.gesture()  his first click or key: the browser lets the sound start;  A.mayPlay()
 *   A.close()    on dispose
 * The music plays from the title card to the end, on a loop: full on the road, DOWN in a place (`place(true)`), lower
 * still under a window or a copy (`duck(true)`), very low while Zéro speaks (`talking`), silent while the lab is open
 * (`silent()`); 🎵 off FADES it, never cuts it. Before his first gesture the browser keeps it silent.
 */

/** Each file is fetched once per page; each audio context decodes its own copy. */
const fetched = {};
const fetchSound = (url) =>
  (fetched[url] ??= fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))));

const BASE = () => import.meta.env?.BASE_URL ?? '/';

/** The URL of a sound of a world's folder. */
export const soundUrl = (folder, name) => `${BASE()}sounds/${folder}/${name}.mp3`;

export const MUSIC_LEVELS = { road: 0.48, place: 0.2, duck: 0.1, talking: 0.05 };

export function createAudio({
  folder,
  recorded = {},
  music: musicName = 'music',
  levels = MUSIC_LEVELS,
  on = () => true,
  musicOn = () => true,
  silent = () => false,
} = {}) {
  let ac = null;
  const context = () => {
    if (!on()) return null;
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch {
      ac = null;
    }
    return ac;
  };
  const tone = (f, d = 0.12, type = 'sine', v = 0.08, when = 0, slide = 0) => {
    const a = context();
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
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  };
  /** A dry puff: a short burst of noise, muffled, that falls off fast (flour, sand, a soft landing). */
  const powder = (d = 0.2, cutoff = 1500, v = 0.1) => {
    const a = context();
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
    src.connect(low).connect(g).connect(a.destination);
    src.start();
  };
  /**
   * Decode with the callbacks (old Safari has no promise form) — and catch the promise Chrome returns all the same: it
   * rejects too, and unhandled it is a page error (« Unable to decode audio data »).
   */
  const decode = (a) => (data) =>
    new Promise((ok, ko) => {
      const p = a.decodeAudioData(data, ok, ko);
      p?.catch?.(() => {});
    });
  const buffers = {};
  let decoding = null;
  const decodeAll = (a) => {
    if (decoding === a) return;
    decoding = a;
    [...Object.keys(recorded), ...(musicName ? [musicName] : [])].forEach((name) =>
      fetchSound(soundUrl(folder, name))
        .then((data) => decode(a)(data.slice(0))) // slice: decoding detaches
        .then((buf) => {
          if (ac !== a) return;
          buffers[name] = buf;
          if (name === musicName) music.ready();
        })
        .catch(() => {}),
    );
  };
  /** One recording, a little faster or slower each time so a repeated sound never sounds copied. */
  const play = (name, synth, rate = 1) => {
    const a = context();
    if (!a) return;
    decodeAll(a);
    const buf = buffers[name];
    if (!buf) {
      synth();
      return;
    }
    try {
      const src = a.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * (rate === 1 ? (recorded[name]?.spread ?? 0) : 0));
      const g = a.createGain();
      g.gain.value = recorded[name]?.g ?? 0.4;
      src.connect(g).connect(a.destination);
      src.start();
    } catch {
      synth();
    }
  };

  /** The browser lets sound start only after a gesture on the page: a click that opened the lesson counts. */
  let gestured = false;
  const mayPlay = () => gestured || Boolean(globalThis.navigator?.userActivation?.hasBeenActive);
  const music = {
    nodes: null,
    wanted: false,
    ducked: false,
    inPlace: false,
    talking: false,
    level() {
      if (!on() || !musicOn() || silent()) return 0.0001;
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
      // already playing (turned back on with 🎵 or 🔊): bring its level back — it was faded, never stopped
      if (this.nodes) {
        this.fade(0.12);
        return;
      }
      if (!musicName || !on() || !musicOn() || !mayPlay()) return;
      const a = context();
      if (!a) return;
      decodeAll(a);
      if (!buffers[musicName]) return; // `ready()` starts it
      try {
        const out = a.createGain();
        out.gain.value = 0.0001;
        out.connect(a.destination);
        const src = a.createBufferSource();
        src.buffer = buffers[musicName];
        src.loop = true;
        src.connect(out);
        src.start();
        this.nodes = { a, out, src };
        this.fade();
      } catch {
        this.nodes = null;
      }
    },
    ready() {
      if (this.wanted) this.start();
    },
    /** `tc`: how fast (the time constant, s) — slow between scenes, quick when he presses 🎵 / 🔊. */
    fade(tc = 0.4) {
      if (!this.nodes) return;
      const { out, a } = this.nodes;
      out.gain.cancelScheduledValues(a.currentTime);
      out.gain.setValueAtTime(out.gain.value, a.currentTime);
      out.gain.setTargetAtTime(this.level(), a.currentTime, tc);
    },
    duck(isOn) {
      if (isOn === this.ducked) return;
      this.ducked = isOn;
      this.fade();
    },
    stop() {
      this.wanted = false;
      if (!this.nodes) return;
      const { a, out, src } = this.nodes;
      this.nodes = null;
      try {
        out.gain.setTargetAtTime(0.0001, a.currentTime, 0.25);
        src.stop(a.currentTime + 1.2);
      } catch {
        /* the context is already closed */
      }
    },
  };
  return {
    context,
    get ac() {
      return ac;
    },
    tone,
    powder,
    play,
    decode,
    buffers,
    music,
    mayPlay,
    get gestured() {
      return gestured;
    },
    gesture() {
      gestured = true;
    },
    close() {
      music.stop();
      try {
        ac?.close();
      } catch {
        /* already closed */
      }
    },
  };
}
