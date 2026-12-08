/**
 * « La fiche du professeur » WRITTEN for this lesson (CLASS_SESSION.md §2quater) — the model and its parts:
 * `features/classSession/lessonMemos.js`. Every number is checked by a test (`board.test.js`). Own wording: nothing is
 * quoted from a textbook. Reached only through the lesson's pack (`lesson.pack.js › board.memo`). The teacher is « vous »;
 * the board's numbers come from `script.js › BOARD`; the other openings, the exit ticket and the extension have their own.
 * Each opening CARRIES its figure (a plane figure, drawn by the practice space's StatementFigure — `MemoFigures.jsx`).
 * An equation is k·x² + c = rhs.
 */
import { frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BOARD, FACTS, FIGURES, ISLAND, SCRIPT, tex } from './script';

/** The board's first step: the student's own situation (`script.js › SCRIPT.steps[0]`), named first in `sequence`. */
const OPEN_STEP = SCRIPT.steps[0];
const OPEN_LINE = `D’abord la situation du monde de l’élève, « ${OPEN_STEP.title} » : ${OPEN_STEP.question.replace(/^./, (c) => c.toLowerCase())}`;

const { jardin: J, nappe: N, dalles: D } = BOARD;

/** The two openings the board does not play — with their own numbers. */
export const MEMO_BOARD = {
  /** a square tile of 0,49 m²: x² = 0,49 */
  carreau: { area: 0.49, drawn: 3 },
  /** a number whose square plus 5 makes 1: x² + 5 = 1 */
  nombre: { c: 5, rhs: 1, drawn: 3 },
};
const { carreau: C, nombre: M } = MEMO_BOARD;

/** A square of side x (drawn for `s`), a caption under it — side label only, the points hidden. */
const square = (s, caption, aria) => ({
  points: { A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] },
  segments: [{ from: 'A', to: 'B', label: 'x' }, ['B', 'C'], ['C', 'D'], ['D', 'A']],
  polygons: [{ points: ['A', 'B', 'C', 'D'], tone: 'emerald' }],
  rightAngles: [['D', 'A', 'B']],
  hidden: ['A', 'B', 'C', 'D'],
  caption,
  ariaLabel: aria,
  // drawn small: the square and its caption stay inside the memo's card
  maxWidth: 220,
});

/** The terrace's side: the positive number whose square is the island's area (the board's situation). */
const OPEN_SIDE = Math.sqrt(ISLAND.terrace);

const OPENINGS = [
  {
    id: 'terrasse',
    kind: 'figure',
    board: true,
    title: OPEN_STEP.title,
    // the board's own figure: the square drawn at a size that answers nothing, its area only
    figure: FIGURES.situation,
    story: OPEN_STEP.text,
    ask: OPEN_STEP.question,
    why: 'C’est la situation par laquelle la leçon au tableau s’ouvre : la longueur du côté est un nombre positif, mais l’équation en a un second, son opposé.',
    expect: `Tous trouvent ${OPEN_SIDE} m, car $${OPEN_SIDE} \\times ${OPEN_SIDE} = ${ISLAND.terrace}$ ; presque personne ne pense à $-${OPEN_SIDE}$, dont le carré vaut aussi $${ISLAND.terrace}$.`,
  },
  {
    id: 'jardin',
    kind: 'figure',
    board: false,
    title: 'Un jardin carré',
    figure: FIGURES.jardin,
    story: `Un jardin carré a une aire de ${J.area} m².`,
    ask: `Combien de nombres ont pour carré ${J.area} ?`,
    why: 'C’est la première station de la leçon au tableau : la longueur du côté est un nombre, mais l’équation en a un second, son opposé.',
    expect: `Presque tous trouvent ${FACTS.jardin.side} ; peu pensent à $-${FACTS.jardin.side}$, puisqu’un côté est positif. Il y a ${FACTS.jardin.count} nombres.`,
  },
  {
    id: 'carreau',
    kind: 'figure',
    board: false,
    title: 'Un petit carreau',
    figure: square(C.drawn, 'Aire : 0,49 m²', 'Un carreau carré de côté x, d’aire 0,49 m²'),
    story: 'Un carreau carré a une aire de 0,49 m².',
    ask: 'Quel est son côté ? Quelles sont les solutions de $x^2 = 0{,}49$ ?',
    why: '$0{,}7^2 = 0{,}49$ et $(-0{,}7)^2 = 0{,}49$ : l’équation a deux solutions, le carreau a un côté de 0,7 m.',
    expect: 'Beaucoup proposent 0,07 ou la moitié, 0,245 : faites calculer le carré de chaque proposition.',
  },
  {
    id: 'nombre',
    kind: 'figure',
    board: false,
    title: 'Un nombre introuvable',
    figure: square(M.drawn, 'Son aire : le carré de x', 'Un carré de côté x, d’aire x²'),
    story: `Je pense à un nombre. J’ajoute ${M.c} à son carré et je trouve ${M.rhs}.`,
    ask: 'Quel est ce nombre ?',
    why: `$x^2 + ${M.c} = ${M.rhs}$ s’écrit $x^2 = ${M.rhs - M.c}$ : un carré n’est jamais négatif, aucun nombre ne convient.`,
    expect: `Beaucoup proposent $-2$, car $2^2 = 4$ : demandez combien vaut $(-2)^2 + ${M.c}$.`,
  },
];

export const MEMO = frAll({
  title: 'Résoudre l’équation x² = a',
  // ── the one page for the desk ──
  glance: {
    goal: 'À la fin de la séance, l’élève sait dire combien de solutions a l’équation $x^2 = a$ selon le signe de $a$, écrit les deux solutions $\\sqrt{a}$ et $-\\sqrt{a}$ quand $a$ est positif, et ramène une équation comme $7x^2 = 112$ à la forme $x^2 = a$.',
    idea: 'Deux nombres opposés ont le même carré, et un carré n’est jamais négatif. Donc $x^2 = a$ a deux solutions si $a > 0$, une seule si $a = 0$, aucune si $a < 0$. On isole d’abord $x^2$, puis on regarde le signe.',
    trap: 'Oublier la solution négative, diviser $a$ par 2 au lieu de chercher sa racine carrée, donner $x^2$ pour $x$, ou chercher une solution à $x^2 = -20$.',
    minutes: [
      { moment: 'start', label: 'Test de début', min: 7 },
      { moment: 'revise', label: 'Les règles revues', min: 5 },
      { moment: 'lesson', label: 'La leçon au tableau', min: 25 },
      { moment: 'end', label: 'Test de fin', min: 8 },
    ],
    three: [
      `Combien de nombres ont pour carré ${J.area} ?`,
      'Pourquoi l’équation $x^2 = -20$ n’a-t-elle aucune solution ?',
      `Que fait-on d’abord pour résoudre $${D.n}x^2 = ${D.total}$ ?`,
    ],
  },
  // ── goal and success criteria: what can be SEEN or HEARD ──
  criteria: [
    {
      can: 'Dit combien de solutions a l’équation $x^2 = a$ en regardant le signe de $a$.',
      see: '« $x^2 = 1{,}44$ : deux ; $x^2 = 0$ : une ; $x^2 = -20$ : aucune ».',
      check: { k: 1, c: 0, rhs: -20, roots: [] },
    },
    {
      can: 'Écrit les deux solutions opposées de $x^2 = a$ quand $a$ est positif.',
      see: `Pour $x^2 = ${tex(N.area)}$ : $x = ${tex(FACTS.nappe.side)}$ ou $x = -${tex(FACTS.nappe.side)}$.`,
      check: { k: 1, c: 0, rhs: N.area, roots: FACTS.nappe.roots },
    },
    {
      can: 'Isole $x^2$ dans un membre avant de chercher les solutions.',
      see: `$${D.n}x^2 = ${D.total}$ devient $x^2 = ${FACTS.dalles.square}$, donc $x = ${FACTS.dalles.roots[1]}$ ou $x = ${FACTS.dalles.roots[0]}$.`,
      check: { k: D.n, c: 0, rhs: D.total, roots: FACTS.dalles.roots },
    },
  ],
  stands:
    'Le carré d’un nombre relatif et la racine carrée d’un nombre positif (4e), résoudre une équation du premier degré et une équation produit nul (les leçons précédentes). Le nombre de solutions selon le signe de $a$ est nouveau.',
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
      watch: 'Le carré de $-6$ : si la moitié de la classe répond $-36$, prolongez les règles revues.',
    },
    {
      moment: 'revise',
      name: 'Les règles revues',
      min: 5,
      aim: 'On rappelle ce dont on aura besoin.',
      teacher:
        'Vous choisissez un lecteur ou lisez vous-même ; demandez un exemple avant de montrer celui de la carte.',
      class: 'Les élèves lisent la règle et donnent un exemple à eux.',
      watch: 'La racine carrée de 0,36 : 0,6 et non 0,06.',
    },
    {
      moment: 'lesson',
      name: 'La leçon au tableau',
      min: 25,
      aim: 'La classe compte les nombres qui ont un carré donné, écrit les deux solutions opposées, puis ramène une équation à la forme $x^2 = a$ ; chaque règle reçoit ensuite son nom.',
      teacher:
        'Avant chaque vérification, demandez « Qui prévoit ? » ; ne donnez pas la règle, faites calculer le carré de chaque nombre proposé.',
      class:
        'Les élèves proposent des nombres, calculent leurs carrés, puis voient la vérification ; ensuite seulement la règle prend son nom.',
      watch: 'L’élève qui ne trouve qu’un nombre pour le jardin : demandez-lui le carré de $-18$.',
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
      says: '« $18^2 = 324$, mais $(-18)^2$ aussi : il y en a deux ».',
      assess: 'Et pour $x^2 = 0$, y en a-t-il deux aussi ?',
      advance: 'Trouve une équation $x^2 = a$ qui n’en a aucune.',
    },
    {
      kind: 'right',
      says: `« Je divise par ${D.n} d’abord : $x^2 = ${FACTS.dalles.square}$ ».`,
      assess: 'Pourquoi a-t-on le droit de diviser les deux membres ?',
      advance: 'Résous de même $3x^2 = 300$.',
    },
    {
      kind: 'miss',
      says: `« $x^2 = ${J.area}$, donc $x = ${J.area / 2}$ ».`,
      assess: `Que vaut $${J.area / 2}^2$ ? Est-ce ${J.area} ?`,
      advance: 'Cherche un nombre dont le carré est 324 en essayant 10, puis 20.',
    },
    {
      kind: 'miss',
      says: `« $x^2 = ${tex(N.area)}$, donc $x = ${tex(FACTS.nappe.side)}$ ».`,
      assess: `Que vaut $(-${tex(FACTS.nappe.side)})^2$ ?`,
      advance: 'Écris les deux nombres, puis vérifie chacun.',
    },
    {
      kind: 'miss',
      says: '« $x^2 = -20$, donc $x = -\\sqrt{20}$ ».',
      assess: 'Que vaut le carré de $-\\sqrt{20}$ ?',
      advance: 'Un carré peut-il être négatif ? Essaie trois nombres.',
    },
    {
      kind: 'miss',
      says: `« $${D.n}x^2 = ${D.total}$, donc $x^2 = ${FACTS.dalles.sub}$ ».`,
      assess: `Que signifie $${D.n}x^2$ : $${D.n} + x^2$ ou $${D.n} \\times x^2$ ?`,
      advance: 'Fais la même opération sur les deux membres pour laisser $x^2$ seul.',
    },
  ],
  // ── which answers go on the board, in what order, and the link between them ──
  sequence: [
    OPEN_LINE,
    `Puis le jardin : $${FACTS.jardin.side}$ et $-${FACTS.jardin.side}$ ont pour carré ${J.area}, puis les trois équations : $0$ seul, deux nombres, aucun.`,
    `Puis la nappe : les deux solutions opposées de $x^2 = ${tex(N.area)}$, écrites avec la racine carrée.`,
    `Enfin les dalles : $${D.n}x^2 = ${D.total}$ devient $x^2 = ${FACTS.dalles.square}$, et la règle du signe s’applique.`,
  ],
  connect:
    'Les trois règles s’enchaînent : le signe de $a$ dit combien de solutions ; si $a$ est positif, ce sont $\\sqrt{a}$ et $-\\sqrt{a}$ ; et une équation où $x^2$ n’est pas seul s’y ramène en isolant $x^2$.',
  // ── what is written, the short check, support and extension ──
  written: [
    'L’équation $x^2 = a$ a deux solutions si $a > 0$, une seule ($0$) si $a = 0$, aucune si $a < 0$.',
    `Si $a > 0$, les solutions de $x^2 = a$ sont $\\sqrt{a}$ et $-\\sqrt{a}$ : $x^2 = ${tex(N.area)}$ a pour solutions $${tex(FACTS.nappe.side)}$ et $-${tex(FACTS.nappe.side)}$.`,
    `On isole d’abord $x^2$, puis on regarde le signe : $${D.n}x^2 = ${D.total}$ devient $x^2 = ${FACTS.dalles.square}$, de solutions $${FACTS.dalles.roots[1]}$ et $${FACTS.dalles.roots[0]}$.`,
  ],
  exit: [
    {
      q: 'Résous $x^2 = 361$.',
      a: '$x = 19$ ou $x = -19$, car $19^2 = 361$.',
      check: { k: 1, c: 0, rhs: 361, roots: [-19, 19] },
    },
    {
      q: 'Résous $x^2 + 30 = 5$.',
      a: '$x^2 = -25$ : un carré n’est jamais négatif, l’équation n’a aucune solution.',
      check: { k: 1, c: 30, rhs: 5, roots: [] },
    },
    {
      q: 'Résous $2x^2 = 288$.',
      a: '$x^2 = 144$, donc $x = 12$ ou $x = -12$.',
      check: { k: 2, c: 0, rhs: 288, roots: [-12, 12] },
    },
  ],
  support: [
    'Calculer d’abord les carrés de quelques nombres et de leurs opposés, avant de chercher un nombre dont le carré est donné.',
    'Pour chaque équation, écrire d’abord le signe de $a$, puis le nombre de solutions, puis les solutions.',
    'Pour se ramener à $x^2 = a$, entourer ce qui accompagne $x^2$ et l’enlever par la même opération sur les deux membres.',
  ],
  extend: [
    'Résous $(x - 3)^2 = 16$.',
    'Pour quelle valeur de $a$ l’équation $x^2 = a$ a-t-elle une seule solution ?',
    'Écris une équation $x^2 = a$ dont les solutions sont $-0{,}3$ et $0{,}3$.',
  ],
  extendCheck: { shifted: [-1, 7], single: 0, ownA: 0.09 },
  next: 'La séance suivante : « Vers le brevet » — la révision rapide de l’unité « Résoudre des équations ».',
});
