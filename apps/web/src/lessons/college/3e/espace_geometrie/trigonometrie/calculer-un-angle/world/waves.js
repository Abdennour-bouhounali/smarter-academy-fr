/**
 * THE QUICK QUESTIONS of lesson `calculer-un-angle` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 * No figure: a question names the sides by their role, or gives a display of the calculator.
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
const d = (v) => String(v).replace('.', '{,}');
const pick = (rand, list) => list[int(rand, 0, list.length - 1)];

/** The three lines: their name, « son … », their two roles (top, bottom). */
const LINES = [
  ['le cosinus', 'son cosinus', 'côté adjacent', 'hypoténuse'],
  ['le sinus', 'son sinus', 'côté opposé', 'hypoténuse'],
  ['la tangente', 'sa tangente', 'côté opposé', 'côté adjacent'],
];
const TEX = ['\\cos', '\\sin', '\\tan'];
const ARC = ['\\arccos', '\\arcsin', '\\arctan'];
const article = (role) => (role === 'hypoténuse' ? 'l’hypoténuse' : `le ${role}`);
/** Angles whose line is a short decimal: [line, degrees, value]. */
const KNOWN = [
  [1, 30, 0.5],
  [0, 60, 0.5],
  [2, 45, 1],
  [0, 37, 0.8],
  [1, 37, 0.6],
  [1, 53, 0.8],
  [0, 53, 0.6],
];

export const GENERATORS = {
  /** The key that goes back from a line to the angle. */
  touche(rand, { key }) {
    const line = int(rand, 0, 2);
    const other = (line + int(rand, 1, 2)) % 3;
    return makeWave(
      rand,
      {
        type: 'touche',
        key,
        line,
        q: `On connaît ${LINES[line][0]} d’un angle aigu. Pour trouver sa mesure, on utilise la touche :`,
      },
      M(ARC[line]),
      [
        [M(TEX[line]), 'Cette touche part d’un angle et donne un quotient.'],
        [
          M(ARC[other]),
          `Cette touche part ${other === 2 ? 'd’une tangente' : other === 1 ? 'd’un sinus' : 'd’un cosinus'}.`,
        ],
      ],
    );
  },
  /** An acute angle from a value of the table. */
  connu(rand, { key }) {
    const [line, angle, value] = pick(rand, KNOWN);
    const given = value === 0.5 || value === 1 ? '=' : '\\approx';
    return makeWave(
      rand,
      {
        type: 'connu',
        key,
        line,
        angle,
        q: `On donne ${M(`${TEX[line]} ${angle}^\\circ ${given} ${d(value)}`)}. Un angle aigu a pour ${LINES[line][0].replace(/^l[ea] /, '')} ${M(d(value))}. Il mesure${given === '=' ? '' : ' environ'} :`,
      },
      M(`${angle}^\\circ`),
      [
        [M(`${d(value)}^\\circ`), 'Ce nombre est le quotient, pas la mesure de l’angle.'],
        [M(`${90 - angle}^\\circ`), 'Cette mesure est celle de l’autre angle aigu du triangle.'],
      ],
    );
  },
  /** Which line the two known sides give. */
  deux(rand, { key }) {
    const line = int(rand, 0, 2);
    const [, name, top, bottom] = LINES[line];
    const flip = int(rand, 0, 1) === 0;
    const [one, two] = flip ? [bottom, top] : [top, bottom];
    const others = [0, 1, 2].filter((k) => k !== line);
    const needs = (k) => {
      const extra = [LINES[k][2], LINES[k][3]].find((role) => role !== top && role !== bottom);
      return `Ce quotient contient ${article(extra)}, dont la longueur n’est pas connue.`;
    };
    return makeWave(
      rand,
      {
        type: 'deux',
        key,
        line,
        flip,
        q: `On cherche un angle aigu d’un triangle rectangle. Pour cet angle, on connaît ${article(one)} et ${article(two)}. On écrit :`,
      },
      name,
      others.map((k) => [LINES[k][1], needs(k)]),
    );
  },
  /** A display rounded to the degree. */
  degre(rand, { key }) {
    const u = int(rand, 10, 80);
    const h = int(rand, 10, 89);
    const t = Math.floor(h / 10);
    const up = t >= 5;
    return makeWave(
      rand,
      {
        type: 'degre',
        key,
        u,
        h,
        q: `Pour un angle, la calculatrice affiche ${M(`${u}{,}${h}\\ldots`)} Arrondie au degré, sa mesure est :`,
      },
      M(`${up ? u + 1 : u}^\\circ`),
      [
        [
          M(`${up ? u : u + 1}^\\circ`),
          up
            ? `Le chiffre des dixièmes est $${t}$ : ici, l’affichage a été coupé.`
            : `Le chiffre des dixièmes est $${t}$ : il ne fait pas passer au degré suivant.`,
        ],
        [M(`${u}{,}${t}^\\circ`), 'Cette mesure garde un chiffre après la virgule : elle n’est pas arrondie au degré.'],
      ],
    );
  },
  /** A display rounded to the tenth of a degree. */
  dixieme(rand, { key }) {
    const u = int(rand, 10, 80);
    const t = int(rand, 1, 8);
    const c = int(rand, 0, 9);
    const m = int(rand, 1, 9);
    const up = c >= 5;
    return makeWave(
      rand,
      {
        type: 'dixieme',
        key,
        u,
        t,
        c,
        m,
        q: `Pour un angle, la calculatrice affiche ${M(`${u}{,}${t}${c}${m}\\ldots`)} Arrondie au dixième de degré, sa mesure est :`,
      },
      M(`${u}{,}${up ? t + 1 : t}^\\circ`),
      [
        [
          M(`${u}{,}${up ? t : t + 1}^\\circ`),
          up
            ? `Le chiffre des centièmes est $${c}$ : ici, l’affichage a été coupé.`
            : `Le chiffre des centièmes est $${c}$ : il ne fait pas passer au dixième suivant.`,
        ],
        [M(`${t >= 5 ? u + 1 : u}^\\circ`), 'Cette mesure est arrondie au degré, pas au dixième de degré.'],
      ],
    );
  },
};
