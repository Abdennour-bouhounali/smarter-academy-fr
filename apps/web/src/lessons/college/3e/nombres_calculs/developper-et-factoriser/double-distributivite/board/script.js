/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: three sorts of slabs — the « grand
 * carré » $x$ sur $x$, the « bande » $x$ sur 1, the « dalle 1 » — and a hatched slab is « à retirer ». The hour opens on a
 * terrace of the board (its OWN sides, never the student's): its customer has not chosen $x$, the tiler must order the
 * slabs now. The four keys, in the order of the student's yard, each PROVED by the slabs before its name:
 *   1 cover a terrace (x + a)(x + b): each term of one side meets each term of the other — four sorts of pieces
 *     (`quatre-produits`);
 *   2 cut the terrace in two, then each band again: two simple distributivities (`preuve`);
 *   3 sides with a minus: the hatched pieces, « moins par moins » gives slabs à poser (`signes`);
 *   4 a classmate's expansion checked with values of x: one that disagrees refutes it, one that agrees proves nothing
 *     (`controle`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the terrace in its term blocks, sides labelled, nothing
 * counted nor signed — the answer is never drawn before the check; `figureAfter`: the terrace tiled with its slabs,
 * drawn by the practice space's StatementFigure — indigo « à poser », rose and hatched « à retirer »): the slab yard gives the board no
 * `boardAsk`, and a station without a figure would draw the divisor isles' plank bridges under its cards
 * (`lessonScripts.js › askProof`). Its cards are ONE number (`words`), never an expression: a card is a lone number,
 * written plain; the question and every expression go through KaTeX (`LessonBoard.jsx › Ask`, `mathy`), in the station's
 * text, its question and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, the world's words and numbers, `OPENING` = the yard's
 * `TERRACE`): a terrace x + 3 by x + 2 whose x is not chosen — a plain card, never a bridge
 * (`lessonScripts.js › situationProof`). Every other number is the board's own (`BOARD`), never the yard's, the revision
 * page's nor the bank's; `board.test.js` computes every one of them. A `cue` is at most 70
 * characters as read (`authoring/test/suites.js › readText`), a formula in `$…/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: three sorts of slabs — the « grand
 * carré » $x$ sur $x$, the « bande » $x$ sur 1, the « dalle 1 » — and a hatched slab is « à retirer ». The hour opens on a
 * terrace of the board (its OWN sides, never the student's): its customer has not chosen $x$, the tiler must order the
 * slabs now. The four keys, in the order of the student's yard, each PROVED by the slabs before its name:
 *   1 cover a terrace (x + a)(x + b): each term of one side meets each term of the other — four sorts of pieces
 *     (`quatre-produits`);
 *   2 cut the terrace in two, then each band again: two simple distributivities (`preuve`);
 *   3 sides with a minus: the hatched pieces, « moins par moins » gives slabs à poser (`signes`);
 *   4 a classmate's expansion checked with values of x: one that disagrees refutes it, one that agrees proves nothing
 *     (`controle`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the terrace in its term blocks, sides labelled, nothing
 * counted nor signed — the answer is never drawn before the check; `figureAfter`: the terrace tiled with its slabs,
 * drawn by the practice space's StatementFigure — indigo « à poser », rose and hatched « à retirer »): the slab yard gives the board no
 * `boardAsk`, and a station without a figure would draw the divisor isles' plank bridges under its cards
 * (`lessonScripts.js › askProof`). Its cards are ONE number (`words`), never an expression: the board writes a card's
 * value and the question as plain text (`LessonBoard.jsx › Ask`); every expression is KaTeX, in the station's text and
 * its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, the world's words and numbers, `OPENING` = the yard's
 * `TERRACE`): a terrace x + 3 by x + 2 whose x is not chosen — a plain card, never a bridge
 * (`lessonScripts.js › situationProof`). Every other number is the board's own (`BOARD`), never the yard's, the revision
 * page's nor the bank's; `board.test.js` computes every one of them. A `cue` is at most 70
; nothing the class reads before a name holds that name (the words of each key are listed in
 * the test).
 */
import { fr, frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The four keys of the lesson (the tablets of the student's yard), in the order of his road. */
export const KEYS = ['quatre-produits', 'preuve', 'signes', 'controle'];

/**
 * The board's numbers — ONE place: the script, the memo and the tests read them from here. A factor a·x + b is [a, b];
 * a product of two sums is [[a, b], [c, d]].
 */
export const BOARD = {
  /** 1 · the terrace of the board: x + 6 by x + 2 */
  terrace: [
    [1, 6],
    [1, 2],
  ],
  /** 1 · a longer terrace: 3x + 1 by x + 2 */
  long: [
    [3, 1],
    [1, 2],
  ],
  /** 2 · cut in two: x + 3 by x + 7, first along x + 3 */
  cut: [
    [1, 3],
    [1, 7],
  ],
  /** 3 · a side with a minus: x + 6 by x − 5 */
  minus: [
    [1, 6],
    [1, -5],
  ],
  /** 3 · two sides with a minus: x − 2 by x − 7 */
  both: [
    [1, -2],
    [1, -7],
  ],
  /** 4 · a classmate expands (x + 4)(x − 8) and forgets the middle term; the values the class may try */
  check: {
    product: [
      [1, 4],
      [1, -8],
    ],
    claimed: [1, 0, -32],
    values: [0, 1, 2, 5],
  },
};
const { terrace: T, long: L, cut: C, minus: M, both: B, check: K } = BOARD;
/** The yard's opening terrace (`world/yard.js › TERRACE`, its story « La terrasse »): x + 3 by x + 2. */
export const OPENING = [
  [1, 3],
  [1, 2],
];

// ── the arithmetic ──
/** (a·x + b)(c·x + d) = ac·x² + (ad + bc)·x + bd → [ac, ad + bc, bd]. */
export const times = ([a, b], [c, d]) => [a * c, a * d + b * c, b * d];
/** a·x + b in LaTeX: « x + 6 », « 2x - 1 ». */
export function lin([a, b]) {
  const head = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  return b === 0 ? head : `${head} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
}
/** a·x² + b·x + c in LaTeX: « x^{2} + 8x + 12 », « x^{2} - 32 ». */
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
/** « (x + 6)(x + 2) » in LaTeX. */
export const prod = ([u, v]) => `(${lin(u)})(${lin(v)})`;
/** The value of a·x² + b·x + c at x. */
export const valueAt = ([a, b, c], x) => a * x * x + b * x + c;

// ── the FIGURES: a terrace tiled with its slabs (y up, free units) ──
/** A side of length $x$ is drawn LONG units long: any length but 1 (the length $x$ is not known). */
const LONG = 3;
const GAP = 0.15;
/** The bands of a side a·x + b: |a| bands of length $x$, then |b| bands of length 1, each with its sign. */
export const bandsOf = ([a, b]) => [
  ...Array.from({ length: Math.abs(a) }, () => ({ len: LONG, x: true, neg: a < 0 })),
  ...Array.from({ length: Math.abs(b) }, () => ({ len: 1, x: false, neg: b < 0 })),
];
/**
 * The terrace (a·x + b) × (c·x + d) tiled (a bank sheet's `statement.figure`, plane): the first side across, the second
 * down; each slab is the product of its column's band and its row's band, « à retirer » (rose, a diagonal) when exactly
 * one of the two is. Every point is a corner, none named (`hidden`). `bands` lets an opening draw sides of its own.
 */
export function terraceFigure([u, v], ariaLabel, { cols = bandsOf(u), rows = bandsOf(v) } = {}) {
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
  let top = 0;
  for (const r of rows) {
    let left = 0;
    for (const c of cols) {
      const away = r.neg !== c.neg;
      const tone = away ? 'rose' : 'indigo';
      const k = [pt(left, top), pt(left + c.len, top), pt(left + c.len, top - r.len), pt(left, top - r.len)];
      polygons.push({ points: k, tone });
      k.forEach((from, i) => segments.push({ from, to: k[(i + 1) % 4], tone }));
      if (away) segments.push({ from: k[0], to: k[2], tone });
      left += c.len + GAP;
    }
    top -= r.len + GAP;
  }
  return { points, segments, polygons, hidden, ariaLabel: fr(ariaLabel), maxWidth: 300 };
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
 * A terrace NOT yet covered: its outline only, each side labelled with its length (a side of length $x$ drawn LONG
 * units, as the tiled terraces) — the slabs it needs are not on it.
 */
export function outlineFigure([u, v], ariaLabel) {
  const len = ([a, b]) => a * LONG + b;
  const [w, h] = [len(u), len(v)];
  return {
    points: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] },
    segments: [
      { from: 'A', to: 'B', label: lin(u), tone: 'indigo' },
      { from: 'B', to: 'C', label: lin(v), tone: 'indigo' },
      { from: 'C', to: 'D', tone: 'indigo' },
      { from: 'D', to: 'A', tone: 'indigo' },
    ],
    polygons: [{ points: ['A', 'B', 'C', 'D'], tone: 'indigo' }],
    hidden: ['A', 'B', 'C', 'D'],
    ariaLabel: fr(ariaLabel),
    maxWidth: 300,
  };
}

/** A side's parts, each with its length drawn and its label: « x », « 3x », « 6 », « −5 » (U+2212). */
const partsOf = ([a, b]) => [
  { len: Math.abs(a) * LONG, label: `${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}x` },
  ...(b === 0 ? [] : [{ len: Math.abs(b), label: `${b < 0 ? '−' : ''}${Math.abs(b)}` }]),
];
/**
 * A terrace BEFORE the check: split into its term blocks — one cell per pair of terms (x by x, x by 6, 6 by x, 6 by 2),
 * each side labelled part by part, ALL one neutral tone, no hatch, no slab. What each block holds, and its sign, is the
 * class's to find; the tiling (`terraceFigure`) comes once it has checked (`figureAfter`).
 */
export function blocksFigure([u, v], ariaLabel) {
  const cols = partsOf(u);
  const rows = partsOf(v);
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
  const tone = 'sky';
  let top = 0;
  rows.forEach((r, ri) => {
    let left = 0;
    cols.forEach((c, ci) => {
      const k = [pt(left, top), pt(left + c.len, top), pt(left + c.len, top - r.len), pt(left, top - r.len)];
      polygons.push({ points: k, tone });
      k.forEach((from, i) => {
        const edge = { from, to: k[(i + 1) % 4], tone };
        // the top edge of the first row: its column's part, above; the right edge of the last column: its row's part
        if (ri === 0 && i === 0) Object.assign(edge, { label: c.label, labelSide: -1 });
        if (ci === cols.length - 1 && i === 1) Object.assign(edge, { label: r.label, labelSide: -1 });
        segments.push(edge);
      });
      left += c.len + GAP * 2;
    });
    top -= r.len + GAP * 2;
  });
  return { points, segments, polygons, hidden, ariaLabel: fr(ariaLabel), maxWidth: 300 };
}

// 0 · the yard's terrace, ordered
const O_OUT = times(...OPENING);
// 1 · the four sorts of pieces
const T_OUT = times(...T);
const L_OUT = times(...L);
// 2 · two cuts
const C_OUT = times(...C);
const C_TOP = [C[1][0] * C[0][0], C[1][1] * C[0][0]]; // x(x + 7) → its x and its number, as x·(c·x + d)
const C_LOW = [C[0][1] * C[1][0], C[0][1] * C[1][1]]; // 3(x + 7)
// 3 · the signs
const M_OUT = times(...M);
const B_OUT = times(...B);
// 4 · the check
const K_OUT = times(...K.product);
const K_REFUTE = K.values.filter((x) => valueAt(K_OUT, x) !== valueAt(K.claimed, x));

/** The words of the cards (A10): never a plank's « Planche / Tient / S’effondre ». Plain text: no formula. */
const SLABS = (card) => ({ card, held: 'Les dalles le confirment', fell: 'Les dalles disent autre chose' });
const VALUE = { card: 'Valeur de x', held: 'Les deux côtés diffèrent', fell: 'Les deux côtés sont égaux' };
const cardOf = (n) => (n < 0 ? `−${-n}` : `${n}`);

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({ ...s, ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, frAll(s[k])])) });

export const SCRIPT = {
  title: 'Développer un produit de deux sommes',
  steps: [
    // 0 · the yard's own situation: a terrace whose x is not chosen yet, the slabs ordered now
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Une terrasse à commander',
      text: `Un client veut une terrasse de $${lin(OPENING[0])}$ mètres sur $${lin(OPENING[1])}$ mètres. Le $x$ ? Il le choisira plus tard ! Au dépôt, trois sortes de dalles : le grand carré $x$ sur $x$, la bande $x$ sur $1$ et la dalle $1$.`,
      figure: outlineFigure(OPENING, `La terrasse : ${lin(OPENING[0])} sur ${lin(OPENING[1])}, pas encore couverte`),
      facts: [`$${lin(OPENING[0])}$ m`, `$${lin(OPENING[1])}$ m`, '$x^{2}$, $x$ et $1$'],
      question: 'Combien de dalles de chaque sorte faut-il commander maintenant, quel que soit $x$ ?',
      after: `$${prod(OPENING)} = ${quad(O_OUT)}$ : un grand carré, ${O_OUT[1]} bandes et ${O_OUT[2]} dalles $1$, quel que soit $x$.`,
      cue: 'Le client ne connaît pas $x$ : peut-on commander quand même ?',
    },
    // 1 · cover a terrace
    {
      id: 'terrasse',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une terrasse de taille inconnue',
      text: `Une cliente veut une terrasse de $${lin(T[0])}$ mètres sur $${lin(T[1])}$ mètres. Elle choisira $x$ plus tard, mais le carreleur commande les dalles maintenant : grands carrés $x$ sur $x$, bandes $x$ sur 1, dalles 1.`,
      figure: blocksFigure(T, `La terrasse ${lin(T[0])} sur ${lin(T[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(T, `La terrasse couverte : ${lin(T[0])} sur ${lin(T[1])}`),
      question: 'Combien de bandes faut-il commander ?',
      options: [String(T[0][1]), String(T[1][1]), String(tilesOf(T).strip), String(T[0][1] * T[1][1])],
      answer: [String(tilesOf(T).strip)],
      words: SLABS('Bandes'),
      after: `$${prod(T)} = x^{2} + ${T[1][1]}x + ${T[0][1]}x + ${T[0][1] * T[1][1]} = ${quad(T_OUT)}$ : un grand carré, ${T_OUT[1]} bandes et ${T_OUT[2]} dalles 1, quel que soit $x$.`,
      cue: 'Qui commande seulement $x^{2}$ et 12 ? Que manque-t-il sur la terrasse ?',
    },
    {
      id: 'terrasse-longue',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une terrasse plus longue',
      text: `Une autre terrasse : $${lin(L[0])}$ mètres sur $${lin(L[1])}$ mètres. On écrit son aire $${prod(L)}$.`,
      figure: blocksFigure(L, `La terrasse ${lin(L[0])} sur ${lin(L[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(L, `La terrasse couverte : ${lin(L[0])} sur ${lin(L[1])}`),
      question: 'Combien de bandes faut-il commander ?',
      options: [String(L[0][0] * L[1][1]), String(tilesOf(L).strip), String(L[0][1] * L[1][0]), '0'],
      answer: [String(tilesOf(L).strip)],
      words: SLABS('Bandes'),
      after: `Chaque terme d’un côté rencontre chaque terme de l’autre : $${prod(L)} = ${quad([L[0][0] * L[1][0], 0, 0])} + ${L[0][0] * L[1][1]}x + ${quad([0, L[0][1] * L[1][0], 0])} + ${L[0][1] * L[1][1]} = ${quad(L_OUT)}$.`,
      cue: 'Combien de sortes de morceaux sur cette terrasse ? Qui les nomme ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['ac + ad + bc + bd'],
      cue: 'Qui développe $(x + 1)(x + 5)$ en nommant les quatre produits ?',
    },
    // 2 · two cuts
    {
      id: 'deux-coupes',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Couper la terrasse en deux',
      text: `La terrasse $${prod(C)}$. Une coupe le long du côté $${lin(C[0])}$ donne deux bandes de terrain : $x(${lin(C[1])})$ et $${C[0][1]}(${lin(C[1])})$. Chacune est une distributivité simple.`,
      figure: blocksFigure(C, `La terrasse ${lin(C[0])} sur ${lin(C[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(C, `La terrasse ${lin(C[0])} sur ${lin(C[1])}, coupée en deux`),
      question: `Le morceau du bas, une fois développé : combien de dalles 1 ?`,
      options: [String(C[0][1] + C[1][1]), String(C_LOW[1]), String(C[0][1])],
      answer: [String(C_LOW[1])],
      words: SLABS('Dalles 1'),
      after: `$${prod(C)} = x(${lin(C[1])}) + ${C[0][1]}(${lin(C[1])}) = x^{2} + ${C_TOP[1]}x + ${C_LOW[0]}x + ${C_LOW[1]} = ${quad(C_OUT)}$ : deux coupes, deux distributivités simples, les mêmes quatre morceaux.`,
      cue: 'Pourquoi deux coupes suffisent-elles ? Qui l’écrit avec $a$, $b$, $c$ et $d$ ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['a(c + d) + b(c + d)'],
      cue: 'Qui écrit les deux coupes de $(x + 2)(x + 9)$, sans les dalles ?',
    },
    // 3 · the signs
    {
      id: 'un-moins',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un côté avec un moins',
      text: `La terrasse $${prod(M)}$ : sur le second côté, ${-M[1][1]} bandes de 1 sont à retirer. Les morceaux hachurés sont à retirer, et une bande à poser s’annule avec une bande à retirer.`,
      figure: blocksFigure(M, `La terrasse ${lin(M[0])} sur ${lin(M[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(M, `La terrasse ${lin(M[0])} sur ${lin(M[1])} : les morceaux hachurés sont à retirer`),
      question: 'Une fois les paires annulées, combien de bandes à poser reste-t-il ?',
      options: [String(M_OUT[1]), String(M[0][1] + -M[1][1]), String(M[0][1])],
      answer: [String(M_OUT[1])],
      words: SLABS('Bandes'),
      after: `$${prod(M)} = x^{2} ${M[1][1] < 0 ? '-' : '+'} ${Math.abs(M[1][1])}x + ${M[0][1]}x - ${M[0][1] * -M[1][1]} = ${quad(M_OUT)}$ : ${-M[1][1]} bandes à retirer annulent ${-M[1][1]} bandes à poser.`,
      cue: 'Les dalles 1 : à poser ou à retirer ? Pourquoi ?',
    },
    {
      id: 'deux-moins',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Deux côtés avec un moins',
      text: `La terrasse $${prod(B)}$ : sur chaque côté, des bandes de 1 à retirer.`,
      figure: blocksFigure(B, `La terrasse ${lin(B[0])} sur ${lin(B[1])}, découpée selon ses côtés`),
      figureAfter: terraceFigure(B, `La terrasse ${lin(B[0])} sur ${lin(B[1])} : les morceaux hachurés sont à retirer`),
      question: 'Le coin des dalles 1 : combien, et de quelle sorte ?',
      options: [cardOf(B_OUT[2]), cardOf(-B_OUT[2]), cardOf(B[0][1] + B[1][1])],
      answer: [cardOf(B_OUT[2])],
      words: { card: 'Dalles 1', held: 'Les dalles le confirment', fell: 'Les dalles disent autre chose' },
      after: `$(${B[0][1]}) \\times (${B[1][1]}) = ${B_OUT[2]}$ : retirer des dalles à retirer, c’est en poser. $${prod(B)} = ${quad(B_OUT)}$.`,
      cue: 'Qui donne la règle du signe de chaque produit ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['donne plus'],
      cue: 'Qui développe $(x - 3)(x + 8)$ ? Quel produit est négatif ?',
    },
    // 4 · the check
    {
      id: 'controle',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un développement à vérifier',
      text: `Un élève écrit $${prod(K.product)} = ${quad(K.claimed)}$. On remplace $x$ par un nombre des deux côtés, et on compare.`,
      figure: blocksFigure(
        K.product,
        `La terrasse ${lin(K.product[0])} sur ${lin(K.product[1])}, découpée selon ses côtés`,
      ),
      figureAfter: terraceFigure(
        K.product,
        `La terrasse ${lin(K.product[0])} sur ${lin(K.product[1])} : les morceaux hachurés sont à retirer`,
      ),
      question: 'Lesquelles de ces valeurs de $x$ montrent une erreur ?',
      options: K.values.map(String),
      answer: K_REFUTE.map(String),
      words: VALUE,
      after: `Pour $x = 0$, les deux côtés valent $${valueAt(K_OUT, 0)}$, et pourtant l’écriture a une erreur. Pour $x = 1$ : $${valueAt(K_OUT, 1)}$ contre $${valueAt(K.claimed, 1)}$, une seule valeur suffit. Le bon développement : $${quad(K_OUT)}$.`,
      cue: 'Pourquoi la valeur 0 ne montre-t-elle rien ici ?',
    },
    {
      id: 'name-4',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[3],
      recall: ['réfuter', 'ne prouve rien'],
      cue: 'Qui contrôle $(x + 1)(x + 2) = x^{2} + 2$ avec une valeur ?',
    },
    // the copybook: two pages of two keys
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [KEYS[0], KEYS[1]],
      cue: 'Après la copie : qui développe $(x + 4)(x + 1)$ sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 3 et 4',
      tablets: [KEYS[2], KEYS[3]],
      cue: 'Après la copie : quelle valeur choisir pour contrôler ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  opening: { out: O_OUT },
  terrace: { out: T_OUT, tiles: tilesOf(T) },
  long: { out: L_OUT, tiles: tilesOf(L) },
  cut: { out: C_OUT, top: C_TOP, low: C_LOW },
  minus: { out: M_OUT, tiles: tilesOf(M) },
  both: { out: B_OUT, tiles: tilesOf(B) },
  check: { out: K_OUT, refute: K_REFUTE },
  /** The products the board ASKS, in LaTeX, for the tests of foreign numbers. */
  asked: [prod(T), prod(L), prod(C), prod(M), prod(B), prod(K.product)],
};
