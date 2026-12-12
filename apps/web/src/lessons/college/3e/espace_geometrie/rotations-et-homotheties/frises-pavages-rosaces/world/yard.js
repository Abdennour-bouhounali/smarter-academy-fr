/**
 * Lesson 4 of « Rotations et homothéties » (3e) — « Frises, pavages et rosaces », played in its own flat world « Les
 * carreaux de ciment » (`tile-workshop`, `world/story.js`): a week of « stage d’observation » at a cement-tile workshop
 * — the wall of samples, the rosace panel, the entrance floor. This file is the lesson's YARD: what the platform reads
 * of any lesson (its keys and their rules, the warm-up questions, the written answers, the brevet challenge, the fiche).
 * Every number the student reads or must find is COMPUTED here from its data. No money.
 * Learning points: P1 which transformation sends a motif onto another (🗝 reconnaitre); P2 a rosace's centre, angle and
 * axes (🗝 rosace); P3 building a rosace by chained rotations (🗝 construire).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';

const K = { voir: 'reconnaitre', rosace: 'rosace', faire: 'construire' };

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
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typeset(x)]))
        : v;
/** A decimal in a formula. */
const d = (v) => String(Math.round(v * 1000) / 1000).replace('.', '{,}');

// —— the measures of the windows' examples: DATA only ——
/** The first window: a border of tiles of 25 cm, motif 1 onto motif 2. */
export const BORDURE = { tile: 25 };
/** The second window: a rosace of 10 symmetric petals. */
export const FLEUR = { n: 10 };
/** The third window: a rosace of 6 motifs built by turning. */
export const ETOILE = { n: 6 };

// —— the written answers ——
/** P1: a frieze of 15 cm tiles, F1 onto F5. */
export const W1 = { tile: 15, from: 1, to: 5 };
const w1 = (W1.to - W1.from) * W1.tile;
/** P2: a rosace of 30 symmetric petals. */
export const W2 = { n: 30 };
const w2 = 360 / W2.n;
/** P3: a rosace of 12 motifs: the angle, the turns. */
export const W3 = { n: 12 };
const w3 = [360 / W3.n, W3.n - 1];

export const WRITTEN = typeset({
  [K.voir]: {
    intro: 'Sans le calque, comme sur ta copie : une frise.',
    prompt: `Une frise est faite de carreaux de $${W1.tile}$ cm posés côte à côte ; chaque carreau porte le même motif, dans le même sens : $F_1$, $F_2$, $F_3$… Le motif $F_${W1.to}$ est l’image de $F_${W1.from}$ par une translation. Donne sa longueur.`,
    template: ['translation de ', { a: w1 }, ' cm vers la droite'],
    help: 'D’un motif au suivant, la frise avance d’un carreau. Compte les carreaux entre les deux motifs.',
    bravo: `$${W1.to - W1.from} \\times ${W1.tile} = ${w1}$ cm : $F_${W1.to}$ est $F_${W1.from}$ glissé de $${w1}$ cm.`,
    lineText: 'la longueur de la translation',
    evidence: numbersOf(K.voir, [w1]),
  },
  [K.rosace]: {
    intro: 'Une rosace décrite, sans la tourner.',
    prompt: `Une rosace a $${W2.n}$ pétales identiques et symétriques, régulièrement répartis autour de son centre $O$. Donne le plus petit angle dont elle retombe sur elle-même, puis son nombre d’axes de symétrie.`,
    template: ['angle : ', { a: w2 }, '° ; axes : ', { a: W2.n }],
    help: 'Les pétales font un tour complet. Des pétales symétriques : un axe par pétale et un entre deux pétales.',
    bravo: `$360^\\circ \\div ${W2.n} = ${w2}^\\circ$ ; $${W2.n}$ pétales symétriques, $${W2.n}$ axes.`,
    lineText: 'l’angle et les axes',
    evidence: numbersOf(K.rosace, [w2, W2.n]),
  },
  [K.faire]: {
    intro: 'Une rosace à construire, tampon après tampon.',
    prompt: `Pour construire une rosace de $${W3.n}$ motifs autour de $O$, on dessine un motif puis on le fait tourner autour de $O$. De quel angle à chaque fois, et combien de fois ?`,
    template: ['angle : ', { a: w3[0] }, '° ; ', { a: w3[1] }, ' fois'],
    help: 'Les motifs font un tour complet. Le premier motif est déjà dessiné.',
    bravo: `$360^\\circ \\div ${W3.n} = ${w3[0]}^\\circ$, et $${W3.n} - 1 = ${w3[1]}$ rotations.`,
    lineText: 'l’angle et le nombre de rotations',
    evidence: numbersOf(K.faire, w3),
  },
});

// —— the exam sheet: the hall of a library tiled by the workshop ——
/** The hall: a border of 25 cm tiles, a rosace of 10 petals. */
export const HALL = { tile: 25, n: 10, to: 3, petal: 4 };
const hallSlide = (HALL.to - 1) * HALL.tile;
const hallAngle = 360 / HALL.n;
const hallTurn = (HALL.petal - 1) * hallAngle;
export const BREVET = typeset({
  title: 'Le hall de la médiathèque',
  statement: `L’atelier pose le sol du hall d’une médiathèque. Une bordure de carreaux de $${HALL.tile}$ cm répète le même motif, dans le même sens. Au centre $O$ du hall, une rosace de $${HALL.n}$ pétales identiques et symétriques ; ils sont numérotés de $1$ à $${HALL.n}$ dans le sens inverse des aiguilles d’une montre.`,
  parts: [
    {
      key: K.voir,
      q: `Quelle transformation envoie le motif $1$ de la bordure sur le motif $${HALL.to}$ ? Donne sa longueur.`,
      template: ['translation de ', { a: hallSlide }, ' cm'],
      help: 'Le motif garde son sens : il glisse, d’un carreau à chaque motif.',
      ok: `Une translation : $${HALL.to - 1} \\times ${HALL.tile} = ${hallSlide}$ cm.`,
      evidence: numbersOf(K.voir, [hallSlide]),
    },
    {
      key: K.rosace,
      q: 'Donne l’angle de la rosace, puis son nombre d’axes de symétrie.',
      template: ['angle : ', { a: hallAngle }, '° ; axes : ', { a: HALL.n }],
      help: 'Les pétales font un tour complet ; chacun est symétrique.',
      ok: `$360^\\circ \\div ${HALL.n} = ${hallAngle}^\\circ$ ; $${HALL.n}$ axes.`,
      evidence: numbersOf(K.rosace, [hallAngle, HALL.n]),
    },
    {
      key: K.faire,
      q: `Quel est l’angle de la rotation de centre $O$ qui envoie le pétale $1$ sur le pétale $${HALL.petal}$ ?`,
      template: ['angle : ', { a: hallTurn }, '°'],
      help: 'Compte les pas d’un pétale au suivant : les angles s’ajoutent.',
      ok: `$${HALL.petal - 1} \\times ${hallAngle}^\\circ = ${hallTurn}^\\circ$.`,
      evidence: numbersOf(K.faire, [hallTurn]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  glisser: {
    name: 'La translation',
    recall: 'Une translation fait glisser une figure, sans la tourner ni la retourner.',
    ex: 'Un motif décalé de $20$ cm vers la droite, dans le même sens : une translation.',
    more: [
      {
        q: 'Par une translation, une figure…',
        o: ['garde son sens', 'se retourne', 'tourne'],
        a: 0,
        why: 'Elle glisse seulement.',
      },
    ],
  },
  symetrie: {
    name: 'Les symétries',
    recall:
      'Une symétrie axiale retourne une figure autour d’une droite ; une symétrie centrale lui fait faire un demi-tour.',
    ex: "Le symétrique de $A$ par rapport à $O$ : $O$ est le milieu de $[AA']$.",
    more: [
      {
        q: 'Une symétrie centrale, c’est une rotation de…',
        o: ['$180^\\circ$', '$90^\\circ$', '$360^\\circ$'],
        a: 0,
        why: 'Un demi-tour.',
      },
    ],
  },
  tour: {
    name: 'Le tour complet',
    recall: 'Un tour complet mesure $360^\\circ$.',
    ex: 'Un quart de tour : $360 \\div 4 = 90^\\circ$.',
    more: [
      {
        q: 'Un tiers de tour mesure',
        o: ['$120^\\circ$', '$30^\\circ$', '$60^\\circ$'],
        a: 0,
        why: '$360 \\div 3 = 120$.',
      },
    ],
  },
});
const QUESTIONS = [
  { skill: 'glisser', q: 'Une translation fait…', o: ['glisser', 'tourner', 'retourner'], a: 0, why: 'Sans tourner.' },
  {
    skill: 'glisser',
    q: 'Un motif décalé, dans le même sens, est obtenu par…',
    o: ['une translation', 'une symétrie axiale', 'une rotation'],
    a: 0,
    why: 'Il a glissé.',
  },
  {
    skill: 'symetrie',
    q: 'Dans un miroir, une figure est…',
    o: ['retournée', 'agrandie', 'glissée'],
    a: 0,
    why: 'Une symétrie axiale.',
  },
  {
    skill: 'symetrie',
    q: 'Une symétrie centrale fait faire à la figure…',
    o: ['un demi-tour', 'un quart de tour', 'un tour'],
    a: 0,
    why: '$180^\\circ$ autour du centre.',
  },
  {
    skill: 'tour',
    q: 'Un tour complet mesure…',
    o: ['$360^\\circ$', '$180^\\circ$', '$100^\\circ$'],
    a: 0,
    why: 'Quatre angles droits.',
  },
  {
    skill: 'tour',
    q: 'Un quart de tour mesure…',
    o: ['$90^\\circ$', '$45^\\circ$', '$25^\\circ$'],
    a: 0,
    why: '$360 \\div 4$.',
  },
];
const NO = [
  [null, 'Tourner autour d’un point, c’est une rotation.', 'Retourner comme dans un miroir, c’est une symétrie.'],
  [null, 'Une symétrie axiale retourne le motif.', 'Une rotation le fait tourner.'],
  [null, 'Un miroir ne change pas la taille.', 'Un miroir retourne : le reflet n’a pas seulement glissé.'],
  [null, 'Un quart de tour, c’est $90^\\circ$.', 'Un tour complet ramène la figure à sa place.'],
  [null, 'C’est un demi-tour.', 'Les degrés ne se comptent pas par cent.'],
  [null, 'C’est la moitié d’un quart de tour.', 'C’est le quart de $100$, pas de $360$.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Frises, pavages et rosaces',
  tagline: 'glisser, retourner, tourner un motif',
  world: 'Les carreaux de ciment',
  hello:
    'Une semaine de stage dans un atelier de carreaux de ciment : un mur d’échantillons, une rosace sur la grande table, le sol d’une entrée à poser.',
  method:
    'La méthode : pour reconnaître une transformation, on regarde comment un calque doit bouger. Une rosace de n motifs tourne de 360° ÷ n autour de son centre ; on la construit en tournant le motif de cet angle, n − 1 fois.',
  goals: [
    'reconnaître la transformation qui amène un motif sur un autre',
    'décrire une rosace : son centre, son angle, ses axes',
    'construire une rosace par rotations successives',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : glisser, retourner, tourner.',
      bravo: 'Tout est prêt. Le mur d’échantillons t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le mur d’échantillons',
      icon: '🗝',
      module: 1,
      key: {
        id: K.voir,
        name: 'la clé de la transformation',
        rule: 'glisser : translation · retourner : symétrie axiale\ndemi-tour : symétrie centrale · tourner : rotation · agrandir : homothétie',
      },
      lesson: {
        blocks: [
          ['Méthode', 'Je regarde comment un *calque* posé sur le premier motif doit *bouger* pour couvrir le second.'],
          [
            'Définition',
            'Une *frise* répète un motif par une translation ; un *pavage* le répète dans deux directions.',
          ],
          ['Remarque', 'Un motif glissé et un motif retourné peuvent être voisins : regarde de quel côté il pointe.'],
        ],
        example: `Une bordure de carreaux de $${BORDURE.tile}$ cm : le motif $2$ est le motif $1$ glissé de $${BORDURE.tile}$ cm, une translation.`,
      },
      bravo: 'Le calque a bougé : le nom de la transformation suit.',
    },
    {
      id: 'k2',
      name: 'La rosace',
      icon: '🗝',
      module: 2,
      key: { id: K.rosace, name: 'la clé de la rosace', rule: 'angle = 360° ÷ n\nn axes si le motif est symétrique' },
      lesson: {
        blocks: [
          [
            'Définition',
            'Une *rosace* de $n$ motifs est un motif et ses images par les rotations de centre $O$ et d’angle $360^\\circ \\div n$.',
          ],
          ['Propriété', 'Si le motif est *symétrique*, la rosace a $n$ axes ; sinon, aucun.'],
          ['Remarque', 'Un moulin retombe sur lui-même en tournant, mais n’a pas d’axe.'],
        ],
        example: `$${FLEUR.n}$ pétales symétriques : $360 \\div ${FLEUR.n} = ${d(360 / FLEUR.n)}^\\circ$ et $${FLEUR.n}$ axes.`,
      },
      bravo: 'Un centre, un angle, des axes : la rosace est décrite.',
    },
    {
      id: 'k3',
      name: 'Le sol de l’entrée',
      icon: '🗝',
      module: 3,
      key: {
        id: K.faire,
        name: 'la clé de la construction',
        rule: 'tourner de 360° ÷ n, n − 1 fois\nn × angle = 360°',
      },
      lesson: {
        blocks: [
          [
            'Méthode',
            'Je place le *centre*, je calcule l’*angle* $360^\\circ \\div n$, puis je tourne le motif $n - 1$ fois.',
          ],
          ['Propriété', 'La rosace ne se ferme que si l’angle tient un nombre entier de fois dans $360^\\circ$.'],
          ['Remarque', 'Deux rotations de même centre s’enchaînent : leurs angles s’ajoutent.'],
        ],
        example: `$${ETOILE.n}$ motifs : $360 \\div ${ETOILE.n} = ${d(360 / ETOILE.n)}^\\circ$, tourné $${ETOILE.n - 1}$ fois.`,
      },
      bravo: 'Le même pas, encore et encore : la rosace se ferme.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'À l’atelier ou sur ta copie : glisser, retourner, tourner.',
      rounds: [() => written(WRITTEN[K.voir]), () => written(WRITTEN[K.rosace]), () => written(WRITTEN[K.faire])],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Une frise, une rosace, une rotation : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : reconnaître, décrire, construire.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'glisser, retourner, demi-tour, tourner, agrandir',
                  name: 'quelle transformation',
                  ex: `une bordure de $${BORDURE.tile}$ cm : la translation de $${BORDURE.tile}$ cm`,
                },
                {
                  rule: 'angle = 360° ÷ n, n axes si le motif est symétrique',
                  name: 'décrire une rosace',
                  ex: `$${FLEUR.n}$ pétales : $${d(360 / FLEUR.n)}^\\circ$, $${FLEUR.n}$ axes`,
                },
                {
                  rule: 'tourner de 360° ÷ n autour du centre, n − 1 fois',
                  name: 'construire une rosace',
                  ex: `$${ETOILE.n}$ motifs : $${d(360 / ETOILE.n)}^\\circ$, $${ETOILE.n - 1}$ fois`,
                },
              ],
              example: [
                `la bordure du hall : motif $1$ sur motif $${HALL.to}$, translation de $${hallSlide}$ cm`,
                `la rosace de $${HALL.n}$ pétales : $${hallAngle}^\\circ$, $${HALL.n}$ axes`,
                `du pétale $1$ au pétale $${HALL.petal}$ : $${hallTurn}^\\circ$`,
              ],
              traps: [
                'Prendre un motif retourné pour un motif glissé.',
                'Compter un axe par motif quand le motif n’est pas symétrique.',
                'Prendre le nombre de motifs pour l’angle.',
                'Tourner autour d’un autre point que le centre.',
              ],
              words: [
                ['frise', 'un motif répété par une translation, en ligne'],
                ['pavage', 'un motif répété dans deux directions, qui couvre le plan'],
                ['rosace', 'un motif et ses images par des rotations de même centre'],
              ],
            }),
          ),
      ],
    },
  ],
});
