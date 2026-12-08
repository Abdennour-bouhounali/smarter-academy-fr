/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the openings and the exit ticket have their own.
 * Each opening CARRIES its figure (`figure`, a line chart, drawn by the practice space's StatementFigure through
 * `MemoFigures.jsx`): the memo's drawings of the divisor isles (bridge, teams, shelves, tiles) are about planks.
 */
import { BOARD, FACTS, OPENING, SCRIPT, batteryChart, curve } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { drone: D, tableau: TB, image: IM, antecedents: AN, sens: SE } = BOARD;

/** The openings' own curves: points joined, read on the grid. */
export const OPEN = {
  /** a bath: it fills for 10 minutes, waits 5, empties in 10; water height in cm */
  bain: [
    [0, 0],
    [5, 20],
    [10, 40],
    [15, 40],
    [25, 0],
  ],
  /** Inès's bike ride: distance in km after x hours, a pause between 2 h and 3 h */
  velo: [
    [0, 0],
    [1, 15],
    [2, 30],
    [3, 30],
    [4, 45],
  ],
};

const OPENINGS = [
  // the board's opening: its `situation` step, the student's own phone battery (`script.js › OPENING`), its hour unknown
  {
    id: 'batterie',
    kind: 'chart',
    board: true,
    title: OPEN_STEP.title,
    figure: batteryChart(OPENING.shown),
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle de la galerie de l’élève : chaque calcul place un point, puis la courbe se lit.',
    expect: `La plupart calculent $f(${OPENING.x}) = ${OPENING.y}$ ; certains oublient la parenthèse et trouvent $5 \\times ${OPENING.x} \\times 8 = ${5 * OPENING.x * 8}$.`,
  },
  {
    id: 'drone',
    kind: 'chart',
    board: false,
    title: 'Le drone du concert',
    figure: curve(TB.known),
    story: `Un drone filme un concert. Son altitude, en mètres, au bout de $x$ minutes est $${D.name}(x) = ${D.k}x(${D.top} - x)$. Les premiers points sont placés.`,
    ask: 'Où sera le point suivant ? Quand le drone redescendra-t-il à la même altitude ?',
    why: 'La première question du tableau : chaque calcul place un point, puis la courbe se lit dans les deux sens.',
    expect: `La plupart calculent $${D.name}(${TB.x}) = ${FACTS.d3}$ ; certains oublient la parenthèse et trouvent $${D.k * TB.x * D.top}$. Pour la descente, ils remarquent que la courbe est symétrique.`,
  },
  {
    id: 'bain',
    kind: 'chart',
    board: false,
    title: 'Le bain qui se remplit',
    figure: {
      kind: 'chart',
      type: 'line',
      ariaLabel: 'Courbe de la hauteur d’eau d’une baignoire, en centimètres, en fonction du temps, en minutes.',
      xTitle: 'temps (min)',
      yTitle: 'hauteur d’eau (cm)',
      x: { min: 0, max: 25, step: 5 },
      y: { max: 50, step: 10, minor: 2 },
      points: OPEN.bain,
    },
    story:
      'On remplit une baignoire, on attend un peu, puis on la vide. La courbe donne la hauteur d’eau, en centimètres, au fil des minutes.',
    ask: 'Quelle hauteur au bout de $5$ minutes ? À quels moments l’eau est-elle à $30$ cm ?',
    why: 'Une courbe sans expression : on ne peut que lire. La hauteur $30$ cm est atteinte deux fois, en remplissant et en vidant.',
    expect:
      'Ils lisent $20$ cm ; pour $30$ cm, beaucoup donnent un seul moment, $7{,}5$ minutes, et oublient la vidange, à $17{,}5$ minutes.',
  },
  {
    id: 'velo',
    kind: 'chart',
    board: false,
    title: 'La balade à vélo',
    figure: {
      kind: 'chart',
      type: 'line',
      ariaLabel: 'Courbe de la distance parcourue à vélo, en kilomètres, en fonction du temps, en heures.',
      xTitle: 'temps (h)',
      yTitle: 'distance (km)',
      x: { min: 0, max: 4, step: 1 },
      y: { max: 50, step: 10, minor: 2 },
      points: OPEN.velo,
    },
    story: 'Inès fait une balade à vélo. La courbe donne la distance parcourue, en kilomètres, au bout de $x$ heures.',
    ask: 'Quelle distance au bout de $2$ heures ? À quel moment a-t-elle parcouru $30$ km ?',
    why: 'Le palier entre $2$ h et $3$ h est une pause : $30$ a une infinité d’antécédents, tous les instants de la pause.',
    expect: 'Ils répondent $30$ km, puis « $2$ heures » ; la question de la pause les fait revenir sur le palier.',
  },
];

export const MEMO = {
  title: 'Lire une fonction dans un tableau ou sur une courbe',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève construit un tableau de valeurs et place ses points, lit sur une courbe ou dans un tableau l’image d’un nombre et les antécédents d’un nombre, et dit sa lecture avec les unités de la situation.',
    idea: 'Chaque colonne du tableau, $(x\\,;\\,f(x))$, est un point de la courbe. Pour une image, on part de l’axe horizontal et on monte jusqu’à la courbe ; pour des antécédents, on part de l’axe vertical et on cherche tous les points de la courbe à cette hauteur.',
    trap: 'Oublier la parenthèse en calculant $4x(9 - x)$, lire sur le mauvais axe, ne donner qu’un antécédent quand il y en a deux, échanger les unités des deux axes.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Avec $${D.name}(x) = ${D.k}x(${D.top} - x)$, quel point place la colonne $x = ${TB.x}$ ?`,
      `Sur la courbe du drone, quelle altitude au bout de $${IM.x}$ minutes ? À quelles minutes est-il à $${AN.y}$ m ?`,
      `Comment dire $${D.name}(${SE.x}) = ${FACTS.values[SE.x]}$ au réalisateur, avec les unités ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Construit un tableau de valeurs à partir de l’expression, puis place les points.',
      see: `Il écrit $${D.name}(${TB.x}) = ${D.k} \\times ${TB.x} \\times ${D.top - TB.x} = ${FACTS.d3}$ et place le point $(${TB.x}\\,;\\,${FACTS.d3})$.`,
      check: { x: TB.x, y: FACTS.d3 },
    },
    {
      can: 'Lit l’image d’un nombre sur une courbe ou dans un tableau.',
      see: `Il part de $${IM.x}$ sur l’axe horizontal, monte jusqu’à la courbe et lit $${FACTS.read}$.`,
      check: { x: IM.x, y: FACTS.read },
    },
    {
      can: 'Lit tous les antécédents d’un nombre sur une courbe ou dans un tableau.',
      see: `Pour $${AN.y}$, il trace la ligne à cette hauteur et donne $${FACTS.antecedents[0]}$ et $${FACTS.antecedents[1]}$.`,
      check: { y: AN.y, xs: FACTS.antecedents },
    },
    {
      can: 'Dit une lecture dans la situation, avec les unités des deux axes.',
      see: `« Au bout de ${FACTS.labels.x}, le drone vole à ${FACTS.labels.y}. »`,
      check: { x: SE.x, y: FACTS.values[SE.x] },
    },
  ],
  stands:
    'La notation $f(x)$ et les mots image et antécédent (leçon précédente), le calcul d’une expression pour une valeur de la lettre (5e), le repère du plan (5e) et la lecture d’un graphique dans les deux sens (4e). Le vocabulaire des fonctions posé sur un tableau et sur une courbe est nouveau.',
  // ── several opening situations, each drawn ──
  openings: OPENINGS,
  // ── the hour, as the class session runs it: launch → explore → summarize ──
  phases: [
    {
      moment: 'start',
      name: 'Test de début',
      min: 7,
      aim: 'Où en est la classe avant la leçon ?',
      teacher: 'Vous donnez la souris à l’élève dont c’est le tour, sans corriger encore.',
      class: 'Chacun répond sous son nom ; les équipes cumulent leurs points.',
      watch:
        'Les coordonnées d’un point : si la moitié de la classe échange abscisse et ordonnée, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Dans $f(3) = 8$, le nombre qui entre et celui qui sort.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe calcule et lit sur la courbe du drone, le tableau vérifie, puis chaque règle reçoit son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; faites montrer la lecture du doigt sur la courbe projetée.',
      class:
        'Les élèves calculent un point, lisent une altitude puis des minutes, et disent la lecture en phrase ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui s’arrête au premier antécédent : demandez-lui de suivre la ligne jusqu’au bout.',
    },
    {
      moment: 'end',
      name: 'Test de fin',
      min: 8,
      aim: 'Qu’a changé la séance ?',
      teacher: 'Vous comparez « au début » et « maintenant », et nommez ceux qui ont progressé.',
      class: 'Les élèves répondent aux questions de la nouvelle leçon.',
      watch: 'Le savoir-faire resté fragile devient le travail du lendemain.',
    },
  ],
  // ── what students will likely say or do, and the question for each ──
  anticipated: [
    {
      kind: 'right',
      says: `« $${D.name}(${TB.x}) = ${D.k} \\times ${TB.x} \\times ${D.top - TB.x} = ${FACTS.d3}$, je place le point $(${TB.x}\\,;\\,${FACTS.d3})$ ».`,
      assess: 'Quel nombre lis-tu sur l’axe horizontal ? Lequel sur l’axe vertical ?',
      advance: `Sans calculer, que vaut $${D.name}(${D.top - TB.x})$ ? Pourquoi ?`,
    },
    {
      kind: 'right',
      says: `« Le drone est à $${AN.y}$ m au bout de $${FACTS.antecedents[0]}$ minutes et de $${FACTS.antecedents[1]}$ minutes ».`,
      assess: 'Comment es-tu sûr qu’il n’y en a pas d’autre ?',
      advance: 'Quelle altitude n’a qu’un seul antécédent ? Laquelle n’en a aucun ?',
    },
    {
      kind: 'miss',
      says: `« $${D.name}(${TB.x}) = ${D.k} \\times ${TB.x} \\times ${D.top} = ${D.k * TB.x * D.top}$ ».`,
      assess: `Que devient la parenthèse $(${D.top} - x)$ quand $x$ vaut $${TB.x}$ ?`,
      advance: 'Écris d’abord la parenthèse, puis multiplie.',
    },
    {
      kind: 'miss',
      says: `« Au bout de $${IM.x}$ minutes, le drone est à $${IM.x * 10}$ m ».`,
      assess: `Sur quel axe as-tu lu $${IM.x}$ ? Où se trouve la courbe au-dessus ?`,
      advance: 'Montre du doigt le chemin : l’axe horizontal, la courbe, l’axe vertical.',
    },
    {
      kind: 'miss',
      says: `« Le drone est à $${AN.y}$ m au bout de $${FACTS.antecedents[0]}$ minutes ».`,
      assess: 'Le drone redescend-il ? Passe-t-il encore à cette altitude ?',
      advance: 'Suis la ligne horizontale jusqu’au bout du graphique.',
    },
    {
      kind: 'miss',
      says: `« Au bout de $${FACTS.values[SE.x]}$ minutes, le drone vole à $${SE.x}$ m ».`,
      assess: `Le vol dure-t-il $${FACTS.values[SE.x]}$ minutes ?`,
      advance: 'Pour chaque nombre, dis sur quel axe il est, puis son unité.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis les valeurs minute par minute : $${D.name}(${TB.x}) = ${FACTS.d3}$, un point de plus sur la courbe.`,
    'Puis les points suivants : la courbe redescend comme elle est montée.',
    `Puis la lecture d’une altitude : $${D.name}(${IM.x}) = ${FACTS.read}$, de l’axe horizontal à la courbe.`,
    `Puis les minutes à $${AN.y}$ m : deux antécédents, $${FACTS.antecedents[0]}$ et $${FACTS.antecedents[1]}$.`,
    `Enfin la phrase pour le réalisateur : au bout de ${FACTS.labels.x}, le drone vole à ${FACTS.labels.y}.`,
  ],
  connect:
    'Le tableau, la courbe et l’expression disent la même fonction. Le calcul donne une valeur exacte ; la courbe donne d’un coup d’œil toutes les images et tous les antécédents, mais une lecture reste approchée. Lire une image et lire des antécédents, c’est parcourir le même chemin dans les deux sens.',
  // ── what is written, the short check, support and extension ──
  written: [
    `Pour un tableau de valeurs, on calcule l’image de chaque nombre ; chaque colonne $(x\\,;\\,f(x))$ est un point de la courbe : $${D.name}(${TB.x}) = ${FACTS.d3}$ donne le point $(${TB.x}\\,;\\,${FACTS.d3})$.`,
    `Pour lire l’image d’un nombre, on part de ce nombre sur l’axe horizontal, on va jusqu’à la courbe et on lit la hauteur : $${D.name}(${IM.x}) = ${FACTS.read}$.`,
    `Pour lire les antécédents d’un nombre, on part de ce nombre sur l’axe vertical et on cherche tous les points de la courbe à cette hauteur : $${AN.y}$ a deux antécédents, $${FACTS.antecedents[0]}$ et $${FACTS.antecedents[1]}$.`,
    `Une lecture se dit avec les unités des deux axes : au bout de ${FACTS.labels.x}, le drone vole à ${FACTS.labels.y}.`,
  ],
  exit: [
    {
      q: 'Soit $f(x) = 3x(5 - x)$. Complète le tableau de valeurs pour $x = 1$ et $x = 2$.',
      a: '$f(1) = 3 \\times 1 \\times 4 = 12$ et $f(2) = 3 \\times 2 \\times 3 = 18$.',
      check: {
        k: 3,
        top: 5,
        values: [
          [1, 12],
          [2, 18],
        ],
      },
    },
    {
      q: 'Sur la courbe du drone, lis l’image de $8$.',
      a: `$${D.name}(8) = ${FACTS.values[8]}$ : au bout de $8$ minutes, le drone vole à $${FACTS.values[8]}$ m.`,
      check: { x: 8, y: FACTS.values[8] },
    },
    {
      q: `Sur la courbe du drone, lis les antécédents de $${FACTS.values[2]}$.`,
      a: `$2$ et $7$ : le drone est à $${FACTS.values[2]}$ m au bout de $2$ minutes et de $7$ minutes.`,
      check: { y: FACTS.values[2], xs: [2, 7] },
    },
  ],
  support: [
    'Pour une image : une règle posée verticalement sur le nombre, jusqu’à la courbe, puis horizontalement jusqu’à l’axe.',
    'Pour des antécédents : une règle posée horizontalement à la hauteur donnée, un doigt sur chaque point où elle coupe la courbe.',
    'Le tableau de valeurs écrit en deux lignes, $x$ en haut et $f(x)$ en bas, une colonne par calcul.',
  ],
  extend: [
    'La courbe du tableau plafonne à $80$ m entre $4$ et $5$ minutes. Calcule l’altitude au bout de $4$ minutes et demie : la courbe dit-elle tout ?',
    'Combien d’antécédents ont $80$, $81$ et $90$ ?',
    'Pour filmer la scène, le drone doit voler au-dessus de $50$ m. À quelles minutes entières est-ce le cas ?',
  ],
  extendCheck: { highest: 81, at: 4.5, counts: { 80: 2, 81: 1, 90: 0 }, above50: [2, 3, 4, 5, 6, 7] },
  next: 'La séance suivante : « Trouver un antécédent par le calcul ».',
};
