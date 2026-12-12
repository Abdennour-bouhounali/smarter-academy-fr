/**
 * THE QUICK QUESTIONS of lesson `probabilite-une-epreuve` — PURE. One generator per kind of bare calculation: a wave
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
const TOTALS = [8, 10, 12, 15, 20];
const COLOURS = ['rouges', 'bleus', 'verts', 'jaunes'];

export const GENERATORS = {
  /** The number of outcomes when the colour of a token is noted: the colours, not the tokens. */
  issues(rand, { key }) {
    const k = int(rand, 2, 4);
    const counts = Array.from({ length: k }, () => int(rand, 2, 6));
    const total = counts.reduce((t, v) => t + v, 0);
    const bag = counts.map((c, i) => `$${c}$ jetons ${COLOURS[i]}`).join(', ');
    return makeWave(
      rand,
      {
        type: 'issues',
        key,
        counts,
        q: `Un sac contient ${bag}. On tire un jeton et on note sa couleur. Le nombre d’issues :`,
      },
      M(k),
      [
        [M(total), 'Ce nombre compte les jetons : ici, une issue est une couleur.'],
        [M(counts[0]), 'Ce nombre compte les jetons d’une seule couleur.'],
      ],
    );
  },
  /** A fair die stuck with three animals: are the animals equally likely? */
  equi(rand, { key }) {
    const same = int(rand, 0, 2) === 0;
    const a = int(rand, 1, 4);
    const b = same ? a : a + int(rand, 1, 3);
    const c = same ? a : int(rand, 1, 4);
    const n = a + b + c;
    const base = {
      type: 'equi',
      key,
      parts: [a, b, c],
      q: `Un dé équilibré a $${n}$ faces : $${a}$ lapins, $${b}$ tortues, $${c}$ renards. On note l’animal. Les trois animaux :`,
    };
    return same
      ? makeWave(rand, base, 'sont équiprobables', [
          ['ne sont pas équiprobables', 'Chaque animal est sur le même nombre de faces.'],
          [
            `ont chacune la probabilité $\\dfrac{1}{${n}}$`,
            'Cette probabilité est celle d’une seule face, pas d’un animal.',
          ],
        ])
      : makeWave(rand, base, 'ne sont pas équiprobables', [
          ['sont équiprobables', 'Les animaux ne sont pas sur le même nombre de faces.'],
          [
            'ont chacune la probabilité $\\dfrac{1}{3}$',
            'Ce serait vrai si chaque animal était sur le même nombre de faces.',
          ],
        ]);
  },
  /** A probability by counting: favourable over possible. */
  proba(rand, { key }) {
    const n = TOTALS[int(rand, 0, 4)];
    const a = int(rand, 1, n - 1);
    return makeWave(
      rand,
      {
        type: 'proba',
        key,
        a,
        n,
        q: `Un sac contient $${n}$ tuiles de lettres, dont $${a}$ voyelles. On en tire une au hasard. $p(\\text{voyelle})$ :`,
      },
      frac(a, n),
      [
        [frac(a, n - a), 'Le dénominateur compte toutes les issues possibles, pas seulement les autres.'],
        [frac(n - a, n), 'Cette fraction compte les tuiles qui ne sont pas des voyelles.'],
      ],
    );
  },
  /** An event made of two colours. */
  union(rand, { key }) {
    const a = int(rand, 1, 5);
    const b = int(rand, 1, 5);
    const c = int(rand, 2, 6);
    const n = a + b + c;
    return makeWave(
      rand,
      {
        type: 'union',
        key,
        balls: [a, b, c],
        q: `Une urne contient $${a}$ boules rouges, $${b}$ boules bleues et $${c}$ boules vertes. On en tire une au hasard. $p(\\text{rouge ou bleue})$ :`,
      },
      frac(a + b, n),
      [
        [frac(a, n), 'Cette fraction ne compte que les boules rouges.'],
        [frac(a + b, c), 'Le dénominateur compte toutes les boules.'],
      ],
    );
  },
  /** The probability of the contrary event. */
  contraire(rand, { key }) {
    const n = TOTALS[int(rand, 0, 4)];
    const a = int(rand, 1, n - 1);
    return makeWave(
      rand,
      {
        type: 'contraire',
        key,
        a,
        n,
        q: `Un événement $A$ a pour probabilité $\\dfrac{${a}}{${n}}$. La probabilité de son événement contraire :`,
      },
      frac(n - a, n),
      [
        [frac(a, n), 'C’est la probabilité de $A$ : son contraire a le reste.'],
        [frac(n - a, a), 'Un événement et son contraire ont le même dénominateur.'],
      ],
    );
  },
};
