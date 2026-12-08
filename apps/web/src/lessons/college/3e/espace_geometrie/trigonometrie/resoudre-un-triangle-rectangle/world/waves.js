/**
 * THE QUICK QUESTIONS of lesson `resoudre-un-triangle-rectangle` — PURE. One generator per kind of bare question: a
 * wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of
 * « Espace jeu » (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT,
 * never which answer is right. A generator that deals numbers whose three answers would not differ returns null
 * (dealt again). No figure: a question names the sides by their role, or the two triangles by their letters.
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

/** The four tools: 0 the cosine, 1 the sine, 2 the tangent, 3 Pythagoras. */
const TOOL = ['le cosinus', 'le sinus', 'la tangente', 'le théorème de Pythagore'];
const TEX = ['\\cos', '\\sin', '\\tan'];
/** What is known, what is asked, the tool: the sides are named for the acute angle in play. */
const CHOICES = [
  ['un angle aigu et l’hypoténuse', 'le côté adjacent à cet angle', 0],
  ['un angle aigu et l’hypoténuse', 'le côté opposé à cet angle', 1],
  ['un angle aigu et son côté adjacent', 'son côté opposé', 2],
  ['un angle aigu et son côté opposé', 'l’hypoténuse', 1],
  ['un angle aigu et son côté adjacent', 'l’hypoténuse', 0],
  ['les deux côtés de l’angle droit', 'l’hypoténuse', 3],
  ['l’hypoténuse et un côté de l’angle droit', 'l’autre côté de l’angle droit', 3],
];
/** Why a tool does not fit, when `right` does. */
const unfit = (tool, right) =>
  tool === 3
    ? 'Ce théorème demande deux longueurs connues : ici, une seule l’est.'
    : right === 3
      ? 'Ce quotient a besoin d’un angle aigu, et aucun n’est en jeu ici.'
      : 'L’un des deux côtés que ce quotient compare n’est ni connu ni cherché.';
/** Triples of whole lengths: the two sides of the right angle, the hypotenuse. */
const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [9, 12, 15],
  [8, 15, 17],
];
/** A length by a line: [what is known, what is asked, the line, × (true) or ÷]. */
const MEASURES = [
  ['l’hypoténuse', 'Le côté opposé', 1, true],
  ['l’hypoténuse', 'Le côté adjacent', 0, true],
  ['le côté adjacent', 'Le côté opposé', 2, true],
  ['le côté adjacent', 'L’hypoténuse', 0, false],
  ['le côté opposé', 'L’hypoténuse', 1, false],
  ['le côté opposé', 'Le côté adjacent', 2, false],
];
/** Two right triangles ABC and BCD that share [BC]: a question, its answer, two slips. */
const SHARED = [
  [
    'Les triangles rectangles $ABC$ et $BCD$ ont le côté $[BC]$ en commun. Dans $ABC$, on connaît $AB$ et $\\widehat{BAC}$ ; dans $BCD$, on connaît seulement $\\widehat{BDC}$. On calcule d’abord :',
    '$BC$, dans $ABC$',
    ['$CD$, dans $BCD$', 'Dans $BCD$, une seule donnée est connue : cela ne suffit pas pour calculer.'],
    ['$BD$, dans $BCD$', 'Une seule donnée ne suffit pas pour calculer dans ce triangle.'],
  ],
  [
    'Les triangles $ABC$ et $BCD$ sont rectangles en $B$. On a trouvé $BC$ dans $ABC$. Pour calculer $CD$ à l’aide de l’angle $\\widehat{BDC}$, on travaille dans :',
    'le triangle $BCD$',
    ['le triangle $ABC$', '$[CD]$ n’est pas un côté de ce triangle.'],
    ['le triangle $ACD$', 'Rien ne dit que ce triangle est rectangle.'],
  ],
  [
    'Dans le triangle $BCD$ rectangle en $B$, on connaît $BC$ et $\\widehat{BDC}$ ; on cherche $CD$. On utilise :',
    'le sinus',
    ['le cosinus', 'Ce quotient contient $[BD]$, qui n’est ni connu ni cherché.'],
    ['le théorème de Pythagore', 'Ce théorème demande deux longueurs connues : ici, une seule l’est.'],
  ],
  [
    'Dans le triangle $BCD$ rectangle en $B$, on connaît $BC$ et $BD$ ; on cherche $CD$. On utilise :',
    'le théorème de Pythagore',
    ['le sinus', 'Ce quotient a besoin d’un angle aigu, et aucun n’est en jeu ici.'],
    ['la tangente', 'Ce quotient ne contient pas l’hypoténuse $[CD]$.'],
  ],
  [
    'Deux triangles rectangles sont accolés. Leur côté commun, une fois calculé dans l’un :',
    'est une donnée de l’autre',
    ['ne sert plus dans la suite', 'Ce côté appartient aussi à l’autre triangle.'],
    ['change de longueur dans l’autre', 'Un même segment n’a qu’une seule longueur.'],
  ],
];

export const GENERATORS = {
  /** The tool two data and a question call for. */
  choix(rand, { key }) {
    const c = int(rand, 0, CHOICES.length - 1);
    const [known, asked, right] = CHOICES[c];
    const others = [0, 1, 2, 3].filter((t) => t !== right);
    const out = int(rand, 0, 2);
    const slips = others.filter((_, k) => k !== out);
    return makeWave(
      rand,
      {
        type: 'choix',
        key,
        c,
        out,
        q: `Dans un triangle rectangle, on connaît ${known} ; on cherche ${asked}. On utilise :`,
      },
      TOOL[right],
      slips.map((t) => [TOOL[t], unfit(t, right)]),
    );
  },
  /** A third side by Pythagoras, whole numbers. */
  pythagore(rand, { key }) {
    const [a, b, c] = pick(rand, TRIPLES);
    const hyp = int(rand, 0, 1) === 0;
    if (hyp)
      return makeWave(
        rand,
        {
          type: 'pythagore',
          key,
          a,
          b,
          hyp,
          q: `Un triangle rectangle a des côtés de l’angle droit de ${M(a)}\u00a0cm et ${M(b)}\u00a0cm. Son hypoténuse mesure :`,
        },
        `${M(c)}\u00a0cm`,
        [
          [`${M(a + b)}\u00a0cm`, 'Les longueurs ont été ajoutées, pas leurs carrés.'],
          [`${M(c * c)}\u00a0cm`, 'Ce nombre est une somme de carrés : il reste une racine carrée à prendre.'],
        ],
      );
    return makeWave(
      rand,
      {
        type: 'pythagore',
        key,
        a,
        b,
        hyp,
        q: `Un triangle rectangle a une hypoténuse de ${M(c)}\u00a0cm et un côté de l’angle droit de ${M(a)}\u00a0cm. L’autre côté de l’angle droit mesure :`,
      },
      `${M(b)}\u00a0cm`,
      [
        [`${M(c - a)}\u00a0cm`, 'Les longueurs ont été soustraites, pas leurs carrés.'],
        [`${M(b * b)}\u00a0cm`, 'Ce nombre est une différence de carrés : il reste une racine carrée à prendre.'],
      ],
    );
  },
  /** The other acute angle. */
  complement(rand, { key }) {
    const x = int(rand, 12, 78);
    return makeWave(
      rand,
      {
        type: 'complement',
        key,
        x,
        q: `Dans un triangle rectangle, un angle aigu mesure ${M(`${x}^\\circ`)}. L’autre angle aigu mesure :`,
      },
      M(`${90 - x}^\\circ`),
      [
        [M(`${180 - x}^\\circ`), 'Cette mesure complète à $180^\\circ$ : l’angle droit a été oublié.'],
        [M(`${x}^\\circ`), 'Les deux angles aigus ne sont égaux que s’ils mesurent $45^\\circ$.'],
      ],
    );
  },
  /** A length written with a line: the calculation, not its value. */
  mesure(rand, { key }) {
    const m = int(rand, 0, MEASURES.length - 1);
    const [known, asked, line, times] = MEASURES[m];
    const a = int(rand, 4, 14) * 5;
    const len = int(rand, 4, 19);
    const other = (line + int(rand, 1, 2)) % 3;
    const calc = (l, t) => M(`${len} ${t ? '\\times' : '\\div'} ${TEX[l]} ${a}^\\circ`);
    return makeWave(
      rand,
      {
        type: 'mesure',
        key,
        m,
        a,
        len,
        q: `Pour un angle aigu de ${M(`${a}^\\circ`)} d’un triangle rectangle, ${known} mesure ${M(len)}\u00a0cm. ${asked} mesure, en centimètres :`,
      },
      calc(line, times),
      [
        [calc(line, !times), 'Avec cette opération, la longueur cherchée n’est pas à sa place dans le quotient.'],
        [calc(other, times), 'Ce quotient ne compare pas le côté connu et le côté cherché.'],
      ],
    );
  },
  /** Two right triangles that share a side: where to start, where to work, which tool. */
  commun(rand, { key }) {
    const s = int(rand, 0, SHARED.length - 1);
    const [q, right, ...slips] = SHARED[s];
    return makeWave(rand, { type: 'commun', key, s, q }, right, slips);
  },
};
