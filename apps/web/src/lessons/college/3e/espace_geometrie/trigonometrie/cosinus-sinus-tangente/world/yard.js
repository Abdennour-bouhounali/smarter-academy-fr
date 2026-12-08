/**
 * Lesson 1 of « Trigonométrie » (3e) — « Cosinus, sinus et tangente d’un angle », played in « Le monde réglable »
 * (`tunable-world`) as ONE story, « Le parc dans les arbres » (`world/places.js`): a treetop adventure park whose
 * cables, trunks and ground make right triangles. This file is the lesson's YARD: what the platform reads of any
 * lesson (its keys and their rules, the warm-up questions, the written answers, the brevet challenge, the fiche).
 * Every number the student reads or must find is COMPUTED here from the triangle it belongs to. No money.
 * Learning points: P1 naming the hypotenuse, the adjacent side, the opposite side (🗝 cotes); P2 the three quotients
 * (🗝 rapports); P3 choosing the line that links what is known and what is asked (🗝 choisir); P4 computing a length
 * (🗝 longueur).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { cotes: 'cotes', rapports: 'rapports', choisir: 'choisir', longueur: 'longueur' };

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
/** Every sentence of a piece of content, typeset (functions and numbers are left as they are). */
const typeset = (v) =>
  typeof v === 'string'
    ? fr(v)
    : Array.isArray(v)
      ? v.map(typeset)
      : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype
        ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, typeset(w)]))
        : v;

/** A decimal in a formula. */
const d = (v) => String(v).replace('.', '{,}');
const rad = (a) => (a * Math.PI) / 180;
/** A value rounded to the tenth. */
export const tenth = (v) => Math.round(v * 10) / 10;
/**
 * The claim of a written answer whose holes may hold a decimal: each value is read in the unit of its hole (`per`:
 * 10 for tenths, 100 for hundredths, 1 for a whole number) — a value that is not a whole number of that unit claims
 * nothing.
 */
const countedOf = (key, expected, per) => (values) => {
  const whole = (v, k) => {
    const n = typeof v === 'number' ? Math.round(v * per[k]) : null;
    return n !== null && Math.abs(v * per[k] - n) < 1e-9 ? n : null;
  };
  return numbersOf(key, expected.map(whole))(values.map(whole));
};
/** The code of a line in a written answer: 1 the cosine, 2 the sine, 3 the tangent. */
export const CODE = { cos: 1, sin: 2, tan: 3 };

// —— the triangles of the story: DATA only (metres; B is the foot of the trunk, the right angle) ——
/** The first zip-line of the lesson windows: ground 4, trunk 3, cable 5. */
export const PETITE = { d: 4, h: 3, L: 5 };
/** The cable twice as long, same slope. */
export const DOUBLE = 2;
/** The rope ladder of the third lesson window: 6 m long, 70° with the ground. */
export const ECHELLE = { L: 6, a: 70 };
/** The great descent of the fourth lesson window: a cable of 12 m at 35°; then a ground of 8 m at 40°. */
export const DESCENTE = { L: 12, a: 35 };
export const SOL = { d: 8, a: 40 };

const descenteH = tenth(DESCENTE.L * Math.sin(rad(DESCENTE.a)));
const solL = tenth(SOL.d / Math.cos(rad(SOL.a)));

// —— the written answers ——
/** P1: a triangle RST right-angled at S; the angle at R. */
export const W1 = { adj: 9, opp: 12, hyp: 15 };
/** P2: a triangle MNP right-angled at N; the angle at M. */
export const W2 = { adj: 16, opp: 12, hyp: 20 };
/** P3: two situations — the hypotenuse known, the opposite side asked; the adjacent side known, the opposite asked. */
export const W3 = { a: 'sin', b: 'tan' };
/** P4: a cable of 16 m at 40° (its height); a ground of 10 m at 50° (its cable). */
export const W4 = { L: 16, a: 40, d: 10, b: 50 };

const w4h = tenth(W4.L * Math.sin(rad(W4.a)));
const w4L = tenth(W4.d / Math.cos(rad(W4.b)));
export const WRITTEN = typeset({
  cotes: {
    intro: 'Sans le parc, comme sur ta copie : un triangle rectangle, un angle, trois côtés à nommer.',
    prompt: `Le triangle $RST$ est rectangle en $S$, avec $RS = ${W1.adj}$ cm, $ST = ${W1.opp}$ cm et $RT = ${W1.hyp}$ cm. Pour l’angle $\\widehat{SRT}$, donne la longueur de l’hypoténuse, celle du côté adjacent, puis celle du côté opposé.`,
    template: [
      'hypoténuse : ',
      { a: W1.hyp },
      ' cm ; côté adjacent : ',
      { a: W1.adj },
      ' cm ; côté opposé : ',
      { a: W1.opp },
      ' cm',
    ],
    help: 'L’hypoténuse est en face de l’angle droit. Le côté adjacent touche le sommet de l’angle ; le côté opposé est en face.',
    bravo: `L’hypoténuse est $[RT]$ ; $[RS]$ touche le sommet $R$, c’est le côté adjacent ; $[ST]$ est en face, c’est le côté opposé.`,
    lineText: 'le triangle $RST$',
    evidence: numbersOf(K.cotes, [W1.hyp, W1.adj, W1.opp]),
  },
  rapports: {
    intro: 'Trois quotients à écrire en nombres décimaux.',
    prompt: `Le triangle $MNP$ est rectangle en $N$, avec $MN = ${W2.adj}$ cm, $NP = ${W2.opp}$ cm et $MP = ${W2.hyp}$ cm. Calcule le cosinus, le sinus et la tangente de l’angle $\\widehat{NMP}$.`,
    template: [
      'cosinus : ',
      { a: W2.adj / W2.hyp, w: 110 },
      ' ; sinus : ',
      { a: W2.opp / W2.hyp, w: 110 },
      ' ; tangente : ',
      { a: W2.opp / W2.adj, w: 110 },
    ],
    help: 'Cosinus : adjacent sur hypoténuse. Sinus : opposé sur hypoténuse. Tangente : opposé sur adjacent.',
    bravo: `$\\cos \\widehat{NMP} = \\dfrac{${W2.adj}}{${W2.hyp}} = ${d(W2.adj / W2.hyp)}$ ; $\\sin \\widehat{NMP} = \\dfrac{${W2.opp}}{${W2.hyp}} = ${d(W2.opp / W2.hyp)}$ ; $\\tan \\widehat{NMP} = \\dfrac{${W2.opp}}{${W2.adj}} = ${d(W2.opp / W2.adj)}$.`,
    lineText: 'le triangle $MNP$',
    evidence: countedOf(K.rapports, [W2.adj / W2.hyp, W2.opp / W2.hyp, W2.opp / W2.adj], [100, 100, 100]),
  },
  choisir: {
    intro: 'Deux situations, un quotient à choisir pour chacune.',
    prompt: `Dans un triangle rectangle, on connaît un angle aigu. Situation A : on connaît l’hypoténuse et l’on cherche le côté opposé à l’angle. Situation B : on connaît le côté adjacent à l’angle et l’on cherche le côté opposé. Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente.`,
    template: ['situation A : ', { a: CODE[W3.a] }, ' ; situation B : ', { a: CODE[W3.b] }],
    help: 'Le quotient à choisir contient le côté connu et le côté cherché, et aucun autre.',
    bravo: `Opposé et hypoténuse : le sinus. Opposé et adjacent : la tangente.`,
    lineText: 'les deux situations',
    evidence: numbersOf(K.choisir, [CODE[W3.a], CODE[W3.b]]),
  },
  longueur: {
    intro: 'Deux longueurs à calculer, arrondies au dixième : la calculatrice est permise.',
    prompt: `Un câble de $${W4.L}$ m fait un angle de $${W4.a}^\\circ$ avec le sol horizontal : à quelle hauteur arrive-t-il ? Un autre câble fait un angle de $${W4.b}^\\circ$ avec le sol, et son ancrage est à $${W4.d}$ m du pied du tronc : quelle est sa longueur ? Arrondis au dixième.`,
    template: ['hauteur : ', { a: w4h, w: 110 }, ' m ; longueur : ', { a: w4L, w: 110 }, ' m'],
    help: 'Écris le quotient avec ce que tu connais et ce que tu cherches. En haut du quotient : on multiplie. En bas : on divise.',
    bravo: `$${W4.L} \\times \\sin ${W4.a}^\\circ \\approx ${d(w4h)}$ m ; et $${W4.d} \\div \\cos ${W4.b}^\\circ \\approx ${d(w4L)}$ m.`,
    lineText: 'les deux câbles',
    evidence: countedOf(K.longueur, [w4h, w4L], [10, 10]),
  },
});

// —— the exam sheet: the park's trial zip-line, then the new one ——
export const ESSAI = { d: 12, h: 5, L: 13 };
export const NOUVELLE = { d: 20, a: 34 };
const newH = tenth(NOUVELLE.d * Math.tan(rad(NOUVELLE.a)));
const newL = tenth(NOUVELLE.d / Math.cos(rad(NOUVELLE.a)));
export const BREVET = typeset({
  title: 'La nouvelle tyrolienne',
  statement: `Le parc a une tyrolienne d’essai : le câble $[AC]$ mesure $${ESSAI.L}$ m, le sol $[AB]$ mesure $${ESSAI.d}$ m et le tronc $[BC]$ mesure $${ESSAI.h}$ m ; le triangle $ABC$ est rectangle en $B$. Il veut en construire une nouvelle, $EFG$, rectangle en $F$ : son ancrage $E$ sera à $${NOUVELLE.d}$ m du pied $F$ du tronc, et son câble $[EG]$ fera un angle de $${NOUVELLE.a}^\\circ$ avec le sol.`,
  parts: [
    {
      key: K.cotes,
      q: 'Dans la tyrolienne d’essai, pour l’angle $\\widehat{BAC}$ : quelle est la longueur de l’hypoténuse ? Et celle du côté opposé ?',
      template: ['hypoténuse : ', { a: ESSAI.L }, ' m ; côté opposé : ', { a: ESSAI.h }, ' m'],
      help: 'L’hypoténuse est en face de l’angle droit ; le côté opposé est en face de l’angle regardé.',
      ok: `Le câble $[AC]$ est l’hypoténuse : $${ESSAI.L}$ m. Le tronc $[BC]$ est en face de l’angle $\\widehat{BAC}$ : $${ESSAI.h}$ m.`,
      evidence: numbersOf(K.cotes, [ESSAI.L, ESSAI.h]),
    },
    {
      key: K.rapports,
      q: 'Toujours dans la tyrolienne d’essai, écris le sinus puis la tangente de l’angle $\\widehat{BAC}$ avec les longueurs.',
      template: [
        '$\\sin \\widehat{BAC} =$ ',
        { a: ESSAI.h },
        ' sur ',
        { a: ESSAI.L },
        ` ; $\\tan \\widehat{BAC} = ${ESSAI.h}$ sur `,
        { a: ESSAI.d },
      ],
      help: 'Sinus : opposé sur hypoténuse. Tangente : opposé sur adjacent.',
      ok: `$\\sin \\widehat{BAC} = \\dfrac{BC}{AC} = \\dfrac{${ESSAI.h}}{${ESSAI.L}}$ et $\\tan \\widehat{BAC} = \\dfrac{BC}{AB} = \\dfrac{${ESSAI.h}}{${ESSAI.d}}$.`,
      evidence: numbersOf(K.rapports, [ESSAI.h, ESSAI.L, ESSAI.d]),
    },
    {
      key: K.choisir,
      q: `Dans la nouvelle tyrolienne, on connaît l’angle $\\widehat{FEG}$ et $EF$. Quel quotient permet de calculer la hauteur $FG$ ? Et la longueur $EG$ du câble ? Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente.`,
      template: ['pour $FG$ : ', { a: CODE.tan }, ' ; pour $EG$ : ', { a: CODE.cos }],
      help: 'Pour l’angle $\\widehat{FEG}$, $[EF]$ est le côté adjacent. Nomme le côté cherché, puis choisis le quotient qui contient les deux.',
      ok: `$[FG]$ est le côté opposé : opposé et adjacent, la tangente. $[EG]$ est l’hypoténuse : adjacent et hypoténuse, le cosinus.`,
      evidence: numbersOf(K.choisir, [CODE.tan, CODE.cos]),
    },
    {
      key: K.longueur,
      q: 'Calcule la hauteur $FG$ de la nouvelle plateforme, puis la longueur $EG$ du câble. Arrondis au dixième.',
      template: ['$FG \\approx$ ', { a: newH, w: 110 }, ' m ; $EG \\approx$ ', { a: newL, w: 110 }, ' m'],
      help: 'Dans la tangente, $FG$ est en haut : on multiplie. Dans le cosinus, $EG$ est en bas : on divise.',
      ok: `$FG = ${NOUVELLE.d} \\times \\tan ${NOUVELLE.a}^\\circ \\approx ${d(newH)}$ m ; $EG = ${NOUVELLE.d} \\div \\cos ${NOUVELLE.a}^\\circ \\approx ${d(newL)}$ m.`,
      evidence: countedOf(K.longueur, [newH, newL], [10, 10]),
    },
  ],
});

// —— the warm-up road ——
const PYTH4 = { title: 'Le théorème de Pythagore (4e)', path: '/courses/college/4e/espace_geometrie/pythagore-4e' };
const PROP4 = {
  title: 'Proportionnalité (4e)',
  path: '/courses/college/4e/proportionnalite_fonctions/proportionnalite-4e',
};
const EQ4 = { title: 'Équations (4e)', path: '/courses/college/4e/nombres_calculs/equations-4e' };
export const SKILLS = typeset({
  hypotenuse: {
    name: 'Reconnaître l’hypoténuse',
    recall:
      'Dans un triangle rectangle, l’hypoténuse est le côté en face de l’angle droit. C’est le plus long des trois côtés.',
    ex: 'Le triangle $ABC$ est rectangle en $B$ : son hypoténuse est $[AC]$.',
    lesson: PYTH4,
    more: [
      {
        q: 'Le triangle $KLM$ est rectangle en $K$. Son hypoténuse',
        o: ['$[LM]$', '$[KL]$', '$[KM]$'],
        a: 0,
        why: '$[LM]$ est en face du sommet $K$.',
      },
      {
        q: 'Un triangle rectangle a pour côtés $5$ cm, $13$ cm et $12$ cm. Son hypoténuse mesure',
        o: ['$13$ cm', '$12$ cm', '$5$ cm'],
        a: 0,
        why: 'C’est le plus long côté.',
      },
    ],
  },
  quotient: {
    name: 'Reconnaître des quotients égaux',
    recall: 'On ne change pas un quotient quand on multiplie son numérateur et son dénominateur par un même nombre.',
    ex: '$\\dfrac{3}{4} = \\dfrac{6}{8} = 0{,}75$.',
    lesson: PROP4,
    more: [
      {
        q: 'Le quotient $\\dfrac{4}{5}$ est égal à',
        o: ['$\\dfrac{12}{15}$', '$\\dfrac{5}{4}$', '$\\dfrac{4}{15}$'],
        a: 0,
        why: 'Numérateur et dénominateur sont multipliés par $3$.',
      },
      {
        q: '$\\dfrac{6}{8}$ vaut',
        o: ['$0{,}75$', '$0{,}68$', '$1{,}3$'],
        a: 0,
        why: '$6 \\div 8 = 0{,}75$.',
      },
    ],
  },
  croix: {
    name: 'Trouver un nombre dans une égalité de quotients',
    recall:
      'Si $\\dfrac{x}{12} = 0{,}5$, alors $x = 12 \\times 0{,}5$. Si $\\dfrac{4}{x} = 0{,}5$, alors $x = 4 \\div 0{,}5$.',
    ex: '$\\dfrac{x}{20} = 0{,}3$ donne $x = 20 \\times 0{,}3 = 6$.',
    lesson: EQ4,
    more: [
      {
        q: 'Si $\\dfrac{x}{10} = 0{,}7$, alors $x$ vaut',
        o: ['$7$', '$70$', '$10{,}7$'],
        a: 0,
        why: '$x = 10 \\times 0{,}7$.',
      },
      {
        q: 'Si $\\dfrac{3}{x} = 0{,}5$, alors $x$ vaut',
        o: ['$6$', '$1{,}5$', '$3{,}5$'],
        a: 0,
        why: '$x = 3 \\div 0{,}5$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'hypotenuse',
    q: 'Le triangle $DEF$ est rectangle en $E$. Son hypoténuse est…',
    o: ['$[DF]$', '$[DE]$', '$[EF]$'],
    a: 0,
    why: '$[DF]$ est en face de l’angle droit.',
  },
  {
    skill: 'hypotenuse',
    q: 'Un triangle rectangle a pour côtés $6$ cm, $8$ cm et $10$ cm. Son hypoténuse mesure…',
    o: ['$10$ cm', '$6$ cm', '$8$ cm'],
    a: 0,
    why: 'L’hypoténuse est le plus long côté.',
  },
  {
    skill: 'quotient',
    q: 'Le quotient $\\dfrac{3}{5}$ est égal à…',
    o: ['$\\dfrac{6}{10}$', '$\\dfrac{5}{3}$', '$\\dfrac{3}{10}$'],
    a: 0,
    why: 'Numérateur et dénominateur sont multipliés par $2$.',
  },
  {
    skill: 'quotient',
    q: 'Le quotient $\\dfrac{9}{12}$ vaut…',
    o: ['$0{,}75$', '$0{,}9$', '$1{,}3$'],
    a: 0,
    why: '$9 \\div 12 = 0{,}75$.',
  },
  {
    skill: 'croix',
    q: 'Si $\\dfrac{x}{12} = 0{,}5$, alors $x$ vaut…',
    o: ['$6$', '$24$', '$12{,}5$'],
    a: 0,
    why: '$x = 12 \\times 0{,}5$.',
  },
  {
    skill: 'croix',
    q: 'Si $\\dfrac{4}{x} = 0{,}5$, alors $x$ vaut…',
    o: ['$8$', '$2$', '$4{,}5$'],
    a: 0,
    why: '$x = 4 \\div 0{,}5$.',
  },
];
const NO = [
  [null, 'Ce côté touche le sommet de l’angle droit.', 'Ce côté part du sommet de l’angle droit.'],
  [null, 'Un autre côté est plus long que celui-ci.', 'Ce côté n’est pas le plus long des trois.'],
  [
    null,
    'Ce quotient dépasse $1$, alors que $3$ est plus petit que $5$.',
    'Seul le dénominateur a été multiplié par $2$.',
  ],
  [
    null,
    'Neuf douzièmes, ce n’est pas neuf dixièmes.',
    'Ce nombre dépasse $1$, alors que $9$ est plus petit que $12$.',
  ],
  [null, 'Ce nombre divisé par $12$ donne $2$.', 'Ce nombre divisé par $12$ dépasse $1$.'],
  [null, '$4$ divisé par ce nombre donne $2$.', '$4$ divisé par ce nombre est proche de $0{,}9$.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const sinPetite = PETITE.h / PETITE.L;
export const YARD = typeset({
  title: 'Cosinus, sinus et tangente d’un angle',
  tagline: 'un angle, trois quotients, une longueur',
  world: 'Le parc dans les arbres',
  hello:
    'Bienvenue au parc dans les arbres. Ici, chaque câble tendu entre le sol et un tronc dessine un triangle rectangle. Les monitrices ont besoin de toi pour régler leurs tyroliennes.',
  method:
    'La méthode : dans un triangle rectangle, je nomme pour l’angle connu l’hypoténuse, le côté adjacent et le côté opposé ; je choisis le quotient — cosinus, sinus ou tangente — qui contient le côté connu et le côté cherché ; si la longueur cherchée est en haut du quotient je multiplie, si elle est en bas je divise.',
  goals: [
    'nommer l’hypoténuse, le côté adjacent et le côté opposé pour un angle aigu',
    'écrire le cosinus, le sinus et la tangente comme des quotients de longueurs',
    'choisir le quotient qui relie l’angle, la longueur connue et la longueur cherchée',
    'calculer une longueur avec le cosinus, le sinus ou la tangente',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : l’hypoténuse, des quotients égaux, un nombre à trouver dans un quotient.',
      bravo: 'Tout est prêt. La première tyrolienne t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La première tyrolienne',
      icon: '🗝',
      module: 1,
      key: {
        id: K.cotes,
        name: 'la clé des trois côtés',
        rule: 'pour un angle aigu :\nhypoténuse, côté adjacent, côté opposé',
      },
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            'Dans un triangle rectangle, l’*hypoténuse* est le côté en face de l’angle droit : c’est le plus long.',
          ],
          [
            'Définition',
            'Pour un angle aigu du triangle : le *côté adjacent* est le côté de l’angle droit qui touche cet angle ; le *côté opposé* est celui qui est en face de lui.',
          ],
          [
            'Remarque',
            'Si l’on change d’angle aigu, le côté adjacent et le côté opposé échangent leurs rôles. L’hypoténuse ne change pas.',
          ],
        ],
        example: `La tyrolienne $ABC$, rectangle en $B$. Pour l’angle $\\widehat{BAC}$ : le câble $[AC]$ est l’hypoténuse, le sol $[AB]$ est le côté adjacent, le tronc $[BC]$ est le côté opposé. Pour l’angle $\\widehat{ACB}$ : c’est le tronc $[BC]$ qui est adjacent.`,
      },
      bravo: 'Avant tout calcul, je nomme les trois côtés pour l’angle que je regarde.',
    },
    {
      id: 'k2',
      name: 'Les deux câbles',
      icon: '🗝',
      module: 2,
      key: {
        id: K.rapports,
        name: 'la clé des trois quotients',
        rule: 'cosinus, sinus, tangente :\ntrois quotients qui ne dépendent que de l’angle',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'Dans un triangle rectangle, les quotients de deux côtés ne dépendent que de l’angle aigu, pas de la taille du triangle.',
          ],
          [
            'Définition',
            'Pour un angle aigu : $\\cos = \\dfrac{\\text{adjacent}}{\\text{hypoténuse}}$, $\\sin = \\dfrac{\\text{opposé}}{\\text{hypoténuse}}$, $\\tan = \\dfrac{\\text{opposé}}{\\text{adjacent}}$. On dit le *cosinus*, le *sinus* et la *tangente* de l’angle.',
          ],
          ['Remarque', 'Le cosinus et le sinus d’un angle aigu sont toujours compris entre $0$ et $1$.'],
        ],
        example: `Un câble de $${PETITE.L}$ m qui arrive à $${PETITE.h}$ m de haut, un câble de $${DOUBLE * PETITE.L}$ m de même pente qui arrive à $${DOUBLE * PETITE.h}$ m : $\\dfrac{${PETITE.h}}{${PETITE.L}} = \\dfrac{${DOUBLE * PETITE.h}}{${DOUBLE * PETITE.L}} = ${d(sinPetite)}$. C’est le sinus de leur angle avec le sol ; son cosinus est $\\dfrac{${PETITE.d}}{${PETITE.L}} = ${d(PETITE.d / PETITE.L)}$ et sa tangente $\\dfrac{${PETITE.h}}{${PETITE.d}} = ${d(PETITE.h / PETITE.d)}$.`,
      },
      bravo: 'Même angle, mêmes quotients : le cosinus, le sinus et la tangente appartiennent à l’angle.',
    },
    {
      id: 'k3',
      name: 'L’échelle de corde',
      icon: '🗝',
      module: 3,
      key: {
        id: K.choisir,
        name: 'la clé du bon quotient',
        rule: 'le côté connu et le côté cherché\ndésignent le quotient',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour calculer une longueur, je nomme pour l’angle connu le côté que je connais et le côté que je cherche.',
          ],
          [
            'Méthode',
            'Je choisis le quotient qui contient ces deux côtés : adjacent et hypoténuse, le cosinus ; opposé et hypoténuse, le sinus ; opposé et adjacent, la tangente.',
          ],
          ['Remarque', 'Un quotient qui contient un troisième côté inconnu ne permet pas de calculer.'],
        ],
        example: `Une échelle de $${ECHELLE.L}$ m fait un angle de $${ECHELLE.a}^\\circ$ avec le sol ; on cherche la hauteur $BC$ qu’elle atteint. L’échelle est l’hypoténuse, la hauteur est le côté opposé : on choisit le sinus, $\\sin ${ECHELLE.a}^\\circ = \\dfrac{BC}{${ECHELLE.L}}$.`,
      },
      bravo: 'Je nomme le côté connu et le côté cherché : à eux deux, ils désignent le quotient.',
    },
    {
      id: 'k4',
      name: 'La grande descente',
      icon: '🗝',
      module: 4,
      key: {
        id: K.longueur,
        name: 'la clé de la longueur',
        rule: 'cherchée en haut du quotient : je multiplie\nen bas : je divise',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'J’écris le quotient choisi avec les lettres, puis je remplace l’angle et la longueur que je connais.',
          ],
          [
            'Méthode',
            'Si la longueur cherchée est en haut du quotient, je multiplie la longueur connue par le cosinus, le sinus ou la tangente. Si elle est en bas, je divise la longueur connue par lui.',
          ],
          [
            'Remarque',
            'La calculatrice, réglée en degrés, donne une valeur approchée : on l’arrondit comme l’énoncé le demande.',
          ],
        ],
        example: `Câble de $${DESCENTE.L}$ m, angle de $${DESCENTE.a}^\\circ$ : $\\sin ${DESCENTE.a}^\\circ = \\dfrac{BC}{${DESCENTE.L}}$, donc $BC = ${DESCENTE.L} \\times \\sin ${DESCENTE.a}^\\circ \\approx ${d(descenteH)}$ m. Sol de $${SOL.d}$ m, angle de $${SOL.a}^\\circ$ : $\\cos ${SOL.a}^\\circ = \\dfrac{${SOL.d}}{AC}$, donc $AC = ${SOL.d} \\div \\cos ${SOL.a}^\\circ \\approx ${d(solL)}$ m.`,
      },
      bravo: 'En haut du quotient, je multiplie ; en bas, je divise — et l’hypoténuse reste le plus long côté.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Quatre réponses à écrire, comme sur ta copie.',
      bravo: 'Dans les arbres ou sur ta copie : nommer, écrire le quotient, choisir, calculer.',
      rounds: [
        () => written(WRITTEN.cotes),
        () => written(WRITTEN.rapports),
        () => written(WRITTEN.choisir),
        () => written(WRITTEN.longueur),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 6,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Des côtés nommés, des quotients écrits, un choix, deux longueurs : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 5,
      text: 'Ta page de révision : les trois côtés, les trois quotients, le choix, le calcul.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'adjacent : il touche l’angle ; opposé : il est en face',
                  name: 'les trois côtés',
                  ex: 'pour $\\widehat{BAC}$ : $[AC]$ hypoténuse, $[AB]$ adjacent, $[BC]$ opposé',
                },
                {
                  rule: '$\\cos = \\dfrac{\\text{adjacent}}{\\text{hypoténuse}} \\quad \\sin = \\dfrac{\\text{opposé}}{\\text{hypoténuse}} \\quad \\tan = \\dfrac{\\text{opposé}}{\\text{adjacent}}$',
                  name: 'les trois quotients',
                  ex: `$\\sin \\widehat{BAC} = \\dfrac{${PETITE.h}}{${PETITE.L}} = ${d(sinPetite)}$`,
                },
                {
                  rule: 'côté connu et côté cherché : le quotient qui les contient',
                  name: 'choisir',
                  ex: 'hypoténuse connue, côté opposé cherché : le sinus',
                },
                {
                  rule: 'en haut du quotient : $\\times$ ; en bas : $\\div$',
                  name: 'calculer une longueur',
                  ex: `$${DESCENTE.L} \\times \\sin ${DESCENTE.a}^\\circ \\approx ${d(descenteH)}$ ; $${SOL.d} \\div \\cos ${SOL.a}^\\circ \\approx ${d(solL)}$`,
                },
              ],
              example: [
                `nouvelle tyrolienne : $EF = ${NOUVELLE.d}$ m, angle de $${NOUVELLE.a}^\\circ$`,
                `hauteur : $${NOUVELLE.d} \\times \\tan ${NOUVELLE.a}^\\circ \\approx ${d(newH)}$ m`,
                `câble : $${NOUVELLE.d} \\div \\cos ${NOUVELLE.a}^\\circ \\approx ${d(newL)}$ m`,
              ],
              traps: [
                'Garder les mêmes noms de côtés quand on change d’angle aigu.',
                'Écrire un sinus ou un cosinus plus grand que $1$ : l’hypoténuse est toujours en bas.',
                'Multiplier alors que la longueur cherchée est en bas du quotient.',
                'Laisser la calculatrice en radians ou en grades : elle doit être en degrés.',
              ],
              words: [
                ['hypoténuse', 'le côté en face de l’angle droit, le plus long'],
                ['côté adjacent', 'le côté de l’angle droit qui touche l’angle regardé'],
                ['côté opposé', 'le côté en face de l’angle regardé'],
              ],
            }),
          ),
      ],
    },
  ],
});
