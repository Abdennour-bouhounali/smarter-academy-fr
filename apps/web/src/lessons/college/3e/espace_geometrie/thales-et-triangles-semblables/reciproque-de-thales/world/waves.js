/**
 * THE QUICK QUESTIONS of lesson `reciproque-de-thales` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`) draws from them. A wrong answer's `why` says what is wrong with IT, never which answer is right.
 * A generator that deals answers that would not differ returns null (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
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
/** A decimal in a formula: « 2{,}4 ». */
const n = (v) => String(Math.round(v * 100) / 100).replace('.', '{,}');

/** The letters of a configuration: [point of the first line, its other end, the same on the second line]. */
const LETTERS = [
  ['M', 'B', 'N', 'C'],
  ['R', 'T', 'S', 'U'],
  ['E', 'F', 'G', 'H'],
  ['A', 'D', 'K', 'L'],
];

export const GENERATORS = {
  /** The same order on the second line. */
  ordre(rand, { key }) {
    const s = int(rand, 0, LETTERS.length - 1);
    const [m, b, nn, c] = LETTERS[s];
    const nested = rand() < 0.35;
    const q = nested
      ? `$O, ${m}, ${b}$ dans cet ordre. Le même ordre, sur l’autre droite :`
      : `$${m}, O, ${b}$ dans cet ordre. Le même ordre, sur l’autre droite :`;
    return nested
      ? makeWave(rand, { type: 'ordre', key, s, q }, `$O, ${nn}, ${c}$`, [
          [`$${nn}, O, ${c}$`, `Ici $O$ est entre $${nn}$ et $${c}$, pas sur la première droite.`],
          [`$O, ${c}, ${nn}$`, `Ici $${c}$ est entre $O$ et $${nn}$.`],
        ])
      : makeWave(rand, { type: 'ordre', key, s, q }, `$${nn}, O, ${c}$`, [
          [`$O, ${nn}, ${c}$`, `Ici $O$ n’est pas entre $${nn}$ et $${c}$.`],
          [`$${nn}, ${c}, O$`, `Ici $${c}$ est au milieu, pas $O$.`],
        ]);
  },
  /** Three points on a line: the one between the two others. */
  milieu(rand, { key }) {
    const s = int(rand, 0, LETTERS.length - 1);
    const [m, b] = LETTERS[s];
    return makeWave(
      rand,
      { type: 'milieu', key, s, q: `Sur une droite, $O$ est entre $${m}$ et $${b}$. L’ordre des points :` },
      `$${m}, O, ${b}$`,
      [
        [`$O, ${m}, ${b}$`, `Ici $${m}$ serait entre $O$ et $${b}$.`],
        [`$${m}, ${b}, O$`, `Ici $${b}$ serait au milieu.`],
      ],
    );
  },
  /** Two ratios, the same order: parallel or not. */
  rapport(rand, { key }) {
    const p = int(rand, 3, 9);
    const qq = p + int(rand, 1, 5);
    const u = int(rand, 2, 6);
    const v = u + int(rand, 1, 4);
    const equal = rand() < 0.5;
    const OM = p * u;
    const OB = qq * u;
    const ON = p * v + (equal ? 0 : 1);
    const OC = qq * v;
    const q = `Même ordre, $OM = ${OM}$, $OB = ${OB}$, $ON = ${ON}$, $OC = ${OC}$. $(MN)$ et $(BC)$ sont…`;
    return equal
      ? makeWave(rand, { type: 'rapport', key, q }, 'parallèles', [
          ['pas parallèles', `$\\dfrac{${OM}}{${OB}}$ et $\\dfrac{${ON}}{${OC}}$ sont égaux.`],
          ['on ne peut pas savoir', 'L’ordre et les deux rapports suffisent pour conclure.'],
        ])
      : makeWave(rand, { type: 'rapport', key, q }, 'pas parallèles', [
          ['parallèles', `$${OM} \\times ${OC}$ et $${OB} \\times ${ON}$ ne sont pas égaux.`],
          ['on ne peut pas savoir', 'Deux rapports différents suffisent pour conclure.'],
        ]);
  },
  /** The cross products of two ratios. */
  croix(rand, { key }) {
    const a = int(rand, 3, 9) + int(rand, 0, 9) / 10;
    const b = int(rand, 10, 19);
    const c = int(rand, 4, 12);
    const d = int(rand, 10, 25);
    const r1 = (x, y) => n(Math.round(x * y * 100) / 100);
    return makeWave(
      rand,
      { type: 'croix', key, q: `Pour comparer $\\dfrac{${n(a)}}{${b}}$ et $\\dfrac{${c}}{${d}}$, on compare…` },
      `$${n(a)} \\times ${d} = ${r1(a, d)}$ et $${b} \\times ${c} = ${b * c}$`,
      [
        [
          `$${n(a)} \\times ${c}$ et $${b} \\times ${d}$`,
          'On multiplie en croix : le haut de l’un par le bas de l’autre.',
        ],
        [`$${b} - ${n(a)}$ et $${d} - ${c}$`, 'Des différences ne disent rien des rapports.'],
      ],
    );
  },
  /** The property cited, the conclusion written. */
  preuve(rand, { key }) {
    const s = int(rand, 0, 2);
    if (s === 0)
      return makeWave(
        rand,
        { type: 'preuve', key, s, q: 'Pour démontrer que $(MN) \\parallel (BC)$, on cite…' },
        'la réciproque du théorème de Thalès',
        [
          ['le théorème de Thalès', 'Il part de droites parallèles : c’est ce qu’on veut démontrer.'],
          ['le théorème de Pythagore', 'Il parle d’un triangle rectangle.'],
        ],
      );
    if (s === 1)
      return makeWave(
        rand,
        { type: 'preuve', key, s, q: 'Avant de comparer les rapports, on vérifie…' },
        'que les points sont alignés dans le même ordre',
        [
          ['que les droites sont parallèles', 'C’est ce qu’on veut démontrer.'],
          ['que $OM < OB$', 'Rien n’exige que $OM$ soit le plus petit.'],
        ],
      );
    return makeWave(
      rand,
      { type: 'preuve', key, s, q: 'Même ordre, $\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$. Donc…' },
      '$(MN) \\parallel (BC)$',
      [
        ['$\\dfrac{OM}{OB} = \\dfrac{ON}{OC}$', 'C’est une donnée, pas la conclusion.'],
        ['$(MN)$ et $(BC)$ se coupent', 'Des rapports égaux dans le même ordre ne les font pas se couper.'],
      ],
    );
  },
};
