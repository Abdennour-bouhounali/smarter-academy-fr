/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * The lesson's three keys (`world/yard.js › K`), in the order of the student's island, each PROVED on the board before
 * its name. The island's mirror shows a key on the number line and its square above it; the board shows the same thing
 * as a SQUARE whose area is given:
 *   1 `jardin` — a square garden of 324 m²: how many numbers have the square 324? then `trois` — x² = 0, x² = −20,
 *     x² = 1,44: for which does a number exist at all? (`combien`);
 *   2 `nappe` — a square tablecloth of 2,25 m²: the solutions of x² = 2,25, two opposite numbers (`racines`);
 *   3 `dalles` — seven equal square tiles cover 112 m²: 7x² = 112 must first become x² = 16 (`ramener`).
 * Each question is an `ask` that CARRIES its figure (a plane figure, drawn by the practice space's StatementFigure, the
 * square drawn at a size that answers nothing). WHY a figure on every station: the board draws a plank bridge under the
 * cards of an `ask` unless the station has a figure or its world says `boardAsk: 'none'` (`lessonScripts.js › askProof`),
 * and the island's content (`riddleIsle` › `vaultLesson`) says nothing — reported, not bent. A card agrees when it is in
 * `answer`; a card is a count, an equation or a number written as the class writes it (« −1,5 »).
 *
 * The board OPENS on the island's own situation (`ISLAND`: the terrace of 49 m²), quoted on purpose. Every other number
 * is the board's own (`BOARD`) — never the island's (the locks 25, 0, −9, 7, 36,
 * x² = 81, x² = −5, x² = 64, 2x² = 50, x² + 9 = 0), never a line of the lesson's exercise bank — and `board.test.js`
 * computes every one of them. Nothing the class reads before a name holds that name's words (listed in the test). A
 * `cue` is at most 70 characters.
 */
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { TERRACE } from '../world/yard';

/** The three keys of the lesson (the tablets of the student's island), in the order of his road. */
export const KEYS = ['combien', 'racines', 'ramener'];
const [K1, K2, K3] = KEYS;

/**
 * The board's numbers — ONE place: the script, the memo and the tests read them from here. An equation is
 * k·x² + c = rhs; `drawn` is the side the square is drawn with (it answers nothing).
 */
export const BOARD = {
  /** 1 · a square garden of 324 m²: how many numbers have the square 324? */
  jardin: { area: 324, drawn: 4, options: [0, 1, 2] },
  /** 1 · three equations x² = a: for which does a number exist? */
  trois: { values: [0, -20, 1.44] },
  /** 2 · a square tablecloth of 2,25 m²: x² = 2,25 */
  nappe: { area: 2.25, drawn: 5, options: [-1.5, 1.125, 1.5, 2.25] },
  /** 3 · seven equal square tiles cover 112 m²: 7x² = 112 */
  dalles: { n: 7, total: 112, drawn: 2, options: [-4, 4, 16, 105] },
};
const { jardin: J, trois: S, nappe: N, dalles: D } = BOARD;

/** The real solutions of x² = a, the smaller first: two opposite numbers, 0 alone, or none. */
export const solutionsOf = (a) => {
  if (a < 0) return [];
  if (a === 0) return [0];
  const r = Math.sqrt(a);
  return [-r, r];
};
/** A number as the class writes it in plain text: a decimal comma and a true minus sign (« −1,5 »). */
export const card = (x) => `${x < 0 ? '−' : ''}${String(Math.abs(x)).replace('.', ',')}`;
/** The same in LaTeX (« -1{,}5 »). */
export const tex = (x) => String(x).replace('.', '{,}');

/**
 * The situation the board OPENS on: the island's own (`world/yard.js › TERRACE`, the lesson's story) — a square terrace
 * of 49 m²: its side is 7 m, yet −7 has the square 49 too. Quoted on purpose — read from the island itself, and
 * `board.test.js` checks the number IS the island's; every other station keeps numbers of its own. The terrace is drawn
 * at the garden's size (it answers nothing).
 */
export const ISLAND = { terrace: TERRACE };
const I_SIDE = Math.sqrt(ISLAND.terrace);

// 1 · the garden
const J_COUNT = solutionsOf(J.area).length;
const J_SIDE = Math.sqrt(J.area);
// 1 · the three equations
const S_HELD = S.values.filter((a) => solutionsOf(a).length > 0);
// 2 · the tablecloth
const N_ROOTS = solutionsOf(N.area);
const N_SIDE = Math.sqrt(N.area);
const N_HALF = N.area / 2;
// 3 · the tiles
const D_SQUARE = D.total / D.n;
const D_ROOTS = solutionsOf(D_SQUARE);
const D_SUB = D.total - D.n;

/** A square of side `s`, its bottom side labelled `x`, a caption under it, the points hidden. */
const square = (s, caption, aria) => ({
  points: { A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] },
  segments: [{ from: 'A', to: 'B', label: 'x' }, ['B', 'C'], ['C', 'D'], ['D', 'A']],
  polygons: [{ points: ['A', 'B', 'C', 'D'], tone: 'indigo' }],
  rightAngles: [['D', 'A', 'B']],
  hidden: ['A', 'B', 'C', 'D'],
  caption,
  ariaLabel: aria,
  // drawn small: the square and its caption stay inside the board's card
  maxWidth: 220,
});

/** `n` equal squares of side `s` in a row, the first one's bottom side labelled `x`. */
const tiles = (n, s, caption, aria) => {
  const low = 'ABCDEFGHIJ'.slice(0, n + 1).split('');
  const high = 'KLMNOPQRST'.slice(0, n + 1).split('');
  const points = Object.fromEntries([...low.map((p, i) => [p, [i * s, 0]]), ...high.map((p, i) => [p, [i * s, s]])]);
  const segments = [
    ...low.slice(1).map((p, i) => (i === 0 ? { from: low[0], to: p, label: 'x' } : [low[i], p])),
    ...high.slice(1).map((p, i) => [high[i], p]),
    ...low.map((p, i) => [p, high[i]]),
  ];
  const polygons = low
    .slice(1)
    .map((p, i) => ({ points: [low[i], p, high[i + 1], high[i]], tone: i % 2 ? 'sky' : 'indigo' }));
  return { points, segments, polygons, hidden: [...low, ...high], caption, ariaLabel: aria };
};

/** The figures of the stations. */
export const FIGURES = {
  situation: square(
    J.drawn,
    `Aire : ${ISLAND.terrace} m²`,
    `Une terrasse carrée de côté x, d’aire ${ISLAND.terrace} m²`,
  ),
  jardin: square(J.drawn, `Aire : ${J.area} m²`, `Un jardin carré de côté x, d’aire ${J.area} m²`),
  trois: square(J.drawn, 'Son aire : le carré de x', 'Un carré de côté x, d’aire x²'),
  nappe: square(N.drawn, `Aire : ${card(N.area)} m²`, `Une nappe carrée de côté x, d’aire ${card(N.area)} m²`),
  dalles: tiles(
    D.n,
    D.drawn,
    `Aire totale : ${D.total} m²`,
    `${D.n} dalles carrées identiques de côté x, d’aire totale ${D.total} m²`,
  ),
};

/** The words of the cards (A10): a count, an equation, a number — never a plank's. */
const WORDS = {
  combien: { card: 'Nombre de solutions', held: 'Le compte est juste', fell: 'Ce compte ne va pas' },
  equation: { card: 'Le carré vaut', held: 'Un nombre convient', fell: 'Aucun nombre ne convient' },
  nombre: { card: 'Valeur de x', held: 'Son carré convient', fell: 'Son carré ne convient pas' },
};

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({
  ...s,
  ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, fr(s[k])])),
  ...(s.facts ? { facts: s.facts.map(fr) } : {}),
});

export const SCRIPT = {
  title: 'Résoudre l’équation x² = a',
  steps: [
    // 0 · the island's own situation: the square terrace
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Une terrasse carrée',
      text: `Une terrasse carrée a une aire de $${ISLAND.terrace}$ m². On appelle $x$ la longueur de son côté, en mètres.`,
      figure: FIGURES.situation,
      facts: [`$x^2 = ${ISLAND.terrace}$`],
      question: 'Combien mesure le côté de la terrasse ?',
      after: `$${I_SIDE} \\times ${I_SIDE} = ${ISLAND.terrace}$ : le côté mesure $${I_SIDE}$ m. Mais $(-${I_SIDE}) \\times (-${I_SIDE}) = ${ISLAND.terrace}$ aussi : un autre nombre a pour carré $${ISLAND.terrace}$.`,
      cue: 'Un seul nombre a-t-il pour carré 49 ?',
    },
    // 1 · how many numbers have a given square
    {
      id: 'jardin',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un jardin carré',
      text: `Un jardin carré a une aire de $${J.area}$ m². Son côté $x$ vérifie $x^2 = ${J.area}$. Mais un nombre négatif a aussi un carré.`,
      figure: FIGURES.jardin,
      question: `Combien de nombres ont pour carré ${J.area} ?`,
      options: J.options,
      answer: [J_COUNT],
      words: WORDS.combien,
      after: `$${J_SIDE}^2 = ${J.area}$ et $(-${J_SIDE})^2 = ${J.area}$ : deux nombres opposés. Le jardin a un côté de $${J_SIDE}$ m, car une longueur est positive ; l’équation, elle, en a deux.`,
      cue: 'Que vaut $(-18) \\times (-18)$ ? Qui propose un autre nombre ?',
    },
    {
      id: 'trois',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Trois équations',
      text: `Voici trois équations : $x^2 = ${tex(S.values[0])}$, $x^2 = ${tex(S.values[1])}$ et $x^2 = ${tex(S.values[2])}$.`,
      figure: FIGURES.trois,
      question: 'Pour quelles équations un nombre au moins convient-il ?',
      options: S.values.map(card),
      answer: S_HELD.map(card),
      words: WORDS.equation,
      after: `$0^2 = 0$ : le seul nombre est $0$. $1{,}2^2 = 1{,}44$ et $(-1{,}2)^2 = 1{,}44$. Un carré n’est jamais négatif : aucun nombre n’a pour carré $${S.values[1]}$.`,
      cue: 'Un carré peut-il être négatif ? Essayez $-4$ et $4$.',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['positif'],
      cue: 'Combien de solutions pour $x^2 = 7$ ? Et pour $x^2 = -7$ ?',
    },
    // 2 · the two solutions, opposite
    {
      id: 'nappe',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une nappe carrée',
      text: `Une nappe carrée a une aire de $${tex(N.area)}$ m². On résout $x^2 = ${tex(N.area)}$.`,
      figure: FIGURES.nappe,
      question: `Quels nombres ont pour carré ${card(N.area)} ?`,
      options: N.options.map(card),
      answer: N_ROOTS.map(card),
      words: WORDS.nombre,
      after: `$${tex(N_SIDE)}^2 = ${tex(N.area)}$ et $(-${tex(N_SIDE)})^2 = ${tex(N.area)}$ : deux nombres opposés. La carte $${tex(N_HALF)}$ est la moitié de $${tex(N.area)}$ : $${tex(N_HALF)} \\times ${tex(N_HALF)} = ${tex(N_HALF * N_HALF)}$. La nappe mesure $${tex(N_SIDE)}$ m de côté.`,
      cue: 'Le carré de $1{,}5$ ? Et celui de $-1{,}5$ ? Qui a pris la moitié ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['-\\sqrt{a}'],
      cue: 'Qui écrit les solutions de $x^2 = 11$, sans calculatrice ?',
    },
    // 3 · bring the equation back to x² = a
    {
      id: 'dalles',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Sept dalles',
      text: `${D.n} dalles carrées identiques, de côté $x$\u00a0m, couvrent $${D.total}$ m² : $${D.n}x^2 = ${D.total}$.`,
      figure: FIGURES.dalles,
      question: 'Quels nombres conviennent ?',
      options: D.options.map(card),
      answer: D_ROOTS.map(card),
      words: WORDS.nombre,
      after: `On divise les deux membres par $${D.n}$ : $x^2 = ${D_SQUARE}$, donc $x = ${D_ROOTS[1]}$ ou $x = ${D_ROOTS[0]}$. La carte $${D_SQUARE}$ est $x^2$, pas $x$ ; la carte $${D_SUB}$ retranche $${D.n}$, alors que $${D.n}$ multiplie $x^2$. Une dalle mesure $${D_ROOTS[1]}$ m de côté.`,
      cue: 'Que vaut une seule dalle ? Et son côté ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['isole'],
      cue: 'Et $x^2 + 6 = 2$ : combien de solutions ?',
    },
    // the copybook
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: 'Après la copie : qui résout $x^2 = 0{,}36$ sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [K3],
      cue: 'Après la copie : que fait-on d’abord devant $3x^2 - 5 = 70$ ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  situation: { side: I_SIDE },
  jardin: { count: J_COUNT, side: J_SIDE },
  trois: { held: S_HELD },
  nappe: { roots: N_ROOTS, side: N_SIDE, half: N_HALF },
  dalles: { square: D_SQUARE, roots: D_ROOTS, sub: D_SUB },
};
