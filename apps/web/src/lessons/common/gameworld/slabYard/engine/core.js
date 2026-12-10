/**
 * « Le chantier des dalles » — THE ENGINE of the flat world `slab-yard` (GAME_WORLD.md « The slab yard »).
 * One lesson = a list of steps; one step = a list of rounds; one round = a function that draws on the board and calls
 * `done()` when the student has solved it. This file holds what every round shares: the screen, Zéro, the sound, the
 * stars / keys / gems, the map, the flow, the save (through the platform's plugs), and the drawing helpers.
 * The hand gestures are in `gestures.js`, the panels (quiz, forge, written answers, exam sheet, revision) in `panels.js`.
 *
 * It is IMPERATIVE (SVG and DOM, as a 3D world's Game.js is): React only gives it a root element (`SlabYard.jsx`)
 * and takes it back. ONE engine is live at a time: `mountYard` / `mountRound` fill the module's state,
 * `dispose()` stops every timer, listener, animation and sound it started and empties that state — a second lesson
 * opened in the same tab starts from nothing. Nothing here touches `document.body`, `localStorage` or the router.
 */
import { GameAudio } from '../../engine/audio';
import { createResources } from './resources';
import { fromSave, keysEverOf, toSave, roundEvidence } from './rules';
import { m, plain, clamp } from './poly';
import { setText, tex } from './tex';
import { audioContext, fxBus, playSound } from '../../../../../sound/service';
const NS = 'http://www.w3.org/2000/svg';
export const U = 44; // one metre, in pixels
export const X = 150; // the length x, in pixels — NOT a whole number of metres, on purpose
export const FILL = { sq: 'var(--sq)', strip: 'var(--strip)', unit: 'var(--unit)' };
export const NEG = 'url(#sy-neg)';
export const fillOf = (k, neg) => (neg ? NEG : FILL[k]);

/** The state of the live engine (null when none is mounted). A live binding: importers always see the current one. */
export let G = null;
let ui = null; // { root, svg, stage, fx, hintG, htmlL }
let res = null; // resources.js: timers, listeners, clean-ups
let plugs = null; // what the shell plugged in (save, modules, evidence, exit…)
let ac = null; // the audio context, made at the first note
let music = null; // the worlds' background music (engine/audio.js), in a lesson's yard only

/** An element of the live screen, by its id (scoped to the engine's root, never the whole document). */
export const $ = (id) => ui?.root.querySelector(`#${id}`) ?? null;
export const q = (sel) => ui?.root.querySelector(sel) ?? null;
const qa = (sel) => (ui ? [...ui.root.querySelectorAll(sel)] : []);
/** setTimeout / a pause that dispose clears (a solver in progress simply stops). */
export const later = (fn, ms) => res?.later(fn, ms) ?? 0;
export const every = (fn, ms) => res?.every(fn, ms) ?? 0;
export const stopEvery = (id) => res?.stop(id);
export const wait = (ms) => (res ? res.wait(ms) : new Promise(() => {}));

// —— drawing ——
export const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  (parent || ui.stage).appendChild(e);
  return e;
};
/** A text of the board, centred on (x, y): a sentence, its `$…$` typeset in KaTeX's fonts (`tex.js › setText`). */
export const text = (t, x, y, size = 20, cls = '', parent) => {
  const e = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: cls }, parent);
  return setText(e, t);
};
/** Rewrites a text of the board (a slab turned over, a label filled): never `.textContent`, which drops the formula. */
export { setText };
/** Puts HTML over the board (quiz, inputs, sheets) and returns its layer. */
export const html = (markup) => {
  ui.htmlL.innerHTML = markup;
  return ui.htmlL;
};
export const clearStage = () => (ui.stage.innerHTML = '');
/** An animation that is a no-op where the browser has none (a test's DOM): `.onfinish` is then called at once. */
export function anim(node, frames, opts) {
  if (typeof node.animate === 'function') return node.animate(frames, opts);
  const a = {};
  later(() => a.onfinish?.(), 0);
  return a;
}
const pt = (e) => {
  const p = ui.svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(ui.svg.getScreenCTM().inverse());
};
/** The bottom line: what the hand did, written as mathematics (a sentence, its `$…$` typeset). */
export function line(t) {
  const l = $('line');
  const s = String(t ?? '');
  if (!l || l.dataset.src === s) return;
  l.dataset.src = s;
  l.innerHTML = tex(s);
  l.setAttribute('aria-label', plain(s));
  l.classList.remove('flash');
  void l.offsetWidth;
  l.classList.add('flash');
}

// —— sound: recordings of the shared set (SOUND.md, 2026-12-10), a little higher as the combo climbs; the notes made in
// the browser answer only while a file is not decoded yet ——
function rec(path, freqs, dur, type) {
  if (!G?.sound) return;
  const up = 1 + Math.min(G.combo, 10) * 0.04;
  if (!playSound(path, { gain: 0.45, rate: up, spread: 0.03 })) tone(freqs, dur, type);
}
function tone(freqs, dur = 0.09, type = 'triangle') {
  if (!G?.sound) return;
  try {
    if (!ac) ac = audioContext();
    if (!ac) return;
    const up = 1 + Math.min(G.combo, 10) * 0.04;
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.value = f * up;
      o.connect(g);
      g.connect(fxBus());
      const t = ac.currentTime + i * dur;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
      o.start(t);
      o.stop(t + dur * 1.7);
    });
  } catch {
    /* no audio: the game plays without it */
  }
}
export const SFX = {
  snap: () => rec('fx/place', [520]),
  pop: () => rec('fx/press', [660, 880], 0.06),
  bad: () => rec('fx/wrong', [170, 130], 0.11, 'sawtooth'),
  cut: () => rec('lab/snip', [900, 500], 0.05, 'square'),
  flip: () => rec('fx/card', [440, 620], 0.05),
  tick: () => rec('fx/press', [760], 0.04),
  wave: () => rec('fx/right', [523, 784], 0.1),
  win: () => rec('fx/level', [523, 659, 784, 1047], 0.12),
};

// —— Zéro, the messages, the effects ——
export function zero(msg, chestText = null, mood = '') {
  const say = $('say');
  if (say) say.innerHTML = tex(msg);
  if (msg) plugs?.onSay?.(String(msg), mood);
  const zc = $('zchest');
  if (zc) {
    if (chestText !== null) zc.textContent = chestText;
    zc.style.fill = mood === 'sad' ? '#ff7a7a' : mood === 'ok' ? '#8dffb0' : '#7dfcff';
  }
  $('zscreen')?.setAttribute('fill', mood === 'sad' ? '#2b0b10' : mood === 'ok' ? '#06261a' : '#06202b');
  qa('.eye').forEach((e) => {
    e.setAttribute('height', mood === 'sad' ? 5 : 10);
    e.setAttribute('y', mood === 'sad' ? 31 : 27);
  });
  $('zhead')?.setAttribute('transform', mood === 'sad' ? 'rotate(8 42 32)' : '');
  const z = $('zero');
  if (!z) return;
  z.classList.remove('cheer', 'sad');
  void z.offsetWidth;
  if (mood === 'ok') z.classList.add('cheer');
  if (mood === 'sad') z.classList.add('sad');
}
export const chest = (v) => {
  const zc = $('zchest');
  if (zc) zc.textContent = v;
};
export function toast(msg) {
  const t = $('toast');
  if (!t) return;
  t.innerHTML = tex(msg);
  t.classList.add('show');
  res.clear(G.toastT);
  G.toastT = later(() => t.classList.remove('show'), 2100);
}
export function burst(x, y, color = 'var(--unit)', n = 10) {
  for (let i = 0; i < n; i++) {
    const c = el('circle', { cx: x, cy: y, r: 3 + Math.random() * 4, fill: color }, ui.fx),
      a = Math.random() * 6.28,
      d = 30 + Math.random() * 60;
    anim(
      c,
      [
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`, opacity: 0 },
      ],
      { duration: 560, easing: 'ease-out' },
    ).onfinish = () => c.remove();
  }
}
export function floatText(t, x, y, color = 'var(--ok)') {
  const e = text(t, x, y, 22, '', ui.fx);
  e.style.fill = color;
  anim(
    e,
    [
      { transform: 'translateY(0)', opacity: 1 },
      { transform: 'translateY(-44px)', opacity: 0 },
    ],
    { duration: 1100 },
  ).onfinish = () => e.remove();
}
function stats() {
  const set = (id, t) => {
    const e = $(id);
    if (e) e.textContent = t;
  };
  set('mmoves', `gestes ${G.moves}`);
  set('mmiss', `ratés ${G.miss}`);
  set('hcombo', `×${G.combo}`);
  const c = $('hcombo');
  if (c) c.style.visibility = G.combo >= 3 ? 'visible' : 'hidden';
}
/** A right gesture. */
export const good = () => {
  G.moves++;
  G.combo++;
  stats();
};
/** A wrong gesture: the message says what the board shows, never « faux ». */
export function bad(msg, quiet = false) {
  G.miss++;
  G.combo = 0;
  stats();
  toast(msg);
  zero(msg, null, 'sad');
  if (!quiet) SFX.bad();
  const b = $('board');
  if (!b) return;
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
}
/** Adds misses without a message (a cut too many, a slow answer). */
export const penalty = (n) => {
  G.miss += n;
  stats();
};

// —— the hint hand: after six seconds without a gesture it shows the move once ——
const clearHint = () => {
  if (!G) return;
  res.clear(G.hintT);
  if (ui?.hintG) ui.hintG.innerHTML = '';
};
export function hint(from, to = null) {
  clearHint();
  G.hintT = later(() => {
    if (G.busy) return;
    const g = el('g', {}, ui.hintG);
    el('circle', { r: 17, fill: 'none', stroke: '#fff', 'stroke-width': 4 }, g);
    text('☝', 0, 9, 26, '', g).style.fill = '#fff';
    const at = (p, s = 1) => ({ transform: `translate(${p[0]}px,${p[1]}px) scale(${s})` });
    anim(g, to ? [at(from), at(to)] : [at(from), at(from, 1.5), at(from)], {
      duration: 1300,
      iterations: 3,
      easing: 'ease-in-out',
    }).onfinish = () => ui && (ui.hintG.innerHTML = '');
  }, 6000);
}

// —— pieces and gestures ——
/** Makes a node follow the pointer. `end(point, moved)` decides what the drop does; a press without a move is a click. */
export function drag(node, { start, move, end }) {
  node.addEventListener('pointerdown', (e) => {
    if (G.busy) return;
    e.preventDefault();
    const s = pt(e);
    let moved = false;
    start?.(s);
    const mv = (ev) => {
      const p = pt(ev);
      if (Math.hypot(p.x - s.x, p.y - s.y) > 5) moved = true;
      move?.(p, p.x - s.x, p.y - s.y);
    };
    const offMove = res.listen(window, 'pointermove', mv);
    const offUp = res.listen(window, 'pointerup', (ev) => {
      offMove();
      offUp();
      end?.(pt(ev), moved);
    });
  });
}
/** A slab: a coloured block with a soft shadow and a light top edge (a tactile object, not a flat rectangle). */
export const piece = (x, y, w, h, fill, cls = 'pc', parent) => {
  const g = el('g', { class: cls, transform: `translate(${x},${y})` }, parent);
  g.r = el('rect', { x: 2, y: 2, width: w - 4, height: h - 4, rx: 7, fill, filter: 'url(#sy-shadow)' }, g);
  g.hl = el(
    'rect',
    {
      class: 'hl',
      x: 7,
      y: 5,
      width: Math.max(4, w - 14),
      height: Math.min(6, h / 6),
      rx: 3,
      fill: '#fff',
      opacity: 0.3,
    },
    g,
  );
  Object.assign(g, { px: x, py: y, pw: w, ph: h });
  return g;
};
/**
 * A WORK SURFACE of the board (a zone where slabs lie): a workbench of planks, or — `soft` — the yard's paved ground
 * (what comes in, what is handed). A rounded slab of its own, with a rim and a shadow; `label` above it.
 */
export function bench(x, y, w, h, { soft = false, label = '', size = 17, parent } = {}) {
  const g = el('g', { class: 'bench' }, parent);
  el(
    'rect',
    {
      x,
      y,
      width: w,
      height: h,
      rx: 16,
      fill: soft ? 'url(#sy-yard)' : 'url(#sy-bench)',
      stroke: soft ? 'var(--yardEdge)' : 'var(--benchEdge)',
      'stroke-width': 3,
      filter: 'url(#sy-inset)',
    },
    g,
  );
  if (label) text(label, x + w / 2, y - 14, size, 'soft', g);
  return g;
}
const KIND_NAME = { sq: 'x^{2}', strip: 'x', unit: '1' };
/** The name a slab carries, as a formula: `$+ x$` (to lay, plain) or `$- x$` (to remove, hatched). */
export const nameOf = (p) => m(`${p.neg ? '-' : '+'} ${KIND_NAME[p.k]}`);
export const tagPiece = (p) => {
  if (!p.t) {
    const fs = Math.round(Math.max(15, Math.min(34, Math.min(p.pw, p.ph) * 0.5)));
    p.t = text('', p.pw / 2, p.ph / 2 + fs * 0.34, fs, 'on-slab', p);
    p.t.style.fill = '#fff';
  }
  setText(p.t, nameOf(p));
  return p;
};
export const moveTo = (g, x, y) => {
  g.px = x;
  g.py = y;
  g.setAttribute('transform', `translate(${x},${y})`);
};
export const inside = (p, r, pad = 0) =>
  p.x > r.px - pad && p.x < r.px + r.pw + pad && p.y > r.py - pad && p.y < r.py + r.ph + pad;
export const dropIn = (g) =>
  anim(
    g.r,
    [
      { transform: 'translateY(-22px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 },
    ],
    { duration: 260, easing: 'ease-out' },
  );
export function popOut(g) {
  g.style.pointerEvents = 'none';
  g.gone = true;
  anim(
    g.r,
    [
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(1.25)', opacity: 1 },
      { transform: 'scale(.1)', opacity: 0 },
    ],
    { duration: 380 },
  ).onfinish = () => g.remove();
}
export function flipAnim(p, after) {
  anim(p.r, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 340 });
  later(after, 170);
}
export function button(label, x, y, w, onClick, fill = 'var(--ok)') {
  const g = el('g', { class: 'btn', transform: `translate(${x},${y})` });
  el('rect', { width: w, height: 52, rx: 16, fill }, g);
  text(label, w / 2, 33, 19, '', g).style.fill = '#06261a';
  g.addEventListener('click', () => !G.busy && onClick());
  return g;
}
/** The four side labels of a terrace x + a by x + b. */
export function sides(parent, ox, oy, a, b, x = X) {
  text(m('x'), ox + x / 2, oy - 20, 24, '', parent);
  text(m(`+ ${a}`), ox + x + (a * U) / 2, oy - 20, 24, '', parent);
  text(m('x'), ox - 28, oy + x / 2 + 8, 24, '', parent);
  text(m(`+ ${b}`), ox - 36, oy + x + (b * U) / 2 + 8, 24, '', parent);
  el(
    'path',
    {
      d: `M${ox} ${oy - 10}h${x}M${ox + x + 4} ${oy - 10}h${a * U - 4}M${ox - 10} ${oy}v${x}M${ox - 10} ${oy + x + 4}v${b * U - 4}`,
      stroke: 'var(--soft)',
      'stroke-width': 3,
      'stroke-linecap': 'round',
      fill: 'none',
    },
    parent,
  );
}
/** Where each slab of the finished terrace (x + a)(x + b) lies. */
export const terraceSlots = (ox, oy, a, b, x = X) => {
  const s = [{ k: 'sq', x: ox, y: oy, w: x, h: x }];
  for (let i = 0; i < a; i++) s.push({ k: 'strip', x: ox + x + i * U, y: oy, w: U, h: x });
  for (let j = 0; j < b; j++) s.push({ k: 'strip', x: ox, y: oy + x + j * U, w: x, h: U });
  for (let j = 0; j < b; j++)
    for (let i = 0; i < a; i++) s.push({ k: 'unit', x: ox + x + i * U, y: oy + x + j * U, w: U, h: U });
  return s;
};

// —— small drawings for the stories ——
/** The building site at the end of the day: sky, sun, a hut, a fence, the ground. Characters stand on y = 400. */
/**
 * A story happens IN THE YARD (owner, 2026-12-01: « in the same game world … not a new one »): the scene behind the
 * board is the place. Kept as a group so that a lesson's pictures keep their call; characters stand on y = 400.
 */
export function backdrop(parent) {
  return el('g', {}, parent);
}
export function person(parent, x, y, { shirt = '#e07a3f', hair = '#3b2a1a', skin = '#f1c9a5', s = 1 } = {}) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
  el('rect', { x: -34, y: 40, width: 68, height: 90, rx: 26, fill: shirt }, g);
  el('circle', { cx: 0, cy: 8, r: 30, fill: skin }, g);
  el('path', { d: 'M-31 4a31 31 0 0 1 62 0c-10-16-22-20-31-20s-21 4-31 20z', fill: hair }, g);
  el('circle', { cx: -10, cy: 10, r: 3.5, fill: '#1c2540' }, g);
  el('circle', { cx: 10, cy: 10, r: 3.5, fill: '#1c2540' }, g);
  el(
    'path',
    { d: 'M-8 22q8 7 16 0', stroke: '#1c2540', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' },
    g,
  );
  return g;
}
export function zeroArt(parent, x, y, s = 1, chestText = '?') {
  const g = el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
  el('line', { x1: 0, y1: -62, x2: 0, y2: -48, stroke: '#1c2540', 'stroke-width': 3 }, g);
  el('circle', { cx: 0, cy: -62, r: 5, fill: '#ffd34d' }, g);
  el(
    'rect',
    { x: -26, y: -50, width: 52, height: 32, rx: 14, fill: '#f3f6fb', stroke: '#1c2540', 'stroke-width': 3 },
    g,
  );
  el('rect', { x: -20, y: -44, width: 40, height: 20, rx: 8, fill: '#1c2540' }, g);
  el('rect', { x: -13, y: -39, width: 8, height: 10, rx: 4, fill: '#7dfcff' }, g);
  el('rect', { x: 5, y: -39, width: 8, height: 10, rx: 4, fill: '#7dfcff' }, g);
  el('ellipse', { cx: 0, cy: 6, rx: 28, ry: 25, fill: '#f3f6fb', stroke: '#1c2540', 'stroke-width': 3 }, g);
  el('path', { d: 'M-27 16h54', stroke: '#19b6c9', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  el('rect', { x: -17, y: -10, width: 34, height: 24, rx: 5, fill: '#06202b' }, g);
  text(chestText, 0, 8, 18, '', g).style.fill = '#7dfcff';
  el('ellipse', { cx: 0, cy: 36, rx: 12, ry: 3, fill: '#19b6c9', opacity: 0.7 }, g);
  anim(
    g,
    [
      { transform: `translate(${x}px,${y}px) scale(${s})` },
      { transform: `translate(${x}px,${y - 8}px) scale(${s})` },
      { transform: `translate(${x}px,${y}px) scale(${s})` },
    ],
    { duration: 1800, iterations: Infinity, easing: 'ease-in-out' },
  );
  return g;
}

// ————————————————————————— the flow: map → step → rounds → reward —————————————————————————
// a round mounted alone has no lesson: no steps (a report's « rejouer cette clé » then finds none)
const steps = () => G.lesson?.yard?.steps ?? [];
const cur = () => steps()[G.step];
const starsOf = (s) => G.save.stars[s.id] || 0;
/** A round gives its own stars (a sprint's score) instead of the count of misses. */
export const setStars = (n) => (G.starOverride = n);
/** The « Démo » button and the automatic walk play the round's solution through the same handlers as the hand. */
export const setSolver = (fn) => (G.solver = fn);
/** A round where written work counts (`written`, `brevet` with `evidence`): the rules of the trousseau are folded away. */
export const paperMode = () => {
  G.paper = true;
  music?.setMusic(false); // an exam answer is written in silence, as in the 3D worlds
  if (G.mode === 'yard') hud();
};

function store() {
  const save = toSave(G.save, steps(), G.keysEver);
  G.keysEver = save.keysEver;
  plugs.onSave(save);
}

/**
 * A written answer was checked: the evidence it makes, when it counts, goes to the platform (`onEvidence`).
 * `part` tells apart the questions of one round (a brevet sheet). First try = the first check of that question since
 * the world opened, on a step that had no star yet, never after the solver played it.
 */
export function answered({ spec, values, ok, context, part = 0 }) {
  // a round mounted alone counts only for a host that plugs `onEvidence` (the island, `isle/engine.js`): its `evidenceKey`
  // names the question across mounts, in the host's own set of questions already tried
  if (G.mode !== 'yard' && !plugs.onEvidence) return;
  const k = G.mode === 'yard' ? `${G.step}:${G.round}:${part}` : `${G.evidenceKey}:${part}`;
  const firstTry = !G.tried.has(k) && !G.replay;
  G.tried.add(k);
  const ev = roundEvidence({ spec, values, ok, firstTry, helped: false, solved: G.solving, preview: G.preview });
  if (ev) plugs.onEvidence(context, ev);
}

/** Plays the round's solution (the « Démo » button, the walk). What it types never counts. */
async function runSolver() {
  const g = G;
  if (!g || g.busy || !g.solver) return;
  const k = g.mode === 'yard' ? `${g.step}:${g.round}:` : `${g.evidenceKey}:`;
  g.solving = true;
  try {
    await g.solver();
  } finally {
    g.solving = false;
    // every question of this round has been seen solved: no later answer of it is a first try
    for (let p = 0; p < 12; p++) g.tried.add(k + p);
  }
}

/** A sentence that names the place: the skin's word for it, or the yard's. */
const word = (k, yard) => G?.lesson?.yard?.skin?.words?.[k] ?? yard;

/** A key's rule as the side card and the reward card show it: one line per line of the rule, typeset. */
/**
 * THE LESSON WINDOW of a step (`step.lesson = { blocks: [[label, text], …], example }`): after the experience and its
 * key, the property / method / words he has just lived, stated in a big window, and an example in the step's own
 * numbers — the same shape as the tunable world's and the island's (GAME_WORLD.md « The slab yard » › lesson window).
 */
const TONE = {
  Définition: 'def',
  Propriété: 'def',
  Vocabulaire: 'voc',
  Notation: 'not',
  Méthode: 'met',
  Attention: 'warn',
};
const stressed = (t) => tex(String(t ?? '')).replace(/\*([^*<>]+)\*/g, '<em>$1</em>');
const lessonHtml = (s) => `<header class="lhead"><span>${s.icon ?? '🗝'}</span><div><small>La leçon</small>
  <h3>Ce que tu viens de vivre\u00a0: ${tex(s.name)}</h3></div></header>
  <div class="lblocks">${s.lesson.blocks
    .map(
      ([label, text]) =>
        `<section class="lblock is-${TONE[label] ?? 'note'}" data-sy-block="${label}"><b>${label}</b><p>${stressed(text)}</p></section>`,
    )
    .join('')}
  <section class="lblock is-ex" data-sy-block="Exemple"><b>Exemple</b><p>${stressed(s.lesson.example)}</p></section></div>
  <div class="row"><button class="big" id="lesnext" data-sy-lnext>En route ▶</button></div>`;

const ruleHtml = (rule) =>
  String(rule)
    .split('\n')
    .map((l) => `<span class="rl">${tex(l)}</span>`)
    .join('');

function hud() {
  const all = steps(),
    keys = all.filter((s) => s.key);
  const won = (s) => starsOf(s) > 0 || G.unlocked.has(s.key.id);
  $('hstars').textContent = `★ ${all.reduce((t, s) => t + starsOf(s), 0)} / ${all.length * 3}`;
  $('hgems').textContent = `💎 ${G.save.wallet ?? 0}`;
  $('hgems').title = 'tes diamants : gagnés dans les courses et par tes paris, à dépenser en indices';
  drawBuild();
  // the keys: a thin row of icons in the top bar — the rule is read on the reward card, on hover, and in the fiche
  $('keys').innerHTML = keys
    .map((s) => {
      const has = won(s);
      const say = has
        ? plain(G.paper ? s.key.name : `${s.key.name} : ${s.key.rule.replace(/\n/g, ' ; ')}`)
        : 'clé à forger';
      return `<span class="kk${has ? ' won' : ''}" title="${say.replace(/"/g, '&quot;')}" aria-label="${say.replace(/"/g, '&quot;')}">🗝</span>`;
    })
    .join('');
  const play = G.view === 'play',
    s = cur();
  $('ltitle').innerHTML = play ? `${s.icon} ${tex(s.name)}` : tex(G.lesson.yard.title);
  $('pips').innerHTML =
    play && s.rounds.length > 1
      ? s.rounds.map((_, i) => `<i class="${i < G.round ? 'done' : i === G.round ? 'on' : ''}"></i>`).join('')
      : '';
  q('.app').dataset.view = G.view;
  const hb = $('help');
  if (hb) hb.disabled = !play || !G.help || (G.save.wallet ?? 0) < 1;
  $('again').disabled = !play;
  $('demo').disabled = !play;
  $('next').disabled = !play || G.step === all.length - 1 || !starsOf(s);
  stats();
}
/** Kept for the rounds that ask for the whole width: the board has it always since 2026-12-01 (owner). */
export function wide() {
  fitStage();
}
function reset() {
  G.tk++;
  G.onLeave?.();
  G.onLeave = null;
  G.help = null;
  G.paper = false;
  music?.setMusic(true);
  ui.stage.innerHTML = '';
  ui.fx.innerHTML = '';
  ui.htmlL.innerHTML = '';
  clearHint();
  G.cam = null;
  G.free = 0;
  fitStage();
  $('win')?.classList.remove('show');
  $('bet')?.classList.remove('show');
}

function showMap() {
  G.view = 'map';
  G.busy = false;
  G.solver = null;
  reset();
  const L = G.lesson.yard,
    n = L.steps.length;
  // THE ROAD OF THE YARD (owner, 2026-12-01: « the student pass from one step to another smoothly with the right arrow
  // until arrive the new step after finishing the prev one »): one round sign per step, and Zéro whom the student WALKS
  // (← →, or the two arrow buttons). Reaching the next step's sign starts it. A step already done can be played again
  // (« Rejouer »); the road stops at the first step not done. It is quiet: only the step ahead is named, on the sign.
  const GY = 400,
    CY = 300,
    X0 = 110,
    DX = 760 / Math.max(1, n - 1);
  const at = (i) => X0 + i * DX;
  const firstOpen = L.steps.findIndex((s) => !starsOf(s));
  const all = firstOpen === -1;
  // A TEACHER GOES ANYWHERE (owner, 2026-12-01: « the teacher must be able to go to any step without passing by the
  // prev »): in his preview the whole road is open — he walks or clicks to any sign and enters it; nothing starts by
  // itself as he passes.
  const free = G.preview;
  const open = all || free ? n - 1 : firstOpen;
  el('path', {
    d: `M${X0 - 90} ${GY}H${at(n - 1) + 60}`,
    fill: 'none',
    stroke: 'var(--road)',
    'stroke-width': 10,
    'stroke-linecap': 'round',
  });
  const nodes = L.steps.map((s, i) => {
    const won = starsOf(s) > 0;
    const g = el('g', { class: 'node', transform: `translate(${at(i)},0)`, 'data-sy-step': s.id });
    el('path', { d: `M0 ${CY}V${GY}`, stroke: 'var(--post)', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
    g.ring = el(
      'circle',
      {
        cy: CY,
        r: 34,
        fill: won ? 'var(--ok)' : s.key ? 'var(--sq)' : 'var(--panel)',
        stroke: 'var(--line)',
        'stroke-width': 5,
        filter: 'url(#sy-shadow)',
      },
      g,
    );
    text(s.icon, 0, CY + 11, 30, '', g);
    if (won) text('★'.repeat(starsOf(s)), 0, GY + 30, 18, '', g).style.fill = 'var(--unit)';
    if (i > open) g.style.opacity = 0.5;
    g.addEventListener('click', () => walkTo(i));
    return g;
  });
  // Zéro on the road: where the step he comes from stands (the left end of the road the first time)
  const from = Number.isInteger(G.cameFrom) ? G.cameFrom : -1;
  let zx = from < 0 ? X0 - 80 : at(Math.min(from, n - 1));
  let dir = 0; // what the keys ask: -1 · 0 · 1
  let goal = null; // a station he walks to by himself (a click on it)
  const zg = el('g', { class: 'walker' });
  zeroArt(zg, 0, 0, 0.9, '?');
  const replay = button('Rejouer ▶', 0, 0, 150, () => near() !== null && go(near()), 'var(--unit)');
  replay.setAttribute('data-sy-enter', '');
  const near = () => {
    const i = Math.round((zx - X0) / DX);
    return i >= 0 && i <= open && Math.abs(zx - at(i)) < 16 ? i : null;
  };
  const draw = () => {
    zg.style.transform = `translate(${zx - 58}px,${GY - 34}px)`;
    const k = near();
    const ahead = clamp(Math.ceil((zx - X0 - 2) / DX), 0, open);
    nodes.forEach((g, i) => {
      const on = i === (k ?? ahead);
      g.ring.setAttribute('stroke', on ? 'var(--hot)' : 'var(--line)');
      g.ring.setAttribute('stroke-width', on ? 8 : 5);
    });
    const done = k !== null && (free || starsOf(L.steps[k]) > 0);
    replay.style.display = done ? '' : 'none';
    if (done) setText(replay.querySelector('text'), starsOf(L.steps[k]) > 0 ? 'Rejouer ▶' : 'Entrer ▶');
    if (done) replay.setAttribute('transform', `translate(${clamp(at(k) - 75, 0, 810)},${CY - 112})`);
    const s = L.steps[k ?? ahead];
    line(`${k === null ? '→ ' : ''}${s.name}`);
  };
  const go = (i) => {
    if (G.view !== 'map' || G.busy) return;
    G.busy = true;
    SFX.wave();
    const tk = G.tk;
    later(() => G?.tk === tk && startStep(i), 260);
  };
  const walkTo = (i) => {
    if (G.busy) return;
    if (i > open) return toast('Termine d’abord l’étape en cours : la route s’ouvre au fur et à mesure.');
    goal = i;
  };
  const SPEED = 5.2;
  const loop = every(() => {
    if (!G || G.view !== 'map' || G.busy) return;
    let v = dir;
    if (goal !== null) {
      const d = at(goal) - zx;
      if (Math.abs(d) <= SPEED) {
        zx = at(goal);
        const g = goal;
        goal = null;
        draw();
        return go(g);
      }
      v = Math.sign(d);
    }
    if (!v) return;
    const before = zx;
    zx = clamp(zx + v * SPEED, X0 - 80, at(open));
    if (zx === before) return;
    draw();
    // he reaches the step that waits for him: it begins
    if (!all && !free && v > 0 && zx >= at(open)) go(open);
  }, 16);
  const key = (e, down) => {
    if (G?.view !== 'map' || e.target?.closest?.('input, textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const d = e.key === 'ArrowRight' ? 1 : -1;
      if (down) {
        dir = d;
        goal = null;
      } else if (dir === d) dir = 0;
    } else if (down && (e.key === 'Enter' || e.key === 'ArrowUp' || e.key === ' ') && near() !== null) go(near());
    else return;
    e.preventDefault();
  };
  const offDown = res.listen(window, 'keydown', (e) => key(e, true));
  const offUp = res.listen(window, 'keyup', (e) => key(e, false));
  // the two arrows on screen (a mouse, a finger): held, they walk him
  html(
    `<div class="walkpad"><button class="arc-btn" data-walk="-1" aria-label="Marcher à gauche (←)">◀</button><button class="arc-btn" data-walk="1" data-sy-walk aria-label="Marcher à droite (→)">▶</button></div>${
      all && L.next
        ? `<button class="big go nextlesson" data-sy-next-lesson>Leçon suivante → ${tex(L.next.title)}</button>`
        : ''
    }`,
  );
  qa('[data-walk]').forEach((b) => {
    const d = Number(b.dataset.walk);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      dir = d;
      goal = null;
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) =>
      b.addEventListener(ev, () => dir === d && (dir = 0)),
    );
  });
  const nb = q('[data-sy-next-lesson]');
  if (nb) nb.onclick = () => plugs.onNext(L.next.path);
  G.onLeave = () => {
    offDown();
    offUp();
    stopEvery(loop);
  };
  // the walk of the tests: the same path as the hand — he walks to the step that waits, which starts it
  G.solver = async () => walkTo(open);
  // the road lies on the yard's ground
  view(0, 82.6, 960, 320, { pad: 0, top: 0, bottom: 0, max: 1.36 });
  draw();
  zero(
    free
      ? 'Aperçu du professeur : toutes les étapes sont ouvertes. Marchez jusqu’à un panneau, cliquez-le, ou ouvrez la Carte.'
      : all
        ? 'Toutes les étapes sont réussies ! Tu peux en rejouer une, ou passer à la leçon suivante.'
        : from < 0
          ? `${L.hello.replace(/\s*Clique[^.!]*[.!]\s*$/, '')} Avance avec la flèche →.`
          : 'Étape réussie ! Avance jusqu’au panneau suivant avec la flèche →.',
    '?',
  );
  hud();
}

// ————————————————————————— diamonds, hints, slips, the building —————————————————————————
/** The diamonds he holds (won in the runs and by his bets). */
export const wallet = () => (G?.mode === 'yard' ? (G.save.wallet ?? 0) : 0);
/** He wins diamonds (the prize above the wall, a right bet). */
export function earn(n = 1) {
  if (G?.mode !== 'yard') return;
  G.save.wallet = clamp((G.save.wallet ?? 0) + n, 0, 999);
  store();
  hud();
}
/**
 * A round that can give a HINT says how (`setHelp(fn)`): the « Indice » button then costs one diamond and calls it.
 * `fn` returns false when there is nothing to hint at (nothing is spent).
 */
export const setHelp = (fn) => {
  if (!G) return;
  G.help = fn;
  if (G.mode === 'yard') hud();
};
/**
 * THE SLIPS COME BACK (owner, 2026-12-01): a question of a run he got wrong is kept — `addSlip({ q, o, a, why })` — and a
 * later run asks it again (`slipsOf`); answered right at the first try, it leaves (`dropSlip`).
 */
export const slipsOf = () => (G?.mode === 'yard' ? [...(G.save.slips ?? [])] : []);
export function addSlip(it) {
  if (G?.mode !== 'yard' || !it?.q) return;
  const rest = (G.save.slips ?? []).filter((s) => s.q !== it.q);
  G.save.slips = [...rest, { q: it.q, o: it.o, a: it.a, ...(it.why ? { why: it.why } : {}) }].slice(-8);
  store();
}
export function dropSlip(question) {
  if (G?.mode !== 'yard' || !(G.save.slips ?? []).some((s) => s.q === question)) return;
  G.save.slips = G.save.slips.filter((s) => s.q !== question);
  store();
}
/**
 * THE YARD GETS BUILT (owner, 2026-12-01): each key he earns adds a floor to the client's building, behind the road;
 * the lesson finished, its flag goes up. Drawn in the scene (`#sy-build`), from the save alone.
 */
function drawBuild() {
  const g = q('#sy-build');
  if (!g) return;
  const all = steps(),
    keys = all.filter((s) => s.key);
  const floors = keys.filter((s) => starsOf(s) > 0).length;
  const done = all.length > 0 && all.every((s) => starsOf(s) > 0);
  // a skin draws its own progress (the vault: one bolt of the great door per key)
  const own = G.lesson.yard.skin?.build;
  if (own) return void (g.innerHTML = own({ floors, total: keys.length, done }));
  // tall floors: the building rises ABOVE the road's signs, where it is seen
  const X0 = 548,
    W = 250,
    FH = 74,
    COL = ['var(--sq)', 'var(--strip)', 'var(--unit)', 'var(--blk)'];
  let out = `<rect x="${X0 - 14}" y="586" width="${W + 28}" height="12" rx="3" fill="var(--groundEdge)"/>`;
  for (let f = 0; f < keys.length; f++) {
    const y = 586 - (f + 1) * FH;
    if (f < floors) {
      out += `<rect x="${X0}" y="${y}" width="${W}" height="${FH - 4}" rx="6" fill="${COL[f % COL.length]}"/>`;
      for (let k = 0; k < 4; k++)
        out += `<rect x="${X0 + 22 + k * 56}" y="${y + 14}" width="36" height="${FH - 32}" rx="5" fill="#ffffff" opacity=".55"/>`;
    } else
      out += `<rect x="${X0}" y="${y}" width="${W}" height="${FH - 4}" rx="6" fill="none" stroke="var(--post)" stroke-width="3" stroke-dasharray="8 8" opacity=".5"/>`;
  }
  if (done) {
    const top = 586 - keys.length * FH;
    out += `<path d="M${X0 + W / 2} ${top}v-46" stroke="var(--post)" stroke-width="4"/><path d="M${X0 + W / 2} ${top - 46}l34 11l-34 11z" fill="var(--red)"/>`;
  }
  g.innerHTML = out;
}

/** After this step's reward card, play the step that forges this key again (a report's « Rejouer cette clé »). */
export const thenKey = (keyId) => {
  const i = steps().findIndex((s) => s.key?.id === keyId);
  if (G && i >= 0) G.thenStep = i;
};
/** The step that forges a key: { name, icon } — for a report that names it. */
export const keyStep = (keyId) => steps().find((s) => s.key?.id === keyId) ?? null;

/** A way out of the world to another page of the platform (a lesson to revise): the shell navigates. */
export const openPath = (path) => plugs?.onNext?.(path);

/** « Carte »: a WINDOW inside the game (owner, 2026-12-01), never another page — every step, its stars, one click to go. */
function openCarte() {
  const w = $('carte');
  if (!w) return;
  if (w.classList.contains('show')) return w.classList.remove('show');
  const L = G.lesson.yard;
  // A TREASURE MAP (owner, 2026-12-01: « like an adventure, a non continuous line between them, like the treasure
  // map »): a parchment, a dotted trail that winds from stop to stop IN ORDER, each stop numbered — done (a green
  // seal and its stars), the one to play (it pulses, « tu es ici »), the ones ahead (faded) — and the prize at the end.
  const n = L.steps.length;
  const next = L.steps.findIndex((s) => !starsOf(s));
  w.innerHTML =
    '<div class="tmap"><header><h3></h3><button class="ghost icon" id="cx" aria-label="Fermer la carte">✕</button></header></div>';
  w.querySelector('h3').innerHTML = `🗺 ${tex(L.title)}`;
  const W = 860,
    H = 400;
  const svg = el(
    'svg',
    { viewBox: `0 0 ${W} ${H}`, class: 'tsvg', role: 'img', 'aria-label': 'La carte de la leçon' },
    w.firstChild,
  );
  const YS = [250, 130, 262, 142, 270, 136, 256, 148, 264, 140];
  const P = L.steps.map((_, i) => [70 + (i * 640) / Math.max(1, n - 1), YS[i % YS.length]]);
  const END = [W - 62, 205];
  const trail = [...P, END];
  // the trail: dots, never a line
  el(
    'path',
    {
      d: trail
        .map(([x, y], i) => {
          if (!i) return `M${x} ${y}`;
          const [px, py] = trail[i - 1];
          return `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
        })
        .join(' '),
      fill: 'none',
      stroke: '#7a4b22',
      'stroke-width': 5,
      'stroke-linecap': 'round',
      'stroke-dasharray': '1 14',
    },
    svg,
  );
  // a compass, a few waves: it is a map
  const rose = el('g', { transform: 'translate(800,58)', opacity: 0.55 }, svg);
  el('path', { d: 'M0 -30L7 0L0 30L-7 0Z', fill: '#7a4b22' }, rose);
  el('path', { d: 'M-30 0L0 -7L30 0L0 7Z', fill: '#b98a4a' }, rose);
  text('N', 0, -36, 14, '', rose).style.fill = '#7a4b22';
  [
    [130, 360],
    [330, 60],
    [560, 372],
    [660, 70],
  ].forEach(([x, y]) =>
    el(
      'path',
      { d: `M${x} ${y}q8 -8 16 0t16 0t16 0`, fill: 'none', stroke: '#b98a4a', 'stroke-width': 2.5, opacity: 0.6 },
      svg,
    ),
  );
  // the prize: a red cross and the diamond
  const X = el('g', { transform: `translate(${END[0]},${END[1]})` }, svg);
  el('path', { d: 'M-16 -16L16 16M16 -16L-16 16', stroke: '#c0392b', 'stroke-width': 7, 'stroke-linecap': 'round' }, X);
  text('💎', 0, -28, 26, '', X);
  L.steps.forEach((s, i) => {
    const won = starsOf(s) > 0,
      isNext = i === next,
      [x, y] = P[i];
    const g = el(
      'g',
      {
        class: `tstop${won ? ' won' : ''}${isNext ? ' next' : ''}${!won && !isNext ? ' ahead' : ''}`,
        transform: `translate(${x},${y})`,
        'data-carte': i,
      },
      svg,
    );
    if (isNext) el('circle', { class: 'pulse', r: 34, fill: 'none', stroke: '#f59e0b', 'stroke-width': 4 }, g);
    el(
      'circle',
      {
        r: 27,
        fill: won ? '#3ddc84' : isNext ? '#fff3d6' : '#f6ead0',
        stroke: won ? '#1f9a57' : isNext ? '#f59e0b' : '#b98a4a',
        'stroke-width': 4,
      },
      g,
    );
    text(s.icon, 0, 9, 24, '', g);
    // its number, on a small seal
    el('circle', { cx: -22, cy: -22, r: 13, fill: won ? '#1f9a57' : isNext ? '#f59e0b' : '#7a4b22' }, g);
    text(won ? '✓' : String(i + 1), -22, -17, 15, '', g).style.fill = '#fff';
    // a low stop is named under it, a high one above it: the trail never runs through a name
    const below = y > 200;
    text(s.name, 0, below ? 52 : -42, 15, 'tname', g);
    if (won)
      text('★'.repeat(starsOf(s)) + '☆'.repeat(3 - starsOf(s)), 0, below ? 70 : -60, 14, '', g).style.fill = '#c9870f';
    if (isNext) text('tu es ici', 0, below ? 70 : -60, 13, '', g).style.fill = '#c9650b';
  });
  w.classList.add('show');
  $('cx').onclick = () => w.classList.remove('show');
  qa('[data-carte]').forEach(
    (b) =>
      (b.onclick = () => {
        w.classList.remove('show');
        startStep(Number(b.dataset.carte));
      }),
  );
}

/** A few slabs as a small picture (a bet's tile, what a question is about): strips standing, units stacked by three. */
function slabsSvg(list, k = 1) {
  const SQ = 56 * k,
    ST = 18 * k,
    UN = 18 * k,
    GAP = 5 * k;
  let x = 0,
    col = 0;
  const out = [];
  const fill = (o) => (o.neg ? NEG : FILL[o.k]);
  const rect = (o, rx, y, w, h) =>
    out.push(
      `<rect x="${rx.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(4 * k).toFixed(1)}" fill="${fill(o)}"/>`,
    );
  for (const o of list.filter((p) => p.k === 'sq')) {
    rect(o, x, 0, SQ, SQ);
    x += SQ + GAP;
  }
  for (const o of list.filter((p) => p.k === 'strip')) {
    rect(o, x, 0, ST, SQ);
    x += ST + GAP;
  }
  for (const o of list.filter((p) => p.k === 'unit')) {
    rect(o, x, col * (UN + GAP * 0.2 + (SQ - 3 * UN) / 2), UN, UN);
    if (++col === 3) {
      col = 0;
      x += UN + GAP;
    }
  }
  if (col) x += UN + GAP;
  const w = Math.max(1, x - GAP);
  return `<svg class="slabs" viewBox="0 0 ${w.toFixed(1)} ${SQ.toFixed(1)}" width="${w.toFixed(1)}" height="${SQ.toFixed(1)}" aria-hidden="true">${out.join('')}</svg>`;
}

function startStep(i) {
  Object.assign(G, {
    view: 'play',
    step: i,
    round: 0,
    moves: 0,
    miss: 0,
    combo: 0,
    bet: null,
    busy: true,
    starOverride: null,
  });
  const s = cur();
  G.cameFrom = i;
  $('carte')?.classList.remove('show');
  G.replay = starsOf(s) > 0;
  reset();
  $('ltitle').title = plain(s.text || '');
  hud();
  line('…');
  if (!s.bet) return startRound(0);
  // THE BET, as a moment of the game (owner, 2026-12-01: « better in the ui ux, the experience of teaching »): what the
  // question is about is SHOWN (`bet.show`: the slabs), each choice is a tile with its own picture (`bet.pics`), and
  // once he has chosen nothing is judged — Zéro says the board will answer, and the round begins.
  zero(word('betAsk', 'Avant de toucher au plateau, fais ton pari : que va-t-il se passer ?'), '?');
  $('bshow').innerHTML = s.bet.show
    ? `<span class="cap">${tex(s.bet.showLabel || '')}</span>${slabsSvg(s.bet.show, 1.25)}`
    : '';
  $('bshow').style.display = s.bet.show ? '' : 'none';
  $('bq').innerHTML = tex(s.bet.q);
  line('Ton pari 💎');
  $('bnote').textContent = word('betNote', 'Un bon pari gagne la gemme 💎. Le plateau te répondra.');
  // THE TILES ARE DEALT ANEW AT EACH SHOWING (owner, 2026-12-02: « the correct answer … is always the second choice, if
  // the student detects this he will always choose it »): the place of a tile says nothing. `data-bet` keeps the
  // option's index in the lesson's data — the letter is the tile's place on the screen.
  $('bopts').innerHTML = s.bet.o
    .map((o, k) => [Math.random(), o, k])
    .sort((u, w) => u[0] - w[0])
    .map(
      ([, o, k], at) =>
        `<button class="tile" data-bet="${k}"><span class="tl">${'ABC'[at] ?? at + 1}</span>${
          s.bet.pics?.[k]
            ? `<span class="tp">${s.bet.pics[k].length ? slabsSvg(s.bet.pics[k], s.bet.pics[k].every((o) => o.k === 'unit') && s.bet.pics[k].length <= 3 ? 1.5 : 0.8) : '<i class="none">∅</i>'}</span>`
            : ''
        }<span class="tt">${tex(o)}</span></button>`,
    )
    .join('');
  qa('[data-bet]').forEach(
    (b) =>
      (b.onclick = () => {
        if (G.bet !== null) return;
        G.bet = +b.dataset.bet;
        b.classList.add('on');
        qa('[data-bet]').forEach((o) => o !== b && (o.disabled = true));
        SFX.flip();
        $('bnote').innerHTML =
          `Pari noté : « ${tex(s.bet.o[G.bet])} ». ${word('betSee', 'Voyons ce que dit le plateau…')}`;
        zero(word('betGo', 'C’est noté ! Maintenant, à toi de vérifier avec les dalles.'), '?', 'ok');
        const tk = G.tk;
        later(() => G?.tk === tk && startRound(0), 1100);
      }),
  );
  $('bet').classList.add('show');
}
function startRound(r) {
  reset();
  G.round = r;
  G.busy = false;
  G.combo = 0;
  G.solver = null;
  G.starOverride = null;
  if (G.mode === 'round') G.roundFn();
  else {
    cur().rounds[r]();
    hud();
  }
  autoView();
}

/** A round is solved. `quiet` rounds (a story, a page to read) go on without fireworks. */
export function done(msg, { quiet = false, chestText = '0' } = {}) {
  if (G.busy) return;
  G.busy = true;
  clearHint();
  if (msg) zero(msg, chestText, 'ok');
  if (!quiet) burst(480, 260, 'var(--ok)', 22);
  const tk = G.tk;
  if (G.mode === 'round') {
    SFX.win();
    const r = { moves: G.moves, miss: G.miss, msg, stars: G.starOverride };
    later(() => G?.tk === tk && plugs.onDone?.(r), quiet ? 200 : 900);
    return;
  }
  const s = cur(),
    last = G.round === s.rounds.length - 1;
  if (!last) {
    if (!quiet) {
      SFX.wave();
      toast(`Manche ${G.round + 1} sur ${s.rounds.length} réussie`);
    }
    return later(() => G.tk === tk && startRound(G.round + 1), quiet ? 250 : 1900);
  }
  const stars = G.starOverride ?? (G.miss === 0 ? 3 : G.miss <= 2 ? 2 : 1);
  G.save.stars[s.id] = Math.max(starsOf(s), stars);
  const betOk = s.bet && G.bet === s.bet.a;
  if (betOk && !G.save.gems[s.id]) G.save.wallet = clamp((G.save.wallet ?? 0) + 1, 0, 999);
  if (betOk) G.save.gems[s.id] = 1;
  store();
  // a step that teaches a module of the lesson marks it (LESSON_V2.md: the world marks what it teaches on the way)
  if (Number.isInteger(s.module)) plugs.onModule(s.module);
  hud();
  const lastStep = G.step === steps().length - 1;
  if (s.auto) return later(() => G.tk === tk && showMap(), quiet ? 300 : 1500);
  $('wstars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('wtitle').innerHTML = s.key ? `Clé gagnée : ${tex(s.key.name)}` : `${tex(s.name)} : réussi`;
  $('wkey').style.display = s.key ? '' : 'none';
  if (s.key) $('wrule').innerHTML = ruleHtml(s.key.rule);
  $('wbet').innerHTML = !s.bet
    ? tex(s.bravo || '')
    : betOk
      ? `Ton pari « ${tex(s.bet.o[G.bet])} » était le bon : 💎 gemme gagnée.`
      : `Ton pari : « ${tex(s.bet.o[G.bet])} ». ${word('betShown', 'Le plateau a montré')} «${tex(s.bet.o[s.bet.a])} ».`;
  // a step with a lesson window: the card leads to it, and the window leads on
  G.lessonDue = s.lesson ? s.id : null;
  $('wnext').textContent = s.lesson
    ? 'Voir la leçon ▶'
    : lastStep
      ? word('back', 'Retour au chantier ▶')
      : 'Continuer ▶';
  SFX.win();
  later(() => G.tk === tk && $('win').classList.add('show'), quiet ? 200 : 1400);
}

/** A best score of the step (the arcade's), kept in the save's `yard` part. Returns the best so far. */
export function bestScore(score) {
  if (G.mode !== 'yard') return score;
  const id = cur().id;
  const best = Math.max(G.save.best?.[id] ?? 0, score);
  if (best !== (G.save.best?.[id] ?? 0)) {
    G.save.best = { ...(G.save.best ?? {}), [id]: best };
    store();
  }
  return best;
}
/** The best score of the step so far (0 when none). */
export const bestOf = () => (G.mode === 'yard' ? (G.save.best?.[cur().id] ?? 0) : 0);

// ————————————————————————— the screen —————————————————————————
/**
 * THE LAYOUT (GAME_WORLD.md « The slab yard » › layout): ONE design of 1366×768 — the top bar; the board, as large as
 * the window allows; Zéro and the step's card beside it; the written line and the buttons under it. A larger window
 * scales the whole design up (`fitApp`), a fullscreen too; nothing ever scrolls. The board's SVG keeps its 960×560
 * drawing frame, centred, and its viewBox takes the board's shape (`fitStage`), so the drawing fills the board.
 */
const DESIGN = { w: 1366, h: 768 };
const FRAME = { w: 960, h: 560 };
/** What the game's HUD takes of the screen, in the design's pixels: the bar and the sign above, Zéro and the buttons below. */
const SAFE = { top: 124, bottom: 108 };
function fitApp() {
  const app = ui?.root.querySelector('.app');
  if (!app) return;
  const W = ui.root.clientWidth,
    H = ui.root.clientHeight;
  if (!W || !H) return;
  const s = Math.min(W / DESIGN.w, H / DESIGN.h);
  app.style.transform = `translate(${Math.round((W - DESIGN.w * s) / 2)}px,${Math.round((H - DESIGN.h * s) / 2)}px) scale(${s})`;
  // how far the window runs past the design on each side, in the design's pixels: what bleeds (the run) reaches the edge
  app.style.setProperty('--bx', `${Math.max(0, (W / s - DESIGN.w) / 2).toFixed(1)}px`);
  app.style.setProperty('--by', `${Math.max(0, (H / s - DESIGN.h) / 2).toFixed(1)}px`);
}
function fitStage() {
  const board = ui?.root.querySelector('#board');
  if (!board || !ui.svg) return;
  const W = board.clientWidth,
    H = board.clientHeight;
  if (!W || !H) return;
  const v = G?.cam ?? { x: 0, y: 0, w: FRAME.w, h: FRAME.h };
  // in the game the board IS the screen: the drawing keeps clear of the HUD and the sign above, of Zéro and the
  // buttons below (SAFE), unless a round frames itself otherwise
  const game = G?.mode === 'yard';
  const pad = v.pad ?? (game ? 28 : 16);
  const top = v.top ?? (game ? SAFE.top : 0),
    bottom = v.bottom ?? (game ? SAFE.bottom : 0);
  const Wa = W * (1 - (v.free ?? 0)) - 2 * pad,
    Ha = H - top - bottom - 2 * pad;
  const sc = v.cover ? Math.max(Wa / v.w, Ha / v.h) : Math.min(Wa / v.w, Ha / v.h, v.max ?? 2.4);
  const ox = pad + (Wa - v.w * sc) / 2,
    oy = top + pad + (Ha - v.h * sc) / 2;
  const vb = [v.x - ox / sc, v.y - oy / sc, W / sc, H / sc];
  ui.svg.setAttribute('viewBox', vb.map((n) => Math.round(n * 10) / 10).join(' '));
}
/**
 * THE CAMERA OF THE BOARD: a round says which part of its drawing must be seen — `view(x, y, w, h, opts)` in the
 * drawing's units — and the board's viewBox frames it as LARGE as the board allows (the manipulation is the main part of
 * the screen). opts: free (the right fraction of the board an HTML panel covers), top / bottom (px kept free), pad,
 * cover (fill the board, cropping — a story's picture), max (the largest zoom, 2.4). A round that says nothing is
 * framed on what it drew (its bounding box, at most ×1.6). The pointer follows (drag reads the drawing's units).
 */
/** A round whose HTML panel covers the right fraction `f` of the board: its drawing is framed in what is left. */
export const keepFree = (f) => {
  if (G) G.free = f;
};
export function view(x, y, w, h, opts = {}) {
  if (!G) return;
  G.cam = { x, y, w, h, ...opts };
  fitStage();
}
function autoView() {
  if (!G || G.cam || !ui?.stage?.getBBox) return;
  let b = null;
  try {
    b = ui.stage.getBBox();
  } catch {
    return;
  }
  if (!b || b.width < 10 || b.height < 10) return;
  G.cam = { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: b.height + 24, max: 1.6, auto: true, free: G.free ?? 0 };
  fitStage();
}
const DEFS = `<defs><pattern id="sy-neg" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#e0524f"/><rect width="5" height="12" fill="#a82c2a"/></pattern>
  <filter id="sy-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="2.4" flood-color="#0b1020" flood-opacity=".38"/></filter>
  <filter id="sy-inset" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#0b1020" flood-opacity=".18"/></filter>
  <pattern id="sy-bench" width="60" height="34" patternUnits="userSpaceOnUse"><rect width="60" height="34" fill="var(--bench)"/><path d="M0 33.5H60M30 0V34" stroke="var(--benchLine)" stroke-width="2"/></pattern>
  <pattern id="sy-yard" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="var(--yard)"/><path d="M0 .5H40M.5 0V40" stroke="var(--yardLine)" stroke-width="1.5"/></pattern></defs>`;
const BOARD = `<div class="board" id="board">
      <svg id="svg" viewBox="0 0 960 560" role="img" aria-label="Le plateau">${DEFS}
        <g id="stage"></g><g id="fx"></g><g id="hint" pointer-events="none"></g>
      </svg>
      <div id="html"></div>
      <div class="toast" id="toast" role="status"></div>`;
const ZERO_SVG = `<svg viewBox="0 0 84 104" width="40" height="50" aria-hidden="true">
  <line x1="42" y1="5" x2="42" y2="18" stroke="#1c2540" stroke-width="3"/><circle cx="42" cy="6" r="5" fill="#ffd34d"/>
  <g id="zhead"><rect x="16" y="16" width="52" height="32" rx="14" fill="#f3f6fb" stroke="#1c2540" stroke-width="3"/>
  <rect x="22" y="22" width="40" height="20" rx="8" fill="#1c2540"/>
  <rect class="eye" x="29" y="27" width="8" height="10" rx="4" fill="#7dfcff"/><rect class="eye" x="47" y="27" width="8" height="10" rx="4" fill="#7dfcff"/></g>
  <ellipse cx="42" cy="72" rx="28" ry="25" fill="#f3f6fb" stroke="#1c2540" stroke-width="3"/>
  <path d="M15 82h54" stroke="#19b6c9" stroke-width="6" stroke-linecap="round"/>
  <rect id="zscreen" x="25" y="56" width="34" height="24" rx="5" fill="#06202b"/>
  <text id="zchest" x="42" y="77" font-size="24" font-weight="800" text-anchor="middle" style="fill:#7dfcff">?</text>
  <ellipse cx="42" cy="101" rx="12" ry="3" fill="#19b6c9" opacity=".7"/></svg>`;
// the fullscreen toggle's two pictures (the 3D worlds' `Maximize2` / `Minimize2`, lucide's paths)
const ICON = (d) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const MAXI = ICON('<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>');
const MINI = ICON('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>');

/** THE YARD, drawn once behind everything (the design's 1366×768): the sky, the sun, the town, two cranes, the ground. */
const crane = (x, top, arm, dir = 1) =>
  `<g stroke="var(--crane)" stroke-width="5" fill="none" stroke-linecap="round"><path d="M${x} 612V${top}M${x - 16} 612V${top}"/>` +
  Array.from(
    { length: Math.floor((612 - top) / 40) },
    (_, k) => `<path d="M${x - 16} ${top + k * 40}L${x} ${top + k * 40 + 40}" stroke-width="3"/>`,
  ).join('') +
  `<path d="M${x - 8 - dir * 70} ${top + 8}H${x - 8 + dir * arm}M${x - 8} ${top - 34}L${x - 8 + dir * arm} ${top + 8}M${x - 8} ${top - 34}L${x - 8 - dir * 70} ${top + 8}" stroke-width="4"/>` +
  `<path d="M${x - 8 + dir * (arm - 60)} ${top + 8}v120" stroke-width="2"/></g>` +
  `<rect x="${x - 8 + dir * (arm - 60) - 9}" y="${top + 128}" width="18" height="14" rx="3" fill="var(--crane)"/>` +
  `<rect x="${x - 8 - dir * 70 - (dir > 0 ? 26 : 0)}" y="${top + 8}" width="26" height="22" fill="var(--crane)"/>`;
const pile = (x, rows) =>
  rows
    .map(
      ([w, fill], k) =>
        `<rect x="${x + (k % 2) * 8}" y="${598 - (k + 1) * 14}" width="${w}" height="12" rx="4" fill="${fill}" opacity=".85"/>`,
    )
    .join('');
const SCENE = `<svg viewBox="0 0 1366 768" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="sy-skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient></defs>
  <rect x="-1400" y="-900" width="4166" height="1668" fill="url(#sy-skyg)"/>
  <circle cx="1040" cy="188" r="58" fill="var(--sun)"/>
  <g fill="var(--town)">${[
    [-640, 440, 130],
    [-470, 400, 150],
    [-280, 460, 110],
    [-130, 420, 120],
    [40, 430, 120],
    [190, 470, 90],
    [330, 400, 150],
    [520, 450, 110],
    [690, 380, 130],
    [860, 440, 100],
    [1010, 410, 140],
    [1190, 460, 120],
    [1350, 420, 130],
    [1520, 460, 110],
    [1670, 400, 150],
    [1860, 450, 120],
  ]
    .map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="${612 - y}"/>`)
    .join('')}</g>
  <g id="sy-build"></g>
  ${crane(150, 250, 250, 1)}${crane(1250, 210, 290, -1)}
  ${pile(36, [
    [92, 'var(--sq)'],
    [80, 'var(--strip)'],
    [96, 'var(--unit)'],
    [70, 'var(--strip)'],
  ])}${pile(1236, [
    [88, 'var(--strip)'],
    [96, 'var(--sq)'],
    [76, 'var(--unit)'],
  ])}
  <rect x="-1400" y="598" width="4166" height="1100" fill="var(--ground)"/><rect x="-1400" y="598" width="4166" height="8" fill="var(--groundEdge)"/>
  <path d="M-1400 700H2766" stroke="var(--groundEdge)" stroke-width="4" stroke-dasharray="34 26" opacity=".6"/></svg>`;

/**
 * THE GAME'S SCREEN (owner, 2026-12-01: « from the beginning to the end like this game in full screen like the 3d world
 * game — all the elements are inside the game »): ONE scene, the yard, fills the screen; the board lies over it and is
 * the whole screen (a round's slabs sit on a workbench in the yard, `.app[data-view='play']`); the bar, the hanging sign
 * (the written line), Zéro with his speech bubble and the game's buttons are drawn OVER the scene, never around it.
 */
const yardMarkup = ({ demo, preview, scene }) => `<div class="app game" data-view="map">
  <div class="scene">${scene ?? SCENE}</div>
  ${BOARD}
      <div class="over" id="bet"><div class="betcard"><div class="bethead"><span class="bgem">💎</span><b>Ton pari</b></div><div class="bshow" id="bshow"></div><h3 id="bq"></h3><div class="bopts" id="bopts"></div><p id="bnote"></p></div></div>
      <div class="over" id="win" data-sy-win><div>
        <div class="stars" id="wstars"></div><h3 id="wtitle"></h3>
        <div id="wkey"><p>Nouvelle règle dans ton trousseau :</p><div class="rule" id="wrule"></div></div><p id="wbet"></p>
        <div class="row"><button class="big" id="wnext" data-sy-wnext>Continuer ▶</button></div>
      </div></div>
      <div class="over" id="les" data-sy-lesson><div class="lesson" id="lesbox"></div></div>
    </div>
  <div class="top">
    <button class="ghost" id="quit" data-sy-quit>✕ Quitter</button><button class="ghost" id="map" data-sy-map>☰ Carte</button>
    <h1 id="ltitle"></h1>${preview ? '<span class="preview" data-sy-preview>Aperçu du professeur : rien n’est enregistré</span>' : ''}<div class="pips" id="pips"></div>
    <div class="keys" id="keys"></div>
    <div class="hud"><span id="hcombo">×3</span><span id="hstars"></span><span id="hgems"></span><span class="st" id="mmoves" title="tes gestes"></span><span class="st" id="mmiss" title="les essais qui n’ont pas marché"></span></div>
    <button class="ghost" id="snd" data-sy-sound></button><button class="ghost" id="theme" data-sy-theme></button>
    <button class="ghost icon" id="full" data-sy-full aria-label="Plein écran" title="Plein écran">${MAXI}</button>
  </div>
  <div class="hang"><i></i><i></i><div id="line"></div></div>
  <div class="carte" id="carte" data-sy-carte></div>
  <div class="zero" id="zero">${ZERO_SVG}<div class="bubble"><b>ZÉRO</b><span id="say"></span></div></div>
  <div class="bottom${demo ? '' : ' no-demo'}">
    <button class="nav help" id="help" data-sy-help title="Un indice coûte un diamant">💡 Indice · 1 💎</button>
    <button class="nav" id="again" title="Recommencer la manche">↺ Recommencer</button>
    ${demo ? '<button class="nav demo" id="demo" data-sy-demo title="Pour la relecture : joue la solution de la manche">Démo ▸</button>' : '<span id="demo" hidden></span>'}
    <button class="nav next" id="next">Continuer ▶</button>
  </div></div>`;

const roundMarkup = () => `<div class="round">
  <div class="zero zero--strip" id="zero"><b>ZÉRO</b><span id="say"></span></div>
  ${BOARD}</div>
  <div id="line"></div></div>`;

function freshState(mode, extra) {
  return {
    mode,
    lesson: null,
    view: 'map',
    step: 0,
    round: 0,
    moves: 0,
    miss: 0,
    combo: 0,
    busy: false,
    bet: null,
    sound: true,
    tk: 0,
    solver: null,
    solving: false,
    starOverride: null,
    paper: false,
    replay: false,
    preview: false,
    tried: new Set(),
    unlocked: new Set(),
    toastT: 0,
    hintT: 0,
    onLeave: null,
    save: { stars: {}, gems: {}, best: {}, wallet: 0, slips: [] },
    help: null,
    ...extra,
  };
}

function open(host, markup, state, given) {
  if (G) disposeLive(); // ONE engine at a time: a mount takes the place of the one before it
  res = createResources(window);
  G = state;
  plugs = given;
  host.classList.add('sy-root');
  host.innerHTML = markup;
  ui = {
    root: host,
    svg: host.querySelector('#svg'),
    stage: host.querySelector('#stage'),
    fx: host.querySelector('#fx'),
    hintG: host.querySelector('#hint'),
    htmlL: host.querySelector('#html'),
  };
  host.querySelector('#board').addEventListener('pointerdown', clearHint, true);
  G.cam = null;
  // the board's shape changes with the window, the fullscreen, a round that takes the whole width
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      fitApp();
      fitStage();
    });
    ro.observe(host);
    ro.observe(host.querySelector('#board'));
    res.onDispose(() => ro.disconnect());
  }
  fitApp();
  fitStage();
  const mine = res;
  return () => {
    if (res === mine) disposeLive();
    else mine.dispose();
  };
}

function disposeLive() {
  if (!res) return;
  try {
    G.tk++;
    G.onLeave?.();
    ui.root.getAnimations?.({ subtree: true }).forEach((a) => a.cancel());
  } catch {
    /* the board is already gone */
  }
  res.dispose();
  ui.root.innerHTML = '';
  ui.root.classList.remove('sy-root', 'sy-root--round', 'sy-root--quiet');
  G = null;
  ui = null;
  res = null;
  plugs = null;
  ac = null;
}

const NOOP = () => {};
/** The engine's resources (timers, frames, listeners) for a round that runs its own loop (`arcade.js`). */
export const resources = () => res;

/**
 * Mounts a lesson's yard into `host` and opens its map. opts:
 *   save        the platform's save (`readSave`), or null      sound, theme ('light' | 'dark')
 *   preview     a teacher's preview (nothing counts)          demo   the « Démo ▸ » button (development, preview)
 *   unlockedKeys  keys his completed modules prove (shown as owned)
 *   onSave(save) onModule(n) onEvidence(context, ev) onSound(on) onTheme(theme) onExit() onNext(path)
 * Returns { dispose }.
 */
export function mountYard(host, lesson, opts = {}) {
  const given = {
    onSave: opts.onSave ?? NOOP,
    onModule: opts.onModule ?? NOOP,
    onEvidence: opts.onEvidence ?? NOOP,
    onSound: opts.onSound ?? NOOP,
    onTheme: opts.onTheme ?? NOOP,
    onExit: opts.onExit ?? NOOP,
    onNext: opts.onNext ?? NOOP,
  };
  const state = freshState('yard', {
    lesson,
    sound: opts.sound !== false,
    preview: Boolean(opts.preview),
    unlocked: new Set(opts.unlockedKeys ?? []),
    save: fromSave(opts.save, lesson.yard.steps),
    keysEver: opts.save?.v === 1 ? keysEverOf(opts.save, lesson.yard.steps) : [],
  });
  // A SKIN (`lesson.yard.skin`: { id, scene, build, words }) dresses the same engine as another place — unit 4's vault
  const skin = lesson.yard.skin ?? null;
  const dispose = open(
    host,
    yardMarkup({ demo: Boolean(opts.demo), preview: Boolean(opts.preview), scene: skin?.scene }),
    state,
    given,
  );
  if (skin?.id) host.dataset.skin = skin.id;
  else delete host.dataset.skin;
  let theme = opts.theme === 'dark' ? 'dark' : 'light';
  host.dataset.theme = theme;
  const soundLabel = () => ($('snd').textContent = `Son : ${G.sound ? 'oui' : 'non'}`);
  const themeLabel = () => ($('theme').textContent = theme === 'dark' ? 'Clair' : 'Sombre');
  soundLabel();
  themeLabel();
  $('quit').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch?.(() => {});
    plugs.onExit();
  };
  $('again').onclick = () => G.view === 'play' && startRound(G.round);
  // a hint costs one diamond — only when the round had something to show
  $('help').onclick = () => {
    if (G.busy || G.view !== 'play' || !G.help || (G.save.wallet ?? 0) < 1) return;
    if (G.help() === false) return;
    G.save.wallet -= 1;
    store();
    SFX.flip();
    hud();
  };
  // a step is done: back on the road, where he walks to the next one
  const onward = () => {
    // a report asked for a key to be played again: that step comes next, not the road
    const i = G.thenStep;
    G.thenStep = null;
    if (Number.isInteger(i)) return startStep(i);
    showMap();
  };
  $('next').onclick = $('wnext').onclick = () => {
    const s = cur();
    if (!s?.lesson || G.lessonDue !== s.id) return onward();
    // THE LESSON WINDOW (owner, 2026-12-03: experience, then the window): what he has just lived, STATED
    G.lessonDue = null;
    $('win').classList.remove('show');
    $('lesbox').innerHTML = lessonHtml(s);
    $('les').dataset.syLesson = s.id;
    $('les').classList.add('show');
    SFX.flip();
    $('lesnext').onclick = () => {
      $('les').classList.remove('show');
      onward();
    };
  };
  $('map').onclick = openCarte;
  if (opts.demo)
    $('demo').onclick = async () => {
      if (G.busy || G.view !== 'play') return;
      if (G.solver) await runSolver();
      else done('Manche passée.', { quiet: true });
    };
  // THE MUSIC OF THE 3D WORLDS (owner, 2026-12-01): the same soft loop (`engine/audio.js › startMusic`), under the same
  // « Son » switch. A browser lets sound start only after a gesture: the first press or key starts it.
  music = new GameAudio();
  music.enabled = G.sound;
  const mine = music;
  const startMusic = () => {
    offP();
    offK();
    if (music !== mine) return;
    mine.unlock();
    mine.startMusic();
  };
  const offP = res.listen(window, 'pointerdown', startMusic);
  const offK = res.listen(window, 'keydown', startMusic);
  res.onDispose(() => {
    mine.dispose();
    if (music === mine) music = null;
  });
  $('snd').onclick = () => {
    G.sound = !G.sound;
    music?.setEnabled(G.sound);
    soundLabel();
    plugs.onSound(G.sound);
  };
  $('theme').onclick = () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    host.dataset.theme = theme;
    themeLabel();
    plugs.onTheme(theme);
  };
  // the fullscreen of the 3D worlds: the whole yard, scaled to the screen (fitApp)
  const fullLabel = () => {
    const on = document.fullscreenElement === host;
    const b = $('full');
    if (!b) return;
    b.innerHTML = on ? MINI : MAXI;
    b.setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Plein écran');
    b.title = b.getAttribute('aria-label');
  };
  $('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch?.(() => {});
    else host.requestFullscreen?.().catch?.(() => {});
  };
  res.listen(document, 'fullscreenchange', () => {
    fullLabel();
    fitApp();
    fitStage();
  });
  res.listen(window, 'resize', () => {
    fitApp();
    fitStage();
  });
  showMap();
  if (import.meta.env.DEV) {
    const g = G;
    window.__chantier = {
      G: g,
      startStep,
      startRound,
      showMap,
      solve: runSolver,
      reset: () => {
        g.save = { stars: {}, gems: {}, best: {}, wallet: 0, slips: [] };
        store();
        showMap();
      },
    };
    res.onDispose(() => {
      if (window.__chantier?.G === g) delete window.__chantier;
    });
  }
  return { dispose };
}

/**
 * Mounts ONE round into `host` (a sheet over another flat world: the island, the gallery…): the board, Zéro's line above it, the written line below — no map,
 * no save, no evidence. `onDone({ moves, miss, msg })` when the round is solved. `onSay(text, mood)`: what Zéro says
 * goes to the page instead (a sentence with its `$…$`; mood '' · 'sad' · 'ok') and his strip is not drawn — the board
 * gets its height. Returns { dispose, solve, setTheme, setSound } (the theme and the sound are live).
 */
export function mountRound(
  host,
  roundFn,
  {
    onDone,
    onSay,
    sound = true,
    theme = 'light',
    onEvidence = null,
    evidenceKey = '',
    tried,
    replay = false,
    preview = false,
  } = {},
) {
  const state = freshState('round', { roundFn, view: 'play', sound, evidenceKey, replay, preview });
  if (tried) state.tried = tried;
  const dispose = open(host, roundMarkup(), state, { onDone, onSay, onEvidence });
  const setTheme = (t) => (host.dataset.theme = t === 'dark' ? 'dark' : 'light');
  setTheme(theme);
  host.classList.add('sy-root--round');
  host.classList.toggle('sy-root--quiet', Boolean(onSay));
  fitStage();
  startRound(0);
  return {
    dispose,
    solve: runSolver,
    setTheme,
    setSound: (on) => {
      if (G === state) G.sound = Boolean(on);
    },
  };
}
