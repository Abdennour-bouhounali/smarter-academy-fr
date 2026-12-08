/**
 * THE QUICK QUESTIONS of lesson `notation-scientifique-en-probleme` — PURE. One generator per kind of bare question: a
 * wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The lanterns of the climb
 * (`world/yard.js › volley`) and the ladder of « Espace jeu » (`world/practice.js`, generated) draw from the same.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight } from '../../../../../../common/gameworld/vault';
import { frTex } from '../../../../../../common/gameworld/grandZoom/rules';

export { isRight };
const M = (s) => `$${s}$`;
const sci = (a, e) => `${frTex(a)} \\times 10^{${e}}`;
const val = (a, e) => Math.round(a * 10 ** e * 1e9) / 1e9;
const MANT = [1.5, 2, 2.4, 3, 3.6, 4, 5.2, 6, 7.5, 8];

export const GENERATORS = {
  /** A decimal number → its scientific notation. */
  ecrire(rand, { key }) {
    const a = pick(rand, MANT);
    const e = pick(rand, [-5, -4, -3, -2, 2, 3, 4, 5, 6]);
    return makeWave(rand, { type: 'ecrire', key, a, b: e, q: M(frTex(val(a, e))) }, M(sci(a, e)), [
      [M(sci(a, e > 0 ? e - 1 : e + 1)), 'Compte les rangs dont la virgule se déplace, un par un.'],
      [M(sci(a * 10, e - 1)), 'Un seul chiffre non nul avant la virgule.'],
    ]);
  },
  /** A scientific notation → its decimal writing. */
  lire(rand, { key }) {
    const a = pick(rand, MANT);
    const e = pick(rand, [-4, -3, -2, 2, 3, 4, 5]);
    return makeWave(rand, { type: 'lire', key, a, b: e, q: M(sci(a, e)) }, M(frTex(val(a, e))), [
      [M(frTex(val(a, e + 1))), `La virgule se déplace de ${Math.abs(e)} rangs, pas un de plus.`],
      [
        M(frTex(val(a, -e))),
        `L’exposant est ${e > 0 ? 'positif : le nombre est grand' : 'négatif : le nombre est petit'}.`,
      ],
    ]);
  },
  /** A product of two numbers in scientific notation (no carry). */
  produit(rand, { key }) {
    const [a, b] = pick(rand, [
      [2, 3],
      [2, 4],
      [1.5, 2],
      [3, 3],
      [2, 2.5],
      [1.2, 5],
      [4, 2],
    ]);
    const m = int(rand, 2, 6);
    const n = pick(rand, [-4, -3, -2, 2, 3, 5]);
    if (m * n === m + n) return null;
    return makeWave(
      rand,
      { type: 'produit', key, a: m, b: n, q: M(`(${sci(a, m)}) \\times (${sci(b, n)})`) },
      M(sci(Math.round(a * b * 10) / 10, m + n)),
      [
        [M(sci(Math.round(a * b * 10) / 10, m * n)), 'Les puissances de dix se multiplient : on ajoute les exposants.'],
        [M(sci(a + b, m + n)), 'Les nombres placés devant se multiplient, ils ne s’ajoutent pas.'],
      ],
    );
  },
  /** Which is the largest? The exponent first. */
  comparer(rand, { key }) {
    const es = [int(rand, -6, -2), int(rand, 2, 4), int(rand, 5, 8)];
    const as = [pick(rand, [7, 8, 9]), pick(rand, [5, 6, 9]), pick(rand, [1.5, 2, 3])];
    return makeWave(
      rand,
      { type: 'comparer', key, a: es[2], b: es[1], q: 'Le plus grand des trois' },
      M(sci(as[2], es[2])),
      [
        [M(sci(as[1], es[1])), 'On compare d’abord les exposants : le plus grand exposant l’emporte.'],
        [M(sci(as[0], es[0])), 'Un exposant négatif : ce nombre est plus petit que $1$.'],
      ],
    );
  },
};
