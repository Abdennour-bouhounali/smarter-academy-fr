/**
 * THE QUICK QUESTIONS of lesson `lire-une-fonction` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A slip's sentence says what is wrong with THAT answer, never which
 * one is right.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;

/** Functions of the form a·x(b − x): their TeX and their value. */
const product = (a, b) => ({ tex: `${a === 1 ? '' : a}x(${b} - x)`, f: (x) => a * x * (b - x) });

export const GENERATORS = {
  /** An image computed from the expression, to fill a column of the table. */
  valeur(rand, { key }) {
    const a = int(rand, 1, 5);
    const b = int(rand, 6, 10);
    const x = int(rand, 1, b - 1);
    const { tex, f } = product(a, b);
    const right = f(x);
    const noParen = a * x * b - x; // the parenthesis forgotten
    const sum = a * x + (b - x); // the product read as a sum
    return makeWave(rand, { type: 'valeur', key, a: x, b: right, q: M(`f(x) = ${tex} \\quad f(${x}) =`) }, M(right), [
      [M(noParen), `La parenthèse s’est perdue : $(${b} - ${x})$ se calcule avant de multiplier.`],
      [M(sum), 'Entre $x$ et la parenthèse, il y a un signe $\\times$ caché : on multiplie, on n’ajoute pas.'],
    ]);
  },
  /** A point of the curve read as an image. */
  point(rand, { key }) {
    const x = int(rand, 1, 9);
    const y = int(rand, 2, 20);
    if (x === y) return null;
    return makeWave(
      rand,
      { type: 'point', key, a: x, b: y, q: M(`A(${x}\\,;\\,${y}) \\text{ est sur la courbe de } f`) },
      M(`f(${x}) = ${y}`),
      [
        [M(`f(${y}) = ${x}`), 'Les deux nombres sont échangés : le nombre entre parenthèses est l’abscisse.'],
        [M(`f(0) = ${y}`), `Le point $A$ n’est pas sur l’axe vertical : son abscisse n’est pas $0$.`],
      ],
    );
  },
  /** The antecedents of a number in a short table. */
  antecedent(rand, { key }) {
    const b = pick(rand, [6, 8, 10]);
    const { f } = product(1, b);
    const x = int(rand, 1, b / 2 - 1);
    const y = f(x);
    const other = b - x;
    const q = `f(${x}) = ${y} \\quad f(${b / 2}) = ${f(b / 2)} \\quad f(${other}) = ${y} \\qquad \\text{antécédents de } ${y} \\,?`;
    return makeWave(rand, { type: 'antecedent', key, a: x, b: other, q: M(q) }, M(`${x} \\text{ et } ${other}`), [
      [M(`${x} \\text{ seulement}`), 'Regarde toute la liste : le même nombre peut revenir plus loin.'],
      [M(String(f(b / 2))), 'Ce nombre est une image, pas un nombre qui entre.'],
    ]);
  },
  /** How many antecedents: as many as the times the level line meets the curve. */
  combien(rand, { key }) {
    const n = int(rand, 1, 3);
    const y = 5 * int(rand, 2, 12);
    const word = ['', 'un', 'deux', 'trois'];
    const q = `\\text{la ligne à la hauteur } ${y} \\text{ touche la courbe en ${word[n]} point${n > 1 ? 's' : ''}}`;
    const right = `${n} \\text{ antécédent${n > 1 ? 's' : ''}}`;
    const wrong1 = n === 1 ? '2 \\text{ antécédents}' : '1 \\text{ antécédent}';
    return makeWave(rand, { type: 'combien', key, a: n, b: y, q: M(q) }, M(right), [
      [M(wrong1), 'Compte les points où la ligne touche la courbe : un point, un antécédent.'],
      [M(`${y} \\text{ antécédents}`), 'Ce nombre est la hauteur de la ligne, pas un nombre de points.'],
    ]);
  },
  /** A reading said with its units. */
  unite(rand, { key }) {
    const [ux, uy, what] = pick(rand, [
      ['min', 'm', 'h'],
      ['h', '°C', 'T'],
      ['min', 'cL', 'v'],
      ['h', 'km', 'd'],
    ]);
    const x = int(rand, 2, 9);
    const y = 5 * int(rand, 3, 20);
    const u = (n, t) => `${n}\\ \\text{${t}}`;
    return makeWave(
      rand,
      {
        type: 'unite',
        key,
        a: x,
        b: y,
        q: M(`${what}(${x}) = ${y} \\quad (x \\text{ en ${ux}}, \\ ${what}(x) \\text{ en ${uy}})`),
      },
      M(`${u(x, ux)} \\to ${u(y, uy)}`),
      [
        [
          M(`${u(y, ux)} \\to ${u(x, uy)}`),
          'Les deux nombres sont échangés : le nombre entre parenthèses est la durée.',
        ],
        [M(`${u(x, uy)} \\to ${u(y, ux)}`), 'Les unités sont échangées : chaque nombre garde l’unité de son axe.'],
      ],
    );
  },
};
