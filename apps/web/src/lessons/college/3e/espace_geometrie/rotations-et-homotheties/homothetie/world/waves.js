/**
 * THE QUICK QUESTIONS of lesson `homothetie` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 * Every number is an integer of tenths: a ratio of tenths times a whole length, so a product has at most one decimal.
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = ' ';
/** A number of tenths written in a formula: 35 → « 3{,}5 », -20 → « -2 ». */
const tenths = (n) => {
  const s = (Math.abs(n) / 10).toFixed(1).replace(/\.0$/, '').replace('.', '{,}');
  return n < 0 ? `-${s}` : s;
};
const M = (s) => `$${s}$`;
const cm = (s) => `${M(s)}${NB}cm`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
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

/** What is enlarged: [the sentence (k, a)]. */
const IMAGES = [
  (k, a) => `Homothétie de centre $O$, de rapport $${k}$. $OA = ${a}$ cm. Alors $OA'$ vaut :`,
  (k, a) => `Une lampe agrandit une figure : rapport $${k}$. Un côté de $${a}$ cm a pour image :`,
  (k, a) => `Rapport $${k}$ : un segment $[AB]$ de $${a}$ cm a pour image $[A'B']$ de :`,
];

export const GENERATORS = {
  /** A positive ratio and a length: the image's length. */
  image(rand, { key }) {
    const s = int(rand, 0, IMAGES.length - 1);
    const k = int(rand, 12, 40); // tenths
    const a = int(rand, 3, 12);
    if (k % 10 === 0) return null;
    return makeWave(rand, { type: 'image', key, s, k, a, q: IMAGES[s](tenths(k), a) }, cm(tenths(k * a)), [
      [cm(tenths(k + a * 10)), 'Le rapport a été ajouté : une homothétie multiplie les longueurs.'],
      [cm(String(a)), 'Cette longueur n’a pas changé : un rapport différent de $1$ la multiplie.'],
    ]);
  },
  /** A positive ratio: an enlargement or a reduction. */
  nature(rand, { key }) {
    const k = rand() < 0.5 ? int(rand, 2, 9) : int(rand, 11, 35); // tenths
    return makeWave(
      rand,
      { type: 'nature', key, k, q: `Une homothétie de rapport $${tenths(k)}$ est :` },
      k > 10 ? 'un agrandissement' : 'une réduction',
      [
        k > 10
          ? ['une réduction', `$${tenths(k)}$ dépasse $1$ : chaque point s’éloigne du centre.`]
          : ['un agrandissement', `$${tenths(k)}$ est entre $0$ et $1$ : chaque point se rapproche du centre.`],
        ['une symétrie centrale', 'Une symétrie centrale a pour rapport $-1$.'],
      ],
    );
  },
  /** A ratio of any sign: the side of the image. */
  cote(rand, { key }) {
    const k = (rand() < 0.65 ? -1 : 1) * int(rand, 5, 40); // tenths
    if (Math.abs(k) === 10) return null;
    return makeWave(
      rand,
      { type: 'cote', key, k, q: `Homothétie de centre $O$, de rapport $${tenths(k)}$. L’image $M'$ de $M$ est :` },
      k < 0 ? 'de l’autre côté de $O$' : 'du même côté que $M$',
      [
        k < 0
          ? ['du même côté que $M$', 'Le rapport est négatif : la lumière traverse le centre.']
          : ['de l’autre côté de $O$', 'Le rapport est positif : l’image reste sur la demi-droite $[OM)$.'],
        ['sur une droite qui ne passe pas par $O$', 'Le centre, le point et son image sont toujours alignés.'],
      ],
    );
  },
  /** A negative ratio and a distance: the image's distance to the centre. */
  distance(rand, { key }) {
    const k = -int(rand, 15, 50); // tenths
    const a = int(rand, 2, 11);
    if (k % 10 === 0) return null;
    return makeWave(
      rand,
      { type: 'distance', key, k, a, q: `Rapport $${tenths(k)}$, $OM = ${a}$ cm. La distance $OM'$ vaut :` },
      cm(tenths(-k * a)),
      [
        [cm(tenths(k * a)), 'Une distance n’est jamais négative : on multiplie par le rapport sans son signe.'],
        [cm(tenths(a * 10 - k)), 'La valeur du rapport a été ajoutée : une homothétie multiplie.'],
      ],
    );
  },
  /** Two lengths: the ratio. */
  rapport(rand, { key }) {
    const k = 10 * int(rand, 1, 4) + 5; // tenths: 1,5 … 4,5
    const a = 2 * int(rand, 1, 6); // even: the image's distance is whole
    const b = (k * a) / 10;
    const other = rand() < 0.5;
    return makeWave(
      rand,
      {
        type: 'rapport',
        key,
        k,
        a,
        other,
        q: `$OA = ${a}$ cm, $OA' = ${b}$ cm, $A'$ ${other ? 'de l’autre côté de $O$' : 'du même côté que $A$'}. Le rapport est :`,
      },
      M(tenths(other ? -k : k)),
      [
        [
          M(tenths((b - a) * 10 * (other ? -1 : 1))),
          'Les deux distances ont été retranchées : le rapport est un quotient.',
        ],
        [
          M(tenths(other ? k : -k)),
          other
            ? 'L’image est de l’autre côté : le rapport est négatif.'
            : 'L’image est du même côté : le rapport est positif.',
        ],
      ],
    );
  },
};
