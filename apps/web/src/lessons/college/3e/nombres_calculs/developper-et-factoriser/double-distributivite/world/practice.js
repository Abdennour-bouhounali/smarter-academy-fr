/**
 * « Espace d’entraînement » of lesson `double-distributivite` — the CONTENT of its two practice spaces (PURE), the pieces
 * a v2 lesson gives the kit (as `oppose-d-une-expression/world/practice.js`):
 *   « Espace jeu »     its practice LADDER (`kit/ladder.js`): one node per key and the summary node. A level is a run of
 *                      Zéro on the yard (`slabYard › arcade`): one product, three expansions on three pallets, one right.
 *   « Espace brevet »  the ladder of exam sittings served from the lesson's EXERCISE BANK, as it is (`kit/bankSitting.js`).
 * A wave is DATA: { type, key, q, o, gates: [0, 1, 2], good, why, a, b } — its gates are the indexes of its answers.
 */
import { createJourney } from '../../../../../../common/gameworld/kit/journey';
import { createLadder, SUMMARY } from '../../../../../../common/gameworld/kit/ladder';
import { int, pick, shuffle } from '../../../../../../common/gameworld/kit/random';
import { BANK_LEVELS, createBankSittings } from '../../../../../../common/gameworld/kit/bankSitting';
import { poly, side, sum } from '../../../../../../common/gameworld/slabYard';

const K = { produits: 'quatre-produits', preuve: 'preuve', signes: 'signes', controle: 'controle' };
const lin = (a, b) =>
  sum([
    [a, 'x'],
    [b, ''],
  ]);
const POS = [1, 2, 3, 4, 5, 6, 7];
const ANY = [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6];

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

const MIDDLE = 'Il manque les deux produits du milieu : chaque terme rencontre chaque terme.';
export const GENERATORS = {
  // (x + a)(x + b), a and b positive
  produits(rand, { key }) {
    const a = pick(rand, POS),
      b = pick(rand, POS);
    return wave(rand, { type: 'produits', key, a, b, q: `(${side(a)})(${side(b)})` }, poly(1, a + b, a * b), [
      [poly(1, 0, a * b), MIDDLE],
      [poly(1, a * b, a + b), 'Les deux nombres se multiplient pour le terme seul, et s’ajoutent pour le terme en x.'],
    ]);
  },
  // the first step in two times: x(x + b) + a(x + b) — what is a(x + b)?
  preuve(rand, { key }) {
    const a = pick(rand, POS.slice(1)),
      b = pick(rand, POS.slice(1));
    return wave(rand, { type: 'preuve', key, a, b, q: `${a}(${side(b)})` }, lin(a, a * b), [
      [lin(a, b), `Le ${a} multiplie aussi le second terme.`],
      [lin(1, a * b), `Le ${a} multiplie aussi le x.`],
    ]);
  },
  // (x + a)(x + b) with signs
  signes(rand, { key }) {
    const a = pick(rand, ANY),
      b = pick(rand, ANY);
    if (a > 0 && b > 0) return null;
    return wave(rand, { type: 'signes', key, a, b, q: `(${side(a)})(${side(b)})` }, poly(1, a + b, a * b), [
      [poly(1, a + b, -a * b), 'Regarde le signe du dernier produit : il dépend des deux signes multipliés.'],
      [poly(1, a - b, a * b), 'Un des deux produits du milieu n’a pas le bon signe.'],
    ]);
  },
  // the check with a value: (x + a)(x + b) for x = v
  controle(rand, { key }) {
    const a = pick(rand, ANY),
      b = pick(rand, ANY),
      v = int(rand, 1, 4);
    const val = (v + a) * (v + b);
    return wave(
      rand,
      { type: 'controle', key, a: a * 10 + v, b, q: `(${side(a)})(${side(b)}) pour x = ${v}` },
      String(val).replace('-', '−'),
      [
        [String(v * v + a * b).replace('-', '−'), MIDDLE],
        [String(-val).replace('-', '−'), 'Calcule chaque parenthèse, puis le produit : regarde son signe.'],
      ],
    );
  },
};

const lvl = (speed, ...kinds) => ({ speed, mix: kinds });
export const PRACTICE_NODES = [
  { id: K.produits, levels: [lvl(1, ['produits', { key: K.produits }]), lvl(1.15, ['produits', { key: K.produits }])] },
  { id: K.preuve, levels: [lvl(1, ['preuve', { key: K.preuve }])] },
  {
    id: K.signes,
    levels: [
      lvl(1, ['signes', { key: K.signes }]),
      lvl(1.15, ['signes', { key: K.signes }], ['produits', { key: K.produits }]),
    ],
  },
  { id: K.controle, levels: [lvl(1.1, ['controle', { key: K.controle }])] },
  {
    id: SUMMARY,
    levels: [
      lvl(1.15, ['produits', { key: K.produits }], ['signes', { key: K.signes }], ['preuve', { key: K.preuve }]),
      lvl(1.3, ['signes', { key: K.signes }], ['controle', { key: K.controle }], ['produits', { key: K.produits }]),
    ],
  },
];
export const ladder = createLadder({ nodes: PRACTICE_NODES, generators: GENERATORS, isRight });

export const LEVEL_NAMES = {
  [K.produits]: ['Course : les terrasses', 'Course : les grandes terrasses'],
  [K.preuve]: ['Course : en deux temps'],
  [K.signes]: ['Course : les bassins', 'Course : terrasses et bassins'],
  [K.controle]: ['Course : le contrôle'],
  [SUMMARY]: ['Course : tout le chantier', 'Course : au rythme du brevet'],
};
export const SUMMARY_NODE = {
  icon: '🏆',
  title: 'Défi du brevet',
  text: 'Les quatre clés mêlées, plus vite : la révision avant le brevet.',
};
export const PRACTICE_MAP = {
  root: 'Le chantier des dalles',
  positions: {
    root: [50, 7],
    [K.produits]: [20, 32],
    [K.preuve]: [42, 52],
    [K.signes]: [64, 32],
    [K.controle]: [84, 52],
    [SUMMARY]: [50, 82],
  },
  edges: [
    ['root', K.produits, 'Les terrasses'],
    [K.produits, K.preuve, null],
    [K.preuve, K.signes, 'Les bassins'],
    [K.signes, K.controle, null],
    [K.controle, SUMMARY, 'Le grand mur'],
  ],
};
export const NOTES = {
  [K.produits]: 'Chaque terme de la première parenthèse multiplie chaque terme de la seconde : quatre produits.',
  [K.preuve]: 'Deux distributivités simples, l’une après l’autre, donnent les quatre produits.',
  [K.signes]: 'Chaque produit prend le signe de ses deux facteurs.',
  [K.controle]: 'Une valeur de x pour laquelle les deux écritures diffèrent : le développement a une erreur.',
};

/** The owner's numbers for the unit's sittings (2026-12-01, lesson 1): 4, 4, 4, 3, 3 sheets. */
const SHEETS = [4, 4, 4, 3, 3];
export const LEVELS = BANK_LEVELS.map((l, i) => ({ ...l, sheets: SHEETS[i] }));
export const sittings = createBankSittings({ lesson: 'double-distributivite', levels: LEVELS });
export const makeJourney = (stages) =>
  createJourney({ keys: [K.produits, K.preuve, K.signes, K.controle], ladder, levels: LEVELS, stages, cards: 0 });
