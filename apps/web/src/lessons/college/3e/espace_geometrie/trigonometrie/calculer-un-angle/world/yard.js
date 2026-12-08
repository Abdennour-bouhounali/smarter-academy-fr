/**
 * Lesson 2 of « Trigonométrie » (3e) — « Calculer un angle », played in « Le monde réglable » (`tunable-world`) as the
 * chapter's story, « Le parc dans les arbres » (`world/places.js`): the park builds its children's corner — a slide,
 * a climbing net, a safety sheet. This file is the lesson's YARD: what the platform reads of any lesson (its keys and
 * their rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student
 * reads or must find is COMPUTED here from the triangle it belongs to. No money.
 * Learning points: P1 an angle from its cosine, sine or tangent, with the calculator (🗝 mesure); P2 choosing the
 * line from the two known lengths (🗝 ligne); P3 rounding the measure (🗝 arrondir).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { mesure: 'mesure', ligne: 'ligne', arrondir: 'arrondir' };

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
const deg = (r) => (r * 180) / Math.PI;
/** A value rounded to the degree, to the tenth of a degree. */
const unit = (v) => Math.round(v);
export const tenth = (v) => Math.round(v * 10) / 10;
/** What the calculator displays: six decimals, cut — « 22,619864 ». */
export const display = (v) => (Math.floor(v * 1e6) / 1e6).toFixed(6).replace('.', '{,}');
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
/** The code of a line in a written answer: 1 the cosine, 2 the sine, 3 the tangent. */
export const CODE = { cos: 1, sin: 2, tan: 3 };

// —— the triangles of the story: DATA only (metres; B is the foot of the tower, the right angle) ——
/** The children's slide of the first lesson window: a tower of 5 m, a chute of 10 m. */
export const TOBOGGAN = { h: 5, L: 10 };
/** The climbing net of the second lesson window: its foot 3 m from the post, hooked 4 m high. */
export const FILET = { d: 3, h: 4 };
/** The safety sheet of the third lesson window: a tower of 5 m, a chute of 13 m. */
export const FICHE = { h: 5, L: 13 };

const tobogganSin = TOBOGGAN.h / TOBOGGAN.L;
const tobogganAngle = unit(deg(Math.asin(tobogganSin)));
const filetAngle = unit(deg(Math.atan(FILET.h / FILET.d)));
const ficheAngle = deg(Math.asin(FICHE.h / FICHE.L));

// —— the written answers ——
/** P1: three angles whose line is a simple value — sin 0,5; cos 0,5; tan 1. */
export const W1 = { sin: 0.5, cos: 0.5, tan: 1 };
const w1 = [unit(deg(Math.asin(W1.sin))), unit(deg(Math.acos(W1.cos))), unit(deg(Math.atan(W1.tan)))];
/** P2: three pairs of known sides → the line. */
export const W2 = ['sin', 'tan', 'cos'];
/** P3: a display — the angle whose cosine is 0,8. */
export const W3 = deg(Math.acos(0.8));

export const WRITTEN = typeset({
  mesure: {
    intro: 'Sans le parc, comme sur ta copie : trois angles à retrouver. La calculatrice est permise.',
    prompt: `Trois angles aigus. Le premier a pour sinus $${d(W1.sin)}$ ; le deuxième a pour cosinus $${d(W1.cos)}$ ; le troisième a pour tangente $${d(W1.tan)}$. Donne la mesure de chacun, en degrés.`,
    template: ['premier : ', { a: w1[0] }, '° ; deuxième : ', { a: w1[1] }, '° ; troisième : ', { a: w1[2] }, '°'],
    help: 'La touche arcsin part d’un sinus, arccos d’un cosinus, arctan d’une tangente : chacune remonte à l’angle.',
    bravo: `$\\arcsin(${d(W1.sin)}) = ${w1[0]}^\\circ$ ; $\\arccos(${d(W1.cos)}) = ${w1[1]}^\\circ$ ; $\\arctan(${d(W1.tan)}) = ${w1[2]}^\\circ$.`,
    lineText: 'les trois angles',
    evidence: numbersOf(K.mesure, w1),
  },
  ligne: {
    intro: 'Trois situations, un quotient à choisir pour chacune.',
    prompt:
      'On cherche un angle aigu d’un triangle rectangle. Situation A : on connaît son côté opposé et l’hypoténuse. Situation B : on connaît son côté opposé et son côté adjacent. Situation C : on connaît son côté adjacent et l’hypoténuse. Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente.',
    template: [
      'situation A : ',
      { a: CODE[W2[0]] },
      ' ; situation B : ',
      { a: CODE[W2[1]] },
      ' ; situation C : ',
      { a: CODE[W2[2]] },
    ],
    help: 'Le quotient à écrire est celui qui compare les deux côtés connus.',
    bravo: 'Opposé et hypoténuse : le sinus. Opposé et adjacent : la tangente. Adjacent et hypoténuse : le cosinus.',
    lineText: 'les trois situations',
    evidence: numbersOf(
      K.ligne,
      W2.map((l) => CODE[l]),
    ),
  },
  arrondir: {
    intro: 'Un affichage de calculatrice, deux arrondis.',
    prompt: `Pour un angle, la calculatrice affiche $${display(W3)}\\ldots$ Donne sa mesure arrondie au degré, puis arrondie au dixième de degré.`,
    template: ['au degré : ', { a: unit(W3) }, '° ; au dixième de degré : ', { a: tenth(W3), w: 110 }, '°'],
    help: 'Au degré, le chiffre des dixièmes décide. Au dixième de degré, c’est le chiffre des centièmes.',
    bravo: `Le chiffre des dixièmes est $8$ : $${unit(W3)}^\\circ$. Le chiffre des centièmes est $6$ : $${d(tenth(W3))}^\\circ$.`,
    lineText: 'l’affichage',
    evidence: countedOf(K.arrondir, [unit(W3), tenth(W3)], [1, 10]),
  },
});

// —— the exam sheet: the children's slide and its safety rule ——
export const PETITS = { h: 3, L: 7.5 };
export const LIMITE = 25;
const petitsAngle = deg(Math.asin(PETITS.h / PETITS.L));
const petitsOk = tenth(petitsAngle) <= LIMITE;
export const BREVET = typeset({
  title: 'Le toboggan des petits',
  statement: `Le parc installe un toboggan pour les petits. Sa glissière $[AC]$ mesure $${d(PETITS.L)}$ m ; elle part du haut d’une tour verticale $[BC]$ de $${d(PETITS.h)}$ m et arrive au sol en $A$. Le triangle $ABC$ est rectangle en $B$. La règle de sécurité du parc : l’angle $\\widehat{BAC}$ que la glissière fait avec le sol ne doit pas dépasser $${LIMITE}^\\circ$.`,
  parts: [
    {
      key: K.ligne,
      q: 'On connaît $AC$ et $BC$. Quel quotient de l’angle $\\widehat{BAC}$ ces deux longueurs donnent-elles ? Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente.',
      template: ['le quotient : ', { a: CODE.sin }],
      help: 'Pour l’angle $\\widehat{BAC}$, la tour $[BC]$ est en face ; la glissière $[AC]$ est en face de l’angle droit.',
      ok: `$[BC]$ est le côté opposé, $[AC]$ l’hypoténuse : c’est le sinus, $\\sin \\widehat{BAC} = \\dfrac{${d(PETITS.h)}}{${d(PETITS.L)}} = ${d(PETITS.h / PETITS.L)}$.`,
      evidence: numbersOf(K.ligne, [CODE.sin]),
    },
    {
      key: K.mesure,
      q: 'Calcule la mesure de l’angle $\\widehat{BAC}$, arrondie au degré.',
      template: ['$\\widehat{BAC} \\approx$ ', { a: unit(petitsAngle) }, '°'],
      help: `La touche arcsin remonte du sinus à l’angle : $\\arcsin(${d(PETITS.h / PETITS.L)})$.`,
      ok: `$\\arcsin(${d(PETITS.h / PETITS.L)}) = ${display(petitsAngle)}\\ldots$, soit environ $${unit(petitsAngle)}^\\circ$.`,
      evidence: numbersOf(K.mesure, [unit(petitsAngle)]),
    },
    {
      key: K.arrondir,
      q: `Donne cette mesure arrondie au dixième de degré. Le toboggan respecte-t-il la règle ? Écris $1$ pour oui, $2$ pour non.`,
      template: [
        '$\\widehat{BAC} \\approx$ ',
        { a: tenth(petitsAngle), w: 110 },
        '° ; règle respectée : ',
        { a: petitsOk ? 1 : 2 },
      ],
      help: `Le chiffre des centièmes décide de l’arrondi. Compare ensuite l’angle à $${LIMITE}^\\circ$.`,
      ok: `$${display(petitsAngle)}\\ldots \\approx ${d(tenth(petitsAngle))}^\\circ$, et $${d(tenth(petitsAngle))} ${petitsOk ? '<' : '>'} ${LIMITE}$ : la règle ${petitsOk ? 'est respectée' : 'n’est pas respectée'}.`,
      evidence: countedOf(K.arrondir, [tenth(petitsAngle), petitsOk ? 1 : 2], [10, 1]),
    },
  ],
});

// —— the warm-up road ——
const TRIGO = {
  title: 'Cosinus, sinus et tangente d’un angle (3e)',
  path: '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
};
const DEC6 = { title: 'Nombres décimaux (6e)', path: '/courses/college/6e/nombres_calculs/nombres-decimaux' };
export const SKILLS = typeset({
  ecrire: {
    name: 'Écrire le cosinus, le sinus, la tangente',
    recall:
      'Pour un angle aigu d’un triangle rectangle : le cosinus divise le côté adjacent par l’hypoténuse, le sinus le côté opposé par l’hypoténuse, la tangente le côté opposé par le côté adjacent.',
    ex: 'Le triangle $ABC$ est rectangle en $B$ : $\\sin \\widehat{BAC} = \\dfrac{BC}{AC}$.',
    lesson: TRIGO,
    more: [
      {
        q: 'Le triangle $EFG$ est rectangle en $F$. $\\tan \\widehat{FEG}$ est égal à',
        o: ['$\\dfrac{FG}{EF}$', '$\\dfrac{EF}{EG}$', '$\\dfrac{FG}{EG}$'],
        a: 0,
        why: 'Le côté opposé $[FG]$ sur le côté adjacent $[EF]$.',
      },
      {
        q: 'Pour un angle aigu : côté adjacent $4$ cm, hypoténuse $8$ cm. Son cosinus vaut',
        o: ['$0{,}5$', '$2$', '$0{,}4$'],
        a: 0,
        why: '$4 \\div 8 = 0{,}5$.',
      },
    ],
  },
  nommer: {
    name: 'Nommer les côtés pour un angle',
    recall:
      'Pour un angle aigu d’un triangle rectangle : le côté adjacent touche l’angle, le côté opposé lui fait face, l’hypoténuse fait face à l’angle droit.',
    ex: 'Dans $ABC$ rectangle en $B$, pour l’angle $\\widehat{BAC}$ : $[AB]$ est adjacent, $[BC]$ est opposé.',
    lesson: TRIGO,
    more: [
      {
        q: 'Le triangle $RST$ est rectangle en $S$. Pour l’angle $\\widehat{SRT}$, le côté opposé est',
        o: ['$[ST]$', '$[RS]$', '$[RT]$'],
        a: 0,
        why: '$[ST]$ ne touche pas le sommet $R$.',
      },
      {
        q: 'Le quotient du côté adjacent par l’hypoténuse est',
        o: ['le cosinus', 'le sinus', 'la tangente'],
        a: 0,
        why: 'Adjacent sur hypoténuse : le cosinus.',
      },
    ],
  },
  arrondir: {
    name: 'Arrondir un nombre décimal',
    recall:
      'Pour arrondir, on regarde le chiffre qui suit celui que l’on garde : de $0$ à $4$ on garde, de $5$ à $9$ on passe au suivant.',
    ex: '$4{,}27$ arrondi au dixième donne $4{,}3$ ; arrondi à l’unité, il donne $4$.',
    lesson: DEC6,
    more: [
      {
        q: '$9{,}14$ arrondi au dixième donne',
        o: ['$9{,}1$', '$9{,}2$', '$9$'],
        a: 0,
        why: 'Le chiffre des centièmes est $4$ : on garde $9{,}1$.',
      },
      {
        q: '$18{,}5$ arrondi à l’unité donne',
        o: ['$19$', '$18$', '$20$'],
        a: 0,
        why: 'Le chiffre des dixièmes est $5$ : on passe à $19$.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'ecrire',
    q: 'Le triangle $ABC$ est rectangle en $B$. $\\cos \\widehat{BAC}$ est égal à…',
    o: ['$\\dfrac{AB}{AC}$', '$\\dfrac{BC}{AC}$', '$\\dfrac{BC}{AB}$'],
    a: 0,
    why: 'Le côté adjacent $[AB]$ sur l’hypoténuse $[AC]$.',
  },
  {
    skill: 'ecrire',
    q: 'Pour un angle aigu : côté opposé $3$ cm, hypoténuse $6$ cm. Son sinus vaut…',
    o: ['$0{,}5$', '$2$', '$0{,}3$'],
    a: 0,
    why: '$3 \\div 6 = 0{,}5$.',
  },
  {
    skill: 'nommer',
    q: 'Pour un angle aigu d’un triangle rectangle, le côté qui lui fait face s’appelle…',
    o: ['le côté opposé', 'le côté adjacent', 'l’hypoténuse'],
    a: 0,
    why: '« Opposé » veut dire « en face ».',
  },
  {
    skill: 'nommer',
    q: 'Le quotient du côté opposé par le côté adjacent est…',
    o: ['la tangente', 'le sinus', 'le cosinus'],
    a: 0,
    why: 'Opposé sur adjacent : la tangente.',
  },
  {
    skill: 'arrondir',
    q: '$7{,}38$ arrondi au dixième donne…',
    o: ['$7{,}4$', '$7{,}3$', '$7$'],
    a: 0,
    why: 'Le chiffre des centièmes est $8$ : on passe à $7{,}4$.',
  },
  {
    skill: 'arrondir',
    q: '$52{,}6$ arrondi à l’unité donne…',
    o: ['$53$', '$52$', '$52{,}6$'],
    a: 0,
    why: 'Le chiffre des dixièmes est $6$ : on passe à $53$.',
  },
];
const NO = [
  [null, 'Ce quotient compare le côté opposé à l’hypoténuse.', 'Ce quotient ne contient pas l’hypoténuse.'],
  [null, 'Un sinus ne dépasse jamais $1$.', 'Trois divisé par six ne donne pas trois dixièmes.'],
  [null, 'Le côté adjacent touche le sommet de l’angle.', 'L’hypoténuse fait face à l’angle droit.'],
  [null, 'Le sinus divise par l’hypoténuse.', 'Le cosinus compare le côté adjacent à l’hypoténuse.'],
  [null, 'Le chiffre des centièmes, $8$, n’a pas été regardé.', 'Ce nombre est arrondi à l’unité, pas au dixième.'],
  [null, 'Le chiffre des dixièmes, $6$, n’a pas été regardé.', 'Ce nombre garde encore un chiffre après la virgule.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Calculer un angle',
  tagline: 'deux longueurs, un quotient, un angle',
  world: 'Le parc dans les arbres',
  hello:
    'Le parc dans les arbres construit son coin des petits : un toboggan, un filet d’escalade. Cette fois, les longueurs sont mesurées, et ce sont les angles que les moniteurs cherchent.',
  method:
    'La méthode : dans un triangle rectangle, je nomme pour l’angle cherché les deux côtés connus ; j’écris le quotient — cosinus, sinus ou tangente — qui les compare ; la touche arccos, arcsin ou arctan remonte du quotient à l’angle ; j’arrondis à la précision demandée.',
  goals: [
    'calculer un angle aigu à la calculatrice à partir de son cosinus, de son sinus ou de sa tangente',
    'choisir le quotient selon les deux longueurs connues',
    'arrondir la mesure au degré ou au dixième de degré',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : écrire un quotient, nommer les côtés, arrondir un nombre.',
      bravo: 'Tout est prêt. Le toboggan des petits t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le toboggan des petits',
      icon: '🗝',
      module: 1,
      key: {
        id: K.mesure,
        name: 'la clé de la touche arc',
        rule: 'du quotient à l’angle :\narccos, arcsin, arctan',
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            'À chaque valeur du cosinus, du sinus ou de la tangente correspond un seul angle aigu : connaître le quotient, c’est connaître l’angle.',
          ],
          [
            'Méthode',
            'La calculatrice remonte du quotient à l’angle avec les touches *arccos*, *arcsin* et *arctan*, souvent notées $\\cos^{-1}$, $\\sin^{-1}$ et $\\tan^{-1}$.',
          ],
          [
            'Remarque',
            'La touche $\\sin$ part d’un angle et donne un quotient ; la touche arcsin fait le chemin inverse. La calculatrice doit être réglée en degrés.',
          ],
        ],
        example: `Une glissière de $${TOBOGGAN.L}$ m descend d’une tour de $${TOBOGGAN.h}$ m : $\\sin \\widehat{BAC} = \\dfrac{${TOBOGGAN.h}}{${TOBOGGAN.L}} = ${d(tobogganSin)}$, donc $\\widehat{BAC} = \\arcsin(${d(tobogganSin)}) = ${tobogganAngle}^\\circ$.`,
      },
      bravo: 'Je connais le quotient : la touche arc me donne l’angle.',
    },
    {
      id: 'k2',
      name: 'Le filet d’escalade',
      icon: '🗝',
      module: 2,
      key: {
        id: K.ligne,
        name: 'la clé des deux côtés connus',
        rule: 'les deux côtés connus\ndésignent le quotient',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour calculer un angle aigu d’un triangle rectangle, je nomme pour CET angle les deux côtés dont je connais la longueur.',
          ],
          [
            'Méthode',
            'Adjacent et hypoténuse : j’écris le cosinus. Opposé et hypoténuse : le sinus. Opposé et adjacent : la tangente.',
          ],
          [
            'Remarque',
            'Les deux angles aigus d’un triangle rectangle font $90^\\circ$ à eux deux : quand on connaît l’un, on connaît l’autre.',
          ],
        ],
        example: `Un filet dont le pied est à $${FILET.d}$ m du poteau, accroché à $${FILET.h}$ m de haut. Pour l’angle $\\widehat{BAC}$, $[BC]$ est opposé et $[AB]$ adjacent : $\\tan \\widehat{BAC} = \\dfrac{${FILET.h}}{${FILET.d}}$, donc $\\widehat{BAC} = \\arctan\\left(\\dfrac{${FILET.h}}{${FILET.d}}\\right) \\approx ${filetAngle}^\\circ$.`,
      },
      bravo: 'Je nomme les deux côtés connus pour l’angle cherché : ils désignent le quotient.',
    },
    {
      id: 'k3',
      name: 'La fiche de sécurité',
      icon: '🗝',
      module: 3,
      key: {
        id: K.arrondir,
        name: 'la clé de l’arrondi',
        rule: 'je regarde le chiffre\nqui suit celui que je garde',
      },
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            'La calculatrice donne une *valeur approchée* de l’angle : on l’annonce avec le signe $\\approx$.',
          ],
          [
            'Méthode',
            'Pour *arrondir au degré*, je regarde le chiffre des dixièmes : de $0$ à $4$, je garde le nombre de degrés ; de $5$ à $9$, je passe au degré suivant. Pour arrondir au dixième de degré, je regarde le chiffre des centièmes.',
          ],
          ['Remarque', 'Je garde le quotient exact dans la calculatrice : je n’arrondis qu’à la fin.'],
        ],
        example: `Tour de $${FICHE.h}$ m, glissière de $${FICHE.L}$ m : la calculatrice affiche $${display(ficheAngle)}\\ldots$ Au degré près : $${unit(ficheAngle)}^\\circ$. Au dixième de degré près : $${d(tenth(ficheAngle))}^\\circ$.`,
      },
      bravo: 'Arrondir n’est pas couper : le chiffre suivant décide.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Dans les arbres ou sur ta copie : nommer, écrire le quotient, remonter à l’angle, arrondir.',
      rounds: [() => written(WRITTEN.mesure), () => written(WRITTEN.ligne), () => written(WRITTEN.arrondir)],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Un quotient choisi, un angle calculé, une mesure arrondie, une conclusion : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : la touche arc, le choix du quotient, l’arrondi.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'arccos, arcsin, arctan : du quotient à l’angle',
                  name: 'remonter à l’angle',
                  ex: `$\\arcsin(${d(tobogganSin)}) = ${tobogganAngle}^\\circ$`,
                },
                {
                  rule: 'les deux côtés connus désignent le quotient',
                  name: 'choisir',
                  ex: 'côté opposé et côté adjacent connus : la tangente',
                },
                {
                  rule: 'le chiffre qui suit celui que je garde décide',
                  name: 'arrondir',
                  ex: `$${display(ficheAngle)}\\ldots \\approx ${unit(ficheAngle)}^\\circ$ ; $\\approx ${d(tenth(ficheAngle))}^\\circ$`,
                },
              ],
              example: [
                `toboggan des petits : $AC = ${d(PETITS.L)}$ m, $BC = ${d(PETITS.h)}$ m`,
                `$\\sin \\widehat{BAC} = \\dfrac{${d(PETITS.h)}}{${d(PETITS.L)}} = ${d(PETITS.h / PETITS.L)}$`,
                `$\\widehat{BAC} = \\arcsin(${d(PETITS.h / PETITS.L)}) \\approx ${d(tenth(petitsAngle))}^\\circ$`,
              ],
              traps: [
                'Taper la touche $\\sin$ sur un quotient : elle part d’un angle.',
                'Nommer les côtés pour l’autre angle aigu.',
                'Couper l’affichage au lieu de l’arrondir.',
                'Laisser la calculatrice en radians ou en grades : elle doit être en degrés.',
              ],
              words: [
                ['arccos, arcsin, arctan', 'les touches qui remontent du quotient à l’angle'],
                ['valeur approchée', 'un nombre proche de la valeur exacte, annoncé par ≈'],
                ['arrondir au degré', 'donner le nombre entier de degrés le plus proche'],
              ],
            }),
          ),
      ],
    },
  ],
});
