/**
 * Lesson 3 of « Trigonométrie » (3e) — « Résoudre un triangle rectangle », played in « Le monde réglable »
 * (`tunable-world`) as the chapter's story, « Le parc dans les arbres » (`world/places.js`): the park raises its great
 * mast — the rope workshop, the mast, its two guy-wires. This file is the lesson's YARD: what the platform reads of
 * any lesson (its keys and their rules, the warm-up questions, the written answers, the brevet challenge, the fiche).
 * Every number the student reads or must find is COMPUTED here from the triangle it belongs to. No money.
 * Learning points: P1 choosing between Pythagoras, the cosine, the sine and the tangent (🗝 outil); P2 every length
 * and every angle from two data (🗝 resoudre); P3 two right triangles that share a side (🗝 accoles).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { outil: 'outil', resoudre: 'resoudre', accoles: 'accoles' };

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
const deg = (r) => (r * 180) / Math.PI;
/** A value rounded to the unit, to the tenth. */
const unit = (v) => Math.round(v);
export const tenth = (v) => Math.round(v * 10) / 10;
/**
 * The claim of a written answer whose holes may hold a decimal: each value is read in the unit of its hole (`per`:
 * 10 for tenths, 1 for a whole number) — a value that is not a whole number of that unit claims nothing.
 */
const countedOf = (key, expected, per) => (values) => {
  const whole = (v, k) => {
    const n = typeof v === 'number' ? Math.round(v * per[k]) : null;
    return n !== null && Math.abs(v * per[k] - n) < 1e-9 ? n : null;
  };
  return numbersOf(key, expected.map(whole))(values.map(whole));
};
/** The code of a tool in a written answer: 1 the cosine, 2 the sine, 3 the tangent, 4 Pythagoras. */
export const CODE = { cos: 1, sin: 2, tan: 3, pyth: 4 };
const PICK = 'Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente, $4$ pour le théorème de Pythagore.';

// —— the triangles of the story: DATA only (metres; B is the foot of the mast, the right angle) ——
/** The rope of the first lesson window: 10 m long, anchored 6 m from the foot. */
export const CORDE = { d: 6, L: 10 };
/** The great mast of the second lesson window: a guy-wire of 20 m, at 50° from the ground. */
export const MAT = { L: 20, a: 50 };
/** The two guy-wires of the third lesson window: an anchor 6 m away at 52°, the other wire at 35°. */
export const HAUBANS = { d: 6, a: 52, b: 35 };

const cordeH = Math.sqrt(CORDE.L ** 2 - CORDE.d ** 2);
const matH = MAT.L * Math.sin(rad(MAT.a));
const matD = MAT.L * Math.cos(rad(MAT.a));
const haubansH = HAUBANS.d * Math.tan(rad(HAUBANS.a));
const haubansL = haubansH / Math.sin(rad(HAUBANS.b));

// —— the written answers ——
/** P1: three situations → the tool. */
export const W1 = ['pyth', 'cos', 'tan'];
/** P2: a triangle to solve — its hypotenuse and an acute angle. */
export const W2 = { L: 16, a: 42 };
const w2 = [tenth(W2.L * Math.sin(rad(W2.a))), tenth(W2.L * Math.cos(rad(W2.a))), 90 - W2.a];
/** P3: a mast and two wires — an anchor 8 m away at 48°, the other wire at 37°. */
export const W3 = { d: 8, a: 48, b: 37 };
const w3H = W3.d * Math.tan(rad(W3.a));
const w3 = [tenth(w3H), tenth(w3H / Math.sin(rad(W3.b)))];

export const WRITTEN = typeset({
  outil: {
    intro: 'Sans le parc, comme sur ta copie : trois situations, un outil à choisir pour chacune.',
    prompt: `Dans un triangle rectangle. Situation A : on connaît deux longueurs, on cherche la troisième. Situation B : on connaît un angle aigu et l’hypoténuse, on cherche le côté adjacent à cet angle. Situation C : on connaît les deux côtés de l’angle droit, on cherche un angle aigu. ${PICK}`,
    template: [
      'situation A : ',
      { a: CODE[W1[0]] },
      ' ; situation B : ',
      { a: CODE[W1[1]] },
      ' ; situation C : ',
      { a: CODE[W1[2]] },
    ],
    help: 'Fais la liste de ce qui est connu et de ce qui est cherché : un angle aigu est-il en jeu ?',
    bravo:
      'Trois longueurs en jeu : le théorème de Pythagore. Adjacent et hypoténuse : le cosinus. Opposé et adjacent : la tangente.',
    lineText: 'les trois situations',
    evidence: numbersOf(
      K.outil,
      W1.map((t) => CODE[t]),
    ),
  },
  resoudre: {
    intro: 'Un triangle à résoudre : deux données, trois mesures à trouver. La calculatrice est permise.',
    prompt: `Le triangle $ABC$ est rectangle en $B$, avec $AC = ${W2.L}$ m et $\\widehat{BAC} = ${W2.a}^\\circ$. Calcule $BC$ et $AB$, arrondies au dixième de mètre, puis la mesure de l’angle $\\widehat{ACB}$.`,
    template: [
      '$BC \\approx$ ',
      { a: w2[0], w: 110 },
      ' m ; $AB \\approx$ ',
      { a: w2[1], w: 110 },
      ' m ; $\\widehat{ACB} =$ ',
      { a: w2[2] },
      '°',
    ],
    help: 'Pour l’angle connu, $[BC]$ est le côté opposé et $[AB]$ le côté adjacent ; $[AC]$ est l’hypoténuse. Le dernier angle complète à $90^\\circ$.',
    bravo: `$BC = ${W2.L} \\times \\sin ${W2.a}^\\circ \\approx ${d(w2[0])}$ m ; $AB = ${W2.L} \\times \\cos ${W2.a}^\\circ \\approx ${d(w2[1])}$ m ; $\\widehat{ACB} = 90^\\circ - ${W2.a}^\\circ = ${w2[2]}^\\circ$.`,
    lineText: 'le triangle résolu',
    evidence: countedOf(K.resoudre, w2, [10, 10, 1]),
  },
  accoles: {
    intro: 'Deux triangles accolés : le côté commun fait le lien.',
    prompt: `Un mât vertical $[BC]$ est planté en $B$. Un hauban $[AC]$ est ancré en $A$, à $${W3.d}$ m du pied du mât : $\\widehat{BAC} = ${W3.a}^\\circ$. De l’autre côté, un second hauban $[DC]$ fait avec le sol un angle $\\widehat{BDC} = ${W3.b}^\\circ$. Calcule la hauteur $BC$ du mât, puis la longueur $CD$, arrondies au dixième de mètre.`,
    template: ['$BC \\approx$ ', { a: w3[0], w: 110 }, ' m ; $CD \\approx$ ', { a: w3[1], w: 110 }, ' m'],
    help: 'Commence par le triangle $ABC$, où deux données sont connues. La hauteur trouvée devient une donnée du triangle $BCD$.',
    bravo: `Dans $ABC$ : $BC = ${W3.d} \\times \\tan ${W3.a}^\\circ \\approx ${d(w3[0])}$ m. Dans $BCD$ : $CD = BC \\div \\sin ${W3.b}^\\circ \\approx ${d(w3[1])}$ m.`,
    lineText: 'le mât et ses deux haubans',
    evidence: countedOf(K.accoles, w3, [10, 10]),
  },
});

// —— the exam sheet: the great mast and its two guy-wires ——
export const GRAND = { L: 25, a: 62, far: 15 };
const grandH = GRAND.L * Math.sin(rad(GRAND.a));
const grandD = GRAND.L * Math.cos(rad(GRAND.a));
const grandL = Math.hypot(grandH, GRAND.far);
const grandAngle = deg(Math.atan(grandH / GRAND.far));
export const BREVET = typeset({
  title: 'Le grand mât',
  statement: `Le grand mât du parc, $[BC]$, est vertical ; son pied $B$ est sur un sol horizontal. Un premier hauban $[AC]$, long de $${GRAND.L}$ m, fait avec le sol un angle $\\widehat{BAC} = ${GRAND.a}^\\circ$. De l’autre côté, un second hauban $[DC]$ est ancré en $D$, à $${GRAND.far}$ m du pied du mât. Les triangles $ABC$ et $BCD$ sont rectangles en $B$.`,
  parts: [
    {
      key: K.outil,
      q: `Dans $ABC$, on connaît $AC$ et $\\widehat{BAC}$, et l’on cherche $BC$ : quel outil ? Puis dans $BCD$, on connaîtra $BC$ et $BD$, et l’on cherchera $CD$ : quel outil ? ${PICK}`,
      template: ['pour $BC$ : ', { a: CODE.sin }, ' ; pour $CD$ : ', { a: CODE.pyth }],
      help: 'Pour chaque calcul, fais la liste : un angle aigu est-il en jeu, ou seulement trois longueurs ?',
      ok: 'Pour $BC$ : le côté opposé et l’hypoténuse, avec un angle — le sinus. Pour $CD$ : trois longueurs, aucun angle — le théorème de Pythagore.',
      evidence: numbersOf(K.outil, [CODE.sin, CODE.pyth]),
    },
    {
      key: K.resoudre,
      q: 'Résous le triangle $ABC$ : calcule $BC$ et $AB$, arrondies au dixième de mètre, puis la mesure de l’angle $\\widehat{ACB}$.',
      template: [
        '$BC \\approx$ ',
        { a: tenth(grandH), w: 110 },
        ' m ; $AB \\approx$ ',
        { a: tenth(grandD), w: 110 },
        ' m ; $\\widehat{ACB} =$ ',
        { a: 90 - GRAND.a },
        '°',
      ],
      help: 'Pars chaque fois des deux données de l’énoncé : le hauban et son angle. Le dernier angle complète à $90^\\circ$.',
      ok: `$BC = ${GRAND.L} \\times \\sin ${GRAND.a}^\\circ \\approx ${d(tenth(grandH))}$ m ; $AB = ${GRAND.L} \\times \\cos ${GRAND.a}^\\circ \\approx ${d(tenth(grandD))}$ m ; $\\widehat{ACB} = 90^\\circ - ${GRAND.a}^\\circ = ${90 - GRAND.a}^\\circ$.`,
      evidence: countedOf(K.resoudre, [tenth(grandH), tenth(grandD), 90 - GRAND.a], [10, 10, 1]),
    },
    {
      key: K.accoles,
      q: 'Dans le triangle $BCD$, calcule la longueur $CD$ du second hauban, arrondie au dixième de mètre, puis l’angle $\\widehat{BDC}$, arrondi au degré.',
      template: [
        '$CD \\approx$ ',
        { a: tenth(grandL), w: 110 },
        ' m ; $\\widehat{BDC} \\approx$ ',
        { a: unit(grandAngle) },
        '°',
      ],
      help: 'Le mât $[BC]$ est le côté commun : sa hauteur, trouvée dans $ABC$, est maintenant une donnée de $BCD$.',
      ok: `$CD^2 = BC^2 + BD^2$, donc $CD \\approx ${d(tenth(grandL))}$ m ; $\\tan \\widehat{BDC} = \\dfrac{BC}{BD}$, donc $\\widehat{BDC} \\approx ${unit(grandAngle)}^\\circ$.`,
      evidence: countedOf(K.accoles, [tenth(grandL), unit(grandAngle)], [10, 1]),
    },
  ],
});

// —— the warm-up road ——
const PYTH4 = {
  title: 'Le théorème de Pythagore (4e)',
  path: '/courses/college/4e/espace_geometrie/pythagore-4e',
};
const TRIGO = {
  title: 'Cosinus, sinus et tangente d’un angle (3e)',
  path: '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
};
const ANGLE = {
  title: 'Calculer un angle (3e)',
  path: '/courses/college/3e/espace_geometrie/calculer-un-angle',
};
export const SKILLS = typeset({
  pythagore: {
    name: 'Utiliser le théorème de Pythagore',
    recall:
      'Dans un triangle rectangle, le carré de l’hypoténuse est égal à la somme des carrés des deux autres côtés.',
    ex: 'Côtés de l’angle droit $6$ cm et $8$ cm : $36 + 64 = 100$, l’hypoténuse mesure $10$ cm.',
    lesson: PYTH4,
    more: [
      {
        q: 'Côtés de l’angle droit : $9$ cm et $12$ cm. L’hypoténuse mesure',
        o: ['$15$ cm', '$21$ cm', '$225$ cm'],
        a: 0,
        why: '$81 + 144 = 225$ et $\\sqrt{225} = 15$.',
      },
      {
        q: 'Hypoténuse $10$ cm, un côté de l’angle droit $6$ cm. L’autre mesure',
        o: ['$8$ cm', '$4$ cm', '$64$ cm'],
        a: 0,
        why: '$100 - 36 = 64$ et $\\sqrt{64} = 8$.',
      },
    ],
  },
  quotient: {
    name: 'Choisir le cosinus, le sinus ou la tangente',
    recall:
      'Le cosinus compare le côté adjacent à l’hypoténuse, le sinus le côté opposé à l’hypoténuse, la tangente le côté opposé au côté adjacent.',
    ex: 'Angle connu, hypoténuse connue, côté adjacent cherché : le cosinus.',
    lesson: TRIGO,
    more: [
      {
        q: 'On connaît un angle aigu et son côté adjacent ; on cherche son côté opposé. On utilise',
        o: ['la tangente', 'le sinus', 'le cosinus'],
        a: 0,
        why: 'Opposé et adjacent : la tangente.',
      },
      {
        q: '$\\sin 30^\\circ = \\dfrac{x}{8}$. Alors $x$ est égal à',
        o: ['$8 \\times \\sin 30^\\circ$', '$8 \\div \\sin 30^\\circ$', '$\\sin 30^\\circ \\div 8$'],
        a: 0,
        why: 'La longueur cherchée est en haut du quotient : on multiplie.',
      },
    ],
  },
  angle: {
    name: 'Trouver un angle',
    recall:
      'Les touches arccos, arcsin et arctan remontent d’un quotient à l’angle. Les deux angles aigus d’un triangle rectangle font $90^\\circ$ à eux deux.',
    ex: '$\\sin \\widehat{A} = 0{,}5$ donne $\\widehat{A} = \\arcsin(0{,}5) = 30^\\circ$ ; l’autre angle aigu mesure $60^\\circ$.',
    lesson: ANGLE,
    more: [
      {
        q: 'Un angle aigu a pour tangente $1{,}2$. Pour trouver sa mesure, on tape',
        o: ['$\\arctan(1{,}2)$', '$\\tan(1{,}2)$', '$\\arcsin(1{,}2)$'],
        a: 0,
        why: 'La touche arctan part d’une tangente et remonte à l’angle.',
      },
      {
        q: 'Dans un triangle rectangle, un angle aigu mesure $20^\\circ$. L’autre mesure',
        o: ['$70^\\circ$', '$160^\\circ$', '$20^\\circ$'],
        a: 0,
        why: '$90 - 20 = 70$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'pythagore',
    q: 'Un triangle rectangle a des côtés de l’angle droit de $3$ cm et $4$ cm. Son hypoténuse mesure…',
    o: ['$5$ cm', '$7$ cm', '$25$ cm'],
    a: 0,
    why: '$9 + 16 = 25$ et $\\sqrt{25} = 5$.',
  },
  {
    skill: 'pythagore',
    q: 'Hypoténuse $13$ cm, un côté de l’angle droit $5$ cm. L’autre côté mesure…',
    o: ['$12$ cm', '$8$ cm', '$144$ cm'],
    a: 0,
    why: '$169 - 25 = 144$ et $\\sqrt{144} = 12$.',
  },
  {
    skill: 'quotient',
    q: 'On connaît un angle aigu et l’hypoténuse ; on cherche le côté opposé à cet angle. On utilise…',
    o: ['le sinus', 'le cosinus', 'la tangente'],
    a: 0,
    why: 'Opposé et hypoténuse : le sinus.',
  },
  {
    skill: 'quotient',
    q: '$\\cos 40^\\circ = \\dfrac{x}{10}$. Alors $x$ est égal à…',
    o: ['$10 \\times \\cos 40^\\circ$', '$10 \\div \\cos 40^\\circ$', '$\\cos 40^\\circ \\div 10$'],
    a: 0,
    why: 'La longueur cherchée est en haut du quotient : on multiplie.',
  },
  {
    skill: 'angle',
    q: 'Un angle aigu a pour sinus $0{,}5$. Pour trouver sa mesure, on tape…',
    o: ['$\\arcsin(0{,}5)$', '$\\sin(0{,}5)$', '$\\arccos(0{,}5)$'],
    a: 0,
    why: 'La touche arcsin part d’un sinus et remonte à l’angle.',
  },
  {
    skill: 'angle',
    q: 'Dans un triangle rectangle, un angle aigu mesure $35^\\circ$. L’autre angle aigu mesure…',
    o: ['$55^\\circ$', '$145^\\circ$', '$35^\\circ$'],
    a: 0,
    why: '$90 - 35 = 55$.',
  },
];
const NO = [
  [null, 'Les longueurs ont été ajoutées, pas leurs carrés.', 'Ce nombre est le carré de l’hypoténuse.'],
  [null, 'Les longueurs ont été soustraites, pas leurs carrés.', 'Ce nombre est le carré du côté cherché.'],
  [null, 'Le cosinus compare le côté adjacent à l’hypoténuse.', 'La tangente ne contient pas l’hypoténuse.'],
  [
    null,
    'On divise quand la longueur cherchée est en bas du quotient.',
    'Ce calcul donne un nombre bien plus petit que $1$ : ce n’est pas une longueur de ce triangle.',
  ],
  [null, 'La touche $\\sin$ part d’un angle, pas d’un quotient.', 'La touche arccos part d’un cosinus.'],
  [
    null,
    'Cette mesure complète à $180^\\circ$ : l’angle droit a été oublié.',
    'Les deux angles aigus ne sont égaux que s’ils mesurent $45^\\circ$.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Résoudre un triangle rectangle',
  tagline: 'deux données, tout le triangle',
  world: 'Le parc dans les arbres',
  hello:
    'Le parc dans les arbres dresse son grand mât. Il faut couper les cordes, calculer la hauteur du mât, puis tendre un hauban de chaque côté : tout part de deux mesures.',
  method:
    'La méthode : je fais la liste de ce que je connais et de ce que je cherche ; trois longueurs en jeu, c’est le théorème de Pythagore ; un angle en jeu, c’est le cosinus, le sinus ou la tangente ; l’autre angle aigu vaut 90° moins le premier ; avec deux triangles accolés, le côté commun fait le lien.',
  goals: [
    'choisir entre le théorème de Pythagore, le cosinus, le sinus et la tangente',
    'calculer toutes les longueurs et tous les angles d’un triangle rectangle à partir de deux données',
    'résoudre un problème avec deux triangles rectangles accolés',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : le théorème de Pythagore, choisir le quotient, trouver un angle.',
      bravo: 'Tout est prêt. L’atelier des cordes t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'L’atelier des cordes',
      icon: '🗝',
      module: 1,
      key: {
        id: K.outil,
        name: 'la clé du bon outil',
        rule: 'trois longueurs : Pythagore\nun angle en jeu : cos, sin, tan',
      },
      lesson: {
        blocks: [
          ['Méthode', 'Avant de calculer, je fais la liste : ce que je connais, ce que je cherche.'],
          [
            'Méthode',
            'Deux longueurs connues, la troisième cherchée : le *théorème de Pythagore*. Un angle aigu connu ou cherché : le cosinus, le sinus ou la tangente — celui qui compare les deux côtés en jeu.',
          ],
          [
            'Remarque',
            'Le théorème de Pythagore ne relie que des longueurs : il ne donne jamais un angle. Un quotient, lui, a toujours besoin d’un angle aigu.',
          ],
        ],
        example: `Une corde de $${CORDE.L}$ m, un ancrage à $${CORDE.d}$ m du pied : deux longueurs connues, la hauteur cherchée. C’est le théorème de Pythagore : $BC^2 = ${CORDE.L}^2 - ${CORDE.d}^2 = ${CORDE.L ** 2 - CORDE.d ** 2}$, donc $BC = ${cordeH}$ m.`,
      },
      bravo: 'Je liste ce que je connais et ce que je cherche : la liste désigne l’outil.',
    },
    {
      id: 'k2',
      name: 'Le grand mât',
      icon: '🗝',
      module: 2,
      key: {
        id: K.resoudre,
        name: 'la clé du triangle résolu',
        rule: 'deux données, une mesure à la fois\nl’autre angle : 90° − le premier',
      },
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            '*Résoudre* un triangle rectangle, c’est calculer ses trois longueurs et ses deux angles aigus à partir de deux données, dont au moins une longueur.',
          ],
          [
            'Méthode',
            'Je calcule une mesure à la fois. Chaque mesure trouvée peut servir pour la suivante, mais je repars des données de l’énoncé chaque fois que c’est possible : elles sont exactes.',
          ],
          [
            'Propriété',
            'Les deux angles aigus d’un triangle rectangle font $90^\\circ$ à eux deux : le second vaut $90^\\circ$ moins le premier.',
          ],
        ],
        example: `Un hauban de $${MAT.L}$ m à $${MAT.a}^\\circ$ du sol : $BC = ${MAT.L} \\times \\sin ${MAT.a}^\\circ \\approx ${d(tenth(matH))}$ m, $AB = ${MAT.L} \\times \\cos ${MAT.a}^\\circ \\approx ${d(tenth(matD))}$ m et $\\widehat{ACB} = 90^\\circ - ${MAT.a}^\\circ = ${90 - MAT.a}^\\circ$.`,
      },
      bravo: 'Deux données, et tout le triangle se calcule : une mesure à la fois.',
    },
    {
      id: 'k3',
      name: 'Les deux haubans',
      icon: '🗝',
      module: 3,
      key: {
        id: K.accoles,
        name: 'la clé du côté commun',
        rule: 'le côté commun passe\nd’un triangle à l’autre',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Deux triangles rectangles accolés ont un *côté commun*. Je le calcule d’abord dans le triangle où je connais deux données.',
          ],
          ['Méthode', 'Le côté commun devient alors une donnée de l’autre triangle : j’y calcule ce qui est demandé.'],
          [
            'Remarque',
            'Avant chaque calcul, j’écris dans quel triangle je travaille : un angle et un côté ne vont ensemble que s’ils sont dans le même triangle.',
          ],
        ],
        example: `Un ancrage à $${HAUBANS.d}$ m du mât, à $${HAUBANS.a}^\\circ$ : dans $ABC$, $BC = ${HAUBANS.d} \\times \\tan ${HAUBANS.a}^\\circ \\approx ${d(tenth(haubansH))}$ m. Puis dans $BCD$, avec un angle de $${HAUBANS.b}^\\circ$ : $CD = BC \\div \\sin ${HAUBANS.b}^\\circ \\approx ${d(tenth(haubansL))}$ m.`,
      },
      bravo: 'Le côté commun fait le lien : trouvé dans un triangle, il sert dans l’autre.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Dans les arbres ou sur ta copie : lister, choisir l’outil, calculer, passer d’un triangle à l’autre.',
      rounds: [() => written(WRITTEN.outil), () => written(WRITTEN.resoudre), () => written(WRITTEN.accoles)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Un outil choisi, un triangle résolu, un côté commun porté dans l’autre triangle : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : choisir l’outil, résoudre, passer d’un triangle à l’autre.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'trois longueurs : Pythagore ; un angle en jeu : cos, sin ou tan',
                  name: 'choisir l’outil',
                  ex: `$BC^2 = ${CORDE.L}^2 - ${CORDE.d}^2$, donc $BC = ${cordeH}$ m`,
                },
                {
                  rule: 'une mesure à la fois ; l’autre angle aigu : 90° − le premier',
                  name: 'résoudre',
                  ex: `$BC = ${MAT.L} \\times \\sin ${MAT.a}^\\circ \\approx ${d(tenth(matH))}$ m ; $\\widehat{ACB} = ${90 - MAT.a}^\\circ$`,
                },
                {
                  rule: 'le côté commun passe d’un triangle à l’autre',
                  name: 'triangles accolés',
                  ex: `$BC \\approx ${d(tenth(haubansH))}$ m dans $ABC$, puis $CD \\approx ${d(tenth(haubansL))}$ m dans $BCD$`,
                },
              ],
              example: [
                `le grand mât : $AC = ${GRAND.L}$ m, $\\widehat{BAC} = ${GRAND.a}^\\circ$, $BD = ${GRAND.far}$ m`,
                `dans $ABC$ : $BC = ${GRAND.L} \\times \\sin ${GRAND.a}^\\circ \\approx ${d(tenth(grandH))}$ m`,
                `dans $BCD$ : $CD = \\sqrt{BC^2 + ${GRAND.far}^2} \\approx ${d(tenth(grandL))}$ m`,
              ],
              traps: [
                'Chercher un angle avec le théorème de Pythagore : il ne relie que des longueurs.',
                'Repartir d’une valeur arrondie quand une donnée de l’énoncé suffit.',
                'Associer un angle et un côté qui ne sont pas dans le même triangle.',
                'Oublier que l’hypoténuse est toujours le plus long côté.',
              ],
              words: [
                ['résoudre un triangle', 'calculer toutes ses longueurs et tous ses angles'],
                ['côté commun', 'le côté qui appartient aux deux triangles accolés'],
                ['angles aigus', 'les deux angles d’un triangle rectangle qui font 90° à eux deux'],
              ],
            }),
          ),
      ],
    },
  ],
});
