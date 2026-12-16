/**
 * THE SOUND SERVICE — one place owns the audio context, the three switches and the music of the whole student space
 * (docs/architecture/SOUND.md). Lessons, worlds, the hub, the deck, the lab and the games all go through it.
 *
 *   soundPrefs() / setSoundPrefs(patch) / subscribeSound(fn)   the student's choices (`prefs.js`)
 *   audioContext()        THE AudioContext of the page (null where there is none); `fxBus()` its effects' gain — silent
 *                         while the effects are off; `voiceBus()` the voice's
 *   playSound(path, o)    a recording of public/sounds/<path>.mp3 on the effects bus; `fx(name)` one of the shared set
 *                         `fx/` (press, place, open, close, card, right, wrong, level, reward, medal)
 *   claimMusic(owner, { track, place, level })  → { level(v), release() }: the music is a STACK — the last claim plays,
 *                         the others wait and come back where they were (the hub's loop under a lesson, a game). `track`
 *                         'lesson' | null (null = silence: the brevet blanc sitting)
 *   say(url, { place })   Zéro outside lessons: one clip at a time, the music lowered under it; resolves at its end
 *   prepareVoice(urls, { place })   the clips `say` will play are downloaded now, together; resolves when the first can play
 *   holdMusic(ms)         the music's file is not asked for yet (Zéro's first clip goes first) → its release; `ms` at most
 *   duck(on)              the music lowered while a voice speaks (a lesson's voice tells it through its claim's level)
 *   lowerMusic(on)        the music in the background while a lesson LOADS (sound/loadingRide.js) — whatever claim is on
 *                         top, so a lesson that claims its music before its world is built is lowered too
 *
 * The browser plays nothing before the student's first gesture: the service listens for it ONCE for the whole page, and
 * the first click starts what should be playing. Every call is safe without a browser, without a file, without a
 * context: a sound never breaks a page.
 */
import { getCurrentUserId } from '../utils/authUserId';
import { scopedStorage, storage } from '../utils/storage';
import * as P from './prefs';
import { soundFile, soundUrl } from './soundUrl';

export { soundFile, soundUrl };

/**
 * The music (music/SOURCES.md): ONE track, « Quiet Study Groove », in the student's space AND in the lessons and games
 * (founder, 2026-12-10, on Ligne Express: « use the music used here, not the one i am hearing now in the welcome
 * page »). One player: going from the hub into a lesson changes its level, never restarts it.
 */
const TRACKS = { lesson: 'music/lesson' };
const TRACK_LEVEL = { lesson: 0.85 };
/** Under Zéro's voice outside lessons the music drops to this share of its level. */
export const DUCK = 0.25;
/** While a lesson loads the music steps back to this share of its level, under the ride (founder, 2026-12-10). */
export const LOWERED = 0.3;
/** The shared interface effects (fx/SOURCES.md) and their gain. */
const FX = { press: 0.35, place: 0.4, open: 0.4, close: 0.4, card: 0.45, right: 0.45, wrong: 0.5, level: 0.5, reward: 0.4, medal: 0.45 };

// ───────────────────────── the choices ─────────────────────────
let prefs = null;
let prefsOf = null;
const subs = new Set();
export function soundPrefs() {
  const uid = getCurrentUserId() ?? 'anon';
  if (!prefs || prefsOf !== uid) {
    prefs = P.load(scopedStorage, storage);
    prefsOf = uid;
  }
  return prefs;
}
export function setSoundPrefs(patch) {
  prefs = P.apply(soundPrefs(), patch);
  P.save(scopedStorage, storage, prefs);
  if (fxGain && ac) fxGain.gain.setTargetAtTime(prefs.fx ? 1 : 0, ac.currentTime, 0.03);
  if (!P.voiceIn(prefs, voicePlace)) stopVoice();
  updateMusic();
  subs.forEach((fn) => fn(prefs));
}
export const subscribeSound = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};

// ───────────────────────── the context, the buses ─────────────────────────
let ac = null;
let fxGain = null;
let voiceGain = null;
export function audioContext() {
  if (typeof window === 'undefined') return null;
  if (ac && ac.state !== 'closed') {
    if (ac.state === 'suspended' && gestured) ac.resume().catch(() => {});
    return ac;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    fxGain = ac.createGain();
    fxGain.gain.value = soundPrefs().fx ? 1 : 0;
    fxGain.connect(ac.destination);
    voiceGain = ac.createGain();
    voiceGain.connect(ac.destination);
    Object.keys(buffers).forEach((k) => delete buffers[k]); // a new context decodes its own copies
  } catch {
    ac = null;
  }
  return ac;
}
export const fxBus = () => (audioContext() ? fxGain : null);
export const voiceBus = () => (audioContext() ? voiceGain : null);

// ───────────────────────── recordings ─────────────────────────
const fetched = {};
const buffers = {};
const fetchSound = (path) =>
  (fetched[path] ??= fetch(soundUrl(path)).then((r) =>
    r.ok && !/html/.test(r.headers.get('content-type') ?? '') ? r.arrayBuffer() : Promise.reject(new Error(r.status)),
  ));
/** Decode with the callbacks (old Safari) and swallow the promise Chrome returns too. */
export const decodeWith = (a) => (data) =>
  new Promise((ok, ko) => {
    const p = a.decodeAudioData(data, ok, ko);
    p?.catch?.(() => {});
  });
/** Starts loading recordings so the first play is not silent. */
export function preload(paths) {
  const a = audioContext();
  if (!a) return;
  paths.forEach((path) => {
    if (buffers[path]) return;
    buffers[path] = fetchSound(path)
      .then((data) => decodeWith(a)(data.slice(0)))
      .then((buf) => {
        if (ac === a) buffers[path] = buf;
        return buf;
      })
      .catch(() => {
        delete buffers[path];
        delete fetched[path];
      });
  });
}
/** The decoded buffer of a recording, or null while it loads (it starts loading). */
export function bufferOf(path) {
  const b = buffers[path];
  if (b && !(b instanceof Promise)) return b;
  if (!b) preload([path]);
  return null;
}

/**
 * One recording on the effects bus. `fallback`: the safety net when the file is not decoded yet or failed — never the
 * designed sound. `out`: another node (a world's own sub-mix). Returns true when the recording played.
 */
export function playSound(path, { gain = 0.45, rate = 1, spread = 0, fallback = null, out = null, when = 0 } = {}) {
  if (!soundPrefs().fx) return false;
  const a = audioContext();
  if (!a) return false;
  const buf = bufferOf(path);
  if (!buf) {
    fallback?.();
    return false;
  }
  try {
    const src = a.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * spread);
    const g = a.createGain();
    g.gain.value = gain;
    src.connect(g).connect(out ?? fxGain);
    src.start(a.currentTime + when);
    if (import.meta.env?.DEV && typeof window !== 'undefined') (window.__soundLog ??= []).push(path); // the walks listen
    return true;
  } catch {
    fallback?.();
    return false;
  }
}
/** One of the shared interface effects — the same gesture sounds the same everywhere. */
export const fx = (name, o = {}) => playSound(`fx/${name}`, { gain: FX[name] ?? 0.4, spread: 0.03, ...o });

// ───────────────────────── the music ─────────────────────────
const claims = [];
const players = {};
let ducked = false;
let lowered = false;
let fader = null;
/** Made by the browser's `Audio`; a test passes its own (`__setMediaFactory`). */
let makeMedia = (src) => {
  if (typeof Audio === 'undefined') return null;
  const m = new Audio();
  m.src = src;
  m.loop = true;
  m.preload = 'auto';
  m.volume = 0;
  return m;
};
export const __setMediaFactory = (f) => {
  makeMedia = f;
};

const topClaim = () => claims[claims.length - 1] ?? null;
/** How loud a track should be now (0..1): only the top claim's track plays. PURE given the state. */
export function musicTarget(track) {
  const c = topClaim();
  if (!c || c.track !== track) return 0;
  if (!P.musicIn(soundPrefs(), c.place)) return 0;
  return (TRACK_LEVEL[track] ?? 1) * c.level * (ducked ? DUCK : 1) * (lowered ? LOWERED : 1);
}
function player(track) {
  if (!players[track]) {
    const media = makeMedia(soundUrl(TRACKS[track] ?? track));
    if (!media) return null;
    players[track] = { media, vol: 0 };
  }
  return players[track];
}
function tick() {
  let moving = false;
  for (const [track, p] of Object.entries(players)) {
    const goal = musicTarget(track);
    const step = goal > p.vol ? 0.06 : 0.1;
    p.vol = Math.abs(goal - p.vol) <= step ? goal : p.vol + Math.sign(goal - p.vol) * step;
    try {
      p.media.volume = Math.max(0, Math.min(1, p.vol));
    } catch {
      /* a media that refuses a volume */
    }
    if (goal > 0 && p.media.paused && gestured) {
      const r = p.media.play?.();
      r?.catch?.(() => {}); // refused (no gesture yet, a file missing): the next gesture tries again
    }
    if (goal === 0 && p.vol === 0 && !p.media.paused) p.media.pause(); // paused, never rewound: it comes back where it was
    if (p.vol !== goal) moving = true;
  }
  if (!moving) {
    clearInterval(fader);
    fader = null;
  }
}
/**
 * THE VOICE GOES FIRST (docs/architecture/SOUND.md §10): the music's file (2 MB) is not asked for while a page downloads
 * Zéro's first clip. A track already loaded goes on playing. Returns the release; `ms` at most, whatever happens.
 */
const MUSIC_HOLD = 2500;
let holds = new Set();
export function holdMusic(ms = MUSIC_HOLD) {
  const hold = {};
  holds.add(hold);
  const release = () => {
    clearTimeout(timer);
    if (holds.delete(hold)) updateMusic();
  };
  const timer = setTimeout(release, ms);
  return release;
}
function updateMusic() {
  const c = topClaim();
  if (c?.track && !holds.size) player(c.track);
  if (!fader && typeof setInterval !== 'undefined') fader = setInterval(tick, 60);
  tick();
}
/**
 * A page asks for its music; the LAST claim plays. `base`: a claim that always sits under the others (the shell's hub
 * loop — React mounts the page inside it first, so its claim must not land on top of the page's).
 */
export function claimMusic(owner, { track = 'lesson', place = null, level = 1, base = false } = {}) {
  const at = claims.findIndex((c) => c.owner === owner);
  if (at >= 0) claims.splice(at, 1);
  const c = { owner, track, place, level, base };
  if (base) claims.unshift(c);
  else claims.push(c);
  updateMusic();
  return {
    level(v) {
      if (c.level === v) return;
      c.level = v;
      updateMusic();
    },
    release() {
      const i = claims.indexOf(c);
      if (i >= 0) claims.splice(i, 1);
      updateMusic();
    },
  };
}
export function duck(on) {
  if (ducked === on) return;
  ducked = on;
  updateMusic();
}
/** The music in the background (true) or back (false); the fader carries it both ways. */
export function lowerMusic(on) {
  if (lowered === on) return;
  lowered = on;
  updateMusic();
}

// ───────────────────────── Zéro outside lessons ─────────────────────────
let voiceMedia = null;
let voicePlace = null;
let voiceDone = null;
let prepared = new Map(); // url → its <audio>, loading before it is said
export function prepareVoice(urls, { place = null } = {}) {
  prepared = new Map();
  if (!P.voiceIn(soundPrefs(), place)) return Promise.resolve();
  urls.forEach((url) => {
    const m = makeMedia(url);
    if (m) prepared.set(url, m);
  });
  const first = prepared.get(urls[0]);
  if (!first?.addEventListener) return Promise.resolve();
  return new Promise((ok) => {
    first.addEventListener('canplaythrough', () => ok(), { once: true });
    first.addEventListener('error', () => ok(), { once: true });
  });
}
export function stopVoice() {
  if (voiceMedia) {
    try {
      voiceMedia.pause();
    } catch {
      /* gone */
    }
  }
  voiceMedia = null;
  duck(false);
  voiceDone?.();
  voiceDone = null;
}
/**
 * Plays a list of clips, one after the other (a sentence assembled from whole recorded sentences), in `place`.
 * Nothing when the voice is off there, or before his first gesture. Resolves `true` when the last clip ends or is cut,
 * `false` when nothing was heard — a play the browser REFUSED included: his gesture did not count, the next one will.
 */
export function say(urls, { place = null } = {}) {
  const list = (Array.isArray(urls) ? urls : [urls]).filter(Boolean);
  if (!list.length || !P.voiceIn(soundPrefs(), place) || !gestured) return Promise.resolve(false);
  stopVoice();
  voicePlace = place;
  return new Promise((done) => {
    voiceDone = () => done(true);
    const next = (i) => {
      if (i >= list.length) {
        voiceMedia = null;
        duck(false);
        const d = voiceDone;
        voiceDone = null;
        d?.();
        return;
      }
      const m = prepared.get(list[i]) ?? makeMedia(list[i]);
      prepared.delete(list[i]);
      if (!m) return next(list.length);
      m.loop = false;
      m.volume = 1;
      voiceMedia = m;
      m.onended = () => voiceMedia === m && next(i + 1);
      m.onerror = () => voiceMedia === m && next(i + 1);
      duck(true);
      const r = m.play?.();
      r?.catch?.((e) => {
        if (voiceMedia !== m) return;
        if (i === 0 && e?.name === 'NotAllowedError') {
          gestured = false;
          voiceDone = () => done(false);
        }
        next(list.length);
      });
    };
    next(0);
  });
}
const speaking = () => Boolean(voiceMedia);

// ───────────────────────── the first gesture ─────────────────────────
let gestured = false;
export const hasGesture = () => gestured;
/** A key alone that the browser does not take for a gesture (it would refuse the sound), nor a finger not yet lifted. */
const NO_GESTURE = new Set(['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'Escape']);
const counts = (e) =>
  !(e?.type === 'keydown' && NO_GESTURE.has(e.key)) && !(e?.type === 'pointerdown' && e.pointerType === 'touch');
function onGesture(event) {
  if (!counts(event)) return;
  const first = !gestured;
  gestured = true;
  const a = audioContext();
  if (a?.state === 'suspended') a.resume().catch(() => {});
  if (first) preload(Object.keys(FX).map((n) => `fx/${n}`));
  updateMusic();
  const ready = [...waiting];
  waiting.clear();
  ready.forEach((fn) => fn());
}
/** Runs `fn` at his first gesture (at once when it already happened); returns a cancel. */
export function whenGesture(fn) {
  if (gestured) {
    fn();
    return () => {};
  }
  waiting.add(fn);
  return () => waiting.delete(fn);
}
const waiting = new Set();
function installGesture(target = typeof window !== 'undefined' ? window : null) {
  if (!target || target.__saSoundGesture) return;
  target.__saSoundGesture = true;
  target.addEventListener('pointerdown', onGesture, { capture: true });
  target.addEventListener('pointerup', onGesture, { capture: true }); // a finger counts when it is lifted
  target.addEventListener('keydown', onGesture, { capture: true });
  if (globalThis.navigator?.userActivation?.hasBeenActive) onGesture();
  // the shared effects' bytes are fetched now (no sound, no audio context): decoded at the first gesture, the first
  // « open » or « press » is not lost while its file travels
  else if (typeof fetch === 'function') Object.keys(FX).forEach((n) => fetchSound(`fx/${n}`).catch(() => {}));
}
/** Tests only: forget everything. */
export function __reset() {
  claims.length = 0;
  Object.keys(players).forEach((k) => delete players[k]);
  ducked = false;
  lowered = false;
  prefs = null;
  gestured = false;
  waiting.clear();
  voiceMedia = null;
  prepared = new Map();
  holds = new Set();
  clearInterval(fader);
  fader = null;
}
export const __gesture = onGesture;

/** What the walks read (development only): the music that should play and the one that does. */
export function report() {
  const c = topClaim();
  return {
    prefs: soundPrefs(),
    claims: claims.map((x) => `${x.owner}:${x.track ?? 'silence'}${x.place ? `@${x.place}` : ''}`),
    top: c ? { owner: c.owner, track: c.track } : null,
    tracks: Object.fromEntries(
      Object.entries(players).map(([t, p]) => [
        t,
        { playing: !p.media.paused, volume: Math.round(p.vol * 100) / 100, time: Math.round((p.media.currentTime ?? 0) * 10) / 10 },
      ]),
    ),
    gestured,
    voice: voiceMedia ? { src: voiceMedia.src, place: voicePlace } : null,
    speaking: speaking(),
    context: ac?.state ?? null,
  };
}
if (typeof window !== 'undefined') {
  installGesture();
  if (import.meta.env?.DEV) window.__sound = { report, claims };
}
