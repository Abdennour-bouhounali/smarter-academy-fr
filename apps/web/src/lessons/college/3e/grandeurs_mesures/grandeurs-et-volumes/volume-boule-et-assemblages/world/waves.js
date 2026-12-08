/**
 * THE QUICK QUESTIONS of lesson `volume-boule-et-assemblages` — PURE. One generator per kind of bare question: a
 * wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of
 * « Espace jeu » (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT,
 * never which answer is right. A generator that deals numbers whose three answers would not differ returns null
 * (dealt again). No figure: a question names its solid in words.
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const M = (s) => `$${s}$`;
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
const pick = (rand, list) => list[int(rand, 0, list.length - 1)];
const d = (v) => String(v).replace('.', '{,}');
const CM = ' cm';

/** A ball's formula with its radius: « \dfrac{4}{3} \times \pi \times 5^3 ». */
const law = (coef, base, exp) => M(`${coef} \\times \\pi \\times ${base}^${exp}`);
/** Round solids whose volume is a whole number of π: [words, k, slip, why the slip is off, slip, why]. */
const ROUND = [
  (r, h) => [
    `Un cylindre a pour rayon ${M(r)}${CM} et pour hauteur ${M(h)}${CM}. Son volume exact, en cm³, est :`,
    r * r * h,
    [r * h, 'Le rayon n’a pas été élevé au carré.'],
    [2 * r * h, 'Le rayon a été doublé, pas élevé au carré.'],
  ],
  (r, h) => [
    `Un cône a pour rayon ${M(r)}${CM} et pour hauteur ${M(3 * h)}${CM}. Son volume exact, en cm³, est :`,
    r * r * h,
    [3 * r * r * h, 'Ce nombre est celui du cylindre de même base et de même hauteur : il manque le tiers.'],
    [r * h, 'Le rayon n’a pas été élevé au carré.'],
  ],
  (r) => [
    `Une boule a pour rayon ${M(3 * r)}${CM}. Son volume exact, en cm³, est :`,
    36 * r ** 3,
    [12 * r * r, 'Le rayon a été élevé au carré : un volume demande le cube.'],
    [27 * r ** 3, 'Ce nombre est le cube du rayon : il manque les quatre tiers.'],
  ],
  (r) => [
    `Une demi-boule a pour rayon ${M(3 * r)}${CM}. Son volume exact, en cm³, est :`,
    18 * r ** 3,
    [36 * r ** 3, 'Ce nombre est celui de la boule entière.'],
    [9 * r ** 3, 'Ce nombre est le quart de la boule, pas sa moitié.'],
  ],
];
/** A part of a solid described by its faces: [the description, its name, two names that do not fit and why]. */
const PARTS = [
  [
    'deux disques face à face, de même rayon',
    'un cylindre',
    ['un cône', 'Ce solide n’a qu’un disque et se termine par une pointe.'],
    ['une boule', 'Ce solide n’a aucune face plane.'],
  ],
  [
    'un disque et, en face, une pointe',
    'un cône',
    ['un cylindre', 'Ce solide a deux disques face à face.'],
    ['une pyramide', 'La base de ce solide a des côtés droits, ce n’est pas un disque.'],
  ],
  [
    'une seule face plane, un disque, sous un dôme',
    'une demi-boule',
    ['une boule', 'Ce solide n’a aucune face plane.'],
    ['un cône', 'Ce solide se termine par une pointe, pas par un dôme.'],
  ],
  [
    'six faces, toutes rectangulaires',
    'un pavé droit',
    ['une pyramide', 'Ce solide se termine par une pointe.'],
    ['un cylindre', 'Ce solide a deux disques pour bases.'],
  ],
  [
    'une base carrée et quatre faces triangulaires qui se rejoignent en une pointe',
    'une pyramide',
    ['un cône', 'La base de ce solide est un disque.'],
    ['un pavé droit', 'Toutes les faces de ce solide sont des rectangles.'],
  ],
  [
    'aucune face plane : elle est ronde de tous les côtés',
    'une boule',
    ['une demi-boule', 'Ce solide a une face plane, un disque.'],
    ['un cylindre', 'Ce solide a deux faces planes, deux disques.'],
  ],
];
/** Two parts and what is done with them: [the sentence, full on full?]. */
const PAIRS = [
  ['Une balise est faite d’un cylindre de volume $A$ surmonté d’un cône de volume $B$', true],
  ['Un silo est fait d’un cylindre de volume $A$ surmonté d’une demi-boule de volume $B$', true],
  ['Un bloc de volume $A$ est creusé d’une demi-boule de volume $B$', false],
  ['Un cylindre de volume $A$ est percé d’un trou de volume $B$', false],
  ['Une tour est faite d’un pavé droit de volume $A$ surmonté d’une pyramide de volume $B$', true],
  ['Un cube de volume $A$ est creusé d’un cône de volume $B$', false],
];

export const GENERATORS = {
  /** The formula of the ball, with a radius. */
  formule(rand, { key }) {
    const r = int(rand, 2, 9);
    return makeWave(
      rand,
      { type: 'formule', key, r, q: `Une boule a pour rayon ${M(r)}${CM}. Son volume, en cm³, est :` },
      law('\\dfrac{4}{3}', r, 3),
      [
        [law('\\dfrac{4}{3}', r, 2), 'Le rayon est élevé au carré : un volume demande le cube.'],
        [law('4', r, 2), 'Cette formule donne une aire, celle de la sphère, pas un volume.'],
      ],
    );
  },
  /** A diameter on the statement: the number the formula raises to the cube. */
  rayon(rand, { key }) {
    const r = int(rand, 2, 9);
    return makeWave(
      rand,
      { type: 'rayon', key, r, q: `Une boule a pour diamètre ${M(2 * r)}${CM}. Son volume, en cm³, est :` },
      law('\\dfrac{4}{3}', r, 3),
      [
        [law('\\dfrac{4}{3}', 2 * r, 3), 'Ce calcul part du diamètre : la formule demande le rayon.'],
        [law('\\dfrac{4}{3}', 4 * r, 3), 'Le diamètre a été doublé : le rayon en est la moitié.'],
      ],
    );
  },
  /** The exact volume of a round solid, in π. */
  exact(rand, { key }) {
    const s = int(rand, 0, ROUND.length - 1);
    // a cylinder or a cone of radius 1 or 2 would give two answers the same number
    const r = s < 2 ? int(rand, 3, 5) : int(rand, 1, 2);
    const h = int(rand, 2, 6);
    const [q, k, ...slips] = ROUND[s](r, h);
    return makeWave(
      rand,
      { type: 'exact', key, s, r, h, q },
      M(`${k}\\pi`),
      slips.map(([v, why]) => [M(`${v}\\pi`), why]),
    );
  },
  /** A calculator's display to round. */
  arrondi(rand, { key }) {
    const k = int(rand, 2, 60);
    const digits = int(rand, 0, 1);
    const value = k * Math.PI;
    const p = 10 ** digits;
    const scaled = value * p;
    // a display too near a half-way point is dealt again
    if (Math.abs(scaled - Math.floor(scaled) - 0.5) < 0.05) return null;
    const right = Math.round(scaled) / p;
    const down = Math.floor(scaled) / p;
    const other = right === down ? (Math.floor(scaled) + 1) / p : down;
    const shown = `${d((Math.floor(value * 1000) / 1000).toFixed(3))}\\ldots`;
    return makeWave(
      rand,
      {
        type: 'arrondi',
        key,
        k,
        digits,
        q: `La calculatrice affiche ${M(`${k}\\pi = ${shown}`)} L’arrondi ${digits ? 'au dixième' : 'à l’unité'} est :`,
      },
      M(d(right)),
      [
        [
          M(d(other)),
          right === down
            ? 'Le chiffre qui suit est plus petit que $5$ : on n’arrondit pas au-dessus.'
            : 'L’affichage a été coupé : le chiffre qui suit décide de l’arrondi.',
        ],
        [
          M(d(Math.round(scaled * 10) / (p * 10))),
          `Ce nombre garde un chiffre de trop pour un arrondi ${digits ? 'au dixième' : 'à l’unité'}.`,
        ],
      ],
    );
  },
  /** A part of a solid, named from its faces. */
  parties(rand, { key }) {
    const s = int(rand, 0, PARTS.length - 1);
    const [faces, right, ...slips] = PARTS[s];
    return makeWave(
      rand,
      { type: 'parties', key, s, q: `Une partie d’un solide a ${faces}. Cette partie est :` },
      right,
      slips,
    );
  },
  /** Two volumes: added, or one taken away. */
  somme(rand, { key }) {
    const s = int(rand, 0, PAIRS.length - 1);
    const [text, plus] = PAIRS[s];
    const b = int(rand, 2, 9) * pick(rand, [1, 2, 5]);
    const a = b + int(rand, 3, 12) * pick(rand, [2, 5]);
    const cm = (v) => `${M(`${v}\\pi`)}${CM}³`;
    const q = `${text.replace('$A$', cm(a)).replace('$B$', cm(b))}. Le volume de matière, en cm³, est :`;
    return makeWave(rand, { type: 'somme', key, s, a, b, q }, M(`${plus ? a + b : a - b}\\pi`), [
      [
        M(`${plus ? a - b : a + b}\\pi`),
        plus
          ? 'Un volume a été retranché : ici, les deux parties sont pleines.'
          : 'Le volume du creux a été ajouté : là où le solide est creusé, il n’y a pas de matière.',
      ],
      [M(`${a}\\pi`), 'Ce nombre est le volume d’une seule des deux parties.'],
    ]);
  },
};
