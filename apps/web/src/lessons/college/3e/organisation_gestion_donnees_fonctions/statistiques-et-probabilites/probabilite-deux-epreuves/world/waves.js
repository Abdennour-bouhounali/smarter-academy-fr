/**
 * THE QUICK QUESTIONS of lesson `probabilite-deux-epreuves` — PURE. One generator per kind of bare calculation: a wave
 * is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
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
  new Set([right, ...slips.map((s) => s[0])]).size < 3
    ? null
    : rawWave(
        rand,
        { ...base, q: fr(base.q) },
        fr(right),
        slips.map(([t, why]) => [fr(t), fr(why)]),
      );
const frac = (a, n) => M(`\\dfrac{${a}}{${n}}`);
/** How many of the n × n cells of two draws among 1 … n have the sum s. */
export const sumsOf = (n, s) => {
  let k = 0;
  for (let x = 1; x <= n; x += 1) if (s - x >= 1 && s - x <= n) k += 1;
  return k;
};
const SQUARES = [9, 16, 25, 36];

export const GENERATORS = {
  /** The number of cells of the table of two experiments: the product, not the sum. */
  cases(rand, { key }) {
    const a = int(rand, 2, 6);
    const b = int(rand, 2, 6);
    return makeWave(
      rand,
      {
        type: 'cases',
        key,
        a,
        b,
        q: `Une première épreuve a $${a}$ issues, une seconde en a $${b}$. Le nombre de cases de leur tableau à double entrée :`,
      },
      M(a * b),
      [
        [
          M(a + b),
          'Les lignes et les colonnes ne s’ajoutent pas : chaque ligne a autant de cases qu’il y a de colonnes.',
        ],
        [M((a + 1) * (b + 1)), 'Les en-têtes des lignes et des colonnes ne sont pas des issues.'],
      ],
    );
  },
  /** Two draws among 1 … n, their sum: the favourable cells over all the cells. */
  somme(rand, { key }) {
    const n = int(rand, 3, 6);
    const s = int(rand, 3, 2 * n - 1);
    const k = sumsOf(n, s);
    return makeWave(
      rand,
      {
        type: 'somme',
        key,
        n,
        s,
        q: `On fait tourner deux roues numérotées de $1$ à $${n}$ et on ajoute. $p(\\text{somme} = ${s})$ :`,
      },
      frac(k, n * n),
      [
        [
          frac(1, 2 * n - 1),
          'Les sommes n’ont pas toutes autant de chances : ce sont les cases qui sont équiprobables.',
        ],
        [frac(k, 2 * n), `Le tableau a $${n}$ lignes de $${n}$ cases : ses cases ne se comptent pas en ajoutant.`],
      ],
    );
  },
  /** The same face twice. */
  double(rand, { key }) {
    const n = int(rand, 3, 6);
    return makeWave(
      rand,
      {
        type: 'double',
        key,
        n,
        q: `On fait tourner deux roues numérotées de $1$ à $${n}$. La probabilité d’obtenir deux fois le même nombre :`,
      },
      frac(n, n * n),
      [
        [frac(1, n * n), 'Cette fraction ne compte qu’une seule case, alors que chaque nombre peut sortir deux fois.'],
        [frac(n, 2 * n), `Le tableau a $${n}$ lignes de $${n}$ cases.`],
      ],
    );
  },
  /** A wheel spun twice: never a star. */
  aucun(rand, { key }) {
    const n = int(rand, 3, 6);
    const k = int(rand, 1, n - 2);
    const rest = n - k;
    return makeWave(
      rand,
      {
        type: 'aucun',
        key,
        n,
        k,
        q: `Une roue a $${n}$ parts égales, dont $${k}$ avec une étoile. On la lance deux fois. $p(\\text{aucune étoile})$ :`,
      },
      frac(rest * rest, n * n),
      [
        [
          frac(rest, n * n),
          'Chaque part sans étoile du premier lancer se croise avec chaque part sans étoile du second.',
        ],
        [frac(k * k, n * n), 'Cette fraction compte les cases où l’étoile sort aux deux lancers.'],
      ],
    );
  },
  /** « At least once » from the probability of « never ». */
  aumoins(rand, { key }) {
    const n = SQUARES[int(rand, 0, 3)];
    const a = int(rand, 1, n - 1);
    return makeWave(
      rand,
      {
        type: 'aumoins',
        key,
        a,
        n,
        q: `Sur deux lancers, $p(\\text{aucune étoile}) = \\dfrac{${a}}{${n}}$. La probabilité d’obtenir au moins une étoile :`,
      },
      frac(n - a, n),
      [
        [frac(a, n), 'C’est la probabilité de n’en obtenir aucune.'],
        [frac(n - a, a), 'Un événement et son contraire ont le même dénominateur.'],
      ],
    );
  },
};
