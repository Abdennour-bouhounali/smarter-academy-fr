/**
 * Lesson 1 of « Programmer : blocs, boucles et scripts » (3e) — « Découper un programme en blocs », played in its own
 * flat world « Le robot traceur » (`marking-robot`, kit2d; its story: `world/story.js`): a Wednesday of the coding club
 * with the town's line-marking robot — the city-stade, the school's courtyard, the bike path. This file is the lesson's
 * YARD: what the platform reads of any lesson (its keys and their rules, the warm-up questions, the written answers,
 * the brevet challenge, the fiche). Every number the student reads or must find is COMPUTED here from its data.
 * Learning points: P1 a problem cut into sub-problems (🗝 decouper-en-sous-problemes); P2 a custom block, with an input
 * (🗝 bloc-personnalise); P3 a figure or a frieze from a motif repeated in a loop (🗝 motif-et-boucle).
 */
import { written, brevet, fiche, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { K } from './story';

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
/** A number in a formula, its decimal comma. */
const t = (v) => String(v).replace('.', '{,}');
const exact = (v) => Math.round(v * 1e9) / 1e9;
/** A call's values as the sentence writes them: « 3,4 ; 1,6 ». */
const his = (list) => list.map((v) => String(v).replace('.', ',')).join(' ; ');

// —— the written answers ——
/** P1: a main programme, its calls by name. */
export const W1 = { calls: ['bordure', 'coin', 'bordure', 'coin', 'bordure', 'flèche'] };
const w1 = [new Set(W1.calls).size, W1.calls.length];
/** P2: a block « rectangle (long ; large) » called twice. */
export const W2 = { a: [3.4, 1.6], b: [2.6, 0.9] };
const w2 = [exact(2 * (W2.a[0] + W2.a[1])), exact(2 * (W2.b[0] + W2.b[1]))];
/** P3: a frieze (its length, the motif's step and its line) and a rosace (its turn). */
export const W3 = { L: 9.6, step: 1.6, line: 4.5, angle: 15 };
const w3 = [exact(W3.L / W3.step), exact((W3.L / W3.step) * W3.line), exact(360 / W3.angle)];

export const WRITTEN = typeset({
  [K.decoupe]: {
    intro: 'Sans le terrain, comme sur ta copie : un programme principal lu morceau par morceau.',
    prompt: `Un programme principal appelle, dans l’ordre : ${W1.calls.map((c) => `« ${c} »`).join(' ; ')}. Combien de morceaux différents a-t-on écrits ? Combien d’appels contient le programme principal ?`,
    template: ['morceaux différents : ', { a: w1[0] }, ' ; appels : ', { a: w1[1] }],
    help: 'Un morceau qui revient ne s’écrit qu’une fois ; chaque nom de la liste est un appel.',
    bravo: `Trois noms différents : $${w1[0]}$ morceaux à écrire. Six noms dans la liste : $${w1[1]}$ appels.`,
    lineText: 'les morceaux et les appels',
    evidence: numbersOf(K.decoupe, w1),
  },
  [K.bloc]: {
    intro: 'Un bloc avec deux entrées : chaque appel choisit ses nombres.',
    prompt: `Le bloc « rectangle (long ; large) » : répéter 2 fois [avancer de long ; tourner de 90° ; avancer de large ; tourner de 90°]. Combien de mètres de ligne peint l’appel rectangle (${his(W2.a)}) ? Et l’appel rectangle (${his(W2.b)}) ?`,
    template: ['premier appel : ', { a: w2[0] }, ' m ; second appel : ', { a: w2[1] }, ' m'],
    help: 'Remplace chaque entrée par la valeur de l’appel : la boucle peint deux fois la longueur et la largeur.',
    bravo: `$2 \\times (${t(W2.a[0])} + ${t(W2.a[1])}) = ${w2[0]}$ m et $2 \\times (${t(W2.b[0])} + ${t(W2.b[1])}) = ${w2[1]}$ m.`,
    lineText: 'les deux appels',
    evidence: numbersOf(K.bloc, w2),
  },
  [K.boucle]: {
    intro: 'Une frise et une rosace : le nombre de tours de la boucle.',
    prompt: `Un motif fait avancer le robot de $${t(W3.step)}$ m et peint $${t(W3.line)}$ m de ligne. Combien de tours pour une frise de $${t(W3.L)}$ m ? Combien de mètres de ligne ? Une rosace tourne de $${t(W3.angle)}^\\circ$ après chaque motif : combien de motifs pour un tour complet ?`,
    template: ['tours : ', { a: w3[0] }, ' ; ligne : ', { a: w3[1] }, ' m ; motifs : ', { a: w3[2] }],
    help: 'La longueur divisée par l’avancée d’un motif ; puis la ligne d’un motif, autant de fois. Pour la rosace : 360° divisé par l’angle.',
    bravo: `$${t(W3.L)} \\div ${t(W3.step)} = ${w3[0]}$ tours ; $${w3[0]} \\times ${t(W3.line)} = ${w3[1]}$ m ; $360 \\div ${t(W3.angle)} = ${w3[2]}$ motifs.`,
    lineText: 'la frise et la rosace',
    evidence: numbersOf(K.boucle, w3),
  },
});

// —— the exam sheet: the bike shelter's car park ——
/** A parking space is a « U »: two lines of `depth` m and a line at the back of the space's width. */
export const PARKING = { depth: 5.5, width: 3, row: 30, more: 15 };
const place1 = exact(2 * PARKING.depth + PARKING.width);
const spaces = exact(PARKING.row / PARKING.width);
const paint = exact(spaces * place1);
const width2 = exact(PARKING.row / PARKING.more);
export const BREVET = typeset({
  title: 'Le parking du gymnase',
  statement: `Le robot peint les places du parking du gymnase. Une place est un « U » : deux lignes de $${t(PARKING.depth)}$ m et une ligne de fond, de la largeur de la place. Mme Ferrand a fabriqué le bloc « place (largeur) ». Les places sont côte à côte le long d’une rangée de $${PARKING.row}$ m.`,
  parts: [
    {
      key: K.bloc,
      q: `Combien de mètres de ligne peint l’appel place (${PARKING.width}) ?`,
      template: ['place (3) : ', { a: place1 }, ' m'],
      help: 'Deux lignes de profondeur et une ligne de fond, de la largeur choisie par l’appel.',
      ok: `$${t(PARKING.depth)} + ${PARKING.width} + ${t(PARKING.depth)} = ${place1}$ m.`,
      evidence: numbersOf(K.bloc, [place1]),
    },
    {
      key: K.boucle,
      q: `Le programme : répéter ☐ fois [place (${PARKING.width}) ; avancer de ${PARKING.width}]. Combien de tours pour remplir la rangée ? Combien de mètres de ligne en tout ?`,
      template: ['tours : ', { a: spaces }, ' ; ligne : ', { a: paint }, ' m'],
      help: 'Chaque tour avance d’une largeur de place. Puis chaque place peint la même ligne.',
      ok: `$${PARKING.row} \\div ${PARKING.width} = ${spaces}$ tours ; $${spaces} \\times ${place1} = ${paint}$ m.`,
      evidence: numbersOf(K.boucle, [spaces, paint]),
    },
    {
      key: K.decoupe,
      q: 'Pour deux rangées face à face, le programme principal est : rangée ; demi-tour ; rangée. Combien de morceaux différents faut-il écrire ? Combien d’appels ?',
      template: ['morceaux : ', { a: 2 }, ' ; appels : ', { a: 3 }],
      help: 'Les deux rangées sont faites des mêmes blocs : un seul morceau.',
      ok: 'Deux morceaux différents, « rangée » et « demi-tour », et trois appels.',
      evidence: numbersOf(K.decoupe, [2, 3]),
    },
    {
      key: K.bloc,
      q: `On veut ${PARKING.more} places sur la même rangée de ${PARKING.row} m. Quelle valeur donner à l’entrée « largeur » ?`,
      template: ['largeur : ', { a: width2 }, ' m'],
      help: 'La rangée se partage en autant de places, toutes de la même largeur.',
      ok: `$${PARKING.row} \\div ${PARKING.more} = ${width2}$ : l’appel place (${width2}).`,
      evidence: numbersOf(K.bloc, [width2]),
    },
  ],
});

// —— the warm-up road ——
export const SKILLS = typeset({
  boucle: {
    name: 'Lire une boucle « répéter … fois »',
    recall: 'Dans « répéter 5 fois […] », les blocs à l’intérieur sont exécutés cinq fois, l’un après l’autre.',
    ex: 'répéter 3 fois [avancer de 10] : le lutin avance de 30.',
    more: [
      {
        q: 'répéter 4 fois [avancer de 25] : le lutin avance de',
        o: ['$100$', '$29$', '$25$'],
        a: 0,
        why: '$4 \\times 25 = 100$.',
      },
      {
        q: 'répéter 3 fois [tourner de 120°] : le lutin a tourné de',
        o: ['$360^\\circ$', '$123^\\circ$', '$40^\\circ$'],
        a: 0,
        why: '$3 \\times 120 = 360$ : un tour complet.',
      },
    ],
  },
  angle: {
    name: 'Tourner d’un angle',
    recall: 'Un tour complet fait $360^\\circ$, un demi-tour $180^\\circ$, un quart de tour $90^\\circ$.',
    ex: 'Pour faire le tour d’un carré, le lutin tourne quatre fois de $90^\\circ$.',
    more: [
      {
        q: 'Un demi-tour, c’est',
        o: ['$180^\\circ$', '$90^\\circ$', '$360^\\circ$'],
        a: 0,
        why: 'Deux demi-tours font un tour complet : $2 \\times 180 = 360$.',
      },
      {
        q: 'Cinq rotations égales font un tour complet. Chacune mesure',
        o: ['$72^\\circ$', '$60^\\circ$', '$1\\,800^\\circ$'],
        a: 0,
        why: '$360 \\div 5 = 72$.',
      },
    ],
  },
  diviser: {
    name: 'Diviser par un décimal',
    recall: 'Pour diviser par $0{,}5$, on cherche combien de fois $0{,}5$ dans le nombre : $3 \\div 0{,}5 = 6$.',
    ex: '$4{,}8 \\div 1{,}2 = 4$ car $4 \\times 1{,}2 = 4{,}8$.',
    more: [
      { q: '$5{,}6 \\div 0{,}8 =$', o: ['$7$', '$0{,}7$', '$70$'], a: 0, why: '$7 \\times 0{,}8 = 5{,}6$.' },
      { q: '$2{,}7 \\div 0{,}3 =$', o: ['$9$', '$0{,}9$', '$90$'], a: 0, why: '$9 \\times 0{,}3 = 2{,}7$.' },
    ],
  },
});
const QUESTIONS = [
  {
    skill: 'boucle',
    q: 'répéter 6 fois [avancer de 15] : le lutin avance de…',
    o: ['$90$', '$21$', '$15$'],
    a: 0,
    why: '$6 \\times 15 = 90$.',
  },
  {
    skill: 'boucle',
    q: 'Dans « répéter 3 fois [avancer de 20 ; tourner de 120°] », le bloc « avancer » est exécuté…',
    o: ['$3$ fois', '$1$ fois', '$20$ fois'],
    a: 0,
    why: 'Tout ce qui est dans la boucle est exécuté à chaque tour.',
  },
  {
    skill: 'angle',
    q: 'Un quart de tour, c’est…',
    o: ['$90^\\circ$', '$45^\\circ$', '$25^\\circ$'],
    a: 0,
    why: '$360 \\div 4 = 90$.',
  },
  {
    skill: 'angle',
    q: 'Huit rotations égales font un tour complet. Chacune mesure…',
    o: ['$45^\\circ$', '$8^\\circ$', '$2\\,880^\\circ$'],
    a: 0,
    why: '$360 \\div 8 = 45$.',
  },
  {
    skill: 'diviser',
    q: '$3{,}6 \\div 0{,}4 =$',
    o: ['$9$', '$0{,}9$', '$90$'],
    a: 0,
    why: '$9 \\times 0{,}4 = 3{,}6$.',
  },
  {
    skill: 'diviser',
    q: '$4{,}2 \\div 0{,}6 =$',
    o: ['$7$', '$0{,}7$', '$70$'],
    a: 0,
    why: '$7 \\times 0{,}6 = 4{,}2$.',
  },
];
const NO = [
  [null, 'Les deux nombres ont été ajoutés : la boucle répète l’avancée six fois.', 'Une seule avancée a été comptée.'],
  [
    null,
    'La boucle tourne trois fois : tout ce qu’elle contient aussi.',
    'Le nombre dans le bloc n’est pas le nombre de tours.',
  ],
  [null, 'Ce serait un huitième de tour.', 'Un quart de tour ne se compte pas sur cent.'],
  [null, 'Le nombre de rotations n’est pas leur angle.', 'Les deux nombres ont été multipliés.'],
  [null, '$0{,}9 \\times 0{,}4 = 0{,}36$ : la virgule a glissé.', '$90 \\times 0{,}4 = 36$ : la virgule a glissé.'],
  [null, '$0{,}7 \\times 0{,}6 = 0{,}42$ : la virgule a glissé.', '$70 \\times 0{,}6 = 42$ : la virgule a glissé.'],
];
export const QUIZ = typeset(QUESTIONS.map((q, k) => ({ ...q, no: NO[k] })));

export const YARD = typeset({
  title: 'Découper un programme en blocs',
  tagline: 'des sous-problèmes, des blocs, des boucles',
  world: 'Le robot traceur',
  hello:
    'Ce mercredi, le club de programmation a le robot traceur de la ville : un city-stade, une marelle, une piste cyclable à peindre avec des blocs.',
  method:
    'La méthode : je découpe le programme là où un travail finit ; je fais de chaque sous-problème un bloc personnalisé, avec une entrée pour le nombre qui change ; je répète un motif dans une boucle et je calcule le nombre de tours.',
  goals: [
    'découper un programme en sous-problèmes',
    'définir un bloc personnalisé et l’appeler, avec une entrée',
    'répéter un motif avec une boucle pour une frise ou une rosace',
  ],
  steps: [
    {
      id: 'warm',
      name: 'L’échauffement',
      icon: '⚡',
      module: 0,
      text: 'Six questions rapides : une boucle, un angle, une division.',
      bravo: 'Tout est prêt. Le robot traceur attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le city-stade',
      icon: '🗝',
      module: 1,
      key: {
        id: K.decoupe,
        name: 'la clé des morceaux',
        rule: 'un morceau, un seul travail ;\nun morceau qui revient s’écrit une fois',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *sous-problème* est une partie du travail du programme : un morceau qui fait UN seul travail, en entier.',
          ],
          [
            'Vocabulaire',
            'Le *programme principal* appelle les sous-problèmes dans l’ordre, par leur nom. Un sous-problème qui revient s’écrit une seule fois.',
          ],
          ['Remarque', 'Deux morceaux qui peignent le même dessin ne sont pas jumeaux si leurs blocs diffèrent.'],
        ],
        example:
          'Le city-stade : zone ; vers le centre ; ligne ; vers la zone ; zone. Cinq appels, quatre morceaux différents.',
      },
      bravo: 'Un morceau, un travail ; un morceau jumeau s’écrit une fois.',
    },
    {
      id: 'k2',
      name: 'La cour de l’école',
      icon: '🗝',
      module: 2,
      key: {
        id: K.bloc,
        name: 'la clé du bloc',
        rule: 'définir une fois, appeler autant de fois ;\nune entrée pour le nombre qui change',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *bloc personnalisé* se *définit* une fois sous le chapeau « définir », puis s’*appelle* comme un bloc ordinaire.',
          ],
          [
            'Vocabulaire',
            'Une *entrée* (un paramètre) laisse un nombre libre dans la définition : chaque appel choisit sa valeur.',
          ],
          ['Remarque', 'Un bloc se termine comme il a commencé : le stylo relevé, sinon ses trajets sont peints.'],
        ],
        example: '« carré (côté) » : carré (1,5) peint $4 \\times 1{,}5 = 6$ m.',
      },
      bravo: 'Définir une fois, appeler autant de fois, avec l’entrée choisie par l’appel.',
    },
    {
      id: 'k3',
      name: 'La piste cyclable',
      icon: '🗝',
      module: 3,
      key: {
        id: K.boucle,
        name: 'la clé de la boucle',
        rule: 'la boucle contient le motif et le déplacement ;\nn × avancée = longueur, n × angle = 360°',
      },
      lesson: {
        blocks: [
          [
            'Définition',
            'Un *motif* est le dessin répété ; une *frise* le répète le long d’une ligne, une *rosace* autour d’un point.',
          ],
          [
            'Méthode',
            'La boucle « répéter n fois » contient le motif ET le déplacement vers le suivant. Frise : $n \\times$ avancée $=$ longueur. Rosace : $n \\times$ angle $= 360^\\circ$.',
          ],
          ['Remarque', 'L’avancée d’une dent compte l’espace qui la suit.'],
        ],
        example: 'Des dents de 0,5 m espacées de 0,35 m sur 5,95 m : $5{,}95 \\div 0{,}85 = 7$ tours.',
      },
      bravo: 'Le motif et son déplacement dans la boucle ; le nombre de tours se calcule.',
    },
    {
      id: 'carnet',
      name: 'Le carnet',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Sur le terrain ou sur ta copie : des morceaux, des blocs, des boucles.',
      rounds: [() => written(WRITTEN[K.decoupe]), () => written(WRITTEN[K.bloc]), () => written(WRITTEN[K.boucle])],
    },
    {
      id: 'brevet',
      name: 'Le défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Un bloc avec une entrée, une boucle, des morceaux : toute la leçon.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les morceaux, le bloc personnalisé, le motif dans la boucle.',
      bravo: 'La fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            typeset({
              rules: [
                {
                  rule: 'un morceau, un seul travail ; un morceau qui revient s’écrit une fois',
                  name: 'les sous-problèmes',
                  ex: 'zone ; vers le centre ; ligne ; vers la zone ; zone',
                },
                {
                  rule: 'définir une fois, appeler autant de fois, une entrée pour le nombre qui change',
                  name: 'le bloc personnalisé',
                  ex: '$\\text{carré}(1{,}5)$ : $4 \\times 1{,}5 = 6$ m',
                },
                {
                  rule: 'le motif et le déplacement dans la boucle',
                  name: 'la boucle',
                  ex: '$5{,}95 \\div 0{,}85 = 7$ ; $6 \\times 60^\\circ = 360^\\circ$',
                },
              ],
              example: [
                'les créneaux du boulodrome : un motif de 1,4 m qui avance de 0,7 m',
                '$9{,}1 \\div 0{,}7 = 13$ tours',
                '$13 \\times 1{,}4 = 18{,}2$ m de ligne',
              ],
              traps: [
                'Couper au nombre de blocs, sans regarder les travaux.',
                'Laisser le stylo baissé à la fin d’un bloc.',
                'Mettre l’entrée sur l’angle au lieu du côté.',
                'Sortir l’avancée de la boucle, ou oublier l’espace entre deux motifs.',
              ],
              words: [
                ['sous-problème', 'un morceau du programme qui fait un seul travail'],
                ['bloc personnalisé', 'un bloc défini une fois, appelé par son nom'],
                ['entrée', 'un nombre laissé libre dans la définition, choisi par chaque appel'],
              ],
            }),
          ),
      ],
    },
  ],
});
