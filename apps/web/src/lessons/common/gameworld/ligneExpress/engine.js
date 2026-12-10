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
 * the rides were given two bare calculations — since 2026-12-08 a ride is pure play, nothing to solve; his bike's colour and helmet are chosen free on the
 * title card; music (since 2026-12-07 the owner's own track, playing from the title card to the end — its own 🎵 —,
 * lower in the four places, lower still under the fiche and the copies); ✕ opens a pause whose « tests sans obstacles » is off by default; an answer given after opening the fiche on
 * that question is « aidée » — kept in the save, never sent as evidence; the score only goes up (no combo reset, a
 * « Rebond » after a miss, a bump costs nothing, at least one star); the convoy is a relay between teammates.
 */
import { setSoundPrefs, soundPrefs } from '../../../../sound/service';
import { createAudio } from '../kit2d/audio';
import { createConsole } from '../kit2d/console';
import { createCopy } from '../kit2d/copy';
import {
  createModal,
  createToast,
  createZeroCard,
  headerHtml,
  mapButtonHtml,
  pauseCard,
  sayHtml,
} from '../kit2d/frame';
import * as L from '../kit2d/learning';
import {
  createFx,
  createRoad,
  GRAVITY,
  irisHtml,
  JUMP,
  rideScene as kitRide,
  speedHtml,
  streaksHtml,
  injectRideCss,
  ZX,
} from '../kit2d/ride';
import { createParcelRun, runFoes } from '../kit2d/testRun';
import { cityHtml, createCity, riderHtml } from '../kit2d/city2d';
import { createVoice, LEAD } from '../kit2d/voice';
import { tex } from '../slabYard/engine/tex';
import { runOf } from '../vault/rules';
import { BIKE_COLORS, HELMETS, helmet, zeroBody } from '../kit2d/rideArt';
import { CAR_TINTS, firework, landmark, ROAD_ART } from '../kit2d/city';
import { openFiche } from './fiche';
import { openMap } from './map';
import { borneScene } from './places/borne';
import { convoyScene } from './places/convoy';
import { crepeScene } from './places/crepe';
import { depotScene } from './places/depot';
import { gpsScene } from './places/gps';
import { reasonsBox } from './places/shell';
import { canRepair, repairCard } from './repairs';
import * as R from './rules';
import { BADGES, trackOf } from './tracks';
import './ligneExpress.css';

const H = 768;
const BOX = 1366;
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
  // « Wrong Answer Buzzer » left on 2026-12-10 (its page does not say how it was made): the shared soft thump
  bad: { g: 0.45, spread: 0, src: 'fx/wrong' },
  pour: { g: 0.5, spread: 0.06 },
  boom: { g: 0.35, spread: 0.08 },
  reward: { g: 0.4, spread: 0.05, src: 'fx/reward' },
  bolt: { g: 0.4, spread: 0.06 },
  bump: { g: 0.6, spread: 0.06 },
  whoosh: { g: 0.35, spread: 0.06 },
  jump: { g: 0.35, spread: 0.06 },
  stomp: { g: 0.5, spread: 0.06 },
  bell: { g: 0.35, spread: 0 },
  page: { g: 0.5, spread: 0.05 },
};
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
    noFoes: old?.noFoes === true,
    // decision 5: the answers given after opening the fiche on their question — kept quietly, never sent
    aided: Array.isArray(old?.aided) ? old.aided.slice(-40) : [],
    // the feats of the evening (`tracks.js › BADGES`), and the orders he delivered (the places done)
    badges: Array.isArray(old?.badges) ? old.badges.filter((b) => BADGES.some((x) => x.id === b)) : [],
    orders: Array.isArray(old?.orders) ? old.orders.filter((o) => R.SEGMENTS.includes(o)) : [],
    // what he knows (`learning.js`): the forms each skill was succeeded in, the mistake families met, the outings
    learn: L.learningOf(old?.learn, Object.keys(X.windows), Object.keys(X.families ?? {})),
  };
  // 🎵 and 🗣 are the STUDENT's switches (the sound service, 2026-12-10), no longer kept in this lesson's save
  Object.defineProperty(S, 'music', {
    get: () => soundPrefs().music,
    set: (v) => {
      setSoundPrefs({ music: v });
    },
  });
  Object.defineProperty(S, 'voice', {
    get: () => soundPrefs().voice,
    set: (v) => {
      setSoundPrefs({ voice: v });
    },
  });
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
  let soundOn = opts.sound !== false && soundPrefs().fx;
  let labOn = false; // « 🧪 Labo » is open over the lesson: the evening waits, silent
  /**
   * THE SOUND is kit2d's (`kit2d/audio.js`, 2026-12-08): REAL SOUNDS (owner, 2026-12-07: « integrate real sounds effect
   * into the lesson and a real music »), recordings, CC0, found through Openverse on Freesound —
   * `public/sounds/ligne-express/SOURCES.md`; until a file is ready — or if it never loads — its synthesised tone
   * answers. The meters (`tick`, `charge`) and the lane / speed cues stay synthesised: they follow a number.
   * THE MUSIC (owner, 2026-12-07: decision 3, then « use this music background : Quiet Study Groove.wav », then « the
   * music … running from the beginning to the end with the ability to turn it off; in a mission stage like La borne,
   * the music sound level goes down »): the owner's own track « Quiet Study Groove » (BeaconLaurel53, 2 min 44 s), on by
   * default, on a loop the WHOLE evening; its own 🎵 (kept in the save). Full on the road and in the tests, DOWN in the
   * four mission places (`place`), lower still under the fiche and the brevet copies (`duck`), very low while Zéro
   * speaks, silent while the lab is open. The file sits at −16.6 LUFS: kit2d's default levels are set for that level.
   */
  const A = createAudio({
    folder: 'ligne-express',
    recorded: RECORDED,
    music: 'lesson', // « Quiet Study Groove », now the shared track of every lesson (music/SOURCES.md)
    on: () => soundOn,
    musicOn: () => S.music,
    silent: () => labOn,
  });
  const audio = A.context;
  const { tone, powder, play, buffers } = A;
  const sfx = {
    tap: () => play('tap', () => tone(660, 0.06, 'triangle', 0.05)),
    lane: () => play('whoosh', () => tone(420, 0.07, 'sine', 0.05, 0, 160), 1.6),
    good: () => play('good', () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.07))),
    great: () => play('great', () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.08))),
    bad: () => play('bad', () => tone(220, 0.28, 'sawtooth', 0.05, 0, -90)),
    // `step`: how far he is in a streak of pickups — each one a semitone higher (a scale he plays by riding well)
    bolt: (step = 0) => {
      const rate = 2 ** (Math.min(12, step) / 12);
      play('bolt', () => tone(988 * rate, 0.08, 'square', 0.035, 0, 400), rate);
    },
    turbo: () => {
      play('whoosh', () => tone(392, 0.3, 'sawtooth', 0.045, 0, 600), 0.75);
      play('reward', () => {}, 1.25);
    },
    stamp: () => {
      play('bump', () => tone(110, 0.16, 'square', 0.09, 0, -50));
      play('stomp', () => tone(180, 0.1, 'square', 0.06));
    },
    boom: () =>
      play('boom', () => tone(90 + Math.random() * 60, 0.5, 'sine', 0.05, 0, -40), 0.85 + Math.random() * 0.3),
    bump: () => play('bump', () => tone(130, 0.18, 'square', 0.05, 0, -40)),
    tick: () => tone(1200, 0.03, 'square', 0.02),
    charge: (p) => tone(300 + p * 6, 0.05, 'sine', 0.03),
    // flour, not water (owner, 2026-12-08: « a water sound that does not look like farine »): a dry, soft puff
    pour: () => play('pour', () => powder(0.2, 1500, 0.11)),
    whoosh: () => play('whoosh', () => tone(200, 0.35, 'sawtooth', 0.025, 0, 500)),
    jump: () => play('jump', () => tone(520, 0.12, 'triangle', 0.05, 0, 300)),
    stomp: () => play('stomp', () => [523, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, i * 0.06))),
    bell: () => play('bell', () => [1568, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, i * 0.18))),
    page: () => play('page', () => tone(660, 0.06, 'triangle', 0.05)),
    up: () => tone(520, 0.12, 'triangle', 0.05, 0, 300),
    down: () => tone(520, 0.12, 'triangle', 0.05, 0, -200),
  };

  const music = A.music;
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
  const voiceDir = `${import.meta.env?.BASE_URL ?? '/'}sounds/ligne-express/voice/${X.voice?.dir}/`;
  /**
   * The voice is kit2d's (`kit2d/voice.js`, 2026-12-08): the clips, the words that light up (`data-lx-read`, `.lx-w`),
   * the cut guard (`__lx.voice().cuts`), `afterVoice` — a step waits for the END of the sentence.
   */
  const V = createVoice({
    lines: LINES,
    clipUrl: (id) => `${voiceDir}${id}.mp3`,
    timingsUrl: X.voice ? `${voiceDir}timings.json` : null,
    audio: A,
    root: () => root,
    later,
    prefix: 'lx',
    able: () => S.voice && Boolean(X.voice),
    held: () => labOn,
    onPaint: () => paintVoice(),
  });
  const { voice, afterVoice } = V;

  // ───────────────────────── the frame ─────────────────────────
  const root = el(`<div class="lx-root" data-lx-root>
    <div class="lx-frame">
      ${cityHtml('lx')}
      ${streaksHtml('lx')}
      <div class="lx-gates" data-lx-gates></div>
      ${riderHtml('lx')}
      ${irisHtml('lx')}
      <div class="lx-stage" data-lx-stage></div>
      ${headerHtml({
        prefix: 'lx',
        title: tex(lesson.text?.title ?? X.title),
        centre: mapButtonHtml({ prefix: 'lx', title: 'Le plan de la soirée' }),
        lead: `<span class="lx-bolts" data-lx-bolts>⚡ ${R.fr(S.bolts)}</span>`,
        ficheCount: `${S.keys.length}/4`,
        lab: Boolean(opts.onLab),
        soundOn,
        music: S.music,
        voice: X.voice ? S.voice : null,
      })}
      ${speedHtml('lx')}
      <div class="lx-ask" data-lx-ask></div>
      ${sayHtml({ prefix: 'lx', face: zeroBody('', { legs: false }) })}
      <div class="lx-fx" data-lx-fx></div>
      <div class="lx-toast" data-lx-toast role="status" aria-live="polite"></div>
      <div class="lx-modal" data-lx-modal></div>
    </div>
  </div>`);
  injectRideCss('lx'); // the ride's and the test run's styles (kit2d), once per page
  host.appendChild(root);
  // his gestures: a line cut right after one is HIS choice (he moves on), not a fault of the lesson
  on(root, 'pointerdown', V.touch, true);
  on(window, 'keydown', V.touch, true);
  on(root, 'input', V.touch, true); // a number pasted or filled in is a gesture too
  const frame = root.querySelector('.lx-frame');
  const $ = (s) => root.querySelector(s);
  const stage = $('[data-lx-stage]');
  const gatesBox = $('[data-lx-gates]');
  const items = $('[data-lx-items]');
  const trail = $('[data-lx-trail]');
  const sayBox = $('[data-lx-say]');
  /** The road's world (kit2d/city2d.js — this world's evening city, now every 2D lesson's): the hour, the bike, the landmarks. */
  const city = createCity({
    P: 'lx',
    root,
    frame,
    FW: () => FW,
    look: () => S.look,
    // the depot of the crossroads is the couriers' depot he left at the start of the evening
    landmarkOf: (id) => landmark(id === 'depot' ? 'check' : id),
  });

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
  const { eve, placeOrbs } = city;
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
   * Zéro speaks (kit2d's card, `kit2d/frame.js › createZeroCard`): in a place, his card docks in the place's side column
   * (`data-lx-say-slot`) — it never covers a control. His voice says the line whose `screen` is this text; `o.voice`:
   * the lines to say instead, `o.queue`: after what he is saying, `o.mute`: no voice. A text with no line stops the
   * voice (the card and the voice never disagree). ⏸ / ▶ and 🔁 on his card; a window's ▶ (`paintPlays`, `press`).
   */
  const { say, paintVoice, paintPlays, press } = createZeroCard({
    box: sayBox,
    frame,
    stage,
    fx: $('[data-lx-fx]'),
    V,
    tex,
    on,
    prefix: 'lx',
    hasVoice: Boolean(X.voice),
    onMood: (mood) => cheer(mood),
    root,
  });
  /** A short word in a corner that covers nothing (the fiche's « aidée »): it goes by itself. */
  const toaster = createToast($('[data-lx-toast]'), tex);
  const toast = (text) => toaster.show(text);
  /** His bike as he chose it (decision 2): repainted when he changes its colour or helmet. */
  let cargoN = 0; // the parcels of the test he is riding, stacked on his cargo box
  const paintBike = () => city.paintBike(cargoN);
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
  /** The effects (`kit2d/ride.js › createFx`): a burst, a pickup flying to the counter, dust, a shake, the iris. */
  const { burst, burstAt, shake, fly, puff, iris } = createFx({
    P: 'lx',
    $,
    frame,
    rand,
    later,
    el,
    local,
    trail,
    counter: () => $('[data-lx-bolts]'),
  });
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
  const { land, setLand, clearLand } = city;

  // ───────────────────────── the world that rides (`kit2d/ride.js › createRoad`) ─────────────────────────
  // x: where Zéro is across the road (the runs keep him at ZX; the tests' stop lets him ride to a parcel); jumpY: how
  // high he is off the ground; roll: his own wheels' speed when he moves while the world stands still
  let scene = null;
  const road = createRoad({
    P: 'lx',
    $,
    frame,
    sfx,
    rand,
    later,
    shake,
    trail,
    lanes: () => Boolean(scene?.lanes),
    onBoost: () => scene?.onBoost?.(),
    draw: city.draw,
  });
  const { world, setLane, setBoost, paintSpeed, laneKeys } = road;
  const rideWorld = road.step;

  on(window, 'keydown', (e) => {
    if (labOn || e.target instanceof HTMLInputElement) return;
    if (modal.classList.contains('is-on')) {
      if (e.key === 'Escape') closeModal();
      return;
    }
    scene?.key?.(e);
  });
  on(window, 'keyup', (e) => !labOn && scene?.keyUp?.(e));
  const laneClick = (e) => {
    if (!scene?.lanes || e.target.closest('button, .lx-card, .lx-speed, .lx-top, .lx-modal')) return;
    const best = road.laneAt(local(e)[1]);
    if (best !== null) setLane(best);
  };
  on(frame, 'pointerdown', laneClick);
  // a tap on the road in a test run: he jumps
  on(frame, 'pointerdown', (e) => {
    if (!modal.classList.contains('is-on')) scene?.tap?.(e);
  });

  $('[data-lx-sound]').onclick = () => {
    // 🔊 is the student's EFFECTS switch; 🎵 and 🗣 his music and voice switches — the same values everywhere
    soundOn = !soundOn;
    $('[data-lx-sound]').textContent = soundOn ? '🔊' : '🔈';
    setSoundPrefs({ fx: soundOn });
    opts.onSound?.(soundOn);
  };
  if (X.voice)
    $('[data-lx-voice]').onclick = () => {
      S.voice = !S.voice;
      const b = $('[data-lx-voice]');
      b.classList.toggle('is-on', S.voice);
      b.classList.toggle('is-off', !S.voice);
      b.setAttribute('aria-pressed', String(S.voice));
      if (S.voice) voice.again();
      else voice.stop();
    };
  $('[data-lx-music]').onclick = () => {
    S.music = !S.music;
    const b = $('[data-lx-music]');
    b.classList.toggle('is-on', S.music);
    b.classList.toggle('is-off', !S.music);
    b.setAttribute('aria-pressed', String(S.music));
    music.start();
  };
  // his first click or key anywhere wakes the music, if the page had none before
  const wake = () => {
    if (A.gestured) return;
    A.gesture();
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
  /**
   * kit2d's console pieces (`kit2d/console.js`): a number he TYPES (owner, 2026-12-05: no number press by press — a
   * caret, the hint « ⌨ tape le nombre »), a button, a panel he drags aside by its grip (owner, 2026-12-06).
   */
  const { field, button, draggable } = createConsole({ el, tex, on, later, typed: R.typed, local, prefix: 'lx' });

  // ───────────────────────── the lesson's windows (« 📘 Fiche », top right, at any moment) ─────────────────────────
  const modal = $('[data-lx-modal]');
  let pausedTarget = 0;
  let cardSeq = []; // what his card said when a window opened over it
  /** The evening waits while a window is open: the bike stops, the run freezes. */
  const holdWorld = () => {
    if (scene && !scene.paused) {
      scene.paused = true;
      pausedTarget = world.target;
      world.target = 0;
    }
  };
  /** kit2d's modal (`kit2d/frame.js › createModal`): the world held while it is open, given back when it closes. */
  const M = createModal({
    node: modal,
    onHold: () => holdWorld(),
    // a window's reading ends with the window, and 🔁 on his card replays the card again, never the window
    onClose: () => {
      if (voice.seq.some((id) => id.startsWith('win-'))) {
        voice.stop();
        voice.seq = cardSeq;
      }
    },
    onRelease: () => {
      if (scene?.paused) {
        scene.paused = false;
        world.target = pausedTarget;
      }
    },
  });
  function closeModal() {
    M.close();
  }
  /**
   * THE PAUSE (owner, 2026-12-07, decision 4): ✕ no longer quits at once. « Reprendre », the tests without obstacles
   * (for a student who cannot jump easily: off by default; the parcels still wait for his answer), « Quitter la leçon ».
   */
  const pauseMenu = () => {
    M.open();
    modal.appendChild(
      pauseCard({
        el,
        on,
        button,
        later,
        prefix: 'lx',
        noFoes: S.noFoes,
        noFoesText:
          'Pas de plots ni de grignoteurs dans le check-up et la dernière tournée : il suffit d’attraper le colis de ta réponse.',
        onToggle: (b) => {
          S.noFoes = b;
          write();
          sfx.tap();
        },
        onResume: () => {
          sfx.tap();
          closeModal();
        },
        onQuit: () => {
          write();
          opts.onExit?.();
        },
      }),
    );
  };
  /** Opens the windows on `key` (or the last he lived). With `then`: a window just lived — « J’ai compris ▶ » goes on. */
  /**
   * « 🗺️ Le plan » (owner, 2026-12-07, `map.js`): the evening's six stops; he goes back to any stop he reached, a
   * teacher's preview to any stop at all. The world waits while it is open; a stop takes him there at once.
   */
  const map = () => {
    sfx.page();
    M.open();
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
    cardSeq = voice.seq.filter((id) => !id.startsWith('win-'));
    M.open({ back: then });
    const opened = openFiche(modal, {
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
    M.keep(opened);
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
    let mended = false;
    M.open({ back: () => then?.(mended) });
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
  const brevetCopy = createCopy({
    el,
    tex,
    on,
    sfx,
    say,
    afterVoice,
    burstAt,
    shuffle: (list) => R.shuffle(list, rand),
    typed: R.typed,
    prefix: 'lx',
  });

  // ───────────────────────── the tests: a platform run, then three parcels to catch ─────────────────────────
  let live = null;
  let runStats = null;
  /**
   * A TEST RUN (owner, 2026-12-06: « test the knowledge, not the speed »): the kit's run (`kit2d/testRun.js ›
   * createParcelRun`, ONE source since 2026-12-08) — a short stretch of road, then the three answers as parcels on
   * balloons that travel with him; the parcels he catches stack on his cargo box. `segment`: the test's name in the
   * save's « aidée » list (decision 5).
   */
  const parcelRun = (o) => {
    const run = createParcelRun(
      {
        P: 'lx',
        world,
        fx: { burst, shake, fly, puff },
        rand,
        el,
        tex,
        stage,
        items,
        gates: gatesBox,
        FW: () => FW,
        ask,
        say,
        voice,
        afterVoice,
        later,
        sfx,
        fresh,
        gain: (n) => setBolts(S.bolts + n),
        cheer,
        rider: $('[data-lx-rider]'),
        foeArt: FOE,
        noFoes: () => S.noFoes,
        aided: (segment, key) => ficheSeen && noteAided(segment, key),
        onCargo: (n) => {
          cargoN = n;
          paintBike();
        },
        onLive: (wave) => {
          live = wave;
        },
      },
      o,
    );
    runStats = run.stats;
    return run;
  };
  const FOE = runFoes('lx');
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
            counter: (i) => `Question ${i + 1} / ${C.questions.length}`,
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
  /** Where a thing of the road is caught or hit: a little ahead of his saddle. */
  const HX = ZX + 10;
  /**
   * A RIDE (`kit2d/ride.js › rideScene`, ONE source since 2026-12-08; `tracks.js`): the road to `toId` is a string of
   * formations of its own — rows and zigzags of bolts, gates of cones, a cone to jump (Space) under an arc of bolts,
   * ramps that throw him in the air for a flip, cars to overtake, grignoteurs to stomp, boost pads. Each pickup fills
   * the TURBO meter (a bump leaves it as it is — decision 6: nothing is ever taken away): full, a few seconds of turbo.
   * Pure play, nothing to solve (owner, 2026-12-08). At the end the stop's landmark comes, the
   * arrival sign, and he brakes in front of it.
   */
  const rideScene = (toId, then) => {
    const fromId = R.SEGMENTS[Math.max(0, R.SEGMENTS.indexOf(toId) - 1)];
    return kitRide(
      {
        P: 'lx',
        road,
        fx: { burst, burstAt, shake, fly, puff, iris },
        rand,
        stage,
        frame,
        items,
        front: $('[data-lx-front]'),
        el,
        later,
        ask,
        sfx,
        track: (len, stops) => trackOf(toId, len, stops, rand),
        thingArt: (kind) => {
          const tint = CAR_TINTS[Math.floor(rand() * CAR_TINTS.length)];
          return kind === 'bot'
            ? FOE.bot
            : typeof ROAD_ART[kind] === 'function'
              ? ROAD_ART[kind](tint)
              : ROAD_ART[kind];
        },
        gain: (n) => setBolts(S.bolts + n),
        cheer,
        badge,
        rider: $('[data-lx-rider]'),
        route,
        target: ROUTE.find((r) => r.id === toId),
        from: ROUTE.find((r) => r.id === fromId),
        fromId,
        vehicle: '🛵',
        hint: 'Attrape les ⚡ et les colis 📦 · Espace : saute · ↑ ↓ : change de voie',
        land: { set: setLand, x: () => land.x, has: () => Boolean(land.g) },
        FW: () => FW,
      },
      toId,
      then,
    );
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
          <h2>Linéaire ou pas ? <small>${k + 1} / ${list.length}</small></h2>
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
                voice: V.byScreen.get(w.q),
                gates: w.o.map((text, k) => ({ text, right: k === w.a, why: w.why[k] })),
              };
            },
            counter: (i) => `Commande ${i + 1} / ${Q.kinds.length}`,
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
      <div class="lx-end__stats"><span><b>${right} / ${X.rush.kinds.length}</b> commandes</span><span><b>${R.fr(score)}</b> pt</span><span><b>⚡ ${R.fr(S.bolts)}</b> éclairs</span></div>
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
      <div class="lx-card__tag">📦 Commande n° ${PLACES.indexOf(segment) + 1} / ${PLACES.length}</div>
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
                voice: V.byScreen.get(w.q),
                gates: w.o.map((text, n) => ({ text, right: n === w.a, why: w.why[n] })),
              };
            },
            counter: (i) => `Question ${i + 1} / ${plan.length}`,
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
        V.touch(); // the walk's own jump is not a cut by the lesson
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
      voice: () => V.report(S.voice),
      ride: () => scene?.stats?.() ?? null,
      station: () => scene?.station?.() ?? null,
      learn: () => S.learn,
      repair: () => modal.querySelector('[data-lx-repair]'),
      // straight to a ride, to a place's delivery, to the last card (a walk's shortcuts — never a student's path)
      rideTo: (id) => {
        V.touch();
        go(rideScene(id, () => go(SCENES[id]())));
      },
      deliver: (id) => finish(id),
      end: (stars = 3, right = 8, score = 2000) => {
        V.touch();
        go({ id: 'rush', run: true, enter() {} });
        endScreen(stars, right, score);
      },
      eve: () => city.eveNow(),
      land: () => (land.g ? Math.round(land.x) : null),
      holes: () => stage.querySelector('[data-lx-copy]')?.lxHoles?.map((h) => h.right) ?? [],
    };
  }

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      toaster.dispose();
      V.dispose();
      music.stop();
      offs.forEach((off) => off());
      try {
        if (document.fullscreenElement === root) document.exitFullscreen?.();
      } catch {
        /* already closed */
      }
      A.close();
      if (opts.demo) delete window.__lx;
      root.remove();
    },
  };
}
