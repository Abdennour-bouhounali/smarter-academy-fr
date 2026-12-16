/**
 * KIT2D — A 2D LESSON GAME'S RUNNER (GAME_WORLD.md §0, « kit2d »): the journey every flat world built on kit2d plays,
 * from a lesson's STORY (its `world/story.js`, the template GAME_WORLD.md « kit2d » lists) and the world's own places.
 * The road between them, the stage starts and the test runs are the kit's — Ligne Express's own; every place's scene
 * is the world's (`spec.places`).
 *
 *   mountWorld2d(host, lesson, opts, spec) → { dispose }
 *   opts: the slab yard's shell (`SlabYard`): { save, preview, demo, sound, onSave, onModule, onEvidence, onExit,
 *         onNext, onLab, onScene(id) (each change of scene: the study clock's stage, USAGE_TRACKING.md) }
 *   spec: { id, prefix: 'k2', storyKey: 'story', sounds: '<folder>' (public/sounds/<folder>/),
 *           recorded: { name: { g, spread } }, music: 'music' | null,
 *           art: { face → svg or () → svg (Zéro's card), faceBox? (its viewBox), hook?(story) → svg (the opening
 *                  question's situation, drawn in its card; viewBox hookBox ?? '0 0 400 180') },
 *           scripts?: { <stop>: [formation, …] } (each road's string of formations, kit2d/tracks.js),
 *           places: { <id>: { enter(ctx), leave?() } }, labOf?(box, lab, key, kit) (a window's live lab in the fiche),
 *           … and the optional keys below }
 * THE ROAD IS NOT THE WORLD'S (owner, 2026-12-08: « exactly like the prototype only the questions differ »): the ride,
 * the stage starts and the test runs are Ligne Express's, with its city, its Zéro on his cargo bike, its obstacles and
 * its parcels on balloons (`ride.js`, `testRun.js`, `city2d.js`); a world brings only its places and its questions.
 *
 * THE JOURNEY (A1, A3, A14): the title card → the opening question (« l’accroche », nothing judged) → the check-up
 * (a test run: easy first, no clock, its report links each weak skill to the lesson that teaches it) → for each place
 * of `story.places`: a ride (pure play: lanes, jumps, turbo, bolts) then the place (`enter(ctx)`, the
 * WORLD's module — its five beats, its copy, its window), → the last round in three parts (questions on the road, a
 * sort, the opening problem written as a brevet copy) → the end card (stars from the skills, the windows, ONE advice).
 * The header (A16): « 🗺️ Le plan » (teacher: every stop; student: the stops reached; all once finished), « 📘 Fiche »,
 * « 🧪 Labo » over the held lesson, ⛶ 🔊 🎵 🗣 ✕ (the pause). The voice is never cut (A13): a step waits for the end of
 * the sentence (`afterVoice`).
 *
 * A PLACE'S CONTEXT `ctx` (what `enter(ctx)` gets): story, S (the save), rand, stage, ask, say, afterVoice, touch, toast, sfx,
 * audio, el, tex, on, later, shuffle, field, button, draggable, shell(o) (kit2d's place layout), reasons, estimate,
 * brevetCopy, copyAfterVoice(view, spec, done), windowOf(key, then), learn { seen, ok, miss, level }, evidence(first,
 * key, expected, value), fresh(), graph (kit2d/graph.js), finish() (the place is done: the next ride), prefix.
 * Dev hooks (`opts.demo`): `window.__<prefix>` (`__k2`) — scene(), jump(id), rideTo(id), ride(), run(), lane(i),
 * boost(i), voice(), state(), holes(), right(), map(preview), learn().
 *
 * A WORLD THAT KEEPS ITS OWN SCENES (Ligne Express, the prototype the runner was born from, 2026-12-11: « move Ligne
 * Express onto kit2d's mountWorld2d, keep its places and look, delete its private engine »). Each key is optional; absent,
 * the runner plays exactly as above.
 *   save(old) → { … }    the world's own fields of the save (read from the last save, or `null`), kept in `S` and saved
 *                        with it. The save's tag is the prefix: `{ v: 1, <prefix>: 1, … }` (`savedOf`)
 *   recorded             may be a FUNCTION (the kit's set) → the world's set, which then REPLACES it (`recordedOf`)
 *   route(story) → [{ id, icon, name, key? }]   the stops in order, 'check' first and 'rush' last, when the story
 *                        does not list its places (`stopsOf`); `key` is the skill whose bars the map draws
 *   hourOf(i, n)         the evening's hour of stop i of n (default `city2d.js › hourAt`; `sceneHour`)
 *   map: { spots, title, notes }   « 🗺️ Le plan »'s drawing and words (`kit2d/map.js`)
 *   words: { plan, locked, noFoes }   the map button's title, a locked window's line, the pause's « sans obstacles »
 *   landmarkOf(id) → svg | null   the landmark a stop stands behind on the pavement (default: none)
 *   moodCheers           Zéro's card said `good` / `bad` makes every Zéro on screen smile or wince (`cheer`)
 *   holdBrakes           a window, the pause or the lab BRAKES the road to a stop behind it (the speed comes back when
 *                        it closes) instead of freezing it
 *   own(K) → { scenes, badge(id), route(id), repair, hooks }   the world's own parts, built once on the runner's
 *                        handle `K` (ctx, plus story, S, write, opts, lesson, frame, $, modal, M, A, V, fx, road,
 *                        world, city, cheer, gain, setBolts, fiche, go, advance, rideScene, parcelRun, SCENES, here,
 *                        scene, FW). `scenes` REPLACE or add to the runner's (intro, hook, check, rush, end, a stop's
 *                        id); `badge` and `route` are what the rides call; `repair` stands for `spec.repair`; `hooks`
 *                        join the dev hooks.
 * A SCENE may carry, besides { id, enter, update, key, keyUp, tap, leave, lanes, run, place }: `quiet` (the music at its
 * place level; default: a place of the story), `rider` (Zéro on his bike drawn; default: not in a place of the story),
 * `hour` ([hour, seconds]; default `sceneHour`).
 * The end card sets his opening answer beside the one the closing copy proved; a story may add `hook.proved` (a short
 * KaTeX line, e.g. « $3\,136 = 56 \times 56$ ») printed small under « Tu l’as prouvé » (2026-12-11, `honey-harvest`).
 */
import { numbersOf } from '../vault/rules';
import { tex } from '../slabYard/engine/tex';
import {
  holdMusic,
  report as soundReport,
  setSoundPrefs,
  soundFile,
  soundPrefs,
  soundUrl,
} from '../../../../sound/service';
import { createAudio } from './audio';
import { createConsole, estimate, placeShell, reasonsBox } from './console';
import { copyOver, createCopy } from './copy';
import { el, createLife, createTurns } from './dom';
import { openFiche } from './fiche';
import {
  createModal,
  createToast,
  createZeroCard,
  fitFrame,
  headerHtml,
  mapButtonHtml,
  pauseCard,
  sayHtml,
} from './frame';
import * as G from './graph';
import * as L from './learning';
import { openMap } from './map';
import { KIT_SAY } from './feedback';
import { checkReport, fr, gatesOf, shuffle, typed } from './num';
import {
  createFx,
  createRoad,
  irisHtml,
  LANES,
  rideScene as kitRide,
  speedHtml,
  stageStart,
  streaksHtml,
  ZX,
} from './ride';
import { createTape } from './resume';
import { injectRideCss } from './rideCss';
import { createAnswerBook, createParcelRun, runFoes } from './testRun';
import { trackOf } from './tracks';
import { CAR_TINTS, ROAD_ART } from './city';
import { cityHtml, createCity, hourAt, riderHtml } from './city2d';
import { createVoice } from './voice';
import { stageLines } from './voicePlan';

const H = 768;
const BOX = 1366;
/** The road's grignoteur, cone and bolt: Ligne Express's own. */
const FOES = runFoes('k2');
/** A road with no script of its own (`spec.scripts[stop]`): Ligne Express's first ride. */
const DEFAULT_SCRIPT = ['row', 'hop', 'zig', 'gate', 'hop', 'ramp', 'wave', 'gate', 'row'];

/** The default recorded effects of a world (its folder may have none: the synthesised tones answer). */
/**
 * The recorded effects of a kit2d world (2026-12-10: SOUND.md §3). A world with no recordings of its own plays the SHARED
 * ones — the interface set `fx/` and Ligne Express's ride sounds —, so no world falls back on synthesised beeps; a world
 * that has its own passes `spec.recorded` (a name without `src` is read from its own folder).
 */
export const RECORDED = {
  tap: { g: 0.35, spread: 0.05, src: 'fx/press' },
  good: { g: 0.45, spread: 0, src: 'fx/right' },
  great: { g: 0.5, spread: 0, src: 'fx/level' },
  bad: { g: 0.45, spread: 0, src: 'fx/wrong' },
  jump: { g: 0.4, spread: 0.06, src: 'ligne-express/jump' },
  whoosh: { g: 0.35, spread: 0.06, src: 'ligne-express/whoosh' },
  page: { g: 0.5, spread: 0.05, src: 'ligne-express/page' },
  bonus: { g: 0.4, spread: 0.06, src: 'fx/reward' },
  bump: { g: 0.6, spread: 0.06, src: 'ligne-express/bump' },
  bolt: { g: 0.45, spread: 0, src: 'ligne-express/bolt' },
  stomp: { g: 0.5, spread: 0.05, src: 'ligne-express/stomp' },
  bell: { g: 0.45, spread: 0.03, src: 'ligne-express/bell' },
};

/** The recorded effects a world plays: the kit's set and the world's (`spec.recorded`), or the world's alone when
 * `spec.recorded` is a function of the kit's set. PURE. */
export const recordedOf = (spec = {}) =>
  typeof spec.recorded === 'function' ? spec.recorded(RECORDED) : { ...RECORDED, ...(spec.recorded ?? {}) };

/** The last save, when it is this world's (its tag is the prefix), else null. PURE. */
export const savedOf = (save, prefix = 'k2') => (save && save.v === 1 && save[prefix] ? save : null);

/**
 * Where he left the lesson, read from a save: { here: the stop he was in or null, tapes: { <stage>: its tape }
 * (resume.js), runs: { <test>: { id, i, firsts } } (each test: the question reached, his first tries; a save's older
 * single `run` is read into it), aided?: the stage in which he read the fiche }. PURE.
 */
export const whereOf = (at) => {
  const plain = (o) => Boolean(o) && typeof o === 'object' && !Array.isArray(o);
  const tapes = Object.entries(plain(at?.tapes) ? at.tapes : {}).filter(
    ([, t]) => Number.isFinite(t?.s) && Array.isArray(t.p) && Array.isArray(t.l),
  );
  const isRun = (r) => plain(r) && Number.isInteger(r.i) && Array.isArray(r.firsts);
  // one run per test (the check-up, the last round): a visit to one never touches the other's; `run`: a save of before
  const runs = Object.entries(plain(at?.runs) ? at.runs : {}).filter(([, r]) => isRun(r));
  if (isRun(at?.run) && typeof at.run.id === 'string' && !runs.some(([k]) => k === at.run.id))
    runs.push([at.run.id, at.run]);
  return {
    here: typeof at?.here === 'string' ? at.here : null,
    tapes: Object.fromEntries(tapes),
    runs: Object.fromEntries(runs),
    // the stage in which he read the fiche (its answers count as « aidées »)
    ...(typeof at?.aided === 'string' ? { aided: at.aided } : {}),
  };
};

/**
 * The stops of a lesson: the check-up, the story's places, the last round — or the world's own `route` (its first
 * stop 'check', its last 'rush'). → { ROUTE: [{ id, icon, name }], PLACES, SEGMENTS: [id] }. PURE.
 */
export function stopsOf(story, route = null) {
  const ROUTE = route ?? [
    { id: 'check', icon: '🩺', name: story.check.title ?? 'Le check-up' },
    ...story.places.map((p) => ({ id: p.id, icon: p.icon, name: p.name })),
    { id: 'rush', icon: '🏁', name: story.rush.title ?? 'La dernière épreuve' },
  ];
  const PLACES = route ? route.filter((r) => r.id !== 'check' && r.id !== 'rush') : story.places;
  return { ROUTE, PLACES, SEGMENTS: ROUTE.map((r) => r.id) };
}

/**
 * The evening's hour of a scene and how long the light takes to come: the stop it is (a ride: the stop it goes to),
 * else the stop he reached; a ride takes the whole road (18 s), a stop 1.5 s. A scene's own `hour` wins. PURE.
 */
export function sceneHour(next, { segments, stage = 0, hourOf = hourAt }) {
  if (next.hour) return next.hour;
  const at = segments.indexOf(next.place ?? next.id);
  const n = segments.length;
  return [hourOf(at < 0 ? Math.min(stage, n - 1) : at, n), next.lanes ? 18 : 1.5];
}

/** What a story must hold before a world plays it → [sentences]; [] when it can be played. PURE. */
export function storyErrors(story) {
  const e = [];
  const need = (ok, what) => ok || e.push(what);
  need(story && typeof story === 'object', 'story: an object');
  if (!story) return e;
  need(typeof story.title === 'string' && story.title, 'story.title');
  need(typeof story.hello === 'string', 'story.hello');
  need(story.hook?.ask && Array.isArray(story.hook?.answers), 'story.hook: ask, answers');
  need(story.hook?.problem?.ask && Array.isArray(story.hook?.problem?.lines), 'story.hook.problem: ask, lines');
  need(Array.isArray(story.check?.questions) && story.check.questions.length > 0, 'story.check.questions');
  for (const q of story.check?.questions ?? []) {
    need(q.q && q.right && Array.isArray(q.wrong) && q.wrong.length === 2, `check « ${q.q} »: q, right, two wrong`);
    need(story.check.topics?.[q.topic], `check « ${q.q} »: its topic « ${q.topic} » in check.topics`);
  }
  need(Array.isArray(story.places) && story.places.length > 0, 'story.places');
  for (const p of story.places ?? []) {
    need(p.id && p.name && p.icon, `place ${p.id}: id, name, icon`);
    need(!p.key || story.windows?.[p.key], `place ${p.id}: its key « ${p.key} » in windows`);
  }
  need(!story.rideCalcs, 'story.rideCalcs: none — the ride between the stages is pure play (owner, 2026-12-08)');
  need(story.windows && Object.keys(story.windows).length > 0, 'story.windows');
  for (const [k, w] of Object.entries(story.windows ?? {}))
    need(
      w.icon && w.title && w.idea && w.formula && Array.isArray(w.method) && w.trap && w.exam?.ask,
      `window ${k}: icon, title, idea, formula, method, trap, exam`,
    );
  need(Array.isArray(story.rush?.questions) && story.rush.questions.length > 0, 'story.rush.questions');
  return e;
}

export function mountWorld2d(host, lesson, opts = {}, spec = {}) {
  const P = spec.prefix ?? 'k2';
  const X = lesson[spec.storyKey ?? 'story'];
  if (!X) throw new Error(`${spec.id ?? 'world2d'}: the lesson has no \`${spec.storyKey ?? 'story'}\` content`);
  const art = spec.art ?? {};
  const { ROUTE, PLACES, SEGMENTS } = stopsOf(X, spec.route?.(X) ?? null);
  const KEYS = Object.keys(X.windows);
  const rand = Math.random;
  const life = createLife();
  const { later, on } = life;
  // what a scene plans (a timer, the end of a sentence) dies when he leaves it
  const turns = createTurns();
  // … and goes through the stage's tape (resume.js: he comes back exactly where he left)
  let rec = null;
  const sceneLater = (fn, ms) => rec.later(fn, ms);

  // ───────────────────────── the save ─────────────────────────
  const old = savedOf(opts.save, P);
  const S = {
    stage: Math.min(old?.stage ?? 0, SEGMENTS.length - 1),
    finished: Boolean(old?.finished),
    check: old?.check ?? null,
    stars: old?.stars ?? 0,
    keys: Array.isArray(old?.keys) ? old.keys.filter((k) => KEYS.includes(k)) : [],
    noFoes: old?.noFoes === true,
    bolts: Number.isFinite(old?.bolts) ? old.bolts : 0,
    aided: Array.isArray(old?.aided) ? old.aided.slice(-40) : [],
    learn: L.learningOf(old?.learn, KEYS, Object.keys(X.families ?? {})),
    ...(spec.save?.(old) ?? {}),
    where: whereOf(old?.where),
  };
  // 🎵 and 🗣 are the STUDENT's switches (the sound service), the same values in every lesson and outside them; they are
  // not kept in the lesson's save any more (2026-12-10). Not enumerable: `write()` never saves them.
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
  let unsaved = 0; // the timer of a gesture kept on the tape and not yet in the save
  let moved = false; // the scene's motion grew on the tape since the last save (saved with a gesture, or on leaving)
  const write = () => {
    if (rec?.replaying()) return;
    clearTimeout(unsaved);
    unsaved = 0;
    moved = false;
    opts.onSave?.({ v: 1, [P]: 1, ...S });
  };
  let ficheSeen = false;
  const fresh = () => {
    ficheSeen = false;
  };
  /** A first answer on a stop he had not passed yet: the server's evidence; « aidée » after the fiche, never sent. */
  const evidence = (segment, first, key, expected, value) => {
    const passed = S.finished ? SEGMENTS.length : S.stage; // live: a stop passed in this very visit sends nothing again
    if (rec.replaying() || !first || opts.preview || SEGMENTS.indexOf(segment) < passed) return;
    if (ficheSeen) {
      noteAided(segment, key);
      return;
    }
    opts.onEvidence?.('trainer', numbersOf(key, [expected])([value]));
  };
  /** An answer given after he opened the fiche on that question: kept as « aidée », never sent (said once). */
  let aidedSaid = false;
  const noteAided = (segment, key) => {
    S.aided.push({ segment, key });
    if (S.aided.length > 40) S.aided.shift();
    write();
    if (aidedSaid) return;
    aidedSaid = true;
    toast('📘 Tu as relu la fiche avant de répondre : bon réflexe. Cette réponse compte comme « aidée ».');
  };

  // ───────────────────────── the sound and the voice ─────────────────────────
  let soundOn = opts.sound !== false && soundPrefs().fx;
  let labOn = false;
  const A = createAudio({
    folder: spec.sounds ?? spec.id,
    recorded: recordedOf(spec),
    music: spec.music === undefined ? 'lesson' : spec.music,
    on: () => soundOn && !rec?.replaying(),
    musicOn: () => S.music,
    silent: () => labOn,
  });
  const { tone, play } = A;
  const sfx = {
    tap: () => play('tap', () => tone(660, 0.06, 'triangle', 0.05)),
    good: () => play('good', () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.07))),
    great: () => play('great', () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.08, i * 0.08))),
    bad: () => play('bad', () => tone(220, 0.28, 'sawtooth', 0.05, 0, -90)),
    jump: () => play('jump', () => tone(520, 0.12, 'triangle', 0.05, 0, 300)),
    whoosh: () => play('whoosh', () => tone(200, 0.35, 'sawtooth', 0.025, 0, 500)),
    page: () => play('page', () => tone(660, 0.06, 'triangle', 0.05)),
    bonus: () => play('bonus', () => tone(988, 0.08, 'square', 0.035, 0, 400)),
    bump: () => play('bump', () => tone(130, 0.18, 'square', 0.05, 0, -40)),
    // the ride's and the test run's sounds (Ligne Express's own, kit2d/ride.js)
    lane: () => play('whoosh', () => tone(420, 0.07, 'sine', 0.05, 0, 160), 1.6),
    bolt: (step = 0) => {
      const rate = 2 ** (Math.min(12, step) / 12);
      play('bolt', () => tone(988 * rate, 0.08, 'square', 0.035, 0, 400), rate);
    },
    turbo: () => {
      play('whoosh', () => tone(392, 0.3, 'sawtooth', 0.045, 0, 600), 0.75);
      play('bonus', () => {}, 1.25);
    },
    stomp: () => play('stomp', () => [523, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.07, i * 0.06))),
    bell: () => play('bell', () => [1568, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.04, i * 0.18))),
    up: () => play('tap', () => tone(520, 0.12, 'triangle', 0.05, 0, 300), 1.25),
    down: () => play('tap', () => tone(520, 0.12, 'triangle', 0.05, 0, -200), 0.8),
    ...(spec.sfx?.({ tone, play, powder: A.powder }) ?? {}),
  };
  const LINES = X.voice?.lines ?? {};
  const voiceDir = `${spec.sounds ?? spec.id}/voice/${X.voice?.dir}/`;
  const V = createVoice({
    lines: LINES,
    clipUrl: (id) => soundUrl(`${voiceDir}${id}`),
    timingsUrl: X.voice ? soundFile(`${voiceDir}timings.json`) : null,
    audio: A,
    root: () => root,
    later,
    prefix: P,
    able: () => S.voice && Boolean(X.voice) && !rec?.replaying(),
    held: () => labOn,
    onPaint: () => card.paintVoice(),
  });
  const { voice, afterVoice } = V;
  /** The clips of these stages are downloaded ahead (voicePlan.js), unless he has turned the voice off. */
  let warmed = ['intro'];
  const warmStages = (...stages) => {
    const ids = stages.filter(Boolean).flatMap((id) => stageLines(X, id, LINES));
    if (!ids.length) return Promise.resolve(); // a scene with no line of its own: what was begun goes on
    warmed = stages;
    return S.voice ? V.warm([...new Set(ids)]) : Promise.resolve();
  };
  // the music's file leaves the line to his first sentence
  const musicMayLoad = holdMusic();
  warmStages('intro').then(musicMayLoad);
  const sceneAfterVoice = (fn, min) => rec.afterVoice(fn, min);

  // ───────────────────────── the frame ─────────────────────────
  const root = el(`<div class="${P}-root" data-${P}-root data-world="${spec.id ?? ''}">
    <div class="${P}-frame">
      ${cityHtml(P)}
      ${streaksHtml(P)}
      <div class="${P}-gates" data-${P}-gates></div>
      ${riderHtml(P)}
      ${irisHtml(P)}
      <div class="${P}-stage" data-${P}-stage></div>
      ${headerHtml({
        prefix: P,
        title: tex(lesson.text?.title ?? X.title),
        centre: mapButtonHtml({ prefix: P, title: spec.words?.plan ?? 'Le plan de la leçon' }),
        lead: `<span class="${P}-bolts" data-${P}-bolts>⚡ ${fr(S.bolts)}</span>${X.lead ? `<span class="${P}-lead" data-${P}-lead>${X.lead}</span>` : ''}`,
        ficheCount: `${S.keys.length}/${KEYS.length}`,
        lab: Boolean(opts.onLab),
        soundOn,
        music: S.music,
        voice: X.voice ? S.voice : null,
      })}
      ${speedHtml(P)}
      <div class="${P}-ask" data-${P}-ask></div>
      ${sayHtml({ prefix: P, face: (typeof art.face === 'function' ? art.face() : art.face) ?? '', ...(art.faceBox ? { viewBox: art.faceBox } : {}) })}
      <div class="${P}-fx" data-${P}-fx></div>
      <div class="${P}-toast" data-${P}-toast role="status" aria-live="polite"></div>
      <div class="${P}-modal" data-${P}-modal></div>
    </div>
  </div>`);
  injectRideCss(P); // the ride's and the test run's styles, once per page
  host.appendChild(root);
  on(root, 'pointerdown', V.touch, true);
  on(root, 'pointerup', V.touch, true); // letting go of a dragged piece is his gesture too: a drop's verdict cuts by HIS choice
  on(window, 'keydown', V.touch, true);
  on(root, 'input', V.touch, true);
  on(root, 'click', V.touch, true); // a press on a choice is his gesture, even a click with no pointer (keyboard, a walk)
  const $ = (s) => root.querySelector(s);
  const frame = $(`.${P}-frame`);
  const stage = $(`[data-${P}-stage]`);
  const F = fitFrame({ root, frame, H, BOX, svgs: `[data-${P}-world], [data-${P}-rider]` });
  F.fit();
  on(window, 'resize', F.fit);
  const ask = (html, small = '', read = '') => {
    const a = $(`[data-${P}-ask]`);
    a.innerHTML = html
      ? `<div class="${P}-ask__q"${read ? ` data-${P}-read="${read}"` : ''}>${tex(html)}</div>${small ? `<div class="${P}-ask__s">${tex(small)}</div>` : ''}`
      : '';
    a.classList.toggle('is-on', Boolean(html));
  };
  const card = createZeroCard({
    box: $(`[data-${P}-say]`),
    frame,
    stage,
    fx: $(`[data-${P}-fx]`),
    V,
    tex,
    on,
    prefix: P,
    hasVoice: Boolean(X.voice),
    onMood: spec.moodCheers ? (mood) => cheer(mood) : undefined,
    root,
  });
  const { say } = card;
  const toaster = createToast($(`[data-${P}-toast]`), tex);
  const toast = (text) => rec.replaying() || toaster.show(text);
  const { field, button, draggable } = createConsole({ el, tex, on, later, typed, local: F.local, prefix: P });
  const brevetCopy = createCopy({
    el,
    tex,
    on,
    sfx,
    say,
    afterVoice: sceneAfterVoice,
    shuffle: (l) => shuffle(l, rec.rand),
    typed,
    prefix: P,
  });
  /** A window of the stage's own flow (its discovery, a repair): his gestures in it are the stage's. */
  let flowWindow = false;
  // THE TAPE of the stage he is in. The top bar, the map, the pause, Zéro's ⏸ 🔁 and the lab are not the stage's
  rec = createTape({
    stage,
    modal: $(`[data-${P}-modal]`),
    prefix: P,
    on,
    later: (fn, ms) => later(turns.bound(fn), ms),
    afterVoice: (fn, min) => afterVoice(turns.bound(fn), min),
    flow: (n) => {
      // the lab is never the stage's: opened from a window, it would open again at every return
      if (labOn || n.closest(`[data-${P}-say], [data-${P}-fiche-tolab], [data-${P}-play]`)) return false;
      // the bench of a window is free play: it marks nothing, and a long play would fill the tape
      if (n.closest(`.${P}-fiche__lab`)) return false;
      if (M.isOpen()) return flowWindow && (n === document.body || modal.contains(n));
      return n === document.body || stage.contains(n);
    },
    // a key under the pause is not heard by the world: never the stage's (a window's Escape is)
    keys: () => M.isOpen() || !scene?.paused,
    onChange: (kind) => {
      if (kind === 'motion') moved = true;
      else unsaved ||= setTimeout(write, 1500);
    },
  });
  // the page closed or put aside keeps his last gesture (and what moved since) too
  const leaving = () => (unsaved || moved) && write();
  on(window, 'pagehide', leaving, true);
  on(window, 'visibilitychange', () => document.visibilityState === 'hidden' && leaving(), true);

  // ───────────────────────── the road (kit2d/ride.js) in the road's world (kit2d/city2d.js) ─────────────────────────
  // the same city, the same Zéro on his cargo bike as Ligne Express (owner, 2026-12-08: « exactly like the prototype
  // only the questions differ »); a place is the world's own scene over it
  const items = $(`[data-${P}-items]`);
  const front = $(`[data-${P}-front]`);
  const trail = $(`[data-${P}-trail]`);
  const riderSvg = $(`[data-${P}-rider]`);
  let scene = null;
  const city = createCity({
    P,
    root,
    frame,
    FW: F.width,
    // the bike's colour and helmet, when the world keeps them in its save (`spec.save`)
    look: () => S.look ?? {},
    // a lesson's stops have no landmark (the arrival sign names them); a world may stand its own (`spec.landmarkOf`)
    landmarkOf: spec.landmarkOf ?? (() => null),
  });
  on(window, 'resize', city.placeOrbs);
  const { land, setLand, clearLand } = city;
  const setBolts = (n) => {
    S.bolts = Math.max(0, n);
    const b = $(`[data-${P}-bolts]`);
    b.textContent = `⚡ ${fr(S.bolts)}`;
    b.classList.remove('is-pop');
    void b.offsetWidth;
    b.classList.add('is-pop');
  };
  const gain = (n) => setBolts(S.bolts + n);
  /** Zéro's face says how it went: every Zéro on the screen smiles or winces for a second. */
  let cheerT = 0;
  const cheer = (mood) => {
    if (rec.replaying()) return;
    const all = root.querySelectorAll(`.lx-zero, .${P}-zero`);
    const cls = mood === 'good' ? 'is-happy' : 'is-oops';
    all.forEach((z) => {
      z.classList.remove('is-happy', 'is-oops');
      void z.getBoundingClientRect();
      z.classList.add(cls);
    });
    clearTimeout(cheerT);
    cheerT = setTimeout(() => all.forEach((z) => z.classList.remove('is-happy', 'is-oops')), 1300);
  };
  const fx = createFx({
    P,
    $,
    frame,
    rand,
    later,
    el,
    local: F.local,
    trail,
    counter: () => $(`[data-${P}-bolts]`),
  });
  const road = createRoad({
    P,
    $,
    frame,
    sfx,
    rand,
    later,
    shake: fx.shake,
    trail,
    lanes: () => Boolean(scene?.lanes),
    onBoost: () => scene?.onBoost?.(),
    draw: city.draw,
  });
  const { world } = road;
  // ───────────────────────── windows, map, pause, lab ─────────────────────────
  const modal = $(`[data-${P}-modal]`);
  let cardSeq = [];
  /**
   * The world waits while a window, the pause or the lab is open: frozen — or, `spec.holdBrakes`, braked to a stop
   * behind it, its speed given back when it closes.
   */
  let heldTarget = 0;
  const hold = () => {
    if (!scene || scene.paused) return;
    scene.paused = true;
    if (spec.holdBrakes) {
      heldTarget = world.target;
      world.target = 0;
    }
  };
  const release = () => {
    if (!scene) return;
    if (spec.holdBrakes && scene.paused) world.target = heldTarget;
    scene.paused = false;
  };
  const M = createModal({
    node: modal,
    onHold: hold,
    onClose: () => {
      flowWindow = false;
      if (voice.seq.some((id) => id.startsWith('win-'))) {
        voice.stop();
        voice.seq = cardSeq;
      }
    },
    onRelease: release,
  });
  const fiche = (key = null, then = null) => {
    sfx.page();
    cardSeq = voice.seq.filter((id) => !id.startsWith('win-'));
    M.open({ back: then });
    flowWindow = Boolean(then);
    M.keep(
      openFiche(modal, {
        windows: X.windows,
        open: S.keys,
        start: key ?? S.keys.at(-1) ?? KEYS[0],
        fresh: Boolean(then),
        tex,
        el,
        on,
        close: () => M.close(),
        sfx,
        prefix: P,
        voiced: (id) => Boolean(LINES[id]) && voice.able(), // its ▶ keys: never counted by the tape (resume.js)
        speak: (id, auto) => (auto ? voice.play([id], 450) : card.press(id)),
        hush: () => voice.stop(),
        paint: () => card.paintPlays(),
        labOf: spec.labOf,
        toLab: opts.onLab ? openLab : null,
        lockedText: spec.words?.locked,
      }),
    );
  };
  $(`[data-${P}-fiche]`).onclick = () => {
    ficheSeen = true;
    // he read the fiche in this stage: his answers in it stay « aidées » after a return too
    if (rec.tape() && PLACES.some((p) => p.id === S.where.here)) S.where.aided = S.where.here;
    fiche();
  };
  /** A place's window, just lived: it joins the fiche (and the save), then opens; « J’ai compris ▶ » → `then`. */
  const windowOf = (key, then) => {
    if (!S.keys.includes(key)) S.keys.push(key);
    $(`[data-${P}-fiche-count]`).textContent = `${S.keys.length}/${KEYS.length}`;
    write();
    sfx.great();
    fiche(key, then);
  };
  let hereId = 'intro';
  const map = (preview = Boolean(opts.preview)) => {
    sfx.page();
    M.open();
    openMap(modal, {
      route: ROUTE,
      stage: S.stage,
      here: hereId,
      finished: S.finished,
      preview,
      prefix: P,
      ...(spec.map ?? {}),
      levels: Object.fromEntries(
        PLACES.filter((p) => p.key).map((p) => [p.id, L.barsOf(L.levelOf(S.learn, p.key), P)]),
      ),
      el,
      on,
      close: () => M.close(),
      onGo: (id) => {
        sfx.whoosh();
        open(id, { resume: true });
      },
    });
  };
  $(`[data-${P}-map]`).onclick = () => map();
  const pauseMenu = () => {
    M.open();
    modal.appendChild(
      pauseCard({
        el,
        on,
        button,
        later,
        prefix: P,
        noFoes: S.noFoes,
        noFoesText: spec.words?.noFoes,
        onToggle: (b) => {
          S.noFoes = b;
          write();
          sfx.tap();
        },
        onResume: () => {
          sfx.tap();
          M.close();
        },
        // a stage he wants to play again from its first step
        onRestart: rec.tape()
          ? () => {
              sfx.whoosh();
              open(scene.id);
            }
          : null,
        onQuit: () => {
          write();
          opts.onExit?.();
        },
      }),
    );
  };
  $(`[data-${P}-quit]`).onclick = () => {
    sfx.tap();
    pauseMenu();
  };
  // « 🧪 Labo »: laid OVER the lesson; the lesson waits, frozen and silent; « ← Retour à la leçon » gives it back
  const labHost = el(`<div class="${P}-labhost" data-${P}-labhost hidden></div>`);
  root.appendChild(labHost);
  let labHeld = false;
  let labVoice = false;
  const closeLab = () => {
    if (!labOn) return;
    labOn = false;
    labHost.hidden = true;
    if (labHeld && scene && !M.isOpen()) release();
    labHeld = false;
    A.music.fade();
    if (labVoice) voice.go();
    labVoice = false;
  };
  function openLab() {
    if (labOn || rec.replaying()) return;
    sfx.tap();
    labOn = true;
    labHeld = Boolean(scene && !scene.paused);
    hold();
    labVoice = voice.state === 'speaking' || voice.state === 'loading';
    voice.pause();
    A.music.fade();
    labHost.hidden = false;
    opts.onLab(labHost, closeLab);
  }
  if (opts.onLab) $(`[data-${P}-lab]`).onclick = openLab;
  const toggle = (sel, on0) => {
    const b = $(sel);
    b.classList.toggle('is-on', on0);
    b.classList.toggle('is-off', !on0);
    b.setAttribute('aria-pressed', String(on0));
  };
  $(`[data-${P}-sound]`).onclick = () => {
    // 🔊 is the student's EFFECTS switch (the music has 🎵, the voice 🗣): the same value everywhere
    soundOn = !soundOn;
    $(`[data-${P}-sound]`).textContent = soundOn ? '🔊' : '🔈';
    setSoundPrefs({ fx: soundOn });
    opts.onSound?.(soundOn);
  };
  $(`[data-${P}-music]`).onclick = () => {
    S.music = !S.music;
    toggle(`[data-${P}-music]`, S.music);
    A.music.start();
  };
  if (X.voice)
    $(`[data-${P}-voice]`).onclick = () => {
      S.voice = !S.voice;
      toggle(`[data-${P}-voice]`, S.voice);
      if (S.voice) {
        warmStages(...warmed);
        voice.again();
      } else voice.stop();
    };
  $(`[data-${P}-full]`).onclick = () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else root.requestFullscreen?.()?.catch?.(() => {});
    } catch {
      /* the browser refused: the frame already fills the window */
    }
  };
  on(document, 'fullscreenchange', () => later(F.fit, 60));
  const wake = () => {
    if (A.gestured) return;
    A.gesture();
    if (A.music.wanted) A.music.start();
    if (voice.state === 'blocked') voice.go();
  };
  on(root, 'pointerdown', wake);
  on(document, 'keydown', wake);

  // ───────────────────────── what he knows ─────────────────────────
  const learn = {
    seen(key) {
      S.learn = L.seen(S.learn, key);
      write();
    },
    ok(key, form) {
      const was = L.levelOf(S.learn, key);
      S.learn = L.succeeded(S.learn, key, form);
      write();
      const now = L.levelOf(S.learn, key);
      if (now > was && now >= 2 && X.windows[key])
        toast(`${X.windows[key].icon} ${X.windows[key].title} : ${L.LEVELS[now].toLowerCase()} !`);
    },
    /** A wrong answer of a family; the repair gesture is the world's (`spec.repair`), when it has one. */
    miss(family, p, then) {
      if (!family || !S.learn.families[family]) return false;
      const r = L.missed(S.learn, family);
      S.learn = r.L;
      write();
      const repair = own?.repair ?? spec.repair;
      if (!r.repair || !repair?.can?.(family)) return false;
      stage.inert = true;
      sceneAfterVoice(() => {
        stage.inert = false;
        M.open({ back: () => then?.(true) });
        flowWindow = true;
        modal.appendChild(
          repair.card(ctx, { family, ...p }, () => {
            S.learn = L.repaired(S.learn, family);
            write();
            M.close();
          }),
        );
      }, 900);
      return true;
    },
    level: (key) => L.levelOf(S.learn, key),
  };

  // ───────────────────────── changing scene ─────────────────────────
  const go = (next) => {
    if (armed === next.id) armed = null;
    else rec.stop();
    scene?.leave?.();
    turns.next();
    stage.inert = false;
    run = null;
    // where he is, for his return: a stage, a test; the title card changes nothing; a ride starts again
    if (next.id !== 'intro') S.where.here = !next.lanes && SEGMENTS.includes(next.id) ? next.id : null;
    stage.innerHTML = '';
    $(`[data-${P}-gates]`).innerHTML = '';
    items.innerHTML = '';
    front.innerHTML = '';
    ask('');
    say('');
    M.close();
    scene = next;
    hereId = next.id;
    if (next.id === 'intro') warmStages('intro', left()?.id);
    else if (!next.lanes) warmStages(next.id); // a ride downloads the stage it leads to (`rideScene`)
    opts.onScene?.(next.id);
    const r = ROUTE.find((x) => x.id === next.place || x.id === next.id);
    $(`[data-${P}-map-here]`).textContent = r ? r.name : '';
    fresh();
    const inPlace = PLACES.some((p) => p.id === next.id);
    A.music.place(next.quiet ?? inPlace);
    A.music.start();
    frame.dataset.scene = next.id;
    frame.dataset[`${P}Scene`] = next.id;
    frame.classList.toggle('has-lanes', Boolean(next.lanes));
    frame.classList.toggle('has-run', Boolean(next.run));
    frame.classList.remove('has-calc');
    world.x = ZX;
    world.jumpY = 0;
    world.roll = 0;
    world.pose = 0;
    world.spin = 0;
    world.target = 0;
    // a place stops him: the speed is the rides' affair
    if (!next.lanes && world.boost > 0) {
      world.boost = 0;
      road.paintSpeed();
    }
    clearLand();
    $(`[data-${P}-fireworks]`).innerHTML = '';
    // the hour of the stop (a ride brings the light of where it goes, along the whole road); a place is its own scene
    city.eve(...sceneHour(next, { segments: SEGMENTS, stage: S.stage, hourOf: spec.hourOf }));
    riderSvg.style.display = (next.rider ?? !inPlace) ? '' : 'none';
    next.enter();
  };
  /** What he has now, as plain data: what the stage's tape starts from. */
  const having = () => {
    const { where: _where, ...mine } = S;
    return JSON.parse(JSON.stringify(mine));
  };
  /**
   * What a stage is made of — its place in the story, the windows —, as a short stamp: a tape made on other numbers
   * (the lesson changed since) is not played back; the stage starts from its beginning.
   */
  const stamps = new Map();
  const stampOf = (id) => {
    if (!stamps.has(id)) {
      const src = JSON.stringify([spec.id, X.places?.find((p) => p.id === id) ?? X[id] ?? null, X.windows ?? null]);
      let h = 2166136261;
      for (let i = 0; i < src.length; i += 1) h = Math.imul(h ^ src.charCodeAt(i), 16777619);
      stamps.set(id, (h >>> 0).toString(36));
    }
    return stamps.get(id);
  };
  /** The tape of `id` begins — or the one he left, to play back → true when there is one to play back. */
  const tapeOf = (id, resume) => {
    const old = resume ? S.where.tapes[id] : null;
    const was = old && old.v === stampOf(id) ? old : null;
    // this one, the stop he is working on (the furthest not passed) and the last other one he left: the save stays small
    const front = SEGMENTS[S.stage];
    const others = Object.entries(S.where.tapes).filter(([k]) => k !== id && k !== front);
    const keep = [...others.slice(-1), ...Object.entries(S.where.tapes).filter(([k]) => k === front && k !== id)];
    S.where.tapes = { ...Object.fromEntries(keep), [id]: rec.begin(was ?? null, having()) };
    S.where.tapes[id].v = stampOf(id);
    // a new tape's seed is saved at once: what the stage dealt before his first gesture (a shuffle) comes back the same
    if (!was) unsaved ||= setTimeout(write, 1500);
    return Boolean(was);
  };
  /**
   * The stage is played back to where he left it, silent and unseen. The replay starts from what he had at the stage's
   * beginning (a place may read it), and gives him back all he has earned since.
   */
  const playBack = () => {
    const now = having();
    Object.assign(S, JSON.parse(JSON.stringify(rec.tape().b ?? {})));
    try {
      rec.replay((dt) => scene.update?.(dt));
    } finally {
      Object.assign(S, now);
      $(`[data-${P}-fx]`).innerHTML = '';
      $(`[data-${P}-fiche-count]`).textContent = `${S.keys.length}/${KEYS.length}`;
      $(`[data-${P}-bolts]`).textContent = `⚡ ${fr(S.bolts)}`;
    }
  };
  let armed = null;
  /**
   * A STOP OF THE JOURNEY OPENS: from its first step, or (`resume`) exactly where he left it. Its tape begins BEFORE its
   * scene is made: a place may draw its numbers while it is being built.
   */
  const open = (id, { resume = false } = {}) => {
    if (!PLACES.some((p) => p.id === id)) {
      if (!resume) delete S.where.runs[id];
      go(SCENES[id]({ resume }));
      return;
    }
    const back = tapeOf(id, resume);
    armed = id;
    if (!back) delete S.where.aided;
    go(SCENES[id]());
    if (!back) return;
    try {
      playBack();
      if (S.where.aided === id) ficheSeen = true;
    } catch (err) {
      console.error(`the stage « ${id} » could not be played back`, err);
      open(id);
    }
  };
  /** The stop he was in when he left the lesson — { id, icon, name } —, or null (a ride, the start, the end). */
  const left = () => {
    const { here, tapes, runs } = S.where;
    const r = ROUTE.find((x) => x.id === here);
    return r && (tapes[here] || runs[here]) ? r : null;
  };
  /** A stop is done: nothing of it is left to come back to. */
  const done = (segment) => {
    rec.stop();
    delete S.where.tapes[segment];
    delete S.where.runs[segment];
    delete S.where.aided;
    S.where.here = null;
  };
  const advance = (segment) => {
    done(segment);
    S.stage = Math.max(S.stage, SEGMENTS.indexOf(segment) + 1);
    write();
    const nextId = SEGMENTS[SEGMENTS.indexOf(segment) + 1];
    if (nextId) go(rideScene(nextId));
  };
  /** Where he is, named on the map's button (`label`) — a world's own scene says it its way (`own.route`). */
  const here = (id, label) => {
    hereId = id;
    $(`[data-${P}-map-here]`).textContent = label;
  };
  /**
   * THE STAGE STARTS (kit2d/ride.js › stageStart): the arrival sign comes in and the iris opens on the new stage — at
   * the end of every ride, and before the check-up, which no ride leads to.
   */
  const startStage = (id, then) =>
    stageStart(
      { P, stage, el, fx, later, sfx, FW: F.width },
      ROUTE.find((r) => r.id === id),
      turns.bound(then),
    );
  const cardEl = (data, html) => el(`<div class="${P}-card ${P}-card--center" data-${P}-card="${data}">${html}</div>`);

  // ───────────────────────── the title card, the opening question ─────────────────────────
  const leftHtml = (from) =>
    `<p class="${P}-card__left" data-${P}-left="${from.id}">Tu reprends exactement où tu en étais : <b>${from.icon} ${tex(from.name)}</b></p>`;
  const intro = () => ({
    id: 'intro',
    enter() {
      const from = left();
      const again = S.stage > 0 || S.finished || Boolean(from);
      const c = cardEl(
        'title',
        `<div class="${P}-card__tag">${tex(X.subtitle ?? '')}</div><h1>${tex(X.title)}</h1><p>${tex(lesson.text?.title ?? '')}</p>${from ? leftHtml(from) : ''}`,
      );
      const start = button(again ? 'Reprendre ▶' : 'Jouer ▶', 'start', `${P}-btn--go`);
      c.appendChild(start);
      stage.appendChild(c);
      say(X.hello, '', { voice: ['hello'] });
      start.onclick = () => {
        sfx.whoosh();
        if (from) open(from.id, { resume: true });
        else if (S.finished) go(SCENES.end());
        else if (S.stage > 0) go(SEGMENTS[S.stage] === 'rush' ? SCENES.rush() : rideScene(SEGMENTS[S.stage]));
        else go(SCENES.hook());
      };
    },
  });
  /** « L’accroche » (A3): ONE real problem of his week, answered by instinct — nothing judged; proved at the end. */
  const hookScene = () => ({
    id: 'hook',
    enter() {
      const c = cardEl(
        'hook',
        `<div class="${P}-card__tag">❓ Avant de partir</div>${art.hook ? `<svg class="${P}-hook__pic" viewBox="${art.hookBox ?? '0 0 400 180'}" aria-hidden="true">${art.hook(X)}</svg>` : ''}<p data-${P}-read="hook">${tex(X.hook.ask)}</p>`,
      );
      const row = el(`<div class="${P}-row ${P}-row--center"></div>`);
      shuffle(X.hook.answers, rand).forEach(([id, label]) => {
        const b = button(label, `hook-${id}`);
        b.onclick = () => {
          sfx.tap();
          S.learn = L.opened(S.learn, id);
          write();
          say(X.hook.after ?? KIT_SAY.hookAfter, '');
          sceneAfterVoice(() => startStage('check', () => go(SCENES.check())), 600);
        };
        row.appendChild(b);
      });
      c.appendChild(row);
      stage.appendChild(c);
      say(X.hook.say ?? X.hook.ask, '', { voice: ['hook'] });
    },
  });

  // ───────────────────────── a test run (the check-up, the last round's part 1) ─────────────────────────
  /** Ligne Express's own run (kit2d/testRun.js › createParcelRun): a stretch of road, then three answer parcels. */
  let run = null;
  const runEnv = () => ({
    P,
    world,
    fx,
    rand,
    el,
    tex,
    stage,
    items,
    gates: $(`[data-${P}-gates]`),
    FW: F.width,
    ask,
    say,
    voice,
    afterVoice: sceneAfterVoice,
    later: sceneLater,
    sfx,
    fresh,
    gain,
    cheer,
    rider: $(`[data-${P}-rider]`),
    onCargo: (n) => city.paintBike(n),
    noFoes: () => S.noFoes,
    aided: (seg, key) => ficheSeen && noteAided(seg, key),
  });
  /** A world's own test run (`K.parcelRun`): kit2d's run in this frame; the dev hooks read it until the scene changes. */
  const parcelRun = (o) => (run = createParcelRun(runEnv(), o));
  const testRun = (segment, questions, counterOf, done) => {
    // the question he had reached, his first tries so far (he comes back to THAT question)
    const was = S.where.runs[segment] ?? { i: 0, firsts: [] };
    if (was.i >= questions.length) {
      done([...was.firsts]);
      return null;
    }
    const book = createAnswerBook(was.firsts);
    world.lane = 2;
    world.laneY = LANES[2];
    run = createParcelRun(runEnv(), {
      segment,
      from: was.i,
      count: questions.length,
      item: (i) => ({ q: questions[i].q, gates: gatesOf(questions[i], rand), voice: `${segment}-q${i + 1}` }),
      counter: counterOf,
      onAnswer: (i, ok, g) => {
        const r = book.answer(i, ok);
        S.where.runs[segment] = { id: segment, i: ok ? i + 1 : i, firsts: [...book.firsts] };
        write();
        if (!r.first) {
          say(ok ? KIT_SAY.found : g.why, ok ? 'good' : 'bad');
          return;
        }
        if (ok) say(r.rebound ? KIT_SAY.rebound : KIT_SAY.ok, 'good');
        else say(g.why, 'bad');
      },
      onEnd: () => {
        const firsts = [...book.firsts];
        run = null;
        done(firsts);
      },
    });
    return run;
  };
  const runScene = (id, start) => ({
    id,
    run: true,
    enter: start,
    update: (dt) => run?.update(dt),
    still: () => true, // a run is not played back: he comes back to its question (`S.where.runs`)
    key: (e) => run?.key(e),
    keyUp: (e) => run?.keyUp(e),
    tap: (e) => run?.tap(e),
    leave: () => {
      run?.leave();
      run = null;
    },
  });
  const checkScene = ({ resume = false } = {}) =>
    runScene('check', () => {
      const C = X.check;
      const begin = () =>
        testRun(
          'check',
          C.questions,
          (i) => `Question ${i + 1} / ${C.questions.length}`,
          (firsts) => {
            const rep = checkReport(C.questions, firsts);
            S.check = rep;
            write();
            report(rep);
          },
        );
      if (resume && S.where.runs.check) {
        begin();
        return;
      }
      delete S.where.runs.check;
      const c = cardEl(
        'check-intro',
        `<div class="${P}-card__tag">🩺 ${tex(C.title)}</div><h2>${C.questions.length} questions avant la leçon</h2>
        <p data-${P}-read="check-intro">${tex(C.intro ?? '')}</p>
        <p class="${P}-card__calm">⏳ Aucune question n’est chronométrée : les réponses avancent avec toi jusqu’à ta réponse.</p>`,
      );
      const start = button('Je démarre ▶', 'check-start', `${P}-btn--go`);
      c.appendChild(start);
      stage.appendChild(c);
      say(C.intro ?? '', '', { voice: ['check-intro'] });
      start.onclick = () => {
        sfx.whoosh();
        stage.innerHTML = '';
        begin();
      };
    });
  const report = (rep) => {
    ask('');
    say('');
    opts.onModule?.(0);
    const topics = X.check.topics;
    const c = cardEl(
      'check-report',
      `<div class="${P}-card__tag">🩺 ${tex(X.check.title)}</div><div class="${P}-score"><b>${rep.right}</b><span>/ ${rep.total}</span></div>
      <h2>${rep.right === rep.total ? 'Tout y est : tu es prêt.' : rep.right >= rep.total - 2 ? 'Presque prêt !' : 'Quelques révisions t’aideront.'}</h2>
      ${
        rep.missed.length
          ? `<p>À revoir (maintenant, ou après la leçon) :</p><div class="${P}-links">${rep.missed
              // a topic whose lesson is not built yet has no `path`: its name alone, nothing to click
              .map((t) =>
                topics[t].path
                  ? `<button class="${P}-link" data-${P}-revise="${t}">📗 ${tex(topics[t].name)}</button>`
                  : `<span class="${P}-link ${P}-link--plain" data-${P}-revise-name="${t}">📗 ${tex(topics[t].name)}</span>`,
              )
              .join('')}</div>`
          : ''
      }`,
    );
    const goBtn = button(rep.missed.length ? 'Je pars quand même ▶' : 'En route ▶', 'check-go', `${P}-btn--go`);
    c.appendChild(goBtn);
    stage.appendChild(c);
    c.querySelectorAll(`[data-${P}-revise]`).forEach((b) => {
      b.onclick = () => {
        write();
        opts.onNext?.(topics[b.getAttribute(`data-${P}-revise`)].path);
      };
    });
    goBtn.onclick = () => {
      sfx.tap();
      advance('check');
    };
  };

  // ───────────────────────── a ride between two stops (kit2d/ride.js, Ligne Express's own) ─────────────────────────
  /**
   * THE RIDE (A1, A14; owner, 2026-12-08: « the same game of the road between stages used on the prototype »): the
   * lanes, the jump, the turbo, the road's formations (`spec.scripts[toId]`, kit2d/tracks.js), PURE PLAY — nothing to
   * solve (owner, 2026-12-08: « remove the questions from the fun game between the stages ») —, and at the end the
   * stage starts.
   */
  const rideScene = (toId) => {
    const fromId = SEGMENTS[Math.max(0, SEGMENTS.indexOf(toId) - 1)];
    warmStages(toId);
    return kitRide(
      {
        P,
        road,
        fx,
        rand,
        stage,
        frame,
        items,
        front,
        el,
        later,
        ask,
        sfx,
        track: (len, stops) =>
          trackOf(spec.scripts?.[toId] ?? spec.scripts?.default ?? DEFAULT_SCRIPT, len, stops, rand),
        thingArt: (kind) => {
          const tint = CAR_TINTS[Math.floor(rand() * CAR_TINTS.length)];
          return kind === 'bot'
            ? FOES.bot
            : typeof ROAD_ART[kind] === 'function'
              ? ROAD_ART[kind](tint)
              : ROAD_ART[kind];
        },
        gain,
        cheer,
        badge: (id) => own?.badge?.(id),
        rider: $(`[data-${P}-rider]`),
        route: (id) => own?.route?.(id),
        target: ROUTE.find((r) => r.id === toId),
        from: ROUTE.find((r) => r.id === fromId),
        fromId,
        vehicle: '🛵',
        hint: 'Attrape les ⚡ et les colis 📦 · Espace : saute · ↑ ↓ : change de voie',
        land: { set: setLand, x: () => land.x, has: () => Boolean(land.g) },
        FW: F.width,
      },
      toId,
      // a stop he had begun (he went back to an earlier one meanwhile) goes on where he left it
      () => open(toId, { resume: Boolean(S.where.tapes[toId] || S.where.runs[toId]) }),
    );
  };

  // ───────────────────────── a place: the world's module ─────────────────────────
  const ctx = {
    story: X,
    S,
    rand: rec.rand, // the stage's own draws: the same when it is played back
    now: rec.now, // the stage's clock (never `performance.now` in a place)
    stage,
    ask,
    say,
    afterVoice: sceneAfterVoice,
    touch: V.touch, // a place's handle that stands for his gesture marks it: what follows cuts Zéro by HIS choice
    toast,
    sfx,
    audio: A.context,
    el,
    tex,
    on,
    later: sceneLater,
    prefix: P,
    shuffle: (list) => shuffle(list, rec.rand),
    field,
    button,
    draggable,
    brevetCopy,
    windowOf,
    learn,
    fresh,
    graph: G,
    local: F.local,
  };
  ctx.shell = (o) => placeShell(ctx, o);
  ctx.reasons = (list, id, onRight, nums) => reasonsBox(ctx, list, id, onRight, nums);
  ctx.estimate = (text, options, data, pick) => estimate(ctx, text, options, data, pick);
  /** The copy opens BY ITSELF once the sentence before it is said, centred over the veiled place (A15). */
  ctx.copyAfterVoice = (view, specCopy, done) =>
    sceneAfterVoice(() => {
      const c = brevetCopy(specCopy, (firstTry) => {
        c.remove();
        view.classList.remove('is-copying');
        done(firstTry);
      });
      copyOver(view, c, { draggable, later, prefix: P });
    }, 300);
  const placeScene = (p) => {
    let mod = null;
    return {
      id: p.id,
      enter() {
        hereId = p.id;
        mod = spec.places?.[p.id];
        if (!mod) {
          stage.appendChild(cardEl('missing', `<h2>${tex(p.name)}</h2><p>Ce lieu n’est pas encore construit.</p>`));
          return;
        }
        if (p.key) learn.seen(p.key);
        mod.enter({
          ...ctx,
          place: p,
          evidence: (first, key, expected, value) => evidence(p.id, first, key, expected, value),
          finish: () => {
            // a place may prove more than one module (e.g. a skill folded into it as a beat)
            for (const m of [].concat(p.module ?? [])) if (Number.isInteger(m)) opts.onModule?.(m);
            advance(p.id);
          },
        });
      },
      update: (dt) => mod?.update?.(dt),
      still: () => !mod?.update,
      key: (e) => mod?.key?.(e),
      keyUp: (e) => mod?.keyUp?.(e),
      leave: () => mod?.leave?.(),
    };
  };

  // ───────────────────────── the last round: three parts ─────────────────────────
  const rushScene = ({ resume = false } = {}) =>
    runScene('rush', () => {
      const Q = X.rush;
      let right = 0;
      const head = (n, name) => `<div class="${P}-card__tag">🏁 ${tex(Q.title)} · partie ${n} / 3 — ${name}</div>`;
      const part3 = () => {
        // the opening problem, now proved as a brevet copy; its conclusion IS his answer of the end (never asked twice)
        const view = el(`<div class="${P}-place ${P}-place--copy" data-${P}-place="rush-copy"></div>`);
        stage.appendChild(view);
        say(X.hook.closeSay ?? 'Dernière étape : la question du début, comme au brevet.', '', { voice: ['rush-copy'] });
        ctx.copyAfterVoice(view, X.hook.problem, (firstTry) => {
          S.learn = L.closed(S.learn, X.hook.right);
          if (firstTry && X.hook.key) learn.ok(X.hook.key, 'write');
          S.learn = L.finished(S.learn, L.dayOf());
          S.finished = true;
          done('rush');
          S.stage = SEGMENTS.length - 1;
          S.stars = Math.max(S.stars, L.starsOf(S.learn, KEYS));
          write();
          go(SCENES.end(right));
        });
      };
      const part2 = () => {
        const sorts = Q.sort ?? [];
        if (!sorts.length) {
          part3();
          return;
        }
        let k = 0;
        const one = () => {
          stage.innerHTML = '';
          if (k >= sorts.length) {
            part3();
            return;
          }
          const s = sorts[k];
          const c = cardEl('rush-sort', `${head(2, 'trier')}<p>${tex(s.text)}</p>`);
          c.appendChild(
            reasonsBox(ctx, s.choices, `rush-sort-${k}`, (first) => {
              if (first && s.key) learn.ok(s.key, 'decide');
              k += 1;
              sceneAfterVoice(one, 700);
            }),
          );
          stage.appendChild(c);
        };
        one();
      };
      /** Parts 2 and 3 are a stage like a place: their own tape, so he comes back to the sort or the copy he left. */
      const written = (again) => {
        const back = tapeOf('rush', again);
        part2();
        if (back) playBack();
      };
      const part1 = () =>
        testRun(
          'rush',
          Q.questions,
          (i) => `Question ${i + 1} / ${Q.questions.length}`,
          (firsts) => {
            right = firsts.filter(Boolean).length;
            if (!S.where.tapes.rush) Q.questions.forEach((q, i) => firsts[i] && q.key && learn.ok(q.key, 'choose'));
            ask(''); // the run's last question leaves the top of the screen with the run
            written(resume);
          },
        );
      if (resume && S.where.runs.rush) {
        part1();
        return;
      }
      delete S.where.runs.rush;
      delete S.where.tapes.rush;
      const c = cardEl('rush-intro', `${head(1, 'sur la route')}<p>${tex(Q.intro ?? '')}</p>`);
      const start = button('C’est parti ▶', 'rush-start', `${P}-btn--go`);
      c.appendChild(start);
      stage.appendChild(c);
      start.onclick = () => {
        sfx.whoosh();
        stage.innerHTML = '';
        part1();
      };
    });

  // ───────────────────────── the end ─────────────────────────
  /** A3: the opening question's answer by instinct beside the one he proved, side by side on the end card. */
  const hookPair = () => {
    const label = (a) => X.hook.answers.find(([id]) => id === a)?.[1];
    const first = label(S.learn.opening);
    const last = label(S.learn.closing);
    if (!first || !last) return '';
    return `<div class="${P}-end-pair" data-${P}-end-pair><span><small>Au début, tu pensais</small><b>${tex(first)}</b></span><span>→</span><span><small>Tu l’as prouvé</small><b>${tex(last)}</b>${X.hook.proved ? `<small>${tex(X.hook.proved)}</small>` : ''}</span></div>`;
  };
  const endScene = (right = null) => ({
    id: 'end',
    enter() {
      const stars = Math.max(1, S.stars || L.starsOf(S.learn, KEYS));
      const advice = L.adviceOf(S.learn, KEYS);
      const adviceText =
        advice.kind === 'redo'
          ? `Rejoue « ${X.windows[advice.key].title} » : c’est la fenêtre où tu peux encore progresser.`
          : advice.kind === 'outing'
            ? 'Reviens demain : une courte sortie rendra tes acquis solides.'
            : 'Tout est solide : entraîne-toi sur des sujets de brevet.';
      const c = cardEl(
        'end',
        `<div class="${P}-card__tag">🏁 ${tex(X.title)}</div><div class="${P}-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        ${right === null ? '' : `<p>${right} / ${X.rush.questions.length} du premier coup sur la route.</p>`}
        ${hookPair()}
        <div class="${P}-end-keys">${KEYS.map((k) => {
          const w = X.windows[k];
          return `<button data-${P}-end-key="${k}"><span>${w.icon}</span><b>${tex(w.title)}</b>${L.barsOf(L.levelOf(S.learn, k), P)}</button>`;
        }).join('')}</div>
        <p class="${P}-advice" data-${P}-advice>💡 ${tex(adviceText)}</p>`,
      );
      const quit = button('Terminer ▶', 'end-quit', `${P}-btn--go`);
      c.appendChild(quit);
      stage.appendChild(c);
      c.querySelectorAll(`[data-${P}-end-key]`).forEach((b) => {
        b.onclick = () => fiche(b.getAttribute(`data-${P}-end-key`));
      });
      quit.onclick = () => {
        write();
        opts.onExit?.();
      };
      sfx.great();
      say(KIT_SAY.end, 'good');
    },
  });

  const SCENES = {
    intro,
    hook: hookScene,
    check: checkScene,
    ...Object.fromEntries(PLACES.map((p) => [p.id, () => placeScene(p)])),
    rush: rushScene,
    end: endScene,
  };
  /** THE WORLD'S OWN PARTS (`spec.own(K)`): its scenes replace the runner's; its badges, where-he-is, repair, hooks. */
  const K = {
    ...ctx,
    X,
    lesson,
    opts,
    P,
    root,
    frame,
    $,
    write,
    modal,
    M,
    A,
    V,
    voice,
    fx,
    road,
    world,
    city,
    cheer,
    gain,
    setBolts,
    fiche,
    evidence,
    go,
    open,
    done,
    left,
    leftHtml,
    tapeOf,
    playBack,
    advance,
    rideScene,
    parcelRun,
    SCENES,
    here,
    scene: () => scene,
    FW: F.width,
  };
  const own = spec.own?.(K) ?? null;
  Object.assign(SCENES, own?.scenes ?? {});

  // ───────────────────────── keys, taps, the loop ─────────────────────────
  on(window, 'keydown', (e) => {
    if (labOn) return;
    // Escape closes an open window even from one of its fields (the fiche's live labs take typed numbers)
    if (M.isOpen()) {
      if (e.key === 'Escape') M.close();
      return;
    }
    if (e.target instanceof HTMLInputElement) return;
    if (!scene?.paused) scene?.key?.(e);
  });
  // a key let go in the lab is let go for the run too: steering never sticks
  on(window, 'keyup', (e) => scene?.keyUp?.(e));
  on(frame, 'pointerdown', (e) => !M.isOpen() && !scene?.paused && scene?.tap?.(e));
  // a click on the road in a ride: the lane nearest to it
  on(frame, 'pointerdown', (e) => {
    if (!scene?.lanes || e.target.closest(`button, .${P}-card, .${P}-speed, .${P}-top, .${P}-modal`)) return;
    const lane = road.laneAt(F.local(e)[1]);
    if (lane !== null) road.setLane(lane);
  });
  road.paintSpeed();
  let raf = 0;
  let last = performance.now();
  let duckT = 0;
  const loop = (now) => {
    if (!life.alive()) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (spec.holdBrakes || !scene?.paused) road.step(dt);
    if (!scene?.paused && scene?.update) {
      if (!scene.still?.()) rec.motion(dt);
      scene.update(dt);
    }
    duckT -= dt;
    if (duckT <= 0) {
      duckT = 0.25;
      A.music.duck(M.isOpen() || Boolean(stage.querySelector(`[data-${P}-copy]`)));
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  go(SCENES.intro());

  if (opts.demo) {
    window[`__${P}`] = {
      scene: () => scene?.id,
      jump: (id) => {
        V.touch();
        open(id);
      },
      rideTo: (id) => {
        V.touch();
        go(rideScene(id));
      },
      ride: () => scene?.stats?.() ?? null,
      lane: (i) => road.setLane(i),
      boost: (i) => road.setBoost(i),
      run: () =>
        run ? { ...run.stats, x: world.x, jumpY: world.jumpY, speed: world.speed, phase: run.phase() } : null,
      right: () => run?.right() ?? -1,
      state: () => ({
        ...S,
        boost: world.boost,
        width: F.width(),
        lab: labOn,
        musicLevel: A.music.level(),
        ducked: A.music.ducked,
        // the music as it plays: its claim, the REAL volume of its track, the recordings decoded, Zéro speaking
        musicOn: Boolean(A.music.nodes),
        musicGain: A.music.nodes ? (soundReport().tracks[spec.music ?? 'lesson']?.volume ?? 0) : 0,
        recorded: Object.keys(A.buffers).sort(),
        talking: A.music.talking,
      }),
      voice: () => V.report(S.voice),
      holes: () => stage.querySelector(`[data-${P}-copy]`)?.[`${P}Holes`]?.map((h) => h.right) ?? [],
      map: (preview = true) => map(preview),
      learn: () => S.learn,
      tape: () => rec.tape(),
      ...(own?.hooks ?? {}),
    };
  }

  return {
    dispose() {
      if (unsaved || moved) write(); // his last gestures, before the world goes
      cancelAnimationFrame(raf);
      scene?.leave?.();
      toaster.dispose();
      V.dispose();
      life.dispose();
      try {
        if (document.fullscreenElement === root) document.exitFullscreen?.();
      } catch {
        /* already closed */
      }
      A.close();
      if (opts.demo) delete window[`__${P}`];
      root.remove();
    },
  };
}
