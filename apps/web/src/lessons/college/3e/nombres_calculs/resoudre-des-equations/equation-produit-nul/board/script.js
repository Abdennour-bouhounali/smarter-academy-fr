/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * The lesson's three keys (`world/yard.js › K`), in the order of the student's island, each PROVED on the board before
 * its name. The island's machine has one meter per factor; the board shows the same thing as an AREA: a rectangle whose
 * two sides are the two factors — its area is 0 as soon as ONE side is 0 (it flattens):
 *   1 `bache` — a tarpaulin (x − 4) by (9 − x): which values flatten it? (`produit-nul`);
 *   2 `panneau` — a board (2x − 6) by (10 − x): each side has its little equation, a coefficient included (`resoudre`);
 *   3 `carre-rectangle` — a square of side x and a rectangle x by 4 with the same area: x² = 4x is not a product equal to
 *     0 until everything stands on one side and x is put in factor — dividing by x loses 0 (`factoriser`).
 * The sign slip of key 2 (« x + 3 = 0 gives 3 ») cannot live on a rectangle, whose sides are positive: the memo and the
 * class test carry it. Each question is an `ask` that CARRIES its figure (a plane figure, drawn by the practice space's
 * StatementFigure, the rectangle drawn for a value that answers nothing). WHY a figure on every station: the board draws
 * a plank bridge under the cards of an `ask` unless the station has a figure or its world says `boardAsk: 'none'`
 * (`lessonScripts.js › askProof`), and the island's content (`riddleIsle` › `vaultLesson`) says nothing — reported, not
 * bent. A card agrees when it is in `answer`; the cards are whole numbers.
 *
 * The board OPENS on the island's own story (`ISLAND`: the ball 5t(2 − t)), quoted on purpose. Every other number is
 * the board's own (`BOARD`) — never the island's ((x − 3)(x + 5), x² − 5x, x² − 49), never a line of the lesson's exercise bank — and `board.test.js` computes every one of them. Nothing the class reads
 * before a name holds that name's words (listed in the test). A `cue` is at most 70 characters.
 */
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The three keys of the lesson (the tablets of the student's island), in the order of his road. */
export const KEYS = ['produit-nul', 'resoudre', 'factoriser'];
const [K1, K2, K3] = KEYS;

/**
 * The board's numbers — ONE place: the script, the memo and the tests read them from here. A factor is [a, b] for
 * a·x + b; `drawn` is the value of x the rectangle is drawn for (it answers nothing).
 */
export const BOARD = {
  /** 1 · a tarpaulin (x − 4) m by (9 − x) m */
  bache: { f1: [1, -4], f2: [-1, 9], drawn: 7, options: [4, 5, 9, 13, 36] },
  /** 2 · a board (2x − 6) dm by (10 − x) dm */
  panneau: { f1: [2, -6], f2: [-1, 10], drawn: 5, options: [3, 6, 10, 20] },
  /** 3 · a square of side x m and a rectangle x m by 4 m with the same area: x² = 4x */
  carre: { k: 4, drawn: 6, options: [0, 4, 8, 16] },
};
const { bache: T, panneau: P, carre: C } = BOARD;

/** The value of a factor [a, b] at x. */
export const valueOf = ([a, b], x) => a * x + b;
/** The value of x that makes a factor [a, b] zero. */
export const rootOf = ([a, b]) => -b / a;
/** « x - 4 », « 9 - x », « 2x - 6 » in LaTeX: the factor as the statement writes it (a negative x after its number). */
export const factorTex = ([a, b]) => {
  const ax = `${Math.abs(a) === 1 ? '' : Math.abs(a)}x`;
  if (a < 0) return `${b} - ${ax}`;
  return b < 0 ? `${ax} - ${-b}` : `${ax} + ${b}`;
};
/** The same in plain words for a figure's label (a true minus sign). */
const factorLabel = (f) => factorTex(f).replace(' - ', ' − ');

/**
 * The situation the board OPENS on: the island's own story (`world/yard.js › BALL`) — a ball thrown upward is at the
 * height 5t(2 − t) metres after t seconds: when is it on the ground? Quoted on purpose: `board.test.js` checks these
 * numbers ARE the island's; every other station keeps numbers of its own.
 */
export const ISLAND = { k: 5, top: 2 };
/** The height of the ball at t, in metres. */
export const heightAt = (t) => ISLAND.k * t * (ISLAND.top - t);
const I_ROOTS = [0, ISLAND.top];

// 1 · the tarpaulin
const T_ROOTS = [rootOf(T.f1), rootOf(T.f2)].sort((a, b) => a - b);
// 2 · the board
const P_ROOTS = [rootOf(P.f1), rootOf(P.f2)].sort((a, b) => a - b);
const P_READ = -P.f1[1]; // the number read on the factor « 2x − 6 » without solving it
// 3 · the square and the rectangle
const C_ROOTS = [0, C.k];

/** A rectangle w by h, its corner at the origin (A B C D counterclockwise), its sides labelled. */
const rectangle = (w, h, bottom, right, aria) => ({
  points: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] },
  segments: [{ from: 'A', to: 'B', label: bottom }, { from: 'B', to: 'C', label: right }, ['C', 'D'], ['D', 'A']],
  polygons: [{ points: ['A', 'B', 'C', 'D'], tone: 'indigo' }],
  rightAngles: [['D', 'A', 'B']],
  hidden: ['A', 'B', 'C', 'D'],
  ariaLabel: aria,
});

/** The figures of the stations, each drawn for its `drawn` value (to scale, the answer nowhere). */
export const FIGURES = {
  bache: rectangle(
    valueOf(T.f1, T.drawn),
    valueOf(T.f2, T.drawn),
    factorLabel(T.f1),
    factorLabel(T.f2),
    'Une bâche rectangulaire dont les côtés mesurent x − 4 et 9 − x',
  ),
  panneau: rectangle(
    valueOf(P.f1, P.drawn),
    valueOf(P.f2, P.drawn),
    factorLabel(P.f1),
    factorLabel(P.f2),
    'Un panneau rectangulaire dont les côtés mesurent 2x − 6 et 10 − x',
  ),
  carre: {
    points: {
      A: [0, 0],
      B: [C.drawn, 0],
      C: [C.drawn, C.drawn],
      D: [0, C.drawn],
      E: [C.drawn + 2, 0],
      F: [C.drawn + 2 + C.k, 0],
      G: [C.drawn + 2 + C.k, C.drawn],
      H: [C.drawn + 2, C.drawn],
    },
    segments: [
      { from: 'A', to: 'B', label: 'x' },
      ['B', 'C'],
      ['C', 'D'],
      ['D', 'A'],
      { from: 'E', to: 'F', label: `${C.k}` },
      { from: 'F', to: 'G', label: 'x' },
      ['G', 'H'],
      ['H', 'E'],
    ],
    polygons: [
      { points: ['A', 'B', 'C', 'D'], tone: 'indigo' },
      { points: ['E', 'F', 'G', 'H'], tone: 'emerald' },
    ],
    hidden: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
    ariaLabel: `Un carré de côté x et un rectangle de côtés x et ${C.k}, côte à côte`,
  },
};

/** The words of the cards (A10): values of x, and what the area does. */
const WORDS = {
  aire: { card: 'Valeur de x', held: 'L’aire vaut 0', fell: 'L’aire ne vaut pas 0' },
  egal: { card: 'Valeur de x', held: 'Aires égales', fell: 'Aires différentes' },
};

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({
  ...s,
  ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, fr(s[k])])),
  ...(s.facts ? { facts: s.facts.map(fr) } : {}),
});

/** « (4 - 4) \\times (9 - 4) = 0 \\times 5 = 0 »: the area of a station's rectangle at x, every factor computed. */
const areaAt = (f1, f2, x) => {
  const sub = ([a, b]) =>
    a < 0 ? `${b} - ${x}` : `${a === 1 ? '' : `${a} \\times `}${x} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
  const [u, v] = [valueOf(f1, x), valueOf(f2, x)];
  return `(${sub(f1)}) \\times (${sub(f2)}) = ${u} \\times ${v} = ${u * v}`;
};

export const SCRIPT = {
  title: 'Résoudre une équation produit nul',
  steps: [
    // 0 · the island's own situation: the ball thrown upward
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Une balle lancée vers le haut',
      text: `On lance une balle vers le haut. Au bout de $t$ secondes, elle est à la hauteur $h = ${ISLAND.k}t(${ISLAND.top} - t)$ mètres.`,
      facts: [`$h = ${ISLAND.k}t(${ISLAND.top} - t)$`, `au sol : $h = 0$`],
      question: 'À quels instants la balle est-elle au sol ?',
      after: `Pour $t = ${I_ROOTS[0]}$ : $h = ${ISLAND.k} \\times 0 \\times ${ISLAND.top} = ${heightAt(I_ROOTS[0])}$, c’est le lancer. Pour $t = ${I_ROOTS[1]}$ : $h = ${ISLAND.k * ISLAND.top} \\times 0 = ${heightAt(I_ROOTS[1])}$, la balle retombe. Pour $t = 1$ : $h = ${ISLAND.k} \\times 1 \\times 1 = ${heightAt(1)}$ m, elle est en l’air.`,
      cue: 'Que vaut $h$ quand la balle touche le sol ?',
    },
    // 1 · one side at 0 flattens the rectangle
    {
      id: 'bache',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une bâche qui s’aplatit',
      text: `Une bâche rectangulaire mesure $(${factorTex(T.f1)})$ m sur $(${factorTex(T.f2)})$ m. Son aire est $(${factorTex(T.f1)})(${factorTex(T.f2)})$ m².`,
      figure: FIGURES.bache,
      question: 'Pour quelles valeurs l’aire de la bâche vaut-elle 0 ?',
      options: T.options,
      answer: T_ROOTS,
      words: WORDS.aire,
      after: `Pour $x = ${T_ROOTS[0]}$ : $${areaAt(T.f1, T.f2, T_ROOTS[0])}$, la bâche s’aplatit. Pour $x = ${T_ROOTS[1]}$ : $${areaAt(T.f1, T.f2, T_ROOTS[1])}$. Pour $x = 5$ : $${areaAt(T.f1, T.f2, 5)}$. Un seul côté égal à $0$ suffit.`,
      cue: 'Faut-il que les deux côtés valent 0 ? Qui essaie une valeur ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['ou'],
      cue: 'Un produit vaut 0 et un facteur vaut 3 : que vaut l’autre ?',
    },
    // 2 · each factor its little equation
    {
      id: 'panneau',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un panneau à plat',
      text: `Un panneau rectangulaire mesure $(${factorTex(P.f1)})$ dm sur $(${factorTex(P.f2)})$ dm. Son aire est $(${factorTex(P.f1)})(${factorTex(P.f2)})$ dm².`,
      figure: FIGURES.panneau,
      question: 'Pour quelles valeurs l’aire du panneau vaut-elle 0 ?',
      options: P.options,
      answer: P_ROOTS,
      words: WORDS.aire,
      after: `$${factorTex(P.f1)} = 0$ donne $2x = ${-P.f1[1]}$, soit $x = ${rootOf(P.f1)}$ ; $${factorTex(P.f2)} = 0$ donne $x = ${rootOf(P.f2)}$. La carte $${P_READ}$ lit le nombre du facteur sans résoudre : $${areaAt(P.f1, P.f2, P_READ)}$ dm².`,
      cue: 'Combien de petits calculs pour un panneau ? Lesquels ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['ou'],
      cue: 'Qui résout $(x - 8)(x + 1) = 0$ ? Attention aux signes !',
    },
    // 3 · put everything on one side, then a product
    {
      id: 'carre-rectangle',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un carré et un rectangle',
      text: `Un carré de côté $x$\u00a0m et un rectangle de $x$\u00a0m sur $${C.k}$ m ont la même aire : $x^2 = ${C.k}x$. Léo divise par $x$ et trouve une seule valeur.`,
      figure: FIGURES.carre,
      question: 'Pour quelles valeurs les deux aires sont-elles égales ?',
      options: C.options,
      answer: C_ROOTS,
      words: WORDS.egal,
      after: `$x^2 = ${C.k}x$ s’écrit $x^2 - ${C.k}x = 0$, soit $x(x - ${C.k}) = 0$ : $x = 0$ ou $x = ${C.k}$. Diviser par $x$ perd $0$, car pour $x = 0$ : $0^2 = ${C.k} \\times 0$. La carte $${C.k * C.k}$ est l’aire du carré de côté $${C.k}$.`,
      cue: 'Léo a-t-il le droit de diviser par $x$ ? Que vaut $x^2 - 4x$ ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['factorise'],
      cue: 'Et $x^2 - 25 = 0$ : quel produit écrire ?',
    },
    // the copybook
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: 'Après la copie : qui résout $(3x - 6)(x + 4) = 0$ sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [K3],
      cue: 'Après la copie : pourquoi ne divise-t-on jamais par $x$ ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  situation: { roots: I_ROOTS, top: heightAt(1) },
  bache: { roots: T_ROOTS, sides: [valueOf(T.f1, T.drawn), valueOf(T.f2, T.drawn)] },
  panneau: { roots: P_ROOTS, read: P_READ, readArea: valueOf(P.f1, P_READ) * valueOf(P.f2, P_READ) },
  carre: { roots: C_ROOTS },
};
