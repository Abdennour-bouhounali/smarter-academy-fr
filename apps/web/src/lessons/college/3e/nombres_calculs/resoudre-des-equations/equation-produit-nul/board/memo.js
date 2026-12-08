/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the other openings, the exit ticket and the extension have their own.
 * Each opening CARRIES its figure (a plane figure, drawn by the practice space's StatementFigure — `MemoFigures.jsx`).
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, FIGURES, ISLAND, SCRIPT, factorTex } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { bache: T, panneau: P, carre: C } = BOARD;

/** The two openings the board does not play — with their own numbers. */
export const MEMO_BOARD = {
  /**
   * a square tile of side x with the area of a 9 by 25 rectangle: x² = 225, then (x − 15)(x + 15) = 0 — a number the
   * island (its x² − 36, x² − 49, x² − 64, x² − 100) and the bank do not use (`board.test.js`)
   */
  dalle: { w: 9, h: 25, drawn: 12 },
  /** a number whose square is its triple: x² = 3x */
  nombre: { k: 3, drawn: 2 },
};
const { dalle: D, nombre: N } = MEMO_BOARD;
/** The side of the tile: the square root of the rectangle's area (a whole number). */
const D_SIDE = Math.sqrt(D.w * D.h);

/** A square of side x (drawn for `s`) beside a rectangle w by h — side labels only, the points hidden. */
const squareAndRectangle = (s, w, h, labels, aria) => ({
  points: {
    A: [0, 0],
    B: [s, 0],
    C: [s, s],
    D: [0, s],
    E: [s + 2, 0],
    F: [s + 2 + w, 0],
    G: [s + 2 + w, h],
    H: [s + 2, h],
  },
  segments: [
    { from: 'A', to: 'B', label: 'x' },
    ['B', 'C'],
    ['C', 'D'],
    ['D', 'A'],
    { from: 'E', to: 'F', label: labels[0] },
    { from: 'F', to: 'G', label: labels[1] },
    ['G', 'H'],
    ['H', 'E'],
  ],
  polygons: [
    { points: ['A', 'B', 'C', 'D'], tone: 'indigo' },
    { points: ['E', 'F', 'G', 'H'], tone: 'emerald' },
  ],
  hidden: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  ariaLabel: aria,
});

/**
 * The board's opening, the island's own ball (`script.js › ISLAND`): the ground, the ball and its height h — no
 * instant, no root drawn.
 */
const ballFigure = {
  points: { O: [0, 0], S: [8, 0], Q: [3, 0], P: [3, 4] },
  segments: [
    { from: 'O', to: 'S', label: 'sol' },
    { from: 'Q', to: 'P', label: 'h', tone: 'indigo' },
  ],
  circles: [{ center: 'P', radius: 0.4, tone: 'rose' }],
  rightAngles: [['S', 'Q', 'P']],
  hidden: ['O', 'S', 'Q', 'P'],
  ariaLabel: 'Une balle au-dessus du sol, à la hauteur h',
};
const OPENINGS = [
  {
    id: 'balle',
    kind: 'figure',
    board: true,
    title: OPEN_STEP.title,
    figure: ballFigure,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation de la leçon au tableau, celle du monde de l’élève : la hauteur est un produit, et la balle est au sol quand ce produit vaut 0.',
    expect: `Beaucoup ne voient que le lancer, $t = ${FACTS.situation.roots[0]}$, ou développent sans conclure. Le facteur $${ISLAND.top} - t$ donne le retour au sol : $t = ${FACTS.situation.roots[0]}$ ou $t = ${FACTS.situation.roots[1]}$. Pour $t = 1$, la balle est à ${FACTS.situation.top} m.`,
  },
  {
    id: 'bache',
    kind: 'figure',
    board: false,
    title: 'Une bâche qui s’aplatit',
    figure: FIGURES.bache,
    story: `Une bâche rectangulaire mesure $(${factorTex(T.f1)})$ m sur $(${factorTex(T.f2)})$ m.`,
    ask: 'Pour quelles valeurs de $x$ son aire vaut-elle 0 ?',
    why: 'C’est la première station de la leçon au tableau : l’aire est un produit de deux facteurs, et la bâche s’aplatit dès qu’UN côté vaut 0.',
    expect: `Beaucoup croient que les deux côtés doivent valoir 0 en même temps, ou essaient $x = 0$. Les valeurs sont ${FACTS.bache.roots.join(' et ')}.`,
  },
  {
    id: 'dalle',
    kind: 'figure',
    board: false,
    title: 'Une dalle et un rectangle',
    figure: squareAndRectangle(
      D.drawn,
      D.w,
      D.h,
      [`${D.w}`, `${D.h}`],
      `Une dalle carrée de côté x et un rectangle de ${D.w} sur ${D.h}`,
    ),
    story: `Une dalle carrée de côté $x$ cm a la même aire qu’un rectangle de ${D.w} cm sur ${D.h} cm.`,
    ask: 'Quel est le côté de la dalle ? Quelles sont les solutions de l’équation ?',
    why: `$x^2 = ${D.w * D.h}$ s’écrit $x^2 - ${D.w * D.h} = 0$, une différence de deux carrés : $(x - ${D_SIDE})(x + ${D_SIDE}) = 0$, donc $x = ${D_SIDE}$ ou $x = -${D_SIDE}$. La dalle a un côté de ${D_SIDE} cm.`,
    expect: `Beaucoup trouvent ${D_SIDE} et oublient $-${D_SIDE}$, ou répondent que $-${D_SIDE}$ est le côté : distinguez la solution de l’équation et la longueur.`,
  },
  {
    id: 'nombre',
    kind: 'figure',
    board: false,
    title: 'Un carré égal à un triple',
    figure: squareAndRectangle(
      N.drawn,
      N.k,
      N.drawn,
      [`${N.k}`, 'x'],
      `Un carré de côté x et un rectangle de côtés ${N.k} et x`,
    ),
    story: `Je pense à un nombre. Son carré est égal à son triple.`,
    ask: 'Quel est ce nombre ? Y en a-t-il un seul ?',
    why: `$x^2 = ${N.k}x$ s’écrit $x(x - ${N.k}) = 0$ : le nombre est 0 ou ${N.k}.`,
    expect: `Presque tous trouvent ${N.k}, de tête ; 0 n’apparaît que si l’on écrit le produit égal à 0.`,
  },
];

export const MEMO = frAll({
  title: 'Résoudre une équation produit nul',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève sait qu’un produit est nul si et seulement si l’un au moins de ses facteurs est nul, résout une équation $(ax + b)(cx + d) = 0$ et s’y ramène en factorisant, par un facteur commun ou par $a^2 - b^2$.',
    idea: 'Un seul facteur nul suffit à annuler tout le produit. Chaque facteur donne une petite équation du premier degré. Une équation qui n’est pas un produit nul se ramène à un : tout dans un membre, 0 dans l’autre, puis on factorise.',
    trap: 'Croire que les deux facteurs doivent valoir 0, lire la solution sur le facteur sans changer le signe, appliquer la règle à un produit égal à 6, ou diviser par $x$ et perdre la solution 0.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Pour quelles valeurs de $x$ une bâche de $(${factorTex(T.f1)})$ m sur $(${factorTex(T.f2)})$ m s’aplatit-elle ?`,
      `Pourquoi $${factorTex(P.f1)} = 0$ ne donne-t-il pas $x = 6$ ?`,
      `Pourquoi diviser $x^2 = ${C.k}x$ par $x$ fait-il perdre une solution ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Dit et utilise qu’un produit est nul quand l’un au moins de ses facteurs est nul.',
      see: `Pour la bâche : « $x - 4 = 0$ ou $9 - x = 0$ », donc $x = 4$ ou $x = 9$.`,
      check: { f1: T.f1, f2: T.f2, roots: FACTS.bache.roots },
    },
    {
      can: 'Résout une équation $(ax + b)(cx + d) = 0$ en écrivant les deux petites équations.',
      see: 'Pour $(2x - 6)(10 - x) = 0$ : $2x = 6$ donne $x = 3$, et $x = 10$.',
      check: { f1: P.f1, f2: P.f2, roots: FACTS.panneau.roots },
    },
    {
      can: 'Met tout dans un membre et factorise avant d’appliquer la règle, sans jamais diviser par $x$.',
      see: `$x^2 = ${C.k}x$ devient $x(x - ${C.k}) = 0$, donc $x = 0$ ou $x = ${C.k}$.`,
      check: { f1: [1, 0], f2: [1, -C.k], roots: FACTS.carre.roots },
    },
  ],
  stands:
    'Résoudre une équation du premier degré (la leçon précédente), factoriser par un facteur commun et par la différence de deux carrés (unité « Développer et factoriser »). La règle du produit nul est nouvelle.',
  // ── several opening situations, each drawn ──
  openings: OPENINGS,
  // ── the hour, as the class session runs it: launch → explore → summarize ──
  phases: [
    {
      moment: 'start',
      name: 'Test de début',
      min: 7,
      aim: 'Où en est la classe avant la leçon ?',
      teacher: 'Vous donnez la souris à l’élève dont c’est le tour, sans corriger encore.',
      class: 'Chacun répond sous son nom ; les équipes cumulent leurs points.',
      watch: 'Résoudre $x + 7 = 0$ : si la moitié de la classe répond 7, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'Factoriser $x^2 - 25$ : reconnaître deux carrés.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe cherche les valeurs qui aplatissent un rectangle, puis résout chaque facteur, puis se ramène à un produit ; chaque règle reçoit ensuite son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, faites calculer l’aire pour une valeur proposée.',
      class:
        'Les élèves proposent des valeurs, calculent les deux côtés et l’aire, puis voient la vérification ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui cherche une valeur annulant les DEUX côtés : demandez-lui l’aire pour $x = 4$.',
    },
    {
      moment: 'end',
      name: 'Test de fin',
      min: 8,
      aim: 'Qu’a changé la séance ?',
      teacher: 'Vous comparez « au début » et « maintenant », et nommez ceux qui ont progressé.',
      class: 'Les élèves répondent aux questions de la nouvelle leçon.',
      watch: 'Le savoir-faire resté fragile devient le travail du lendemain.',
    },
  ],
  // ── what students will likely say or do, and the question for each ──
  anticipated: [
    {
      kind: 'right',
      says: '« Pour $x = 4$, un côté vaut 0, alors l’aire vaut 0 ».',
      assess: 'Que vaut l’autre côté pour $x = 4$ ? Cela change-t-il l’aire ?',
      advance: 'Trouve toutes les valeurs : y en a-t-il une autre ?',
    },
    {
      kind: 'right',
      says: `« $x^2 - ${C.k}x$, c’est $x(x - ${C.k})$ : 0 ou ${C.k} ».`,
      assess: 'Comment vérifies-tu que 0 est bien une solution ?',
      advance: 'Résous de même $x^2 = -2x$.',
    },
    {
      kind: 'miss',
      says: '« Il faut que les deux côtés valent 0 en même temps ».',
      assess: 'Pour $x = 4$, que vaut l’aire de la bâche ?',
      advance: 'Calcule $0 \\times 5$, puis $5 \\times 0$.',
    },
    {
      kind: 'miss',
      says: `« $2x - 6 = 0$, donc $x = 6$ ».`,
      assess: `Que vaut $2x - 6$ pour $x = 6$ ?`,
      advance: 'Résous la petite équation en deux étapes, comme à la leçon précédente.',
    },
    {
      kind: 'miss',
      says: '« $(x - 2)(x + 5) = 0$, les solutions sont $-2$ et 5 ».',
      assess: 'Que vaut $x + 5$ pour $x = 5$ ?',
      advance: 'Écris chaque petite équation, puis résous-la.',
    },
    {
      kind: 'miss',
      says: `« $x^2 = ${C.k}x$, je divise par $x$ : $x = ${C.k}$ ».`,
      assess: `L’égalité est-elle vraie pour $x = 0$ ?`,
      advance: 'Mets tout dans un membre, puis cherche un facteur commun.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis la bâche : les valeurs ${FACTS.bache.roots.join(' et ')} l’aplatissent, une seule suffit à chaque fois.`,
    'Puis le panneau : chaque facteur donne sa petite équation, et $2x - 6 = 0$ se résout.',
    `Enfin le carré et le rectangle : $x^2 = ${C.k}x$ devient un produit nul, et la solution 0 apparaît.`,
  ],
  connect:
    'Les trois règles s’enchaînent : un produit est nul dès qu’un facteur l’est ; chaque facteur donne une petite équation ; et toute équation qui se factorise après avoir tout mis dans un membre devient un produit nul.',
  // ── what is written, the short check, support and extension ──
  written: [
    'Un produit est nul si et seulement si l’un au moins de ses facteurs est nul : $A \\times B = 0$ quand $A = 0$ ou $B = 0$.',
    'Pour résoudre $(ax + b)(cx + d) = 0$, on résout $ax + b = 0$ et $cx + d = 0$ : $(2x - 6)(10 - x) = 0$ a pour solutions 3 et 10.',
    'Sinon, on met tout dans un membre, 0 dans l’autre, puis on factorise : $x^2 = 4x$ devient $x(x - 4) = 0$, de solutions 0 et 4.',
  ],
  exit: [
    {
      q: 'Résous $(x - 8)(x + 3) = 0$.',
      a: '$x - 8 = 0$ ou $x + 3 = 0$ : les solutions sont 8 et $-3$.',
      check: { f1: [1, -8], f2: [1, 3], roots: [-3, 8] },
    },
    {
      q: 'Résous $(4x - 12)(x + 7) = 0$.',
      a: '$4x = 12$ donne $x = 3$ ; $x + 7 = 0$ donne $x = -7$.',
      check: { f1: [4, -12], f2: [1, 7], roots: [-7, 3] },
    },
    {
      q: 'Résous $x^2 = 13x$.',
      a: '$x^2 - 13x = 0$, soit $x(x - 13) = 0$ : les solutions sont 0 et 13.',
      check: { f1: [1, 0], f2: [1, -13], roots: [0, 13] },
    },
  ],
  support: [
    'Calculer d’abord un produit pour des valeurs données (un facteur nul, puis aucun), avant de chercher les valeurs.',
    'Écrire les deux petites équations l’une sous l’autre, et résoudre chacune comme à la leçon précédente.',
    'Pour se ramener à un produit nul, souligner le facteur commun ou les deux carrés avant d’écrire le produit.',
  ],
  extend: [
    'Combien de solutions a l’équation $(x - 1)(x - 2)(x - 3) = 0$ ?',
    'Écris une équation produit nul dont les solutions sont $-4$ et 5.',
    'Combien de solutions a l’équation $x^2 = x$ ?',
  ],
  extendCheck: { threeFactors: 3, ownRoots: [-4, 5], squareIsItself: 2 },
  next: 'La séance suivante : « Résoudre l’équation $x^2 = a$ » — combien de nombres ont un carré donné.',
});
