/**
 * THE QUESTIONS OF THE RUNS of lesson `equation-x-carre-egal-a` — PURE (`vault/rules.js › makeWave`): one bare question
 * at a time, taken from the lesson's own computations. The yard's runs and the ladder of « Espace jeu » draw from them.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
const two = (u) => `${u} et −${u}`;
const COUNT = ['deux solutions', 'une seule solution', 'aucune solution'];
const WHY = ['Deux nombres opposés ont ce carré.', 'Seul 0 a pour carré 0.', 'Un carré n’est jamais négatif.'];

/** The three answers « two / one / none », the right one first. */
const counted = (rand, base, right) =>
  makeWave(
    rand,
    base,
    COUNT[right],
    COUNT.map((o) => [o, WHY[right]]).filter((_, i) => i !== right),
  );

export const GENERATORS = {
  /** x² = a: how many solutions? */
  combien(rand, { key }) {
    const a = pick(rand, [int(rand, 1, 90), 0, -int(rand, 1, 90), int(rand, 1, 90), -int(rand, 1, 90)]);
    return counted(
      rand,
      { type: 'combien', key, a: Math.abs(a), b: 0, q: `${M(`x^2 = ${a}`)} a…` },
      a > 0 ? 0 : a === 0 ? 1 : 2,
    );
  },
  /** x² + c = 0 or x² − c = 0: the sign is hidden. */
  signe(rand, { key }) {
    const c = int(rand, 1, 12) ** 2,
      plus = rand() < 0.5;
    return counted(
      rand,
      { type: 'signe', key, a: c, b: 0, q: `${M(`x^2 ${plus ? '+' : '-'} ${c} = 0`)} a…` },
      plus ? 2 : 0,
    );
  },
  /** x² = r²: both solutions. */
  parfait(rand, { key }) {
    const r = int(rand, 3, 13);
    return makeWave(rand, { type: 'parfait', key, a: r, b: 0, q: `Solutions de ${M(`x^2 = ${r * r}`)}.` }, two(r), [
      [`${r} seulement`, `$(-${r})^2 = ${r * r}$ aussi : il y a deux solutions.`],
      [two(r * r), `On cherche les nombres dont le CARRÉ est ${r * r}.`],
    ]);
  },
  /** x² = n, n not a perfect square: the exact values. */
  exactes(rand, { key }) {
    const n = pick(rand, [2, 3, 5, 6, 7, 10, 11, 13, 15, 17]);
    return makeWave(
      rand,
      { type: 'exactes', key, a: n, b: 0, q: `Solutions de ${M(`x^2 = ${n}`)}.` },
      `${M(`\\sqrt{${n}}`)} et ${M(`-\\sqrt{${n}}`)}`,
      [
        [`${M(`\\sqrt{${n}}`)} seulement`, 'L’opposé a le même carré : il y a deux solutions.'],
        [`${n} et −${n}`, `Le carré de ${n} est ${n * n}, pas ${n}.`],
      ],
    );
  },
  /** k·x² = k·r²: isolate the square first. */
  ramener(rand, { key }) {
    const k = int(rand, 2, 6),
      r = int(rand, 2, 9);
    return makeWave(
      rand,
      { type: 'ramener', key, a: k, b: r, q: `Solutions de ${M(`${k}x^2 = ${k * r * r}`)}.` },
      two(r),
      [
        [two(r * r), `$x^2 = ${r * r}$ : il reste à chercher les nombres dont le carré est ${r * r}.`],
        [`${r} seulement`, 'L’opposé a le même carré.'],
      ],
    );
  },
};
