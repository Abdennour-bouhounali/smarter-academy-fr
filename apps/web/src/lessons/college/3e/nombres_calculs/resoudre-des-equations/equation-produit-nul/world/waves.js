/**
 * THE QUESTIONS OF THE RUNS of lesson `equation-produit-nul` — PURE (`vault/rules.js › makeWave`): one bare question at
 * a time, taken from the lesson's own computations. The yard's runs and the ladder of « Espace jeu » draw from them.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight, V } from '../../../../../../common/gameworld/vault';

export { isRight };
const n = (v) => String(v).replace('-', '−');
const M = (s) => `$${s}$`;
const two = (u, v) => `${n(u)} et ${n(v)}`;
const P = (a, b) => `(${V.lin(a, b)})`;

export const GENERATORS = {
  /** Which of three products is zero? */
  zero(rand, { key }) {
    const a = int(rand, 2, 9),
      b = int(rand, 2, 9),
      c = int(rand, 2, 9);
    return makeWave(
      rand,
      { type: 'zero', key, a, b, q: 'Lequel de ces produits vaut 0 ?' },
      M(`${a} \\times (${b} - ${b})`),
      [
        [M(`(${a} + ${a}) \\times ${c}`), `$${a} + ${a}$ ne vaut pas 0 : aucun facteur n’est nul.`],
        [M(`(-${b}) \\times (-${c})`), 'Deux facteurs négatifs, mais aucun ne vaut 0.'],
      ],
    );
  },
  /** The value of (x − r)(x + s) at one of its zeros, or elsewhere. */
  valeur(rand, { key }) {
    const r = int(rand, 1, 8),
      s = int(rand, 1, 8),
      v = pick(rand, [r, r, -s, r + 1]);
    const val = (v - r) * (v + s);
    return makeWave(
      rand,
      { type: 'valeur', key, a: r, b: s, q: `${M(`${P(1, -r)}${P(1, s)}`)} pour ${M(`x = ${v}`)} vaut…` },
      n(val),
      [
        [n(v - r + (v + s)), 'C’est un PRODUIT : on multiplie les deux facteurs.'],
        [n(val === 0 ? r * s : 0), `Calcule chaque facteur : ${n(v - r)} et ${n(v + s)}.`],
      ],
    );
  },
  /** (x − r)(x + s) = 0. */
  deux(rand, { key }) {
    const r = int(rand, 1, 9),
      s = int(rand, 1, 9);
    if (r === s) return null;
    return makeWave(
      rand,
      { type: 'deux', key, a: r, b: s, q: `Solutions de ${M(`${P(1, -r)}${P(1, s)} = 0`)}.` },
      two(r, -s),
      [
        [two(-r, s), `$x - ${r} = 0$ donne $x = ${r}$ : on résout chaque facteur.`],
        [`${r} seulement`, 'Le second facteur peut valoir 0 lui aussi.'],
      ],
    );
  },
  /** (kx − kr)(x + s) = 0: a coefficient to divide by. */
  coef(rand, { key }) {
    const k = int(rand, 2, 5),
      r = int(rand, 1, 6),
      s = int(rand, 1, 9);
    if (k * r === s || r === s) return null;
    return makeWave(
      rand,
      { type: 'coef', key, a: k, b: r, q: `Solutions de ${M(`${P(k, -k * r)}${P(1, s)} = 0`)}.` },
      two(r, -s),
      [
        [two(k * r, -s), `$${k}x = ${k * r}$ : il reste à diviser par ${k}.`],
        [two(-r, s), 'Résous chaque petite équation : attention aux signes.'],
      ],
    );
  },
  /** x² − kx = 0 : factor out x — never divide by x. */
  commun(rand, { key }) {
    const k = int(rand, 2, 12);
    return makeWave(rand, { type: 'commun', key, a: k, b: 0, q: `Solutions de ${M(`x^2 - ${k}x = 0`)}.` }, two(0, k), [
      [`${k} seulement`, 'En divisant par $x$, on perd la solution 0 : factorise par $x$.'],
      [two(0, -k), `$x - ${k} = 0$ donne $x = ${k}$.`],
    ]);
  },
  /** x² − r² = 0. */
  carres(rand, { key }) {
    const r = int(rand, 2, 12);
    return makeWave(
      rand,
      { type: 'carres', key, a: r, b: 0, q: `Solutions de ${M(`x^2 - ${r * r} = 0`)}.` },
      two(r, -r),
      [
        [`${r} seulement`, `$(x + ${r})(x - ${r}) = 0$ : le facteur $x + ${r}$ peut valoir 0 lui aussi.`],
        [two(r * r, -r * r), `${r * r} est le carré de ${r} : factorise en $(x + ${r})(x - ${r})$.`],
      ],
    );
  },
};
