/**
 * « Le fablab du collège » — the STORY of `frequence-et-probabilite` in its flat world `school-fablab` (kit2d):
 * everything the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_FREQUENCE_ET_PROBABILITE.md.
 * The collège's fablab is making a probability kit for the 5e classes (printed dice, spinners, cloth bags of tokens);
 * before giving it, the 3e of the club must be sure each piece gives the chances it promises. Zéro helps them for an
 * afternoon; three stops, always forward:
 *   1 « Le poste du tableur »     (P1) the bounds of `ALEA.ENTRE.BORNES` set on a number ribbon, F9 pressed and held:
 *                                  as many numbers as equally likely outcomes, from 1; « orange si n ⩽ 5 »;
 *   2 « Le sac des jetons d'or »  (P2) ten draws by hand, then the class's tally cards carried onto a pile: the frequency
 *                                  wanders, then settles — the tableur's lever, 10 000 draws, near 36 %;
 *   3 « Le contrôle des dés »     (P3) dice thrown 300 times by Sacha's shaker into bead tubes, a band set at the
 *                                  expected count; a die whose tube leaves the band far behind goes back to the printer.
 * The opening question — Maëlle's first die gave no 6 in 12 throws — is proved at the end as a brevet copy (1 800
 * throws). A SEEDED SERIES IS DATA: every tally below is given, and the world builds each series from it
 * (`schoolFablab/field.js › seriesOf`, `drawsOf`). Every number is computed again by `story.test.js`. Rules: a wrong
 * answer is told by HIS value, never followed by the right one; no clock; choices dealt anew. « Simuler », « bornes »
 * are born in place 1, « se stabilise » in place 2, « modèle », « effectif attendu », « écart » in place 3.
 * French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before : and %). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/ %/g, ' %')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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
const BASE = '/courses/college/3e/organisation_gestion_donnees_fonctions';

// ───────────────────────── the numbers of the story (DATA), re-computed by `story.test.js` ─────────────────────────

// the opening: Maëlle's first die, 12 throws without a 6; then the shaker, 1 800 throws
export const OPENING = {
  first: 12,
  firstThrows: [3, 1, 5, 2, 4, 4, 1, 3, 5, 2, 1, 4], // her twelve throws, no 6 (my numbers: the design gives none)
  throws: 1800,
  tally: [303, 297, 309, 296, 307, 288],
};

// place 1 — the spreadsheet's desk
export const DIE = {
  faces: 6,
  draft: [0, 6], // Bastien's draft bounds
  firstDraws: [3, 0, 5, 6], // the draws of 0…6: the 0 among the first four
  short: 20, // with 1…5, twenty draws leave the 6 dark
  tally: [11, 9, 10, 12, 8, 10], // 60 draws with 1…6
};
export const WHEEL12 = { parts: 12, color: 'orange', k: 5, draws: 240, hits: 97, tryCut: 7 };
export const PREDICT1 = [
  { parts: 18, k: 7, color: 'vert', draws: 300, hits: 119 },
  { parts: 24, k: 13, color: 'violet', draws: 300, hits: 158 },
  { parts: 30, k: 11, color: 'rouge', draws: 300, hits: 108, bag: true },
];
// the reverse: the 5e teacher's program, 1…9, green if n ⩽ 4; his wheel of 9 parts painted k times green
export const PROGRAM9 = { parts: 9, k: 4, draws: 300, hits: 131 };
// the green count of 300 draws of HIS wheel with k green parts of 9 (each near 300 k ÷ 9)
export const WHEEL9_RUN = [0, 33, 68, 99, 136, 165, 202, 231, 268, 300];
// the trap: Bastien's wheel, half red, a quarter green, a quarter yellow; one number per colour, then cut
export const TRAP1 = { draws: 280, bastien: [93, 95, 92], cut: [138, 72, 70] };
// the program of VARIER: 700 repetitions, 1…4, the counter grows if n ⩽ 2
export const LOOP = { reps: 700, parts: 4, k: 2, counter: 352 };
export const COPY1 = { parts: 16, red: 7, yellow: 9 };

// place 2 — the bag of golden tokens
export const BAG = { tokens: 25, gold: 9 };
export const HAND = { draws: 10, gold: 7 };
export const CARDS = [13, 4, 9, 12, 6, 10, 9, 8, 11, 7, 9, 14, 8, 10, 6, 8, 9, 7, 10, 5, 9, 11, 8, 10];
export const BUNDLES = [1, 1, 2, 4, 8, 8];
export const PER_CARD = 25;
export const LEVER = { draws: 10000, gold: 3594 };
export const PREDICT2 = [
  { tokens: 16, k: 4, color: 'rouge', hits: 2538 },
  { tokens: 50, k: 19, color: 'bleu', hits: 3771 },
  { tokens: 8, k: 5, color: 'vert', hits: 6271 },
];
export const SEALED = { tokens: 25, k: 3, hits: 1207 };
// the violet count of 10 000 draws of HIS bag with k violet tokens of 25 (each near 10 000 k ÷ 25)
export const BAG25_RUN = [
  0, 391, 806, 1188, 1611, 2019, 2387, 2810, 3214, 3589, 4022, 4376, 4791, 5207, 5618, 6003, 6390, 6812, 7189, 7602,
  7984, 8409, 8790, 9213, 9604, 10000,
];
export const DOME = {
  pupils: 28,
  flips: 50,
  pool: [
    [17, 50],
    [61, 200],
    [448, 1400],
  ],
};
export const COPY2 = { pupils: 26, draws: 50, gold: 481 };

// place 3 — the dice control
export const BLUE = { throws: 300, tally: [48, 53, 51, 46, 55, 47] };
export const RED = { throws: 300, tally: [41, 44, 39, 46, 42, 88] };
export const PREDICT3 = [
  { color: 'vert', faces: 6, throws: 1380, tally: [234, 223, 229, 238, 225, 231] },
  { color: 'orange', faces: 8, throws: 480, tally: [63, 57, 61, 59, 55, 64, 62, 59] },
  { color: 'violet', faces: 12, throws: 360, tally: [28, 31, 33, 27, 30, 32, 29, 31, 26, 33, 30, 30] },
  { color: 'jaune', faces: 10, throws: 350, tally: [36, 33, 38, 34, 35, 37, 32, 36, 35, 34] },
];
export const RED3 = { faces: 10, red: 3, throws: 1100, seen: 337 };
export const ASKED = { each: 70, throws: 420, tally: [72, 66, 70, 74, 67, 71] };
export const YELLOW = { throws: 30, tally: [4, 5, 3, 6, 3, 9], more: 900, moreTally: [149, 152, 147, 155, 146, 151] };
export const COPY3 = { faces: 8, throws: 640, tally: [76, 81, 78, 73, 144, 64, 61, 63] };

const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const nb = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

const STORY0 = {
  title: 'Le fablab du collège',
  subtitle: 'Un kit de probabilités pour les 5e',
  lead: '🎲 Le fablab du collège',
  hello:
    'Cet après-midi, je suis au fablab du collège ! Le club fabrique un kit de dés, de roues et de sacs pour les 5e.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `Maëlle a imprimé un premier dé. Elle l’a lancé ${OPENING.first} fois : le 6 n’est jamais sorti. Que peut-on dire ?`,
    answers: [
      ['rate', 'Le dé est raté : le 6 aurait dû sortir 2 fois'],
      ['attendre', 'On ne peut pas encore conclure : 12 lancers, c’est trop peu'],
      ['rattrape', 'Le 6 va sortir plus souvent maintenant, pour rattraper'],
    ],
    after: 'Réponse notée. Le dé passera au contrôle tout à l’heure. En route pour le fablab !',
    right: 'attendre',
    sheet: OPENING.firstThrows, // her twelve throws, drawn in the question's card (art.js › hook)
    key: 'juger',
    proved: `$\\dfrac{1}{6} \\times ${nb(OPENING.throws)} = 300$`,
    closeSay: 'Dernière étape : le dé de Maëlle au secoueur, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `Maëlle a imprimé un dé. Lancé ${OPENING.first} fois, il n’a jamais donné de 6. Le secoueur le lance ensuite ${n(OPENING.throws)} fois : faces 1 à 6, ${OPENING.tally.join(' ; ')}. 1) Avec un dé équilibré, combien de fois chaque face est-elle attendue ? 2) Calcule la fréquence du 6. 3) Le dé est-il équilibré ? Que penser des ${OPENING.first} premiers lancers ?`,
      lines: [
        `$\\dfrac{1}{6} \\times ${nb(OPENING.throws)} =$ [[300]]`,
        `Fréquence du 6 : $\\dfrac{288}{${nb(OPENING.throws)}} =$ [[16]] %, proche de $\\dfrac{1}{6} \\approx 16{,}7\\,\\%$.`,
        'Les écarts sont [[petits|grands]] : le dé est [[sans doute équilibré|sans doute déséquilibré]].',
        'Sur 12 lancers, c’était [[trop peu pour conclure|assez pour conclure]].',
      ],
    },
  },
  // ── the check-up: knowledge only, easy first, no clock; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant le fablab, on vérifie ce que tu sais déjà : un pourcentage, une probabilité en comptant, une part d’un nombre.',
    topics: {
      frequence: { name: 'Comparer des séries', path: `${BASE}/etendue-d-une-serie` },
      proba: { name: 'Calculer une probabilité en comptant les issues', path: `${BASE}/probabilite-une-epreuve` },
    },
    questions: [
      {
        topic: 'frequence',
        q: '$\\dfrac{1}{4}$ en pourcentage, c’est…',
        right: '$25\\,\\%$',
        wrong: [
          ['$4\\,\\%$', '$4\\,\\%$, c’est $\\dfrac{4}{100}$.'],
          ['$14\\,\\%$', 'Quatre fois $14\\,\\%$ ne fait pas $100\\,\\%$.'],
        ],
      },
      {
        topic: 'frequence',
        q: '18 sur 50, en pourcentage, c’est…',
        right: '$36\\,\\%$',
        wrong: [
          ['$18\\,\\%$', '$18\\,\\%$, ce serait 18 sur 100.'],
          ['$32\\,\\%$', '$32\\,\\%$ de 50, cela fait 16.'],
        ],
      },
      {
        topic: 'proba',
        q: 'Un sac de 10 billes dont 3 rouges. La probabilité de tirer une rouge est…',
        right: '$\\dfrac{3}{10}$',
        wrong: [
          ['$\\dfrac{3}{7}$', 'Le 7 ne compte que les autres billes.'],
          ['$\\dfrac{1}{3}$', 'Le sac contient 10 billes, pas 3.'],
        ],
      },
      {
        topic: 'proba',
        q: 'Un dé équilibré : la probabilité d’obtenir 5 est…',
        right: '$\\dfrac{1}{6}$',
        wrong: [
          ['$\\dfrac{1}{5}$', 'Le dé a 6 faces.'],
          ['$\\dfrac{5}{6}$', 'Une seule face porte le 5.'],
        ],
      },
      {
        topic: 'proba',
        q: '$\\dfrac{1}{6}$ de 240, c’est…',
        right: '$40$',
        wrong: [
          ['$6$', 'Prendre un sixième, ce n’est pas garder le 6.'],
          ['$234$', 'Prendre un sixième, ce n’est pas retirer 6.'],
        ],
      },
      {
        topic: 'frequence',
        q: 'Une fréquence est toujours…',
        right: 'entre 0 et 1',
        wrong: [
          ['supérieure à 1', 'On ne compte jamais plus de sorties que d’essais.'],
          ['un nombre entier', '13 sorties sur 25 essais, cela fait 0,52.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'tableur',
      name: 'Le tableur',
      icon: '💻',
      key: 'simuler',
      module: 1,
      set: {
        die: DIE,
        wheel: WHEEL12,
        predict: PREDICT1,
        program: PROGRAM9,
        wheel9: WHEEL9_RUN,
        trap: TRAP1,
        loop: LOOP,
        dire1: [
          r('chaque face a son nombre, et tous les nombres ont les mêmes chances'),
          w('il faut un nombre de plus pour commencer', 'Entre 0 et 6, le 0 est tombé sur aucune face.', 'borne-zero'),
          w('le tableur ne tire pas plus haut que 6', 'Il a tiré jusqu’à 12 pour la roue.'),
        ],
        dire2: [
          r('Les nombres 1 à 5 jouent les 5 parts orange'),
          w('L’orange sort 5 fois de suite', 'Le tableur a tiré 97 orange sur 240, pas à la suite.'),
          w('Seul le nombre 5 joue l’orange', 'Alors l’orange n’aurait qu’une part sur 12.', 'seuil'),
        ],
        estimate: [
          ['plus', 'Plus de la moitié'],
          ['moins', 'Moins de la moitié'],
        ],
        predWhy: [
          r('Un nombre par part de la couleur : le seuil compte ses parts'),
          w('Le seuil est le nombre de parts de la roue', 'Alors toute la roue jouerait la couleur.', 'seuil'),
          w('Le seuil est le nombre de sorties attendues', 'Le seuil compte des parts, pas des tirages.'),
        ],
        trapWhy: [
          r('Les trois couleurs n’ont pas les mêmes chances : le rouge couvre la moitié'),
          w(
            'C’est juste : trois couleurs, trois nombres',
            '280 tirages : 93 rouges. La roue en donnerait environ 140.',
            'une-par-couleur',
          ),
          w('Il faut 1 et 2', 'Alors le jaune ne sort jamais.', 'borne-courte'),
        ],
        copy: {
          ask: `Le kit des 5e contient une roue de ${COPY1.parts} parts égales : ${COPY1.red} rouges et ${COPY1.yellow} jaunes. Maëlle simule un tour de roue avec un tableur. 1) Quelles bornes écrire dans la formule ? 2) Quels nombres jouent le rouge ? 3) Bastien a écrit =ALEA.ENTRE.BORNES(0;16). Explique son erreur.`,
          lines: [
            '=ALEA.ENTRE.BORNES(1;[[16]])',
            'Rouge si le nombre tiré est inférieur ou égal à [[7]].',
            'De 0 à 16, la formule peut afficher [[17]] nombres : le 0 ne correspond à [[aucune part|une part rouge|une part jaune]].',
          ],
        },
      },
    },
    {
      id: 'sac',
      name: 'Le sac d’or',
      icon: '👜',
      key: 'stabiliser',
      module: 2,
      set: {
        bag: BAG,
        hand: HAND,
        cards: CARDS,
        bundles: BUNDLES,
        per: PER_CARD,
        lever: LEVER,
        predict: PREDICT2,
        sealed: SEALED,
        bag25: BAG25_RUN,
        dome: DOME,
        dire1: [
          r('Plus il y a de tirages, moins un tirage déplace la fréquence'),
          w('Les derniers élèves ont mieux tiré', 'Ils ont tiré dans le même sac, de la même façon.'),
          w('Le sac se vide', 'Chaque jeton est remis dans le sac.'),
        ],
        dire2: [
          r('36 % : 9 jetons d’or sur 25'),
          w('70 % : mes dix tirages', 'Dix tirages, c’est la première ligne : elle saute encore.', 'peu-essais'),
          w('50 % : or ou pas or', 'Il y a 16 jetons blancs pour 9 dorés.', 'deux-issues'),
        ],
        predWhy: [
          r('La part des jetons de cette couleur dans le sac'),
          w(
            'Le nombre de jetons de cette couleur, en pourcentage',
            'Ce serait ce nombre de jetons sur 100.',
            'denominateur',
          ),
          w('Cette couleur ou pas : une chance sur deux', 'Les autres couleurs ont plus de jetons.', 'deux-issues'),
        ],
        domeWhy: [
          r('Ses deux issues n’ont pas les mêmes chances : on estime avec la fréquence, environ 32 %'),
          w('Il a raison, la classe a mal lancé', '1 400 lancers, et le tas reste loin de 50 %.', 'deux-issues'),
          w('On ne peut rien dire', 'Le tas s’est posé : il dit environ combien.'),
        ],
        labelWhy: [
          r('Dix tirages, c’est trop peu pour donner la probabilité'),
          w(
            'Il a raison : il a bien compté 7 dorés',
            'Ses 7 dorés sont justes, mais sur dix tirages seulement.',
            'peu-essais',
          ),
          w('Il fallait écrire 7 %', '7 %, ce serait 7 dorés sur 100 tirages.', 'denominateur'),
        ],
        copy: {
          ask: `Dans la classe de 3eA, ${COPY2.pupils} élèves ont tiré chacun ${COPY2.draws} fois un jeton dans le sac du kit (25 jetons, dont 9 dorés), en le remettant à chaque fois. Ensemble, ils ont obtenu ${COPY2.gold} jetons dorés. 1) Combien de tirages en tout ? 2) Calcule la fréquence de l’or, en pourcentage. 3) Compare-la à la probabilité de tirer un jeton doré.`,
          lines: [
            `$${COPY2.pupils} \\times ${COPY2.draws} =$ [[1300]] tirages.`,
            `Fréquence de l’or : $\\dfrac{${COPY2.gold}}{1\\,300} =$ [[37]] %.`,
            'Probabilité : $\\dfrac{9}{25} =$ [[36]] % : sur beaucoup de tirages, la fréquence en est [[proche|loin]].',
          ],
        },
      },
    },
    {
      id: 'des',
      name: 'Les dés',
      icon: '🎲',
      key: 'juger',
      module: 3,
      set: {
        blue: BLUE,
        red: RED,
        predict: PREDICT3,
        red3: RED3,
        asked: ASKED,
        yellow: YELLOW,
        dire1: [
          r('C’est normal : un modèle annonce des chances, pas des effectifs exacts'),
          w('Il est donc déséquilibré', 'Ses écarts à 50 sont de 5 au plus.', 'exact'),
          w('Il fallait le lancer 6 fois', 'Sur 6 lancers, les tubes sautent bien plus.', 'peu-essais'),
        ],
        dire2: [
          r('$\\dfrac{1}{6}$ de 300 lancers'),
          w('$300 - 6$', 'La bande sortirait des tubes.', 'attendu'),
          w('$300 \\div 50$', 'Cela fait 6 : le nombre de faces.', 'attendu'),
        ],
        estimate: [
          ['plus', 'Plus de 100 fois'],
          ['moins', 'Moins de 100 fois'],
        ],
        predWhy: [
          r('Chaque face a la même chance : je divise les lancers par le nombre de faces'),
          w('J’ai retiré le nombre de faces aux lancers', 'La bande sortirait des tubes.', 'attendu'),
          w('J’ai pris le plus haut tube', 'On règle la bande avant les lancers.', 'exact'),
        ],
        yellowWhy: [
          r('Pas encore : 30 lancers, c’est trop peu pour juger'),
          w(
            'Oui : presque deux fois trop de 6',
            'Sur 30 lancers, un dé équilibré donne souvent de tels écarts.',
            'peu-essais',
          ),
          w('Non : il va maintenant sortir moins de 6', 'Le dé n’a pas de mémoire.', 'rattrapage'),
        ],
        noteWhy: [
          r('Un écart de 5 sur 300 lancers, le hasard en fait autant'),
          w('Il a raison : 55, ce n’est pas 50', 'Le modèle annonce des chances, pas 50 pile.', 'exact'),
          w('Il fallait le lancer moins', 'Moins de lancers, des écarts encore plus grands.', 'peu-essais'),
        ],
        copy: {
          ask: `Le fablab a imprimé un dé à ${COPY3.faces} faces. Le secoueur l’a lancé ${COPY3.throws} fois : faces 1 à 8, ${COPY3.tally.join(' ; ')}. 1) Avec un dé équilibré, combien de fois chaque face est-elle attendue ? 2) Calcule la fréquence du 5, en pourcentage. 3) Le modèle du dé équilibré convient-il ?`,
          lines: [
            `$\\dfrac{1}{8} \\times ${COPY3.throws} =$ [[80]]`,
            `Fréquence du 5 : $\\dfrac{144}{${COPY3.throws}} =$ [[22,5]] %`,
            'La probabilité est $\\dfrac{1}{8} =$ [[12,5]] % : l’écart est [[grand|petit]] sur 640 lancers, le dé [[n’est sans doute pas équilibré|est sans doute équilibré]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach ──
  windows: {
    simuler: {
      icon: '💻',
      title: 'Simuler une expérience',
      idea: 'Simuler, c’est faire jouer l’expérience par des nombres tirés au hasard, avec les mêmes chances. Un nombre par issue équiprobable, de 1 au nombre d’issues.',
      formula: '1 \\leqslant n \\leqslant 12 \\qquad \\text{orange si } n \\leqslant 5',
      method: [
        'Je compte les issues équiprobables : ce sont les bornes, de 1 à ce nombre.',
        'Une issue de $k$ parts reçoit $k$ nombres : la couleur sort si $n \\leqslant k$.',
      ],
      trap: 'Tirer entre 0 et 6 pour un dé : le 0 ne tombe sur aucune face. Et des parts inégales se coupent d’abord en parts égales.',
      exam: {
        ask: 'Une roue de 8 parts égales, dont 3 bleues. Quelle formule, et quels nombres pour le bleu ?',
        answer: ['=ALEA.ENTRE.BORNES(1;8)', 'Bleu si $n \\leqslant 3$ : 3 nombres sur 8.'],
      },
      short: 'un nombre par issue équiprobable, de 1 au nombre d’issues',
      lab: { kind: 'simuler', parts: 12, k: 5 },
    },
    stabiliser: {
      icon: '👜',
      title: 'La fréquence se stabilise',
      idea: 'La fréquence d’une issue est le nombre de sorties divisé par le nombre d’essais. Quand les essais sont très nombreux, elle se stabilise autour de la probabilité.',
      formula: '\\text{fréquence} = \\dfrac{\\text{nombre de sorties}}{\\text{nombre d’essais}}',
      method: [
        'Je divise les sorties par les essais, puis je multiplie par 100 pour un pourcentage.',
        'Sur beaucoup d’essais, la fréquence donne une estimation de la probabilité.',
      ],
      trap: 'Prendre la fréquence de 10 essais pour la probabilité. Et deux issues ne font pas toujours 50 % chacune.',
      exam: {
        ask: 'Une pièce lancée 400 fois donne 212 fois « face ». Fréquence de « face » ?',
        answer: ['$\\dfrac{212}{400} = 0{,}53$', 'soit $53\\,\\%$, proche de $50\\,\\%$.'],
      },
      short: 'beaucoup d’essais : la fréquence se pose près de la probabilité',
      lab: { kind: 'stabiliser', tokens: 25, k: 9 },
    },
    juger: {
      icon: '🎲',
      title: 'Juger un modèle',
      idea: 'Un modèle annonce des probabilités. L’effectif attendu est la probabilité multipliée par le nombre de lancers. Un petit écart, c’est le hasard ; un grand écart sur beaucoup de lancers met le modèle en doute.',
      formula: '\\text{effectif attendu} = p \\times n',
      method: [
        'Je calcule l’effectif attendu, puis je le compare aux effectifs observés.',
        'Je ne juge que sur beaucoup de lancers.',
      ],
      trap: 'Rejeter un dé parce que ses effectifs ne sont pas exacts, ou le juger sur 12 ou 30 lancers.',
      exam: {
        ask: 'Un dé équilibré est lancé 900 fois. Combien de fois chaque face est-elle attendue ?',
        answer: ['$\\dfrac{1}{6} \\times 900 = 150$', 'Environ 150 fois chacune, jamais pile.'],
      },
      short: 'l’effectif attendu, $p \\times n$ ; un grand écart sur beaucoup de lancers',
      lab: { kind: 'juger', faces: 6, throws: 300 },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    'borne-zero': { name: 'Le tirage commence à 0' },
    'borne-courte': { name: 'Une issue sans nombre' },
    seuil: { name: 'Le seuil compte d’autres parts que celles de la couleur' },
    'une-par-couleur': { name: 'Un nombre par couleur sur des parts inégales' },
    denominateur: { name: 'Une division par un autre nombre d’essais' },
    'peu-essais': { name: 'La fréquence de peu d’essais prise pour la probabilité' },
    'deux-issues': { name: 'Deux issues, donc 50 % chacune' },
    attendu: { name: 'Une soustraction ou une division au lieu de p × n' },
    exact: { name: 'Des effectifs exacts attendus' },
    rattrapage: { name: 'Le hasard qui rattrape' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis le dé de Maëlle.',
    questions: [
      {
        key: 'simuler',
        q: 'Pour simuler une roue de 9 parts égales, on tire un nombre entre 1 et…',
        right: '$9$',
        wrong: [
          ['$8$', 'Une part resterait sans nombre.'],
          ['$10$', 'Un nombre ne tomberait sur aucune part.'],
        ],
      },
      {
        key: 'stabiliser',
        q: '« Face » sort 42 fois sur 175 lancers. La fréquence de « face » est…',
        right: '$24\\,\\%$',
        wrong: [
          ['$42\\,\\%$', '42 est le nombre de sorties, sur 175 et non sur 100.'],
          ['$76\\,\\%$', 'C’est la part des lancers sans « face ».'],
        ],
      },
      {
        key: 'stabiliser',
        q: 'Un sac de 60 jetons dont 21 verts ; 10 000 tirages. La fréquence du vert se pose près de…',
        right: '$35\\,\\%$',
        wrong: [
          ['$21\\,\\%$', '21 jetons sur 60, ce n’est pas 21 sur 100.'],
          ['$50\\,\\%$', 'Il y a 39 jetons d’une autre couleur pour 21 verts.'],
        ],
      },
      {
        key: 'juger',
        q: 'Un dé équilibré lancé 840 fois : chaque face est attendue environ…',
        right: '$140$ fois',
        wrong: [
          ['$6$ fois', '6 est le nombre de faces.'],
          ['$834$ fois', 'Prendre un sixième, ce n’est pas retirer 6.'],
        ],
      },
      {
        key: 'simuler',
        q: 'Un programme tire un nombre entre 1 et 10 ; si $n \\leqslant 4$, le compteur augmente. La probabilité qu’il augmente :',
        right: '$40\\,\\%$',
        wrong: [
          ['$4\\,\\%$', '4 nombres sur 10, pas sur 100.'],
          ['$60\\,\\%$', 'C’est la part des nombres qui ne font rien.'],
        ],
      },
    ],
    // four notebooks: a line, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: 'juger',
        text: '📓 Un dé lancé 4 200 fois : chaque face sort entre 684 et 716 fois. Donc…',
        choices: [
          r('petit écart : on garde le modèle'),
          w('grand écart : le modèle est en doute', '700 attendus : 16 d’écart au plus, sur 4 200 lancers.', 'exact'),
          w('on ne peut rien dire', '4 200 lancers, c’est beaucoup.', 'peu-essais'),
        ],
      },
      {
        key: 'juger',
        text: '📓 Une pièce lancée 1 600 fois : « pile » 1 131 fois. Donc…',
        choices: [
          r('grand écart sur beaucoup de lancers : le modèle est en doute'),
          w('petit écart : on garde le modèle', '800 attendus : plus de 300 d’écart.', 'exact'),
          w('elle va rattraper avec « face »', 'Une pièce n’a pas de mémoire.', 'rattrapage'),
        ],
      },
      {
        key: 'juger',
        text: '📓 Un dé lancé 9 fois : jamais de 4. Donc…',
        choices: [
          r('trop peu de lancers : on garde le modèle'),
          w(
            'grand écart : le modèle est en doute',
            'Sur 9 lancers, cela arrive environ une fois sur cinq.',
            'peu-essais',
          ),
          w('le 4 va sortir au prochain lancer', 'Le dé n’a pas de mémoire.', 'rattrapage'),
        ],
      },
      {
        key: 'juger',
        text: '📓 Une roue de 4 parts égales tournée 2 800 fois : le bleu sort 1 412 fois. Donc…',
        choices: [
          r('grand écart sur beaucoup de lancers : le modèle est en doute'),
          w('petit écart : on garde le modèle', '700 attendus : le double.', 'exact'),
          w('le bleu couvre la moitié de la roue', 'La roue a 4 parts égales, une bleue.', 'seuil'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    tableur: {
      hello:
        'Voici le fablab. Avant d’imprimer une pièce du kit, Maëlle la fait jouer par le tableur de ce vieil ordinateur.',
      goalDie: 'Le dé, au tableur',
      goalWheel: 'La roue orange',
      first: 'Règle la formule pour qu’elle joue le dé. Les crochets sont restés sur le brouillon de Bastien : 0 et 6.',
      dieQ: 'Règle les deux bornes, puis appuie sur F9.',
      dieHow: 'Glisse un crochet du ruban, ou tape la borne. Maintiens F9 pour tirer longtemps.',
      zero: 'Le 0 ne tombe sur aucune face.',
      noFace: 'Un nombre tiré ne tombe sur aucune face.',
      dark: 'Une face reste sombre : elle n’a pas de nombre.',
      noSix: 'Le 6 ne sort jamais : il n’a pas de nombre.',
      hold: 'Chaque face a son nombre. Maintiens F9 enfoncée : le tableur tire, tire, tire…',
      dieOk: 'Chaque face a son nombre, et aucun nombre n’est de trop.',
      wheel:
        'Le deuxième croquis : une roue de 12 parts égales, dont 5 orange. La roue doit donner l’orange 5 fois sur 12.',
      wheelQ: 'Règle les bornes, puis glisse le repère bleu sous le ruban.',
      wheelHow: 'Les nombres à gauche du repère jouent l’orange. Tu peux aussi les taper.',
      partNone: 'Cette part ne sera jamais tirée.',
      cutOff: (k) => `Ta roue est orange ${k} fois sur 12 : compare-la au croquis.`,
      cutOk: 'Les parts 1 à 5 sont orange, comme le croquis.',
      wheelHold: 'Maintiens F9 : faisons tourner la roue 240 fois.',
      simuler: 'Le tableur joue la roue à notre place. C’est ce qu’on appelle simuler.',
      dire: 'Reviens sur les deux réglages.',
      dire1Q: 'Pour jouer le dé, la formule tire un nombre entre 1 et 6, parce que…',
      named1: 'Oui. Autant de nombres que de faces, et les mêmes chances : 1 et 6 sont les bornes.',
      dire2Q: 'Que veut dire « orange si $n \\leqslant 5$ » ?',
      named2: 'Oui ! Cinq nombres sur douze, comme cinq parts sur douze.',
      predict: 'Un nouveau croquis arrive. Annonce la formule AVANT que le tableur la joue.',
      estQ: 'Une roue de 18 parts égales, dont 7 vertes. À l’œil : plus ou moins de la moitié des tirages en vert ?',
      predQ: (p) =>
        p.bag
          ? `Un sac de ${p.parts} jetons numérotés, dont ${p.k} rouges. Quelle borne en haut ? Jusqu’à quel nombre le rouge ?`
          : `Une roue de ${p.parts} parts égales, dont ${p.k} en ${p.color}. Quelle borne en haut ? Jusqu’à quel nombre le ${p.color} ?`,
      predHow: 'Tape les deux nombres, puis « Lancer 300 tirages ».',
      predBtn: 'Lancer 300 tirages ▶',
      predHi: (hi, parts) =>
        hi > parts
          ? `Avec ${hi}, des nombres ne tombent sur aucune part. Un autre croquis arrive.`
          : `Avec ${hi}, des parts n’ont pas de nombre. Un autre croquis arrive.`,
      predK: (k, color, want) =>
        `${k} nombres jouent le ${color}, le croquis a ${want} parts ${color}s. Un autre croquis arrive.`,
      predOk: (hits) => `${hits} tirages en couleur sur 300 : ta formule joue le croquis. Bien vu !`,
      whyQ: 'Pourquoi ce nombre pour la couleur ?',
      reverse: 'La professeure des 5e envoie un programme, sans croquis. Peins la roue qu’il joue.',
      reverseQ: 'Le programme : un nombre entre 1 et 9 ; si $n \\leqslant 4$, « vert ». Peins les parts vertes.',
      reverseHow: 'Touche une part pour la peindre, touche-la encore pour l’effacer.',
      reverseBtn: 'Lancer les deux ▶',
      revMore: (k) => `Ta roue a ${k} parts vertes sur 9 : elle donne le vert plus souvent que le programme.`,
      revLess: (k) => `Ta roue a ${k} parts vertes sur 9 : elle donne le vert moins souvent que le programme.`,
      revOk: 'Tes 300 tours et ses 300 tirages se ressemblent : ta roue joue le programme.',
      trap: 'Bastien a dessiné sa roue : une moitié rouge, un quart vert, un quart jaune. Sa formule : entre 1 et 3, une couleur par nombre.',
      trapQ: 'Qu’en dis-tu ?',
      trapOk: 'Oui. Le rouge couvre deux quarts : il lui faut deux nombres. Prends les ciseaux.',
      cutQ: 'Coupe la moitié rouge le long de ses pointillés.',
      cutHow: 'Glisse les ciseaux sur la moitié rouge.',
      cutMiss: 'Les ciseaux coupent la moitié rouge, le long de ses pointillés.',
      cut: 'Quatre parts égales ! Le ruban donne 1 à 4. Règle le repère du rouge.',
      cutMarkQ: 'Glisse le repère : rouge si $n$ est inférieur ou égal à…',
      cutMarkHow: 'Tu peux aussi taper le nombre.',
      cutMark: (k) =>
        `Avec ${k}, le rouge joue ${k} nombre${k > 1 ? 's' : ''} sur 4 : compte ses parts sur la roue coupée.`,
      cutDone: 'Rouge si $n \\leqslant 2$ : 280 tirages, 138 rouges. Des parts égales, des chances égales.',
      loop: 'La même roue, dans l’éditeur de programmes.',
      loopQ: 'À chaque répétition, quelle est la probabilité que le compteur augmente, en pourcentage ?',
      loopSmall: 'tape le nombre',
      loopNo: (v) => `${v} % ? Le compteur augmente pour 2 nombres sur 4.`,
      loopOk: 'Oui : 2 nombres sur 4, la moitié. Le compteur s’arrête à 352 sur 700.',
      copy: 'Dernière étape du tableur : la roue du kit, comme au brevet.',
    },
    sac: {
      hello: 'Voici la salle de maths. Ce matin, la 3eB a testé le sac du kit : 25 jetons imprimés, dont 9 en or.',
      goalHand: 'Tirer à la main',
      goalPile: 'Le tas de la classe',
      note: 'Mme Ferrand a écrit : le sac doit donner un jeton d’or assez souvent, mais pas trop.',
      handQ: 'Tire un jeton du sac. Il ressort, puis on le remet.',
      handHow: 'Appuie sur le sac : un jeton sort, puis il y retourne.',
      handQ2: 'Sept dorés sur dix tirages : quelle est la fréquence de l’or, en pourcentage ?',
      handSmall: 'tape le nombre',
      handNo: (v) => `${v} % ? Ce serait ${v} dorés sur 100 tirages.`,
      handOk: '70 % ? Il n’y a pourtant que 9 jetons d’or sur 25.',
      pile: 'La 3eB a fait 25 tirages par élève. Mets les fiches en tas.',
      pileQ: 'Porte un paquet de fiches sur le tas de la classe.',
      pileHow: 'Glisse le paquet, ou clique dessus.',
      freqQ: (gold, draws) => `Le tas compte ${gold} dorés sur ${draws} tirages. Fréquence de l’or, en pourcentage ?`,
      freqSmall: 'tape le nombre',
      freqDenom: (gold) => `Le tas a maintenant plusieurs fiches : ses ${gold} dorés ne sont pas sortis en 25 tirages.`,
      freqDecimal: (v) => `${v} est une fréquence ; on la demande en pourcentage.`,
      freqNo: (v) => `${v} %, ce serait ${v} dorés sur 100 tirages.`,
      freqOk: 'Oui. Le tas grandit, la ligne suivante s’écrit.',
      alone: 'Les trois derniers paquets : leurs lignes s’écrivent toutes seules.',
      settled: 'Les fiches vont de 16 % à 56 %. Le tas, lui, bouge de moins en moins.',
      dire1Q: 'Pourquoi le tas bouge-t-il de moins en moins ?',
      named1: 'Oui. Un tirage de plus déplace à peine une fréquence de 600 tirages.',
      dire2Q: 'Vers quel pourcentage la fréquence de l’or va-t-elle se poser ?',
      named2: 'Oui ! Tire le levier du tableur : 10 000 tirages du même sac.',
      leverQ: 'Tire le levier du tableur.',
      leverHow: 'Appuie sur le levier rouge.',
      leverDone: '3 594 dorés sur 10 000 : 35,94 %. La fréquence se stabilise autour de la probabilité, 36 %.',
      predict: 'Un autre sac du kit. Plante ton drapeau là où la fréquence va se poser.',
      flagQ: (b) =>
        `${b.tokens} jetons, dont ${b.k} ${b.color === 'bleu' ? 'bleus' : `${b.color}s`}. Où la fréquence du ${b.color} va-t-elle se poser, en pourcentage ?`,
      flagHow: 'Glisse le drapeau sur la dernière ligne, ou tape le nombre.',
      predNo: (v, color) => `La fréquence du ${color} se pose loin de ton drapeau, ${v} %. Un autre sac arrive.`,
      predOk: 'Les lignes se posent sur ton drapeau : bien vu !',
      whyQ: 'Pourquoi là ?',
      reverse: 'Un sac de 25 jetons est scellé. Le tableur dit seulement : sur 10 000 tirages, violet 1 207 fois.',
      reverseQ: 'Combien de jetons violets dans le sac scellé ? Touche les jetons de son jumeau pour les peindre.',
      reverseHow: 'Puis porte le sac ouvert sur les jetons.',
      revLow: 'Ton sac se pose plus bas que le sac scellé.',
      revHigh: 'Ton sac se pose plus haut que le sac scellé.',
      revEmpty: 'Peins d’abord au moins un jeton.',
      revOk: 'Les deux sacs se posent ensemble, vers 12 % : 3 jetons violets sur 25.',
      dome: 'Sacha a imprimé un pion en dôme. Bastien : « Deux façons de tomber, donc 50 % chacune. »',
      domeQ: 'Lance le pion une fois.',
      domeHow: 'Touche le pion.',
      domeSheet: 'Voici la feuille de la classe : 28 élèves, 50 lancers chacun. Mets-la en tas.',
      domeWhyQ: 'Que dis-tu à Bastien ?',
      domeOk:
        'Oui. On ne peut pas compter ses issues : la fréquence de 1 400 lancers estime la probabilité, environ 32 %.',
      label: 'Bastien a écrit sur l’étiquette du sac : probabilité de l’or, 70 %. Testé : 10 tirages, 7 dorés.',
      labelQ: 'Qu’en penses-tu ?',
      labelFix: 'Corrige l’étiquette : glisse la ligne du tableur sur elle.',
      labelHow: 'Glisse la dernière ligne sur l’étiquette du sac.',
      labelOk: 'L’étiquette dit maintenant : environ 36 %, sur 10 000 tirages.',
      copy: 'Dernière étape du sac : la 3eA, comme au brevet.',
    },
    des: {
      hello:
        'Retour au fablab. L’imprimante finit des dés, et Sacha a construit un secoueur qui les lance à notre place.',
      goalBlue: 'Ce qu’un dé équilibré donne',
      goalRed: 'Le dé rouge',
      first: 'Chaque dé passe 300 fois au secoueur. Charge le dé bleu.',
      loadQ: (c) => `Glisse le dé ${c} dans la fente du secoueur.`,
      loadHow: 'Glisse le dé, ou clique dessus.',
      startQ: 'Lance le secoueur.',
      startBtn: 'Lancer ▶',
      bandQ: (thr) =>
        `Si le dé est équilibré, combien de fois chaque face devait-elle sortir sur ${thr} lancers, environ ?`,
      bandHow: 'Tape le nombre, ou glisse la bande rouge.',
      band6: '6, c’est le nombre de faces : la bande passe sous toutes les billes.',
      band294: '300 moins 6 : la bande sort des tubes.',
      bandNo: (v) => `Avec ${v}, la bande ne passe pas au milieu des six tubes.`,
      bandOk: 'Tous les tubes finissent près de la bande, aucun pile dessus.',
      trayQ: 'Range le dé bleu dans un bac.',
      trayHow: 'Glisse le dé sur un bac.',
      blueRedo: 'Ses six tubes sont tous entre 46 et 55 : des écarts de quelques lancers, le hasard en fait autant.',
      blueOk: 'Le dé bleu part dans le kit.',
      red: 'Le dé rouge, maintenant. Même dé, mêmes lancers : la bande reste à 50.',
      redKit: 'Le 6 est sorti 88 fois sur 300 : presque deux fois plus que la bande.',
      redCut:
        'L’imprimante coupe le dé en deux : un creux sous la face 6. Elle est plus légère, elle finit plus souvent en haut.',
      model:
        'Pour un dé, notre modèle, c’est « chaque face a 1 chance sur 6 ». On le garde si les fréquences en restent proches.',
      doubt: 'On le met en doute si l’écart est grand sur beaucoup de lancers.',
      dire: 'Reviens sur le dé bleu.',
      dire1Q: 'Le dé bleu : aucune face n’est sortie exactement 50 fois.',
      named1: 'Oui. Un modèle annonce des chances : de petits écarts, c’est le hasard.',
      dire2Q: 'Comment as-tu trouvé 50 ?',
      named2: 'Oui ! L’effectif attendu, c’est la probabilité multipliée par les lancers.',
      predict: 'Le dé vert va être lancé 1 380 fois.',
      estQ: 'À l’œil, sans calculer : chacune de ses six faces sortira-t-elle plus ou moins de 100 fois ?',
      predQ: (c) =>
        `Le dé ${c.color}, ${c.faces} faces, lancé ${n(c.throws)} fois. Règle la bande : chaque face attendue combien de fois ?`,
      predBtn: 'Lancer ▶',
      predNo: (faces) => `Tes ${faces} tubes finissent tous loin de ta bande. Un autre dé arrive.`,
      predOk: 'Les tubes finissent tout autour de ta bande : bien vu !',
      whyQ: 'Pourquoi ?',
      kitQ: 'Range le dé dans son bac.',
      red3: 'Un dé à 10 faces dont les faces 1, 2 et 3 sont rouges. Le secoueur réunit les trois tubes rouges en un seul.',
      red3Q: 'Il sera lancé 1 100 fois. Combien de faces rouges attendues ?',
      red3Small: 'tape le nombre',
      red3One: '110, c’est ce qu’on attend pour une seule face ; le tube rouge en réunit trois.',
      red3No: (v) => `Avec ${v}, la bande ne suit pas le tube rouge.`,
      red3Ok: '337 rouges pour 330 attendus : un petit écart.',
      asked: 'Mme Ferrand veut que chaque face d’un dé soit attendue environ 70 fois.',
      askedQ: 'Combien de lancers faut-il ?',
      askedSmall: 'tape le nombre de lancers',
      askedHigh: 'Tes tubes finissent tous au-dessus de la bande : trop de lancers.',
      askedLow: 'Tes tubes finissent tous sous la bande : pas assez de lancers.',
      askedOk: 'Oui : 70 fois 6, cela fait 420 lancers. Les tubes finissent autour de la bande.',
      yellow: 'Bastien a lancé le dé jaune 30 fois. « Le 6 est sorti 9 fois au lieu de 5 : je le réimprime ? »',
      yellowQ: 'Que lui réponds-tu ?',
      yellowOk: 'Oui. Lançons-le 900 fois.',
      yellowMore: '900 lancers : tous les tubes autour de 150. Le dé jaune part dans le kit.',
      note: 'Bastien a laissé une note sur le dé bleu : « Le 5 est sorti 55 fois au lieu de 50 : à réimprimer. »',
      noteQ: 'Qu’a fait Bastien ?',
      noteFix: 'Remets le dé bleu dans le bac du kit.',
      noteOk: 'Le dé bleu retourne dans le kit.',
      copy: 'Dernière étape des dés : un dé à 8 faces, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
