/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Built from the lesson's own keys (`world/yard.js`, in the order of the student's gallery): 1 `remonter` (an
 * antecedent by an affine function: solve $f(x) = b$, the last step undone first), 2 `produit` (the antecedents of $0$
 * by a product: a factor at $0$), 3 `verifier` (a reading on a curve checked by computing its image). The hour runs on
 * the board's OWN machines — the squash court $s(x) = 8x + 5$, the swimming pool $p(x) = 5x - 9$, the two-branch machine
 * $k(x) = (x + 1)(x - 2)$, the kayak $r(x) = 5x + 3$ — never the student's ($4x + 3$, $(x - 3)(2x + 8)$, $3x + 4$…),
 * never a function of the bank or the revision page (`board.test.js` checks it):
 *   1 the squash ticket, 61 €: how many hours? then the pool's, 46 € with 9 € taken off: the cards are the slips of
 *     undoing in the wrong order; then the key's name (`remonter`);
 *   2 the machine that multiplies its two branches: which numbers make it print 0? then the name (`produit`);
 *   3 Hugo reads on the kayak's curve « about 3,5 hours for 21 € »: which number has the image 21? then the name
 *     (`verifier`).
 * The hour OPENS on the student's own situation (`situation`, on its plain card: the world `number-gallery` draws no
 * bridge, `lessonScripts.js › boardAskOf`): the gallery's first reversed ticket, 31 € at the meal kiosk, 4 € a menu plus
 * 3 € of delivery (`world/yard.js › PIPES[0]`) — quoted from the world on purpose. Then EVERY `ask` carries its figure,
 * drawn by the practice space's StatementFigure: the tape diagram of the ticket (`components/arcTape.js` — the whole
 * known, the part paid once beside the unknown part), the plane figure of a repère (`components/geoFigure.js`: before
 * the check, the machine's two branches, each a line, no point marked; after it, the machine's curve as a broken line
 * through its computed points, crossing the axis), the kayak's line chart (`components/statChart.js`). A card then
 * agrees when it is in `answer`.
 * No `forge` / `bridges` step: the keys are forged by each student in his world. A `cue` is at most 70 characters;
 * nothing the class reads before a name holds that name (the words of each key are listed in the test).
 */
import { formatFr } from '@smarter-academy/core';
import { frTex as texFr, fnOf } from '../../../../../../common/gameworld/numberGallery';
import { PIPES } from '../world/yard';

/** The gallery's opening (`world/yard.js › PIPES[0]`): a ticket found on the table, the meal kiosk run backwards. */
const PIPE = PIPES[0];
const MEAL = fnOf(PIPE.fn);
const [[, PER_MENU], [, DELIVERY]] = PIPE.fn.ops;
export const OPENING = {
  target: PIPE.target,
  perMenu: PER_MENU,
  delivery: DELIVERY,
  menus: (PIPE.target - DELIVERY) / PER_MENU,
};
/** The meal kiosk: what it prints for x menus (the world's own function). */
export const meal = (x) => MEAL.f(x);

/** The three keys of the lesson (the tablets of the student's world), in the order of his road. */
export const KEYS = ['remonter', 'produit', 'verifier'];

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** 1 · the squash court: 8 € an hour, then 5 € for the rackets; the ticket shows 61 €. */
  squash: { name: 's', a: 8, b: 5, target: 61, options: [7, 8, 9, 56] },
  /** 1 · the pool: 5 € an entry, the loyalty card takes 9 € off the total; the ticket shows 46 €. */
  piscine: { name: 'p', a: 5, b: -9, target: 46, options: ['7,4', '9,2', '11', '55'] },
  /** 2 · the machine with two branches: x + 1 and x − 2, then their product. */
  branches: {
    name: 'k',
    factors: [
      [1, 1],
      [1, -2],
    ],
    options: [-2, -1, 0, 1, 2],
    from: -1.25,
    to: 2.25,
    step: 0.25,
  },
  /** 3 · the kayak: 5 € an hour, 3 € for the life jacket; Hugo reads « about 3,5 hours » for 21 €. */
  kayak: { name: 'r', a: 5, b: 3, target: 21, read: 3.5, options: ['3', '3,5', '3,6', '4'], hours: 6 },
};
const { squash: SQ, piscine: PI, branches: BR, kayak: KA } = BOARD;

const affine =
  ({ a, b }) =>
  (x) =>
    a * x + b;
const s = affine(SQ);
const r = affine(KA);
/** The machine: the product of its two branches. */
export const k = (x) => BR.factors.reduce((v, [a, b]) => v * (a * x + b), 1);
/** A number written on a card (« 3,6 », « −1 ») → its value. */
export const cardValue = (o) => Number(String(o).replace(',', '.').replace('−', '-'));
const signed = (n) => (n < 0 ? `(${texFr(n)})` : texFr(n));
const exprTex = ({ a, b }) => `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
const calc = (F, f) => (x) =>
  `${F.name}(${texFr(x)}) = ${F.a} \\times ${texFr(x)} ${F.b < 0 ? '-' : '+'} ${Math.abs(F.b)} = ${texFr(f(x))}`;
const branchTex = ([a, b]) => `${a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
const kTex = BR.factors.map((f) => `(${branchTex(f)})`).join('');
const kCalc = (x) =>
  `${BR.name}(${texFr(x)}) = ${BR.factors.map(([a, b]) => signed(a * x + b)).join(' \\times ')} = ${texFr(k(x))}`;
const euros = (n) => `${formatFr(n)} €`;

// the answers, computed
const SQ_X = (SQ.target - SQ.b) / SQ.a;
const PI_X = (PI.target - PI.b) / PI.a;
const ZEROS = BR.options.filter((x) => k(x) === 0);
const KA_X = (KA.target - KA.b) / KA.a;
const KA_RIGHT = KA.options.filter((o) => r(cardValue(o)) === KA.target);

/** The tape of a ticket: the part per hour unknown, the part paid once, the whole known. */
const ticketTape = (F, after) => ({
  kind: 'tape',
  parts: [
    after ? { label: `${F.a} × ${after}`, value: F.a * after } : { label: `${F.a}x`, unknown: true },
    { label: String(F.b), value: F.b },
  ],
  whole: { label: String(F.target), value: F.target },
  ariaLabel: `Schéma en barre du ticket de ${F.target} euros : ${F.a} euros par heure, puis ${F.b} euros payés une fois.`,
});
/** The tape of the pool's ticket: what was paid and what the card took off make the price of the entries. */
const poolTape = (after) => ({
  kind: 'tape',
  parts: [
    { label: String(PI.target), value: PI.target },
    { label: String(-PI.b), value: -PI.b },
  ],
  whole: after ? { label: `${PI.a} × ${after}`, value: PI.a * after } : { label: `${PI.a}x`, unknown: true },
  ariaLabel: `Schéma en barre : le ticket de ${PI.target} euros et les ${-PI.b} euros retirés font le prix des entrées.`,
});
/** The repère of the machine: axes and grid; with `curve`, its broken line through the points computed every step. */
const xs = Array.from({ length: Math.round((BR.to - BR.from) / BR.step) + 1 }, (_, i) => BR.from + i * BR.step);
/** The frame of the repère, the same before and after the check (the cards do not move). */
const FRAME = { U: [-2.5, -2.5], V: [3.5, 1.5] };
/**
 * The machine BEFORE the check, as a diagram (2026-12-03): the number $x$ goes in, each branch computes, the product
 * comes out. Drawn as lines in a repère, each branch crossed the horizontal axis at its own zero — the answer, read
 * before the class had computed it. Here no axis, no value: boxes, what each one computes, and the output asked.
 * It is drawn as wide as the repère after it (`board.test.js`), so the cards do not move at the check.
 */
export function machineFigure() {
  const points = {};
  const segments = [];
  const polygons = [];
  const box = (id, [x0, y0, x1, y1], label, tone) => {
    const c = ['a', 'b', 'c', 'd'].map((k) => `${id}${k}`);
    [points[c[0]], points[c[1]], points[c[2]], points[c[3]]] = [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ];
    polygons.push({ points: c, tone });
    segments.push({ from: c[3], to: c[2], label, tone }); // the label stands above the box
    segments.push({ from: c[2], to: c[1], tone }, { from: c[1], to: c[0], tone }, { from: c[0], to: c[3], tone });
    points[`${id}L`] = [x0, (y0 + y1) / 2];
    points[`${id}R`] = [x1, (y0 + y1) / 2];
  };
  box('i', [0, 1.6, 1, 2.4], 'x', 'slate');
  BR.factors.forEach((f, n) =>
    box(
      `b${n}`,
      n ? [2.2, 0, 4.6, 0.8] : [2.2, 3.2, 4.6, 4],
      branchTex(f).replace(' - ', ' − '),
      n ? 'emerald' : 'indigo',
    ),
  );
  box('p', [5.8, 1.6, 6.8, 2.4], '×', 'slate');
  box('o', [7.8, 1.6, 8.8, 2.4], '0 ?', 'rose');
  segments.push(
    { from: 'iR', to: 'b0L', tone: 'slate' },
    { from: 'iR', to: 'b1L', tone: 'slate' },
    { from: 'b0R', to: 'pL', tone: 'slate' },
    { from: 'b1R', to: 'pL', tone: 'slate' },
    { from: 'pR', to: 'oL', tone: 'slate' },
  );
  return {
    points,
    segments,
    polygons,
    hidden: Object.keys(points),
    // as wide on the board as the repère after it, whose axis ticks (its smallest labels) widen it (`board.test.js`)
    maxWidth: 622,
    ariaLabel:
      'La machine : le nombre x entre, une branche calcule x + 1, l’autre x − 2, puis la machine multiplie les deux résultats.',
  };
}
/** The repère of the machine AFTER the check: axes, grid and the curve of the product through the points computed. */
const repere = () => {
  const points = { ...FRAME };
  xs.forEach((x, i) => (points[`c${i}`] = [x, k(x)]));
  return {
    points,
    segments: xs.slice(1).map((_, i) => [`c${i}`, `c${i + 1}`]),
    hidden: Object.keys(points),
    axes: true,
    grid: true,
    maxWidth: 300,
    ariaLabel: 'Repère : la courbe de la machine à deux branches.',
  };
};
/** The kayak's curve: its points every hour, joined. */
const kayakChart = () => ({
  kind: 'chart',
  type: 'line',
  ariaLabel: 'Courbe du prix de la location de kayak, en euros, en fonction de la durée, en heures.',
  xTitle: 'durée (h)',
  yTitle: 'prix (€)',
  x: { min: 0, max: KA.hours, step: 1 },
  y: { max: 35, step: 5, minor: 5 },
  points: Array.from({ length: KA.hours + 1 }, (_, x) => [x, r(x)]),
});

/** The words of the cards: hours, entries and numbers, never planks (A10). */
const SQ_WORDS = { card: 'Heures', held: `Ticket de ${SQ.target}\u00a0€`, fell: 'Un autre ticket' };
const PI_WORDS = { card: 'Entrées', held: `Ticket de ${PI.target}\u00a0€`, fell: 'Un autre ticket' };
const BR_WORDS = { card: 'Nombre', held: 'Il sort 0', fell: 'Il sort un autre nombre' };
const KA_WORDS = { card: 'Heures', held: `Image ${KA.target}`, fell: 'Une autre image' };

export const SCRIPT = {
  title: 'Trouver un antécédent par le calcul',
  steps: [
    // 0 · the real situation the gallery opens with: a ticket of 31 € at the meal kiosk (`world/yard.js › PIPES[0]`)
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Un ticket sur la table',
      text: `Un ticket traîne sur la table : total ${euros(OPENING.target)}. La borne du restaurant compte $${OPENING.perMenu}$ € par menu, puis ajoute $${OPENING.delivery}$ € de livraison.`,
      facts: [...PIPE.fn.labels, `$${OPENING.target}$ € au total`],
      question: 'Combien de menus ont été commandés ?',
      after: `$${OPENING.perMenu} \\times ${OPENING.menus} + ${OPENING.delivery} = ${meal(OPENING.menus)}$ : $${OPENING.menus}$ menus.`,
      cue: 'Qui a trouvé ? Comment le vérifier avec la borne ?',
    },
    // 1 · the ticket known: how many hours?
    {
      id: 'le-squash',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le ticket du squash',
      text: `Au squash, le terrain coûte $${SQ.a}$\u00a0€ l’heure, puis $${SQ.b}$\u00a0€ pour louer les raquettes : $${SQ.name}(x) = ${exprTex(SQ)}$. Le ticket affiche ${euros(SQ.target)}.`,
      question: 'Combien d’heures ont été jouées ?',
      a: SQ.target,
      options: SQ.options,
      answer: [SQ_X],
      figure: ticketTape(SQ, null),
      figureAfter: ticketTape(SQ, SQ_X),
      words: SQ_WORDS,
      after: `$${exprTex(SQ)} = ${SQ.target}$, donc $${SQ.a}x = ${SQ.target - SQ.b}$, donc $x = ${SQ_X}$. Et $${calc(SQ, s)(SQ_X)}$.`,
      cue: 'Qui a retiré les 5\u00a0€ avant de diviser ? Pourquoi dans cet ordre ?',
    },
    {
      id: 'la-piscine',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le ticket de la piscine',
      text: `À la piscine, l’entrée coûte $${PI.a}$\u00a0€, et la carte de fidélité retire $${-PI.b}$\u00a0€ au total : $${PI.name}(x) = ${exprTex(PI)}$. Le ticket affiche ${euros(PI.target)}.`,
      question: 'Combien d’entrées ont été payées ?',
      a: PI.target,
      options: PI.options,
      answer: [String(PI_X)],
      figure: poolTape(null),
      figureAfter: poolTape(PI_X),
      words: PI_WORDS,
      after: `$${exprTex(PI)} = ${PI.target}$, donc $${PI.a}x = ${PI.target - PI.b}$, donc $x = ${PI_X}$. Avec $7{,}4$, on a retiré $${-PI.b}$ au lieu de l’ajouter ; avec $9{,}2$, on a oublié les $${-PI.b}$\u00a0€ ; $55$ est le prix des entrées, pas leur nombre.`,
      cue: 'Peut-on payer 7,4 entrées ? Que dit ce nombre du calcul ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['résoudre'],
      cue: 'Avec le squash : combien d’heures pour un ticket de 93\u00a0€ ?',
    },
    // 2 · the machine with two branches
    {
      id: 'deux-branches',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'La machine à deux branches',
      text: `Une machine calcule $x + 1$ sur une branche, $x - 2$ sur l’autre, puis multiplie les deux résultats : $${BR.name}(x) = ${kTex}$.`,
      question: 'Quels nombres font sortir $0$ ?',
      a: 0,
      options: BR.options.map((x) => formatFr(x)),
      answer: ZEROS.map((x) => formatFr(x)),
      figure: machineFigure(),
      figureAfter: repere(),
      words: BR_WORDS,
      after: `${BR.options.map((x) => `$${kCalc(x)}$`).join(' ; ')}. La machine sort $0$ quand une des deux branches donne $0$.`,
      cue: 'Pourquoi 0 ne fait-il pas sortir 0 ? Que donne chaque branche ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['facteur'],
      cue: 'Quels sont les antécédents de 0 par $(x - 6)(x + 4)$ ?',
    },
    // 3 · a reading on a curve
    {
      id: 'la-lecture',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'La lecture de Hugo',
      text: `Un kayak se loue $${KA.a}$\u00a0€ l’heure, plus $${KA.b}$\u00a0€ pour le gilet : $${KA.name}(x) = ${exprTex(KA)}$. Sur la courbe, Hugo lit qu’avec ${euros(KA.target)} on pagaie environ $${texFr(KA.read)}$ heures.`,
      question: `Lequel de ces nombres a pour image $${KA.target}$ par $${KA.name}$ ?`,
      a: KA.target,
      options: KA.options,
      answer: KA_RIGHT,
      figure: kayakChart(),
      words: KA_WORDS,
      after: `${KA.options.map((o) => `$${calc(KA, r)(cardValue(o))}$`).join(' ; ')}. La lecture de Hugo est proche, mais $${KA.name}(${texFr(KA.read)}) \\neq ${KA.target}$ : il faut $x = ${texFr(KA_X)}$.`,
      cue: 'Sur la courbe, distingue-t-on 3,5 de 3,6 ? Comment trancher ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['exacte'],
      cue: 'Hugo lit 4 heures pour 23\u00a0€ : sa lecture tient-elle ?',
    },
    // the copybook
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [KEYS[0], KEYS[1]],
      cue: 'Après la copie : qui trouve l’antécédent de 37 par $s$, sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [KEYS[2]],
      cue: 'Après la copie : une lecture suffit-elle à répondre au brevet ?',
    },
  ],
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  squash: SQ_X,
  piscine: PI_X,
  zeros: ZEROS,
  kayak: KA_X,
  kayakRead: r(KA.read),
  curveXs: xs,
};
