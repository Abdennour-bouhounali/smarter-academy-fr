/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Nothing is ported (the Algerian platform has no board for these points). The hour follows the student's world « Le
 * Grand Zoom » (a number above, its square below) — on lengths of the board's OWN, never the student's squares and
 * cables nor a sheet of the bank:
 *   1 a square garden of 67 m²: its side lies between 8 m and 9 m, then is 8,2 m to the tenth — no decimal has 67 for
 *     square, the side is √67 m (`cote`);
 *   2 a ramp of 10 m along the ground and 3 m high, a kite on a line of 13 m flown 9 m away along the ground: Pythagoras
 *     gives the square of the length, the square root gives the length (`pythagore`);
 *   3 the kite's height √88 m noted to the tenth, the architect writes the side of 43 m² with no rounding: the question chooses
 *     how the length is written (`precision`).
 * KIT LIMIT (reported, not bent): the board proves an `ask` over plank bridges unless the lesson's world content says
 * `boardAsk: 'none'` (`lessonScripts.js › askProof`) — the world « Le Grand Zoom » does not say it. Each station
 * therefore CARRIES its figure (`figure`): the square or the right triangle of its situation, drawn by the practice
 * space's StatementFigure; once the class has checked, `figureAfter` writes the length found on it. With a figure, no
 * bridge is drawn and a card agrees when it is in `answer` (`askHeld`). The board's `court` station (a court of the
 * world « Le palais des dalles », its rods and tiles) is NOT used: those are another world's words, not this lesson's.
 * The numbers are the board's own (`BOARD`); `board.test.js` computes every card apart. A `cue` is at most 70 characters;
 * nothing the class reads before a naming says its key's name (the words are listed in the test).
 */
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The three keys of the lesson (the tablets of the student's world, `world/yard.js`), in the order of his climb. */
export const KEYS = ['cote', 'pythagore', 'precision'];
const [K1, K2, K3] = KEYS;

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. Lengths in metres. */
export const BOARD = {
  /** 1 · a square garden: its area (m²) */
  jardin: { area: 67 },
  /** 2 · a ramp: along the ground, its height */
  rampe: { ground: 10, high: 3 },
  /** 2 · a kite: the length of its line, how far along the ground the point under it stands */
  ficelle: { line: 13, ground: 9 },
  /** 3 · the kite's height noted to the tenth; the architect writes the side of a square with no rounding */
  arrondi: { area: 88, digits: 1 },
  plan: { area: 43 },
};
const { jardin: J, rampe: R, ficelle: E, arrondi: A, plan: P } = BOARD;

// ───────────────────────── numbers ─────────────────────────

/** A decimal in French: « 8,2 », « 33,5 ». */
export const decText = (v) => String(v).replace('.', ',');
export const decTex = (v) => String(v).replace('.', '{,}');
/** Rounded to `d` digits after the comma. */
export const roundTo = (v, d) => Math.round(v * 10 ** d) / 10 ** d;
/** The whole numbers around √a: lo² < a < hi². */
export const between = (a) => {
  const lo = Math.floor(Math.sqrt(a));
  return [lo, lo + 1];
};

// ───────────────────────── the figures of the situations ─────────────────────────

const TONE = 'indigo';
/** A square of side `side` (a label: « ? », « √67 m »), its area written by the station. */
export function squareFig(side, aria, tone = TONE) {
  return {
    points: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3] },
    polygons: [{ points: ['A', 'B', 'C', 'D'], tone: 'sky' }],
    segments: [{ from: 'A', to: 'B', label: side, tone }, ['B', 'C'], ['C', 'D'], ['D', 'A']],
    labels: { A: 'sw', B: 'se', C: 'ne', D: 'nw' },
    ariaLabel: aria,
  };
}
/** The ramp: a right triangle at B, AB along the ground, BC its height, AC the ramp (`slope`: its label). */
export function rampFig({ ground, high }, slope, aria, tone = TONE) {
  const k = 5 / ground;
  return {
    points: { A: [0, 0], B: [5, 0], C: [5, high * k] },
    segments: [
      { from: 'A', to: 'B', label: `${ground} m` },
      { from: 'B', to: 'C', label: `${high} m` },
      { from: 'A', to: 'C', label: slope, tone },
    ],
    rightAngles: [['A', 'B', 'C']],
    labels: { A: 'sw', B: 'se', C: 'ne' },
    ariaLabel: aria,
  };
}
/** The kite: P the hand on the ground, O the point under the kite, a right angle at O, PK the line; `high`: OK's label. */
export function kiteFig({ line, ground }, high, aria, tone = TONE) {
  const k = 4 / ground;
  return {
    points: { P: [0, 0], O: [4, 0], K: [4, Math.round(Math.sqrt(line ** 2 - ground ** 2) * k * 100) / 100] },
    segments: [
      { from: 'P', to: 'O', label: `${ground} m` },
      { from: 'P', to: 'K', label: `${line} m` },
      { from: 'O', to: 'K', label: high, tone },
    ],
    rightAngles: [['P', 'O', 'K']],
    labels: { P: 'sw', O: 'se', K: 'ne' },
    ariaLabel: aria,
  };
}

/** The cards of a station: [text, value]; the answer is every card `right` accepts. */
const ask = (cards, right) => ({
  options: cards.map(([t]) => t),
  answer: cards.filter(([, v]) => right(v)).map(([t]) => t),
});
const same = (truth) => (v) => Math.abs(v - truth) < 1e-9;

// 1 · the garden
const J_ROOT = Math.sqrt(J.area);
const [J_LO, J_HI] = between(J.area);
const J_TENTH = roundTo(J_ROOT, 1);
const J_HALF = J.area / 2;
// 2 · the ramp and the kite
const R_SQ = R.ground ** 2 + R.high ** 2;
const E_SQ = E.line ** 2 - E.ground ** 2;
// 3 · the kite's height to the tenth, and the architect
const A_ROOT = Math.sqrt(A.area);
const A_CUT = roundTo(A_ROOT, A.digits);
const A_DOWN = Math.floor(A_ROOT * 10 ** A.digits) / 10 ** A.digits;

/** The words of the cards: lengths and places — never planks (A10). */
const PLACE = { card: 'Entre', held: 'Le côté est là', fell: 'Pas ici' };
const LENGTH = { card: 'Longueur', held: 'C’est elle', fell: 'Pas elle' };
const WRITE = { card: 'Écriture', held: 'C’est elle', fell: 'Pas elle' };
/**
 * A card in KaTeX (the board typesets a card holding `$`, smaller and never broken): « $8$ m et $9$ m »,
 * « $\\sqrt{109}$ m », « $6{,}56$ m ».
 */
const pairTex = (lo, hi) => `$${lo}$ m et $${hi}$ m`;
const rootTex = (a) => `$\\sqrt{${a}}$ m`;
const lenTex = (v) => `$${decTex(v)}$ m`;

/** French typography laid on the sentences of a step; its figures are kept as they are. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({
  ...s,
  ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, fr(s[k])])),
  ...(s.facts ? { facts: s.facts.map(fr) } : {}),
});

/**
 * The situation the lesson OPENS with: the first square of the student's climb (`world/yard.js › SQUARES[0]`, the
 * vegetable garden of 30 m²), quoted on purpose — the only number of the board that is the world's.
 */
export const SITUATION = { area: 30 };
const S = SITUATION;
const [S_LO, S_HI] = between(S.area);
const S_TENTH = Math.floor(Math.sqrt(S.area) * 10) / 10; // the tenth just under the side
const sq = (v) => roundTo(v * v, 2);

export const SCRIPT = {
  title: 'Utiliser la racine carrée pour calculer une longueur',
  steps: [
    // 0 · the real situation of the world: Zéro's vegetable garden
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Le potager',
      text: `Zéro survole un potager carré. Son aire est de $${S.area}$ m². Son côté, c’est le nombre dont le carré est $${S.area}$.`,
      facts: [`aire : $${S.area}$ m²`, 'côté : $?$'],
      figure: squareFig('?', `Un potager carré d’aire ${S.area} m², son côté inconnu`),
      question: 'Combien mesure le côté du potager ?',
      after: `$${S_LO}^{2} = ${S_LO ** 2}$ et $${S_HI}^{2} = ${S_HI ** 2}$ : le côté mesure entre $${S_LO}$ m et $${S_HI}$ m. $${decTex(S_TENTH)}^{2} = ${decTex(sq(S_TENTH))}$ et $${decTex(roundTo(S_TENTH + 0.1, 1))}^{2} = ${decTex(sq(roundTo(S_TENTH + 0.1, 1)))}$ : un peu moins de $${decTex(roundTo(S_TENTH + 0.1, 1))}$ m.`,
      cue: 'Qui propose une longueur ? Comment la vérifier ?',
    },
    // 1 · the side of a square
    {
      id: 'jardin',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un jardin carré',
      text: `Un jardin carré a une aire de $${J.area}$ m².`,
      question: 'Entre quels nombres entiers se trouve la longueur de son côté ?',
      ...ask(
        [
          [pairTex(J_LO, J_HI), [J_LO, J_HI]],
          [pairTex(Math.floor(J_HALF), Math.floor(J_HALF) + 1), [Math.floor(J_HALF), Math.floor(J_HALF) + 1]],
          [pairTex(J_HI, J_HI + 1), [J_HI, J_HI + 1]],
        ],
        ([lo, hi]) => lo ** 2 < J.area && J.area < hi ** 2,
      ),
      words: PLACE,
      figure: squareFig('?', `Un carré d’aire ${J.area} m², son côté inconnu`),
      figureAfter: squareFig(
        `entre ${J_LO} m et ${J_HI} m`,
        `Un carré d’aire ${J.area} m², son côté entre ${J_LO} et ${J_HI} m`,
        'emerald',
      ),
      after: `$${J_LO}^{2} = ${J_LO ** 2}$ et $${J_HI}^{2} = ${J_HI ** 2}$ : ${J.area} est entre les deux, donc le côté est entre ${J_LO} m et ${J_HI} m. La moitié de ${J.area}, c’est l’aire coupée en deux, pas le côté : $${decTex(J_HALF)}^{2}$ dépasse ${J.area} de loin.`,
      cue: `Qui connaît les carrés de 7, 8, 9 ? Où tombe ${J.area} ?`,
    },
    {
      id: 'dixieme',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le côté au dixième',
      text: `Le côté du jardin de $${J.area}$ m² est entre ${J_LO} m et ${J_HI} m.`,
      question: `Au dixième près, quelle longueur a le carré le plus proche de ${J.area} ?`,
      ...ask(
        [
          [`${decText(roundTo(J_TENTH - 0.1, 1))} m`, roundTo(J_TENTH - 0.1, 1)],
          [`${decText(J_TENTH)} m`, J_TENTH],
          [`${decText(roundTo(J_TENTH + 0.1, 1))} m`, roundTo(J_TENTH + 0.1, 1)],
          [`${decText(J_HALF)} m`, J_HALF],
        ],
        same(J_TENTH),
      ),
      words: LENGTH,
      figure: squareFig(
        `entre ${J_LO} m et ${J_HI} m`,
        `Un carré d’aire ${J.area} m², son côté entre ${J_LO} et ${J_HI} m`,
      ),
      figureAfter: squareFig(`√${J.area} m`, `Un carré d’aire ${J.area} m², son côté racine de ${J.area} m`, 'emerald'),
      after: `$${decTex(roundTo(J_TENTH - 0.1, 1))}^{2} = ${decTex(roundTo((J_TENTH - 0.1) ** 2, 2))}$ et $${decTex(J_TENTH)}^{2} = ${decTex(roundTo(J_TENTH ** 2, 2))}$ : ${J.area} est plus près de ${decText(roundTo(J_TENTH ** 2, 2))}. Aucun nombre à virgule n’a pour carré ${J.area} : le côté s’écrit $\\sqrt{${J.area}}$ m, et ${decText(J_TENTH)} m est son arrondi au dixième.`,
      cue: `Qui calcule $${decTex(J_TENTH)} \\times ${decTex(J_TENTH)}$ sans calculatrice ?`,
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['encadre'],
      cue: 'Qui encadre $\\sqrt{31}$ entre deux entiers ?',
    },
    // 2 · Pythagoras, then the root
    {
      id: 'rampe',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une rampe',
      text: `Une rampe monte de $${R.high}$ m, à la verticale, sur $${R.ground}$ m mesurés au sol.`,
      question: 'Quelle est la longueur de la rampe ?',
      ...ask(
        [
          [lenTex(R.ground + R.high), R.ground + R.high],
          [rootTex(R_SQ), Math.sqrt(R_SQ)],
          [lenTex(R_SQ), R_SQ],
          [rootTex(R.ground + R.high), Math.sqrt(R.ground + R.high)],
        ],
        same(Math.hypot(R.ground, R.high)),
      ),
      words: LENGTH,
      figure: rampFig(R, '?', 'Un triangle rectangle, la rampe et ses deux côtés de l’angle droit'),
      figureAfter: rampFig(R, `√${R_SQ} m`, `La rampe mesure racine de ${R_SQ} m`, 'emerald'),
      after: `Pythagore : $x^{2} = ${R.ground}^{2} + ${R.high}^{2} = ${R.ground ** 2} + ${R.high ** 2} = ${R_SQ}$. La rampe mesure le nombre positif dont le carré est ${R_SQ} : $x = \\sqrt{${R_SQ}}$ m. Et $${R.ground} + ${R.high} = ${R.ground + R.high}$ : $${R.ground + R.high}^{2} = ${(R.ground + R.high) ** 2}$, pas ${R_SQ}.`,
      cue: 'Quel est le plus long côté ? Que dit Pythagore de son carré ?',
    },
    {
      id: 'ficelle',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un cerf-volant',
      text: `La ficelle tendue d’un cerf-volant mesure $${E.line}$ m. Le point du sol juste sous le cerf-volant est à $${E.ground}$ m de la main qui tient la ficelle, posée au sol.`,
      question: 'À quelle hauteur vole le cerf-volant ?',
      ...ask(
        [
          [rootTex(E.line ** 2 + E.ground ** 2), Math.sqrt(E.line ** 2 + E.ground ** 2)],
          [rootTex(E_SQ), Math.sqrt(E_SQ)],
          [lenTex(E.line - E.ground), E.line - E.ground],
          [lenTex(E_SQ), E_SQ],
        ],
        same(Math.sqrt(E.line ** 2 - E.ground ** 2)),
      ),
      words: LENGTH,
      figure: kiteFig(E, '?', 'Un triangle rectangle, le sol, la ficelle et la hauteur du cerf-volant'),
      figureAfter: kiteFig(E, `√${E_SQ} m`, `Le cerf-volant vole à racine de ${E_SQ} m`, 'emerald'),
      after: `La ficelle est l’hypoténuse : $${E.line}^{2} = h^{2} + ${E.ground}^{2}$, donc $h^{2} = ${E.line ** 2} - ${E.ground ** 2} = ${E_SQ}$ et $h = \\sqrt{${E_SQ}}$ m. Ajouter les carrés donne $\\sqrt{${E.line ** 2 + E.ground ** 2}}$, plus que les ${E.line} m de la ficelle.`,
      cue: 'Ici, quel côté est le plus long ? On ajoute ou on retranche ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['carré de la longueur'],
      cue: 'Qui calcule l’hypoténuse pour des côtés de 6 cm et 1 cm ?',
    },
    // 3 · the question chooses the writing
    {
      id: 'arrondi',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le carnet de vol',
      text: `Le cerf-volant vole à $\\sqrt{${A.area}}$ m du sol. On note cette hauteur dans le carnet de vol, au dixième de mètre près.`,
      question: 'Quelle hauteur note-t-on ?',
      ...ask(
        [
          [`${decText(A_CUT)} m`, A_CUT],
          [`${decText(A_DOWN)} m`, A_DOWN],
          [`${decText(roundTo(A_ROOT, 2))} m`, roundTo(A_ROOT, 2)],
        ],
        same(A_CUT),
      ),
      words: WRITE,
      figure: kiteFig(E, `√${A.area} m`, `Le cerf-volant vole à racine de ${A.area} m`),
      figureAfter: kiteFig(E, `≈ ${decText(A_CUT)} m`, `Racine de ${A.area}, environ ${decText(A_CUT)} m`, 'emerald'),
      after: `$${decTex(A_DOWN)}^{2} = ${decTex(roundTo(A_DOWN ** 2, 2))}$ et $${decTex(A_CUT)}^{2} = ${decTex(roundTo(A_CUT ** 2, 2))}$ : $\\sqrt{${A.area}} = ${decTex(Math.floor(A_ROOT * 1000) / 1000)}\\ldots$, plus près de ${decText(A_CUT)}. Au dixième : un seul chiffre après la virgule. ${decText(roundTo(A_ROOT, 2))} m en a deux, ${decText(A_DOWN)} m coupe sans arrondir.`,
      cue: 'Au dixième près : combien de chiffres après la virgule ?',
    },
    {
      id: 'plan',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le plan de l’architecte',
      text: `Une pièce carrée a une aire de $${P.area}$ m². Sur son plan, l’architecte écrit le côté sans aucun arrondi.`,
      question: 'Que doit-il écrire ?',
      ...ask(
        [
          [rootTex(P.area), { root: P.area }],
          [lenTex(roundTo(Math.sqrt(P.area), 1)), roundTo(Math.sqrt(P.area), 1)],
          [lenTex(roundTo(Math.sqrt(P.area), 2)), roundTo(Math.sqrt(P.area), 2)],
          [lenTex(P.area / 2), P.area / 2],
        ],
        // a writing with no rounding: its square is the area itself, exactly (√a by its definition)
        (v) => (typeof v === 'object' ? v.root === P.area : Math.round(v * 100) ** 2 === P.area * 10000),
      ),
      words: WRITE,
      figure: squareFig('?', `Un carré d’aire ${P.area} m², son côté inconnu`),
      figureAfter: squareFig(`√${P.area} m`, `Un carré d’aire ${P.area} m², son côté racine de ${P.area} m`, 'emerald'),
      after: `$${decTex(roundTo(Math.sqrt(P.area), 1))}^{2} = ${decTex(roundTo(roundTo(Math.sqrt(P.area), 1) ** 2, 2))}$ et $${decTex(roundTo(Math.sqrt(P.area), 2))}^{2} = ${decTex(roundTo(roundTo(Math.sqrt(P.area), 2) ** 2, 4)).replace(/(\d{3})(\d)/, '$1\\,$2')}$ : aucun ne donne ${P.area}. Seul $\\sqrt{${P.area}}$ a pour carré ${P.area} exactement.`,
      cue: `Le carré de ${decText(roundTo(Math.sqrt(P.area), 2))} : est-ce ${P.area} ?`,
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['précision demandée', 'symbole'],
      cue: 'Qui écrit le côté d’un carré de 47 m² de deux façons ?',
    },
    // the copybook: two pages
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: 'Après la copie : qui encadre $\\sqrt{79}$ sans calculatrice ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [K3],
      cue: 'Après la copie : quand écrire $\\sqrt{\\ }$, quand arrondir ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  jardin: { between: [J_LO, J_HI], tenth: J_TENTH },
  rampe: { square: R_SQ },
  ficelle: { square: E_SQ },
  arrondi: { tenth: A_CUT, cut: A_DOWN },
  plan: { area: P.area },
};
