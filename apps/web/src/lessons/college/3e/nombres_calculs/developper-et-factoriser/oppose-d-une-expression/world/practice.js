/**
 * « Espace d’entraînement » of lesson `oppose-d-une-expression` — the CONTENT of its two practice spaces (PURE), exactly
 * the pieces a v2 lesson gives the kit (as `trouver-le-pgcd/world/practice.js`, `sitting.js`, `journey.js`):
 *   « Espace jeu »     its practice LADDER (`kit/ladder.js`): one node per key and the summary node, each a few levels.
 *                      A level is a RUN — here a run of Zéro on the yard (`slabYard › arcade`): a wave is one
 *                      calculation and three answers on three pallets, exactly one right.
 *   « Espace brevet »  the ladder of exam sittings served from the lesson's EXERCISE BANK, as it is (`kit/bankSitting.js`,
 *                      `content/practice/3e/oppose-d-une-expression`).
 * A wave is DATA: { type, key, q, o: [three answers], gates: [0, 1, 2], good, why: [a reason per answer], a, b } — its
 * gates are the indexes of its answers (an answer is an expression, not a number); `a`, `b` are the question's numbers,
 * so that the same question never comes twice in a row.
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { int, pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { BANK_LEVELS, createBankSittings } from '../../../../../../common/gameworld/kit/bankSitting';
import { sum } from '../../../../../../common/gameworld/slabYard';

const K = { oppose: 'oppose', parenthese: 'parenthese', facteur: 'facteur-negatif' };
const lin = (a, b) =>
  sum([
    [a, 'x'],
    [b, ''],
  ]);
const NUMBERS = [-9, -7, -5, -4, -3, -2, 2, 3, 4, 5, 7, 9];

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

const SECOND = 'Le second terme n’a pas changé de signe.';
const FIRST = 'Le premier terme n’a pas changé de signe.';
export const GENERATORS = {
  // −(ax + b)
  oppose(rand, { key }) {
    const a = int(rand, 2, 6),
      b = pick(rand, NUMBERS);
    return wave(rand, { type: 'oppose', key, a, b, q: `−(${lin(a, b)})` }, lin(-a, -b), [
      [lin(-a, b), SECOND],
      [lin(a, -b), FIRST],
    ]);
  },
  // cx − (ax + b)
  parenthese(rand, { key }) {
    const a = int(rand, 2, 5),
      b = pick(rand, NUMBERS),
      c = a + int(rand, 1, 5);
    return wave(rand, { type: 'parenthese', key, a: c * 10 + a, b, q: `${c}x − (${lin(a, b)})` }, lin(c - a, -b), [
      [lin(c - a, b), `Dans la parenthèse, ${SECOND.toLowerCase()}`],
      [lin(c + a, -b), `Dans la parenthèse, ${FIRST.toLowerCase()}`],
    ]);
  },
  // the contrast: cx + (ax + b) — nothing changes
  plus(rand, { key }) {
    const a = int(rand, 2, 5),
      b = pick(rand, NUMBERS),
      c = int(rand, 2, 6);
    return wave(rand, { type: 'plus', key, a: c * 10 + a, b, q: `${c}x + (${lin(a, b)})` }, lin(c + a, b), [
      [lin(c + a, -b), 'Un + devant la parenthèse ne change aucun signe.'],
      [lin(c - a, -b), 'Un + devant la parenthèse ne change aucun signe : les deux termes restent comme ils sont.'],
    ]);
  },
  // −k(x + b)
  facteur(rand, { key }) {
    const k = int(rand, 2, 5),
      b = pick(rand, NUMBERS);
    return wave(rand, { type: 'facteur', key, a: k, b, q: `−${k}(${lin(1, b)})` }, lin(-k, -k * b), [
      [lin(-k, k * b), 'Le second produit n’a pas le bon signe : le facteur est négatif.'],
      [lin(-k, -b), `Le facteur −${k} multiplie aussi le second terme.`],
    ]);
  },
};

export const PRACTICE_NODES = [
  {
    id: K.oppose,
    levels: [
      { speed: 1, mix: [['oppose', { key: K.oppose }]] },
      { speed: 1.15, mix: [['oppose', { key: K.oppose }]] },
    ],
  },
  {
    id: K.parenthese,
    levels: [
      { speed: 1, mix: [['parenthese', { key: K.parenthese }]] },
      {
        speed: 1.15,
        mix: [
          ['parenthese', { key: K.parenthese }],
          ['plus', { key: K.parenthese }],
        ],
      },
    ],
  },
  {
    id: K.facteur,
    levels: [
      { speed: 1, mix: [['facteur', { key: K.facteur }]] },
      {
        speed: 1.15,
        mix: [
          ['facteur', { key: K.facteur }],
          ['parenthese', { key: K.parenthese }],
        ],
      },
    ],
  },
  // the summary node: the three keys mixed, the second run faster
  {
    id: SUMMARY,
    levels: [
      {
        speed: 1.15,
        mix: [
          ['oppose', { key: K.oppose }],
          ['parenthese', { key: K.parenthese }],
          ['facteur', { key: K.facteur }],
        ],
      },
      {
        speed: 1.3,
        mix: [
          ['plus', { key: K.parenthese }],
          ['parenthese', { key: K.parenthese }],
          ['facteur', { key: K.facteur }],
          ['oppose', { key: K.oppose }],
        ],
      },
    ],
  },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

/** The names of the levels, by node (`PracticeHub`): a place of the yard or what its waves ask — never the rule. */
export const LEVEL_NAMES = {
  [K.oppose]: ['Course : les commandes annulées', 'Course : les commandes mêlées'],
  [K.parenthese]: ['Course : ce que le client rend', 'Course : il rend, ou il ajoute ?'],
  [K.facteur]: ['Course : trois clients d’un coup', 'Course : lots et retours'],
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
    [K.oppose]: [20, 34],
    [K.parenthese]: [50, 48],
    [K.facteur]: [80, 34],
    [SUMMARY]: [50, 80],
  },
  edges: [
    ['root', K.oppose, 'Les retours'],
    [K.oppose, K.parenthese, null],
    [K.parenthese, K.facteur, 'Les lots'],
    [K.facteur, SUMMARY, 'Le grand mur'],
  ],
};

/** « Espace brevet »: the bank's five levels, served as they are. */
/**
 * How many sheets a sitting draws at each palier — the owner's numbers for this lesson (2026-12-01: my suggestion 3, 3, 3,
 * 2, 2, « add one each level »): 4, 4, 4, 3, 3. The bank holds 10 sheets per level, so two sittings of a palier (three at
 * paliers 4 and 5) share no sheet. The kit's own ladder (1, 2, 2, 2, 1) stays the other lessons'.
 */
const SHEETS = [4, 4, 4, 3, 3];
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: 'oppose-d-une-expression', levels: LEVELS });

/** The student's road: its keys, its practice ladder, its exam levels (`stages`: the steps of the yard). */
export const makeJourney = (stages) =>
  createJourney({ keys: [K.oppose, K.parenthese, K.facteur], ladder, levels: LEVELS, stages, cards: 0 });
