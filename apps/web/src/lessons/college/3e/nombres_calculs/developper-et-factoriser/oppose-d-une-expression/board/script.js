/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: a slab of length $x$ is a « bande », a
 * slab 1 is a « petite dalle », a hatched slab is « à retirer ». The hour opens on a customer of the board (her OWN
 * orders, never the student's): she cancels her whole order, then gives back part of it, then several customers give
 * back the same lot. The three keys, in the order of the student's yard, each PROVED by the slabs before its name:
 *   1 cancel a whole order: EVERY slab is taken back, the hatched ones come back « à poser » (`oppose`);
 *   2 part of an order comes back: a minus before the bracket turns each of its slabs (`parenthese`);
 *   3 the same lot given back by several customers: the negative factor multiplies each term, signs included
 *     (`facteur-negatif`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the slabs of the order, drawn by the practice space's
 * StatementFigure — a plane figure of rectangles, indigo « à poser », rose and hatched « à retirer »): the slab yard
 * gives the board no `boardAsk`, and a station without a figure would draw the divisor isles' plank bridges under its
 * cards (`lessonScripts.js › askProof`). Its cards are ONE signed number or ONE count (`words`), never an expression:
 * the board writes a card's value as plain text (`LessonBoard.jsx › AskCard`), and every expression is KaTeX — in the
 * station's text and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, the world's words and numbers, `OPENING` = the yard's `ORDER`):
 * a customer orders 2x + 3 and cancels everything — a plain card, never a bridge (`lessonScripts.js › situationProof`).
 * Every other number is the board's own (`BOARD`), never the yard's, the revision page's nor the bank's; `board.test.js` computes every one of them. A `cue` is at most 70
 * characters as read (`authoring/test/suites.js › readText`), a formula in `$…/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: a slab of length $x$ is a « bande », a
 * slab 1 is a « petite dalle », a hatched slab is « à retirer ». The hour opens on a customer of the board (her OWN
 * orders, never the student's): she cancels her whole order, then gives back part of it, then several customers give
 * back the same lot. The three keys, in the order of the student's yard, each PROVED by the slabs before its name:
 *   1 cancel a whole order: EVERY slab is taken back, the hatched ones come back « à poser » (`oppose`);
 *   2 part of an order comes back: a minus before the bracket turns each of its slabs (`parenthese`);
 *   3 the same lot given back by several customers: the negative factor multiplies each term, signs included
 *     (`facteur-negatif`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the slabs of the order, drawn by the practice space's
 * StatementFigure — a plane figure of rectangles, indigo « à poser », rose and hatched « à retirer »): the slab yard
 * gives the board no `boardAsk`, and a station without a figure would draw the divisor isles' plank bridges under its
 * cards (`lessonScripts.js › askProof`). Its cards are ONE signed number or ONE count (`words`), never an expression:
 * the board writes a card's value as plain text (`LessonBoard.jsx › AskCard`), and every expression is KaTeX — in the
 * station's text and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, the world's words and numbers, `OPENING` = the yard's `ORDER`):
 * a customer orders 2x + 3 and cancels everything — a plain card, never a bridge (`lessonScripts.js › situationProof`).
 * Every other number is the board's own (`BOARD`), never the yard's, the revision page's nor the bank's; `board.test.js` computes every one of them. A `cue` is at most 70
; nothing the class reads before a name holds that name (the words of each key are listed in
 * the test).
 */
import { fr, frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The three keys of the lesson (the tablets of the student's yard), in the order of his road. */
export const KEYS = ['oppose', 'parenthese', 'facteur-negatif'];

/**
 * The board's numbers — ONE place: the script, the memo and the tests read them from here. An expression a·x + b is
 * [a, b]; a bracket preceded by a sign or a factor is { k, of: [a, b] }.
 */
export const BOARD = {
  /** 1 · the customer cancels her whole order: 5 strips and 6 small slabs. */
  cancel: [5, 6],
  /** 1 · a second order with slabs to take away: 4 strips à poser, 9 small slabs à retirer. */
  mixed: [4, -11],
  /** 2 · on the table, then the customer gives back a part: a − (b + c). */
  part: { table: [8, 7], back: [3, 2] },
  /** 2 · the part given back holds slabs à retirer: a − (b − c). */
  partMixed: { table: [6, 1], back: [2, -5] },
  /** 3 · two customers give back the same lot: −2(3x − 7). */
  twice: { k: -2, of: [3, -7] },
  /** 3 · on the table, and three customers give back the same lot: a − 3(b + c). */
  thrice: { table: [5, 0], k: -3, of: [1, 4] },
};
const { cancel: C, mixed: M, part: P, partMixed: Q, twice: T, thrice: R } = BOARD;
/** The yard's opening order (`world/yard.js › ORDER`, its story « La commande »): 2 strips and 3 small slabs, 2x + 3. */
export const OPENING = [2, 3];

// ── the arithmetic of a·x + b ──
const add = (u, v) => [u[0] + v[0], u[1] + v[1]];
const scale = (k, u) => [k * u[0], k * u[1]];
const neg = (u) => scale(-1, u);
/** a·x + b in LaTeX: « 4x - 9 », « -x + 3 », « x », « 7 ». */
export function lin([a, b]) {
  const head = a === 0 ? '' : a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  if (!head) return `${b}`;
  return b === 0 ? head : `${head} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
}
/** A card: a signed number as plain text, the minus sign U+2212 (« +6 », « −9 »). */
export const signed = (n) => (n < 0 ? `−${-n}` : `+${n}`);
/** A count of slabs, agreed. */
const slabs = (n, one = 'dalle', many = 'dalles') => `${n} ${Math.abs(n) < 2 ? one : many}`;

// ── the FIGURES: the slabs of an order, drawn as rectangles (y up, free units) ──
/** A strip is drawn LONG units long: any length but 1 (the length $x$ is not known). */
const LONG = 3;
const GAP = 0.3;
const SIZE = { sq: [LONG, LONG], strip: [LONG, 1], unit: [1, 1] };
/** Small slabs in rows of at most this many. */
const UNITS_A_ROW = 5;
/**
 * The slabs of an expression a·x + b as groups [kind, count, à retirer?]: the strips, then the small slabs.
 * → [['strip', 4, false], ['unit', 9, true]]
 */
export const groupsOf = ([a, b]) =>
  [
    ['strip', Math.abs(a), a < 0],
    ['unit', Math.abs(b), b < 0],
  ].filter((g) => g[1] > 0);
/**
 * A figure of slabs (a bank sheet's `statement.figure`, plane): `lines` of groups, one line under the other; in a line,
 * the groups left to right — strips stacked, small slabs in rows. Indigo: « à poser »; rose with a diagonal: « à
 * retirer » (the yard's hatching). Every point is a corner, none named (`hidden`). The first strip and the first small
 * slab of the figure carry the length of their top edge (« x », « 1 »): the class reads what each slab is.
 */
export function slabFigure(lines, ariaLabel) {
  const points = {};
  const hidden = [];
  const segments = [];
  const polygons = [];
  let n = 0;
  const pt = (x, y) => {
    const id = `p${(n += 1)}`;
    points[id] = [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
    hidden.push(id);
    return id;
  };
  const named = new Set();
  const slab = (x, y, [w, h], away, k) => {
    const tone = away ? 'rose' : 'indigo';
    const c = [pt(x, y), pt(x + w, y), pt(x + w, y - h), pt(x, y - h)];
    polygons.push({ points: c, tone });
    c.forEach((from, i) => {
      const edge = { from, to: c[(i + 1) % 4], tone };
      // the top edge of the first slab of its kind: its length, above it
      if (i === 0 && !named.has(k)) {
        named.add(k);
        Object.assign(edge, { label: k === 'unit' ? '1' : 'x', labelSide: -1 });
      }
      segments.push(edge);
    });
    if (away) segments.push({ from: c[0], to: c[2], tone });
  };
  let top = 0;
  for (const line of lines) {
    let left = 0;
    let deepest = 0;
    for (const [k, count, away] of line) {
      const [w, h] = SIZE[k];
      const across = k === 'unit' ? Math.min(count, UNITS_A_ROW) : 1;
      for (let i = 0; i < count; i += 1) {
        const col = k === 'unit' ? i % UNITS_A_ROW : 0;
        const row = k === 'unit' ? Math.floor(i / UNITS_A_ROW) : i;
        slab(left + col * (w + GAP), top - row * (h + GAP), [w, h], away, k);
      }
      const rows = k === 'unit' ? Math.ceil(count / UNITS_A_ROW) : count;
      deepest = Math.max(deepest, rows * (h + GAP));
      left += across * (w + GAP) + 1;
    }
    top -= deepest + 1;
  }
  return { points, segments, polygons, hidden, ariaLabel: fr(ariaLabel), maxWidth: 300 };
}

// 0 · the yard's order, cancelled
const O_SLIP = neg(OPENING);
// 1 · cancel the whole order: the slip that leaves nothing
const C_SLIP = neg(C);
const M_SLIP = neg(M);
// 2 · a part given back
const P_LEFT = add(P.table, neg(P.back));
const Q_LEFT = add(Q.table, neg(Q.back));
/** The slip of a minus before the bracket that turns only its first slab: a − b + c (the yard's mistake). */
const Q_FIRST_ONLY = [Q.table[0] - Q.back[0], Q.table[1] + Q.back[1]];
// 3 · a negative factor
const T_OUT = scale(T.k, T.of);
const R_OUT = add(R.table, scale(R.k, R.of));

/** The words of the cards (A10): never a plank's « Planche / Tient / S’effondre ». */
const COUNT = { card: 'Dalles', held: 'Rien ne reste', fell: 'Il reste des dalles' };
const NUMBER = { card: 'Le nombre seul', held: 'Les dalles le confirment', fell: 'Les dalles disent autre chose' };
/** A card's label is a word, written plain: it holds no formula. */
const LEFT = { card: 'Bandes', held: 'C’est ce qui reste', fell: 'Les dalles disent autre chose' };

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({ ...s, ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, frAll(s[k])])) });

export const SCRIPT = {
  title: 'L’opposé d’une expression et les parenthèses',
  steps: [
    // 0 · the yard's own situation: its customer, its order, the call that cancels it
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'La commande du client',
      text: `Un client commande pour sa terrasse ${OPENING[0]} bandes de longueur $x$ et ${OPENING[1]} petites dalles : $${lin(OPENING)}$. Puis il appelle : « Finalement, j’annule TOUT. »`,
      figure: slabFigure(
        [groupsOf(OPENING)],
        `La commande : ${OPENING[0]} bandes et ${OPENING[1]} petites dalles à poser`,
      ),
      facts: [`$${lin(OPENING)}$`, `${OPENING[0]} bandes de longueur $x$`, `${OPENING[1]} petites dalles`],
      question: 'Qu’écrit-on sur le bon d’annulation pour que, ajouté à la commande, il ne reste rien ?',
      after: `$${lin(O_SLIP)}$ : les ${OPENING[0]} bandes et les ${OPENING[1]} petites dalles repartent, et $(${lin(OPENING)}) + (${lin(O_SLIP)}) = 0$.`,
      cue: 'Il annule tout : que doit reprendre le chantier ?',
    },
    // 1 · cancel a whole order
    {
      id: 'annuler',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une commande annulée',
      text: `Une cliente a commandé $${lin(C)}$ dalles : ${C[0]} bandes de longueur $x$ et ${C[1]} petites dalles. Elle annule tout. Le bon d’annulation, ajouté à la commande, ne doit rien laisser sur la table.`,
      figure: slabFigure([groupsOf(C)], `La commande : ${C[0]} bandes et ${C[1]} petites dalles à poser`),
      question: 'Combien de dalles le bon d’annulation doit-il reprendre ?',
      options: [String(C[0]), String(C[1]), String(C[0] + C[1])],
      answer: [String(C[0] + C[1])],
      words: COUNT,
      after: `Toutes les ${C[0] + C[1]} : chaque dalle rencontre une dalle de signe contraire. Le bon s’écrit $${lin(C_SLIP)}$, et $(${lin(C)}) + (${lin(C_SLIP)}) = 0$.`,
      cue: `Qui reprend seulement les bandes ? Que reste-t-il alors sur la table ?`,
    },
    {
      id: 'annuler-hachurees',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Des dalles à retirer dans la commande',
      text: `Une autre commande : $${lin(M)}$. Elle a ${M[0]} bandes à poser et ${-M[1]} petites dalles hachurées, à retirer. Le client l’annule aussi.`,
      figure: slabFigure([groupsOf(M)], `La commande : ${M[0]} bandes à poser et ${-M[1]} petites dalles à retirer`),
      question: 'Sur le bon d’annulation, quel nombre seul écrit-on ?',
      options: [signed(M[1]), signed(-M[1]), signed(M[0])],
      answer: [signed(-M[1])],
      words: NUMBER,
      after: `$${lin(M_SLIP)}$ : les ${M[0]} bandes deviennent à retirer, les ${-M[1]} petites dalles hachurées deviennent à poser. Contrôle : $(${lin(M)}) + (${lin(M_SLIP)}) = 0$.`,
      cue: 'Une dalle à retirer, annulée : on la pose ou on la retire ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['-a - b', '-a + b'],
      cue: 'Qui écrit l’opposé de $7x - 3$, puis le contrôle par une somme ?',
    },
    // 2 · part of the order comes back
    {
      id: 'rendre',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le client en rend une partie',
      text: `Sur la table : $${lin(P.table)}$ dalles. Le client en rend $${lin(P.back)}$ : on écrit $${lin(P.table)} - (${lin(P.back)})$.`,
      figure: slabFigure(
        [groupsOf(P.table), groupsOf(P.back)],
        `En haut, la table : ${P.table[0]} bandes et ${P.table[1]} petites dalles ; en bas, le lot rendu : ${P.back[0]} bandes et ${P.back[1]} petites dalles`,
      ),
      question: 'Combien de petites dalles restent sur la table ?',
      options: [String(P_LEFT[1]), String(P.table[1] + P.back[1]), String(P.table[1])],
      answer: [String(P_LEFT[1])],
      words: { ...LEFT, card: 'Petites dalles' },
      after: `Chaque dalle rendue arrive comme son contraire : $${lin(P.table)} - (${lin(P.back)}) = ${lin(P.table)} - ${P.back[0]}x - ${P.back[1]} = ${lin(P_LEFT)}$.`,
      cue: 'Le lot rendu a deux sortes de dalles : combien de signes changent ?',
    },
    {
      id: 'rendre-hachurees',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Il rend des dalles à retirer',
      text: `Sur la table : $${lin(Q.table)}$. Le client rend $${lin(Q.back)}$ : ${Q.back[0]} bandes et ${-Q.back[1]} petites dalles hachurées. On écrit $${lin(Q.table)} - (${lin(Q.back)})$.`,
      figure: slabFigure(
        [groupsOf(Q.table), groupsOf(Q.back)],
        `En haut, la table : ${Q.table[0]} bandes et ${slabs(Q.table[1], 'petite dalle', 'petites dalles')} ; en bas, le lot rendu : ${Q.back[0]} bandes et ${-Q.back[1]} petites dalles à retirer`,
      ),
      question: 'Une fois tout réduit, quel nombre seul reste-t-il ?',
      options: [signed(Q_LEFT[1]), signed(Q_FIRST_ONLY[1]), signed(Q.table[1])],
      answer: [signed(Q_LEFT[1])],
      words: NUMBER,
      after: `Rendre une dalle à retirer, c’est en poser une : $${lin(Q.table)} - (${lin(Q.back)}) = ${lin(Q.table)} - ${Q.back[0]}x + ${-Q.back[1]} = ${lin(Q_LEFT)}$. En gardant le $-${-Q.back[1]}$, on trouverait $${lin(Q_FIRST_ONLY)}$.`,
      cue: 'Que devient le $-5$ du lot rendu ? Qui le montre avec les dalles ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['a - b + c'],
      cue: 'Et avec un $+$ devant : $6x + (2x - 5)$ ? Qui change un signe ?',
    },
    // 3 · the same lot, several times
    {
      id: 'deux-clients',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Deux clients rendent le même lot',
      text: `Deux clients rendent chacun le lot $${lin(T.of)}$ : ${T.of[0]} bandes et ${-T.of[1]} petites dalles hachurées. Ce qui part de la table s’écrit $${T.k}(${lin(T.of)})$.`,
      figure: slabFigure(
        [groupsOf(T.of), groupsOf(T.of)],
        `Deux fois le même lot : ${T.of[0]} bandes et ${-T.of[1]} petites dalles à retirer`,
      ),
      question: 'Une fois développé, quel nombre seul obtient-on ?',
      options: [signed(T_OUT[1]), signed(-T_OUT[1]), signed(T.of[1])],
      answer: [signed(T_OUT[1])],
      words: NUMBER,
      after: `$${T.k} \\times ${T.of[0]}x = ${T_OUT[0]}x$ et $${T.k} \\times (${T.of[1]}) = ${T_OUT[1]}$ : $${T.k}(${lin(T.of)}) = ${lin(T_OUT)}$. Les ${-2 * T.of[1]} petites dalles hachurées rendues deviennent à poser.`,
      cue: 'Combien de bandes partent ? Les petites dalles : posées ou retirées ?',
    },
    {
      id: 'trois-clients',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Trois clients et une table',
      text: `Sur la table : $${lin(R.table)}$. Trois clients rendent chacun le lot $${lin(R.of)}$ : on écrit $${lin(R.table)} - 3(${lin(R.of)})$.`,
      figure: slabFigure(
        [groupsOf(R.table), groupsOf(R.of), groupsOf(R.of), groupsOf(R.of)],
        `En haut, la table : ${R.table[0]} bandes ; en dessous, trois fois le lot rendu : une bande et ${R.of[1]} petites dalles`,
      ),
      question: 'Une fois tout réduit, combien de bandes restent sur la table ?',
      options: [String(R_OUT[0]), String(R.table[0] - R.of[0]), String(R.table[0] + 3 * R.of[0])],
      answer: [String(R_OUT[0])],
      words: LEFT,
      after: `$-3 \\times x = -3x$ et $-3 \\times ${R.of[1]} = ${R.k * R.of[1]}$ : $${lin(R.table)} - 3(${lin(R.of)}) = ${lin(R.table)} - 3x - ${-R.k * R.of[1]} = ${lin(R_OUT)}$.`,
      cue: 'Le facteur multiplie-t-il la bande seule, ou tout le lot ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['-ka + kb'],
      cue: 'Qui développe $-4(x - 6)$ ? Que devient le $-6$ ?',
    },
    // the copybook: two pages
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [KEYS[0], KEYS[1]],
      cue: 'Après la copie : qui supprime la parenthèse de $9x - (x - 4)$ ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [KEYS[2]],
      cue: 'Après la copie : quand un signe change-t-il ? Et quand non ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  opening: { slip: O_SLIP },
  cancel: { slip: C_SLIP, count: C[0] + C[1] },
  mixed: { slip: M_SLIP },
  part: { left: P_LEFT },
  partMixed: { left: Q_LEFT, firstOnly: Q_FIRST_ONLY },
  twice: { out: T_OUT },
  thrice: { out: R_OUT },
  /**
   * The calculations the board ASKS, in LaTeX, for the tests of foreign numbers: none may be one the bank, the yard or
   * the revision page writes (a lone a·x + b recurs everywhere in this chapter: what is the board's own is the question).
   */
  asked: [
    `-(${lin(C)})`,
    `-(${lin(M)})`,
    `${lin(P.table)} - (${lin(P.back)})`,
    `${lin(Q.table)} - (${lin(Q.back)})`,
    `${T.k}(${lin(T.of)})`,
    `${lin(R.table)} - 3(${lin(R.of)})`,
  ],
};
