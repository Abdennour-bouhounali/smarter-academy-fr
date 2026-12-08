/**
 * THE QUICK QUESTIONS of lesson `fonction-lineaire` — PURE. One generator per kind of bare calculation: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right.
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) => (i % 2 ? p : p.replace(/ :/g, ' :').replace(/ ([;?!])/g, ' $1')))
    .join('');
const makeWave = (rand, base, right, slips) =>
  rawWave(
    rand,
    { ...base, q: fr(base.q) },
    fr(right),
    slips.map(([t, why]) => [fr(t), fr(why)]),
  );

/** The numbers each kind draws: [lowest, highest] of each. */
export const RANGES = {
  image: { a: [3, 15], x: [3, 9] },
  reconnaitre: { a: [2, 12], b: [1, 9] },
  point: { a: [2, 9], x: [3, 8] },
  coefficient: { a: [3, 12], x: [3, 8] },
  antecedent: { a: [3, 12], x: [4, 15] },
};

/**
 * What each kind SHOWS from its numbers: the question, the right answer, the two wrong ones with their reason. One
 * source for the generators below and for Zéro's voice (`world/voice.js` records a line for every text the last round
 * can show — owner, 2026-12-07: « the questions of la dernière tournée are not being read »).
 */
const TEXTS = {
  image: ({ a, x }) => ({
    q: `$f(x) = ${a}x$ : $f(${x})$`,
    right: M(a * x),
    slips: [
      [M(a + x), `$${a}x$ veut dire $${a} \\times x$ : entre les deux, il y a une multiplication.`],
      [M(a * x + a), 'Tu as compté une fois de trop : multiplie seulement par le nombre donné.'],
    ],
  }),
  reconnaitre: ({ a, b }) => ({
    q: 'Laquelle est une fonction linéaire ?',
    right: M(`${a}x`),
    slips: [
      [M(`${a}x + ${b}`), `Cette fonction ajoute $${b}$ : l’image de $0$ n’est pas $0$.`],
      [M(`x + ${a}`), `Cette fonction ajoute $${a}$ à $x$ : elle ne le multiplie pas.`],
    ],
  }),
  point: ({ a, x }) => ({
    q: `Droite de $f(x) = ${a}x$ : son point d’abscisse $${x}$`,
    right: M(`(${x}\\,;${a * x})`),
    slips: [
      [M(`(${a * x}\\,;${x})`), 'L’abscisse s’écrit en premier : c’est le nombre de départ.'],
      [M(`(${x}\\,;${a + x})`), 'L’ordonnée est l’image de l’abscisse : un produit, pas une somme.'],
    ],
  }),
  coefficient: ({ a, x }) => ({
    q: `$f$ est linéaire et $f(${x}) = ${a * x}$. Son coefficient :`,
    right: M(a),
    slips: [
      [M(a * x - x), 'Le coefficient multiplie le nombre pour donner l’image : on ne soustrait pas.'],
      [M(a * x * x), 'Tu as multiplié l’image par le nombre : pour défaire une multiplication, on divise.'],
    ],
  }),
  antecedent: ({ a, x }) => ({
    q: M(`${a}x = ${a * x}`),
    right: M(`x = ${x}`),
    slips: [
      [M(`x = ${a * x - a}`), `$${a}x$ est un produit : on le défait par une division.`],
      [M(`x = ${x + 1}`), 'Teste cette valeur dans l’équation : les deux membres ne sont pas égaux.'],
    ],
  }),
};

/** Numbers that do not make a fair question (two answers alike, a sum equal to the product). */
const UNFAIR = {
  image: ({ a, x }) => a === x || a + x === a * x,
  reconnaitre: () => false,
  point: ({ a, x }) => a === x,
  coefficient: ({ a, x }) => a * x - x === a || a === x,
  antecedent: ({ a, x }) => a * x - a === x,
};

/** Every set of numbers a kind can draw, fair ones only. */
export function allNumbers(kind) {
  const [[n1, [lo1, hi1]], [n2, [lo2, hi2]]] = Object.entries(RANGES[kind]);
  const out = [];
  for (let u = lo1; u <= hi1; u += 1)
    for (let v = lo2; v <= hi2; v += 1) {
      const p = { [n1]: u, [n2]: v };
      if (!UNFAIR[kind](p)) out.push(p);
    }
  return out;
}

/** What the screen shows for these numbers, French spaces put in: the texts Zéro's voice must match exactly. */
export function shownOf(kind, p) {
  const t = TEXTS[kind](p);
  return { q: fr(t.q), whys: t.slips.map(([, why]) => fr(why)) };
}

const waveOf =
  (kind) =>
  (rand, { key }) => {
    const [[n1, [lo1, hi1]], [n2, [lo2, hi2]]] = Object.entries(RANGES[kind]);
    const p = { [n1]: int(rand, lo1, hi1), [n2]: int(rand, lo2, hi2) };
    if (UNFAIR[kind](p)) return null;
    const t = TEXTS[kind](p);
    return makeWave(rand, { type: kind, key, ...p, q: t.q }, t.right, t.slips);
  };

export const GENERATORS = {
  /** The image of a number by x ↦ ax. */
  image: waveOf('image'),
  /** Which of three expressions is a linear function. */
  reconnaitre: waveOf('reconnaitre'),
  /** The ordinate of the point of abscissa x on the line of x ↦ ax. */
  point: waveOf('point'),
  /** The coefficient from a number and its image. */
  coefficient: waveOf('coefficient'),
  /** The x that gives a value: a·x = c. */
  antecedent: waveOf('antecedent'),
};
