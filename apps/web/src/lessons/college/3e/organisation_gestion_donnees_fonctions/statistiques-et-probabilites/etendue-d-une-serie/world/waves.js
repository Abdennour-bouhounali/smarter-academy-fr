/**
 * THE QUICK QUESTIONS of lesson `etendue-d-une-serie` — PURE. One generator per kind of bare calculation: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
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
const list = (s) => s.map((v) => `$${v}$`).join(' ; ');
const sum = (s) => s.reduce((t, v) => t + v, 0);
/** `n` values that grow, from `start`, by steps of `lo` to `hi`. */
const climb = (rand, n, start, lo, hi) => {
  const s = [start];
  while (s.length < n) s.push(s[s.length - 1] + int(rand, lo, hi));
  return s;
};
/** Ways of writing four and five sorted values out of order; the two ends of the list are never both extremes. */
const FOUR = [
  [1, 3, 0, 2],
  [2, 0, 3, 1],
  [0, 2, 3, 1],
  [2, 3, 0, 1],
];
const FIVE = [
  [4, 2, 1, 0, 3],
  [3, 4, 0, 2, 1],
  [2, 0, 3, 4, 1],
];
const dealt = (rand, ways, s) => ways[int(rand, 0, ways.length - 1)].map((i) => s[i]);

export const GENERATORS = {
  /** The range of four values. */
  etendue(rand, { key }) {
    const s = climb(rand, 4, int(rand, 2, 9), 1, 6);
    const v = dealt(rand, FOUR, s);
    const ends = Math.abs(v[0] - v[3]);
    return makeWave(rand, { type: 'etendue', key, values: v, q: `L’étendue de ${list(v)} :` }, M(s[3] - s[0]), [
      [M(s[3]), 'Ce nombre est la plus grande valeur : l’étendue est un écart entre deux valeurs.'],
      [
        M(ends),
        'Ce nombre est l’écart entre la première et la dernière valeur écrites : ce ne sont pas les deux valeurs extrêmes.',
      ],
    ]);
  },
  /** The greatest value, from the smallest one and the range. */
  borne(rand, { key }) {
    const low = int(rand, 3, 15);
    const e = int(rand, 4, 20);
    if (e === low) return null;
    return makeWave(
      rand,
      { type: 'borne', key, low, e, q: `Plus petite valeur : $${low}$. Étendue : $${e}$. La plus grande valeur :` },
      M(low + e),
      [
        [M(e), 'Ce nombre est l’étendue : c’est un écart, pas une valeur de la série.'],
        [M(Math.abs(e - low)), 'Tu as retiré : la plus grande valeur est au-dessus de la plus petite.'],
      ],
    );
  },
  /** The mean of three or four values. */
  moyenne(rand, { key }) {
    const m = int(rand, 5, 15);
    const a = int(rand, 1, 4);
    const b = int(rand, 1, 4);
    const four = int(rand, 0, 1) === 1;
    const v = four ? [m + a, m - b, m - a, m + b] : [m - a, m + a, m];
    return makeWave(rand, { type: 'moyenne', key, values: v, q: `La moyenne de ${list(v)} :` }, M(m), [
      [M(sum(v)), 'Ce nombre est la somme des valeurs : il reste à la partager.'],
      [
        M(Math.max(...v)),
        'Ce nombre est la plus grande valeur : la moyenne partage la somme entre toutes les valeurs.',
      ],
    ]);
  },
  /** The median of five values that are not written in order. */
  mediane(rand, { key }) {
    const s = climb(rand, 5, int(rand, 1, 8), 1, 4);
    const v = dealt(rand, FIVE, s);
    return makeWave(rand, { type: 'mediane', key, values: v, q: `La médiane de ${list(v)} :` }, M(s[2]), [
      [M(v[2]), 'Ce nombre est au milieu de la liste telle qu’elle est écrite : la série n’est pas rangée.'],
      [M(s[4]), 'Ce nombre est la plus grande valeur : la médiane a autant de valeurs avant elle qu’après elle.'],
    ]);
  },
  /** Two series with the same mean, from their extreme values: the more regular one. */
  regulier(rand, { key }) {
    const m = int(rand, 8, 15);
    const tight = int(rand, 1, 2);
    const wide = int(rand, 4, 7);
    const first = int(rand, 0, 1) === 0;
    const [a, b] = first ? [tight, wide] : [wide, tight];
    const said = (w) => `de $${m - w}$ à $${m + w}$`;
    return makeWave(
      rand,
      {
        type: 'regulier',
        key,
        m,
        spans: [2 * a, 2 * b],
        q: `Même moyenne. Série A : ${said(a)}. Série B : ${said(b)}. La plus régulière :`,
      },
      first ? 'la série A' : 'la série B',
      [
        [
          first ? 'la série B' : 'la série A',
          'L’étendue de cette série est la plus grande : ses valeurs sont les plus dispersées.',
        ],
        ['aucune des deux', 'Leurs étendues sont différentes : l’une a des valeurs plus resserrées que l’autre.'],
      ],
    );
  },
};
