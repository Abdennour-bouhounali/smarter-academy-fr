/**
 * Lesson 1 of « Rotations et homothéties » (3e) — « Faire tourner une figure : la rotation », played in its own flat
 * world « La fête foraine » (`fun-fair`, `world/story.js`): the fair set up on the esplanade — the big wheel, the crane
 * truck, the arch's sun. This file is the lesson's YARD: what the platform reads of any lesson (its keys and their
 * rules, the warm-up questions, the written answers, the brevet challenge, the fiche). Every number the student reads
 * or must find is COMPUTED here from its data. No money.
 * Learning points: P1 the image of a point (🗝 image-point); P2 the image of a figure (🗝 image-figure); P3 what a
 * rotation keeps — lengths, angles, areas (🗝 conservation).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { point: 'image-point', figure: 'image-figure', garde: 'conservation' };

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
const d = (v) => String(Math.round(v * 1000) / 1000).replace('.', '{,}');
/** The quarter turn ↺ about the origin, exact. */
const quarterCcw = ([x, y]) => [-y, x];

// —— the measures of the windows' examples: DATA only ——
/** The first window: a lamp 7 m from the hub, the wheel turned 40°. */
export const LAMPE = { r: 7, a: 40 };
/** The second window: a corner of a stand turned a quarter turn ↺ about the turret. */
export const COIN = [5, 2];
const coinImage = quarterCcw(COIN);
/** The third window: a garland around a sun of 10 rays, each ray 0,6 m². */
export const ROSACE = { n: 10, area: 0.6 };

// —— the written answers ——
/** P1: a point 6,5 cm from O, turned 70°: OM' and the angle MOM'. */
export const W1 = { r: 6.5, a: 70 };
/** P2: A(1 ; −3) turned a quarter turn ↺ about the origin: its image. */
export const W2 = [1, -3];
const w2 = quarterCcw(W2);
/** P3: a rosette of 8 identical petals, each 2,5 cm². */
export const W3 = { n: 8, area: 2.5 };
const w3 = [360 / W3.n, W3.n * W3.area];

export const WRITTEN = typeset({
  [K.point]: {
    intro: 'Sans la roue, comme sur ta copie : un point et son image.',
    prompt: `$M$ est à $${d(W1.r)}$ cm de $O$. $M'$ est l’image de $M$ par la rotation de centre $O$ et d’angle $${W1.a}^\\circ$. Donne $OM'$ et l’angle $\\widehat{MOM'}$.`,
    template: ["$OM' =$ ", { a: W1.r }, " cm ; $\\widehat{MOM'} =$ ", { a: W1.a }, '°'],
    help: "En tournant autour de $O$, le point reste sur son cercle ; l’angle se lit en $O$, de $M$ vers $M'$.",
    bravo: `$OM' = OM = ${d(W1.r)}$ cm et $\\widehat{MOM'} = ${W1.a}^\\circ$ : la même distance, l’angle de la rotation.`,
    lineText: 'la distance et l’angle',
    evidence: numbersOf(K.point, [W1.r, W1.a]),
  },
  [K.figure]: {
    intro: 'Un sommet sur un quadrillage, tourné d’un quart de tour.',
    prompt: `Dans un repère d’origine $O$, $A(${d(W2[0])} ; ${d(W2[1])})$ tourne de $90^\\circ$ autour de $O$, dans le sens inverse des aiguilles d’une montre. Donne les coordonnées de son image $A'$.`,
    template: ["$A'$ ( ", { a: w2[0] }, ' ; ', { a: w2[1] }, ' )'],
    help: 'Trace le segment $[OA]$ et fais-le tourner d’un quart de tour : ses deux longueurs sur le quadrillage échangent leur place.',
    bravo: `Un quart de tour ↺ : $(x ; y)$ arrive en $(-y ; x)$, donc $A'(${d(w2[0])} ; ${d(w2[1])})$.`,
    lineText: 'les coordonnées de l’image',
    evidence: numbersOf(K.figure, w2),
  },
  [K.garde]: {
    intro: 'Une rosace : un pétale, puis tous.',
    prompt: `Une rosace a $${W3.n}$ pétales identiques, régulièrement répartis autour de son centre. Un pétale a une aire de $${d(W3.area)}$ cm². Donne l’angle entre deux pétales voisins, puis l’aire de la rosace.`,
    template: ['angle : ', { a: w3[0] }, '° ; aire : ', { a: w3[1] }, ' cm²'],
    help: 'Chaque pétale est l’image du précédent par une rotation : il a la même aire. Les pétales font un tour complet.',
    bravo: `$360 \\div ${W3.n} = ${d(w3[0])}^\\circ$ ; $${W3.n} \\times ${d(W3.area)} = ${d(w3[1])}$ cm².`,
    lineText: 'l’angle et l’aire',
    evidence: numbersOf(K.garde, w3),
  },
});

// —— the exam sheet: the fair's big wheel ——
/** The wheel of the sheet: 16 nacelles, hooked 12 m from the hub. */
export const ROUE = { n: 16, r: 12 };
/** A hook in the axes of the hub (metres), turned a quarter turn ↺. */
export const CROCHET = [12, 0];
/** The hub's sign: a right triangle (m). */
export const PANNEAU = { a: 1.2, b: 0.9 };
/** The hub's rosette: 16 rays of 0,35 m² each. */
export const RAYON = 0.35;
const step = 360 / ROUE.n;
const crochet = quarterCcw(CROCHET);
const panneau = (PANNEAU.a * PANNEAU.b) / 2;
const plexi = ROUE.n * RAYON;
export const BREVET = typeset({
  title: 'La grande roue de la foire',
  statement: `Une grande roue a $${ROUE.n}$ nacelles régulièrement réparties ; leurs crochets sont à $${ROUE.r}$ m du moyeu $O$. On repère la roue dans un repère d’origine $O$, unité : le mètre. Au moyeu est fixé un panneau en forme de triangle rectangle de côtés $${d(PANNEAU.a)}$ m et $${d(PANNEAU.b)}$ m autour de l’angle droit, et une rosace de $${ROUE.n}$ rayons identiques de $${d(RAYON)}$ m² chacun.`,
  parts: [
    {
      key: K.point,
      q: 'Quel est l’angle de la rotation de centre $O$ qui amène une nacelle à la place de sa voisine ? À quelle distance du moyeu arrive son crochet ?',
      template: ['angle : ', { a: step }, '° ; distance : ', { a: ROUE.r }, ' m'],
      help: 'Les nacelles font un tour complet, régulièrement réparties. Une rotation garde la distance au centre.',
      ok: `$360 \\div ${ROUE.n} = ${d(step)}^\\circ$ ; le crochet reste sur son cercle, à $${ROUE.r}$ m de $O$.`,
      evidence: numbersOf(K.point, [step, ROUE.r]),
    },
    {
      key: K.figure,
      q: `Un crochet est au point $C(${CROCHET[0]} ; ${CROCHET[1]})$. La roue tourne de $90^\\circ$ dans le sens inverse des aiguilles d’une montre. Donne les coordonnées de son image $C'$.`,
      template: ["$C'$ ( ", { a: crochet[0] }, ' ; ', { a: crochet[1] }, ' )'],
      help: 'Le crochet est sur l’axe horizontal, à droite du moyeu ; un quart de tour ↺ le met sur l’axe vertical.',
      ok: `Un quart de tour ↺ : $C'(${crochet[0]} ; ${crochet[1]})$, toujours à $${ROUE.r}$ m de $O$.`,
      evidence: numbersOf(K.figure, crochet),
    },
    {
      key: K.garde,
      q: 'La roue tourne : le panneau aussi. Donne l’aire de l’image du panneau, puis la mesure de son angle droit tourné.',
      template: ['aire : ', { a: panneau }, ' m² ; angle : ', { a: 90 }, '°'],
      help: 'Calcule l’aire du triangle rectangle. Une rotation conserve les aires et les angles.',
      ok: `$${d(PANNEAU.a)} \\times ${d(PANNEAU.b)} \\div 2 = ${d(panneau)}$ m² ; une rotation conserve les aires et les angles : $${d(panneau)}$ m² et $90^\\circ$.`,
      evidence: numbersOf(K.garde, [panneau, 90]),
    },
    {
      key: K.garde,
      q: 'Chaque rayon de la rosace est l’image du précédent par une rotation. Quelle aire de plexiglas pour toute la rosace ?',
      template: ['plexiglas : ', { a: plexi }, ' m²'],
      help: 'Les rayons sont tous les images d’un seul : ils ont la même aire.',
      ok: `$${ROUE.n} \\times ${d(RAYON)} = ${d(plexi)}$ m².`,
      evidence: numbersOf(K.garde, [plexi]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  angle: {
    name: 'Mesurer un angle',
    recall: 'Un angle droit mesure $90^\\circ$, un angle plat $180^\\circ$, un tour complet $360^\\circ$.',
    ex: 'Un quart de tour : $360 \\div 4 = 90^\\circ$.',
    more: [
      {
        q: 'Un demi-tour mesure',
        o: ['$180^\\circ$', '$90^\\circ$', '$360^\\circ$'],
        a: 0,
        why: 'La moitié de $360^\\circ$.',
      },
      {
        q: 'Un tiers de tour mesure',
        o: ['$120^\\circ$', '$30^\\circ$', '$60^\\circ$'],
        a: 0,
        why: '$360 \\div 3 = 120$.',
      },
    ],
  },
  cercle: {
    name: 'Le cercle',
    recall: 'Tous les points d’un cercle sont à la même distance de son centre : le rayon.',
    ex: 'Sur le cercle de centre $O$ et de rayon $4$ cm, chaque point est à $4$ cm de $O$.',
    more: [
      {
        q: 'Un cercle a un diamètre de $10$ cm. Son rayon :',
        o: ['$5$ cm', '$10$ cm', '$20$ cm'],
        a: 0,
        why: 'Le rayon est la moitié du diamètre.',
      },
      {
        q: '$A$ et $B$ sont sur un cercle de centre $O$, $OA = 3$ cm. $OB$ :',
        o: ['$3$ cm', '$6$ cm', 'on ne sait pas'],
        a: 0,
        why: 'Tous les points du cercle sont à la même distance de $O$.',
      },
    ],
  },
  triangle: {
    name: 'Le triangle équilatéral',
    recall: 'Un triangle équilatéral a trois côtés égaux et trois angles de $60^\\circ$.',
    ex: 'Un triangle isocèle dont l’angle entre les côtés égaux mesure $60^\\circ$ est équilatéral.',
    more: [
      {
        q: 'Les angles d’un triangle équilatéral mesurent',
        o: ['$60^\\circ$', '$90^\\circ$', '$45^\\circ$'],
        a: 0,
        why: '$180 \\div 3 = 60$.',
      },
      {
        q: 'Un triangle équilatéral a un côté de $7$ cm. Son périmètre :',
        o: ['$21$ cm', '$14$ cm', '$49$ cm'],
        a: 0,
        why: 'Trois côtés de $7$ cm.',
      },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'angle',
    q: 'Un angle droit mesure…',
    o: ['$90^\\circ$', '$180^\\circ$', '$45^\\circ$'],
    a: 0,
    why: 'Un quart de tour.',
  },
  {
    skill: 'angle',
    q: 'Un tour complet mesure…',
    o: ['$360^\\circ$', '$180^\\circ$', '$100^\\circ$'],
    a: 0,
    why: 'Quatre angles droits.',
  },
  {
    skill: 'cercle',
    q: '$M$ est sur le cercle de centre $O$ de rayon $6$ cm. $OM$ mesure…',
    o: ['$6$ cm', '$12$ cm', '$3$ cm'],
    a: 0,
    why: 'Le rayon.',
  },
  {
    skill: 'cercle',
    q: 'Un cercle a un rayon de $2{,}5$ cm. Son diamètre…',
    o: ['$5$ cm', '$2{,}5$ cm', '$1{,}25$ cm'],
    a: 0,
    why: 'Deux rayons.',
  },
  {
    skill: 'triangle',
    q: 'Un triangle a trois côtés de $4$ cm. Il est…',
    o: ['équilatéral', 'rectangle', 'quelconque'],
    a: 0,
    why: 'Trois côtés égaux.',
  },
  {
    skill: 'triangle',
    q: 'Un triangle équilatéral : chacun de ses angles mesure…',
    o: ['$60^\\circ$', '$90^\\circ$', '$30^\\circ$'],
    a: 0,
    why: '$180 \\div 3 = 60$.',
  },
];
const NO = [
  [null, 'C’est un angle plat.', 'C’est la moitié d’un angle droit.'],
  [null, 'C’est un demi-tour.', 'Les degrés ne se comptent pas par cent.'],
  [null, 'C’est le diamètre.', 'C’est la moitié du rayon.'],
  [null, 'C’est le rayon lui-même.', 'C’est la moitié du rayon.'],
  [null, 'Aucun angle droit n’est donné.', 'Trois côtés égaux : ce n’est pas un triangle quelconque.'],
  [
    null,
    'Un angle droit ne laisse que $90^\\circ$ pour les deux autres.',
    'Trois angles de $30^\\circ$ ne font que $90^\\circ$.',
  ],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Faire tourner une figure : la rotation',
  tagline: 'autour d’un centre, d’un angle, dans un sens',
  world: 'La fête foraine',
  hello:
    'La foire de printemps se monte sur l’esplanade : la grande roue tourne pour les essais, le camion-grue pose les stands, le soleil de l’arche attend d’être hissé.',
  method:
    'La méthode : une rotation a un centre, un angle et un sens. Un point reste à la même distance du centre et tourne de l’angle, dans le sens donné. Une figure tourne sommet par sommet ; son image a les mêmes longueurs, les mêmes angles, la même aire.',
  goals: [
    'construire l’image d’un point par une rotation',
    'construire l’image d’une figure par une rotation',
    'utiliser ce qu’une rotation conserve : longueurs, angles, aires',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : les angles, le cercle, le triangle équilatéral.',
      bravo: 'Tout est prêt. La grande roue t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'La grande roue',
      icon: '🗝',
      module: 1,
      key: {
        id: K.point,
        name: 'la clé de l’image d’un point',
        rule: "OM' = OM\nl’angle MOM' = l’angle de la rotation, dans son sens",
      },
      lesson: {
        blocks: [
          [
            'Définition',
            "La rotation de centre $O$, d’angle $\\alpha$, dans un sens donné, envoie $M$ sur $M'$ tel que $OM' = OM$ et $\\widehat{MOM'} = \\alpha$, dans ce sens.",
          ],
          [
            'Méthode',
            'Je trace le *cercle* de centre $O$ qui passe par $M$, puis je mesure l’*angle* au rapporteur, centré en $O$, dans le *sens* donné.',
          ],
          ['Remarque', 'Tourner de $65^\\circ$ dans un sens, c’est tourner de $295^\\circ$ dans l’autre.'],
        ],
        example: `Une ampoule à $${LAMPE.r}$ m du moyeu, la roue tourne de $${LAMPE.a}^\\circ$ : l’ampoule reste à $${LAMPE.r}$ m du moyeu et tourne de $${LAMPE.a}^\\circ$.`,
      },
      bravo: 'Un centre, un angle, un sens : le point reste sur son cercle.',
    },
    {
      id: 'k2',
      name: 'Le camion-grue',
      icon: '🗝',
      module: 2,
      key: {
        id: K.figure,
        name: 'la clé de l’image d’une figure',
        rule: 'les images des sommets, reliées dans le même ordre',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour construire l’image d’une figure, je construis les images de ses *sommets*, puis je les *relie* dans le même ordre.',
          ],
          [
            'Propriété',
            'La figure image est la même figure, *tournée* : un côté et son image forment l’angle de la rotation.',
          ],
          ['Remarque', 'Faire glisser la figure ne suffit pas : elle doit tourner aussi.'],
        ],
        example: `Le coin $(${COIN[0]} ; ${COIN[1]})$ d’un stand, tourné de $90^\\circ$ ↺ autour de la tourelle, arrive en $(${d(coinImage[0])} ; ${d(coinImage[1])})$.`,
      },
      bravo: 'Sommet par sommet : la figure entière a tourné.',
    },
    {
      id: 'k3',
      name: 'L’arche lumineuse',
      icon: '🗝',
      module: 3,
      key: {
        id: K.garde,
        name: 'la clé de ce que la rotation conserve',
        rule: 'les longueurs, les angles et les aires\nn figures autour d’un centre : 360° ÷ n',
      },
      lesson: {
        blocks: [
          ['Propriété', 'Une rotation conserve les *longueurs*, les *angles* et les *aires*.'],
          [
            'Méthode',
            'Je reconnais une figure image, j’associe chaque élément à son homologue, puis je reporte sa mesure.',
          ],
          ['Remarque', 'L’angle de la rotation n’est pas un angle de la figure.'],
        ],
        example: `Un soleil de $${ROSACE.n}$ rayons identiques de $${d(ROSACE.area)}$ m² : $360 \\div ${ROSACE.n} = ${d(360 / ROSACE.n)}^\\circ$ entre deux rayons, $${ROSACE.n} \\times ${d(ROSACE.area)} = ${d(ROSACE.n * ROSACE.area)}$ m² en tout.`,
      },
      bravo: 'Une figure qui tourne garde toutes ses mesures.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'À la foire ou sur ta copie : un centre, un angle, un sens.',
      rounds: [() => written(WRITTEN[K.point]), () => written(WRITTEN[K.figure]), () => written(WRITTEN[K.garde])],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un point, une figure, une mesure conservée : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : l’image d’un point, d’une figure, et ce que la rotation conserve.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: "OM' = OM, l’angle MOM' = l’angle de la rotation, dans son sens",
                  name: 'l’image d’un point',
                  ex: `$OM = ${LAMPE.r}$ m, la roue tourne de $${LAMPE.a}^\\circ$ : $OM' = ${LAMPE.r}$ m`,
                },
                {
                  rule: 'les images des sommets, reliées dans le même ordre',
                  name: 'l’image d’une figure',
                  ex: `$(${COIN[0]} ; ${COIN[1]})$ tourné de $90^\\circ$ ↺ : $(${d(coinImage[0])} ; ${d(coinImage[1])})$`,
                },
                {
                  rule: 'une rotation conserve les longueurs, les angles et les aires',
                  name: 'ce que la rotation conserve',
                  ex: `$${ROSACE.n}$ rayons : $360 \\div ${ROSACE.n} = ${d(360 / ROSACE.n)}^\\circ$`,
                },
              ],
              example: [
                `$${ROUE.n}$ nacelles : $360 \\div ${ROUE.n} = ${d(step)}^\\circ$ d’une nacelle à la suivante`,
                `le crochet $(${CROCHET[0]} ; ${CROCHET[1]})$ tourné de $90^\\circ$ ↺ : $(${crochet[0]} ; ${crochet[1]})$`,
                `le panneau tourné garde son aire : $${d(panneau)}$ m²`,
              ],
              traps: [
                'Oublier le sens : $90^\\circ$ dans un sens ou dans l’autre ne mène pas au même point.',
                'Faire glisser la figure sans la tourner.',
                'Tourner autour d’un autre point que le centre.',
                'Prendre l’angle de la rotation pour un angle de la figure.',
              ],
              words: [
                ['rotation', 'faire tourner autour d’un centre, d’un angle, dans un sens'],
                ['image', 'le point ou la figure obtenu après la rotation'],
                ['homologue', 'l’élément de l’image qui correspond à un élément de la figure'],
              ],
            }),
          ),
      ],
    },
  ],
});
