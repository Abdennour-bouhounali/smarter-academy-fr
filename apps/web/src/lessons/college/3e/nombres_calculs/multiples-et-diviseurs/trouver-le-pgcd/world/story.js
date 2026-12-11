/**
 * « L’atelier des nichoirs » — the STORY of `trouver-le-pgcd` in its flat world `nest-boxes` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_TROUVER_LE_PGCD.md. The technology class builds nest
 * boxes for the park behind the collège; one afternoon in the workshop, Zéro walks from bench to bench through four
 * places, always forward (one per key, `keys.js › K`):
 *   1 « La scie »      (P1, K.common)  two battens under one ruler, a stop that sets the length of the pieces: a
 *                       length that cuts both with no offcut, then all of them, then the greatest;
 *   2 « Les sachets »  (P4, K.lots)    screws and hooks dealt into identical bags: the number of bags, the most;
 *   3 « Les cartons »  (P2, K.factors) the cartons' labels are rows of prime cards: pairs into the tray « commun »,
 *                       then stacks by prime and a level line both stacks reach;
 *   4 « Le panneau »   (P3, K.euclide) a plywood panel cut into the biggest squares, again and again: Euclid's lines.
 * The opening question — the side of the biggest identical squares in a panel of 105 cm by 75 cm — is proved at the end
 * as a brevet copy. Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told
 * by HIS value, never followed by the right one; no clock; choices dealt anew. The words « diviseur commun » and
 * « PGCD » are named at the end of the saw's DIRE, « algorithme d’Euclide » after the panel's sheet of numbers alone;
 * each window states them after its place's copy. French typography is set by `deep()` below.
 */
import { K } from './keys';
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
/** A number of four digits or more as a sentence writes it: a narrow no-break space between the thousands. */
const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const s = (k) => (k > 1 ? 's' : '');
/** « PGCD(a ; b) » in KaTeX. */
const pg = (a, b) => `\\text{PGCD}(${a} ; ${b})`;

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: the panel of the roofs
export const HOOK_PANEL = [105, 75];
// place 1: the battens of goal 1 and 2; the predictions; the two battens of VARIER
export const SAW = {
  first: [20, 30],
  all: [36, 60],
  predict: [
    [45, 75],
    [28, 42],
    [27, 45],
    [32, 40],
  ],
  coprime: [35, 48],
  divides: [24, 72],
  mael: 6,
  copy: [54, 90],
};
// place 2: screws and hooks of goal 1 and 2; the predictions; the two deliveries of VARIER; the copy
export const BAGS = {
  first: [30, 18],
  most: [45, 30],
  predict: [
    [50, 20],
    [40, 16],
    [36, 27],
    [55, 33],
  ],
  coprime: [35, 24],
  light: [48, 32],
  mael: 18,
  copy: [96, 84],
};
// place 3: the cartons of goal 1 and 2; the predictions; the two pairs of VARIER; the copy
export const CARTONS = {
  pairs: [126, 90],
  powers: [504, 540],
  predict: [
    [300, 90],
    [40, 100],
    [18, 84],
    [63, 231],
  ],
  coprime: [28, 15],
  divides: [30, 300],
  copy: [960, 1080],
};
// place 4: the panels of goal 1 and 2; the predictions; the numbers alone; the narrow panel; the copy
export const PANELS = {
  first: [40, 24],
  typed: [72, 42],
  predict: [
    [91, 63],
    [85, 34],
    [99, 36],
    [76, 32],
  ],
  numbers: [1078, 322],
  coprime: [49, 20],
  copy: [132, 84],
};

const STORY0 = {
  title: 'L’atelier des nichoirs',
  subtitle: 'Un après-midi en technologie',
  lead: '🪚 L’atelier des nichoirs',
  hello: 'Aujourd’hui, la classe de technologie fabrique des nichoirs pour le parc du collège.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'M. Brunet coupe un panneau de 105 cm sur 75 cm en toits carrés identiques, les plus grands possible, sans chute. Quel sera leur côté ?',
    answers: [
      ['c5', '5 cm'],
      ['c15', '15 cm'],
      ['c25', '25 cm'],
    ],
    after: 'Réponse notée. On la prouvera ensemble à la fin de l’après-midi. En route pour l’atelier !',
    right: 'c15',
    key: K.euclide,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: '$105 = 15 \\times 7$ et $75 = 15 \\times 5$',
    // what the question's picture draws (the world's `art.hook`): the panel to scale, nothing of the answer
    panel: { a: HOOK_PANEL[0], b: HOOK_PANEL[1] },
    closeSay: 'Dernière étape : le panneau de M. Brunet, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: 'M. Brunet découpe un panneau de 105 cm sur 75 cm en carrés identiques, les plus grands possible, sans chute. 1) Écris les divisions de l’algorithme d’Euclide. 2) Quel est le côté d’un toit ? 3) Combien de toits obtient-il ?',
      lines: [
        // three rows, each on ONE line of the page: taller, Zéro's card would cover « Vérifier ma copie »
        '$105 = 1 \\times 75 +$ [[30]] ; $75 =$ [[2]] $\\times 30 + 15$',
        '$30 = 2 \\times 15 +$ [[0]] : le PGCD est [[15]].',
        'Des carrés de 15 cm : $7 \\times 5 =$ [[35]] toits.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence. A topic with `path` links to
  //    its built lesson; one without shows its name alone ──
  check: {
    title: 'Le check-up',
    intro: 'Avant l’atelier, un tour rapide : diviseurs, division euclidienne, facteurs premiers.',
    topics: {
      diviseurs: { name: 'Diviseurs et multiples' },
      division: { name: 'Division euclidienne' },
      facteurs: {
        name: 'Décomposer en facteurs premiers',
        path: '/courses/college/3e/nombres_calculs/decomposer-en-facteurs-premiers',
      },
    },
    questions: [
      {
        topic: 'diviseurs',
        q: '6 divise-t-il 42 ?',
        right: 'Oui',
        wrong: [
          ['Non', 'Le partage de 42 en 6 tombe juste, sans reste.'],
          ['On ne peut pas savoir', 'Il suffit de diviser 42 par 6 et de regarder le reste.'],
        ],
      },
      {
        topic: 'diviseurs',
        q: 'Combien de diviseurs a 13 ?',
        right: '2',
        wrong: [
          ['1', '1 n’est pas le seul nombre qui divise 13.'],
          ['13', '5 ne divise pas 13 : les nombres de 1 à 13 ne conviennent pas tous.'],
        ],
      },
      {
        topic: 'division',
        q: 'Quel est le reste de la division de 47 par 6 ?',
        right: '5',
        wrong: [
          ['7', 'Un reste est toujours plus petit que le diviseur.'],
          ['41', '$47 - 6 = 41$ : on n’a retiré 6 qu’une seule fois.'],
        ],
      },
      {
        topic: 'facteurs',
        q: '$2^3 \\times 3$ vaut…',
        right: '24',
        wrong: [
          ['18', '$2^3$ vaut $2 \\times 2 \\times 2$, et non $2 \\times 3$.'],
          ['12', '$2^3$ compte trois facteurs 2, pas deux.'],
        ],
      },
      {
        topic: 'facteurs',
        q: 'Quelle est la décomposition de 45 en facteurs premiers ?',
        right: '$3^2 \\times 5$',
        wrong: [
          ['$5 \\times 9$', '9 n’est pas un nombre premier.'],
          ['$3 \\times 5^2$', '$3 \\times 5^2$ vaut 75.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'scie',
      name: 'La scie',
      icon: '🪚',
      key: K.common,
      module: 1,
      set: {
        ...SAW,
        board: [
          r('Celles qui divisent à la fois 36 et 60'),
          w('Toutes celles qui divisent 60', '5 divise 60, mais laisse 1 cm de chute sur 36.', 'un-seul'),
          w('Toutes celles plus petites que 36', '5 est plus petit que 36, et il laisse une chute.', 'un-seul'),
        ],
        notice: [
          r('Chaque longueur du tableau divise la plus grande, 12'),
          w('Elles sont toutes paires', '1 et 3 sont sur le tableau.'),
          w('Ce sont tous les nombres jusqu’à 12', '5 n’y est pas.'),
        ],
        maelSays: [
          r('6 est un diviseur commun, mais pas le plus grand'),
          w('6 ne divise pas 60', '$60 = 6 \\times 10$ : 6 divise 60.', 'un-seul'),
          w(
            'Rien : un diviseur commun suffit',
            '36 et 60 ont plusieurs diviseurs communs : leur PGCD n’est pas n’importe lequel.',
            'pas-le-plus-grand',
          ),
        ],
        copy: {
          ask: 'Pour les perchoirs, Zoé coupe deux baguettes de 54 cm et 90 cm en morceaux de même longueur, sans chute. 1) Écris les diviseurs de 54. 2) Écris les diviseurs communs de 54 et 90. 3) Quelle est la plus grande longueur possible ? Combien de morceaux obtient-elle ?',
          lines: [
            'Diviseurs de 54 : 1 ; 2 ; 3 ; 6 ; [[9]] ; [[18]] ; 27 ; 54.',
            'Diviseurs communs de 54 et 90 : 1 ; 2 ; 3 ; 6 ; 9 ; [[18]].',
            `$${pg(54, 90)} =$ [[18]] : c’est la longueur en cm. Elle obtient $3 + 5 =$ [[8]] morceaux.`,
          ],
        },
      },
    },
    {
      id: 'sachets',
      name: 'Les sachets',
      icon: '🔩',
      key: K.lots,
      module: 2,
      set: {
        ...BAGS,
        must: [
          r('diviser à la fois le nombre de vis et le nombre de crochets'),
          w('diviser le nombre total de pièces', '4 divise 48, mais 30 vis en 4 sachets laissent 2 vis.', 'total'),
          w('être plus petit que 18', '5 est plus petit que 18 et laisse 3 crochets.', 'un-seul'),
        ],
        mostIs: [
          r('le PGCD de 30 et 18'),
          w('le plus petit des deux nombres, 18', '30 vis en 18 sachets laissent 12 vis.', 'un-seul'),
          w('leur différence, 12', '30 vis en 12 sachets laissent 6 vis.', 'un-seul'),
        ],
        maelSays: [
          r('18 ne divise pas 30 : il reste 12 vis'),
          w(
            'Il a trop de sachets : il en faut moins de 10',
            'Avec 45 vis et 30 crochets, on a fait 15 sachets : il n’y a pas de limite fixe.',
          ),
          w('Rien : chaque sachet a son crochet', 'Les vis aussi doivent être partagées sans reste.', 'un-seul'),
        ],
        copy: {
          ask: 'Le club reçoit 96 vis et 84 crochets. Il prépare des sachets identiques en utilisant tout. 1) Peut-il faire 6 sachets ? Justifie. 2) Combien de sachets peut-il faire, au plus ? 3) Que contient alors chaque sachet ?',
          lines: [
            '$96 = 6 \\times$ [[16]] et $84 = 6 \\times$ [[14]] : 6 sachets, c’est [[possible|impossible]].',
            `Le plus grand nombre de sachets est $${pg(96, 84)} =$ [[12]].`,
            'Chaque sachet contient $96 \\div 12 =$ [[8]] vis et $84 \\div 12 =$ [[7]] crochets.',
          ],
        },
      },
    },
    {
      id: 'cartons',
      name: 'Les cartons',
      icon: '📦',
      key: K.factors,
      module: 3,
      set: {
        ...CARTONS,
        exponent: [
          r('$2^2$ : le plus petit des deux exposants'),
          w('$2^3$ : le plus grand', '$2^3 = 8$, et 8 ne divise pas 540.', 'grand-exposant'),
          w('$2^5$ : on additionne', '$2^5 = 32$, et 32 ne divise ni 504 ni 540.', 'grand-exposant'),
        ],
        seven: [
          r('On ne le garde pas : 7 ne divise pas 540'),
          w('On le garde une fois', 'Avec un facteur 7, le partage de 540 laisserait un reste de 1.', 'grand-exposant'),
          w('On garde 5 à sa place', '5 ne divise pas 504.', 'grand-exposant'),
        ],
        maelSays: [
          r('Il a gardé les plus grands exposants : 216 ne divise ni 504 ni 540'),
          w('Il a oublié le 5 et le 7', '5 et 7 ne sont pas communs : on ne les garde pas.', 'grand-exposant'),
          w('Rien : c’est le PGCD', '$2^3 \\times 3^3 = 216$, et $504 = 216 \\times 2 + 72$.', 'grand-exposant'),
        ],
        copy: {
          ask: 'Un magasin offre au club 960 vis et 1 080 crochets. On donne $960 = 2^6 \\times 3 \\times 5$ et $1\\,080 = 2^3 \\times 3^3 \\times 5$. 1) Écris le PGCD de 960 et 1 080 en produit de facteurs premiers. 2) Calcule-le. 3) Combien de sachets identiques, au plus, et que contient chacun ?',
          lines: [
            // an exponent cannot be a hole of the page (a hole stands outside a formula): it is counted in words
            'Dans le PGCD : le 2, gardé [[3]] fois ; le 3, [[1]] fois ; le 5, [[1]] fois.',
            `$\\text{PGCD}(960 ; 1\\,080) =$ [[120]]`,
            'Chaque sachet contient [[8]] vis et [[9]] crochets.',
          ],
        },
      },
    },
    {
      id: 'panneau',
      name: 'Le panneau',
      icon: '🟫',
      key: K.euclide,
      module: 4,
      set: {
        ...PANELS,
        stop: [
          r('Quand le reste est 0 : la bande est entièrement découpée'),
          w('Quand le reste est 1', 'Un reste de 1 cm se découpe encore, en carrés de 1 cm.', 'arret-tot'),
          w('Après trois coupes', 'Le panneau de 72 sur 42 en a demandé quatre.', 'arret-tot'),
        ],
        which: [
          r('le dernier reste non nul : le côté du dernier carré'),
          w(
            'le dernier quotient',
            '$12 = 2 \\times 6 + 0$ : le quotient est 2, et le carré mesure 6 cm.',
            'quotient-reste',
          ),
          w('le premier reste', '30 ne divise pas 42.', 'arret-tot'),
        ],
        maelSays: [
          r('Il s’est arrêté au premier reste : 30 ne divise pas 42'),
          w(
            'Il fallait répondre 1, le quotient',
            'Le quotient compte les carrés, il ne donne pas leur côté.',
            'quotient-reste',
          ),
          w('Rien : 30 est le reste', 'On continue jusqu’au reste 0.', 'arret-tot'),
        ],
        copy: {
          ask: 'Jules découpe un panneau de 132 cm sur 84 cm en carrés identiques, les plus grands possible, sans chute. 1) Écris les divisions de l’algorithme d’Euclide. 2) Quel est le côté d’un carré ? 3) Combien de carrés obtient-il ?',
          lines: [
            '$132 = 1 \\times 84 +$ [[48]] ; $84 = 1 \\times 48 +$ [[36]]',
            '$48 = 1 \\times 36 +$ [[12]] ; $36 =$ [[3]] $\\times 12 + 0$',
            'Le côté mesure [[12]] cm : $11 \\times 7 =$ [[77]] carrés.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.common]: {
      icon: '🪚',
      title: 'Diviseurs communs et PGCD',
      idea: 'Un diviseur commun de deux nombres les divise tous les deux. Le plus grand d’entre eux est leur PGCD.',
      formula: `${pg(36, 60)} = 12`,
      method: [
        'J’écris les diviseurs du premier nombre.',
        'Je garde ceux qui divisent aussi le second.',
        'Le plus grand d’entre eux est le PGCD.',
      ],
      trap: '6 est un diviseur commun de 36 et 60, mais pas le plus grand : le PGCD est 12.',
      exam: {
        ask: 'Trouve le PGCD de 56 et 72 en écrivant leurs diviseurs communs.',
        answer: ['Diviseurs communs de 56 et 72 : 1, 2, 4 et 8.', `$${pg(56, 72)} = 8$`],
      },
      short: 'le plus grand des diviseurs communs',
      lab: { kind: 'common', first: [36, 60] },
    },
    [K.lots]: {
      icon: '🔩',
      title: 'Partager en lots identiques',
      idea: 'Partager tout en lots identiques, sans reste : le nombre de lots divise chacun des deux nombres. Le plus de lots possible, c’est leur PGCD.',
      formula: '30 = 6 \\times 5 \\quad 18 = 6 \\times 3',
      method: [
        'Le nombre de lots divise chacun des deux nombres.',
        'Le plus grand nombre de lots est leur PGCD.',
        'Je divise chaque nombre par le PGCD pour remplir un lot.',
      ],
      trap: 'Diviser le total, 48 : 4 divise 48, mais 30 vis en 4 sachets laissent 2 vis.',
      exam: {
        ask: 'Avec 60 vis et 45 crochets, combien de sachets identiques, au plus ?',
        answer: [`$${pg(60, 45)} = 15$`, '15 sachets de 4 vis et 3 crochets.'],
      },
      short: 'le plus de lots identiques : le PGCD',
      lab: { kind: 'lots', first: [30, 18] },
    },
    [K.factors]: {
      icon: '📦',
      title: 'Le PGCD par les facteurs premiers',
      idea: 'On décompose les deux nombres en facteurs premiers. Le PGCD garde les facteurs communs, chacun avec le plus petit exposant.',
      formula: `${pg(504, 540)} = 2^2 \\times 3^2`,
      method: [
        'Je décompose chaque nombre en facteurs premiers.',
        'Je garde les facteurs présents des deux côtés.',
        'Je prends pour chacun le plus petit exposant.',
      ],
      trap: 'Garder le plus grand exposant, ou un facteur d’un seul côté : $2^3 \\times 3^3 = 216$, et 216 ne divise pas 504.',
      exam: {
        ask: 'On donne $A = 2^3 \\times 5 \\times 7$ et $B = 2^2 \\times 5^2$. Calcule leur PGCD.',
        answer: [
          'Facteurs communs : 2 et 5, avec leurs plus petits exposants.',
          '$2^2 \\times 5 = 20$ : le PGCD est 20.',
        ],
      },
      short: 'les facteurs communs, au plus petit exposant',
      lab: { kind: 'factors', first: [504, 540] },
    },
    [K.euclide]: {
      icon: '🔁',
      title: 'L’algorithme d’Euclide',
      idea: 'On divise le plus grand nombre par le plus petit, puis le diviseur par le reste, jusqu’au reste 0. Le PGCD est le dernier reste non nul.',
      formula: '72 = 1 \\times 42 + 30 \\;\\ldots\\; 12 = 2 \\times 6 + 0',
      method: [
        'Je divise le plus grand nombre par le plus petit.',
        'Je recommence avec le diviseur et le reste.',
        'Au reste 0, le PGCD est le reste d’avant.',
      ],
      trap: 'S’arrêter au premier reste, ou lire un quotient. Ici $12 = 2 \\times 6 + 0$, et le PGCD est 6.',
      exam: {
        ask: `Calcule $${pg(95, 57)}$ avec l’algorithme d’Euclide.`,
        answer: ['$95 = 1 \\times 57 + 38$ ; $57 = 1 \\times 38 + 19$', '$38 = 2 \\times 19 + 0$ : le PGCD est 19.'],
      },
      short: 'diviser jusqu’au reste 0',
      lab: { kind: 'euclide', first: [72, 42] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'pas-le-plus-grand': { name: 'Un diviseur commun, mais pas le plus grand' },
    'un-seul': { name: 'Un nombre qui ne divise qu’un des deux nombres' },
    total: { name: 'Le total divisé, au lieu de chaque nombre' },
    'grand-exposant': { name: 'Le plus grand exposant gardé, ou un facteur qui n’est pas commun' },
    'arret-tot': { name: 'Arrêté avant le reste 0' },
    'quotient-reste': { name: 'Un quotient donné à la place du reste' },
    'reste-trop-grand': { name: 'Un reste qui n’est pas plus petit que le diviseur' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre cahiers à trier, puis le panneau des toits.',
    questions: [
      {
        key: K.common,
        q: `$${pg(12, 20)}$ vaut…`,
        right: '4',
        wrong: [
          ['2', '2 divise 12 et 20, mais un diviseur commun plus grand existe.'],
          ['6', '$20 = 6 \\times 3 + 2$ : 6 ne divise pas 20.'],
        ],
      },
      {
        key: K.factors,
        q: 'Le PGCD de $2^2 \\times 7$ et $2 \\times 7^2$ vaut…',
        right: '14',
        wrong: [
          ['28', 'Le premier nombre vaut 28, le second 98 : 28 ne divise pas 98.'],
          ['196', '196 est plus grand que les deux nombres.'],
        ],
      },
      {
        key: K.euclide,
        q: 'Après $58 = 3 \\times 16 + 10$, la division suivante est…',
        right: '$16 = 1 \\times 10 + 6$',
        wrong: [
          ['$58 = 5 \\times 10 + 8$', 'On ne revient pas à 58 : on divise le diviseur par le reste.'],
          ['$10 = 0 \\times 16 + 10$', 'Ici, on a divisé le reste par le diviseur : c’est dans l’autre sens.'],
        ],
      },
      {
        key: K.lots,
        q: '40 vis et 25 crochets : le plus grand nombre de sachets identiques est…',
        right: '5',
        wrong: [
          ['8', '$25 = 8 \\times 3 + 1$ : il resterait un crochet.'],
          ['1', 'Un seul sachet marche, mais on peut en faire plus.'],
        ],
      },
      {
        key: K.common,
        q: `$${pg(17, 51)}$ vaut…`,
        right: '17',
        wrong: [
          ['1', '1 divise les deux, mais un diviseur commun plus grand existe.'],
          ['3', '3 ne divise pas 17.'],
        ],
      },
    ],
    // four notebooks: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.common,
        text: `📓 $${pg(33, 44)} = 11$. Que penses-tu de 11 ?`,
        choices: [
          r('C’est bien le PGCD'),
          w(
            'C’est un diviseur commun, mais pas le plus grand',
            '$33 = 11 \\times 3$ et $44 = 11 \\times 4$ : 3 et 4 n’ont que 1 en commun.',
            'pas-le-plus-grand',
          ),
          w('Il ne divise pas les deux nombres', '$33 = 11 \\times 3$ et $44 = 11 \\times 4$.', 'un-seul'),
        ],
      },
      {
        key: K.common,
        text: `📓 $${pg(48, 80)} = 8$. Que penses-tu de 8 ?`,
        choices: [
          r('C’est un diviseur commun, mais pas le plus grand'),
          w('C’est bien le PGCD', '16 divise aussi 48 et 80.', 'pas-le-plus-grand'),
          w('Il ne divise pas les deux nombres', '$48 = 8 \\times 6$ et $80 = 8 \\times 10$.', 'un-seul'),
        ],
      },
      {
        key: K.common,
        text: `📓 $${pg(36, 54)} = 12$. Que penses-tu de 12 ?`,
        choices: [
          r('Il ne divise pas les deux nombres'),
          w('C’est bien le PGCD', '$54 = 12 \\times 4 + 6$ : regarde le reste.', 'un-seul'),
          w(
            'C’est un diviseur commun, mais pas le plus grand',
            '$54 = 12 \\times 4 + 6$ : regarde le reste.',
            'un-seul',
          ),
        ],
      },
      {
        key: K.common,
        text: `📓 $${pg(28, 70)} = 14$. Que penses-tu de 14 ?`,
        choices: [
          r('C’est bien le PGCD'),
          w(
            'C’est un diviseur commun, mais pas le plus grand',
            '$28 = 14 \\times 2$ et $70 = 14 \\times 5$ : 2 et 5 n’ont que 1 en commun.',
            'pas-le-plus-grand',
          ),
          w('Il ne divise pas les deux nombres', '$28 = 14 \\times 2$ et $70 = 14 \\times 5$.', 'un-seul'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    scie: {
      hello: 'Voici la scie. M. Brunet coupe des tasseaux pour les perchoirs des nichoirs.',
      goalCut: 'Sans chute',
      goalAll: 'Toutes les longueurs',
      first: 'Règle la butée, puis scie les deux tasseaux en morceaux égaux, sans chute.',
      sawQ: (a, b) => `Tasseaux de ${a} cm et ${b} cm. Règle la butée, puis scie.`,
      sawHow: 'Glisse la butée sur la règle, ou tape la longueur.',
      sawLabel: 'longueur d’un morceau',
      sawBtn: 'Scier 🪚',
      both: (c, a, b) => `${c} cm : ${a / c} et ${b / c} morceaux, sans chute sur les deux tasseaux.`,
      one: (rest, len) => `Il reste une chute de ${rest} cm sur le tasseau de ${len} cm.`,
      none: (c) => `Avec ${c} cm, il reste une chute sur les deux tasseaux.`,
      whole: 'Tape un nombre entier de centimètres, plus grand que 0.',
      long: (c, m) => `Un morceau de ${n(c)} cm est plus long que le tasseau de ${m} cm.`,
      again: (c) => `${c} cm est déjà sur le tableau.`,
      more: 'Sans chute ! Une longueur plus grande marche-t-elle aussi ?',
      longest: 'Des morceaux de 10 cm : c’est la plus grande longueur sans chute.',
      all: 'Nouveaux tasseaux : 36 cm et 60 cm. Trouve toutes les longueurs sans chute.',
      allDone: 'Les six longueurs sont sur le tableau !',
      dire: 'Regarde le tableau et les marques sous chaque tasseau.',
      dire1Q: 'Quelles longueurs vont sur le tableau ?',
      named1: 'Oui ! Une longueur qui divise à la fois 36 et 60 est un diviseur commun de 36 et 60.',
      dire2Q: 'Regarde le tableau : 1, 2, 3, 4, 6, 12. Que remarques-tu ?',
      named2: 'Oui ! Le plus grand diviseur commun, 12, s’appelle le PGCD de 36 et 60.',
      predict: 'D’autres tasseaux arrivent. Annonce la plus grande longueur sans chute AVANT de scier.',
      predictQ: (a, b) => `Tasseaux de ${a} cm et ${b} cm : quelle est la plus grande longueur sans chute ?`,
      predictSmall: 'tape la longueur en cm',
      predNot: (c) => `Avec ${c} cm, il reste une chute. Regarde les tasseaux sciés.`,
      predSmaller: (c) => `${c} cm marche, mais une longueur plus grande marche aussi.`,
      predLong: (c, m) => `${n(c)} cm est plus long que le tasseau de ${m} cm.`,
      nextBtn: 'D’autres tasseaux →',
      predOk: 'La scie coupe sans chute : bien vu !',
      coprime: 'Tasseaux de 35 cm et 48 cm. Même question.',
      biggestQ: (a, b) => `Tasseaux de ${a} cm et ${b} cm : quelle est la plus grande longueur sans chute ?`,
      biggestSmall: 'tape la longueur en cm',
      bigNot: (c, rest, len) => `Avec ${c} cm, il reste ${rest} cm de chute sur le tasseau de ${len} cm.`,
      bigSmaller: (c) => `${c} cm marche, mais une longueur plus grande marche aussi.`,
      coprimeOk: 'Leur seul diviseur commun est 1 : le PGCD est 1.',
      divides: 'Tasseaux de 24 cm et 72 cm. Même question.',
      dividesOk: '24 divise 72 : le PGCD est 24, le petit tasseau entier.',
      mael: 'Maël dit : « Le PGCD de 36 et 60, c’est 6 : 6 divise les deux. »',
      maelQ: 'Qu’a fait Maël ?',
      maelOk: 'Oui. 6 divise 36 et 60, mais 12 aussi : le PGCD est le plus grand.',
      copy: 'Dernière étape de la scie : les perchoirs de Zoé, comme au brevet.',
    },
    sachets: {
      hello: 'Voici la table de montage. Jules prépare un sachet de pièces par nichoir.',
      goalBags: 'Un sachet par nichoir',
      goalMost: 'Le plus de nichoirs possible',
      first: 'Choisis le nombre de sachets : tout doit partir, en sachets identiques.',
      dealQ: (v, c) => `${v} vis et ${c} crochets. Combien de sachets ?`,
      dealHow: 'Tape le nombre, ou tiens − et +. Puis distribue.',
      dealLabel: 'nombre de sachets',
      dealBtn: 'Distribuer',
      works: (k, v, c) =>
        k === 1
          ? `Un seul sachet : ${v} vis et ${c} crochet${s(c)}, rien ne reste.`
          : `${k} sachets identiques : ${v} vis et ${c} crochet${s(c)} dans chacun, rien ne reste.`,
      whole: 'Le nombre de sachets est un nombre entier, plus grand que 0.',
      wholeOne: 'Le nombre de pièces est un nombre entier, plus grand que 0.',
      leftV: (r0, k, v) => `Il reste ${r0} vis : ${k} ne divise pas ${v}.`,
      leftC: (r0, k, c) => `Il reste ${r0} crochet${s(r0)} : ${k} ne divise pas ${c}.`,
      leftBoth: (r1, r2) => `Il reste ${r1} vis et ${r2} crochet${s(r2)}.`,
      tooMany: (k) => `${n(k)} sachets : il n’y a pas assez de pièces pour tous.`,
      more: 'Tout part ! Peut-on faire plus de sachets ?',
      six: 'Six sachets, le plus possible : rien ne reste et tous sont identiques.',
      mostSay: 'Une grosse livraison : 45 vis et 30 crochets. Fais le plus de sachets possible.',
      most15: 'Quinze sachets : c’est le plus possible.',
      holdQ: 'Combien de vis dans un sachet ?',
      holdSmall: 'tape le nombre',
      holdCQ: 'Et combien de crochets ?',
      holdNo: (x, k, t) => `${n(x)} fois ${k} sachets ne font pas ${t}.`,
      holdOk: 'Oui : 3 vis et 2 crochets dans chacun des 15 sachets.',
      dire: 'Revoilà la première livraison : 30 vis et 18 crochets, dans leurs six sachets.',
      dire1Q: 'Avec 30 vis et 18 crochets, le nombre de sachets doit…',
      named1: 'Oui ! Le nombre de sachets est un diviseur commun des deux nombres.',
      dire2Q: 'Avec 30 vis et 18 crochets, le plus grand nombre de sachets, c’est…',
      named2: 'Oui ! Le plus de sachets identiques possible, c’est le PGCD des deux nombres.',
      predict: 'Autres livraisons : annonce le plus grand nombre de sachets AVANT de distribuer.',
      predictQ: (v, c) => `${v} vis et ${c} crochets : combien de sachets, au plus ?`,
      predictSmall: 'tape le nombre',
      predNot: (k) => `${k} sachets laissent des pièces. Regarde les plateaux.`,
      predSmaller: (k) => `${k > 1 ? `${k} sachets marchent` : 'Un seul sachet marche'}, mais on peut en faire plus.`,
      predMany: (k) => `${n(k)} sachets : il n’y a pas assez de pièces pour tous.`,
      nextBtn: 'Une autre livraison →',
      predOk: 'Tout part, et pas un sachet de plus possible : bien vu !',
      coprime: '35 vis et 24 crochets. Même question.',
      mostQ: (v, c) => `${v} vis et ${c} crochets : combien de sachets, au plus ?`,
      mostSmall: 'tape le nombre',
      mostNot: (k) => `${k} sachets laissent des pièces dans les plateaux.`,
      coprimeOk: 'Un seul sachet : 35 et 24 n’ont que 1 comme diviseur commun.',
      light: 'Zoé veut les sachets les plus légers possible, avec 48 vis et 32 crochets.',
      lightQ: 'Combien de pièces dans chaque sachet ?',
      lightSmall: 'tape le nombre de pièces, vis et crochets ensemble',
      lightMore: (x, k) =>
        `${x} pièces par sachet, c’est ${k > 1 ? `${k} sachets` : 'un seul sachet'} : on peut en faire plus, donc plus légers.`,
      lightNo: (x) => `Aucun partage identique de 48 vis et 32 crochets ne met ${n(x)} pièce${s(x)} par sachet.`,
      lightOk: '16 sachets, le plus possible : 3 vis et 2 crochets, soit 5 pièces dans chacun.',
      mael: 'Maël dit : « 30 vis et 18 crochets : je fais 18 sachets, un crochet dans chacun. »',
      maelQ: 'Qu’a fait Maël ?',
      maelOk: 'Oui. 30 vis en 18 sachets laissent 12 vis dans le plateau : tout n’est pas parti.',
      copy: 'Dernière étape de la table de montage : la livraison du club, comme au brevet.',
    },
    cartons: {
      hello: 'Sur chaque carton, une étiquette : le nombre de pièces, en facteurs premiers.',
      goalPairs: 'Les paires',
      goalLevels: 'Avec des puissances',
      rule: 'commun',
      brunet: 'M. Brunet : « 126 vis et 90 crochets ? Pas besoin d’essais : les étiquettes suffisent. »',
      pairQ: 'Fais glisser une carte d’un carton sur la même carte de l’autre.',
      pairHow: 'Glisse une carte, ou clique sur une carte puis sur sa jumelle. Puis « J’ai fini ».',
      noPair: (p, q) => `Un ${p} et un ${q} ne font pas une paire : il faut le même facteur des deux côtés.`,
      paired: (p) => `Une paire de ${p} va dans le plateau commun.`,
      doneBtn: 'J’ai fini',
      notDone: (p) => `Il reste un ${p} de chaque côté : le diviseur commun peut encore grandir.`,
      rest: 'Il reste un 7 et un 5 : ils n’ont aucun facteur commun.',
      proof: '18 sachets de 7 vis et 5 crochets : 7 et 5 ne se partagent plus, 18 est le plus grand.',
      stacks: 'Deux gros cartons : 504 vis et 540 crochets. Pour chaque facteur, une pile par carton.',
      levelQ: 'Pour chaque facteur, monte la ligne à la hauteur que les deux piles atteignent.',
      levelHow: 'Glisse chaque ligne, ou clique à sa hauteur. Puis « J’ai fini ».',
      tooHigh: (side, p, h) =>
        h > 1
          ? `Le carton de ${side} n’a pas ${h} facteurs ${p} : il ne peut pas en donner autant.`
          : `Le carton de ${side} n’a pas de facteur ${p} : il ne peut pas en donner.`,
      tooLow: (p) => `Au-dessus de ta ligne, chaque pile a encore un facteur ${p}.`,
      levels: 'Les deux piles atteignent ta ligne pour chaque facteur !',
      dire: 'Regarde les lignes : le facteur 2 et le facteur 7.',
      dire1Q: 'Le facteur 2 est 3 fois d’un côté, 2 fois de l’autre. On garde…',
      named1: 'Oui ! On garde chaque facteur commun avec le plus petit des deux exposants.',
      dire2Q: 'Et le facteur 7, présent d’un seul côté ?',
      named2: 'Oui ! Le PGCD ne garde que les facteurs premiers communs.',
      predict: 'D’autres cartons arrivent. Annonce le PGCD AVANT que les cartes se rangent.',
      predictQ: (ta, tb) => `$A = ${ta}$ et $B = ${tb}$. Quel est leur PGCD ?`,
      predictSmall: 'tape le nombre',
      predBig: (v) => `Avec ${n(v)}, un facteur est gardé plus de fois qu’un des nombres ne l’a. Regarde les cartes.`,
      predNot: (v) => `${n(v)} ne divise pas les deux nombres. Regarde les cartes.`,
      predSmaller: (v) => `${v} divise les deux, mais une paire de cartes reste dehors. Regarde.`,
      nextBtn: 'D’autres cartons →',
      predOk: 'Les paires se rangent dans le plateau : bien vu !',
      coprime: 'Deux petits cartons : 28 vis et 15 crochets.',
      pgcdQ: (a, b) => `Quel est le PGCD de ${a} et ${b} ?`,
      pgcdSmall: 'tape le nombre',
      whole: 'Un PGCD est un nombre entier, plus grand que 0.',
      pgNot: (v) => `${n(v)} ne divise pas les deux nombres.`,
      pgSmaller: (v) => `${v} divise les deux, mais une paire de cartes reste dehors.`,
      coprimeOk: 'Aucun facteur commun : le PGCD est 1.',
      divides: 'Deux cartons : 30 vis et 300 crochets.',
      dividesOk: 'Chaque carte de 30 trouve sa paire : 30 divise 300, le PGCD est 30.',
      mael: 'Maël écrit : « PGCD(504 ; 540) $= 2^3 \\times 3^3$ ».',
      maelQ: 'Qu’a fait Maël ?',
      maelOk: 'Oui. Le PGCD garde le plus petit exposant : $2^2 \\times 3^2 = 36$.',
      copy: 'Dernière étape de l’étagère : le cadeau d’un magasin, comme au brevet.',
    },
    panneau: {
      hello: 'Voici la scie à panneau : M. Brunet y découpe les toits carrés des nichoirs.',
      goalSquare: 'Le plus grand carré',
      goalTyped: 'Écris la coupe avant la scie',
      rule: 'La feuille de coupe',
      first: 'Pose le gabarit sur le panneau : la scie découpe le plus grand carré possible.',
      placeQ: 'Pose le gabarit sur la partie lumineuse du panneau.',
      placeHow: 'Glisse le gabarit, ou clique sur le panneau.',
      cut: (sq) => `Un carré de ${sq} cm est découpé.`,
      noFit: (rest, sq) => `Il ne reste que ${rest} cm : un carré de ${sq} ne passe plus.`,
      smaller: 'Le gabarit prend le petit côté de la bande.',
      used: 'Plus de chute : le dernier carré mesure 8 cm.',
      breakQ: 'Clique sur chaque grand carré : découpe-le en carrés de 8 cm.',
      breakHow: 'Clique sur un carré de 24 ou de 16.',
      proof: 'Tout le panneau est fait de 15 carrés de 8 cm : 8 divise 40 et 24.',
      typed: 'Un panneau de 72 cm sur 42 cm. Cette fois, écris chaque coupe avant la scie.',
      lineQ: (b) => `Combien de carrés de ${b} cm, et quel reste ?`,
      lineHow: 'tape le nombre de carrés, puis le reste',
      lineBtn: 'Scier',
      qLess: (rest, b) => `Il reste ${rest} cm : un carré de ${b} passe encore.`,
      wholeQ: 'On découpe un nombre entier de carrés.',
      whole: 'Les mesures sont en centimètres entiers : tape un nombre entier.',
      qMore: (q, b, a) => `${n(q)} carrés de ${b} cm font ${n(q * b)} cm : plus que les ${a} cm.`,
      rWrong: (q, b, r0, a) => `$${q} \\times ${b} + ${r0}$ ne fait pas ${a}.`,
      typedOk: 'Reste 0 : le dernier carré mesure 6 cm.',
      dire: 'Regarde la feuille de coupe.',
      dire1Q: 'Quand s’arrête-t-on ?',
      named1: 'Oui ! On s’arrête quand le reste est 0.',
      dire2Q: 'Le PGCD, c’est…',
      named2: 'Oui ! Le côté du dernier carré, le dernier reste non nul, est le PGCD des deux côtés.',
      predict: 'D’autres panneaux arrivent. Annonce le côté du dernier carré AVANT la scie.',
      predictQ: (a, b) => `Panneau de ${a} cm sur ${b} cm : quel sera le côté du dernier carré ?`,
      predictSmall: 'tape la longueur en cm',
      predZero: 'Au reste 0, la scie a fini : on cherche le côté du dernier carré, pas ce reste.',
      predQuot: (v) => `${v} est un nombre de carrés, pas un côté. Regarde la scie.`,
      predFirst: (v) => `${v} cm est un reste, mais la scie continue après lui. Regarde-la.`,
      predNot: (v) => `Le dernier carré ne mesure pas ${n(v)} cm. Regarde la scie.`,
      nextBtn: 'Un autre panneau →',
      predOk: 'La scie s’arrête au reste 0 : bien vu !',
      numbers: `Un panneau de ${n(1078)} cm sur 322 cm : trop grand pour l’atelier, on calcule sans dessin.`,
      restQ: 'Quel est le reste de cette division ?',
      restSmall: 'tape le reste',
      restNo: (a, q, b, r0) => `$${q} \\times ${b} + ${r0}$ ne fait pas ${n(a)}.`,
      restBig: (r0, b) => `Un reste de ${n(r0)} n’est pas plus petit que ${b} : un carré de ${b} passe encore.`,
      lastQ: `Quel est le PGCD de ${n(1078)} et 322 ?`,
      lastSmall: 'tape le nombre',
      lastNo: (v) => `${n(v)} n’est pas le dernier reste non nul de la feuille.`,
      euclide: 'Le PGCD est 14. Ces divisions en chaîne s’appellent l’algorithme d’Euclide.',
      coprime: 'Un panneau étroit : 49 cm sur 20 cm.',
      sideQ: (a, b) => `Panneau de ${a} cm sur ${b} cm : quel sera le côté du dernier carré ?`,
      sideSmall: 'tape la longueur en cm',
      sideNo: (v) => `Le dernier carré ne mesure pas ${n(v)} cm : fais les divisions jusqu’au reste 0.`,
      coprimeOk: 'Des carrés de 1 cm seulement : le PGCD est 1.',
      mael: 'Maël écrit : « $72 = 1 \\times 42 + 30$, donc le PGCD est 30. »',
      maelQ: 'Qu’a fait Maël ?',
      maelOk: 'Oui. Au premier reste, la scie n’a pas fini : on continue jusqu’au reste 0.',
      copy: 'Dernière étape de la scie à panneau : le panneau de Jules, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
