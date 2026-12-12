/**
 * Lesson 1 of « Rotations et homothéties » (3e) — « Homothétie », played in its own flat world « Ombres et lumière »
 * (`shadow-light`, kit2d; its story: `world/story.js`): a week of shadows at the MJC — a light table, the photo club's
 * darkroom, a shadow theatre. This file is the lesson's YARD: what the platform reads of any lesson (its keys and
 * their rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student
 * reads or must find is COMPUTED here from its data. No money.
 * Learning points: P1 the image by a positive ratio, enlargement or reduction (🗝 rapport-positif); P2 a negative
 * ratio, the image on the other side of the centre (🗝 rapport-negatif); P3 the ratio from two lengths, the link with
 * Thalès (🗝 rapport-longueurs).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { positif: 'rapport-positif', negatif: 'rapport-negatif', longueurs: 'rapport-longueurs' };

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
/** A product or a quotient freed from the float's dust. */
const r = (x) => Math.round(x * 1e6) / 1e6;
/**
 * The claim of a written answer whose holes may hold a decimal, maybe negative: each value is counted in the unit of
 * its hole (`per`: 10 for tenths, the default, 1 for whole numbers), a negative one as 500 + its count (so −5,5 and
 * 5,5 differ); a value that is not a whole number of that unit claims nothing.
 */
const tenthsOf =
  (key, expected, per = expected.map(() => 10)) =>
  (values) => {
    const count = (v, i) => {
      const n = typeof v === 'number' ? Math.round(v * per[i]) : null;
      if (n === null || Math.abs(v * per[i] - n) > 1e-9 || Math.abs(n) >= 500) return null;
      return n < 0 ? 500 - n : n;
    };
    return numbersOf(key, expected.map(count))(values.map(count));
  };
/** A decimal in a formula: « 1{,}5 », « -2{,}5 ». */
const d = (v) => String(v).replace('.', '{,}');

// —— the measures of the story: DATA only ——
/** Window 1: the hedgehog's nose on the plate (cm from the lamp's foot) and the lamp's ratio. */
export const HERISSON = { k: 1.5, nez: 18 };
/** Window 2: the cat's eye on the negative (mm from the lens) and the enlarger's ratio. */
export const CHAT = { k: -5, oeil: 13 };
/** Window 3: the dragon and its shadow (cm). */
export const DRAGON = { h: 28, ombre: 98 };

// —— the written answers ——
/** P1: a ratio 1,4, a point and a side. */
export const W1 = { k: 1.4, OA: 15, AB: 4.5 };
const w1 = [r(W1.k * W1.OA), r(W1.k * W1.AB)];
/** P2: a ratio −2, a point; the code of the side — 1 the same side, 2 the other side. */
export const W2 = { k: -2, OM: 3.6 };
const w2 = [2, r(-W2.k * W2.OM)];
/** P3: two distances on the same side, then a side. */
export const W3 = { OA: 2.5, OA2: 6, AB: 3.5 };
const k3 = r(W3.OA2 / W3.OA);
const w3 = [k3, r(k3 * W3.AB)];

export const WRITTEN = typeset({
  'rapport-positif': {
    intro: 'Sans la lampe, comme sur ta copie : une image par un rapport positif.',
    prompt: `L’homothétie de centre $O$ et de rapport $${d(W1.k)}$ envoie $A$ sur $A'$ et $B$ sur $B'$. On a $OA = ${W1.OA}$ cm et $AB = ${d(W1.AB)}$ cm. Calcule $OA'$, puis $A'B'$.`,
    template: ["$OA'$ : ", { a: w1[0] }, " cm ; $A'B'$ : ", { a: w1[1] }, ' cm'],
    help: 'L’image est sur la demi-droite $[OA)$ : sa distance au centre est multipliée par le rapport, comme chaque longueur.',
    bravo: `$OA' = ${d(W1.k)} \\times ${W1.OA} = ${w1[0]}$ cm et $A'B' = ${d(W1.k)} \\times ${d(W1.AB)} = ${d(w1[1])}$ cm.`,
    lineText: 'les deux longueurs de l’image',
    evidence: tenthsOf(K.positif, w1),
  },
  'rapport-negatif': {
    intro: 'Un rapport négatif : de quel côté, et à quelle distance ?',
    prompt: `L’homothétie de centre $O$ et de rapport $${W2.k}$ envoie $M$ sur $M'$, avec $OM = ${d(W2.OM)}$ cm. $M'$ est-il du même côté que $M$ ? Écris $1$ pour oui, $2$ pour non. Calcule $OM'$.`,
    template: ['même côté : ', { a: w2[0] }, " ; $OM'$ : ", { a: w2[1] }, ' cm'],
    help: 'Un rapport négatif fait passer l’image de l’autre côté du centre ; la distance est multipliée par le rapport sans son signe.',
    bravo: `Rapport négatif : $M'$ est de l’autre côté de $O$, et $OM' = ${-W2.k} \\times ${d(W2.OM)} = ${d(w2[1])}$ cm.`,
    lineText: 'le côté et la distance',
    evidence: tenthsOf(K.negatif, w2),
  },
  'rapport-longueurs': {
    intro: 'Le rapport n’est pas donné : il se lit sur deux longueurs.',
    prompt: `$A'$ est l’image de $A$ par une homothétie de centre $O$, du même côté que $A$. On a $OA = ${d(W3.OA)}$ cm et $OA' = ${W3.OA2}$ cm. Calcule le rapport, puis l’image d’un segment $[AB]$ de $${d(W3.AB)}$ cm.`,
    template: ['rapport : ', { a: w3[0] }, " ; $A'B'$ : ", { a: w3[1] }, ' cm'],
    help: 'Le rapport est le quotient de la distance de l’image au centre par celle du point au centre.',
    bravo: `$k = \\dfrac{${W3.OA2}}{${d(W3.OA)}} = ${d(k3)}$, donc $A'B' = ${d(k3)} \\times ${d(W3.AB)} = ${d(w3[1])}$ cm.`,
    lineText: 'le rapport et une longueur',
    evidence: tenthsOf(K.longueurs, w3),
  },
});

// —— the exam sheet: the photo club's enlarger ——
/** The enlarger of the brevet: its ratio, the negative's width and a point (mm). */
export const AGRANDI = { k: -6, largeur: 24, OP: 9 };
/** The second negative: its width and the print's (cm), on the other side. */
export const TIRAGE = { negatif: 3, photo: 16.5 };
/** The thumbnail: the print reduced by this ratio. */
export const VIGNETTE = 0.5;
const OP2 = r(-AGRANDI.k * AGRANDI.OP);
const large = r(-AGRANDI.k * AGRANDI.largeur);
const kT = r(-TIRAGE.photo / TIRAGE.negatif);
const petite = r(VIGNETTE * large);
export const BREVET = typeset({
  title: 'L’agrandisseur du club photo',
  statement: `Dans un agrandisseur, la photo est l’image du négatif par une homothétie dont le centre $O$ est la lentille. Pour un premier tirage, le rapport est $${AGRANDI.k}$. Sur le négatif, la largeur de l’image mesure $${AGRANDI.largeur}$ mm, et un point $P$ est à $${AGRANDI.OP}$ mm de $O$.`,
  parts: [
    {
      key: K.negatif,
      q: `L’image $P'$ du point $P$ est-elle du même côté que $P$ par rapport à $O$ ? Écris $1$ pour oui, $2$ pour non. Calcule $OP'$.`,
      template: ['même côté : ', { a: 2 }, " ; $OP'$ : ", { a: OP2 }, ' mm'],
      help: 'Regarde le signe du rapport ; une distance est multipliée par le rapport sans son signe.',
      ok: `Le rapport est négatif : $P'$ est de l’autre côté de $O$, et $OP' = ${-AGRANDI.k} \\times ${AGRANDI.OP} = ${OP2}$ mm.`,
      evidence: tenthsOf(K.negatif, [2, OP2], [1, 1]),
    },
    {
      key: K.negatif,
      q: 'Calcule la largeur de la photo.',
      template: ['largeur : ', { a: large }, ' mm'],
      help: 'Chaque longueur de l’image est multipliée par le rapport sans son signe.',
      ok: `$${-AGRANDI.k} \\times ${AGRANDI.largeur} = ${large}$ mm.`,
      evidence: tenthsOf(K.negatif, [large], [1]),
    },
    {
      key: K.longueurs,
      q: `Pour un second tirage, un négatif large de $${TIRAGE.negatif}$ cm donne une photo large de $${d(TIRAGE.photo)}$ cm, de l’autre côté de la lentille. Quel est le rapport de cette homothétie ?`,
      template: ['rapport : ', { a: kT }],
      help: 'Divise une longueur de l’image par la longueur qui lui correspond ; le côté donne le signe.',
      ok: `$${d(TIRAGE.photo)} \\div ${TIRAGE.negatif} = ${d(-kT)}$ et l’image est de l’autre côté : $k = ${d(kT)}$.`,
      evidence: tenthsOf(K.longueurs, [kT]),
    },
    {
      key: K.positif,
      q: `Pour une vignette, la première photo est réduite par une homothétie de rapport $${d(VIGNETTE)}$. Est-ce un agrandissement ou une réduction ? Écris $1$ pour un agrandissement, $2$ pour une réduction. Quelle est la largeur de la vignette ?`,
      template: ['nature : ', { a: 2 }, ' ; largeur : ', { a: petite }, ' mm'],
      help: 'Un rapport entre $0$ et $1$ rapproche chaque point du centre.',
      ok: `$0 < ${d(VIGNETTE)} < 1$ : une réduction, et $${d(VIGNETTE)} \\times ${large} = ${petite}$ mm.`,
      evidence: tenthsOf(K.positif, [2, petite], [1, 1]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  prop: {
    name: 'Utiliser un coefficient de proportionnalité',
    recall:
      'Deux grandeurs sont proportionnelles quand on passe de l’une à l’autre en multipliant toujours par le même nombre : le coefficient de proportionnalité.',
    ex: 'Coefficient $3$ : $4$ donne $12$, $2{,}5$ donne $7{,}5$.',
    more: [
      {
        q: 'Coefficient $2{,}5$ : l’image de $6$ est',
        o: ['$15$', '$8{,}5$', '$2{,}4$'],
        a: 0,
        why: '$2{,}5 \\times 6 = 15$.',
      },
      {
        q: 'Coefficient $0{,}5$ : l’image de $13$ est',
        o: ['$6{,}5$', '$26$', '$13{,}5$'],
        a: 0,
        why: '$0{,}5 \\times 13 = 6{,}5$.',
      },
    ],
  },
  quatrieme: {
    name: 'Calculer une quatrième proportionnelle',
    recall: 'Si $\\dfrac{a}{b} = \\dfrac{x}{c}$, alors $x = \\dfrac{a \\times c}{b}$ : le produit en croix.',
    ex: '$\\dfrac{3}{4} = \\dfrac{x}{10}$ donne $x = \\dfrac{3 \\times 10}{4} = 7{,}5$.',
    more: [
      {
        q: '$\\dfrac{2}{5} = \\dfrac{x}{12}$ : $x$ vaut',
        o: ['$4{,}8$', '$9$', '$30$'],
        a: 0,
        why: '$2 \\times 12 \\div 5 = 4{,}8$.',
      },
      {
        q: '$\\dfrac{9}{6} = \\dfrac{x}{4}$ : $x$ vaut',
        o: ['$6$', '$7$', '$13{,}5$'],
        a: 0,
        why: '$9 \\times 4 \\div 6 = 6$.',
      },
    ],
  },
  symetrie: {
    name: 'Construire le symétrique par rapport à un point',
    recall:
      "Le symétrique de $M$ par rapport au point $O$ est le point $M'$ tel que $O$ soit le milieu de $[MM']$ : un demi-tour autour de $O$.",
    ex: "Si $OM = 4$ cm, alors $OM' = 4$ cm, de l’autre côté de $O$.",
    more: [
      {
        q: 'Par la symétrie de centre $O$, un segment de $5$ cm a pour image un segment de',
        o: ['$5$ cm', '$10$ cm', '$2{,}5$ cm'],
        a: 0,
        why: 'Une symétrie centrale garde les longueurs.',
      },
      {
        q: 'Le symétrique de $M$ par rapport à $O$ est',
        o: ['de l’autre côté de $O$', 'du même côté que $M$', 'sur une droite qui ne passe pas par $O$'],
        a: 0,
        why: "$O$ est le milieu de $[MM']$.",
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'prop',
    q: 'Coefficient $1{,}2$ : l’image de $8{,}5$ est…',
    o: ['$10{,}2$', '$9{,}7$', '$7{,}3$'],
    a: 0,
    why: '$1{,}2 \\times 8{,}5 = 10{,}2$.',
  },
  {
    skill: 'prop',
    q: '$12$ devient $42$. Le coefficient est…',
    o: ['$3{,}5$', '$30$', '$54$'],
    a: 0,
    why: '$42 \\div 12 = 3{,}5$.',
  },
  {
    skill: 'quatrieme',
    q: '$\\dfrac{4}{7} = \\dfrac{x}{17{,}5}$ : $x$ vaut…',
    o: ['$10$', '$14{,}5$', '$30{,}625$'],
    a: 0,
    why: '$4 \\times 17{,}5 \\div 7 = 10$.',
  },
  {
    skill: 'quatrieme',
    q: '$\\dfrac{x}{3} = \\dfrac{8}{12}$ : $x$ vaut…',
    o: ['$2$', '$-1$', '$24$'],
    a: 0,
    why: '$8 \\times 3 \\div 12 = 2$.',
  },
  {
    skill: 'symetrie',
    q: '$OM = 3{,}7$ cm. Son symétrique par rapport à $O$ est à…',
    o: ['$3{,}7$ cm de $O$', '$7{,}4$ cm de $O$', '$1{,}85$ cm de $O$'],
    a: 0,
    why: "$O$ est le milieu de $[MM']$.",
  },
  {
    skill: 'symetrie',
    q: 'Un demi-tour autour de $O$, c’est…',
    o: ['la symétrie de centre $O$', 'une symétrie d’axe passant par $O$', 'une translation'],
    a: 0,
    why: 'Un demi-tour autour d’un point est la symétrie centrale.',
  },
];
const NO = [
  [null, 'Le coefficient a été ajouté.', 'Le coefficient a été retranché.'],
  [null, 'Les deux nombres ont été retranchés.', 'Les deux nombres ont été ajoutés.'],
  [null, 'La différence $7 - 4$ a été retranchée.', 'Le produit a été divisé par $4$ au lieu de $7$.'],
  [null, 'La différence $12 - 8$ a été retranchée de $3$.', '$8 \\times 3$ a été calculé, sans diviser par $12$.'],
  [
    null,
    'Cette distance a été doublée : le symétrique est à la même distance.',
    'Cette distance a été partagée en deux.',
  ],
  [
    null,
    'Une symétrie d’axe retourne la figure comme un miroir.',
    'Une translation fait glisser la figure sans tourner.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

const herisson = r(HERISSON.k * HERISSON.nez);
const chat = r(-CHAT.k * CHAT.oeil);
const kDragon = r(DRAGON.ombre / DRAGON.h);
export const YARD = typeset({
  title: 'Homothétie',
  tagline: 'agrandir, réduire, retourner depuis un centre',
  world: 'Ombres et lumière',
  hello:
    'Les vacances de printemps à la MJC : un atelier d’ombres. Une lampe agrandit un oiseau de verre, un agrandisseur retourne une photo, un spectacle projette un dragon sur un drap.',
  method:
    'La méthode : l’image d’un point est sur la droite qui passe par le centre ; un rapport positif la garde du même côté, un rapport négatif la fait passer de l’autre côté ; sa distance au centre et chaque longueur sont multipliées par le rapport sans son signe ; le rapport se lit sur deux longueurs qui se correspondent.',
  goals: [
    'construire l’image d’un point ou d’une figure par une homothétie de rapport positif',
    'construire l’image par une homothétie de rapport négatif',
    'trouver le rapport d’une homothétie à partir de deux longueurs, et faire le lien avec Thalès',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : le coefficient de proportionnalité, la quatrième proportionnelle, le demi-tour.',
      bravo: 'Tout est prêt. L’atelier d’ombres commence.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La table d’ombres',
      icon: '🗝',
      module: 1,
      key: {
        id: K.positif,
        name: 'la clé du rapport positif',
        rule: "M' sur [OM), et OM' = k × OM",
      },
      lesson: {
        blocks: [
          [
            'Définition',
            "Soit $O$ un point et $k$ un nombre positif. L’image d’un point $M$ par l’*homothétie* de *centre* $O$ et de *rapport* $k$ est le point $M'$ de la demi-droite $[OM)$ tel que $OM' = k \\times OM$.",
          ],
          [
            'Propriété',
            'L’image d’une figure a la même forme ; chacune de ses longueurs est multipliée par $k$. Si $k > 1$, c’est un *agrandissement* ; si $0 < k < 1$, une *réduction*.',
          ],
        ],
        example: `La lampe, rapport $${d(HERISSON.k)}$ : le nez du hérisson est à $${HERISSON.nez}$ cm du pied, son ombre à $${d(HERISSON.k)} \\times ${HERISSON.nez} = ${herisson}$ cm.`,
      },
      bravo: 'Un rapport positif : la même demi-droite, la distance multipliée par $k$.',
    },
    {
      id: 'k2',
      name: 'Le labo photo',
      icon: '🗝',
      module: 2,
      key: {
        id: K.negatif,
        name: 'la clé du rapport négatif',
        rule: "k < 0 : M' de l’autre côté de O\nOM' = (−k) × OM",
      },
      lesson: {
        blocks: [
          [
            'Définition',
            "Si $k$ est négatif, l’image $M'$ de $M$ est sur la droite $(OM)$, de l’autre côté de $O$, et $OM' = (-k) \\times OM$.",
          ],
          [
            'Propriété',
            'Les longueurs de l’image sont multipliées par le rapport sans son signe. Le rapport $-1$ est la symétrie de centre $O$ : un demi-tour.',
          ],
        ],
        example: `L’agrandisseur, rapport $${CHAT.k}$ : l’œil du chat est à $${CHAT.oeil}$ mm de la lentille, son image à $${-CHAT.k} \\times ${CHAT.oeil} = ${chat}$ mm, de l’autre côté.`,
      },
      bravo: 'Un rapport négatif : de l’autre côté du centre, la distance multipliée par $-k$.',
    },
    {
      id: 'k3',
      name: 'Le spectacle',
      icon: '🗝',
      module: 3,
      key: {
        id: K.longueurs,
        name: 'la clé des longueurs',
        rule: "k = OA' ÷ OA = A'B' ÷ AB\nle signe : le côté",
      },
      lesson: {
        blocks: [
          [
            'Propriété',
            "Si $A'$ et $B'$ sont les images de $A$ et $B$ par une homothétie de centre $O$ et de rapport $k$, alors $\\dfrac{OA'}{OA} = \\dfrac{A'B'}{AB}$ ; c’est $k$ si l’image est du même côté, $-k$ sinon.",
          ],
          [
            'Remarque',
            "C’est la propriété de Thalès : les droites $(AB)$ et $(A'B')$ sont parallèles, dans des triangles emboîtés ($k > 0$) ou en papillon ($k < 0$).",
          ],
        ],
        example: `Le dragon : $${DRAGON.h}$ cm, son ombre $${DRAGON.ombre}$ cm, donc $k = ${DRAGON.ombre} \\div ${DRAGON.h} = ${d(kDragon)}$.`,
      },
      bravo: 'Le rapport : deux longueurs qui se correspondent, et le côté pour le signe.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'À l’atelier ou sur ta copie : une image, un côté, un rapport.',
      rounds: [
        () => written(WRITTEN['rapport-positif']),
        () => written(WRITTEN['rapport-negatif']),
        () => written(WRITTEN['rapport-longueurs']),
      ],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un côté, une distance, un rapport retrouvé, une réduction : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : le rapport positif, le rapport négatif, le rapport lu sur les longueurs.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: "$M'$ sur $[OM)$ et $OM' = k \\times OM$",
                  name: 'le rapport positif',
                  ex: `$${d(HERISSON.k)} \\times ${HERISSON.nez} = ${herisson}$ cm`,
                },
                {
                  rule: "$k < 0$ : $M'$ de l’autre côté de $O$",
                  name: 'le rapport négatif',
                  ex: `$${-CHAT.k} \\times ${CHAT.oeil} = ${chat}$ mm`,
                },
                {
                  rule: "$k = \\dfrac{OA'}{OA} = \\dfrac{A'B'}{AB}$",
                  name: 'le rapport par les longueurs',
                  ex: `$${DRAGON.ombre} \\div ${DRAGON.h} = ${d(kDragon)}$`,
                },
              ],
              example: [
                `l’agrandisseur : rapport $${AGRANDI.k}$, un point à $${AGRANDI.OP}$ mm de la lentille`,
                `son image : de l’autre côté, à $${-AGRANDI.k} \\times ${AGRANDI.OP} = ${OP2}$ mm`,
                `un négatif de $${TIRAGE.negatif}$ cm, une photo de $${d(TIRAGE.photo)}$ cm : $k = ${d(kT)}$`,
              ],
              traps: [
                'Ajouter la différence au lieu de multiplier par le rapport.',
                'Placer l’image du même côté avec un rapport négatif.',
                "Diviser dans le mauvais sens : $\\dfrac{OA}{OA'}$ au lieu de $\\dfrac{OA'}{OA}$.",
                'Mesurer une distance depuis un autre point que le centre.',
              ],
              words: [
                ['homothétie', 'une transformation qui agrandit ou réduit une figure depuis un point, le centre'],
                ['rapport', 'le nombre $k$ qui multiplie les distances au centre'],
                ['agrandissement', 'une homothétie dont le rapport, sans son signe, dépasse $1$'],
              ],
            }),
          ),
      ],
    },
  ],
});
