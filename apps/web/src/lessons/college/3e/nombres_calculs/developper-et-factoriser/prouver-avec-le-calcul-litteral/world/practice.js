/**
 * « Espace d’entraînement » of lesson `prouver-avec-le-calcul-litteral` — the CONTENT of its two practice spaces (PURE),
 * the pieces a v2 lesson gives the kit (as `double-distributivite/world/practice.js`):
 *   « Espace jeu »     its practice LADDER (`kit/ladder.js`): one node per key and the summary node. A level is a run of
 *                      Zéro on the yard (`slabYard › arcade`): one question, three answers on three pallets, one right.
 *   « Espace brevet »  the ladder of exam sittings served from the lesson's EXERCISE BANK, as it is (`kit/bankSitting.js`,
 *                      `content/practice/3e/prouver-avec-le-calcul-litteral`).
 * A wave is DATA: { type, key, q, o, gates: [0, 1, 2], good, why, a, b }. The waves ask what the yard's four keys taught:
 * a programme is an expression (« la machine »), two expressions equal after reduction (« la preuve »), ONE number breaks
 * a claim (« le contre-exemple »), consecutive integers n, n + 1, n + 2 (« les entiers »). A wrong answer's reason is the
 * yard's own: a COMPUTED CASE where his answer and the question part (« Avec 5, le programme donne 16 ; ton expression
 * donne 13. »), never the right answer.
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { int, pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { BANK_LEVELS, createBankSittings } from '../../../../../../common/gameworld/kit/bankSitting';
import { num } from '../../../../../../common/gameworld/slabYard';

const K = { machine: 'machine', preuve: 'preuve', contre: 'contre-exemple', entiers: 'entiers' };
const NB = ' ';
const NNB = ' ';

/** A wave from its right answer and its two slips (each with its reason); null when two answers read alike. */
function wave(rand, base, right, slips) {
  const all = shuffle(rand, [{ t: right, why: null }, ...slips.map(([t, why]) => ({ t, why }))]);
  if (new Set(all.map((o) => o.t)).size < 3) return null;
  return {
    ...base,
    o: all.map((o) => o.t),
    why: all.map((o) => o.why),
    gates: [0, 1, 2],
    good: all.findIndex((o) => o.why === null),
  };
}
export const isRight = (w, n) => n === w.good;

/** The first of a few small numbers where two calculations part; null when they never do (the same expression). */
const CASES = [5, 3, 2, 7, 10, 1, 0, -1];
const parting = (f, g) => CASES.find((v) => f(v) !== g(v)) ?? null;
/** A slip and its reason: the case where it parts from what is asked, or null (the slip is the same expression). */
function slip(text, g, f, what, letter = '') {
  const v = parting(f, g);
  if (v === null) return null;
  const at = letter ? `${letter} = ${num(v)}` : num(v);
  return [text, `Avec ${at}, ${what} donne ${num(f(v))}${NNB}; ton expression donne ${num(g(v))}.`];
}
const slips = (...list) => (list.every(Boolean) ? list : null);
const waveOr = (rand, base, right, list) => (list ? wave(rand, base, right, list) : null);

export const GENERATORS = {
  // 🗝 la machine: a programme in words → its expression
  machine(rand, { key }) {
    const f = int(rand, 0, 4),
      a = int(rand, 1, 7),
      k = int(rand, 2, 5),
      m = int(rand, 2, 3);
    const base = { type: 'machine', key, a: f * 10 + a, b: k * 10 + m };
    const P = 'le programme';
    const make = (words, right, fn, list) =>
      waveOr(rand, { ...base, q: `Choisir x, ${words}.` }, right, slips(...list.map(([t, g]) => slip(t, g, fn, P))));
    if (f === 0)
      return make(`ajouter ${a}, puis multiplier par ${k}`, `${k}(x + ${a})`, (x) => k * (x + a), [
        [`${k}x + ${a}`, (x) => k * x + a],
        [`x + ${k * a}`, (x) => x + k * a],
      ]);
    if (f === 1)
      return make(`multiplier par ${k}, puis ajouter ${a}`, `${k}x + ${a}`, (x) => k * x + a, [
        [`${k}(x + ${a})`, (x) => k * (x + a)],
        [`${k + a}x`, (x) => (k + a) * x],
      ]);
    if (f === 2)
      return make(`ajouter ${a}, puis élever au carré`, `(x + ${a})²`, (x) => (x + a) ** 2, [
        [`x + ${a}²`, (x) => x + a * a],
        [`x² + ${a * a}`, (x) => x * x + a * a],
      ]);
    if (f === 3)
      return make(`soustraire ${a}, puis multiplier par ${k}`, `${k}(x − ${a})`, (x) => k * (x - a), [
        [`${k}x − ${a}`, (x) => k * x - a],
        [`${k}(x + ${a})`, (x) => k * (x + a)],
      ]);
    return make(
      `multiplier par ${k}, ajouter ${a}, puis multiplier par ${m}`,
      `${m}(${k}x + ${a})`,
      (x) => m * (k * x + a),
      [
        [`${m * k}x + ${a}`, (x) => m * k * x + a],
        [`${m + k}x + ${a}`, (x) => (m + k) * x + a],
      ],
    );
  },
  // 🗝 la preuve: an expression → its reduced form (the balance of the two recipes)
  preuve(rand, { key }) {
    const f = int(rand, 0, 2),
      a = int(rand, 1, 6),
      k = int(rand, 2, 5);
    const base = { type: 'preuve', key, a: f * 10 + a, b: k };
    const make = (q, right, fn, list) =>
      waveOr(rand, { ...base, q }, right, slips(...list.map(([t, g]) => slip(t, g, fn, q, 'x'))));
    if (f === 0)
      return make(`(x + ${a})² − ${a * a}`, `x² + ${2 * a}x`, (x) => (x + a) ** 2 - a * a, [
        [`x²`, (x) => x * x],
        [`x² + ${a}x`, (x) => x * x + a * x],
      ]);
    if (f === 1)
      return make(`${k}(x + ${a}) − ${k}x`, `${k * a}`, (x) => k * (x + a) - k * x, [
        [`${a}`, () => a],
        [`${2 * k}x + ${k * a}`, (x) => 2 * k * x + k * a],
      ]);
    return make(`(x + ${a})(x − ${a}) + ${a * a}`, 'x²', (x) => (x + a) * (x - a) + a * a, [
      [`x² + ${2 * a * a}`, (x) => x * x + 2 * a * a],
      [`x² − ${2 * a}x`, (x) => x * x - 2 * a * x],
    ]);
  },
  // 🗝 le contre-exemple: which number breaks the claim? exactly one of the three does
  contre(rand, { key }) {
    const c = int(rand, 0, CLAIMS.length - 1);
    const C = CLAIMS[c];
    const v = pick(rand, C.breaks);
    const [h1, h2] = shuffle(rand, C.holds);
    const holds = (u) => {
      const [l, r] = [C.l(u), C.r(u)];
      return [num(u), `Avec x = ${num(u)}, ${C.lt} = ${num(l)} et ${C.rt} = ${num(r)}${NB}: la phrase marche.`];
    };
    return wave(
      rand,
      { type: 'contre', key, a: c, b: v * 10, q: `Quel nombre casse «${NB}$${C.tex}$${NB}»${NNB}?` },
      num(v),
      [holds(h1), holds(h2)],
    );
  },
  // 🗝 les entiers: the sum of k integers that follow each other, written with n
  somme(rand, { key }) {
    const k = int(rand, 2, 5);
    const T = (k * (k - 1)) / 2;
    const terms = Array.from({ length: k }, (_, i) => (i === 0 ? 'n' : `(n + ${i})`)).join(' + ');
    const fn = (n) => k * n + T;
    const pool = [
      [`n + ${T}`, (n) => n + T],
      [`${k}n`, (n) => k * n],
      [`${k}n + ${k - 1}`, (n) => k * n + k - 1],
      [`${k}n + ${k}`, (n) => k * n + k],
    ]
      .map(([t, g]) => slip(t, g, fn, 'la somme', 'n'))
      .filter(Boolean);
    return wave(rand, { type: 'somme', key, a: k, b: 0, q: terms }, `${k}n + ${T}`, shuffle(rand, pool).slice(0, 2));
  },
  // 🗝 les entiers: even, odd, a multiple of 3 — for EVERY integer n
  parite(rand, { key }) {
    const e = int(rand, 0, PARITY.length - 1);
    const [expr, fn, word] = PARITY[e];
    const wrong = WORDS.filter((w) => w !== word).map((w) => {
      const n = [0, 1, 2, 3].find((u) => !HOLDS[w](fn(u)));
      return [w, `Avec n = ${n}, ${expr} = ${fn(n)}${NB}: ce n’est pas ${w === WORDS[2] ? 'un multiple de 3' : w}.`];
    });
    return wave(
      rand,
      {
        type: 'parite',
        key,
        a: e,
        b: 0,
        q: `Avec n entier, ${expr} est toujours${NB}: pair, impair, multiple de 3${NNB}?`,
      },
      word,
      wrong,
    );
  },
};

/**
 * The claims of « le contre-exemple »: each is broken by some numbers (`breaks`) and holds for others (`holds`); the
 * question writes it in LaTeX (`tex`): « > » is no sign the yard's formula finder knows (`slabYard/engine/tex.js`).
 */
export const CLAIMS = [
  {
    say: 'x² > x',
    tex: 'x^{2} > x',
    lt: 'x²',
    rt: 'x',
    l: (v) => v * v,
    r: (v) => v,
    breaks: [0, 1, 0.5],
    holds: [2, 3, -1, -2, 5, 10],
  },
  {
    say: '2x > x',
    tex: '2x > x',
    lt: '2x',
    rt: 'x',
    l: (v) => 2 * v,
    r: (v) => v,
    breaks: [0, -1, -2, -3],
    holds: [1, 2, 3, 5],
  },
  {
    say: 'x² > 2x',
    tex: 'x^{2} > 2x',
    lt: 'x²',
    rt: '2x',
    l: (v) => v * v,
    r: (v) => 2 * v,
    breaks: [0, 1, 2],
    holds: [3, 4, 5, -1, -2],
  },
  {
    say: 'x + 3 > 3',
    tex: 'x + 3 > 3',
    lt: 'x + 3',
    rt: '3',
    l: (v) => v + 3,
    r: () => 3,
    breaks: [0, -1, -2],
    holds: [1, 2, 4, 6],
  },
];
const WORDS = ['pair', 'impair', 'multiple de 3'];
const HOLDS = { pair: (v) => v % 2 === 0, impair: (v) => Math.abs(v % 2) === 1, 'multiple de 3': (v) => v % 3 === 0 };
/** Expressions of n that are, for EVERY integer n, exactly one of the three. */
const PARITY = [
  ['2n + 2', (n) => 2 * n + 2, 'pair'],
  ['4n + 2', (n) => 4 * n + 2, 'pair'],
  ['2n + 1', (n) => 2 * n + 1, 'impair'],
  ['n + (n + 1)', (n) => 2 * n + 1, 'impair'],
  ['3n + 3', (n) => 3 * n + 3, 'multiple de 3'],
  ['n + (n + 1) + (n + 2)', (n) => 3 * n + 3, 'multiple de 3'],
];

const lvl = (speed, ...kinds) => ({ speed, mix: kinds });
const M = ['machine', { key: K.machine }];
const P = ['preuve', { key: K.preuve }];
const C = ['contre', { key: K.contre }];
const S = ['somme', { key: K.entiers }];
const E = ['parite', { key: K.entiers }];
export const PRACTICE_NODES = [
  { id: K.machine, levels: [lvl(1, M), lvl(1.15, M)] },
  { id: K.preuve, levels: [lvl(1, P), lvl(1.15, P, M)] },
  { id: K.contre, levels: [lvl(1, C)] },
  { id: K.entiers, levels: [lvl(1, S), lvl(1.15, S, E)] },
  { id: SUMMARY, levels: [lvl(1.15, M, P, C), lvl(1.3, P, C, S, E)] },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

/** The names of the levels, by node (`PracticeHub`): a place of the yard or what its waves ask — never the rule. */
export const LEVEL_NAMES = {
  [K.machine]: [`Course${NB}: les recettes`, `Course${NB}: les longues recettes`],
  [K.preuve]: [`Course${NB}: les deux apprentis`, `Course${NB}: recettes et apprentis`],
  [K.contre]: [`Course${NB}: les phrases à tester`],
  [K.entiers]: [`Course${NB}: les rangées de dalles`, `Course${NB}: les grandes rangées`],
  [SUMMARY]: [`Course${NB}: tout le chantier`, `Course${NB}: au rythme du brevet`],
};
export const SUMMARY_NODE = {
  icon: '🏆',
  title: 'Défi du brevet',
  text: `Les quatre clés mêlées, plus vite${NB}: la révision avant le brevet.`,
};
export const PRACTICE_MAP = {
  root: 'Le chantier des dalles',
  positions: {
    root: [50, 7],
    [K.machine]: [20, 32],
    [K.preuve]: [42, 52],
    [K.contre]: [64, 32],
    [K.entiers]: [84, 52],
    [SUMMARY]: [50, 82],
  },
  edges: [
    ['root', K.machine, 'Les recettes'],
    [K.machine, K.preuve, null],
    [K.preuve, K.contre, 'Les phrases'],
    [K.contre, K.entiers, null],
    [K.entiers, SUMMARY, 'Le grand mur'],
  ],
};

/** « Espace brevet »: the bank's five levels — the owner's numbers for the unit's sittings (2026-12-01): 4, 4, 4, 3, 3. */
const SHEETS = [4, 4, 4, 3, 3];
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: 'prouver-avec-le-calcul-litteral', levels: LEVELS });

/** The student's road: its keys, its practice ladder, its exam levels (`stages`: the steps of the yard). */
export const makeJourney = (stages) =>
  createJourney({ keys: [K.machine, K.preuve, K.contre, K.entiers], ladder, levels: LEVELS, stages, cards: 0 });
