/**
 * THE QUICK QUESTIONS of lesson `sections-planes` — PURE. One generator per kind of bare question: a wave is { type,
 * key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = ' ';
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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
const n = (v) => String(Math.round(v * 1e6) / 1e6).replace('.', '{,}');
const cm = (v) => `${M(n(v))}${NB}cm`;

/** A section's nature: [the solid and the plane, the right shape, two slips with their reason]. */
const NATURES = [
  [
    'Un pavé droit coupé parallèlement à une face',
    'un rectangle',
    ['un disque', 'Un pavé n’a pas de face ronde.'],
    ['un triangle', 'La coupe reproduit la face : quatre côtés.'],
  ],
  [
    'Un cylindre coupé perpendiculairement à son axe',
    'un disque',
    ['un rectangle', 'Un rectangle vient d’une coupe parallèle à l’axe.'],
    ['un triangle', 'Le cylindre n’a pas de pointe.'],
  ],
  [
    'Un cylindre coupé parallèlement à son axe',
    'un rectangle',
    ['un disque', 'Un disque vient d’une coupe perpendiculaire à l’axe.'],
    ['un triangle', 'Les génératrices restent parallèles.'],
  ],
  [
    'Une sphère coupée par un plan',
    'un cercle',
    ['un carré', 'La sphère n’a ni face ni arête.'],
    ['un rectangle', 'La sphère n’a ni face ni arête.'],
  ],
  [
    'Une pyramide à base carrée coupée parallèlement à sa base',
    'un carré',
    ['un triangle', 'Un triangle viendrait d’un plan passant par le sommet.'],
    ['un disque', 'La base est carrée, pas ronde.'],
  ],
  [
    'Un cône coupé parallèlement à sa base',
    'un disque',
    ['un triangle', 'Un triangle viendrait d’un plan passant par le sommet.'],
    ['un carré', 'La base du cône est un disque.'],
  ],
];
/** Pythagorean triples (R, OH, r). */
const TRIPLES = [
  [5, 3, 4],
  [10, 8, 6],
  [13, 12, 5],
  [15, 12, 9],
  [25, 24, 7],
  [20, 16, 12],
];

export const GENERATORS = {
  /** The nature of a section. */
  forme(rand, { key }) {
    const s = int(rand, 0, NATURES.length - 1);
    const [what, right, a, b] = NATURES[s];
    return makeWave(rand, { type: 'forme', key, s, q: `${what} donne :` }, right, [a, b]);
  },
  /** A pavé cut parallel to a face: the face's dimensions. */
  cote(rand, { key }) {
    const a = int(rand, 6, 15);
    const b = int(rand, 3, a - 1);
    const c = int(rand, 2, b);
    if (c === b) return null;
    return makeWave(
      rand,
      {
        type: 'cote',
        key,
        a,
        b,
        c,
        q: `Un pavé de ${cm(a)} × ${cm(b)} × ${cm(c)} coupé parallèlement à sa face de ${cm(a)} × ${cm(b)}. La section mesure :`,
      },
      `${cm(a)} sur ${cm(b)}`,
      [
        [`${cm(a)} sur ${cm(c)}`, 'C’est une autre face : le plan n’y est pas parallèle.'],
        [`${cm(b)} sur ${cm(c)}`, 'C’est une autre face : le plan n’y est pas parallèle.'],
      ],
    );
  },
  /** A sphere's circle: R and OH given. */
  rayon(rand, { key }) {
    const s = int(rand, 0, TRIPLES.length - 1);
    const [R, oh, r] = TRIPLES[s];
    return makeWave(
      rand,
      { type: 'rayon', key, s, q: `Sphère de rayon ${cm(R)}, coupée à ${cm(oh)} du centre. Rayon du cercle :` },
      cm(r),
      [
        [cm(R - oh), 'Les longueurs ne se soustraient pas : ce sont leurs carrés.'],
        [cm(R * R - oh * oh), 'C’est $r^2$ : il reste la racine carrée.'],
      ],
    );
  },
  /** OH from a depth: a ball dipped from its top. */
  oh(rand, { key }) {
    const s = int(rand, 0, TRIPLES.length - 1);
    const [R, oh, r] = TRIPLES[s];
    const p = R - oh;
    return makeWave(
      rand,
      {
        type: 'oh',
        key,
        s,
        q: `Boule de rayon ${cm(R)}, coupée à ${cm(p)} sous son point le plus haut. Rayon du disque :`,
      },
      cm(r),
      [
        [cm(Math.round(Math.sqrt(R * R - p * p) * 100) / 100), 'La profondeur a été prise pour OH.'],
        [cm(R), 'C’est le rayon de la boule : le plan ne passe pas par son centre.'],
      ],
    );
  },
  /** A pyramid's or a cone's section: the reduced length. */
  reduit(rand, { key }) {
    const h = [8, 10, 12, 20][int(rand, 0, 3)];
    const d = h / [2, 4][int(rand, 0, 1)];
    const a = [8, 12, 16, 20][int(rand, 0, 3)];
    const side = (a * d) / h;
    return makeWave(
      rand,
      {
        type: 'reduit',
        key,
        a,
        h,
        d,
        q: `Pyramide de base carrée ${cm(a)}, hauteur ${cm(h)}, coupée parallèlement à la base à ${cm(d)} du sommet. Côté de la section :`,
      },
      cm(side),
      [
        [cm(a - d), 'On a soustrait : une réduction multiplie.'],
        [cm(a - side), 'C’est ce qui manque à la base, pas la section.'],
      ],
    );
  },
  /** A reduction's area: k². */
  aire(rand, { key }) {
    const k = [2, 3, 4][int(rand, 0, 2)];
    const A = [36, 48, 64, 96][int(rand, 0, 3)] * k;
    if ((A / (k * k)) % 1) return null;
    return makeWave(
      rand,
      {
        type: 'aire',
        key,
        k,
        A,
        q: `Une pyramide de base ${M(String(A))}${NB}cm² est coupée parallèlement à la base, avec ${M(`k = \\dfrac{1}{${k}}`)}. Aire de la section :`,
      },
      `${M(n(A / (k * k)))}${NB}cm²`,
      [
        [`${M(n(A / k))}${NB}cm²`, 'Une aire est multipliée par $k^2$, pas par $k$.'],
        [`${M(n(A))}${NB}cm²`, 'La section est plus petite que la base.'],
      ],
    );
  },
  /** A receding edge drawn with the coefficient 0,5. */
  fuyante(rand, { key }) {
    const v = int(rand, 3, 12) * 2;
    return makeWave(
      rand,
      {
        type: 'fuyante',
        key,
        v,
        q: `Perspective cavalière, coefficient ${M('0{,}5')} : une fuyante de ${cm(v)} se dessine…`,
      },
      cm(v / 2),
      [
        [cm(v), 'Sur une fuyante, la longueur dessinée n’est pas la vraie.'],
        [cm(v * 2), 'Une fuyante se dessine plus courte, pas plus longue.'],
      ],
    );
  },
  /** A side of the section on a hidden face. */
  cache(rand, { key }) {
    const s = int(rand, 0, 1);
    return makeWave(
      rand,
      {
        type: 'cache',
        key,
        s,
        q: s
          ? 'Un côté de la section posé sur une face vue se dessine :'
          : 'Un côté de la section posé sur une face cachée se dessine :',
      },
      s ? 'en trait plein' : 'en pointillés',
      [
        [
          s ? 'en pointillés' : 'en trait plein',
          s ? 'Les pointillés sont pour ce qui est caché.' : 'Ce côté est caché : il ne se dessine pas en trait plein.',
        ],
        ['pas du tout', 'Sans lui, la section ne se lit plus.'],
      ],
    );
  },
};
