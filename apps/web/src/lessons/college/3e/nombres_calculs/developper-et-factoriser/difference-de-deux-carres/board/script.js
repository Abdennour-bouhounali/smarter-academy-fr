/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: a SQUARE terrace with a square pond
 * dug in its corner, slabs that arrive on rectangular pallets (« une palette, c’est longueur × largeur »), grands
 * carrés, bandes and dalles 1, a hatched slab « à retirer ». The hour's terraces are the board's own (never the
 * student's). The three keys, in the order of the student's yard, each PROVED before its name:
 *   1 a terrace (a + b) by (a − b): the strips à poser and à retirer cancel in pairs, a² − b² is left
 *     (`somme-difference`);
 *   2 a square terrace with a pond in its corner: what is left, cut and turned, makes ONE rectangle, (a + b) by (a − b)
 *     (`factoriser`);
 *   3 a square terrace of side a + b, then a − b: the two equal bands and the corner (`carres`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the terrace in its term blocks — the tiling, which shows
 * the answer, is its `figureAfter` — or the terrace and its pond, drawn by
 * the practice space's StatementFigure — indigo « à poser », rose and hatched « à retirer »; the pond's station shows
 * the ONE rectangle once the class has checked, `figureAfter`): the slab yard gives the board no `boardAsk`, and a
 * station without a figure would draw the divisor isles' plank bridges under its cards (`lessonScripts.js ›
 * askProof`). Its cards are ONE number (`words`), never an expression: a card is a lone number, written
 * plain; the question and every expression go through KaTeX (`LessonBoard.jsx › Ask`, `mathy`), in the station's text, its question and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, its story « La terrasse », in its letters): a square terrace
 * of side a, a square pond of side b in a corner, pallets that are rectangles — can what is left, a² − b², be ONE
 * rectangle? A plain card with its drawing, never a bridge (`lessonScripts.js › situationProof`); no `after`: the
 * lesson answers it (key 2). Every number is the board's own (`BOARD`), never the yard's, the revision page's nor the
 * bank's; `board.test.js` computes every one of them. A `cue` is at most 70
 * characters as read (`authoring/test/suites.js › readText`), a formula in `$…/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: a SQUARE terrace with a square pond
 * dug in its corner, slabs that arrive on rectangular pallets (« une palette, c’est longueur × largeur »), grands
 * carrés, bandes and dalles 1, a hatched slab « à retirer ». The hour's terraces are the board's own (never the
 * student's). The three keys, in the order of the student's yard, each PROVED before its name:
 *   1 a terrace (a + b) by (a − b): the strips à poser and à retirer cancel in pairs, a² − b² is left
 *     (`somme-difference`);
 *   2 a square terrace with a pond in its corner: what is left, cut and turned, makes ONE rectangle, (a + b) by (a − b)
 *     (`factoriser`);
 *   3 a square terrace of side a + b, then a − b: the two equal bands and the corner (`carres`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the terrace in its term blocks — the tiling, which shows
 * the answer, is its `figureAfter` — or the terrace and its pond, drawn by
 * the practice space's StatementFigure — indigo « à poser », rose and hatched « à retirer »; the pond's station shows
 * the ONE rectangle once the class has checked, `figureAfter`): the slab yard gives the board no `boardAsk`, and a
 * station without a figure would draw the divisor isles' plank bridges under its cards (`lessonScripts.js ›
 * askProof`). Its cards are ONE number (`words`), never an expression: the board writes a card's value and the question
 * as plain text (`LessonBoard.jsx › Ask`); every expression is KaTeX, in the station's text and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, its story « La terrasse », in its letters): a square terrace
 * of side a, a square pond of side b in a corner, pallets that are rectangles — can what is left, a² − b², be ONE
 * rectangle? A plain card with its drawing, never a bridge (`lessonScripts.js › situationProof`); no `after`: the
 * lesson answers it (key 2). Every number is the board's own (`BOARD`), never the yard's, the revision page's nor the
 * bank's; `board.test.js` computes every one of them. A `cue` is at most 70
; nothing the class reads before a name holds that name (the words of each key are listed in
 * the test).
 */
import { fr, frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The three keys of the lesson (the tablets of the student's yard), in the order of his road. */
export const KEYS = ['somme-difference', 'factoriser', 'carres'];

/** The board's numbers — ONE place. A factor a·x + b is [a, b]; a product of two factors is [[a, b], [c, d]]. */
export const BOARD = {
  /** 1 · the terrace 2x + 1 by 2x − 1 */
  pair: [
    [2, 1],
    [2, -1],
  ],
  /** 1 · the terrace 3x + 7 by 3x − 7 */
  wide: [
    [3, 7],
    [3, -7],
  ],
  /** 2 · a square terrace of 11 m with a square pond of 4 m in its corner */
  pond: { a: 11, b: 4 },
  /** 2 · an order to put on ONE pallet: 4x² − 81 = (2x)² − b² */
  factor: { a2: 4, b2: 81 },
  /** 3 · a square terrace of side 3x + 1 */
  sum: [3, 1],
  /** 3 · a square terrace of side x − 8 */
  diff: [1, -8],
};
const { pair: P, wide: W, pond: D, factor: F, sum: S, diff: E } = BOARD;

// ── the arithmetic ──
/** (a·x + b)(c·x + d) → [ac, ad + bc, bd]. */
export const times = ([a, b], [c, d]) => [a * c, a * d + b * c, b * d];
/** a·x + b in LaTeX: « x + 5 », « 3x - 4 ». */
export function lin([a, b]) {
  const head = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  return b === 0 ? head : `${head} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
}
/** a·x² + b·x + c in LaTeX: « x^{2} - 25 », « 4x^{2} + 12x + 9 ». */
export function quad([a, b, c]) {
  const out = [];
  const term = (k, tail) => {
    if (k === 0) return;
    const mag = Math.abs(k) === 1 && tail ? '' : `${Math.abs(k)}`;
    out.push({ neg: k < 0, t: `${mag}${tail}` });
  };
  term(a, 'x^{2}');
  term(b, 'x');
  term(c, '');
  return out.map((p, i) => (i === 0 ? `${p.neg ? '-' : ''}${p.t}` : `${p.neg ? '-' : '+'} ${p.t}`)).join(' ');
}
/** « (x + 5)(x - 5) » in LaTeX. */
export const prod = ([u, v]) => `(${lin(u)})(${lin(v)})`;
/** The whole square root of n, or null. */
export const root = (n) => {
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? r : null;
};

// ── the FIGURES (a bank sheet's `statement.figure`, plane; y up, free units; every point a corner, none named) ──
/** A side of length $x$ is drawn LONG units long: any length but 1 (the length $x$ is not known). */
const LONG = 3;
const GAP = 0.15;
/** The bands of a side a·x + b: |a| bands of length $x$, then |b| bands of length 1, each with its sign. */
export const bandsOf = ([a, b]) => [
  ...Array.from({ length: Math.abs(a) }, () => ({ len: LONG, x: true, neg: a < 0 })),
  ...Array.from({ length: Math.abs(b) }, () => ({ len: 1, x: false, neg: b < 0 })),
];
/** A figure builder: named corners (all hidden), rectangles filled and outlined, a diagonal on one « à retirer ». */
function drawing() {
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
  /** `labels`: an edge's length written outside it — 0 the top, 1 the right, 2 the bottom, 3 the left. */
  const rect = (x, y, w, h, tone, away = false, labels = {}) => {
    const k = [pt(x, y), pt(x + w, y), pt(x + w, y - h), pt(x, y - h)];
    polygons.push({ points: k, tone });
    k.forEach((from, i) =>
      segments.push({
        from,
        to: k[(i + 1) % 4],
        tone,
        ...(labels[i] != null ? { label: labels[i], labelSide: -1 } : {}),
      }),
    );
    if (away) segments.push({ from: k[0], to: k[2], tone });
  };
  const done = (ariaLabel) => ({ points, segments, polygons, hidden, ariaLabel: fr(ariaLabel), maxWidth: 300 });
  return { rect, done };
}
/** The terrace (a·x + b) × (c·x + d) tiled: each slab the product of its column's band and its row's band. */
export function terraceFigure([u, v], ariaLabel) {
  const d = drawing();
  let top = 0;
  for (const r of bandsOf(v)) {
    let left = 0;
    for (const c of bandsOf(u)) {
      const away = r.neg !== c.neg;
      d.rect(left, top, c.len, r.len, away ? 'rose' : 'indigo', away);
      left += c.len + GAP;
    }
    top -= r.len + GAP;
  }
  return d.done(ariaLabel);
}
/** A side's parts, each with its length drawn and its label: « x », « 3x », « 7 », « −8 » (U+2212). */
const partsOf = ([a, b]) => [
  { len: Math.abs(a) * LONG, label: `${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}x` },
  ...(b === 0 ? [] : [{ len: Math.abs(b), label: `${b < 0 ? '−' : ''}${Math.abs(b)}` }]),
];
/**
 * A terrace BEFORE the check: split into its term blocks — one cell per pair of terms, each side labelled part by part,
 * ALL one neutral tone, no hatch, no slab. What each block holds, and its sign, is the class's to find; the tiling
 * (`terraceFigure`) comes once it has checked (`figureAfter`).
 */
export function blocksFigure([u, v], ariaLabel) {
  const d = drawing();
  const cols = partsOf(u);
  const rows = partsOf(v);
  let top = 0;
  rows.forEach((r, ri) => {
    let left = 0;
    cols.forEach((c, ci) => {
      d.rect(left, top, c.len, r.len, 'sky', false, {
        ...(ri === 0 ? { 0: c.label } : {}),
        ...(ci === cols.length - 1 ? { 1: r.label } : {}),
      });
      left += c.len + GAP * 2;
    });
    top -= r.len + GAP * 2;
  });
  return d.done(ariaLabel);
}
/** What a tiling holds: its large squares, its strips and its small slabs, each counted with its sign. */
export function tilesOf([u, v]) {
  const out = { sq: 0, strip: 0, unit: 0 };
  for (const r of bandsOf(v))
    for (const c of bandsOf(u)) {
      const kind = r.x && c.x ? 'sq' : r.x || c.x ? 'strip' : 'unit';
      out[kind] += r.neg !== c.neg ? -1 : 1;
    }
  return out;
}
/**
 * The square terrace of side a and its pond of side b in the top right corner (rose, hatched: dug). `after`: what is
 * left, cut along the pond and the piece turned — ONE rectangle a + b by a − b, its two pieces outlined.
 */
export function pondFigure({ a, b }, after = false) {
  const d = drawing();
  if (!after) {
    d.rect(0, 0, a - b, b, 'indigo');
    d.rect(a - b, 0, b, b, 'rose', true, { 1: String(b) });
    d.rect(0, -b, a, a - b, 'indigo', false, { 2: String(a) });
    return d.done(`Une terrasse carrée de ${a} mètres de côté ; dans un coin, un bassin carré de ${b} mètres`);
  }
  d.rect(0, 0, a, a - b, 'indigo', false, { 2: String(a) });
  d.rect(a, 0, b, a - b, 'emerald', false, { 1: String(a - b), 2: String(b) });
  return d.done(
    `Ce qui reste, coupé et retourné : un seul rectangle de ${a + b} mètres sur ${a - b} mètres, en deux morceaux`,
  );
}

// 1 · the sum by the difference
const P_OUT = times(...P);
/** The strips à poser of (a·x + b)(a·x − b): a·b of them, and as many à retirer. */
const P_AB = P[0][0] * P[0][1];
const W_OUT = times(...W);
// 2 · the pond, then one pallet
const D_LEFT = D.a * D.a - D.b * D.b;
const D_LONG = D.a + D.b;
const D_WIDE = D.a - D.b;
const F_A = root(F.a2);
const F_B = root(F.b2);
// 3 · the squares
const S_OUT = times(S, S);
const E_OUT = times(E, E);

/** The words of the cards (A10): never a plank's « Planche / Tient / S’effondre ». Plain text: no formula. */
const SLABS = (card) => ({ card, held: 'Les dalles le confirment', fell: 'Les dalles disent autre chose' });
const cardOf = (n) => (n < 0 ? `−${-n}` : `+${n}`);

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({ ...s, ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, frAll(s[k])])) });

/**
 * The yard's story drawn (`world/yard.js › story`, « La terrasse »): a square terrace of side a, a square pond of side b
 * in its top right corner (rose, hatched: dug). Letters only, as the story; drawn for a = 7, b = 3 (free units) — the
 * rectangle the class looks for is not on it.
 */
export const OPENING_FIGURE = {
  points: { A: [0, 0], B: [7, 0], C: [7, 7], D: [0, 7], E: [4, 7], F: [7, 4], G: [4, 4] },
  segments: [
    { from: 'A', to: 'B', label: 'a', tone: 'indigo' },
    { from: 'B', to: 'F', tone: 'indigo' },
    { from: 'F', to: 'C', label: 'b', tone: 'rose' },
    { from: 'C', to: 'E', tone: 'rose' },
    { from: 'E', to: 'D', tone: 'indigo' },
    { from: 'D', to: 'A', tone: 'indigo' },
    { from: 'E', to: 'G', tone: 'rose' },
    { from: 'G', to: 'F', tone: 'rose' },
    { from: 'G', to: 'C', tone: 'rose' },
  ],
  polygons: [
    { points: ['A', 'B', 'F', 'G', 'E', 'D'], tone: 'indigo' },
    { points: ['G', 'F', 'C', 'E'], tone: 'rose' },
  ],
  hidden: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  ariaLabel: fr('Une terrasse carrée de côté a ; dans un coin, un bassin carré de côté b'),
  maxWidth: 300,
};

export const SCRIPT = {
  title: 'Factoriser une différence de deux carrés',
  steps: [
    // 0 · the yard's own situation, in its letters: what is left around the pond, on ONE pallet?
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Une terrasse et son bassin',
      text: 'Une cliente veut une terrasse CARRÉE de côté $a$, avec un bassin carré de côté $b$ dans un coin. Nos dalles arrivent sur des palettes rectangulaires : une palette, c’est une longueur multipliée par une largeur.',
      figure: OPENING_FIGURE,
      facts: ['terrasse : $a^{2}$', 'bassin : $b^{2}$', 'il reste : $a^{2} - b^{2}$'],
      question: 'Avec ce qui reste autour du bassin, peut-on faire UN seul rectangle, une seule palette ?',
      cue: 'Ce qui reste autour du bassin : un seul rectangle, possible ?',
    },
    // 1 · the sum by the difference
    {
      id: 'somme-difference',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une terrasse un peu plus longue, un peu moins large',
      text: `Une terrasse de $${lin(P[0])}$ mètres sur $${lin(P[1])}$ mètres. Sur le second côté, ce qui suit $${P[1][0]}x$ est à retirer : les morceaux hachurés sont à retirer.`,
      figure: blocksFigure(P, `La terrasse ${lin(P[0])} sur ${lin(P[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(P, `La terrasse ${lin(P[0])} sur ${lin(P[1])} : les morceaux hachurés sont à retirer`),
      question: 'Une fois les paires annulées, combien de bandes reste-t-il ?',
      options: [String(tilesOf(P).strip), String(2 * P[0][1]), String(P[0][1])],
      answer: [String(tilesOf(P).strip)],
      words: SLABS('Bandes'),
      after: `$${prod(P)} = ${quad([P[0][0] * P[1][0], 0, 0])} - ${quad([0, P_AB, 0])} + ${quad([0, P_AB, 0])} - ${P[0][1] * P[0][1]} = ${quad(P_OUT)}$ : les ${P_AB} bandes à poser et les ${P_AB} bandes à retirer s’annulent.`,
      cue: 'Les bandes disparaissent-elles par hasard ? Qui prévoit pour $x + 3$ ?',
    },
    {
      id: 'trois-x',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Avec des grands carrés',
      text: `La terrasse $${prod(W)}$ : ${W[0][0] * W[1][0]} grands carrés, des bandes à poser et à retirer, des dalles 1.`,
      figure: blocksFigure(W, `La terrasse ${lin(W[0])} sur ${lin(W[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(W, `La terrasse ${lin(W[0])} sur ${lin(W[1])} : les morceaux hachurés sont à retirer`),
      question: 'Les dalles 1 : combien, et de quelle sorte ?',
      options: [cardOf(W_OUT[2]), cardOf(-W_OUT[2]), cardOf(-2 * W[0][1])],
      answer: [cardOf(W_OUT[2])],
      words: SLABS('Dalles 1'),
      after: `Les bandes s’annulent encore : $${prod(W)} = ${quad(W_OUT)}$, soit $(${W[0][0]}x)^{2} - ${W[0][1]}^{2}$.`,
      cue: 'Quel carré moins quel carré ? Qui l’écrit avec $a$ et $b$ ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['a^2 - b^2'],
      cue: 'Qui développe $(x + 10)(x - 10)$ de tête ? Et $21 \\times 19$ ?',
    },
    // 2 · one pallet
    {
      id: 'bassin',
      kind: 'ask',
      chapter: 'On découvre',
      title: `Un bassin de ${D.b} mètres dans une terrasse de ${D.a}`,
      text: `Une terrasse carrée de ${D.a} mètres de côté. Dans un coin, on creuse un bassin carré de ${D.b} mètres de côté. Il reste $${D.a}^{2} - ${D.b}^{2} = ${D_LEFT}$ mètres carrés à daller, et les dalles arrivent sur UNE palette rectangulaire.`,
      figure: pondFigure(D),
      figureAfter: pondFigure(D, true),
      question: 'On coupe ce qui reste et on retourne un morceau : quelle est la longueur de la palette, en mètres ?',
      options: [String(D_WIDE), String(D_LONG), String(D.a), String(D_LEFT)],
      answer: [String(D_LONG)],
      words: { card: 'Longueur', held: 'Le rectangle se ferme', fell: 'Le rectangle ne se ferme pas' },
      after: `La bande de ${D.a} sur ${D_WIDE} et le morceau de ${D.b} sur ${D_WIDE}, mis bout à bout : $${D.a}^{2} - ${D.b}^{2} = (${D.a} + ${D.b})(${D.a} - ${D.b}) = ${D_LONG} \\times ${D_WIDE} = ${D_LEFT}$.`,
      cue: 'Et avec une terrasse de côté $x$ et un bassin de 3 mètres ?',
    },
    {
      id: 'une-palette',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Mettre une commande sur une palette',
      text: `Une commande : $${quad([F.a2, 0, -F.b2])}$ dalles. On la lit comme une terrasse carrée moins un bassin carré : $${quad([F.a2, 0, -F.b2])} = a^{2} - b^{2}$, avec $a = ${F_A}x$.`,
      figure: terraceFigure(
        [
          [F_A, 0],
          [F_A, 0],
        ],
        `Une terrasse carrée de côté ${F_A}x : ${F.a2} grands carrés`,
      ),
      question: 'Quel est le nombre $b$ ?',
      options: [String(F_B), String(F.b2), String(2 * F_B)],
      answer: [String(F_B)],
      words: { card: 'Le nombre b', held: 'Son carré convient', fell: 'Son carré ne convient pas' },
      after: `$${F_B}^{2} = ${F.b2}$, donc $${quad([F.a2, 0, -F.b2])} = (${F_A}x)^{2} - ${F_B}^{2} = (${F_A}x + ${F_B})(${F_A}x - ${F_B})$ : une palette de $${F_A}x + ${F_B}$ sur $${F_A}x - ${F_B}$.`,
      cue: 'Qui vérifie en développant la palette ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['(a + b)(a - b)'],
      cue: 'Qui met $x^{2} - 144$ sur une palette ? Et $x^{2} + 144$ ?',
    },
    // 3 · square terraces
    {
      id: 'carre-somme',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une terrasse carrée sans bassin',
      text: `Une terrasse carrée de côté $${lin(S)}$ : on écrit son aire $(${lin(S)})^{2}$, soit $(${lin(S)})(${lin(S)})$.`,
      figure: blocksFigure([S, S], `La terrasse carrée de côté ${lin(S)}, découpée selon ses côtés`),
      figureAfter: terraceFigure([S, S], `La terrasse carrée de côté ${lin(S)}`),
      question: 'Combien de bandes faut-il commander ?',
      options: [String(S[0] * S[1]), String(tilesOf([S, S]).strip), String(S[1] * S[1]), '0'],
      answer: [String(tilesOf([S, S]).strip)],
      words: SLABS('Bandes'),
      after: `Deux rangées pareilles de ${S[0] * S[1]} bandes : $(${lin(S)})^{2} = (${S[0]}x)^{2} + 2 \\times ${S[0]}x \\times ${S[1]} + ${S[1]}^{2} = ${quad(S_OUT)}$.`,
      cue: 'Qui écrit seulement les deux carrés ? Où sont passées les bandes ?',
    },
    {
      id: 'carre-difference',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une terrasse carrée, côté moins',
      text: `Une terrasse carrée de côté $${lin(E)}$ : sur chaque côté, ${-E[1]} bandes de 1 sont à retirer.`,
      figure: blocksFigure([E, E], `La terrasse carrée de côté ${lin(E)}, découpée selon ses côtés`),
      figureAfter: terraceFigure([E, E], `La terrasse carrée de côté ${lin(E)} : les morceaux hachurés sont à retirer`),
      question: 'Le coin des dalles 1 : combien, et de quelle sorte ?',
      options: [cardOf(E_OUT[2]), cardOf(-E_OUT[2]), cardOf(2 * E[1])],
      answer: [cardOf(E_OUT[2])],
      words: SLABS('Dalles 1'),
      after: `Moins par moins donne plus : $(${lin(E)})^{2} = x^{2} - 2 \\times x \\times ${-E[1]} + ${-E[1]}^{2} = ${quad(E_OUT)}$.`,
      cue: 'Pourquoi le coin est-il à poser, alors que les bandes sont à retirer ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['2ab'],
      cue: 'Qui reconnaît $x^{2} + 14x + 49$ comme une terrasse carrée ?',
    },
    // the copybook: two pages
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [KEYS[0], KEYS[1]],
      cue: 'Après la copie : qui factorise $9x^{2} - 1$ sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [KEYS[2]],
      cue: 'Après la copie : qui développe $(x + 1)^{2}$ sans oublier les bandes ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  pair: { out: P_OUT, tiles: tilesOf(P) },
  wide: { out: W_OUT, tiles: tilesOf(W) },
  pond: { left: D_LEFT, long: D_LONG, wide: D_WIDE },
  factor: { a: F_A, b: F_B },
  sum: { out: S_OUT, tiles: tilesOf([S, S]) },
  diff: { out: E_OUT, tiles: tilesOf([E, E]) },
  /** The calculations the board ASKS, in LaTeX, for the tests of foreign numbers. */
  asked: [prod(P), prod(W), `${D.a}^{2} - ${D.b}^{2}`, quad([F.a2, 0, -F.b2]), `(${lin(S)})^{2}`, `(${lin(E)})^{2}`],
};
