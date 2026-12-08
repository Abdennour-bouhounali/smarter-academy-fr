/**
 * THE QUESTIONS OF THE RUNS of lesson `calculer-avec-des-fractions` — PURE (`vault/rules.js › makeWave`): one bare
 * question at a time, taken from the lesson's own computations. Every fraction shown is computed exactly
 * (`vault/math.js`) and written irreducible. The yard's runs and the ladder of « Espace jeu » draw from them.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight, V } from '../../../../../../common/gameworld/vault';

export { isRight };
const { F, add, sub, mul } = V;
const T = (f) => `$${V.fracT(f, true)}$`;
const PAIRS = [
  [1, 3],
  [1, 4],
  [2, 5],
  [3, 8],
  [1, 6],
  [3, 10],
  [2, 7],
  [1, 5],
];

export const GENERATORS = {
  /** A phrase → the calculation that translates it. */
  operation(rand, { key }) {
    const [a, b] = pick(rand, PAIRS),
      [c, d] = pick(rand, PAIRS);
    if (a * d === c * b) return null;
    const [x, y] = [T(F(a, b)), T(F(c, d))];
    const kind = int(rand, 0, 2);
    const q = [
      `Les ${x} d’un sac de ${y} de kg : on calcule…`,
      `${x} de litre, puis ${y} de litre : en tout, on calcule…`,
      `${x} d’heure prévue, ${y} d’heure déjà faite : pour le reste, on calcule…`,
    ][kind];
    const forms = [`${x} $\\times$ ${y}`, `${x} $+$ ${y}`, `${x} $-$ ${y}`];
    const why = [
      '« Les … DE » : on prend une partie, c’est un produit.',
      '« En tout » : on réunit, c’est une somme.',
      '« Le reste » : on enlève, c’est une différence.',
    ][kind];
    return makeWave(
      rand,
      { type: 'operation', key, a, b, q },
      forms[kind],
      forms.filter((_, i) => i !== kind).map((t) => [t, why]),
    );
  },
  /** A fraction of a quantity. */
  quantite(rand, { key }) {
    const [a, b] = pick(rand, PAIRS),
      Q = b * int(rand, 2, 9);
    const v = (Q / b) * a;
    return makeWave(rand, { type: 'quantite', key, a, b, q: `${T(F(a, b))} de ${Q}.` }, String(v), [
      [
        String(Q / b + (a === 1 ? 1 : 0)),
        a === 1
          ? `Calcule $${Q} \\div ${b}$.`
          : `C’est $\\frac{1}{${b}}$ de ${Q} : il faut encore multiplier par ${a}.`,
      ],
      [String(Q - v), 'C’est ce qui reste, pas la part demandée.'],
    ]);
  },
  /** What is left after a fraction. */
  reste(rand, { key }) {
    const [a, b] = pick(rand, PAIRS);
    return makeWave(
      rand,
      { type: 'reste', key, a, b, q: `Après avoir pris ${T(F(a, b))}, il reste…` },
      T(sub(F(1), F(a, b))),
      [
        [T(F(a, b)), 'C’est la part prise, pas ce qui reste.'],
        [T(F(1, b - a)), `Le tout vaut $\\frac{${b}}{${b}}$ : retire ${a} de ces ${b} parts.`],
      ],
    );
  },
  /** 1/p of what is left after 1/q — as a fraction of the whole. */
  duReste(rand, { key }) {
    const p = int(rand, 2, 5),
      q = int(rand, 2, 5);
    const left = sub(F(1), F(1, q));
    return makeWave(
      rand,
      {
        type: 'duReste',
        key,
        a: p,
        b: q,
        q: `On prend ${T(F(1, q))}, puis ${T(F(1, p))} de ce qui reste. La seconde part vaut…`,
      },
      T(mul(F(1, p), left)),
      [
        [T(add(F(1, p), F(1, q))), `La seconde fraction porte sur ce qui reste, ${T(left)} : on multiplie.`],
        [T(mul(F(1, p), F(1, q))), `Il reste ${T(left)}, pas ${T(F(1, q))}.`],
      ],
    );
  },
  /** 1/a + 1/a × 1/b: the product first. */
  priorite(rand, { key }) {
    const a = int(rand, 2, 5),
      b = int(rand, 2, 5);
    const prod = mul(F(1, a), F(1, b));
    return makeWave(
      rand,
      { type: 'priorite', key, a, b, q: `$\\frac{1}{${a}} + \\frac{1}{${a}} \\times \\frac{1}{${b}}$` },
      T(add(F(1, a), prod)),
      [
        [
          T(mul(add(F(1, a), F(1, a)), F(1, b))),
          `La multiplication d’abord : $\\frac{1}{${a}} \\times \\frac{1}{${b}}$ vaut ${T(prod)}.`,
        ],
        [T(prod), `Il reste à ajouter $\\frac{1}{${a}}$.`],
      ],
    );
  },
};
