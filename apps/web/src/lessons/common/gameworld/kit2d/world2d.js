/**
 * KIT2D — A 2D LESSON GAME'S RUNNER (GAME_WORLD.md §0, « kit2d »): the journey every flat world built on kit2d plays,
 * from a lesson's STORY (its `world/story.js`, the template GAME_WORLD.md « kit2d » lists) and the world's own places.
 * The road between them, the stage starts and the test runs are the kit's — Ligne Express's own; every place's scene
 * is the world's (`spec.places`).
 *
 *   mountWorld2d(host, lesson, opts, spec) → { dispose }
 *   opts: the slab yard's shell (`SlabYard`): { save, preview, demo, sound, onSave, onModule, onEvidence, onExit,
 *         onNext, onLab }
 *   spec: { id, prefix: 'k2', storyKey: 'story', sounds: '<folder>' (public/sounds/<folder>/),
 *           recorded: { name: { g, spread } }, music: 'music' | null,
 *           art: { face → svg or () → svg (Zéro's card), faceBox? (its viewBox), hook?(story) → svg (the opening
 *                  question's situation, drawn in its card; viewBox hookBox ?? '0 0 400 180') },
 *           scripts?: { <stop>: [formation, …] } (each road's string of formations, kit2d/tracks.js),
 *           places: { <id>: { enter(ctx), leave?() } }, labOf?(box, lab, key) (a window's live lab in the fiche) }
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
 * Dev hooks (`opts.demo`): `window.__k2` — scene(), jump(id), rideTo(id), ride(), run(), lane(i), boost(i), voice(),
 * state(), holes(), right(), map(preview), learn().
 */
import { numbersOf } from '../vault/rules';
import { tex } from '../slabYard/engine/tex';
import { setSoundPrefs, soundPrefs } from '../../../../sound/service';
import { createAudio } from './audio';
import { createConsole, estimate, placeShell, reasonsBox } from './console';
import { copyOver, createCopy } from './copy';
import { el, createLife } from './dom';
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
import { injectRideCss } from './rideCss';
import { createAnswerBook, createParcelRun, runFoes } from './testRun';
import { trackOf } from './tracks';
import { CAR_TINTS, ROAD_ART } from './city';
import { cityHtml, createCity, hourAt, riderHtml } from './city2d';
import { createVoice } from './voice';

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
  const PLACES = X.places;
  const SEGMENTS = ['check', ...PLACES.map((p) => p.id), 'rush'];
  const ROUTE = [
    { id: 'check', icon: '🩺', name: X.check.title ?? 'Le check-up' },
    ...PLACES.map((p) => ({ id: p.id, icon: p.icon, name: p.name })),
    { id: 'rush', icon: '🏁', name: X.rush.title ?? 'La dernière épreuve' },
  ];
  const KEYS = Object.keys(X.windows);
  const rand = Math.random;
  const life = createLife();
  const { later, on } = life;

  // ───────────────────────── the save ─────────────────────────
  const old = opts.save && opts.save.v === 1 && opts.save.k2 ? opts.save : null;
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
  const reached = S.finished ? SEGMENTS.length : S.stage;
  const write = () => opts.onSave?.({ v: 1, k2: 1, ...S });
  let ficheSeen = false;
  const fresh = () => {
    ficheSeen = false;
  };
  /** A first answer on a stop he had not passed yet: the server's evidence; « aidée » after the fiche, never sent. */
  const evidence = (segment, first, key, expected, value) => {
    if (!first || opts.preview || SEGMENTS.indexOf(segment) < reached) return;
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
    recorded: { ...RECORDED, ...(spec.recorded ?? {}) },
    music: spec.music === undefined ? 'lesson' : spec.music,
    on: () => soundOn,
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
  const voiceDir = `${import.meta.env?.BASE_URL ?? '/'}sounds/${spec.sounds ?? spec.id}/voice/${X.voice?.dir}/`;
  const V = createVoice({
    lines: LINES,
    clipUrl: (id) => `${voiceDir}${id}.mp3`,
    timingsUrl: X.voice ? `${voiceDir}timings.json` : null,
    audio: A,
    root: () => root,
    later,
    prefix: P,
    able: () => S.voice && Boolean(X.voice),
    held: () => labOn,
    onPaint: () => card.paintVoice(),
  });
  const { voice, afterVoice } = V;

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
        centre: mapButtonHtml({ prefix: P, title: 'Le plan de la leçon' }),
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
    root,
  });
  const { say } = card;
  const toaster = createToast($(`[data-${P}-toast]`), tex);
  const toast = (text) => toaster.show(text);
  const { field, button, draggable } = createConsole({ el, tex, on, later, typed, local: F.local, prefix: P });
  const brevetCopy = createCopy({
    el,
    tex,
    on,
    sfx,
    say,
    afterVoice,
    shuffle: (l) => shuffle(l, rand),
    typed,
    prefix: P,
  });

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
    look: () => ({}),
    // Ligne Express's landmarks name its own stops: a lesson's stops have none (the arrival sign names them)
    landmarkOf: () => null,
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
  const M = createModal({
    node: modal,
    onHold: () => scene && (scene.paused = true),
    onClose: () => {
      if (voice.seq.some((id) => id.startsWith('win-'))) {
        voice.stop();
        voice.seq = cardSeq;
      }
    },
    onRelease: () => scene && (scene.paused = false),
  });
  const fiche = (key = null, then = null) => {
    sfx.page();
    cardSeq = voice.seq.filter((id) => !id.startsWith('win-'));
    M.open({ back: then });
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
        voiced: (id) => Boolean(LINES[id]) && voice.able(),
        speak: (id, auto) => (auto ? voice.play([id], 450) : card.press(id)),
        hush: () => voice.stop(),
        paint: () => card.paintPlays(),
        labOf: spec.labOf,
      }),
    );
  };
  $(`[data-${P}-fiche]`).onclick = () => {
    ficheSeen = true;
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
      levels: Object.fromEntries(
        PLACES.filter((p) => p.key).map((p) => [p.id, L.barsOf(L.levelOf(S.learn, p.key), P)]),
      ),
      el,
      on,
      close: () => M.close(),
      onGo: (id) => {
        sfx.whoosh();
        go(SCENES[id]());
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
        onToggle: (b) => {
          S.noFoes = b;
          write();
          sfx.tap();
        },
        onResume: () => {
          sfx.tap();
          M.close();
        },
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
    if (labHeld && scene && !M.isOpen()) scene.paused = false;
    labHeld = false;
    A.music.fade();
    if (labVoice) voice.go();
    labVoice = false;
  };
  if (opts.onLab)
    $(`[data-${P}-lab]`).onclick = () => {
      if (labOn) return;
      sfx.tap();
      labOn = true;
      labHeld = Boolean(scene && !scene.paused);
      if (scene) scene.paused = true;
      labVoice = voice.state === 'speaking' || voice.state === 'loading';
      voice.pause();
      A.music.fade();
      labHost.hidden = false;
      opts.onLab(labHost, closeLab);
    };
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
      if (S.voice) voice.again();
      else voice.stop();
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
      if (!r.repair || !spec.repair?.can?.(family)) return false;
      stage.inert = true;
      afterVoice(() => {
        stage.inert = false;
        M.open({ back: () => then?.(true) });
        modal.appendChild(
          spec.repair.card(ctx, { family, ...p }, () => {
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
    scene?.leave?.();
    stage.innerHTML = '';
    $(`[data-${P}-gates]`).innerHTML = '';
    items.innerHTML = '';
    front.innerHTML = '';
    ask('');
    say('');
    M.close();
    scene = next;
    hereId = next.id;
    const r = ROUTE.find((x) => x.id === next.place || x.id === next.id);
    $(`[data-${P}-map-here]`).textContent = r ? r.name : '';
    fresh();
    A.music.place(PLACES.some((p) => p.id === next.id));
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
    const at = SEGMENTS.indexOf(next.place ?? next.id);
    city.eve(hourAt(at < 0 ? Math.min(S.stage, SEGMENTS.length - 1) : at, SEGMENTS.length), next.lanes ? 18 : 1.5);
    riderSvg.style.display = PLACES.some((p) => p.id === next.id) ? 'none' : '';
    next.enter();
  };
  const advance = (segment) => {
    S.stage = Math.max(S.stage, SEGMENTS.indexOf(segment) + 1);
    write();
    const nextId = SEGMENTS[SEGMENTS.indexOf(segment) + 1];
    if (nextId) go(rideScene(nextId));
  };
  /**
   * THE STAGE STARTS (kit2d/ride.js › stageStart): the arrival sign comes in and the iris opens on the new stage — at
   * the end of every ride, and before the check-up, which no ride leads to.
   */
  const startStage = (id, then) =>
    stageStart(
      { P, stage, el, fx, later, sfx, FW: F.width },
      ROUTE.find((r) => r.id === id),
      then,
    );
  const cardEl = (data, html) => el(`<div class="${P}-card ${P}-card--center" data-${P}-card="${data}">${html}</div>`);

  // ───────────────────────── the title card, the opening question ─────────────────────────
  const intro = () => ({
    id: 'intro',
    enter() {
      const again = S.stage > 0 || S.finished;
      const c = cardEl(
        'title',
        `<div class="${P}-card__tag">${tex(X.subtitle ?? '')}</div><h1>${tex(X.title)}</h1><p>${tex(lesson.text?.title ?? '')}</p>`,
      );
      const start = button(again ? 'Reprendre ▶' : 'Jouer ▶', 'start', `${P}-btn--go`);
      c.appendChild(start);
      stage.appendChild(c);
      say(X.hello, '', { voice: ['hello'] });
      start.onclick = () => {
        sfx.whoosh();
        if (S.finished) go(endScene());
        else if (S.stage > 0) go(SEGMENTS[S.stage] === 'rush' ? rushScene() : rideScene(SEGMENTS[S.stage]));
        else go(hookScene());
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
          afterVoice(() => startStage('check', () => go(checkScene())), 600);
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
  const testRun = (segment, questions, counterOf, done) => {
    const book = createAnswerBook();
    world.lane = 2;
    world.laneY = LANES[2];
    run = createParcelRun(
      {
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
        afterVoice,
        later,
        sfx,
        fresh,
        gain,
        cheer,
        rider: $(`[data-${P}-rider]`),
        onCargo: (n) => city.paintBike(n),
        noFoes: () => S.noFoes,
        aided: (seg, key) => ficheSeen && noteAided(seg, key),
      },
      {
        segment,
        count: questions.length,
        item: (i) => ({ q: questions[i].q, gates: gatesOf(questions[i], rand), voice: `${segment}-q${i + 1}` }),
        counter: counterOf,
        onAnswer: (i, ok, g, tries) => {
          const r = book.answer(i, ok);
          if (tries > 1) {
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
      },
    );
    return run;
  };
  const runScene = (id, start) => ({
    id,
    run: true,
    enter: start,
    update: (dt) => run?.update(dt),
    key: (e) => run?.key(e),
    keyUp: (e) => run?.keyUp(e),
    tap: (e) => run?.tap(e),
    leave: () => {
      run?.leave();
      run = null;
    },
  });
  const checkScene = () =>
    runScene('check', () => {
      const C = X.check;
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
        badge: () => {},
        rider: $(`[data-${P}-rider]`),
        route: () => {},
        target: ROUTE.find((r) => r.id === toId),
        from: ROUTE.find((r) => r.id === fromId),
        fromId,
        vehicle: '🛵',
        hint: 'Attrape les ⚡ et les colis 📦 · Espace : saute · ↑ ↓ : change de voie',
        land: { set: setLand, x: () => land.x, has: () => Boolean(land.g) },
        FW: F.width,
      },
      toId,
      () => go(SCENES[toId]()),
    );
  };

  // ───────────────────────── a place: the world's module ─────────────────────────
  const ctx = {
    story: X,
    S,
    rand,
    stage,
    ask,
    say,
    afterVoice,
    touch: V.touch, // a place's handle that stands for his gesture marks it: what follows cuts Zéro by HIS choice
    toast,
    sfx,
    audio: A.context,
    el,
    tex,
    on,
    later,
    prefix: P,
    shuffle: (list) => shuffle(list, rand),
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
    afterVoice(() => {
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
      key: (e) => mod?.key?.(e),
      keyUp: (e) => mod?.keyUp?.(e),
      leave: () => mod?.leave?.(),
    };
  };

  // ───────────────────────── the last round: three parts ─────────────────────────
  const rushScene = () =>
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
          S.stage = SEGMENTS.length - 1;
          S.stars = Math.max(S.stars, L.starsOf(S.learn, KEYS));
          write();
          go(endScene(right));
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
              afterVoice(one, 700);
            }),
          );
          stage.appendChild(c);
        };
        one();
      };
      const c = cardEl('rush-intro', `${head(1, 'sur la route')}<p>${tex(Q.intro ?? '')}</p>`);
      const start = button('C’est parti ▶', 'rush-start', `${P}-btn--go`);
      c.appendChild(start);
      stage.appendChild(c);
      start.onclick = () => {
        sfx.whoosh();
        stage.innerHTML = '';
        testRun(
          'rush',
          Q.questions,
          (i) => `Question ${i + 1} / ${Q.questions.length}`,
          (firsts) => {
            right = firsts.filter(Boolean).length;
            Q.questions.forEach((q, i) => firsts[i] && q.key && learn.ok(q.key, 'choose'));
            ask(''); // the run's last question leaves the top of the screen with the run
            part2();
          },
        );
      };
    });

  // ───────────────────────── the end ─────────────────────────
  /** A3: the opening question's answer by instinct beside the one he proved, side by side on the end card. */
  const hookPair = () => {
    const label = (a) => X.hook.answers.find(([id]) => id === a)?.[1];
    const first = label(S.learn.opening);
    const last = label(S.learn.closing);
    if (!first || !last) return '';
    return `<div class="${P}-end-pair" data-${P}-end-pair><span><small>Au début, tu pensais</small><b>${tex(first)}</b></span><span>→</span><span><small>Tu l’as prouvé</small><b>${tex(last)}</b></span></div>`;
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
    check: checkScene,
    ...Object.fromEntries(PLACES.map((p) => [p.id, () => placeScene(p)])),
    rush: rushScene,
  };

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
  on(window, 'keyup', (e) => !labOn && scene?.keyUp?.(e));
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
    if (!scene?.paused) {
      road.step(dt);
      scene?.update?.(dt);
    }
    duckT -= dt;
    if (duckT <= 0) {
      duckT = 0.25;
      A.music.duck(M.isOpen() || Boolean(stage.querySelector(`[data-${P}-copy]`)));
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  go(intro());

  if (opts.demo) {
    window.__k2 = {
      scene: () => scene?.id,
      jump: (id) => {
        V.touch();
        go(id === 'intro' ? intro() : id === 'end' ? endScene() : id === 'hook' ? hookScene() : SCENES[id]());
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
      }),
      voice: () => V.report(S.voice),
      holes: () => stage.querySelector(`[data-${P}-copy]`)?.[`${P}Holes`]?.map((h) => h.right) ?? [],
      map: (preview = true) => map(preview),
      learn: () => S.learn,
    };
  }

  return {
    dispose() {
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
      if (opts.demo) delete window.__k2;
      root.remove();
    },
  };
}
