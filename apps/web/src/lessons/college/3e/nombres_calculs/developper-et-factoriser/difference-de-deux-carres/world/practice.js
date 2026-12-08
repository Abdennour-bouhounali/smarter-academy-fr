/**
 * « Espace d’entraînement » of lesson `difference-de-deux-carres` — the CONTENT of its two practice spaces (PURE), the
 * pieces a v2 lesson gives the kit (as `double-distributivite/world/practice.js`):
 *   « Espace jeu »     its practice LADDER (`kit/ladder.js`): one node per key and the summary node. A level is a run of
 *                      Zéro on the yard (`slabYard › arcade`): one expression, three answers on three pallets, one right.
 *   « Espace brevet »  the ladder of exam sittings served from the lesson's EXERCISE BANK, as it is (`kit/bankSitting.js`,
 *                      `content/practice/3e/difference-de-deux-carres`).
 * A wave is DATA: { type, key, q, o, gates: [0, 1, 2], good, why, a, b } — its gates are the indexes of its answers; `a`,
 * `b` are the question's numbers (the same question never comes twice in a row). A wrong answer's reason says what is
 * wrong with THAT answer, never the right one. The waves ask what the yard's keys taught: (a + b)(a − b) (P1), naming a and
 * b in a² − b² (P2, under the key « factoriser » as in the yard), factorising a² − b² (P3), (a + b)² and (a − b)² (P4).
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { int, shuffle } from '../../../../../../common/gameworld/kit/random';
import { BANK_LEVELS, createBankSittings } from '../../../../../../common/gameworld/kit/bankSitting';
import { poly, side } from '../../../../../../common/gameworld/slabYard';
import { K } from './evidence';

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
/** Is gate n right for this wave? ONE definition: for the ladder, for the run, for the tests. */
export const isRight = (w, n) => n === w.good;

const SIGN = 'Regarde le signe du terme seul : un de ses deux facteurs est négatif.';
const MIDDLE = 'Regarde les deux produits du milieu : leurs signes sont opposés.';
export const GENERATORS = {
  // (x + a)(x − a)
  produit(rand, { key }) {
    const a = int(rand, 1, 9);
    return wave(rand, { type: 'produit', key, a, b: 1, q: `(${side(a)})(${side(-a)})` }, poly(1, 0, -a * a), [
      [poly(1, 0, a * a), SIGN],
      [poly(1, 2 * a, -a * a), MIDDLE],
    ]);
  },
  // (kx + a)(kx − a), k = 2 or 3
  produitK(rand, { key }) {
    const k = int(rand, 2, 3),
      a = int(rand, 1, 9);
    return wave(rand, { type: 'produitK', key, a, b: k, q: `(${k}x + ${a})(${k}x − ${a})` }, poly(k * k, 0, -a * a), [
      [poly(k, 0, -a * a), `Regarde le terme en x² : il vient de ${k}x × ${k}x.`],
      [poly(k * k, 0, a * a), SIGN],
    ]);
  },
  // k²x² − n² = (kx)² − n²: name a and b
  nommer(rand, { key }) {
    const k = int(rand, 2, 6),
      n = int(rand, 2, 11);
    return wave(rand, { type: 'nommer', key, a: k, b: n, q: `${k * k}x² − ${n * n}` }, `(${k}x)² − ${n}²`, [
      [`(${k * k}x)² − ${n * n}²`, `(${k * k}x)² ne redonne pas ${k * k}x².`],
      [`(${k}x)² + ${n}²`, 'Ton écriture est une somme de deux carrés.'],
    ]);
  },
  // x² − n² = (x + n)(x − n)
  factoriser(rand, { key }) {
    const n = int(rand, 2, 9);
    return wave(rand, { type: 'factoriser', key, a: 1, b: n, q: poly(1, 0, -n * n) }, `(${side(n)})(${side(-n)})`, [
      [`(${side(-n)})²`, `Développe ton carré : il a un terme en x.`],
      [`(x + ${n * n})(x − ${n * n})`, `Développe ton produit : son terme seul n’est pas −${n * n}.`],
    ]);
  },
  // k²x² − n² = (kx + n)(kx − n), k from 2 to 5
  factoriserK(rand, { key }) {
    const k = int(rand, 2, 5),
      n = int(rand, 1, 9);
    return wave(
      rand,
      { type: 'factoriserK', key, a: k, b: n, q: poly(k * k, 0, -n * n) },
      `(${k}x + ${n})(${k}x − ${n})`,
      [
        [`(${k}x − ${n})²`, `Développe ton carré : il a un terme en x.`],
        [`(${k * k}x + ${n})(${k * k}x − ${n})`, `Développe ton produit : son terme en x² n’est pas ${k * k}x².`],
      ],
    );
  },
  // (x + a)² or (x − a)²
  carre(rand, { key, minus = false }) {
    const a = int(rand, 1, 9),
      s = minus ? -1 : 1;
    const square = `(${side(s * a)})²`;
    return wave(rand, { type: minus ? 'carreMoins' : 'carre', key, a, b: s, q: square }, poly(1, 2 * s * a, a * a), [
      [poly(1, 0, a * a), `${square} = (${side(s * a)})(${side(s * a)}) : développe les quatre produits.`],
      minus
        ? [poly(1, -2 * a, -a * a), 'Regarde le signe du terme seul : ses deux facteurs ont le même signe.']
        : [poly(1, a, a * a), 'Le terme en x vient de deux produits égaux.'],
    ]);
  },
};

const lvl = (speed, ...kinds) => ({ speed, mix: kinds });
const P = ['produit', { key: K.produit }];
const PK = ['produitK', { key: K.produit }];
const N = ['nommer', { key: K.factoriser }];
const F = ['factoriser', { key: K.factoriser }];
const FK = ['factoriserK', { key: K.factoriser }];
const C = ['carre', { key: K.carres }];
const CM = ['carre', { key: K.carres, minus: true }];
export const PRACTICE_NODES = [
  { id: K.produit, levels: [lvl(1, P), lvl(1.15, P, PK)] },
  { id: K.factoriser, levels: [lvl(1, N, F), lvl(1.15, F, FK, N)] },
  { id: K.carres, levels: [lvl(1, C), lvl(1.15, C, CM)] },
  { id: SUMMARY, levels: [lvl(1.15, P, F, C), lvl(1.3, PK, FK, CM, N)] },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

/** The names of the levels, by node (`PracticeHub`): a place of the yard — never the rule. */
export const LEVEL_NAMES = {
  [K.produit]: ['Course : la terrasse et son bassin', 'Course : les grandes terrasses'],
  [K.factoriser]: ['Course : une seule palette', 'Course : les grandes palettes'],
  [K.carres]: ['Course : les terrasses agrandies', 'Course : agrandir ou rétrécir'],
  [SUMMARY]: ['Course : tout le chantier', 'Course : au rythme du brevet'],
};
export const SUMMARY_NODE = {
  icon: '🏆',
  title: 'Défi du brevet',
  text: 'Les trois clés mêlées, plus vite : la révision avant le brevet.',
};
/** The hub draws the ladder as the lesson's map (percent of the map box). */
export const PRACTICE_MAP = {
  root: 'Le chantier des dalles',
  positions: {
    root: [50, 7],
    [K.produit]: [20, 34],
    [K.factoriser]: [50, 48],
    [K.carres]: [80, 34],
    [SUMMARY]: [50, 80],
  },
  edges: [
    ['root', K.produit, 'Le bassin'],
    [K.produit, K.factoriser, 'Les palettes'],
    [K.factoriser, K.carres, null],
    [K.carres, SUMMARY, 'Le grand mur'],
  ],
};

/** « Espace brevet »: the bank's five levels — the owner's numbers for the unit's sittings (2026-12-01): 4, 4, 4, 3, 3. */
const SHEETS = [4, 4, 4, 3, 3];
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: 'difference-de-deux-carres', levels: LEVELS });

/** The student's road: its keys, its practice ladder, its exam levels (`stages`: the steps of the yard). */
export const makeJourney = (stages) =>
  createJourney({ keys: [K.produit, K.factoriser, K.carres], ladder, levels: LEVELS, stages, cards: 0 });
