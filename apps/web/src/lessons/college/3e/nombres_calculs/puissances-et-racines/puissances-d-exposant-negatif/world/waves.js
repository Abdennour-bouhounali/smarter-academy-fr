/**
 * THE QUICK QUESTIONS of lesson `puissances-d-exposant-negatif` — PURE. One generator per kind of bare question (owner: a
 * game against the clock asks ONE bare calculation at a time, taken from the lesson's own computations): a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The lanterns of the climb
 * (`world/yard.js › volley`) and the ladder of « Espace jeu » (`world/practice.js`, generated) draw from the same.
 */
import { int, pick } from '../../../../../../common/gameworld/kit/random';
import { makeWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
const times = (a, k) => Array(k).fill(a).join(' \\times ');
const BASES = [2, 3, 5, 10];

export const GENERATORS = {
  /** A quotient of equal factors: how many remain, and where? */
  quotient(rand, { key }) {
    const a = pick(rand, BASES);
    const m = int(rand, 1, 4);
    const n = int(rand, 1, 5);
    if (m === n) return null;
    const left = Math.abs(m - n);
    const up = m > n;
    const right = up ? times(a, left) : `\\dfrac{1}{${times(a, left)}}`;
    const flip = up ? `\\dfrac{1}{${times(a, left)}}` : times(a, left);
    return makeWave(
      rand,
      { type: 'quotient', key, a, b: m - n, q: M(`\\dfrac{${times(a, m)}}{${times(a, n)}}`) },
      M(right),
      [
        [
          M(flip),
          `Il y a plus de facteurs ${up ? 'en haut' : 'en bas'} : ce qui reste est ${up ? 'au numérateur' : 'au dénominateur'}.`,
        ],
        [M('0'), 'Une paire simplifiée vaut $1$, jamais $0$.'],
      ],
    );
  },
  /** a⁻ⁿ as a fraction. */
  inverse(rand, { key }) {
    const a = pick(rand, [2, 3, 4, 5]);
    const n = int(rand, 1, 3);
    return makeWave(rand, { type: 'inverse', key, a, b: -n, q: M(`${a}^{-${n}}`) }, M(`\\dfrac{1}{${a ** n}}`), [
      [M(`-${a ** n}`), 'Un exposant négatif ne donne pas un nombre négatif : il désigne l’inverse.'],
      [M(`-${a * n}`), `On ne multiplie pas $${a}$ par l’exposant : $${a}^{-${n}}$ est l’inverse de $${a}^{${n}}$.`],
    ]);
  },
  /** 10⁻ⁿ in decimal writing. */
  decimal(rand, { key }) {
    const n = int(rand, 1, 4);
    const dec = (k) => `0{,}${'0'.repeat(k - 1)}1`;
    return makeWave(rand, { type: 'decimal', key, a: 10, b: -n, q: M(`10^{-${n}}`) }, M(dec(n)), [
      [M(dec(n + 1)), `Compte les rangs : ${n} division${n > 1 ? 's' : ''} par $10$ en partant de $1$.`],
      [
        M(`-${10 ** n}`.replace(/\B(?=(\d{3})+$)/g, '\\,')),
        'Le nombre reste positif : il est seulement plus petit que $1$.',
      ],
    ]);
  },
  /** aᵐ × a⁻ⁿ as one power, by counting the factors. */
  produit(rand, { key }) {
    const a = pick(rand, BASES);
    const m = int(rand, 1, 5);
    const n = int(rand, 1, 6);
    if (m === n || m * n === Math.abs(m - n) || m + n === Math.abs(m - n)) return null;
    return makeWave(
      rand,
      { type: 'produit', key, a, b: m - n, q: M(`${a}^{${m}} \\times ${a}^{-${n}}`) },
      M(`${a}^{${m - n}}`),
      [
        [M(`${a}^{${-m * n}}`), 'On ne multiplie pas les exposants : on compte les facteurs qui restent.'],
        [
          M(`${a}^{${m + n}}`),
          `Les ${n} facteurs de $${a}^{-${n}}$ sont au dénominateur : ils se simplifient avec ceux du haut.`,
        ],
      ],
    );
  },
  /** The rules, when there are too many factors to write. */
  regle(rand, { key }) {
    const a = pick(rand, BASES);
    const pow = rand() < 0.4;
    const m = pow ? int(rand, 2, 5) : int(rand, 6, 15);
    const n = pow ? int(rand, 2, 4) : -int(rand, 2, 12);
    if (!pow && m + n === 0) return null;
    if (pow && m + n === m * n) return null;
    return pow
      ? makeWave(rand, { type: 'regle', key, a, b: m * n, q: M(`(${a}^{${m}})^{${n}}`) }, M(`${a}^{${m * n}}`), [
          [M(`${a}^{${m + n}}`), `Ce sont $${n}$ paquets de $${m}$ facteurs : on multiplie.`],
          [
            M(`${a}^{${m ** n > 99 ? m * n + 1 : m ** n}}`),
            `$${n}$ paquets de $${m}$ facteurs font $${m} \\times ${n}$ facteurs.`,
          ],
        ])
      : makeWave(
          rand,
          { type: 'regle', key, a, b: m + n, q: M(`${a}^{${m}} \\times ${a}^{${n}}`) },
          M(`${a}^{${m + n}}`),
          [
            [M(`${a}^{${m - n}}`), `$${a}^{${n}}$ défait des facteurs : $${m} - ${-n}$, pas $${m} + ${-n}$.`],
            [M(`${a}^{${m * n}}`), 'Dans un produit de puissances, on ajoute les exposants.'],
          ],
        );
  },
};
