/**
 * « LIGNE EXPRESS » — THE ENGINE (GAME_WORLD.md « Ligne Express »): one evening of deliveries on an electric cargo bike,
 * always riding to the right. Mounted by the slab yard's shell (`SlabYard` with `mount = mountExpress`) like every flat
 * world: `mountExpress(host, lesson, opts)` → { dispose }, opts = { save, preview, sound, onSave, onModule, onEvidence,
 * onExit, onNext, … }. The lesson's content is `lesson.express` (its `world/express.js`): this file names no lesson.
 *
 * THE EVENING (`rules.js › SEGMENTS`): the check-up (what he must know before the lesson, easy questions first), then
 * four places (`places/*.js`), each reached by a ride where he picks up bolts and dodges cones (owner, 2026-12-03: a fun
 * game between study steps), each played freely first, then tested, then written as on the brevet (`brevetCopy`), then
 * its words in the lesson's window (`fiche.js` — open at any moment from « 📘 »); and the last round, a final test.
 * THE TWO TESTS (check-up, last round) are a PLATFORM RUN (`parcelRun`): he jumps over cones and stomps the
 * « grignoteurs » between two questions, then three answer parcels fly in on balloons and TRAVEL WITH HIM while the
 * road goes on (owner, 2026-12-07) — he jumps to catch one, with no time limit and no speed control: they test what he
 * knows, never how fast (owner, 2026-12-06); after a miss he chooses again until he catches the right one, only his
 * first try counting.
 * On the rides between places he sets his speed: → faster, ← slower down to the ride's own pace (owner, 2026-12-06).
 * ROUND 6 (owner, 2026-12-07: « push yourself to the limit … the best enjoyable game lesson ever (in 2D) »): the
 * evening PASSES — one pale hour per stop (`city.js › EVENING`, `eve`) —, each ride is a designed road (`tracks.js`:
 * formations, a jump on Space, ramps, cars, grignoteurs, pads, a turbo meter) that ends at the stop's landmark, a place
 * done is an order delivered (`delivered`: a stamped slip, « En route » pressed by him), feats are badges (`badge`).
 * « 🗺️ Le plan » (`map.js`) takes him back to any stop he reached; no step ever cuts Zéro's sentence (`afterVoice`).
 * The frame is 768 px tall and as wide as the window's shape (at least 1366): the game fills the screen's width, never
 * scrolls; a place is a 1366 box in its middle whose decor runs to both edges.
 * THE OWNER'S EIGHT DECISIONS (2026-12-07, the council's recommendations, `docs/reports/ligne-express-council-plan.md`):
 * each ride stops twice at most for a bare calculation he types; his bike's colour and helmet are chosen free on the
 * title card; music (since 2026-12-07 the owner's own track, playing from the title card to the end — its own 🎵 —,
 * lower in the four places, lower still under the fiche and the copies); ✕ opens a pause whose « tests sans obstacles » is off by default; an answer given after opening the fiche on
 * that question is « aidée » — kept in the save, never sent as evidence; the score only goes up (no combo reset, a
 * « Rebond » after a miss, a bump costs nothing, at least one star); the convoy is a relay between teammates.
 */
import { tex } from '../slabYard/engine/tex';
import { runOf } from '../vault/rules';
import { BIKE_COLORS, HELMETS, helmet, pavement, skyline, zeroBike, zeroBody } from './art';
import { birds, CAR_TINTS, clouds, EVENING, firework, landmark, life, MOON, ROAD_ART, stars, street } from './city';
import { openFiche } from './fiche';
import * as L from './learning';
import { openMap } from './map';
import { borneScene } from './places/borne';
import { convoyScene } from './places/convoy';
import { crepeScene } from './places/crepe';
import { depotScene } from './places/depot';
import { gpsScene } from './places/gps';
import { reasonsBox } from './places/shell';
import { canRepair, repairCard } from './repairs';
import * as R from './rules';
import { BADGES, fill as fillTurbo, trackOf, TURBO_NEED, TURBO_TIME, worthOf } from './tracks';
import './ligneExpress.css';

const H = 768;
const BOX = 1366;
/** Where Zéro rides on the screen, and the three lanes of the road (the y of the wheels). */
const ZX = 300;
const LANES = [548, 628, 708];
const BIKE_SCALE = 0.74;
/** The speeds he may choose on a run: → one step up, ← one step down (never under the run's own pace). */
const BOOSTS = [1, 1.5, 2, 2.5, 3];
const ROUTE = [
  { id: 'check', icon: '🩺', name: 'Check-up' },
  { id: 'borne', icon: '🔌', name: 'La borne' },
  { id: 'gps', icon: '🛰️', name: 'Le GPS' },
  { id: 'convoi', icon: '🤝', name: 'Le convoi' },
  { id: 'crepe', icon: '🥞', name: 'La crêperie' },
  { id: 'depot', icon: '🏭', name: 'Le dépôt' },
  { id: 'rush', icon: '🏁', name: 'La dernière tournée' },
];
/** The content's part of each place (its `module`). */
const PART_OF = { borne: 'borne', gps: 'gps', convoi: 'rivals', crepe: 'crepe' };
/** The recorded effects (`public/sounds/ligne-express/`, CREDITS.md there): `g` the gain, `spread` the speed jitter. */
const RECORDED = {
  tap: { g: 0.3, spread: 0.05 },
  good: { g: 0.45, spread: 0 },
  great: { g: 0.5, spread: 0 },
  bad: { g: 0.3, spread: 0 },
  bolt: { g: 0.4, spread: 0.06 },
  bump: { g: 0.6, spread: 0.06 },
  whoosh: { g: 0.35, spread: 0.06 },
  jump: { g: 0.35, spread: 0.06 },
  stomp: { g: 0.5, spread: 0.06 },
  bell: { g: 0.35, spread: 0 },
  page: { g: 0.5, spread: 0.05 },
};
const SOUND_URL = (name) => `${import.meta.env?.BASE_URL ?? '/'}sounds/ligne-express/${name}.mp3`;
/** Each file is fetched once per page; each audio context decodes its own copy. */
const fetched = {};
const fetchSound = (name) =>
  (fetched[name] ??= fetch(SOUND_URL(name)).then((r) =>
    r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))),
  ));

const el = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};

export function mountExpress(host, lesson, opts = {}) {
  const X = lesson.express;
  if (!X) throw new Error('ligne-express: the lesson has no `express` content');
  const rand = Math.random;
  let disposed = false;
  const timers = new Set();
  const offs = [];
  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t);
      if (!disposed) fn();
    }, ms);
    timers.add(t);
    return t;
  };
  const on = (target, ev, fn, o) => {
    target.addEventListener(ev, fn, o);
    offs.push(() => target.removeEventListener(ev, fn, o));
  };

  // ───────────────────────── the save ─────────────────────────
  const old = opts.save && opts.save.v === 1 && opts.save.lx ? opts.save : null;
  const S = {
    stage: Math.min(old?.stage ?? 0, R.SEGMENTS.length - 1),
    finished: Boolean(old?.finished),
    check: old?.check ?? null,
    stars: old?.stars ?? 0,
    bolts: old?.bolts ?? 0,
    best: old?.best ?? 0,
    // the lesson's windows he has opened by living them (« 📘 » shows those; the others wait for their place)
    keys: Array.isArray(old?.keys) ? old.keys : [],
    // decision 2: his bike's colour and helmet; decision 3: the music on or off; decision 4: tests without obstacles
    look: {
      color: BIKE_COLORS.some((c) => c.id === old?.look?.color) ? old.look.color : BIKE_COLORS[0].id,
      helmet: HELMETS.some((h) => h.id === old?.look?.helmet) ? old.look.helmet : HELMETS[0].id,
    },
    music: old?.music !== false,
    voice: old?.voice !== false,
    noFoes: old?.noFoes === true,
    // decision 5: the answers given after opening the fiche on their question — kept quietly, never sent
    aided: Array.isArray(old?.aided) ? old.aided.slice(-40) : [],
    // the feats of the evening (`tracks.js › BADGES`), and the orders he delivered (the places done)
    badges: Array.isArray(old?.badges) ? old.badges.filter((b) => BADGES.some((x) => x.id === b)) : [],
    orders: Array.isArray(old?.orders) ? old.orders.filter((o) => R.SEGMENTS.includes(o)) : [],
    // what he knows (`learning.js`): the forms each skill was succeeded in, the mistake families met, the outings
    learn: L.learningOf(old?.learn, Object.keys(X.windows), Object.keys(X.families ?? {})),
  };
  const reached = S.finished ? R.SEGMENTS.length : S.stage;
  const write = () =>
    opts.onSave?.({
      v: 1,
      lx: 1,
      stage: S.stage,
      finished: S.finished,
      check: S.check,
      stars: S.stars,
      bolts: S.bolts,
      best: S.best,
      keys: S.keys,
      look: S.look,
      music: S.music,
      voice: S.voice,
      noFoes: S.noFoes,
      aided: S.aided,
      badges: S.badges,
      orders: S.orders,
      learn: S.learn,
    });
  /**
   * THE FICHE OPENED ON A QUESTION (owner, 2026-12-07, decision 5): the fiche stays open at any moment, but an answer
   * given after he opened it on that question is « aidée » — kept in the save, never sent as first-try evidence, and
   * Zéro says one kind sentence about it, once in the evening. `fresh()` marks a new question.
   */
  let ficheSeen = false;
  let aidedSaid = false;
  const fresh = () => {
    ficheSeen = false;
  };
  const noteAided = (segment, key) => {
    S.aided.push({ segment, key });
    if (S.aided.length > 40) S.aided.shift();
    write();
    if (aidedSaid) return;
    aidedSaid = true;
    toast('📘 Tu as relu la fiche avant de répondre : bon réflexe. Cette réponse compte comme « aidée ».');
  };
  /** A first answer on a place he had not passed yet: the server's evidence (a replay never counts again). */
  const evidence = (segment, first, key, expected, value) => {
    const counts = first && !opts.preview && R.SEGMENTS.indexOf(segment) >= reached;
    if (!counts) return;
    if (ficheSeen) {
      noteAided(segment, key);
      return;
    }
    opts.onEvidence?.('trainer', R.evidenceOf(key, expected, value));
  };

  // ───────────────────────── the sound ─────────────────────────
  let soundOn = opts.sound !== false;
  let ac = null;
  const audio = () => {
    if (!soundOn) return null;
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch {
      ac = null;
    }
    return ac;
  };
  const tone = (f, d = 0.12, type = 'sine', v = 0.08, when = 0, slide = 0) => {
    const a = audio();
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
  /** A dry puff of powder: a short burst of noise, muffled, that falls off fast (the flour in the bowl). */
  const powder = (d = 0.2, cutoff = 1500, v = 0.1) => {
    const a = audio();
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
   * REAL SOUNDS (owner, 2026-12-07: « integrate real sounds effect into the lesson and a real music »): recordings,
   * CC0, found through Openverse on Freesound — `public/sounds/ligne-express/CREDITS.md`. They are fetched once per
   * page and decoded when the first sound is asked for; until a file is ready — or if it never loads (offline, an old
   * browser) — its synthesised tone answers, as before. The meters (`tick`, `charge`) and the lane / speed cues stay
   * synthesised: they follow a number. `g`: each recording's gain.
   */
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
    [...Object.keys(RECORDED), 'music'].forEach((name) =>
      fetchSound(name)
        .then((data) => decode(a)(data.slice(0))) // slice: decoding detaches
        .then((buf) => {
          if (ac !== a) return;
          buffers[name] = buf;
          if (name === 'music') music.ready();
        })
        .catch(() => {}),
    );
  };
  /** One recording, a little faster or slower each time so a repeated sound never sounds copied. */
  const play = (name, synth, rate = 1) => {
    const a = audio();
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
      src.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * (rate === 1 ? RECORDED[name].spread : 0));
      const g = a.createGain();
      g.gain.value = RECORDED[name].g;
      src.connect(g).connect(a.destination);
      src.start();
    } catch {
      synth();
    }
  };
  const sfx = {
    tap: () => play('tap', () => tone(660, 0.06, 'triangle', 0.05)),
    lane: () => tone(420, 0.07, 'sine', 0.05, 0, 160),
    good: () => play('good', () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.07))),
    great: () => play('great', () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.08))),
    bad: () => play('bad', () => tone(220, 0.28, 'sawtooth', 0.05, 0, -90)),
    // `step`: how far he is in a streak of pickups — each one a semitone higher (a scale he plays by riding well)
    bolt: (step = 0) => {
      const rate = 2 ** (Math.min(12, step) / 12);
      play('bolt', () => tone(988 * rate, 0.08, 'square', 0.035, 0, 400), rate);
    },
    turbo: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'sawtooth', 0.045, i * 0.06, 120)),
    stamp: () => {
      tone(110, 0.16, 'square', 0.09, 0, -50);
      play('stomp', () => tone(180, 0.1, 'square', 0.06));
    },
    boom: () => tone(90 + Math.random() * 60, 0.5, 'sine', 0.05, 0, -40),
    bump: () => play('bump', () => tone(130, 0.18, 'square', 0.05, 0, -40)),
    tick: () => tone(1200, 0.03, 'square', 0.02),
    charge: (p) => tone(300 + p * 6, 0.05, 'sine', 0.03),
    // flour, not water (owner, 2026-12-08: « a water sound that does not look like farine »): a dry, soft puff
    pour: () => {
      powder(0.2, 1500, 0.11);
      tone(95, 0.09, 'sine', 0.05, 0.02, -40);
    },
    whoosh: () => play('whoosh', () => tone(200, 0.35, 'sawtooth', 0.025, 0, 500)),
    jump: () => play('jump', () => tone(520, 0.12, 'triangle', 0.05, 0, 300)),
    stomp: () => play('stomp', () => [523, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, i * 0.06))),
    bell: () => play('bell', () => [1568, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, i * 0.18))),
    page: () => play('page', () => tone(660, 0.06, 'triangle', 0.05)),
    up: () => tone(520, 0.12, 'triangle', 0.05, 0, 300),
    down: () => tone(520, 0.12, 'triangle', 0.05, 0, -200),
  };

  /**
   * THE MUSIC (owner, 2026-12-07: decision 3, then « a real music », then « use this music background : Quiet Study
   * Groove.wav », then « the music … running from the beginning to the end with the ability to turn it off; in a
   * mission stage like La borne, the music sound level goes down »): the owner's own track « Quiet Study Groove »
   * (BeaconLaurel53, 2 min 44 s), on by default, played on a loop the WHOLE evening — title card, check-up, rides,
   * places, last round, end; its own 🎵 on / off (kept in the save). Three levels: full on the road and in the tests,
   * DOWN in the four mission places (`place`), lower still under the fiche and the brevet copies (`duck`). Asked for
   * before its file is decoded, it starts when it is; before his first gesture the browser keeps it silent, and the
   * first click or key lets it play. The file sits at −16.6 LUFS: the gains below are set for that level.
   */
  /** The browser lets sound start only after a gesture on the page: a click that opened the lesson counts. */
  let gestured = false;
  const mayPlay = () => gestured || Boolean(navigator.userActivation?.hasBeenActive);
  let labOn = false; // « 🧪 Labo » is open over the lesson: the evening waits, silent
  const music = {
    nodes: null,
    wanted: false,
    ducked: false,
    inPlace: false,
    talking: false,
    level() {
      if (!soundOn || !S.music || labOn) return 0.0001;
      if (this.talking) return 0.05;
      if (this.ducked) return 0.1;
      return this.inPlace ? 0.2 : 0.48;
    },
    place(on) {
      if (on === this.inPlace) return;
      this.inPlace = on;
      this.fade();
    },
    start() {
      this.wanted = true;
      // already playing (turned back on with 🎵 or 🔊): bring its level back — it was faded, never stopped
      if (this.nodes) {
        this.fade(0.12);
        return;
      }
      if (!soundOn || !S.music || !mayPlay()) return;
      const a = audio();
      if (!a) return;
      decodeAll(a);
      if (!buffers.music) return; // `ready()` starts it
      try {
        const out = a.createGain();
        out.gain.value = 0.0001;
        out.connect(a.destination);
        const src = a.createBufferSource();
        src.buffer = buffers.music;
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
    duck(on) {
      if (on === this.ducked) return;
      this.ducked = on;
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
  const PLACES = ['borne', 'gps', 'convoi', 'crepe'];

  /**
   * ZÉRO'S VOICE (owner, 2026-12-07: « generate speech for the lesson … the student could stop it, run it again; the
   * music background becomes very low when the speech starts »). The lesson's `express.voice` (its `world/voice.js`)
   * names each line; its mp3 was made OFFLINE by `scripts/voice/generate-voice.mjs` (Google's speech model, the voice
   * Puck) into `public/sounds/ligne-express/voice/<dir>/` — no key ever reaches the page. A card whose text is a line's
   * `screen` plays it by itself; a sentence built from his answers has no line and stays text (`misses`). ⏸ / ▶ and 🔁
   * on Zéro's card (mouse only: they never take the keyboard's focus), 🗣 in the top bar turns the voice off (kept in
   * the save); 🔊 off silences it too. While he speaks the music drops very low, and comes back 0.6 s after he stops.
   */
  const LINES = X.voice?.lines ?? {};
  const BY_SCREEN = new Map(
    Object.entries(LINES)
      .filter(([, l]) => l.screen)
      .map(([id, l]) => [l.screen, id]),
  );
  const clips = {};
  const missing = new Set();
  const LEAD = 450; // an automatic reading starts once its card or question has appeared
  const clipOf = (a, id) =>
    (clips[id] ??= fetch(`${import.meta.env?.BASE_URL ?? '/'}sounds/ligne-express/voice/${X.voice.dir}/${id}.mp3`)
      // a clip not made yet: the dev server answers with its HTML page — refused before it is decoded
      .then((r) =>
        r.ok && !/html/.test(r.headers.get('content-type') ?? '')
          ? r.arrayBuffer()
          : Promise.reject(new Error(`voice ${id}: ${r.status}`)),
      )
      .then(decode(a))
      .catch((err) => {
        delete clips[id]; // a later play may try again
        throw err;
      }));
  let talkT = 0;
  const talk = (on) => {
    clearTimeout(talkT);
    if (on) {
      music.talking = true;
      music.fade(0.15);
    } else
      talkT = setTimeout(() => {
        music.talking = false;
        music.fade(0.5);
      }, 600);
  };
  /**
   * THE WORDS LIGHT UP as Zéro says them (owner, 2026-12-07: « add a highlight on the words being read one by one »).
   * The element that shows a line carries `data-lx-read="<id> …"` (his card, the question, a window's block); its words
   * are wrapped once in `.lx-w` (a formula is ONE piece: its `.katex`); `timings.json` (made offline by the generator's
   * ear) gives each word of the line's `say` its [start, end]; the shown words are matched in order to the said ones,
   * and a piece shown otherwise (a formula, « 15 » said « quinze ») takes the time of the words said between its two
   * matched neighbours. `is-now` on the word being said; it stays where he paused.
   */
  let TIMES = {};
  if (X.voice)
    fetch(`${import.meta.env?.BASE_URL ?? '/'}sounds/ligne-express/voice/${X.voice.dir}/timings.json`)
      .then((r) => (r.ok && /json/.test(r.headers.get('content-type') ?? '') ? r.json() : {}))
      .then((j) => (TIMES = j))
      .catch(() => {});
  const norm = (w) => {
    const s = w
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/’/g, "'")
      .replace(/[^a-z0-9']+/g, '');
    return s.length > 3 ? s.replace(/(ez|er|es|e|s|t|p|x)$/, '') : s;
  };
  const SKIP = 'button, svg, [data-lx-noread]';
  const piecesOf = (el) => {
    if (el.dataset.lxTok !== '1') {
      const walk = (node) => {
        [...node.childNodes].forEach((c) => {
          if (c.nodeType === 1) {
            if (c.classList.contains('katex')) c.classList.add('lx-w', 'lx-w--math');
            else if (!c.matches(SKIP)) walk(c);
          } else if (c.nodeType === 3 && c.textContent.trim()) {
            const frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.append(part);
              else {
                const s = document.createElement('span');
                s.className = 'lx-w';
                s.textContent = part;
                frag.append(s);
              }
            });
            c.replaceWith(frag);
          }
        });
      };
      walk(el);
      el.dataset.lxTok = '1';
    }
    return [...el.querySelectorAll('.lx-w')];
  };
  const follow = {
    raf: 0,
    unread: new Set(),
    shown: [], // [{ node, s, e }]
    now: null,
    /** The line `id` starts: its element is found, its words get their times. */
    begin(id) {
      this.clear();
      const el = [...root.querySelectorAll('[data-lx-read]')].find(
        (n) => n.dataset.lxRead.split(' ').includes(id) && n.offsetParent,
      );
      const said = TIMES[id]?.words;
      if (!el) this.unread.add(id); // a line said where no shown text carries it (`__lx.voice().unread`)
      if (!el || !said) return;
      const words = LINES[id].say.split(/\s+/).filter(Boolean).map(norm);
      if (said.length !== words.length) return; // timings of another wording: no highlight, never a guess
      const nodes = piecesOf(el);
      // each shown piece → the said word it matches (in order, a few words ahead at most), or none
      const hit = nodes.map(() => -1);
      let j = 0;
      nodes.forEach((n, i) => {
        if (n.classList.contains('lx-w--math')) return;
        const w = norm(n.textContent);
        if (!w) return;
        for (let k = j; k < Math.min(words.length, j + 8); k += 1)
          if (words[k] === w) {
            hit[i] = k;
            j = k + 1;
            return;
          }
      });
      const end = said.at(-1)[1];
      this.shown = [];
      let i = 0;
      while (i < nodes.length) {
        if (hit[i] >= 0) {
          this.shown.push({ node: nodes[i], s: said[hit[i]][0], e: said[hit[i]][1] });
          i += 1;
          continue;
        }
        // a run of unmatched pieces shares the time of the said words between its matched neighbours
        let b = i;
        while (b < nodes.length && hit[b] < 0) b += 1;
        const from = i > 0 ? said[hit[i - 1]][1] : 0;
        const to = b < nodes.length ? said[hit[b]][0] : end;
        const d = Math.max(0, to - from) / (b - i);
        for (let n = i; n < b; n += 1)
          this.shown.push({ node: nodes[n], s: from + (n - i) * d, e: from + (n - i + 1) * d });
        i = b;
      }
      const tick = () => {
        if (voice.state !== 'speaking' || !ac) return;
        const t = ac.currentTime - voice.at;
        const cur = this.shown.findLast((w) => w.s <= t && w.e > w.s);
        if (cur?.node !== this.now) {
          this.now?.classList.remove('is-now');
          this.now = cur?.node ?? null;
          this.now?.classList.add('is-now');
        }
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },
    clear() {
      cancelAnimationFrame(this.raf);
      this.now?.classList.remove('is-now');
      this.now = null;
      this.shown = [];
    },
  };

  // a sentence cut in its middle WITHOUT the student having just acted (owner, 2026-12-07: « it starts talking then it
  // gets interrupted … these kinds of problems are so bad »): recorded for the walk (`__lx.voice().cuts`), which fails on one
  let lastInput = -1e9;
  const cuts = [];
  const voice = {
    /**
     * Before a new line or silence: was a line being said with NO gesture of his since it began? If he acted while
     * Zéro spoke (answered, clicked on), he chose to move on; if he did nothing, the lesson cut Zéro — a fault.
     */
    cut(by) {
      const id = this.seq[this.k];
      if ((this.state === 'speaking' || this.src) && id && id !== by && lastInput < this.askedAt)
        cuts.push(`${id} ← ${by ?? 'silence'}`);
    },
    began: 0, // when the line being said started (performance.now())
    askedAt: 0, // when what he hears was asked for: a gesture of his after that is his choice to move on
    seq: [], // the line ids of what he hears now (🔁 replays them all)
    ended: null, // the line that just finished by itself (a window's next ▶ glows)
    asked: [], // what was asked to be said, clips missing or not (`__lx.voice()`)
    heard: [], // the lines said to their END (`__lx.voice().heard`: the walk checks a step waited for its sentence)
    k: 0,
    src: null,
    at: 0,
    offset: 0,
    token: 0,
    state: 'idle', // idle · loading · speaking · paused · blocked (no sound yet: off, or before his first gesture)
    misses: new Set(),
    able: () => soundOn && S.voice && Boolean(X.voice),
    /** `lead` (ms): an automatic reading waits for its text to finish appearing (cards fade in over 0.3 s). */
    play(ids, lead = 0) {
      this.cut(ids[0]);
      this.halt();
      follow.clear();
      this.ended = null;
      this.askedAt = performance.now();
      this.asked = [...ids];
      this.seq = ids.filter((id) => LINES[id] && !missing.has(id));
      this.k = 0;
      this.offset = 0;
      if (!this.seq.length) this.idle();
      else if (!lead) this.go();
      else {
        const t = this.token;
        this.state = 'loading';
        paintVoice();
        later(() => t === this.token && this.state === 'loading' && this.go(), lead);
      }
    },
    /** After what he is hearing (the next question waits for « Bonne réponse ! »). */
    then(ids) {
      if (!['loading', 'speaking', 'paused'].includes(this.state)) {
        this.play(ids, LEAD);
        return;
      }
      this.asked.push(...ids);
      this.seq.push(...ids.filter((id) => LINES[id] && !missing.has(id)));
    },
    go() {
      const a = this.able() && mayPlay() ? audio() : null;
      if (!a) {
        this.halt();
        this.state = this.able() ? 'blocked' : 'idle';
        talk(false);
        paintVoice();
        return;
      }
      const t = ++this.token;
      const id = this.seq[this.k];
      this.state = 'loading';
      talk(true);
      paintVoice();
      clipOf(a, id)
        .then((buf) => {
          if (t !== this.token) return;
          const src = a.createBufferSource();
          src.buffer = buf;
          src.connect(a.destination);
          src.onended = () => {
            if (t !== this.token) return;
            this.src = null;
            this.offset = 0;
            this.k += 1;
            this.heard.push(id);
            follow.clear();
            if (this.k < this.seq.length) later(() => t === this.token && this.go(), 260);
            else {
              this.ended = id; // the window's next ▶ glows (owner, 2026-12-07)
              this.idle();
            }
          };
          const from = Math.min(this.offset, Math.max(0, buf.duration - 0.05));
          src.start(0, from);
          this.src = src;
          this.at = a.currentTime - from;
          this.state = 'speaking';
          this.began = performance.now();
          this.ended = null;
          // the words that light up are an extra: whatever goes wrong there, he goes on speaking (owner, 2026-12-07:
          // « ta formule » then silence — timings older than the clip threw here, the line was taken for a missing
          // clip and the next step came over it)
          try {
            follow.begin(id);
          } catch {
            follow.clear();
          }
          paintVoice();
        })
        .catch(() => {
          // a line whose clip is missing (not made yet) or unreadable: forgotten until the page reloads, so his card
          // never shows ⏸ / 🔁 for a sentence that has no voice
          missing.add(id);
          if (t !== this.token) return;
          this.seq.splice(this.k, 1);
          this.offset = 0;
          if (this.k < this.seq.length) this.go();
          else this.idle();
        });
    },
    halt() {
      this.token += 1;
      cancelAnimationFrame(follow.raf);
      if (!this.src) return;
      this.src.onended = null;
      try {
        this.src.stop();
      } catch {
        /* already ended */
      }
      this.src = null;
    },
    idle() {
      this.state = 'idle';
      this.k = 0;
      this.offset = 0;
      follow.clear();
      talk(false);
      paintVoice();
    },
    stop() {
      this.halt();
      this.ended = null;
      this.idle();
    },
    pause() {
      if (this.state !== 'speaking' && this.state !== 'loading') return;
      if (this.src && ac) this.offset = ac.currentTime - this.at;
      this.halt();
      this.state = 'paused';
      talk(false);
      paintVoice();
    },
    again() {
      if (!this.seq.length) return;
      this.halt();
      follow.clear();
      this.k = 0;
      this.offset = 0;
      this.go();
    },
  };

  // ───────────────────────── the frame ─────────────────────────
  const WIDE = 4200; // the decor runs this far: wider than any screen's shape at 768 px tall
  const root = el(`<div class="lx-root" data-lx-root>
    <div class="lx-frame">
      <svg class="lx-world" data-lx-world aria-hidden="true">
        <defs>
          <linearGradient id="lx-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" data-lx-sky="0"/><stop offset=".55" data-lx-sky="1"/><stop offset="1" data-lx-sky="2"/>
          </linearGradient>
          <linearGradient id="lx-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" data-lx-road="0"/><stop offset="1" data-lx-road="1"/>
          </linearGradient>
        </defs>
        <rect width="${WIDE}" height="${H}" fill="url(#lx-sky)"/>
        <g data-lx-stars class="lx-eve-fade" style="opacity:0">${stars(WIDE)}</g>
        <g data-lx-sun class="lx-orb"><circle r="70" opacity=".9" data-lx-sun-disc/><circle r="120" opacity=".25" data-lx-sun-disc/></g>
        <g data-lx-moon class="lx-orb">${MOON}</g>
        <g data-lx-clouds class="lx-clouds lx-eve-fade">${clouds()}</g>
        <g data-lx-birds class="lx-birds">${birds()}</g>
        <g data-lx-layer="far" opacity=".7" class="lx-eve-fade">${skyline(BOX, 470, 7, { win: '#fff7d6', minH: 90, maxH: 230, minW: 60, maxW: 130 })}</g>
        <g data-lx-layer="mid" class="lx-eve-fade">${skyline(BOX, 470, 19, { win: '#ffe9a8', minH: 60, maxH: 170, minW: 90, maxW: 180 })}</g>
        <g data-lx-layer="shops" transform="translate(0 454)">${street(BOX, 23)}</g>
        <rect y="452" width="${WIDE}" height="36" class="lx-eve-fade" data-lx-kerb/>
        <g data-lx-layer="near" transform="translate(0 470)">${pavement(BOX, 3)}${life(BOX, 5)}</g>
        <g data-lx-land></g>
        <rect y="482" width="${WIDE}" height="262" fill="url(#lx-road)"/>
        <rect y="482" width="${WIDE}" height="6" fill="#9aa3c0"/>
        <rect y="740" width="${WIDE}" height="28" class="lx-eve-fade" data-lx-kerb/>
        <g data-lx-layer="dash">${Array.from({ length: 54 }, (_, i) =>
          [588, 668]
            .map((y) => `<rect x="${i * 80}" y="${y - 3}" width="44" height="6" rx="3" fill="#eef1fa"/>`)
            .join(''),
        ).join('')}</g>
        <g data-lx-items></g>
        <g data-lx-fireworks></g>
      </svg>
      <div class="lx-streaks" data-lx-streaks>${Array.from({ length: 14 }, (_, i) => `<i style="top:${490 + ((i * 53) % 240)}px;animation-delay:${((i * 0.13) % 0.9).toFixed(2)}s"></i>`).join('')}</div>
      <div class="lx-gates" data-lx-gates></div>
      <svg class="lx-world lx-rider" data-lx-rider aria-hidden="true"><ellipse data-lx-shadow rx="70" ry="9" fill="#16203d" opacity=".16"/><g data-lx-trail></g><g data-lx-bike transform="translate(${ZX} ${LANES[1]}) scale(${BIKE_SCALE})"></g><g data-lx-front></g></svg>
      <div class="lx-iris" data-lx-iris></div>
      <div class="lx-stage" data-lx-stage></div>
      <header class="lx-top">
        <div class="lx-brand" data-lx-title><img class="lx-brand__mark" src="/brand/mark-color.svg" width="34" height="34" decoding="async" alt="Smarter Academy"/>${tex(lesson.text?.title ?? X.title)}</div>
        <button class="lx-mapbtn" data-lx-map title="Le plan de la soirée"><span class="lx-mapbtn__icon">🗺️</span><em>Le plan</em><b data-lx-map-here></b></button>
        <div class="lx-hud"><span class="lx-bolts" data-lx-bolts>⚡ ${R.fr(S.bolts)}</span>
          <button class="lx-fiche-btn" data-lx-fiche title="Les fenêtres de la leçon">📘 <em>Fiche</em><b data-lx-fiche-count>${S.keys.length}/4</b></button>
          ${opts.onLab ? '<button class="lx-lab-btn" data-lx-lab title="Mon labo — ouvre-le, puis reviens où tu en étais">🧪 <em>Labo</em></button>' : ''}
          <button class="lx-icon" data-lx-full title="Plein écran">⛶</button>
          <button class="lx-icon" data-lx-sound title="Son">${soundOn ? '🔊' : '🔈'}</button>
          <button class="lx-icon ${S.music ? 'is-on' : 'is-off'}" data-lx-music title="Musique" aria-pressed="${S.music}">🎵</button>
          ${X.voice ? `<button class="lx-icon ${S.voice ? 'is-on' : 'is-off'}" data-lx-voice title="La voix de Zéro" aria-pressed="${S.voice}">🗣</button>` : ''}
          <button class="lx-icon lx-quit" data-lx-quit title="Pause">✕</button></div>
      </header>
      <div class="lx-speed" data-lx-speed>
        <button class="lx-speed__btn" data-lx-slower title="Ralentir (←)">◀</button>
        <div class="lx-speed__dial"><svg viewBox="0 0 100 60" aria-hidden="true"><path d="M10 54 A40 40 0 0 1 90 54" class="lx-speed__arc"/><path d="M10 54 A40 40 0 0 1 90 54" class="lx-speed__fill" data-lx-arc pathLength="100"/></svg>
          <b data-lx-kmh>0</b><small>km/h</small><i data-lx-boost>×1</i></div>
        <button class="lx-speed__btn" data-lx-faster title="Accélérer (→)">▶</button>
        <div class="lx-turbo" data-lx-turbo title="Chaque ⚡ remplit la jauge : pleine, c’est le turbo"><b>TURBO</b><span><i data-lx-turbo-fill></i></span></div>
      </div>
      <div class="lx-ask" data-lx-ask></div>
      <div class="lx-say" data-lx-say><svg viewBox="-40 -120 80 120" class="lx-say__face">${zeroBody('', { legs: false })}</svg><p data-lx-say-text></p>
        <span class="lx-say__voice" data-lx-say-voice><i class="lx-say__waves" aria-hidden="true"><b></b><b></b><b></b></i>
          <button tabindex="-1" data-lx-voice-toggle title="Pause">⏸</button><button tabindex="-1" data-lx-voice-again title="Réécouter">🔁</button></span></div>
      <div class="lx-fx" data-lx-fx></div>
      <div class="lx-toast" data-lx-toast role="status" aria-live="polite"></div>
      <div class="lx-modal" data-lx-modal></div>
    </div>
  </div>`);
  host.appendChild(root);
  // his gestures: a line cut right after one is HIS choice (he moves on), not a fault of the lesson
  on(root, 'pointerdown', () => (lastInput = performance.now()), true);
  on(window, 'keydown', () => (lastInput = performance.now()), true);
  on(root, 'input', () => (lastInput = performance.now()), true); // a number pasted or filled in is a gesture too
  const frame = root.querySelector('.lx-frame');
  const $ = (s) => root.querySelector(s);
  const stage = $('[data-lx-stage]');
  const gatesBox = $('[data-lx-gates]');
  const items = $('[data-lx-items]');
  const bike = $('[data-lx-bike]');
  const trail = $('[data-lx-trail]');
  const shadow = $('[data-lx-shadow]');
  const sayBox = $('[data-lx-say]');
  const layers = Object.fromEntries([...root.querySelectorAll('[data-lx-layer]')].map((g) => [g.dataset.lxLayer, g]));

  // the frame: 768 tall, as wide as the window's shape (never under 1366), scaled to the window — it fills the width
  let scale = 1;
  let FW = BOX;
  const fit = () => {
    const w = root.clientWidth || window.innerWidth;
    const h = root.clientHeight || window.innerHeight;
    FW = Math.max(BOX, Math.round((H * w) / h));
    scale = Math.min(w / FW, h / H);
    frame.style.width = `${FW}px`;
    frame.style.transform = `translate(-50%, -50%) scale(${scale})`;
    root
      .querySelectorAll('[data-lx-world], [data-lx-rider]')
      .forEach((svg) => svg.setAttribute('viewBox', `0 0 ${FW} ${H}`));
    frame.style.setProperty('--fw', `${FW}px`);
    placeOrbs();
  };
  /**
   * THE EVENING PASSES (`city.js › EVENING`): each stop has its hour — the sun goes down behind the skyline, the sky
   * turns, the moon comes up, the stars come out, the windows of the street light up one after the other. `eve(i, s)`
   * brings the hour of stop i in `s` seconds (a ride takes the whole road to change the light). Pale at every hour.
   */
  let eveNow = -1;
  let sunAt = EVENING[0].sun;
  let moonAt = EVENING[0].moon;
  function placeOrbs() {
    $('[data-lx-sun]').style.transform = `translate(${FW - 330}px, ${sunAt}px)`;
    $('[data-lx-moon]').style.transform = `translate(${FW - 250}px, ${moonAt}px)`;
  }
  const eve = (i, secs = 2.5) => {
    const k = Math.max(0, Math.min(EVENING.length - 1, i));
    if (k === eveNow) return;
    eveNow = k;
    const E = EVENING[k];
    frame.style.setProperty('--eve-t', `${secs}s`);
    root.querySelectorAll('[data-lx-sky]').forEach((n) => (n.style.stopColor = E.sky[Number(n.dataset.lxSky)]));
    root.querySelectorAll('[data-lx-road]').forEach((n) => (n.style.stopColor = E.road[Number(n.dataset.lxRoad)]));
    root.querySelectorAll('[data-lx-kerb]').forEach((n) => (n.style.fill = E.kerb));
    root.querySelectorAll('[data-lx-sun-disc]').forEach((n) => (n.style.fill = E.sunC));
    layers.far.style.fill = E.far;
    layers.mid.style.fill = E.mid;
    $('[data-lx-clouds]').style.fill = E.cloud;
    $('[data-lx-stars]').style.opacity = String(E.stars);
    sunAt = E.sun;
    moonAt = E.moon;
    placeOrbs();
    frame.dataset.lxEve = String(k);
    for (let n = 1; n < EVENING.length; n += 1) frame.classList.toggle(`eve-${n}`, k >= n);
  };
  fit();
  on(window, 'resize', fit);
  const local = (e) => {
    const r = frame.getBoundingClientRect();
    return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale];
  };

  /** The question on top; `read`: the line that says it (its words light up as he says them). */
  const ask = (html, small = '', read = '') => {
    const a = $('[data-lx-ask]');
    a.innerHTML = html
      ? `<div class="lx-ask__q"${read ? ` data-lx-read="${read}"` : ''}>${tex(html)}</div>${small ? `<div class="lx-ask__s">${tex(small)}</div>` : ''}`
      : '';
    a.classList.toggle('is-on', Boolean(html));
  };
  /**
   * Zéro speaks: in a place, his card docks in the place's side column (`data-lx-say-slot`) — it never covers a control.
   * His voice says the line whose `screen` is this text; `o.voice`: the lines to say instead, `o.queue`: after what he
   * is saying, `o.mute`: no voice. A text with no line stops the voice (the card and the voice never disagree).
   */
  const say = (text, mood = '', o = {}) => {
    const slot = stage.querySelector('[data-lx-say-slot]');
    if (slot && sayBox.parentElement !== slot) slot.appendChild(sayBox);
    if (!slot && sayBox.parentElement !== frame) frame.insertBefore(sayBox, $('[data-lx-fx]'));
    sayBox.classList.toggle('in-slot', Boolean(slot));
    if (!text) {
      sayBox.classList.remove('is-on');
      voice.cut(null);
      voice.stop();
      return;
    }
    const line = BY_SCREEN.get(text);
    if (!line && !o.voice && X.voice) voice.misses.add(text);
    const ids = o.mute ? [] : (o.voice ?? (line ? [line] : []));
    const same =
      ['loading', 'speaking'].includes(voice.state) && ids.length && ids.join() === voice.seq.slice(voice.k).join();
    if (o.queue) voice.then(ids);
    else if (!same) voice.play(ids, LEAD); // the same sentence again while he says it: he goes on
    const p = sayBox.querySelector('p');
    p.innerHTML = tex(text);
    delete p.dataset.lxTok;
    // the card reads the lines whose screen is this very text (its words light up as he says them)
    p.dataset.lxRead = [line, ...(o.voice ?? [])].filter((id) => id && LINES[id]?.screen === text).join(' ');
    sayBox.classList.remove('is-good', 'is-bad');
    sayBox.classList.add('is-on');
    if (mood) {
      sayBox.classList.add(`is-${mood}`);
      cheer(mood);
    }
    sayBox.style.animation = 'none';
    void sayBox.offsetWidth;
    sayBox.style.animation = '';
  };
  const PAUSE_SVG =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg>';
  const PLAY_SVG =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6a.8.8 0 0 0 1.2.7l9.4-5.8a.8.8 0 0 0 0-1.4L5.2 1.5A.8.8 0 0 0 4 2.2Z"/></svg>';
  /**
   * A window's ▶ buttons (owner, 2026-12-07): the block being read shows ⏸ (he can stop it, ▶ goes on where it
   * stopped); when a block's reading ends by itself, the NEXT ▶ he can see glows — he knows it can be played.
   */
  const paintPlays = () => {
    const talking = voice.state === 'speaking' || voice.state === 'loading';
    const cur = voice.seq[voice.k];
    const btns = [...root.querySelectorAll('[data-lx-play-id]')];
    btns.forEach((b) => {
      const mine = b.dataset.lxPlayId === cur && voice.state !== 'idle';
      const playing = mine && talking;
      b.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
      b.title = playing ? 'Pause' : mine ? 'Continuer' : 'Écouter';
      b.classList.toggle('is-playing', playing);
      b.classList.toggle('is-paused', mine && !playing);
      b.classList.remove('is-next');
    });
    if (voice.state === 'idle' && voice.ended) {
      const seen = btns.filter((b) => b.offsetParent);
      const at = seen.findIndex((b) => b.dataset.lxPlayId === voice.ended);
      if (at >= 0) seen[at + 1]?.classList.add('is-next');
    }
  };
  /** ▶ / ⏸ of a window's block: pause the block he hears, go on with it, or read another one. */
  const press = (id) => {
    const mine = voice.seq[voice.k] === id;
    if (mine && (voice.state === 'speaking' || voice.state === 'loading')) voice.pause();
    else if (mine && (voice.state === 'paused' || voice.state === 'blocked')) voice.go();
    else voice.play([id]);
  };
  /**
   * The next step comes when Zéro has FINISHED his sentence — never on a fixed timer that cuts him (owner, 2026-12-07,
   * the borne: « it starts talking then it gets interrupted … these kinds of problems are so bad »). `fn` runs once he
   * is silent (paused by the student counts as silent) and not before `min` ms; 25 s at most, whatever happens.
   */
  const afterVoice = (fn, min = 0) => {
    const t0 = performance.now();
    const wait = () => {
      const busy = voice.state === 'speaking' || voice.state === 'loading';
      const age = performance.now() - t0;
      if (labOn || age < min || (busy && age < 25000)) later(wait, 120);
      else fn();
    };
    later(wait, Math.min(min, 120));
  };
  /** Zéro's card shows ⏸ while he speaks, ▶ when paused or waiting for sound, 🔁 whenever the text has a voice. */
  const paintVoice = () => {
    paintPlays();
    const has = voice.seq.length > 0 && voice.able();
    const talking = voice.state === 'speaking' || voice.state === 'loading';
    sayBox.classList.toggle('has-voice', has);
    sayBox.classList.toggle('is-speaking', has && talking);
    const t = sayBox.querySelector('[data-lx-voice-toggle]');
    t.hidden = !(talking || voice.state === 'paused' || voice.state === 'blocked');
    // drawn, not the ⏸ glyph: most fonts draw it tiny (it read « ıı » on his card)
    t.innerHTML = talking ? PAUSE_SVG : PLAY_SVG;
    t.title = talking ? 'Pause' : 'Écouter';
  };
  const voiceBtn = (b, fn) => {
    on(b, 'mousedown', (e) => e.preventDefault()); // mouse only: never the keyboard's focus (Space jumps)
    on(b, 'pointerdown', (e) => e.stopPropagation()); // not a lane change, not a jump
    on(b, 'click', (e) => {
      e.stopPropagation();
      fn();
    });
  };
  voiceBtn(sayBox.querySelector('[data-lx-voice-toggle]'), () => {
    if (voice.state === 'speaking' || voice.state === 'loading') voice.pause();
    else if (voice.state === 'paused' || voice.state === 'blocked') voice.go();
  });
  voiceBtn(sayBox.querySelector('[data-lx-voice-again]'), () => voice.again());
  /** A short word in a corner that covers nothing (the fiche's « aidée »): it goes by itself. */
  let toastT = 0;
  const toast = (text) => {
    const t = $('[data-lx-toast]');
    t.innerHTML = tex(text);
    t.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('is-on'), 4200);
  };
  /** His bike as he chose it (decision 2): repainted when he changes its colour or helmet. */
  let wheels = [];
  let cargoN = 0; // the parcels of the test he is riding, stacked on his cargo box
  const cargoArt = (n) =>
    Array.from(
      { length: Math.min(9, n) },
      (_, k) =>
        `<rect x="${26 + (k % 3) * 21}" y="${-104 - Math.floor(k / 3) * 17}" width="19" height="16" rx="3" fill="#e9c08f" stroke="#16203d" stroke-width="2.5" class="lx-cargo"/>`,
    ).join('');
  const paintBike = () => {
    bike.innerHTML = zeroBike('', S.look) + cargoArt(cargoN);
    wheels = [...bike.querySelectorAll('.lx-wheel')].map((g) => ({ g, base: g.getAttribute('transform') ?? '' }));
  };
  paintBike();
  const setBolts = (n) => {
    S.bolts = Math.max(0, n);
    const b = $('[data-lx-bolts]');
    b.textContent = `⚡ ${R.fr(S.bolts)}`;
    b.classList.remove('is-pop');
    void b.offsetWidth;
    b.classList.add('is-pop');
  };
  /** Where he is on the evening: the map's button names it (« 🗺️ Le plan · 🔌 La borne »). */
  let hereId = null;
  const route = (id) => {
    hereId = id;
    const r = ROUTE.find((x) => x.id === id);
    $('[data-lx-map-here]').textContent = r ? `${r.icon} ${r.name}` : '';
  };
  /** The hour of a stop of the evening (the title card: the hour of where he is). */
  const hourOf = (id) => Math.max(0, R.SEGMENTS.indexOf(id));
  const burst = (x, y, word = '', good = true) => {
    const fx = $('[data-lx-fx]');
    const n = good ? 22 : 8;
    for (let i = 0; i < n; i += 1) {
      const p = document.createElement('i');
      const ang = (i / n) * Math.PI * 2 + rand() * 0.4;
      const dist = 60 + rand() * 80;
      p.className = `lx-spark ${good ? '' : 'is-bad'}`;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      p.style.background = good ? ['#3b6cf6', '#19a3a8', '#f2b84b', '#e86fa3', '#7a6ff0'][i % 5] : '#e0607e';
      fx.appendChild(p);
      later(() => p.remove(), 900);
    }
    if (word) {
      const w = el(`<b class="lx-word ${good ? '' : 'is-bad'}" style="left:${x}px;top:${y}px">${word}</b>`);
      fx.appendChild(w);
      later(() => w.remove(), 1200);
    }
  };
  /** A burst at the middle of a node (the places are a 1366 box in the middle of the frame). */
  const burstAt = (node, word = '', good = true) => {
    const r = node.getBoundingClientRect();
    const [x, y] = local({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
    burst(x, y, word, good);
  };
  const shake = (node = frame) => {
    if (!node) return;
    node.classList.remove('lx-shake');
    void node.offsetWidth;
    node.classList.add('lx-shake');
  };
  /** Zéro's face says how it went: every Zéro on the screen smiles (and hops) or winces for a second. */
  let cheerT = 0;
  function cheer(mood) {
    const cls = mood === 'good' ? 'is-happy' : 'is-oops';
    const all = root.querySelectorAll('.lx-zero');
    all.forEach((z) => {
      z.classList.remove('is-happy', 'is-oops');
      void z.getBoundingClientRect();
      z.classList.add(cls);
    });
    clearTimeout(cheerT);
    cheerT = setTimeout(() => all.forEach((z) => z.classList.remove('is-happy', 'is-oops')), 1300);
  }
  /** A pickup flies from where he caught it to the counter of the top bar. */
  const fly = (x, y, icon = '⚡', at = null) => {
    const to = $('[data-lx-bolts]').getBoundingClientRect();
    const [tx, ty] = at ?? local({ clientX: to.left + to.width / 2, clientY: to.top + to.height / 2 });
    const n = el(
      `<i class="lx-fly" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--tx:${(tx - x).toFixed(0)}px;--ty:${(ty - y).toFixed(0)}px">${icon}</i>`,
    );
    $('[data-lx-fx]').appendChild(n);
    later(() => n.remove(), 620);
  };
  /** Dust under the wheels (a landing, a hard brake). */
  const puff = (x, y, n = 5) => {
    for (let i = 0; i < n; i += 1) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', String(x - 40 + rand() * 90));
      c.setAttribute('cy', String(y - rand() * 8));
      c.setAttribute('r', String(4 + rand() * 6));
      c.setAttribute('class', 'lx-dust');
      c.style.setProperty('--dx', `${(rand() * 2 - 1) * 46}px`);
      trail.appendChild(c);
      later(() => c.remove(), 520);
    }
  };
  /** Paper that rains over a win. */
  const confetti = (n = 70) => {
    const fx = $('[data-lx-fx]');
    for (let i = 0; i < n; i += 1) {
      const c = document.createElement('i');
      c.className = 'lx-confetti';
      c.style.left = `${(rand() * FW).toFixed(0)}px`;
      c.style.background = ['#3b6cf6', '#19a3a8', '#f2b84b', '#e86fa3', '#7a6ff0', '#2fbf71'][i % 6];
      c.style.animationDelay = `${(rand() * 0.7).toFixed(2)}s`;
      c.style.animationDuration = `${(1.6 + rand() * 1.2).toFixed(2)}s`;
      c.style.setProperty('--sway', `${((rand() * 2 - 1) * 120).toFixed(0)}px`);
      fx.appendChild(c);
      later(() => c.remove(), 3600);
    }
  };
  /**
   * FROM THE ROAD INTO A PLACE, AND BACK: the picture closes like an iris on where he is, `mid` changes the scene behind
   * it, and it opens again (owner, 2026-12-02: a learning game is a journey — smooth transitions, never a cut).
   */
  const irisBox = $('[data-lx-iris]');
  const iris = (x, y, mid) => {
    irisBox.style.setProperty('--ix', `${Math.round(x)}px`);
    irisBox.style.setProperty('--iy', `${Math.round(y)}px`);
    irisBox.classList.remove('is-open');
    irisBox.classList.add('is-on', 'is-close');
    later(() => {
      mid();
      irisBox.classList.remove('is-close');
      irisBox.classList.add('is-open');
      later(() => irisBox.classList.remove('is-on', 'is-open'), 560);
    }, 440);
  };
  /**
   * THE BADGES (`tracks.js › BADGES`): a feat of the road or of the lesson, said once in a corner, kept in the save and
   * shown on the last card. Never a grade, never taken back.
   */
  const badge = (id) => {
    const b = BADGES.find((x) => x.id === id);
    if (!b || S.badges.includes(id)) return;
    S.badges.push(id);
    write();
    const pop = el(
      `<div class="lx-badge-pop" data-lx-badge-pop="${id}" role="status"><i>${b.icon}</i><span><small>Badge gagné</small><b>${b.name}</b></span></div>`,
    );
    $('[data-lx-fx]').appendChild(pop);
    later(() => pop.remove(), 3600);
  };
  /**
   * THE LANDMARK of a stop (`city.js › landmark`) stands on the pavement and goes by with the road: the place he
   * leaves behind him, the place he brakes in front of.
   */
  const landBox = $('[data-lx-land]');
  const land = { g: null, x: 0 };
  const clearLand = () => {
    landBox.innerHTML = '';
    land.g = null;
  };
  const setLand = (id, x) => {
    // the depot of the crossroads is the couriers' depot he left at the start of the evening
    landBox.innerHTML = `<g transform="translate(${x.toFixed(1)} 480)">${landmark(id === 'depot' ? 'check' : id)}</g>`;
    land.g = landBox.firstElementChild;
    land.x = x;
  };

  // ───────────────────────── the world that rides ─────────────────────────
  // x: where Zéro is across the road (the runs keep him at ZX; the tests' stop lets him ride to a parcel); jumpY: how
  // high he is off the ground; roll: his own wheels' speed when he moves while the world stands still
  const world = {
    scroll: 0,
    speed: 0,
    target: 0,
    lane: 1,
    laneY: LANES[1],
    bob: 0,
    wheel: 0,
    lean: 0,
    boost: 0,
    x: ZX,
    jumpY: 0,
    roll: 0,
    // his body's life: squash (> 0 flat, < 0 tall), a flip in the air (degrees), a wheelie (degrees, eased to `pose`)
    sq: 0,
    spin: 0,
    wheelie: 0,
    pose: 0,
    turbo: false,
  };
  const boost = () => BOOSTS[world.boost];
  let scene = null;
  const setLane = (i) => {
    const n = Math.max(0, Math.min(2, i));
    if (n !== world.lane) sfx.lane();
    world.lane = n;
  };
  const paintSpeed = () => {
    $('[data-lx-boost]').textContent = `×${R.fr(boost(), 1)}`;
    frame.dataset.lxGear = String(world.boost);
  };
  /** → one step faster, ← one step slower — never under the run's own pace (owner, 2026-12-06). */
  const setBoost = (i) => {
    const n = Math.max(0, Math.min(BOOSTS.length - 1, i));
    if (n === world.boost) {
      shake($('[data-lx-speed]'));
      return;
    }
    (n > world.boost ? sfx.up : sfx.down)();
    world.boost = n;
    paintSpeed();
    scene?.onBoost?.();
  };
  $('[data-lx-faster]').onclick = (e) => {
    e.stopPropagation();
    setBoost(world.boost + 1);
  };
  $('[data-lx-slower]').onclick = (e) => {
    e.stopPropagation();
    setBoost(world.boost - 1);
  };
  let trailT = 0;
  const arc = $('[data-lx-arc]');
  const kmh = $('[data-lx-kmh]');
  const rideWorld = (dt) => {
    world.speed += (world.target - world.speed) * Math.min(1, dt * 3);
    world.scroll += world.speed * dt;
    const s = world.scroll;
    layers.far.setAttribute('transform', `translate(${-((s * 0.12) % BOX)} 0)`);
    layers.mid.setAttribute('transform', `translate(${-((s * 0.3) % BOX)} 0)`);
    layers.shops.setAttribute('transform', `translate(${-((s * 0.5) % BOX)} 454)`);
    layers.near.setAttribute('transform', `translate(${-((s * 0.75) % BOX)} 470)`);
    if (land.g) {
      land.x -= world.speed * dt;
      land.g.setAttribute('transform', `translate(${land.x.toFixed(1)} 480)`);
      if (land.x < -420) clearLand();
    }
    layers.dash.setAttribute('transform', `translate(${-(s % 80)} 0)`);
    const before = world.laneY;
    world.laneY += (LANES[world.lane] - world.laneY) * Math.min(1, dt * 12);
    world.lean += ((world.laneY - before) * 1.6 - world.lean) * Math.min(1, dt * 10);
    world.bob += dt * (4 + world.speed / 60);
    world.wheel = (world.wheel + (world.speed + world.roll) * dt * 2.4) % 360;
    const bobY =
      world.jumpY > 0 ? 0 : world.speed > 10 ? Math.sin(world.bob * 2) * 1.6 : Math.sin(world.bob * 0.9) * 1.2;
    world.sq += (0 - world.sq) * Math.min(1, dt * 9);
    world.wheelie += (world.pose - world.wheelie) * Math.min(1, dt * 5);
    const tilt = Math.max(-8, Math.min(8, world.lean)) + world.spin;
    bike.setAttribute(
      'transform',
      `translate(${world.x.toFixed(1)} ${(world.laneY + bobY - world.jumpY).toFixed(1)}) rotate(${(-world.wheelie).toFixed(2)} ${(-58 * BIKE_SCALE).toFixed(1)} 0) rotate(${tilt.toFixed(2)} 0 ${(-52 * BIKE_SCALE).toFixed(1)}) scale(${(BIKE_SCALE * (1 + world.sq * 0.5)).toFixed(3)} ${(BIKE_SCALE * (1 - world.sq)).toFixed(3)})`,
    );
    // his shadow stays on the road, smaller as he flies
    const air = Math.min(1, world.jumpY / 320);
    shadow.setAttribute('cx', world.x.toFixed(1));
    shadow.setAttribute('cy', (world.laneY + 3).toFixed(1));
    shadow.setAttribute('rx', (62 * (1 - air * 0.5)).toFixed(1));
    shadow.setAttribute('opacity', (0.16 * (1 - air * 0.6)).toFixed(3));
    wheels.forEach(({ g, base }) => g.setAttribute('transform', `${base} rotate(${world.wheel.toFixed(1)})`));
    const k = Math.round(world.speed / 9);
    kmh.textContent = String(k);
    arc.style.strokeDasharray = `${Math.min(100, k * 0.9).toFixed(1)} 100`;
    // sparks behind the wheels when he rides faster than the run's pace
    trailT -= dt;
    if ((world.boost > 0 || world.turbo) && world.speed > 150 && trailT <= 0 && scene?.lanes) {
      trailT = world.turbo ? 0.02 : 0.04;
      const sp = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      sp.setAttribute('cx', String(ZX - 54 + rand() * 10));
      sp.setAttribute('cy', String(world.laneY - world.jumpY - 4 - rand() * 16));
      sp.setAttribute('r', String(2 + rand() * 3 + world.boost * 0.4 + (world.turbo ? 3 : 0)));
      sp.setAttribute('class', 'lx-trail');
      if (world.turbo) sp.style.fill = ['#e86fa3', '#f2b84b', '#19a3a8', '#3b6cf6', '#7a6ff0'][Math.floor(rand() * 5)];
      trail.appendChild(sp);
      later(() => sp.remove(), 520);
    }
  };

  on(window, 'keydown', (e) => {
    if (labOn || e.target instanceof HTMLInputElement) return;
    if (modal.classList.contains('is-on')) {
      if (e.key === 'Escape') closeModal();
      return;
    }
    scene?.key?.(e);
  });
  on(window, 'keyup', (e) => !labOn && scene?.keyUp?.(e));
  const laneKeys = (e) => {
    if (['ArrowUp', 'z', 'w', 'Z', 'W'].includes(e.key)) {
      setLane(world.lane - 1);
      e.preventDefault();
    } else if (['ArrowDown', 's', 'S'].includes(e.key)) {
      setLane(world.lane + 1);
      e.preventDefault();
    } else if (['ArrowRight', 'd', 'D'].includes(e.key)) {
      setBoost(world.boost + 1);
      e.preventDefault();
    } else if (['ArrowLeft', 'q', 'Q', 'a', 'A'].includes(e.key)) {
      setBoost(world.boost - 1);
      e.preventDefault();
    }
  };
  const laneClick = (e) => {
    if (!scene?.lanes || e.target.closest('button, .lx-card, .lx-speed, .lx-top, .lx-modal')) return;
    const [, y] = local(e);
    if (y < 482) return;
    let best = 0;
    LANES.forEach((ly, i) => {
      if (Math.abs(ly - 30 - y) < Math.abs(LANES[best] - 30 - y)) best = i;
    });
    setLane(best);
  };
  on(frame, 'pointerdown', laneClick);
  // a tap on the road in a test run: he jumps
  on(frame, 'pointerdown', (e) => {
    if (!modal.classList.contains('is-on')) scene?.tap?.(e);
  });

  $('[data-lx-sound]').onclick = () => {
    soundOn = !soundOn;
    $('[data-lx-sound]').textContent = soundOn ? '🔊' : '🔈';
    opts.onSound?.(soundOn);
    if (soundOn) music.start();
    else {
      music.fade(0.12);
      voice.stop();
    }
  };
  if (X.voice)
    $('[data-lx-voice]').onclick = () => {
      S.voice = !S.voice;
      const b = $('[data-lx-voice]');
      b.classList.toggle('is-on', S.voice);
      b.classList.toggle('is-off', !S.voice);
      b.setAttribute('aria-pressed', String(S.voice));
      write();
      if (S.voice) voice.again();
      else voice.stop();
    };
  $('[data-lx-music]').onclick = () => {
    S.music = !S.music;
    const b = $('[data-lx-music]');
    b.classList.toggle('is-on', S.music);
    b.classList.toggle('is-off', !S.music);
    b.setAttribute('aria-pressed', String(S.music));
    write();
    if (S.music) music.start();
    else music.fade(0.12);
  };
  // his first click or key anywhere wakes the music, if the page had none before
  const wake = () => {
    if (gestured) return;
    gestured = true;
    if (music.wanted) music.start();
    if (voice.state === 'blocked') voice.go();
  };
  on(root, 'pointerdown', wake);
  on(document, 'keydown', wake);
  $('[data-lx-full]').onclick = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else root.requestFullscreen?.()?.catch?.(() => {});
    } catch {
      /* the browser refused: the frame already fills the window */
    }
  };
  on(document, 'fullscreenchange', () => {
    $('[data-lx-full]').classList.toggle('is-on', Boolean(document.fullscreenElement));
    later(fit, 60);
  });
  $('[data-lx-quit]').onclick = () => {
    sfx.tap();
    pauseMenu();
  };

  // ───────────────────────── the pieces every place uses ─────────────────────────
  /** A number he TYPES (owner, 2026-12-05: no number press by press): a caret, the hint « ⌨ tape le nombre ». */
  const field = (label, unit, id) => {
    const node = el(`<label class="lx-field" data-lx-field="${id}"><span class="lx-field__label">${tex(label)}</span>
      <span class="lx-field__row"><input inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="7" data-lx-input="${id}"/>
      <span class="lx-field__unit">${tex(unit)}</span></span><span class="lx-field__hint">⌨ tape le nombre</span></label>`);
    const input = node.querySelector('input');
    on(input, 'input', () => {
      input.value = input.value.replace(/[^\d,.\s]/g, '');
      node.classList.toggle('has-value', input.value.trim() !== '');
    });
    return {
      node,
      input,
      value: () => R.typed(input.value),
      focus: () => later(() => input.focus(), 60),
      clear: () => {
        input.value = '';
        node.classList.remove('has-value');
      },
      lock: (b) => {
        input.disabled = b;
      },
    };
  };
  const button = (label, data, cls = '') =>
    el(`<button class="lx-btn ${cls}" data-lx-btn="${data}">${tex(label)}</button>`);
  /** A panel he can drag aside by its grip (owner, 2026-12-06: « move the card to see what is happening »). */
  const draggable = (node) => {
    const grip = node.querySelector('[data-lx-grip]') ?? node;
    let start = null;
    on(grip, 'pointerdown', (e) => {
      if (e.target.closest('button, input')) return;
      const [x, y] = local(e);
      start = { x, y, dx: Number(node.dataset.dx ?? 0), dy: Number(node.dataset.dy ?? 0) };
      grip.setPointerCapture?.(e.pointerId);
      node.classList.add('is-dragging');
      e.preventDefault();
    });
    on(grip, 'pointermove', (e) => {
      if (!start) return;
      const [x, y] = local(e);
      node.dataset.dx = String(Math.round(start.dx + x - start.x));
      node.dataset.dy = String(Math.round(start.dy + y - start.y));
      node.style.translate = `${node.dataset.dx}px ${node.dataset.dy}px`;
    });
    const stop = () => {
      start = null;
      node.classList.remove('is-dragging');
    };
    on(grip, 'pointerup', stop);
    on(grip, 'pointercancel', stop);
    return node;
  };

  // ───────────────────────── the lesson's windows (« 📘 Fiche », top right, at any moment) ─────────────────────────
  const modal = $('[data-lx-modal]');
  let modalBack = null;
  let fichePause = null;
  let pausedTarget = 0;
  let cardSeq = []; // what his card said when a window opened over it
  function closeModal() {
    if (!modal.classList.contains('is-on')) return;
    modal.classList.remove('is-on');
    fichePause?.dispose?.();
    fichePause = null;
    // a window's reading ends with the window, and 🔁 on his card replays the card again, never the window
    if (voice.seq.some((id) => id.startsWith('win-'))) {
      voice.stop();
      voice.seq = cardSeq;
    }
    modal.innerHTML = '';
    const back = modalBack;
    modalBack = null;
    if (scene?.paused) {
      scene.paused = false;
      world.target = pausedTarget;
    }
    back?.();
  }
  /** The evening waits while a window is open: the bike stops, the run freezes. */
  const holdWorld = () => {
    if (scene && !scene.paused) {
      scene.paused = true;
      pausedTarget = world.target;
      world.target = 0;
    }
  };
  /**
   * THE PAUSE (owner, 2026-12-07, decision 4): ✕ no longer quits at once. « Reprendre », the tests without obstacles
   * (for a student who cannot jump easily: off by default; the parcels still wait for his answer), « Quitter la leçon ».
   */
  const pauseMenu = () => {
    holdWorld();
    modal.innerHTML = '';
    modal.classList.add('is-on');
    modalBack = null;
    const card = el(`<div class="lx-pause" data-lx-pause role="dialog" aria-modal="true" aria-labelledby="lx-pause-h">
      <h2 id="lx-pause-h">⏸ Pause</h2>
      <label class="lx-switch"><input type="checkbox" data-lx-nofoes ${S.noFoes ? 'checked' : ''}/>
        <span><b>Tests sans obstacles</b><small>Pas de plots ni de grignoteurs dans le check-up et la dernière tournée : il suffit d’attraper le colis de ta réponse.</small></span></label>
    </div>`);
    const box = card.querySelector('[data-lx-nofoes]');
    on(box, 'change', () => {
      S.noFoes = box.checked;
      write();
      sfx.tap();
    });
    const row = el('<div class="lx-row lx-row--center"></div>');
    const resume = button('Reprendre ▶', 'resume', 'lx-btn--go');
    const quit = button('Quitter la leçon', 'quit');
    row.append(quit, resume);
    card.appendChild(row);
    modal.appendChild(card);
    resume.onclick = () => {
      sfx.tap();
      closeModal();
    };
    quit.onclick = () => {
      write();
      opts.onExit?.();
    };
    later(() => resume.focus(), 60);
  };
  /** Opens the windows on `key` (or the last he lived). With `then`: a window just lived — « J’ai compris ▶ » goes on. */
  /**
   * « 🗺️ Le plan » (owner, 2026-12-07, `map.js`): the evening's six stops; he goes back to any stop he reached, a
   * teacher's preview to any stop at all. The world waits while it is open; a stop takes him there at once.
   */
  const map = () => {
    sfx.page();
    holdWorld();
    modal.innerHTML = '';
    modal.classList.add('is-on');
    modalBack = null;
    openMap(modal, {
      route: ROUTE,
      stage: S.stage,
      here: hereId,
      finished: S.finished,
      preview: Boolean(opts.preview),
      levels: Object.fromEntries(
        Object.entries(PART_OF).map(([id, part]) => [id, L.barsOf(L.levelOf(S.learn, X[part].key))]),
      ),
      el,
      on,
      close: closeModal,
      onGo: (id) => {
        audio();
        sfx.whoosh();
        if (scene?.paused) scene.paused = false;
        go(SCENES[id]());
      },
    });
  };
  $('[data-lx-map]').onclick = () => map();

  /**
   * « 🧪 LABO » IN THE HEADER (owner, 2026-12-08: « inside the lesson in any stage the student could open the lab … open
   * it and close it and return to the lesson from where he left »). The lab is laid OVER the lesson, inside this root
   * (so it shows in full screen too): nothing of the evening is unmounted. While it is open the bike and the run are
   * held, the voice is paused, the music is silent, the keys do not reach the road and no step waits out its sentence;
   * closing it gives everything back as it was. The platform mounts the lab into `labHost` (`opts.onLab`).
   */
  const labHost = el('<div class="lx-labhost" data-lx-labhost hidden></div>');
  root.appendChild(labHost);
  let labHeld = false;
  let labVoice = false;
  const closeLab = () => {
    if (!labOn) return;
    labOn = false;
    labHost.hidden = true;
    if (labHeld && scene?.paused && !modal.classList.contains('is-on')) {
      scene.paused = false;
      world.target = pausedTarget;
    }
    labHeld = false;
    music.fade();
    if (labVoice) voice.go();
    labVoice = false;
  };
  if (opts.onLab)
    $('[data-lx-lab]').onclick = () => {
      if (labOn) return;
      sfx.tap();
      labOn = true;
      labHeld = Boolean(scene && !scene.paused);
      holdWorld();
      labVoice = voice.state === 'speaking' || voice.state === 'loading';
      voice.pause();
      music.fade();
      labHost.hidden = false;
      opts.onLab(labHost, closeLab);
    };
  const fiche = (key = null, then = null) => {
    sfx.page();
    holdWorld();
    cardSeq = voice.seq.filter((id) => !id.startsWith('win-'));
    modal.innerHTML = '';
    modal.classList.add('is-on');
    modalBack = then;
    fichePause = openFiche(modal, {
      windows: X.windows,
      open: S.keys,
      start: key ?? S.keys.at(-1) ?? Object.keys(X.windows)[0],
      fresh: Boolean(then),
      tex,
      el,
      on,
      later,
      close: closeModal,
      sfx,
      // the window's voice: its idea read when it shows, a ▶ on each block (`win-<key>-<part>`)
      voiced: (id) => Boolean(LINES[id]) && voice.able(),
      speak: (id, auto) => (auto ? voice.play([id], LEAD) : press(id)),
      hush: () => voice.stop(),
      paint: () => paintPlays(),
    });
  };
  $('[data-lx-fiche]').onclick = () => {
    // decision 5: the answer to the question on screen will be « aidée »
    ficheSeen = true;
    fiche();
  };
  /** A place's window, just lived: it joins the fiche (and the save), then opens. */
  const windowOf = (key, then) => {
    if (!S.keys.includes(key)) S.keys.push(key);
    $('[data-lx-fiche-count]').textContent = `${S.keys.length}/4`;
    $('[data-lx-fiche]').classList.remove('is-new');
    void $('[data-lx-fiche]').offsetWidth;
    $('[data-lx-fiche]').classList.add('is-new');
    write();
    sfx.great();
    fiche(key, then);
  };

  /**
   * « L’ATELIER EXPRESS » (owner, 2026-12-07, the plan's diagnosis): the repair of a mistake family, over the evening
   * like a window — the world waits, the card closes on its right choice (`repairs.js`), then `then`.
   */
  const openRepair = (family, p, then) => {
    holdWorld();
    modal.innerHTML = '';
    modal.classList.add('is-on');
    let mended = false;
    modalBack = () => then?.(mended);
    const card = repairCard({ el, tex, sfx, on, later, rand }, { family, ...p }, () => {
      mended = true;
      S.learn = L.repaired(S.learn, family);
      write();
      badge('reparation');
      closeModal();
      say('Réparé ! Reprends là où tu en étais.', 'good');
    });
    modal.appendChild(card);
    say('Atelier express : on répare ça ensemble. Glisse sur le pack, minute après minute.');
  };
  /**
   * WHAT HE KNOWS, told by the places and the tests (`learning.js`): `seen(key)` he lives a skill's place,
   * `ok(key, form)` a first-try success in a form, `miss(family, p, then)` a wrong answer of a family — true when its
   * repair opens (the second of the family; `then(mended)` after it), false when the reason alone is enough.
   */
  const learn = {
    seen(key) {
      S.learn = L.seen(S.learn, key);
      write();
    },
    ok(key, form) {
      const was = L.levelOf(S.learn, key);
      S.learn = L.succeeded(S.learn, key, form);
      write();
      // a level that climbs is said once, where he is (the map and the end card draw the three bars)
      const now = L.levelOf(S.learn, key);
      if (now > was && now >= 2 && X.windows[key])
        toast(`${X.windows[key].icon} ${X.windows[key].title} : ${L.LEVELS[now].toLowerCase()} !`);
    },
    miss(family, p, then) {
      if (!family || !S.learn.families[family]) return false;
      const r = L.missed(S.learn, family);
      S.learn = r.L;
      write();
      if (!r.repair || !canRepair(family)) return false;
      // the place waits from this instant: he cannot answer again (and move on) before the repair opens
      stage.inert = true;
      // once Zéro has said what is wrong with his answer
      afterVoice(() => {
        stage.inert = false;
        openRepair(family, p, then);
      }, 900);
      return true;
    },
    level: (key) => L.levelOf(S.learn, key),
  };

  /**
   * THE BREVET COPY (owner, 2026-12-06: « a game to teach real students who have exams too »): the place's situation as
   * an exam question, its model answer with holes — a number he types, a word he picks. « Vérifier ma copie » marks each
   * hole; a wrong one turns red and is never replaced by the right one. All right: `done()`.
   */
  const brevetCopy = (spec, done) => {
    const card =
      el(`<div class="lx-copy" data-lx-copy><div class="lx-copy__tag">📝 Comme au brevet <small>rédige la réponse</small></div>
      <div class="lx-copy__ask">${spec.ask
        .split(/ (?=\d\) )/)
        .map((part, k) => `<p class="${k ? 'lx-copy__q' : 'lx-copy__given'}">${tex(part)}</p>`)
        .join('')}</div><h4 class="lx-copy__mine">Ta réponse</h4><div class="lx-copy__lines"></div></div>`);
    const holes = [];
    const lines = card.querySelector('.lx-copy__lines');
    spec.lines.forEach((line, li) => {
      const row = el(`<div class="lx-copy__line" data-lx-line="${li}"></div>`);
      line.split(/(\[\[[^\]]+\]\])/).forEach((part) => {
        const m = part.match(/^\[\[([^\]]+)\]\]$/);
        if (!m) {
          if (part) row.insertAdjacentHTML('beforeend', `<span>${tex(part)}</span>`);
          return;
        }
        const words = m[1].split('|');
        if (words.length > 1) {
          const pickBox = el('<span class="lx-pick"></span>');
          let chosen = null;
          R.shuffle(words, rand).forEach((wd) => {
            const b = el(`<button class="lx-pick__w" data-lx-word="${wd.replace(/"/g, '&quot;')}">${tex(wd)}</button>`);
            b.onclick = () => {
              sfx.tap();
              chosen = wd;
              pickBox.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === b));
              pickBox.classList.remove('is-no', 'is-ok');
            };
            pickBox.appendChild(b);
          });
          holes.push({
            node: pickBox,
            line: li,
            ok: () => chosen === words[0],
            filled: () => chosen !== null,
            right: words[0],
          });
          row.appendChild(pickBox);
        } else {
          const input = el(
            `<input class="lx-hole" inputmode="decimal" autocomplete="off" maxlength="7" data-lx-hole/>`,
          );
          on(input, 'input', () => {
            input.value = input.value.replace(/[^\d,.]/g, '');
            input.classList.remove('is-no', 'is-ok');
          });
          const want = R.typed(m[1]);
          holes.push({
            node: input,
            line: li,
            ok: () => R.typed(input.value) === want,
            filled: () => input.value.trim() !== '',
            right: m[1],
          });
          row.appendChild(input);
        }
      });
      lines.appendChild(row);
    });
    const check = button('Vérifier ma copie ✓', 'copy-check', 'lx-btn--go');
    card.appendChild(check);
    // a test's handle: the right fill of each hole, in order (`e2e/ligne-express.mjs`)
    card.lxHoles = holes;
    let checks = 0; // a copy right at its FIRST complete check is a first-try success (`learn.ok(key, 'write')`)
    check.onclick = () => {
      if (holes.some((h) => !h.filled())) {
        sfx.bad();
        say('Complète toute la copie avant de la vérifier : chaque case compte au brevet.', 'bad');
        return;
      }
      checks += 1;
      const bad = holes.filter((h) => !h.ok());
      holes.forEach((h) => {
        h.node.classList.toggle('is-ok', h.ok());
        h.node.classList.toggle('is-no', !h.ok());
      });
      if (bad.length) {
        sfx.bad();
        const rows = [...new Set(bad.map((h) => h.line + 1))];
        say(
          `${bad.length === 1 ? 'Une case ne va pas' : `${bad.length} cases ne vont pas`} : relis la ligne ${rows.join(' et la ligne ')}. Un correcteur la compterait fausse.`,
          'bad',
        );
        return;
      }
      sfx.good(); // the window that follows plays the big chime: never the same jingle twice in a row
      burstAt(card, 'Copie parfaite ✍️');
      say('Copie parfaite : c’est exactement ce qu’un correcteur attend.', 'good');
      check.disabled = true;
      card.querySelectorAll('input, .lx-pick button').forEach((x) => (x.disabled = true));
      afterVoice(() => done(checks === 1), 900); // the window comes once « Copie parfaite » is said
    };
    return card;
  };

  // ───────────────────────── the tests: a platform run, then three parcels to catch ─────────────────────────
  let live = null;
  let runStats = null;
  const GROUND = LANES[2];
  /** Zéro's size on the screen: half his width, and how high his head is over the ground. */
  const HALF = 62;
  const TALL = 116;
  /** The parcels hang this high (the bottom of their box): he catches one when his head reaches it. */
  const HANG = 444;
  const JUMP = 1000;
  const GRAVITY = 2600;
  const FOE = {
    // a « grignoteur »: a little battery-eating bot that rolls towards him — he stomps it (+⚡) or jumps over it
    bot: '<g class="lx-foe"><ellipse cy="-2" rx="26" ry="6" fill="#16203d" opacity=".15"/><g class="lx-foe__body"><circle cy="-26" r="24" fill="#8b93b8" stroke="#16203d" stroke-width="3"/><path d="M-24 -26 a24 24 0 0 1 48 0 Z" fill="#6c7499"/><circle cx="-8" cy="-30" r="8" fill="#fff" stroke="#16203d" stroke-width="2.5"/><circle cx="-10" cy="-30" r="3.5" fill="#e0405e"/><path d="M2 -16 h14 M4 -12 h10" stroke="#16203d" stroke-width="2.5" stroke-linecap="round"/><path d="M-6 -50 l-4 -10 M6 -50 l6 -9" stroke="#16203d" stroke-width="3" stroke-linecap="round"/><circle cx="-10" cy="-61" r="3.5" fill="#ffd25e" stroke="#16203d" stroke-width="2"/><circle cx="12" cy="-60" r="3.5" fill="#ffd25e" stroke="#16203d" stroke-width="2"/></g></g>',
    cone: '<g><ellipse cy="-1" rx="22" ry="5" fill="#16203d" opacity=".15"/><path d="M-16 0 L0 -44 L16 0 Z" fill="#ff8a5c" stroke="#16203d" stroke-width="3"/><rect x="-21" y="-4" width="42" height="7" rx="3" fill="#16203d"/><path d="M-9 -20 h18" stroke="#fff" stroke-width="5"/></g>',
    bolt: '<g class="lx-foe__bolt"><circle r="18" fill="#ffd25e" stroke="#16203d" stroke-width="3"/><path d="M3 -11 L-6 2 H1 L-3 12 L7 -2 H0 Z" fill="#16203d"/></g>',
  };
  /**
   * What he meets between question i and i + 1: one obstacle for the first ones, up to three — and a bolt in the air.
   * « Tests sans obstacles » (the pause, decision 4): the bolt only.
   */
  const stretchOf = (i) => {
    const n = S.noFoes ? 0 : Math.min(3, 1 + Math.floor(i / 3));
    const list = [];
    for (let k = 0; k < n; k += 1) list.push({ kind: rand() < 0.6 ? 'bot' : 'cone', at: ZX + 900 + k * 440 });
    list.push({ kind: 'bolt', at: ZX + 700 + Math.floor(rand() * 2) * 440, high: 150 });
    return list;
  };
  /**
   * A TEST RUN (owner, 2026-12-06: « test the knowledge, not the speed »): for each item { q, gates: [{ text, right,
   * why }] } — first a short stretch of road (cones to jump, grignoteurs to stomp: fun, never a grade), then the three
   * answers fly in from the right as parcels on balloons and TRAVEL WITH HIM (owner, 2026-12-07: « the robot must be
   * walking and the answers must move too with him until he chose the correct answer »): the road never stops, the
   * parcels sway beside him as long as he needs — no clock, no speed control. He rides under one (← →) and jumps
   * (Space, ↑) to catch it, or clicks it. `onAnswer(i, ok, gate, tries)` after each catch (`tries` = 1 on his first);
   * a wrong parcel is marked (never the right one), loses its balloon and falls behind, Zéro says why, and the others
   * keep travelling until he catches the right one — which goes on by itself. Only the first try is scored, by the
   * scene. `segment`: the test's name in the save's « aidée » list (decision 5).
   */
  const parcelRun = ({ segment, count, item, counter, onAnswer, onEnd }) => {
    let i = -1;
    let phase = 'idle';
    let wait = 0.5;
    let vy = 0;
    let auto = -1;
    let wave = null;
    let things = [];
    let parcels = [];
    let invulnerable = 0;
    let tries = 0;
    let clock = 0;
    const CRUISE = 170; // the road's pace while the parcels travel with him
    const held = { l: false, r: false };
    runStats = { jumps: 0, stomps: 0, bumps: 0, cleared: 0, bolts: 0 };
    cargoN = 0;
    paintBike();
    const help = el(
      '<p class="lx-run-help" data-lx-run-help><kbd>Espace</kbd> ou <kbd>↑</kbd> sauter · <kbd>←</kbd><kbd>→</kbd> avancer · ou clique sur un colis</p>',
    );
    stage.appendChild(help);
    const grounded = () => world.jumpY <= 0 && vy <= 0;
    const jump = () => {
      if (!grounded() || phase === 'caught' || phase === 'done') return;
      vy = JUMP;
      world.sq = -0.2;
      runStats.jumps += 1;
      sfx.jump();
    };
    const clearThings = () => {
      things.forEach((t) => t.g.remove());
      things = [];
    };
    const next = () => {
      i += 1;
      parcels.forEach((p) => p.out || p.node.classList.add('is-gone'));
      const old = parcels;
      later(() => old.forEach((p) => p.node.remove()), 500);
      parcels = [];
      tries = 0;
      if (i >= count) {
        phase = 'done';
        live = null;
        clearThings();
        help.remove();
        world.target = 80;
        afterVoice(onEnd); // « 7 bonnes réponses ! », « Multiplicateur fois 4 ! » said to the end before the scene changes
        return;
      }
      wave = item(i);
      live = wave;
      fresh();
      // the question comes WITH its answers (owner, 2026-12-07: « the question and the answers must appear together in
      // one moment »): while the fun stretch runs, only the counter
      ask('🚲 La question arrive avec ses colis…', counter(i));
      clearThings();
      stretchOf(i).forEach((s) => {
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.innerHTML = FOE[s.kind];
        g.dataset.lxFoe = s.kind;
        items.appendChild(g);
        things.push({ ...s, g, x: s.at, done: false, y: GROUND - (s.high ?? 0) });
      });
      world.target = 280;
      phase = 'run';
    };
    /** The road goes on: the three answers fly in from the right on their balloons, A B C, and ride along with him. */
    const hang = () => {
      phase = 'choose';
      world.target = CRUISE;
      clearThings();
      ask(wave.q, counter(i), wave.voice ?? ''); // the question, at the moment its parcels fly in
      const left = Math.round(FW / 2 - 200); // A is out of his reach where he rides: no catch by accident
      parcels = wave.gates.map((g, k) => {
        const node = el(`<button class="lx-parcel" data-lx-parcel="${k}" style="left:${left + k * 290 - 125}px">
          <svg class="lx-parcel__balloon" viewBox="-40 -50 80 120" aria-hidden="true"><path d="M0 34 q-6 14 4 22 q8 8 -2 14" fill="none" stroke="#5b6588" stroke-width="2"/><ellipse cy="-4" rx="30" ry="36" fill="${['#ff8fb1', '#7ec8ff', '#ffd25e'][k]}" stroke="#16203d" stroke-width="3"/><path d="M-4 32 h8 l-4 6 Z" fill="#16203d"/><ellipse cx="-11" cy="-18" rx="7" ry="11" fill="#fff" opacity=".55"/></svg>
          <span class="lx-parcel__box"><b class="lx-parcel__k">${'ABC'[k]}</b><span class="lx-parcel__t">${tex(g.text)}</span></span></button>`);
        node.onclick = (e) => {
          e.stopPropagation();
          choose(k);
        };
        gatesBox.appendChild(node);
        // `off`: how far right of its place it still is (it flies in); `x`: where it is now, sway included
        const base = left + k * 290;
        const off = FW - base + 160 + k * 140;
        node.style.translate = `${off}px 0`;
        return { node, k, base, off, x: base + off, gate: g, out: false, ready: false, drift: 0 };
      });
      // the question is read when its answers fly in (owner, 2026-12-07: it was read during the obstacles, « before the
      // question appears »), after « Bonne réponse ! » if he is still saying it; the first time, how to catch a parcel
      if (i === 0)
        say(
          'Les colis roulent avec toi : prends ton temps. Place-toi dessous et saute pour attraper ta réponse !',
          '',
          {
            voice: [wave.voice, 'run-hint'].filter(Boolean),
            queue: true,
          },
        );
      else if (wave.voice) voice.then([wave.voice]);
    };
    /** The parcels ride along: in from the right, then a slow sway beside him; a dropped one falls behind. */
    const carry = (dt) => {
      clock += dt;
      parcels.forEach((p) => {
        if (p.out) {
          p.drift -= world.speed * dt;
          p.node.style.translate = `${(p.x - p.base + p.drift).toFixed(1)}px 0`;
          return;
        }
        if (p.caught) return;
        p.off += (0 - p.off) * Math.min(1, dt * 2.4);
        if (!p.ready && p.off < 24) {
          p.ready = true;
          p.node.classList.add('is-ready');
        }
        // a gentle sway, neighbours nearly in step: two boxes (250 px on a 290 px pitch) never touch
        p.x = p.base + p.off + Math.sin(clock * 1.3 + p.k * 1.1) * 14;
        p.node.style.translate = `${(p.x - p.base).toFixed(1)}px 0`;
      });
    };
    const choose = (k) => {
      if (phase !== 'choose' || !parcels[k] || parcels[k].out) return;
      auto = k;
    };
    const catchIt = (k) => {
      auto = -1;
      tries += 1;
      const p = parcels[k];
      const ok = p.gate.right;
      p.node.classList.add(ok ? 'is-right' : 'is-wrong', 'is-caught');
      vy = Math.min(vy, 0);
      if (ficheSeen && tries === 1) noteAided(segment, `${segment}-${i + 1}`);
      if (ok) {
        phase = 'caught';
        p.caught = true;
        sfx.good();
        burst(p.x, HANG - 40, '');
        // his parcel goes into the cargo box: the bike fills up as the test goes
        fly(p.x, HANG - 30, '📦', [world.x + 40, GROUND - 90]);
        later(() => {
          cargoN += 1;
          paintBike();
        }, 520);
        onAnswer(i, ok, p.gate, tries);
        wait = 1.1;
        return;
      }
      // HIS parcel only: it loses its balloon and falls behind; the others keep riding with him
      p.out = true;
      sfx.bad();
      shake(p.node);
      later(() => p.node.classList.add('is-dropped'), 420);
      later(() => p.node.remove(), 1700);
      onAnswer(i, ok, p.gate, tries);
    };
    return {
      update(dt) {
        // his body: the jump, and his ride across the road while the world stands still
        if (world.jumpY > 0 || vy > 0) {
          vy -= GRAVITY * dt;
          world.jumpY = Math.max(0, world.jumpY + vy * dt);
          if (world.jumpY <= 0) {
            vy = 0;
            world.sq = 0.24;
            puff(world.x, GROUND);
            if (phase !== 'idle') sfx.tap();
          }
        }
        invulnerable = Math.max(0, invulnerable - dt);
        let move = 0;
        if (phase === 'choose' || phase === 'caught') carry(dt);
        if (phase === 'choose' && auto >= 0) {
          const dx = parcels[auto].x - world.x;
          move = Math.abs(dx) < 6 ? 0 : Math.sign(dx);
          if (Math.abs(dx) < 14 && parcels[auto].ready) jump();
        } else if (phase === 'choose') move = (held.r ? 1 : 0) - (held.l ? 1 : 0);
        if (phase === 'choose') {
          // the road goes on under him; ← → move him along it, beside his parcels
          world.x = Math.max(HALF + 20, Math.min(FW - HALF - 20, world.x + move * 460 * dt));
          world.roll = move * 460;
          // a catch: his head reaches the bottom of a parcel he is under (one that has arrived, not one he dropped)
          if (GROUND - world.jumpY - TALL <= HANG + 4) {
            const k = parcels.findIndex((p) => p.ready && !p.out && Math.abs(p.x - world.x) < 130);
            if (k >= 0) catchIt(k);
          }
        } else {
          world.roll = 0;
          if (phase === 'run') world.x += (ZX - world.x) * Math.min(1, dt * 3);
        }
        if (phase === 'idle') {
          wait -= dt;
          if (wait <= 0) next();
          return;
        }
        if (phase === 'caught') {
          wait -= dt;
          if (wait <= 0) next();
          return;
        }
        if (phase !== 'run') return;
        // the stretch: cones, grignoteurs, a bolt in the air
        things.forEach((t) => {
          const rolling = t.kind === 'bot' && !t.done;
          t.x -= (world.speed + (rolling ? 80 : 0)) * dt;
          if (rolling)
            t.g
              .querySelector('.lx-foe__body')
              ?.setAttribute('transform', `rotate(${((-t.x * 0.6) % 360).toFixed(1)} 0 -26)`);
          t.g.setAttribute('transform', `translate(${t.x.toFixed(1)} ${t.y})${t.squash ? ' scale(1.3 .35)' : ''}`);
          if (t.done) return;
          const dx = Math.abs(t.x - world.x);
          if (t.kind === 'bolt') {
            if (dx < HALF && world.jumpY > 60) {
              t.done = true;
              t.g.classList.add('is-taken');
              runStats.bolts += 1;
              sfx.bolt();
              setBolts(S.bolts + 1);
              fly(t.x, t.y);
            } else if (t.x < world.x - HALF) t.done = true;
            return;
          }
          if (dx < HALF - 8) {
            if (t.kind === 'bot' && world.jumpY > 8 && world.jumpY < 80 && vy < 0) {
              // stomped!
              t.done = true;
              t.squash = true;
              runStats.stomps += 1;
              vy = 620;
              sfx.stomp();
              setBolts(S.bolts + 1);
              burst(t.x, GROUND - 40, '+1 ⚡');
            } else if (world.jumpY < 36 && !invulnerable) {
              // a bump costs nothing (decision 6: the score only goes up)
              t.done = true;
              runStats.bumps += 1;
              invulnerable = 0.8;
              sfx.bump();
              shake($('[data-lx-rider]'));
              cheer('bad');
              t.g.classList.add('is-hit');
            }
          } else if (t.x < world.x - HALF) {
            t.done = true;
            runStats.cleared += 1;
          }
        });
        if (things.every((t) => t.x < world.x - 160 || t.g.classList.contains('is-taken')) && grounded()) hang();
      },
      key(e) {
        if ([' ', 'ArrowUp', 'w', 'W', 'z', 'Z'].includes(e.key)) {
          e.preventDefault();
          if (!e.repeat) jump();
        } else if (['ArrowLeft', 'q', 'Q', 'a', 'A'].includes(e.key)) {
          held.l = true;
          auto = -1;
          e.preventDefault();
        } else if (['ArrowRight', 'd', 'D'].includes(e.key)) {
          held.r = true;
          auto = -1;
          e.preventDefault();
        } else if (['1', '2', '3'].includes(e.key)) choose(Number(e.key) - 1);
      },
      keyUp(e) {
        if (['ArrowLeft', 'q', 'Q', 'a', 'A'].includes(e.key)) held.l = false;
        if (['ArrowRight', 'd', 'D'].includes(e.key)) held.r = false;
      },
      tap(e) {
        if (e.target.closest('button, .lx-card, .lx-top, .lx-modal, .lx-parcel')) return;
        jump();
      },
      leave() {
        world.x = ZX;
        world.jumpY = 0;
        world.roll = 0;
        live = null;
        cargoN = 0;
        paintBike();
      },
      phase: () => phase,
    };
  };
  const runHelp =
    '<p class="lx-keys" data-lx-noread><kbd>Espace</kbd> sauter · <kbd>←</kbd><kbd>→</kbd> avancer · ou un clic sur le colis de ta réponse</p>';

  // ───────────────────────── 0. THE CHECK-UP ─────────────────────────
  const checkScene = () => {
    const C = X.check;
    let run = null;
    let streak = 0;
    return {
      id: 'check',
      run: true,
      enter() {
        route('check');
        world.lane = 2;
        world.target = 0;
        setLand('check', 210);
        say(X.hello, '', { voice: ['hello', 'check-intro'] });
        const card = el(`<div class="lx-card lx-card--center" data-lx-card="check-intro">
          <div class="lx-card__tag">🩺 ${C.title}</div>
          <h2>${C.questions.length} questions avant la leçon</h2>
          <p data-lx-read="check-intro">${C.intro}</p>
          <p class="lx-card__calm">⏳ Aucune question n’est chronométrée : les colis roulent avec toi jusqu’à ta réponse.</p>
          ${runHelp}</div>`);
        const start = button('Je démarre ▶', 'check-start', 'lx-btn--go');
        card.appendChild(start);
        stage.appendChild(card);
        start.onclick = () => {
          sfx.whoosh();
          stage.innerHTML = '';
          say('Saute sur les grignoteurs (ils mangent les batteries) : +1 ⚡ !');
          const answers = [];
          run = parcelRun({
            segment: 'check',
            count: C.questions.length,
            item: (i) => ({ q: C.questions[i].q, gates: R.gatesOf(C.questions[i], rand), voice: `check-q${i + 1}` }),
            counter: (i) => `Question ${i + 1} / ${C.questions.length}`,
            onAnswer: (i, ok, g, tries) => {
              // only his first try is counted; after a miss he keeps choosing until he catches the right parcel
              if (tries > 1) {
                say(ok ? 'Trouvé ! On repart.' : g.why, ok ? 'good' : 'bad');
                return;
              }
              const rebound = answers.length > 0 && answers.at(-1) === false;
              answers.push(ok);
              if (ok) {
                // decision 6: nothing is taken away — a right answer after a miss is a « Rebond »
                streak += 1;
                setBolts(S.bolts + (rebound ? 2 : 1));
                if (rebound) badge('rebond');
                say(
                  rebound
                    ? 'Rebond ! Bien repris : +2 ⚡'
                    : streak >= 3
                      ? `🔥 ${streak} bonnes réponses !`
                      : 'Bonne réponse ! On repart.',
                  'good',
                );
                return;
              }
              say(g.why, 'bad');
            },
            onEnd: () => {
              const rep = R.checkReport(C.questions, answers);
              S.check = { right: rep.right, total: rep.total, missed: rep.missed };
              if (rep.right === rep.total) badge('pret');
              report(rep);
            },
          });
        };
      },
      update: (dt) => run?.update(dt),
      key: (e) => run?.key(e),
      keyUp: (e) => run?.keyUp(e),
      tap: (e) => run?.tap(e),
      leave: () => run?.leave(),
      phase: () => run?.phase(),
    };
  };
  const report = (rep) => {
    ask('');
    say('');
    world.target = 60;
    opts.onModule?.(0);
    const topics = X.check.topics;
    const all = rep.right === rep.total;
    const card = el(`<div class="lx-card lx-card--center lx-report" data-lx-card="check-report">
      <div class="lx-card__tag">🩺 ${X.check.title}</div>
      <div class="lx-score"><b>${rep.right}</b><span>/ ${rep.total}</span></div>
      <h2>${all ? 'Équipement parfait : tu es prêt.' : rep.right >= rep.total - 2 ? 'Presque prêt !' : 'Quelques révisions t’aideront.'}</h2>
      ${
        rep.missed.length
          ? `<p>À revoir (maintenant, ou après la leçon) :</p><div class="lx-links">${rep.missed
              .map((t) => `<button class="lx-link" data-lx-revise="${t}">📗 ${topics[t].name}</button>`)
              .join('')}</div>`
          : '<p>Proportionnalité, image, repère : tout y est.</p>'
      }
    </div>`);
    const goBtn = button(rep.missed.length ? 'Je pars quand même ▶' : 'En route ▶', 'check-go', 'lx-btn--go');
    card.appendChild(goBtn);
    stage.appendChild(card);
    card.querySelectorAll('[data-lx-revise]').forEach((b) => {
      b.onclick = () => {
        write();
        opts.onNext?.(topics[b.dataset.lxRevise].path);
      };
    });
    if (all) sfx.great();
    goBtn.onclick = () => {
      sfx.tap();
      advance('check');
    };
  };

  // ───────────────────────── the ride between two places: a designed track, a jump, a turbo ─────────────────────────
  /** What pace he rides at: the ride's own, times the speed he chose, half as much again in a turbo. */
  const paceOf = () => 300 * boost() * (world.turbo ? 1.5 : 1);
  /** Where a thing of the road is caught or hit: a little ahead of his saddle. */
  const HX = ZX + 10;
  /**
   * A RIDE (`tracks.js`): the road to `toId` is a string of formations of its own — rows and zigzags of bolts, gates
   * of cones, a cone to jump (Space) under an arc of bolts, ramps that throw him in the air for a flip, cars to
   * overtake, grignoteurs to stomp, boost pads. Each pickup fills the TURBO meter (a bump leaves it as it is — decision
   * 6: nothing is ever taken away): full, a few seconds of turbo — faster, the bolts fly to him, nothing stops him.
   * A streak of pickups plays a rising scale. At the end the stop's landmark comes and he brakes in front of it.
   */
  const rideScene = (toId, then) => {
    const target = ROUTE.find((r) => r.id === toId);
    const fromId = R.SEGMENTS[Math.max(0, R.SEGMENTS.indexOf(toId) - 1)];
    // the distance to ride (owner, 2026-12-06: « double and a bit » the first rides): ~23 s at its own pace;
    // faster (→) = sooner there
    const LEN = 7000;
    // THE CALCULATIONS OF THE ROAD (owner, 2026-12-07, decision 1): two at most, bare (no figure, no letter), from the
    // lesson's own computations (`express.rideCalcs`). The road stops at a red light while he types; a wrong result is
    // told by HIS number, and after two misses another calculation comes — the right result is never shown.
    const specs = (X.rideCalcs?.[toId] ?? []).slice(0, 2);
    const AT = specs.length === 1 ? [0.5] : [0.34, 0.67];
    const plan = trackOf(
      toId,
      LEN,
      specs.map((_, k) => AT[k] * LEN),
      rand,
    );
    const worth = worthOf(plan);
    const front = $('[data-lx-front]');
    const things = [];
    let nextK = 0;
    let t = 0;
    let dist = 0;
    let sign = null;
    let got = 0;
    let bumps = 0;
    let ended = false;
    let braking = false;
    let arrived = false;
    let vy = 0;
    let flip = 0;
    let streak = 0;
    let streakT = 0;
    let meter = 0;
    let turboT = 0;
    let safe = 0;
    let calcK = 0;
    let calc = null;
    const grounded = () => world.jumpY <= 0 && vy <= 0;
    const paintTurbo = () => {
      const f = $('[data-lx-turbo-fill]');
      f.style.width = `${Math.round((turboT > 0 ? turboT / TURBO_TIME : meter / TURBO_NEED) * 100)}%`;
    };
    const jump = (power = JUMP) => {
      if (!grounded() || calc || ended) return;
      vy = power;
      world.sq = -0.2;
      sfx.jump();
    };
    const take = (th) => {
      th.done = true;
      th.g.classList.add('is-taken');
      const n = th.kind === 'parcel' ? 3 : 1;
      streak = streakT > 0 ? streak + 1 : 0;
      streakT = 0.75;
      sfx.bolt(streak);
      got += n;
      setBolts(S.bolts + n);
      fly(th.x, th.y, th.kind === 'parcel' ? '📦' : '⚡');
      if (th.kind === 'parcel') burst(th.x, th.y - 30, '+3 📦');
      if (turboT > 0) return;
      const f = fillTurbo(meter, th.kind);
      meter = f.meter;
      if (f.fire) {
        turboT = TURBO_TIME;
        world.turbo = true;
        world.pose = 14;
        frame.classList.add('is-turbo');
        sfx.turbo();
        burst(ZX + 90, world.laneY - 150, 'TURBO ! 🚀');
        badge('turbo');
        if (!calc && !braking) world.target = paceOf();
      }
      paintTurbo();
    };
    const bump = (th) => {
      th.hit = true;
      if (turboT > 0 || safe > 0) return;
      // a bump costs nothing (decision 6): it only slows him down
      bumps += 1;
      safe = 0.9;
      streak = 0;
      sfx.bump();
      shake($('[data-lx-rider]'));
      cheer('bad');
      th.g.classList.add('is-hit');
      if (world.boost > 0) setBoost(world.boost - 1);
    };
    const openCalc = () => {
      const spec = specs[calcK];
      let c = R.calcOf(spec, rand);
      let misses = 0;
      world.target = 0;
      frame.classList.add('has-calc');
      const card = el(`<div class="lx-card lx-calc" data-lx-calc>
        <div class="lx-card__tag">🚦 Feu rouge · calcul ${calcK + 1} / ${specs.length}</div>
        <p class="lx-calc__q" data-lx-calc-q>${tex(`$${c.tex} = \\;?$`)}</p></div>`);
      const f = field('Ton résultat', '', 'calc');
      const ok = button('Valider ✓', 'calc-go', 'lx-btn--go');
      const row = el('<div class="lx-row lx-row--center"></div>');
      row.append(f.node, ok);
      card.appendChild(row);
      stage.appendChild(card);
      calc = { c: () => c };
      f.focus();
      on(f.input, 'keydown', (e) => {
        if (e.key === 'Enter') ok.click();
      });
      ok.onclick = () => {
        const v = f.value();
        const verdict = R.calcVerdict(c, v);
        if (v === null) {
          say(verdict.msg, 'bad');
          f.focus();
          return;
        }
        if (verdict.ok) {
          sfx.good();
          burstAt(card, '+2 ⚡');
          setBolts(S.bolts + 2);
          say('Juste ! Le feu passe au vert.', 'good');
          card.remove();
          frame.classList.remove('has-calc');
          calc = null;
          calcK += 1;
          world.target = paceOf();
          world.pose = 10; // he pulls away on the back wheel
          later(() => !world.turbo && (world.pose = 0), 500);
          afterVoice(() => say(''), 1400); // his card goes once he has said it
          return;
        }
        sfx.bad();
        misses += 1;
        if (misses >= 2) {
          // another calculation of the same kind: the right result of this one is never shown
          c = R.calcOf(spec, rand, c.n);
          misses = 0;
          card.querySelector('[data-lx-calc-q]').innerHTML = tex(`$${c.tex} = \\;?$`);
          say(`${verdict.msg} Un autre calcul :`, 'bad');
        } else say(verdict.msg, 'bad');
        f.clear();
        f.focus();
      };
    };
    /** A thing of the plan comes on the road. */
    const put = (p) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const tint = CAR_TINTS[Math.floor(rand() * CAR_TINTS.length)];
      g.innerHTML =
        p.kind === 'bot' ? FOE.bot : typeof ROAD_ART[p.kind] === 'function' ? ROAD_ART[p.kind](tint) : ROAD_ART[p.kind];
      g.dataset.lxThing = p.kind;
      if (p.air) g.classList.add('is-air');
      items.appendChild(g);
      things.push({ ...p, g, own: 0, x: FW + 200, y: 0, done: false, hit: false, front: false });
    };
    return {
      id: 'ride',
      to: toId,
      lanes: true,
      calc: () => calc?.c().r ?? null,
      // a test's handle: what the ride holds and what he did with it (`e2e/ligne-express.mjs`)
      stats: () => ({
        worth,
        got,
        bumps,
        meter,
        turbo: turboT > 0,
        things: things.length,
        planned: plan.length,
        dist,
        jumpY: world.jumpY,
      }),
      enter() {
        route(toId);
        world.target = paceOf();
        ask(
          `Direction : ${target.icon} ${target.name}`,
          'Attrape les ⚡ et les colis 📦 · Espace : saute · ↑ ↓ : change de voie',
        );
        const bar = el(
          `<div class="lx-trip" data-lx-trip><span>${ROUTE.find((r) => r.id === fromId)?.icon ?? '🏁'}</span><div class="lx-trip__bar"><i data-lx-trip-fill></i><b data-lx-trip-dot>🛵</b></div><span>${target.icon}</span></div>`,
        );
        stage.appendChild(bar);
        // the place he leaves stays behind him on the pavement
        setLand(fromId, 210);
        paintTurbo();
        sfx.bell(); // the cargo bike's bell: a ride starts
      },
      onBoost() {
        if (!braking && !calc) world.target = paceOf();
      },
      update(dt) {
        if (ended) return;
        if (!calc && calcK < specs.length && dist >= AT[calcK] * LEN) openCalc();
        // the ride's clock stops at the red light: he thinks as long as he needs
        if (!calc) t += dt;
        dist += world.speed * dt;
        const p = Math.min(1, dist / LEN);
        const fillBar = stage.querySelector('[data-lx-trip-fill]');
        if (fillBar) {
          fillBar.style.width = `${(p * 100).toFixed(1)}%`;
          stage.querySelector('[data-lx-trip-dot]').style.left = `${(p * 100).toFixed(1)}%`;
        }
        // his jump
        if (world.jumpY > 0 || vy > 0) {
          vy -= GRAVITY * dt;
          world.jumpY = Math.max(0, world.jumpY + vy * dt);
          if (flip) world.spin += flip * dt;
          if (world.jumpY <= 0) {
            vy = 0;
            world.sq = 0.26;
            puff(world.x, world.laneY);
            sfx.tap();
            if (flip) {
              flip = 0;
              world.spin = 0;
              got += 3;
              setBolts(S.bolts + 3);
              burst(world.x + 30, world.laneY - 130, '+3 ⚡ FIGURE !');
              cheer('good');
              badge('figure');
            }
          }
        }
        safe = Math.max(0, safe - dt);
        streakT = Math.max(0, streakT - dt);
        if (turboT > 0) {
          turboT -= dt;
          paintTurbo();
          if (turboT <= 0) {
            turboT = 0;
            world.turbo = false;
            world.pose = 0;
            frame.classList.remove('is-turbo');
            if (!calc && !braking) world.target = paceOf();
            paintTurbo();
          }
        }
        // the plan comes on the road as he rides
        while (nextK < plan.length && plan[nextK].at - dist < FW - HX + 140) {
          put(plan[nextK]);
          nextK += 1;
        }
        const heroY = world.laneY - world.jumpY - 50;
        things.forEach((th) => {
          // a car rides the same way, slower than him; a grignoteur rolls towards him
          if (th.kind === 'car' || th.kind === 'van') th.own += 105 * dt;
          else if (th.kind === 'bot' && !th.done) th.own -= 80 * dt;
          let x = HX + th.at + th.own - dist;
          let y = LANES[th.lane] - (th.air ?? (th.kind === 'bolt' || th.kind === 'parcel' ? 34 : 0));
          const pick = th.kind === 'bolt' || th.kind === 'parcel';
          // the turbo's magnet: what he can pick flies to him
          if (pick && !th.done && turboT > 0 && x - HX < 330 && x - HX > -60)
            th.pull = Math.min(1, (th.pull ?? 0) + dt * 4);
          if (th.pull) {
            x += (HX - x) * th.pull * 0.6;
            y += (heroY - y) * th.pull;
          }
          th.x = x;
          th.y = y;
          if (th.kind === 'bot' && !th.done)
            th.g
              .querySelector('.lx-foe__body')
              ?.setAttribute('transform', `rotate(${((-(th.at + th.own) * 0.6) % 360).toFixed(1)} 0 -26)`);
          th.g.setAttribute(
            'transform',
            `translate(${x.toFixed(1)} ${y.toFixed(1)})${th.squash ? ' scale(1.3 .35)' : ''}`,
          );
          // a thing in a lane nearer than his is drawn over him
          const nearer = LANES[th.lane] > world.laneY + 12 && !pick;
          if (nearer !== th.front) {
            th.front = nearer;
            (nearer ? front : items).appendChild(th.g);
          }
          if (th.done || th.hit) return;
          const dx = x - HX;
          const same = th.lane === world.lane;
          if (pick) {
            const reach = th.pull ? Math.abs(dx) < 70 : same && Math.abs(dx) < 42;
            const height = th.pull || (th.air ? world.jumpY > 36 : world.jumpY < 80);
            if (reach && height) take(th);
            return;
          }
          if (!same) return;
          if (th.kind === 'cone') {
            if (Math.abs(dx) < 34 && world.jumpY < 36) {
              if (turboT > 0) {
                th.done = true;
                th.g.classList.add('is-knocked');
              } else bump(th);
            }
          } else if (th.kind === 'ramp') {
            if (Math.abs(dx) < 34 && grounded()) {
              th.done = true;
              vy = 1250;
              flip = -360 / ((2 * 1250) / GRAVITY);
              world.sq = -0.24;
              sfx.whoosh();
              sfx.jump();
            }
          } else if (th.kind === 'pad') {
            if (Math.abs(dx) < 44 && grounded()) {
              th.done = true;
              th.g.classList.add('is-used');
              if (world.boost < BOOSTS.length - 1) setBoost(world.boost + 1);
              else setBolts(S.bolts + 2);
              world.pose = 12;
              later(() => !world.turbo && (world.pose = 0), 450);
              sfx.whoosh();
              burst(x, y - 60, '⏩');
            }
          } else if (th.kind === 'bot') {
            if (Math.abs(dx) < 50) {
              if (world.jumpY > 8 && world.jumpY < 96 && vy < 0) {
                th.done = true;
                th.squash = true;
                vy = 620;
                got += 2;
                sfx.stomp();
                setBolts(S.bolts + 2);
                burst(x, y - 40, '+2 ⚡');
              } else if (world.jumpY < 36) {
                if (turboT > 0) {
                  th.done = true;
                  th.squash = true;
                } else bump(th);
              }
            }
          } else if (Math.abs(dx) < (th.kind === 'van' ? 116 : 104) && world.jumpY < 60) bump(th);
        });
        for (let k = things.length - 1; k >= 0; k -= 1)
          if (things[k].x < -160) {
            things[k].g.remove();
            things.splice(k, 1);
          }
        // the stop comes: its landmark on the pavement, the sign, and he brakes in front of it
        if (dist > LEN - 1000 && !sign) {
          sign = el(
            `<div class="lx-arrive" data-lx-arrive><span>${target.icon}</span>${target.name}<small>⚡ ${got} / ${worth}${bumps === 0 ? ' · sans accroc !' : ''}</small></div>`,
          );
          stage.appendChild(sign);
          setLand(toId, HX + LEN + 240 - dist);
        }
        if (!braking && !calc && calcK >= specs.length && LEN - dist < world.speed / 3 + 30) {
          braking = true;
          world.target = 0;
          world.pose = 0;
        }
        if (braking && !arrived && (world.speed < 26 || dist >= LEN + 60)) {
          arrived = true;
          puff(world.x, world.laneY, 7);
          sfx.bell();
        }
        if ((arrived || t > 70) && !ended) {
          ended = true;
          if (bumps === 0) badge('as');
          later(
            () =>
              iris(Math.min(FW - 80, Math.max(80, land.g ? land.x : world.x)), 380, () => {
                items.innerHTML = '';
                front.innerHTML = '';
                then();
              }),
            arrived ? 420 : 0,
          );
        }
      },
      key(e) {
        if (e.code === 'Space') {
          e.preventDefault();
          if (!e.repeat) jump();
          return;
        }
        laneKeys(e);
      },
      leave() {
        world.jumpY = 0;
        world.spin = 0;
        world.pose = 0;
        world.turbo = false;
        frame.classList.remove('is-turbo');
        front.innerHTML = '';
      },
    };
  };

  // ───────────────────────── changing scene ─────────────────────────
  const go = (next) => {
    scene?.leave?.();
    stage.innerHTML = '';
    gatesBox.innerHTML = '';
    items.innerHTML = '';
    ask('');
    if (sayBox.parentElement !== frame) frame.insertBefore(sayBox, $('[data-lx-fx]'));
    say('');
    closeModal();
    scene = next;
    fresh();
    // the music plays the whole evening; it goes down in a mission place, where he thinks (owner, 2026-12-07)
    music.place(PLACES.includes(next.id));
    music.start();
    frame.dataset.lxScene = next.id;
    frame.classList.toggle('has-lanes', Boolean(next.lanes));
    frame.classList.toggle('has-run', Boolean(next.run));
    frame.classList.remove('is-end');
    frame.classList.remove('has-calc');
    hopV = 0;
    world.x = ZX;
    world.jumpY = 0;
    world.roll = 0;
    // a place stops the bike: the speed is the runs' affair
    if (!next.lanes && world.boost > 0) {
      world.boost = 0;
      paintSpeed();
    }
    // the hour: a ride takes the whole road to bring the light of where it goes; a stop has its own
    if (next.id === 'ride') eve(hourOf(next.to), 18);
    else if (next.id === 'intro') eve(S.finished ? 0 : hourOf(R.SEGMENTS[S.stage]), 0);
    else eve(hourOf(next.id), 1.5);
    clearLand();
    $('[data-lx-fireworks]').innerHTML = '';
    $('[data-lx-front]').innerHTML = '';
    world.pose = 0;
    world.spin = 0;
    next.enter();
  };

  // ───────────────────────── the four places (`places/*.js`) ─────────────────────────
  const ctx = {
    X,
    S,
    rand,
    stage,
    ask,
    say,
    field,
    button,
    draggable,
    burst,
    burstAt,
    shake,
    sfx,
    later,
    afterVoice,
    on,
    audio,
    route,
    evidence,
    fresh,
    windowOf,
    brevetCopy,
    learn,
    local,
    tex,
    el,
    world,
    badge,
    cheer,
    gain: (n) => setBolts(S.bolts + n),
    shuffle: (list) => R.shuffle(list, rand),
    confetti,
    finish: (segment) => finish(segment),
    advance: (segment) => advance(segment),
  };

  // ───────────────────────── 5. THE LAST ROUND: the final test ─────────────────────────
  const rushScene = () => {
    const Q = X.rush;
    const gen = runOf(
      Q.generators,
      Q.kinds.map((k) => [k, { key: k }]),
      rand,
    );
    let run = null;
    let mult = 1;
    let score = 0;
    let right = 0;
    let sorted = 0; // part 2: the situations judged AND justified at his first try
    const KEYS = Object.keys(X.windows);
    const head = (n, name) => `<div class="lx-card__tag">🏁 ${Q.title} · partie ${n} / 3 — ${name}</div>`;
    /**
     * PART 2 — THE SORT (the plan of 2026-12-07: recognise, DECIDE, produce): four situations, « linéaire » or not,
     * then why. No clock; a situation judged and justified at his first try feeds its skill (the form « decide »).
     */
    function sortPart() {
      ask('');
      world.target = 0;
      const list = R.shuffle(Q.sort ?? [], rand);
      let k = 0;
      const next = () => {
        stage.innerHTML = '';
        if (k >= list.length) {
          problemPart();
          return;
        }
        const s = list[k];
        let first = true;
        const card = el(`<div class="lx-card lx-card--center lx-sortcard" data-lx-card="rush-sort">
          ${head(2, 'le tri')}
          <h2>Linéaire ou pas ? <small>${k + 1} / ${list.length}</small></h2>
          <p class="lx-sortcard__text" data-lx-sort-text>${tex(s.text)}</p>
          <div class="lx-row lx-row--center" data-lx-sort-row></div>
          <div class="lx-sortcard__why" data-lx-sort-why></div></div>`);
        const row = card.querySelector('[data-lx-sort-row]');
        [
          [true, 'Linéaire', 'rush-sort-yes'],
          [false, 'Pas linéaire', 'rush-sort-no'],
        ].forEach(([yes, label, data]) => {
          const b = button(label, data);
          b.onclick = () => {
            if (yes !== s.linear) {
              first = false;
              b.disabled = true;
              sfx.bad();
              say(yes ? Q.sortHint.linear : Q.sortHint.not, 'bad');
              return;
            }
            sfx.good();
            row.querySelectorAll('button').forEach((q) => (q.disabled = true));
            b.classList.add('is-on');
            say('Oui. Et pourquoi ?', 'good');
            card.querySelector('[data-lx-sort-why]').appendChild(
              reasonsBox(ctx, s.reasons, 'rush-sort', (firstWhy) => {
                if (first && firstWhy) {
                  learn.ok(s.key, 'decide');
                  sorted += 1;
                  score += 100;
                  setBolts(S.bolts + 2);
                }
                k += 1;
                later(next, 900);
              }),
            );
          };
          row.appendChild(b);
        });
        stage.appendChild(card);
        if (k === 0) say('Deuxième partie : le tri. Linéaire, ou pas ? Puis la raison.');
      };
      next();
    }
    /**
     * PART 3 — ONE FULL PROBLEM, WRITTEN: the opening question of the evening (`express.hook`) comes back as a brevet
     * exercise — the function, an image, an antecedent, the sentence —, then he answers it again: the end card shows
     * his answer by instinct beside this one.
     */
    function problemPart() {
      stage.innerHTML = '';
      const H = X.hook;
      if (!H) {
        end();
        return;
      }
      const card = el(`<div class="lx-card lx-card--center lx-final" data-lx-card="rush-problem">
        ${head(3, 'le problème de ce soir')}
        <p class="lx-final__lead">📻 La question du début de soirée revient. Cette fois, tu peux la prouver.</p></div>`);
      const copy = brevetCopy(H.problem, (firstTry) => {
        if (firstTry) {
          learn.ok('modeliser', 'write');
          score += 200;
        }
        // line 4 of his copy (« Donc le vélo arrive à temps ») IS his answer of the evening: it is not asked a second
        // time (owner, 2026-12-08: « but I already answered ? »). The copy is only accepted once right, so it is proved.
        S.learn = L.closed(S.learn, H.right);
        write();
        sfx.great();
        say(H.closeRight, 'good');
        afterVoice(end, 1600);
      });
      card.appendChild(copy);
      stage.appendChild(card);
      say('Troisième partie : le problème du début de soirée. Rédige-le comme au brevet.');
      later(() => copy.querySelector('input')?.focus(), 120);
    }
    function end() {
      ask('');
      say('');
      // the stars come from the four skills (two different forms each), not from a raw count (the plan, « la fin »)
      S.learn = L.finished(S.learn, L.dayOf());
      const stars = L.starsOf(S.learn, KEYS);
      S.stars = Math.max(S.stars, stars);
      S.best = Math.max(S.best, score);
      S.finished = true;
      S.stage = R.SEGMENTS.length - 1;
      write();
      if (right === Q.kinds.length && sorted === (Q.sort ?? []).length) badge('sansfaute');
      route('rush');
      endScreen(stars, right, score);
    }
    return {
      id: 'rush',
      run: true,
      // a test's handle: straight to the sort (2) or to the written problem (3)
      part: (n) => (n === 2 ? sortPart() : problemPart()),
      enter() {
        route('rush');
        world.lane = 2;
        world.target = 0;
        setLand('rush', HX + 240);
        // its card is what Zéro reads (`rush-intro`): its words light up, the keys' help apart
        const card = el(`<div class="lx-card lx-card--center" data-lx-card="rush-intro" data-lx-read="rush-intro">
          <div class="lx-card__tag">🏁 ${Q.title}</div>
          <h2>Trois parties, au format du brevet</h2>
          <p><b>1.</b> ${Q.kinds.length} commandes sur la route · <b>2.</b> le tri : linéaire ou pas · <b>3.</b> le problème de ce soir, rédigé.</p>
          <p>Tout ce que tu as découvert ce soir. Tes bonnes réponses font grimper le multiplicateur — il ne redescend jamais.</p>
          <p class="lx-card__calm">⏳ Rien n’est chronométré : prends le temps de réfléchir, comme le jour du brevet.</p>
          ${runHelp}</div>`);
        const b = button('Je pars pour la tournée ▶', 'rush-start', 'lx-btn--go');
        card.appendChild(b);
        stage.appendChild(card);
        // the big card's words, said; Zéro's card carries the ⏸ / 🔁 of that reading
        say('🏁 Prêt pour la dernière tournée ?', '', { voice: ['rush-intro'] });
        b.onclick = () => {
          sfx.whoosh();
          stage.innerHTML = '';
          stage.appendChild(el('<div class="lx-combo" data-lx-combo>×1<small>0 pt</small></div>'));
          let missed = false;
          run = parcelRun({
            segment: 'rush',
            count: Q.kinds.length,
            item: () => {
              const w = gen();
              // its line: the lesson records one for every question the round can deal (owner, 2026-12-07: « the
              // questions of la dernière tournée are not being read »)
              return {
                q: w.q,
                voice: BY_SCREEN.get(w.q),
                gates: w.o.map((text, k) => ({ text, right: k === w.a, why: w.why[k] })),
              };
            },
            counter: (i) => `Commande ${i + 1} / ${Q.kinds.length}`,
            onAnswer: (i, ok, g, tries) => {
              const c = stage.querySelector('[data-lx-combo]');
              // only his first try scores; after a miss he keeps choosing until he catches the right parcel
              if (tries > 1) {
                say(ok ? 'Trouvé ! Commande livrée.' : g.why, ok ? 'good' : 'bad');
                return;
              }
              if (ok) {
                // a first-try parcel feeds its skill (the form « choose »)
                if (Q.keys?.[Q.kinds[i]]) learn.ok(Q.keys[Q.kinds[i]], 'choose');
                // decision 6: the multiplier grows with his right answers and never comes down; « Rebond » after a miss
                right += 1;
                const gain = R.rushGain(right, missed);
                mult = gain.mult;
                score += gain.points;
                setBolts(S.bolts + gain.mult);
                if (missed) badge('rebond');
                say(missed ? 'Rebond ! +50 pt' : mult >= 2 ? `🔥 Multiplicateur ×${mult} !` : 'Livré !', 'good');
                missed = false;
              } else {
                missed = true;
                say(g.why, 'bad');
              }
              c.innerHTML = `×${mult}<small>${R.fr(score)} pt</small>`;
              c.classList.remove('is-pop');
              void c.offsetWidth;
              c.classList.add('is-pop');
            },
            onEnd: sortPart,
          });
        };
      },
      update: (dt) => run?.update(dt),
      key: (e) => run?.key(e),
      keyUp: (e) => run?.keyUp(e),
      tap: (e) => run?.tap(e),
      leave: () => run?.leave(),
      phase: () => run?.phase(),
    };
  };

  /**
   * What the end card says of HIS evening (the plan, « la fin de soirée »): the opening question's two answers side by
   * side, the mistakes he repaired shown as wins, and ONE advice — the single most useful thing to do next.
   */
  const endNotes = () => {
    const H = X.hook;
    const KEYS = Object.keys(X.windows);
    const lines = [];
    if (H && S.learn.opening && S.learn.closing)
      lines.push(
        `<p data-lx-end-hook>📻 « Tu y seras à temps ? » — au départ : <b>${H.labels[S.learn.opening]}</b> · ce soir : <b>${H.labels[S.learn.closing]}</b>${S.learn.closing === H.right ? ' ✓ prouvé' : ''}</p>`,
      );
    const mended = L.familiesMet(S.learn).filter((f) => f.repaired > 0);
    if (mended.length)
      lines.push(
        `<p data-lx-end-mended>🔧 Réparé ce soir : ${mended.map((f) => `<b>${X.families[f.id].icon} ${X.families[f.id].name}</b>`).join(' · ')}</p>`,
      );
    const adv = L.adviceOf(S.learn, KEYS);
    const place = adv.kind === 'redo' && ROUTE.find((r) => X[PART_OF[r.id]]?.key === adv.key);
    lines.push(
      `<p data-lx-end-advice="${adv.kind}">💡 Ton conseil : ${
        place
          ? `repasse par <b>${place.icon} ${place.name}</b> — « ${X.windows[adv.key].title} » n’est pas encore réussi.`
          : adv.kind === 'train'
            ? 'tes quatre fenêtres sont solides : entraîne-toi au format du brevet.'
            : 'reviens demain pour <b>la tournée du lendemain</b> (3 minutes) : elle rend tes fenêtres solides.'
      }</p>`,
    );
    return `<div class="lx-end__notes">${lines.join('')}</div>`;
  };

  /** THE END OF THE EVENING: his stars, the four windows he opened (one click reopens each), then what next. */
  const endScreen = (stars, right, score) => {
    world.target = 60;
    if (world.boost > 0) {
      world.boost = 0;
      paintSpeed();
    }
    stage.innerHTML = '';
    const card = el(`<div class="lx-card lx-card--center lx-end" data-lx-card="end">
      <div class="lx-card__tag">🌙 Fin de la soirée</div>
      <div class="lx-stars">${[0, 1, 2].map((k) => `<span class="${k < stars ? 'is-on' : ''}" style="animation-delay:${k * 0.2}s">★</span>`).join('')}</div>
      <div class="lx-end__stats"><span><b>${right} / ${X.rush.kinds.length}</b> commandes</span><span><b>${R.fr(score)}</b> pt</span><span><b>⚡ ${R.fr(S.bolts)}</b> éclairs</span></div>
      <div class="lx-badges" data-lx-badges>${BADGES.map((b) => `<span class="${S.badges.includes(b.id) ? 'is-on' : ''}" data-lx-badge="${b.id}" title="${b.name} — ${b.how}"><i>${b.icon}</i><small>${b.name}</small></span>`).join('')}</div>
      ${endNotes()}
      <p class="lx-end__lead">Les 4 fenêtres de la leçon — clique pour en revoir une :</p>
      <div class="lx-keys4">${Object.entries(X.windows)
        .map(
          ([k, w]) =>
            `<button data-lx-end-key="${k}"><span class="lx-keys4__icon">${w.icon}</span><b>${tex(w.title)}</b><em>${tex(`$${w.short ?? w.formula}$`)}</em>${L.barsOf(L.levelOf(S.learn, k))}</button>`,
        )
        .join('')}</div>
    </div>`);
    card.querySelectorAll('[data-lx-end-key]').forEach((b) => {
      b.onclick = () => fiche(b.dataset.lxEndKey);
    });
    const row = el('<div class="lx-row lx-row--center"></div>');
    const again = button('Refaire la tournée ↻', 'rush-again');
    const train = button('S’entraîner pour le brevet 🎓', 'end-train');
    const home = button('Terminer la leçon ▶', 'end-home', 'lx-btn--go');
    row.append(again, train, home);
    card.appendChild(row);
    stage.appendChild(card);
    sfx.great();
    burst(FW / 2, 200, '', true);
    confetti(90);
    world.pose = 16; // a wheelie of honour
    // fireworks over the street, beside the card, as long as it is up
    const sky = $('[data-lx-fireworks]');
    const boom = () => {
      if (!card.isConnected) return;
      const x = rand() < 0.5 ? 30 + rand() * 150 : FW - 180 + rand() * 150;
      sky.insertAdjacentHTML(
        'beforeend',
        firework(x, 110 + rand() * 250, ['#ffd25e', '#ff8fb1', '#7ec8ff', '#b9f2c9', '#fff'][Math.floor(rand() * 5)]),
      );
      const g = sky.lastElementChild;
      later(() => g.remove(), 1300);
      if (!modal.classList.contains('is-on')) sfx.boom();
      later(boom, 500 + rand() * 900);
    };
    later(boom, 400);
    // his card goes down to the road: on the end card it would sit on the card's corner
    frame.classList.add('is-end');
    say('Fin de la soirée ! Tout le quartier est livré. Clique sur une fenêtre pour revoir la leçon.');
    again.onclick = () => go(rushScene());
    train.onclick = () => opts.onNext?.(X.training);
    home.onclick = () => opts.onExit?.();
  };

  // ───────────────────────── the evening, in order ─────────────────────────
  const SCENES = {
    check: checkScene,
    borne: () => borneScene(ctx),
    gps: () => gpsScene(ctx),
    convoi: () => convoyScene(ctx),
    crepe: () => crepeScene(ctx),
    depot: () => depotScene(ctx),
    rush: rushScene,
  };
  /** A place done: its module marked, the save moved on, and the ride to the next place. */
  function finish(segment) {
    const module = X[PART_OF[segment]]?.module;
    if (Number.isInteger(module)) opts.onModule?.(module);
    S.stage = Math.max(S.stage, R.SEGMENTS.indexOf(segment) + 1);
    const isNew = !S.orders.includes(segment);
    if (isNew) S.orders.push(segment);
    write();
    delivered(segment, isNew);
  }
  function depart(segment) {
    const nextId = R.SEGMENTS[R.SEGMENTS.indexOf(segment) + 1];
    if (!nextId) return;
    go(rideScene(nextId, () => go(SCENES[nextId]())));
  }
  function advance(segment) {
    S.stage = Math.max(S.stage, R.SEGMENTS.indexOf(segment) + 1);
    write();
    depart(segment);
  }
  /**
   * AN ORDER DELIVERED: the evening is a round of deliveries, and each place done is one — the order's slip
   * (`express.orders`), the round's book where its stamp falls, a tip the first time, then « En route » to the next
   * stop. He leaves when he chooses: nothing here goes on by itself.
   */
  function delivered(segment, isNew) {
    const order = X.orders?.[segment] ?? {};
    const here = ROUTE.find((x) => x.id === segment);
    const nextR = ROUTE.find((x) => x.id === R.SEGMENTS[R.SEGMENTS.indexOf(segment) + 1]);
    const tip = isNew ? 5 : 0;
    ask('');
    say('');
    const card = el(`<div class="lx-card lx-card--center lx-order" data-lx-card="delivered">
      <div class="lx-card__tag">📦 Commande n° ${PLACES.indexOf(segment) + 1} / ${PLACES.length}</div>
      <h2>${tex(order.title ?? here.name)}</h2>
      ${order.note ? `<p>${tex(order.note)}</p>` : ''}
      <div class="lx-carnet" data-lx-carnet>${PLACES.map((id) => {
        const p = ROUTE.find((x) => x.id === id);
        const done = S.orders.includes(id);
        return `<span class="${done ? 'is-done' : ''}${id === segment ? ' is-new' : ''}" data-lx-order="${id}"><i>${p.icon}</i><small>${p.name}</small>${done ? '<b>LIVRÉ</b>' : ''}</span>`;
      }).join('')}</div>
      ${tip ? `<p class="lx-order__tip">Pourboire du client : <b>+${tip} ⚡</b></p>` : ''}
    </div>`);
    const goBtn = button(`En route : ${nextR.icon} ${nextR.name} ▶`, 'deliver-go', 'lx-btn--go');
    card.appendChild(goBtn);
    stage.appendChild(card);
    later(() => {
      sfx.stamp();
      shake(card.querySelector('.is-new'));
      confetti(50);
      cheer('good');
      if (tip) setBolts(S.bolts + tip);
      if (PLACES.every((id) => S.orders.includes(id))) badge('livreur');
    }, 620);
    goBtn.onclick = () => {
      if (goBtn.disabled) return;
      goBtn.disabled = true;
      sfx.whoosh();
      iris(FW / 2, 420, () => depart(segment));
    };
  }

  /**
   * L’ACCROCHE (the plan of 2026-12-07): before the check-up, the depot radios one real problem of the night; he
   * answers by instinct — yes, no, I do not know yet. No mark, nothing judged. The same problem closes the last round,
   * written as at the brevet, and the end card shows both answers.
   */
  /**
   * THE OUTINGS (the plan of 2026-12-07, « les tournées du lendemain »): on later days — 1, 3, 7 and 21 days after the
   * evening (`learning.js › OUTING_DAYS`) — three minutes on the road, five mixed questions of the lesson, one more of
   * his weakest skill. A skill whose questions he all gets right at his first try becomes « solide »: the third bar
   * fills here and nowhere else. A missed day costs nothing: the outing simply waits. `today()` is the real day; a
   * test moves it (`__lx.day(n)`).
   */
  let dayShift = 0;
  const today = () => L.dayOf() + dayShift;
  const OUTING_KINDS = {
    lineaire: ['image', 'reconnaitre'],
    droite: ['point'],
    coefficient: ['coefficient'],
    modeliser: ['antecedent'],
  };
  const outingScene = (k) => {
    const KEYS = Object.keys(X.windows);
    // five questions: one per skill, one more of the skill he knows least (the first of them when all are level)
    const weak = [...KEYS].sort((p, q) => L.levelOf(S.learn, p) - L.levelOf(S.learn, q))[0];
    const plan = [...KEYS.map((key) => [key, OUTING_KINDS[key][0]]), [weak, OUTING_KINDS[weak].at(-1)]];
    const gen = runOf(
      X.rush.generators,
      plan.map(([, kind]) => [kind, { key: kind }]),
      rand,
    );
    const firsts = plan.map(() => false);
    let run = null;
    function end() {
      ask('');
      const rightKeys = KEYS.filter((key) => plan.every(([pk], i) => pk !== key || firsts[i]));
      S.learn = L.outingDone(S.learn, today(), rightKeys);
      write();
      const next = L.nextOutingDay(S.learn);
      stage.innerHTML = '';
      const card = el(`<div class="lx-card lx-card--center lx-outing" data-lx-card="outing-end">
        <div class="lx-card__tag">🌅 ${L.OUTING_NAMES[k]}</div>
        <h2>${rightKeys.length === KEYS.length ? 'Tout est solide !' : `${rightKeys.length} fenêtre${rightKeys.length > 1 ? 's' : ''} sur ${KEYS.length} devien${rightKeys.length > 1 ? 'nent' : 't'} solide${rightKeys.length > 1 ? 's' : ''}`}</h2>
        <div class="lx-keys4">${Object.entries(X.windows)
          .map(
            ([key, w]) =>
              `<button data-lx-end-key="${key}"><span class="lx-keys4__icon">${w.icon}</span><b>${tex(w.title)}</b>${L.barsOf(L.levelOf(S.learn, key))}</button>`,
          )
          .join('')}</div>
        <p class="lx-card__calm" data-lx-outing-next>${
          next === null
            ? 'C’était la dernière tournée : tu es prêt pour le brevet.'
            : `Prochaine tournée dans ${next - today()} jour${next - today() > 1 ? 's' : ''}. Une fenêtre pas encore solide ? Un clic la rouvre.`
        }</p></div>`);
      card.querySelectorAll('[data-lx-end-key]').forEach((b) => {
        b.onclick = () => fiche(b.dataset.lxEndKey);
      });
      const home = button('Terminer ▶', 'outing-home', 'lx-btn--go');
      card.appendChild(home);
      stage.appendChild(card);
      sfx.great();
      confetti(60);
      say('Tournée terminée. Ce que tu retrouves après quelques jours, tu le sais vraiment.', 'good');
      home.onclick = () => (opts.onExit ? opts.onExit() : go(intro()));
    }
    return {
      id: 'outing',
      run: true,
      enter() {
        route('rush');
        world.lane = 2;
        world.target = 0;
        setLand('check', HX + 240);
        const card = el(`<div class="lx-card lx-card--center" data-lx-card="outing-intro">
          <div class="lx-card__tag">🌅 ${L.OUTING_NAMES[k]}</div>
          <h2>Trois minutes, ${plan.length} questions</h2>
          <p>Les idées de la soirée, mélangées. Une fenêtre dont tu retrouves tout du premier coup devient <b>solide</b>.</p>
          <p class="lx-card__calm">⏳ Rien n’est chronométré.</p>${runHelp}</div>`);
        const b = button('En route ▶', 'outing-start', 'lx-btn--go');
        card.appendChild(b);
        stage.appendChild(card);
        say('Une tournée t’attend : cinq questions de la soirée, pour voir ce qui est resté.');
        b.onclick = () => {
          audio();
          sfx.whoosh();
          stage.innerHTML = '';
          run = parcelRun({
            segment: 'rush',
            count: plan.length,
            item: () => {
              const w = gen();
              return {
                q: w.q,
                voice: BY_SCREEN.get(w.q),
                gates: w.o.map((text, n) => ({ text, right: n === w.a, why: w.why[n] })),
              };
            },
            counter: (i) => `Question ${i + 1} / ${plan.length}`,
            onAnswer: (i, ok, g, tries) => {
              if (tries === 1) firsts[i] = ok;
              say(ok ? (tries === 1 ? 'Livré !' : 'Trouvé ! Commande livrée.') : g.why, ok ? 'good' : 'bad');
            },
            onEnd: end,
          });
        };
      },
      update: (dt) => run?.update(dt),
      key: (e) => run?.key(e),
      keyUp: (e) => run?.keyUp(e),
      tap: (e) => run?.tap(e),
      leave: () => run?.leave(),
      phase: () => run?.phase(),
    };
  };

  const hookScene = () => ({
    id: 'hook',
    run: true, // Zéro's card stands on the left, beside the radio's card
    enter() {
      const H = X.hook;
      route('check');
      world.target = 0;
      setLand('check', 210);
      const card = el(`<div class="lx-card lx-card--center lx-hook" data-lx-card="hook">
        <div class="lx-card__tag">${H.radio}</div>
        <h2>${tex(H.ask)}</h2>
        <p class="lx-card__calm">${tex(H.lead)}</p>
        <div class="lx-row lx-row--center" data-lx-hook-row></div></div>`);
      const row = card.querySelector('[data-lx-hook-row]');
      H.answers.forEach(([id, label]) => {
        const b = button(label, `hook-${id}`);
        b.onclick = () => {
          if (row.dataset.done) return;
          row.dataset.done = '1';
          audio();
          sfx.tap();
          b.classList.add('is-on');
          row.querySelectorAll('button').forEach((q) => (q.disabled = true));
          S.learn = L.opened(S.learn, id);
          write();
          say(H.after, 'good');
          afterVoice(() => go(checkScene()), 1500);
        };
        row.appendChild(b);
      });
      stage.appendChild(card);
      say(H.ask);
    },
  });

  const intro = () => ({
    id: 'intro',
    lanes: true,
    enter() {
      world.target = 0;
      route(R.SEGMENTS[S.stage]);
      setLand(S.finished ? 'check' : R.SEGMENTS[S.stage], 210);
      const resume = S.stage > 0 && !S.finished;
      const card = el(`<div class="lx-title" data-lx-card="intro">
        <div class="lx-title__logo"><b>LIGNE</b><i>EXPRESS</i></div>
        <p class="lx-title__lesson">${tex(lesson.text?.title ?? '')}</p>
        <p class="lx-title__sub">${X.subtitle}</p>
        <p class="lx-title__hello">${tex(X.hello)}</p>
        <div class="lx-look" data-lx-look><span class="lx-look__label">Ton vélo</span>
          <span class="lx-look__set">${BIKE_COLORS.map((c) => `<button class="lx-swatch" data-lx-color="${c.id}" title="${c.name}" style="--c:${c.c}" aria-label="Couleur ${c.name}"></button>`).join('')}</span>
          <span class="lx-look__label">Casque</span>
          <span class="lx-look__set">${HELMETS.map((h) => `<button class="lx-helmet" data-lx-helmet="${h.id}" title="${h.name}" aria-label="Casque ${h.name}"><svg viewBox="-40 -140 90 60" aria-hidden="true"><circle cx="2" cy="-98" r="22" fill="#eef3ff" stroke="#16203d" stroke-width="3"/>${helmet(h.id)}</svg></button>`).join('')}</span>
        </div>
      </div>`);
      // decision 2: one free choice of colour and helmet, on the bike he rides behind the card
      const paintLook = () => {
        card.querySelectorAll('[data-lx-color]').forEach((b) => {
          b.classList.toggle('is-on', b.dataset.lxColor === S.look.color);
          b.setAttribute('aria-pressed', String(b.dataset.lxColor === S.look.color));
        });
        card.querySelectorAll('[data-lx-helmet]').forEach((b) => {
          b.classList.toggle('is-on', b.dataset.lxHelmet === S.look.helmet);
          b.setAttribute('aria-pressed', String(b.dataset.lxHelmet === S.look.helmet));
        });
      };
      card.querySelectorAll('[data-lx-color], [data-lx-helmet]').forEach((b) => {
        b.onclick = () => {
          sfx.tap();
          if (b.dataset.lxColor) S.look.color = b.dataset.lxColor;
          else S.look.helmet = b.dataset.lxHelmet;
          paintBike();
          paintLook();
          write();
        };
      });
      paintLook();
      const row = el('<div class="lx-row lx-row--center"></div>');
      const startId = S.finished ? 'check' : R.SEGMENTS[S.stage];
      const label = S.finished
        ? 'Rejouer la soirée ▶'
        : resume
          ? `Reprendre : ${ROUTE.find((r) => r.id === startId).name} ▶`
          : 'C’est parti ▶';
      const start = button(label, 'start', 'lx-btn--go lx-btn--big');
      row.appendChild(start);
      if (S.finished) {
        const rush = button(`${X.rush.title} 🏁`, 'start-rush');
        row.appendChild(rush);
        rush.onclick = () => {
          audio();
          go(rushScene());
        };
      }
      // an outing waits (a later day): it comes first on the card; else the day of the next one is said
      const due = S.finished ? L.outingDue(S.learn, today()) : -1;
      const nextDay = S.finished ? L.nextOutingDay(S.learn) : null;
      if (due >= 0) {
        const out = button(`🌅 ${L.OUTING_NAMES[due]} · 3 min ▶`, 'start-outing', 'lx-btn--go lx-btn--big');
        row.prepend(out);
        start.classList.remove('lx-btn--go', 'lx-btn--big');
        out.onclick = () => {
          audio();
          sfx.whoosh();
          go(outingScene(due));
        };
        card.insertAdjacentHTML(
          'beforeend',
          '<p class="lx-title__outing" data-lx-outing-due>Une tournée t’attend : elle rend tes fenêtres <b>solides</b>.</p>',
        );
      } else if (nextDay !== null) {
        const n = nextDay - today();
        card.insertAdjacentHTML(
          'beforeend',
          `<p class="lx-title__outing" data-lx-outing-wait>🌅 ${L.OUTING_NAMES[S.learn.outings.length]} : dans ${n} jour${n > 1 ? 's' : ''}.</p>`,
        );
      }
      card.appendChild(row);
      stage.appendChild(card);
      start.onclick = () => {
        audio();
        sfx.whoosh();
        if (startId === 'check') go(S.learn.opening === null && X.hook ? hookScene() : checkScene());
        else go(rideScene(startId, () => go(SCENES[startId]())));
      };
    },
    // a hop on the title card: he tries his bike before the evening starts
    update(dt) {
      if (world.jumpY <= 0 && hopV <= 0) return;
      hopV -= GRAVITY * dt;
      world.jumpY = Math.max(0, world.jumpY + hopV * dt);
      if (world.jumpY <= 0) {
        hopV = 0;
        world.sq = 0.24;
        puff(world.x, world.laneY);
      }
    },
    key(e) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (world.jumpY <= 0 && hopV <= 0 && !e.repeat) {
          hopV = JUMP;
          world.sq = -0.2;
          sfx.jump();
        }
        return;
      }
      laneKeys(e);
    },
  });
  let hopV = 0;

  // ───────────────────────── the loop ─────────────────────────
  let raf = 0;
  let last = performance.now();
  const loop = (now) => {
    if (disposed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    rideWorld(dt);
    if (!scene?.paused) scene?.update?.(dt);
    // the music lowers under the fiche and the brevet copies (decision 3)
    duckT -= dt;
    if (duckT <= 0) {
      duckT = 0.25;
      music.duck(modal.classList.contains('is-on') || Boolean(stage.querySelector('[data-lx-copy]')));
    }
    raf = requestAnimationFrame(loop);
  };
  let duckT = 0;
  raf = requestAnimationFrame(loop);
  paintSpeed();
  go(intro());

  // a test's handle in development: where he is, a jump, the lane, the speed, the right gate (`e2e/ligne-express.mjs`)
  if (opts.demo) {
    window.__lx = {
      scene: () => scene?.id,
      jump: (id) => {
        lastInput = performance.now(); // the walk's own jump is not a cut by the lesson
        go(id === 'intro' ? intro() : SCENES[id]());
      },
      rushPart: (n) => scene?.part?.(n),
      // the outings' day, moved by a test: `n` days after today
      day: (n) => {
        dayShift = n;
      },
      lane: (i) => setLane(i),
      boost: (i) => setBoost(i),
      right: () => live?.gates.findIndex((g) => g.right) ?? -1,
      run: () =>
        runStats ? { ...runStats, x: world.x, jumpY: world.jumpY, speed: world.speed, phase: scene?.phase?.() } : null,
      state: () => ({
        ...S,
        boost: world.boost,
        width: FW,
        musicOn: Boolean(music.nodes),
        lab: labOn,
        ducked: music.ducked,
        musicLevel: music.level(),
        musicGain: music.nodes ? music.nodes.out.gain.value : 0,
        recorded: Object.keys(buffers).sort(),
        talking: music.talking,
      }),
      // Zéro's voice: what he says, where he is in it, and the card texts that had no line
      voice: () => ({
        state: voice.state,
        seq: [...voice.seq],
        k: voice.k,
        on: S.voice,
        misses: [...voice.misses],
        asked: [...voice.asked],
        missing: [...missing],
        clips: Object.keys(clips).length,
        // the word lit up now (`.lx-w.is-now`), and how many words the line's element has
        now: follow.now?.textContent ?? null,
        words: follow.shown.length,
        timed: Object.keys(TIMES).length,
        unread: [...follow.unread],
        cuts: [...cuts],
        heard: [...voice.heard],
      }),
      calc: () => scene?.calc?.() ?? null,
      ride: () => scene?.stats?.() ?? null,
      station: () => scene?.station?.() ?? null,
      learn: () => S.learn,
      repair: () => modal.querySelector('[data-lx-repair]'),
      // straight to a ride, to a place's delivery, to the last card (a walk's shortcuts — never a student's path)
      rideTo: (id) => {
        lastInput = performance.now();
        go(rideScene(id, () => go(SCENES[id]())));
      },
      deliver: (id) => finish(id),
      end: (stars = 3, right = 8, score = 2000) => {
        lastInput = performance.now();
        go({ id: 'rush', run: true, enter() {} });
        endScreen(stars, right, score);
      },
      eve: () => eveNow,
      land: () => (land.g ? Math.round(land.x) : null),
      holes: () => stage.querySelector('[data-lx-copy]')?.lxHoles?.map((h) => h.right) ?? [],
    };
  }

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      clearTimeout(toastT);
      clearTimeout(talkT);
      voice.halt();
      music.stop();
      offs.forEach((off) => off());
      try {
        if (document.fullscreenElement === root) document.exitFullscreen?.();
        ac?.close();
      } catch {
        /* already closed */
      }
      if (opts.demo) delete window.__lx;
      root.remove();
    },
  };
}
