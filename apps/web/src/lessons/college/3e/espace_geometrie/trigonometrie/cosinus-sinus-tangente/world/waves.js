/**
 * THE QUICK QUESTIONS of lesson `cosinus-sinus-tangente` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
 * No figure: a question names the sides by their role, or gives the lengths in words.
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
            .replace(/ :/g, '\u00a0:')
            .replace(/ ([;?!])/g, '\u202f$1')
            .replace(/« /g, '«\u00a0')
            .replace(/ »/g, '\u00a0»'),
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

/** The three roles of a side for an acute angle, and what tells each apart. */
const ROLES = [
  ['l’hypoténuse', 'est en face de l’angle droit'],
  ['le côté adjacent', 'touche l’angle, sans être l’hypoténuse'],
  ['le côté opposé', 'est en face de l’angle'],
];
const WRONG_ROLE = [
  'L’hypoténuse est en face de l’angle droit, quel que soit l’angle aigu regardé.',
  'Le côté adjacent touche le sommet de l’angle regardé.',
  'Le côté opposé ne touche pas le sommet de l’angle regardé.',
];
/** The three lines: their name, their two roles (top, bottom). */
const LINES = [
  ['le cosinus', 'côté adjacent', 'hypoténuse'],
  ['le sinus', 'côté opposé', 'hypoténuse'],
  ['la tangente', 'côté opposé', 'côté adjacent'],
];
const TEX = ['\\cos', '\\sin', '\\tan'];
const frac = (a, b) => `\\dfrac{\\text{${a}}}{\\text{${b}}}`;
/** Whole triples (adjacent, opposite, hypotenuse) whose quotients by the hypotenuse are decimals. */
const TRIPLES = [
  [4, 3, 5],
  [8, 6, 10],
  [12, 16, 20],
  [24, 7, 25],
  [15, 20, 25],
  [16, 12, 20],
];
/** Angles whose line is a short decimal: [line, degrees, value]. */
const KNOWN = [
  [0, 60, 0.5],
  [1, 30, 0.5],
  [2, 45, 1],
  [0, 37, 0.8],
  [1, 37, 0.6],
  [2, 37, 0.75],
];

export const GENERATORS = {
  /** The name of a side, from what tells it apart. */
  nom(rand, { key }) {
    const r = int(rand, 0, 2);
    const others = [0, 1, 2].filter((k) => k !== r);
    return makeWave(
      rand,
      {
        type: 'nom',
        key,
        r,
        q: `Dans un triangle rectangle, pour un angle aigu, le côté qui ${ROLES[r][1]} s’appelle :`,
      },
      ROLES[r][0],
      others.map((k) => [ROLES[k][0], WRONG_ROLE[k]]),
    );
  },
  /** A line as a quotient of two roles. */
  quotient(rand, { key }) {
    const line = int(rand, 0, 2);
    const [name, top, bottom] = LINES[line];
    const others = [0, 1, 2].filter((k) => k !== line);
    const flip = int(rand, 0, 1) === 0;
    const slips = flip
      ? [
          [M(frac(bottom, top)), 'Ce quotient est écrit à l’envers.'],
          [M(frac(LINES[others[0]][1], LINES[others[0]][2])), `Ce quotient est ${LINES[others[0]][0]} de l’angle.`],
        ]
      : others.map((k) => [M(frac(LINES[k][1], LINES[k][2])), `Ce quotient est ${LINES[k][0]} de l’angle.`]);
    return makeWave(
      rand,
      { type: 'quotient', key, line, q: `Dans un triangle rectangle, ${name} d’un angle aigu est le quotient :` },
      M(frac(top, bottom)),
      slips,
    );
  },
  /** A line in numbers, from the three lengths given in words. */
  valeur(rand, { key }) {
    const [adj, opp, hyp] = pick(rand, TRIPLES);
    const line = int(rand, 0, 1);
    const right = line === 0 ? adj / hyp : opp / hyp;
    const other = line === 0 ? opp / hyp : adj / hyp;
    return makeWave(
      rand,
      {
        type: 'valeur',
        key,
        adj,
        opp,
        hyp,
        line,
        q: `Pour un angle aigu d’un triangle rectangle : côté adjacent $${adj}$, côté opposé $${opp}$, hypoténuse $${hyp}$. ${line === 0 ? 'Son cosinus' : 'Son sinus'} vaut :`,
      },
      M(d(right)),
      [
        [M(d(other)), `Ce nombre est ${line === 0 ? 'le sinus' : 'le cosinus'} de l’angle.`],
        [
          M(d(Number((hyp / (line === 0 ? adj : opp)).toFixed(2)))),
          'Ce nombre dépasse $1$ : l’hypoténuse a été mise en haut du quotient.',
        ],
      ],
    );
  },
  /** Which line links the known side and the asked side. */
  ligne(rand, { key }) {
    const line = int(rand, 0, 2);
    const [name, top, bottom] = LINES[line];
    const knownTop = int(rand, 0, 1) === 0;
    const known = knownTop ? top : bottom;
    const asked = knownTop ? bottom : top;
    const article = (role) => (role === 'hypoténuse' ? 'l’hypoténuse' : `le ${role}`);
    const others = [0, 1, 2].filter((k) => k !== line);
    const lacks = (k) => {
      const has = [LINES[k][1], LINES[k][2]];
      const miss = [known, asked].find((role) => !has.includes(role));
      return `Ce quotient ne contient pas ${article(miss)}.`;
    };
    return makeWave(
      rand,
      {
        type: 'ligne',
        key,
        line,
        knownTop,
        q: `On connaît un angle aigu et ${article(known)}. On cherche ${article(asked)}. On utilise :`,
      },
      name,
      others.map((k) => [LINES[k][0], lacks(k)]),
    );
  },
  /** The asked length on top of the quotient or below: the calculation to make. */
  operation(rand, { key }) {
    const line = int(rand, 0, 2);
    const angle = int(rand, 20, 70);
    const len = int(rand, 5, 30);
    const top = int(rand, 0, 1) === 0;
    const f = `${TEX[line]} ${angle}^\\circ`;
    const eq = top ? `${f} = \\dfrac{x}{${len}}` : `${f} = \\dfrac{${len}}{x}`;
    const times = `${len} \\times ${f}`;
    const divide = `${len} \\div ${f}`;
    return makeWave(
      rand,
      { type: 'operation', key, line, angle, len, top, q: `Si ${M(eq)}, alors ${M('x')} est égal à :` },
      M(top ? times : divide),
      [
        [
          M(top ? divide : times),
          top
            ? 'Ici $x$ est en haut du quotient : diviser ne l’isole pas.'
            : 'Ici $x$ est en bas du quotient : multiplier ne l’isole pas.',
        ],
        [M(`${f} \\div ${len}`), 'Ce calcul divise le quotient par la longueur connue.'],
      ],
    );
  },
  /** A length, with a line whose value is a short decimal. */
  calcul(rand, { key }) {
    const [line, angle, value] = pick(rand, KNOWN);
    const len = int(rand, 2, 12) * 4;
    const top = int(rand, 0, 1) === 0;
    const right = top ? len * value : len / value;
    const wrong = top ? len / value : len * value;
    const f = `${TEX[line]} ${angle}^\\circ`;
    const eq = top ? `${f} = \\dfrac{x}{${len}}` : `${f} = \\dfrac{${len}}{x}`;
    const given = value === 0.5 || value === 1 ? '=' : '\\approx';
    return makeWave(
      rand,
      {
        type: 'calcul',
        key,
        line,
        angle,
        len,
        top,
        q: `On donne ${M(`${f} ${given} ${d(value)}`)}. Si ${M(eq)}, alors ${M('x')} vaut :`,
      },
      M(d(Number(right.toFixed(2)))),
      [
        [
          M(d(Number(wrong.toFixed(2)))),
          top
            ? 'Ici $x$ est en haut du quotient : ce résultat vient d’une division.'
            : 'Ici $x$ est en bas du quotient : ce résultat vient d’une multiplication.',
        ],
        [M(d(Number((len + value).toFixed(2)))), 'La longueur connue et le quotient ont été ajoutés.'],
      ],
    );
  },
};
