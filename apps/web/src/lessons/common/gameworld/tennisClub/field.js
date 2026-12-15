/**
 * « Le club de tennis » — the world's PROGRAMMES, what the ball machine and the scoreboard do with them, and the
 * DRAWINGS (inline SVG strings, PURE: no DOM, no clock; chance only from an injected `rand`). A programme is the kit's
 * tree of blocks (`kit2d/gestures/code/ast.js`), drawn by `code/blocks.js` and run by the kit's interpreter
 * (`code/interp.js`: « répéter jusqu'à » tested BEFORE each turn, as in Scratch). The meaning of this world's blocks is
 * its OPS: a ball machine with a counted BASKET (an empty basket coughs a puff of air, or stops the machine), balls
 * thrown at a speed or towards an aim x, Malik's returns, the backhand / forehand of a simulated opponent, the
 * scoreboard's points. Design: docs/reports/DESIGN_2D_BOUCLES_ET_CONDITIONS.md. One viewBox for every place: W × H.
 *   le court n° 4          the court from above along the scene (23,77 m × 10,97 m, 24 px a metre), the code below;
 *   la halle couverte      the court's WIDTH across the scene (60 px a metre), the doubles alleys; the scoreboard;
 *   le tableau du tournoi  a small court (backhand / forehand), the programme, the bar of the frequency;
 *   l'atelier du réparateur the machine and its basket, the programme, the TRACE table (8 lines seen).
 * Variables are set by the world's « mettre » / « ajouter » (`put`, `add`): kept to 9 decimals, so −2,8 + 4 × 1,4 is 2,8.
 */
import { SPECS } from '../kit2d/gestures/code/ast';
import { layout, layoutList, place, slotsOf, svgOf } from '../kit2d/gestures/code/blocks';
import { createInterp } from '../kit2d/gestures/code/interp';
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const BALL = '#d7e84a';
const RED = '#e0405e';

/** A number kept to 9 decimals. */
const round9 = (x) => Math.round(x * 1e9) / 1e9;
const n1 = (x) => Math.round(x * 10) / 10;
/** A number as a sentence writes it (« −2,8 »). */
export const his = (v) => fr(round9(v), 3);
/** A number in KaTeX (`-2{,}8`). */
export const texN = (v) =>
  his(v)
    .replace('−', '-')
    .replace(',', '{,}')
    .replace(/[\s  ]/g, '\\,');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ─────────────────────────────── the blocks ───────────────────────────────

const N = (arg, kind = 'num') => ({ arg, kind });
/** The palette: Scratch 3's French words, and the machine's own blocks (the brand blue « mouvement » family). */
const TS = {
  ...SPECS,
  put: { cat: 'variables', shape: 'stack', words: ['mettre', N(0, 'menu'), 'à', N(1)] },
  add: { cat: 'variables', shape: 'stack', words: ['ajouter', N(1), 'à', N(0, 'menu')] },
  launch: { cat: 'motion', shape: 'stack', words: ['lancer une balle'] },
  launchN: { cat: 'motion', shape: 'stack', words: ['lancer', N(0), 'balles'] },
  launchAt: { cat: 'motion', shape: 'stack', words: ['lancer à vitesse', N(0)] },
  aim: { cat: 'motion', shape: 'stack', words: ['lancer vers x'] },
  backhand: { cat: 'motion', shape: 'stack', words: ['lancer au revers'] },
  forehand: { cat: 'motion', shape: 'stack', words: ['lancer au coup droit'] },
  point: { cat: 'motion', shape: 'stack', words: ['Hélène gagne le point'] },
  '≤': { cat: 'operators', shape: 'boolean', words: [N(0), '≤', N(1)] },
};
export const V = (name) => ({ var: name });
export const PUT = (name, v) => ({ op: 'put', args: [name, v] });
export const ADD = (name, d) => ({ op: 'add', args: [name, d] });
export const CMP = (op, a, b) => ({ op, args: [a, b] });
export const UNTIL = (cond, body) => ({ op: 'until', args: [cond], body });
export const REP = (n, body) => ({ op: 'repeat', args: [n], body });
export const IF = (cond, body) => ({ op: 'if', args: [cond], body });
export const IFE = (cond, body, other) => ({ op: 'ifElse', args: [cond], body, else: other });
export const RAND = (a, b) => ({ op: 'random', args: [a, b] });
const LAUNCH = { op: 'launch' };
const LAUNCHN = (n) => ({ op: 'launchN', args: [n] });
const LAUNCHAT = (v) => ({ op: 'launchAt', args: [v] });
export const AIM = { op: 'aim' };
export const BACK = { op: 'backhand' };
export const FORE = { op: 'forehand' };
export const POINT = { op: 'point' };

// ─────────────────────────────── the machine ───────────────────────────────

/** Malik's returns: the k-th ball (1-based) comes back in, except the 2nd, 5th, 8th… (in, out, in, in, out, in…). */
const goodReturn = (k) => k % 3 !== 2;

/**
 * THE MACHINE runs `script` (PURE). o: { basket (balls in it, default 200), stopEmpty (an empty basket stops the
 * machine instead of coughing), count (a variable the machine adds 1 to at each ball: « balles »), returns (Malik
 * returns the balls: « bons retours » counted), rand, maxTurns, maxSteps, vars (at the start) }.
 * → { steps, state, stopped, error, shots, cough, turns } — `shots`: [{ k, speed?, x?, side?, good?, empty? }]
 * (kept to the first 120; a simulation counts in `state.rev` / `state.fore`), `turns`: the turns of the first
 * « jusqu'à » or « répéter » at the top that ran.
 */
export function machine(script, o = {}) {
  const ops = {};
  const ip = createInterp({ ops, rand: o.rand, maxTurns: o.maxTurns ?? 50, maxSteps: o.maxSteps ?? 6000 });
  const shot = (s, info, extra = {}) => {
    const n = s.n + 1;
    const vars = { ...s.vars };
    if (o.count) vars[o.count] = (vars[o.count] ?? 0) + 1;
    let good = undefined;
    if (o.returns) {
      good = goodReturn(n);
      if (good) vars['bons retours'] = (vars['bons retours'] ?? 0) + 1;
    }
    const sh = { k: n, ...extra, ...(o.returns ? { good } : {}) };
    return { ...s, n, vars, basket: s.basket - 1, shots: s.shots.length < 120 ? [...s.shots, sh] : s.shots };
  };
  const empty = (s) => {
    if (o.stopEmpty) throw new ip.Stop('stop');
    return { ...s, cough: s.cough + 1, shots: [...s.shots, { k: s.n + 1, empty: true }] };
  };
  Object.assign(ops, {
    put: (s, [name, v]) => ({ ...s, vars: { ...s.vars, [name]: round9(v) } }),
    add: (s, [name, d]) => ({ ...s, vars: { ...s.vars, [name]: round9((s.vars[name] ?? 0) + d) } }),
    launch: (s) => (s.basket > 0 ? shot(s) : empty(s)),
    launchN: (s, [n]) => {
      if (s.basket < n) return empty(s);
      let t = s;
      for (let i = 0; i < n; i += 1) t = shot(t);
      return t;
    },
    launchAt: (s, [v]) => (s.basket > 0 ? shot(s, null, { speed: v }) : empty(s)),
    aim: (s) => (s.basket > 0 ? shot(s, null, { x: s.vars.x ?? 0 }) : empty(s)),
    backhand: (s) => ({ ...s, n: s.n + 1, rev: s.rev + 1, last: 'rev' }),
    forehand: (s) => ({ ...s, n: s.n + 1, fore: s.fore + 1, last: 'fore' }),
    point: (s) => ({ ...s, points: s.points + 1 }),
    '≤': (s, [a, b]) => a <= b + 1e-9,
  });
  const state0 = {
    vars: { ...(o.vars ?? {}) },
    basket: o.basket ?? 200,
    n: 0,
    shots: [],
    cough: 0,
    rev: 0,
    fore: 0,
    points: 0,
    last: null,
  };
  const t = ip.trace(script, state0);
  const top = t.steps.filter((s) => s.control && s.path.length === 1 && ['until', 'repeat'].includes(s.block.op));
  const turnsRun = top.length ? Math.max(...top.map((s) => s.loops.at(-1).i)) : 0;
  // a « jusqu'à » counts its tests: the turns that RAN are the tests that said « not yet »
  const until = t.steps.filter((s) => s.control && s.block.op === 'until' && s.path.length === 1);
  const turns = until.length ? until.filter((s) => !s.test).length : turnsRun;
  return { ...t, shots: t.state.shots, cough: t.state.cough, turns };
}

/** The values a variable takes, one after the other: after each « mettre » or « ajouter » to it. PURE. */
export function valuesOf(run, name) {
  return run.steps
    .filter((s) => (s.block.op === 'put' || s.block.op === 'add') && s.block.args?.[0] === name)
    .map((s) => s.state.vars[name]);
}

/** One line per turn of the top « jusqu'à »: the turn, the variable, the condition, what the machine did. PURE. */
export function traceRows(run, name) {
  const rows = [];
  for (const s of run.steps) {
    if (s.control && s.block.op === 'until' && s.path.length === 1)
      rows.push({ turn: s.loops.at(-1).i, v: s.state.vars?.[name] ?? 0, test: s.test, act: s.test ? 'fin' : '' });
    else if (rows.length && ['launch', 'launchN', 'launchAt', 'aim'].includes(s.block.op))
      rows.at(-1).act = s.state.shots.at(-1)?.empty ? 'toux' : 'lancer';
  }
  if (run.stopped === 'stop' && rows.length && !rows.at(-1).act) rows.at(-1).act = 'panier vide';
  return rows;
}

// ─────────────────────────────── the programmes ───────────────────────────────

/** The opening question: 0, 2, …, 26, 28, never 27; the basket of 58 empties, the 30th turn finds it empty. */
export const HOOK = { basket: 58, target: 27, step: 2, fixed: 26 };
export const hookProg = (cmp = '=', L = HOOK.target) => [
  PUT('balles', 0),
  UNTIL(CMP(cmp, V('balles'), L), [LAUNCHN(HOOK.step), ADD('balles', HOOK.step)]),
];

/** Place 1, goal 1: Hélène's old programme, and « jusqu'à bons retours = n ». */
export const OLD10 = [REP(10, [LAUNCH])];
export const returnsProg = (cond) => [UNTIL(cond, [LAUNCH])];
export const returnsRun = (cond) => machine(cond ? returnsProg(cond) : OLD10, { basket: 60, returns: true });

export const rampProg = (a, d, cond) => [PUT('vitesse', a), UNTIL(cond, [LAUNCHAT(V('vitesse')), ADD('vitesse', d)])];
export const rampRun = (a, d, cond) => machine(rampProg(a, d, cond), { basket: 80 });
export const speedsOf = (run) => run.shots.filter((s) => !s.empty).map((s) => s.speed);

/** Place 2: the sweep « mettre x à −2,8 ; répéter jusqu'à balles = 12 [répéter 2 fois [lancer vers x] ; ajouter 1,4 à x] ». */
export const SWEEP = { from: -2.8, step: 1.4, balls: 12, per: 2, max: 2.8 };
const SINGLES = 8.23;
const DOUBLES = 10.97;
export const sweepBase = (s = SWEEP) => [
  PUT('x', s.from),
  UNTIL(CMP('=', V('balles'), s.balls), [REP(s.per, [AIM]), ADD('x', s.step)]),
];
export const sweepSi = (s = SWEEP) => IF(CMP('>', V('x'), s.max), [PUT('x', s.from)]);
export const sweepRun = (script, balls = SWEEP.balls) =>
  machine(script, { basket: balls + 4, count: 'balles', maxTurns: 50 });
export const aimsOf = (run) => run.shots.filter((s) => !s.empty).map((s) => s.x);
/** Inside the singles court (half width 4,115 m)? */
export const inSingles = (x) => Math.abs(x) <= SINGLES / 2 + 1e-9;

/** Place 2: the scoreboard — « si score < 30 alors ajouter 15 à score sinon ajouter 10 à score ». */
export const RULE = (yes, no, cmp = '<') => IFE(CMP(cmp, V('score'), 30), yes, no);
export const A15 = ADD('score', 15);
export const A10 = ADD('score', 10);
export const boardProg = (yes, no, points = 4, cmp = '<') => [
  PUT('score', 0),
  REP(points, [POINT, RULE(yes, no, cmp)]),
];
/** The scores the board shows, one after the other (0 first). */
export const scoresOf = (run) => valuesOf(run, 'score');
export const boardRun = (script) => machine(script, { maxTurns: 50, maxSteps: 4000 });
/** The games the board wrote « Jeu » (each time the score reached 50). */
export const gamesOf = (run) => scoresOf(run).filter((v) => v === 50).length;

/** Place 3: the simulation « si nombre aléatoire entre 1 et m ≤ k alors [revers] sinon [coup droit] ». */
export const SIM = { m: 5, k: 2, real: 65, realRev: 26, batches: [65, 850, 8500] };
export const simCond = (m = SIM.m, cmp = '≤', k = SIM.k) => CMP(cmp, RAND(1, m), k);
/** The counter placed: where « mettre revers à 0 » is (`before` the loop, `in` it, `none`) and « ajouter 1 » (`si`, `sinon`, `loop`, `none`). */
export function simProg(N, { reset = 'before', add = 'si', cond = simCond() } = {}) {
  const ADD1 = ADD('revers', 1);
  const RESET = PUT('revers', 0);
  const yes = [BACK, ...(add === 'si' ? [ADD1] : [])];
  const no = [FORE, ...(add === 'sinon' ? [ADD1] : [])];
  const body = [...(reset === 'in' ? [RESET] : []), IFE(cond, yes, no), ...(add === 'loop' ? [ADD1] : [])];
  return [...(reset === 'before' ? [RESET] : []), REP(N, body)];
}
export const simRun = (script, rand, vars = {}) => machine(script, { rand, vars, maxSteps: 60000 });
/** The probability of « nombre aléatoire entre 1 et m ⊙ k » (counted on 1 … m). PURE. */
export function probOf(m, cmp, k) {
  let n = 0;
  for (let v = 1; v <= m; v += 1)
    if (cmp === '≤' ? v <= k : cmp === '<' ? v < k : cmp === '=' ? v === k : v > k) n += 1;
  return n / m;
}
/** An estimate is « about right » within 15 % of the expected count. */
export const aboutRight = (v, about) => Math.abs(v - about) <= 0.15 * about + 1e-9;

/** Place 4: the count-down « mettre b à 65 ; répéter jusqu'à b < 0 [lancer une balle ; ajouter −1 à b] ». */
export const BENCH = { basket: 65, start: 65, cmp: '<', L: 0 };
export const downProg = (start, cmp, L, d = -1) => [PUT('b', start), UNTIL(CMP(cmp, V('b'), L), [LAUNCH, ADD('b', d)])];
export const downRun = (start, cmp, L, basket = BENCH.basket, d = -1) =>
  machine(downProg(start, cmp, L, d), { basket, maxTurns: 80, maxSteps: 2000 });
/** The « jeux » counter: inside the point loop (12) or after it (3). */
export const jeuxProg = (at = 'inside') => {
  const rule = [POINT, RULE([A15], [A10]), ...(at === 'inside' ? [ADD('jeux', 1)] : [])];
  return [
    PUT('jeux', 0),
    REP(3, [PUT('score', 0), UNTIL(CMP('=', V('score'), 50), rule), ...(at === 'after' ? [ADD('jeux', 1)] : [])]),
  ];
};
/** The trap: « jusqu'à balles = 22 », balls thrown 2 or 3 at a time, a basket of 66. */
const JUMP = { target: 22, basket: 66 };
export const jumpProg = (per) => [
  PUT('balles', 0),
  UNTIL(CMP('=', V('balles'), JUMP.target), [LAUNCHN(per), ADD('balles', per)]),
];
export const jumpRun = (per) => machine(jumpProg(per), { basket: JUMP.basket, stopEmpty: true, maxTurns: 80 });

// ─────────────────────────────── drawing the blocks ───────────────────────────────

/** A script drawn at (x, y): `o.attrs(path, node)` marks what the hand takes. → { svg, laid }. */
export function scriptSvg(list, x, y, o = {}) {
  const laid = place(layoutList(list, TS, { font: o.font ?? 15 }), x, y);
  return { svg: svgOf(laid, { slotText: bigInSlot, ...o }), laid };
}
/** In a block's slot: a number of four digits or more grouped by thousands (« 8 500 »), else the code verbs' own writing. */
const bigInSlot = (path, i, v) => (typeof v === 'number' && Math.abs(v) >= 1000 ? his(v) : undefined);
/** The whole width of a laid script: its widest block, a block inside a mouth included (the code verbs count the heads). */
export function widthOf(laid) {
  const right = (l) => Math.max(l.x, ...l.nodes.map((n) => Math.max(n.x + n.w, ...n.mouths.map((m) => right(m.laid)))));
  return right(laid) - laid.x;
}
/** ONE block drawn with its CENTRE at (cx, cy). → { svg, laid, w, h }. */
export function blockAt(block, cx, cy, o = {}) {
  const l = layout(block, TS, { font: o.font ?? 15 });
  const laid = place(l, n1(cx - l.w / 2), n1(cy - l.h / 2));
  return { svg: svgOf(laid, { slotText: bigInSlot, ...o }), laid, w: l.w, h: l.h };
}
/** The condition's slot of the first « jusqu'à » (or « si ») of a laid script: { box, centre, filled }. */
export const slotOf = (laid, op = 'until') => {
  const i = laid.nodes.findIndex((n) => n.block.op === op);
  if (i < 0) return null;
  return slotsOf(laid).find((s) => s.path.length === 1 && s.path[0] === i && s.kind === 'bool') ?? null;
};

/** A label at (x, y). */
export const text = (x, y, s, cls = 'tc-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}">${esc(s)}</text>`;

/** A variable's orange readout « vitesse : 86 ». */
export const readout = (x, y, name, v, w = 170) =>
  `<g class="tc-readout" data-tc-readout="${esc(name)}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="#ff8c1a" stroke="#c96a0b" stroke-width="1.5"/>${text(x + w / 2, y + 23, `${name} : ${v === null || v === undefined ? '—' : his(v)}`, 'tc-readtxt')}</g>`;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1, the club's tablet in his hands. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-tc-zero><g class="tc-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M6 26q2 -22 24 -22q22 0 24 22z" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>
      <path d="M4 26h52" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>
      <rect x="12" y="31" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#e9edf7" stroke="${INK}" stroke-width="3.5"/>
      <rect x="14" y="66" width="32" height="24" rx="4" fill="#2b2f3a" stroke="${INK}" stroke-width="2"/><rect x="17" y="69" width="26" height="18" rx="2" fill="#9fc0ff"/>
      <path d="M6 74q-2 10 8 4M54 74q2 10 -8 4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const personSvg = (
  x,
  y,
  { name = '', top = '#5b74b5', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, racket = false } = {},
) =>
  `<g transform="translate(${x} ${y})" data-tc-person="${esc(name)}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#f4f6fb" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${racket ? `<path d="M36 -58l14 -26" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="56" cy="-98" rx="13" ry="17" fill="#ffffff" stroke="${INK}" stroke-width="4"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="tc-name">${esc(name)}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  Hélène: { top: '#2f8f6b', hair: '#6b4a2e', skin: '#e2a98a' },
  'M. Benali': { top: '#7a5bb5', hair: '#2a2420', skin: '#c99672' },
  Malik: { top: '#e0663a', hair: '#1f1a1a', skin: '#a8714f', racket: true },
  Jeanne: { top: '#d94461', hair: '#c79a4a', skin: '#f0c6a4', racket: true },
  Yanis: { top: '#d9a21b', hair: '#3a2418', skin: '#d9a07c' },
};
export const who = (name, x, y, s = 0.8) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── the ball machine ───────────────────────────────

/** The ball machine seen from above-front at (x, y) (its feet), its basket's count written on it. */
export const machineSvg = (x, y, { basket = null, s = 1, puff = false, aim = 0 } = {}) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-tc-machine><g class="tc-machine">
    <rect x="-34" y="-46" width="68" height="40" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="3"/>
    <rect x="-28" y="-40" width="56" height="16" rx="6" fill="${BLUE}"/>
    <g transform="rotate(${aim} 0 -46)"><rect x="-9" y="-74" width="18" height="30" rx="6" fill="#dfe6f5" stroke="${INK}" stroke-width="3"/></g>
    <path d="M-30 -92h60l-8 -0" fill="none"/>
    <path d="M-26 -46l6 -30h40l6 30" fill="#f6f2d8" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="-8" cy="-60" r="6" fill="${BALL}" stroke="#9aa82a"/><circle cx="6" cy="-62" r="6" fill="${BALL}" stroke="#9aa82a"/><circle cx="-1" cy="-68" r="6" fill="${BALL}" stroke="#9aa82a"/>
    <circle cx="-22" cy="-4" r="7" fill="${INK}"/><circle cx="22" cy="-4" r="7" fill="${INK}"/>
    ${basket === null ? '' : `<rect x="-30" y="-118" width="60" height="24" rx="12" fill="#ffffff" stroke="${BLUE}" stroke-width="2"/><text x="0" y="-100" text-anchor="middle" class="tc-basket" data-tc-basket="${basket}">${basket}</text>`}
    ${puff ? `<g class="tc-puff"><circle cx="0" cy="-86" r="10" fill="#eef1f6"/><circle cx="-10" cy="-96" r="8" fill="#eef1f6"/><circle cx="10" cy="-98" r="7" fill="#eef1f6"/></g>` : ''}
  </g></g>`;

/** A ball at (x, y). */
export const ballSvg = (x, y, r = 7, cls = '') =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${BALL}" stroke="#9aa82a" stroke-width="1.5" class="tc-ball ${cls}"/>`;

// ─────────────────────────────── the court along the scene (place 1) ───────────────────────────────

/** The court from above, its length along x: 24 px a metre. */
export const LONG = { k: 24, x: 195, y: 72, L: 23.77, Wd: 10.97 };
const lx = (m) => n1(LONG.x + m * LONG.k);
const ly = (m) => n1(LONG.y + m * LONG.k);
export function longCourtSvg() {
  const { L, Wd } = LONG;
  const alley = (Wd - SINGLES) / 2;
  const net = L / 2;
  const sv = 6.4;
  return `<g class="tc-court"><rect x="${lx(-1.6)}" y="${ly(-0.9)}" width="${n1((L + 3.2) * LONG.k)}" height="${n1((Wd + 1.8) * LONG.k)}" rx="10" fill="#e6efe3"/>
    <rect x="${lx(0)}" y="${ly(0)}" width="${n1(L * LONG.k)}" height="${n1(Wd * LONG.k)}" fill="#dfe9fb"/>
    <g stroke="#ffffff" stroke-width="3" fill="none">
      <rect x="${lx(0)}" y="${ly(0)}" width="${n1(L * LONG.k)}" height="${n1(Wd * LONG.k)}"/>
      <line x1="${lx(0)}" y1="${ly(alley)}" x2="${lx(L)}" y2="${ly(alley)}"/><line x1="${lx(0)}" y1="${ly(Wd - alley)}" x2="${lx(L)}" y2="${ly(Wd - alley)}"/>
      <line x1="${lx(net - sv)}" y1="${ly(alley)}" x2="${lx(net - sv)}" y2="${ly(Wd - alley)}"/><line x1="${lx(net + sv)}" y1="${ly(alley)}" x2="${lx(net + sv)}" y2="${ly(Wd - alley)}"/>
      <line x1="${lx(net - sv)}" y1="${ly(Wd / 2)}" x2="${lx(net + sv)}" y2="${ly(Wd / 2)}"/>
    </g>
    <line x1="${lx(net)}" y1="${ly(-0.5)}" x2="${lx(net)}" y2="${ly(Wd + 0.5)}" stroke="${INK}" stroke-width="3" stroke-dasharray="2 3"/>
    <line x1="${lx(0)}" y1="${ly(Wd) + 16}" x2="${lx(L)}" y2="${ly(Wd) + 16}" stroke="#8fa3cf" stroke-width="1.5"/>
    <text x="${lx(L / 2)}" y="${ly(Wd) + 30}" text-anchor="middle" class="tc-caption tc-caption--small">23,77 m</text></g>`;
}
/** Where a ball thrown at `speed` km/h lands (metres from the machine's baseline): past the net, faster is deeper. */
const landDepth = (speed) => round9(Math.min(LONG.L - 0.5, 12.4 + speed / 14));
/** The balls of a run on the long court: their trails, their landing marks and their speeds. */
export function longShotsSvg(shots, { lit = -1 } = {}) {
  const mx = lx(0.4);
  const my = ly(LONG.Wd / 2);
  let s = '';
  shots.forEach((sh, i) => {
    if (sh.empty) return;
    const d = sh.speed !== undefined ? landDepth(sh.speed) : 13 + (i % 6) * 1.4;
    const lane = LONG.Wd / 2 + ((i % 5) - 2) * 0.95;
    const x = lx(d);
    const y = ly(lane);
    const on = i === lit || (lit === -1 && i === shots.length - 1);
    s += `<path d="M${mx} ${my}Q${n1((mx + x) / 2)} ${n1(Math.min(my, y) - 40)} ${x} ${y}" fill="none" stroke="${on ? BLUE : '#a9b9de'}" stroke-width="${on ? 2.5 : 1.5}" stroke-dasharray="5 4"/>`;
    s += ballSvg(x, y, on ? 8 : 6);
    if (sh.speed !== undefined) s += text(x, y - 11, his(sh.speed), 'tc-speed');
    if (sh.good !== undefined) s += text(x + 14, y + 5, sh.good ? '✓' : '✗', sh.good ? 'tc-good' : 'tc-out', 'start');
  });
  return s;
}

// ─────────────────────────────── the court across the scene (place 2) ───────────────────────────────

/** The court's WIDTH across the left of the scene, 40 px a metre, x = 0 on the centre line; from the net to the service line (6,4 m). */
const WIDE = { k: 40, cx: 250, y: 96, depth: 6.4 };
const wx = (m) => n1(WIDE.cx + m * WIDE.k);
const wy = (m) => n1(WIDE.y + m * WIDE.k);
export function wideCourtSvg({ glowAlley = false } = {}) {
  const hd = DOUBLES / 2;
  const hs = SINGLES / 2;
  const D = WIDE.depth;
  const alley = glowAlley ? '#fde3e8' : '#e8eef9';
  return `<g class="tc-court"><rect x="${wx(-hd - 0.6)}" y="${wy(-0.5)}" width="${n1((DOUBLES + 1.2) * WIDE.k)}" height="${n1((D + 0.9) * WIDE.k)}" rx="10" fill="#e6efe3"/>
    <rect x="${wx(-hd)}" y="${wy(0)}" width="${n1(DOUBLES * WIDE.k)}" height="${n1(D * WIDE.k)}" fill="#dfe9fb"/>
    <rect x="${wx(-hd)}" y="${wy(0)}" width="${n1((hd - hs) * WIDE.k)}" height="${n1(D * WIDE.k)}" fill="${alley}" data-tc-alley/>
    <rect x="${wx(hs)}" y="${wy(0)}" width="${n1((hd - hs) * WIDE.k)}" height="${n1(D * WIDE.k)}" fill="${alley}" data-tc-alley/>
    <g stroke="#ffffff" stroke-width="3"><line x1="${wx(-hd)}" y1="${wy(0)}" x2="${wx(-hd)}" y2="${wy(D)}"/><line x1="${wx(hd)}" y1="${wy(0)}" x2="${wx(hd)}" y2="${wy(D)}"/>
      <line x1="${wx(-hs)}" y1="${wy(0)}" x2="${wx(-hs)}" y2="${wy(D)}"/><line x1="${wx(hs)}" y1="${wy(0)}" x2="${wx(hs)}" y2="${wy(D)}"/>
      <line x1="${wx(0)}" y1="${wy(0)}" x2="${wx(0)}" y2="${wy(D)}"/><line x1="${wx(-hs)}" y1="${wy(D)}" x2="${wx(hs)}" y2="${wy(D)}"/></g>
    <line x1="${wx(-hd - 0.4)}" y1="${wy(0)}" x2="${wx(hd + 0.4)}" y2="${wy(0)}" stroke="${INK}" stroke-width="3" stroke-dasharray="2 3"/>
    ${[-4, -2, 0, 2, 4].map((m) => `<line x1="${wx(m)}" y1="${wy(D + 0.45)}" x2="${wx(m)}" y2="${wy(D + 0.6)}" stroke="#8fa3cf" stroke-width="1.5"/>${text(wx(m), wy(D + 0.6) + 15, his(m), 'tc-caption tc-caption--small')}`).join('')}
    ${text(wx(-hd + (hd - hs) / 2), wy(D) - 8, 'couloir', 'tc-caption tc-caption--tiny')}${text(wx(hs + (hd - hs) / 2), wy(D) - 8, 'couloir', 'tc-caption tc-caption--tiny')}
    ${text(wx(0), wy(D + 0.6) + 34, 'x en m, depuis la ligne du centre', 'tc-caption tc-caption--small')}</g>`;
}
/** The balls of a sweep: each lands at its aim x, the first ball of an aim at 2 m past the net, the second at 3 m. */
export function wideShotsSvg(xs, per = 2) {
  let s = '';
  // a spot hit again (the sweep starts over) gets ONE label listing its balls (« 1 · 11 »), never numbers drawn over numbers
  const spots = new Map();
  xs.forEach((x, i) => {
    const depth = per > 1 && i % 2 ? 3.1 : 2;
    const px = wx(x);
    const py = wy(depth);
    s += `<line x1="${wx(0)}" y1="${wy(-0.35)}" x2="${px}" y2="${py}" stroke="${inSingles(x) ? '#a9b9de' : RED}" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    s += ballSvg(px, py, 7, inSingles(x) ? '' : 'is-out');
    const key = `${px},${py}`;
    if (!spots.has(key)) spots.set(key, { px, py, out: !inSingles(x), balls: [] });
    spots.get(key).balls.push(i + 1);
  });
  for (const { px, py, out, balls } of spots.values()) {
    // two numbers a line (the aims are 56 px apart), the lines stacked upwards
    const lines = [];
    for (let k = 0; k < balls.length; k += 2) lines.push(balls.slice(k, k + 2).join(' · '));
    lines.forEach((t, k) => {
      s += text(px, py - 12 - (lines.length - 1 - k) * 15, t, 'tc-ballnum');
    });
    if (out) s += text(px, py + 24, 'dehors', 'tc-out');
  }
  return s;
}

// ─────────────────────────────── the scoreboard (place 2, place 4) ───────────────────────────────

/** What the board writes for a score: 0, 15, 30, 40, then « Jeu » at 50. */
const boardWord = (v) => (v === 50 ? 'Jeu' : his(v));
/** The scoreboard on the hall's wall: its big score, the scores so far, the games. */
export function boardSvg(x, y, { score = 0, history = [], games = null, w = 600, h = 200 } = {}) {
  const hist = history
    .slice(-Math.max(3, Math.floor((w - 30) / 52)))
    .map(boardWord)
    .join(' → '); // as many as the board holds
  return `<g class="tc-board" data-tc-board="${esc(String(score))}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#1f2a4d" stroke="${INK}" stroke-width="4"/>
    <text x="${x + 30}" y="${y + 40}" class="tc-boardlabel">Hélène</text>
    <text x="${x + w / 2}" y="${y + 118}" text-anchor="middle" class="tc-boardscore">${esc(boardWord(score))}</text>
    <text x="${x + w / 2}" y="${y + h - 22}" text-anchor="middle" class="tc-boardhist">${esc(hist)}</text>
    ${games === null ? '' : `<text x="${x + w - 30}" y="${y + 40}" text-anchor="end" class="tc-boardlabel">Jeux : ${games}</text>`}</g>`;
}

// ─────────────────────────────── the frequency (place 3) ───────────────────────────────

/** The small court of the simulation: Malik's half, backhand on the left, forehand on the right, the last balls. */
export function halfCourtSvg(x, y, { rev = 0, fore = 0, w = 360, h = 250 } = {}) {
  let s = `<g class="tc-court"><rect x="${x - 12}" y="${y - 12}" width="${w + 24}" height="${h + 24}" rx="10" fill="#e6efe3"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#dfe9fb"/>
    <rect x="${x}" y="${y}" width="${w / 2}" height="${h}" fill="#e9e3fb" data-tc-side="rev"/>
    <g stroke="#ffffff" stroke-width="3" fill="none"><rect x="${x}" y="${y}" width="${w}" height="${h}"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}"/></g>
    ${text(x + w / 4, y + 26, 'revers', 'tc-caption')}${text(x + (3 * w) / 4, y + 26, 'coup droit', 'tc-caption')}`;
  // the balls seen: one dot a ball, up to 40 a side (a tally beyond)
  const dots = (n, x0) => {
    let d = '';
    for (let i = 0; i < Math.min(n, 40); i += 1)
      d += ballSvg(x0 + 22 + (i % 8) * 20, y + 54 + Math.floor(i / 8) * 20, 6);
    return d;
  };
  s += dots(rev, x) + dots(fore, x + w / 2);
  s += `${text(x + w / 4, y + h - 14, his(rev), 'tc-count')}${text(x + (3 * w) / 4, y + h - 14, his(fore), 'tc-count')}</g>`;
  return s;
}
/** The bar of the frequency, 0 to 1 over `w` px; its value, and marks (the probability, an expected count). */
export function barSvg(x, y, { f = null, label = '', w = 400, marks = [] } = {}) {
  let s = `<g class="tc-bar" data-tc-bar="${f === null ? '' : Math.round(f * 1000) / 1000}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="#eef2fa" stroke="#c9d3e6" stroke-width="2"/>`;
  if (f !== null)
    s += `<rect x="${x}" y="${y}" width="${n1(Math.max(0, Math.min(1, f)) * w)}" height="26" rx="13" fill="${BLUE}"/>`;
  for (const [v, t] of [
    [0, '0'],
    [0.5, '0,5'],
    [1, '1'],
  ])
    s += `<line x1="${n1(x + v * w)}" y1="${y + 28}" x2="${n1(x + v * w)}" y2="${y + 36}" stroke="#8fa3cf" stroke-width="1.5"/>${text(x + v * w, y + 50, t, 'tc-caption tc-caption--small')}`;
  for (const m of marks)
    s += `<line x1="${n1(x + m.v * w)}" y1="${y - 8}" x2="${n1(x + m.v * w)}" y2="${y + 34}" stroke="${RED}" stroke-width="2" stroke-dasharray="3 3"/>${text(x + m.v * w, y - 12, m.t, 'tc-mark')}`;
  if (label) s += text(x + w / 2, y + 74, label, 'tc-caption');
  return `${s}</g>`;
}

// ─────────────────────────────── the trace (place 4) ───────────────────────────────

/** The trace table: 8 lines seen, from `top`; the line `lit` lit; `name`: the variable's column. */
export function traceSvg(
  x,
  y,
  rows,
  { top = 0, lit = -1, name = 'b', w = 330, label = 'machine', cond = 'condition' } = {},
) {
  const rowH = 34;
  let s = `<g class="tc-trace" data-tc-trace="${rows.length}"><rect x="${x}" y="${y}" width="${w}" height="${rowH * 9 + 30}" rx="12" fill="#ffffff" stroke="#c9d3e6" stroke-width="2"/>`;
  const cols = [0.1, 0.315, 0.59, 0.86].map((f) => n1(x + f * w)); // the turn, the variable, the condition, the act
  ['tour', name, cond, label].forEach((t, i) => {
    s += text(cols[i], y + 24, t, 'tc-th');
  });
  rows.slice(top, top + 8).forEach((r, i) => {
    const k = top + i;
    const ry = y + 34 + i * rowH;
    s += `<g data-tc-row="${k}" class="tc-row${k === lit ? ' is-lit' : ''}${r.act === 'toux' ? ' is-cough' : ''}"><rect x="${x + 6}" y="${ry + 2}" width="${w - 12}" height="${rowH - 4}" rx="8"/>`;
    s += text(cols[0], ry + 23, String(r.turn), 'tc-td');
    s += text(cols[1], ry + 23, his(r.v), 'tc-td');
    s += text(cols[2], ry + 23, r.test ? 'vraie' : 'fausse', r.test ? 'tc-td is-true' : 'tc-td');
    s += text(cols[3], ry + 23, r.act || '—', 'tc-td');
    s += '</g>';
  });
  if (rows.length > 8)
    s += text(
      x + w / 2,
      y + rowH * 9 + 22,
      `lignes ${top + 1} à ${Math.min(rows.length, top + 8)} sur ${rows.length}`,
      'tc-caption tc-caption--small',
    );
  return `${s}</g>`;
}

// ─────────────────────────────── the opening question ───────────────────────────────

/** Hélène's notice « Séance du samedi »: the machine's programme and its basket of 58. */
export function hookSvg() {
  const { svg } = scriptSvg(hookProg(), 24, 46, { font: 14 });
  return `<rect x="0" y="0" width="440" height="280" rx="12" fill="#f4f6fb"/>
    <text x="24" y="30" class="tc-caption">Séance du samedi : 27 balles pour Malik</text>
    ${svg}
    ${machineSvg(370, 220, { basket: 58, s: 0.95 })}
    <text x="370" y="84" text-anchor="middle" class="tc-caption tc-caption--small">panier : 58 balles</text>`;
}
