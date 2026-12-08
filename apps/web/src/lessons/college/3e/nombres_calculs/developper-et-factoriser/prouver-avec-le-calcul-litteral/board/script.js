/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: a recipe (« programme de calcul »)
 * that counts the slabs from the side a customer gives, two apprentices who each have their own recipe, a sentence said
 * to be « toujours vraie », rows of slabs for integers that follow each other. The hour's recipes, sentences and rows
 * are the board's own (never the student's Inès and Malik). The four keys, in the order of the student's yard, each
 * PROVED before its name:
 *   1 a recipe run with a number, then written with a letter: each step acts on the WHOLE previous result (`machine`);
 *   2 two recipes that agree on every side tried: developed and reduced, they are one expression (`preuve`);
 *   3 a sentence said « toujours vraie », tried on a few numbers: ONE that fails is enough (`contre-exemple`);
 *   4 integers that follow each other, written n, n + 1…: their sum always has a factor (`entiers`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the slabs of the recipe or of the rows — a strip is the
 * number chosen, $x$ or $n$; a small slab is 1; indigo « à poser », rose and hatched « à retirer » — drawn by the
 * practice space's StatementFigure): the slab yard gives the board no `boardAsk`, and a station without a figure would
 * draw the divisor isles' plank bridges under its cards (`lessonScripts.js › askProof`). Its cards are ONE number
 * (`words`), never an expression: a card is a lone number, written plain;
 * every expression is KaTeX (`LessonBoard.jsx › Ask`, `mathy`), in the station's text and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, the world's words and numbers, `OPENING` = the yard's
 * `INES`, `MALIK`, `STORY_SIDES`): two recipes that agree for 2 and for 5 — for every side? A plain card, never a bridge
 * (`lessonScripts.js › situationProof`); the copybook is then ONE page (the 14-step limit). Every other number is the
 * board's own (`BOARD`), never the yard's, the revision page's nor the bank's; `board.test.js` computes every one of them. A `cue` is at most 70
 * characters as read (`authoring/test/suites.js › readText`), a formula in `$…/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Written for the slab yard (`slab-yard`, « Le chantier des dalles »), in ITS words: a recipe (« programme de calcul »)
 * that counts the slabs from the side a customer gives, two apprentices who each have their own recipe, a sentence said
 * to be « toujours vraie », rows of slabs for integers that follow each other. The hour's recipes, sentences and rows
 * are the board's own (never the student's Inès and Malik). The four keys, in the order of the student's yard, each
 * PROVED before its name:
 *   1 a recipe run with a number, then written with a letter: each step acts on the WHOLE previous result (`machine`);
 *   2 two recipes that agree on every side tried: developed and reduced, they are one expression (`preuve`);
 *   3 a sentence said « toujours vraie », tried on a few numbers: ONE that fails is enough (`contre-exemple`);
 *   4 integers that follow each other, written n, n + 1…: their sum always has a factor (`entiers`).
 * Each question is an `ask` that CARRIES its figure (`figure`: the slabs of the recipe or of the rows — a strip is the
 * number chosen, $x$ or $n$; a small slab is 1; indigo « à poser », rose and hatched « à retirer » — drawn by the
 * practice space's StatementFigure): the slab yard gives the board no `boardAsk`, and a station without a figure would
 * draw the divisor isles' plank bridges under its cards (`lessonScripts.js › askProof`). Its cards are ONE number
 * (`words`), never an expression: the board writes a card's value and the question as plain text
 * (`LessonBoard.jsx › Ask`); every expression is KaTeX, in the station's text and its proof (`after`).
 * The hour OPENS on the yard's own situation (`situation`, the world's words and numbers, `OPENING` = the yard's
 * `INES`, `MALIK`, `STORY_SIDES`): two recipes that agree for 2 and for 5 — for every side? A plain card, never a bridge
 * (`lessonScripts.js › situationProof`); the copybook is then ONE page (the 14-step limit). Every other number is the
 * board's own (`BOARD`), never the yard's, the revision page's nor the bank's; `board.test.js` computes every one of them. A `cue` is at most 70
; nothing the class reads before a name holds that name (the words of each key are listed in
 * the test).
 */
import { fr, frAll } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The four keys of the lesson (the tablets of the student's yard), in the order of his road. */
export const KEYS = ['machine', 'preuve', 'contre-exemple', 'entiers'];

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** 1 · a recipe: add 4, multiply by 3, take 5 away — run with 2 */
  recipe: { add: 4, times: 3, take: 5, try: 2 },
  /** 1 · a recipe: take 3 away, square — run with −1 */
  square: { take: 3, try: -1 },
  /** 2 · Léna: add 8, multiply by the number chosen; Hugo: add 4, square, take 16 away; the sides they tried */
  twins: { add: 8, half: 4, tried: [1, 4] },
  /** 2 · A: add 4, multiply by 3, take away twice the number chosen; B: add 12 */
  pair: { add: 4, times: 3, twice: 2, plus: 12 },
  /** 3 · « x² + 15 and 8x are always equal »: the numbers the class tries (3 and 5 agree) */
  claim: { square: 15, times: 8, tries: [1, 3, 5, 6], agree: [3, 5] },
  /** 3 · « the triple of a number is always more than that number plus 2 »: the numbers the class tries */
  more: { times: 3, plus: 2, tries: [0, 1, 5, 10] },
  /** 4 · five integers that follow each other, from n; the divisors offered */
  five: { count: 5, offer: [2, 5, 10] },
  /** 4 · two odd integers that follow each other, 2n + 1 and 2n + 3; the divisors offered */
  odd: { offer: [3, 4, 6] },
};
const { recipe: R, square: Q, twins: T, pair: P, claim: C, more: M, five: F, odd: O } = BOARD;

// ── the FIGURES (a bank sheet's `statement.figure`, plane; y up, free units; every point a corner, none named) ──
/** A strip — the number chosen — is drawn LONG units long: any length but 1. */
const LONG = 3;
const GAP = 0.3;
const SIZE = { sq: [LONG, LONG], strip: [LONG, 1], unit: [1, 1] };
const UNITS_A_ROW = 6;
/** A figure builder: rectangles filled and outlined, a diagonal on one « à retirer ». */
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
  const rect = (x, y, w, h, away = false, labels = {}, tone = away ? 'rose' : 'indigo') => {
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
/**
 * Lines of slabs, one under the other: each line a list of groups [kind, count, à retirer?] laid left to right —
 * squares and strips stacked, small slabs in rows. The first slab of each kind carries the length of its top edge
 * (`letter` — the number chosen — for a square or a strip, « 1 » for a small slab): the class reads what a slab is.
 */
export function slabFigure(lines, ariaLabel, letter = 'x') {
  const d = drawing();
  const named = new Set();
  const top0 = (k) => {
    if (named.has(k)) return {};
    named.add(k);
    return { 0: k === 'unit' ? '1' : letter };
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
        d.rect(left + col * (w + GAP), top - row * (h + GAP), w, h, away, top0(k));
      }
      const rows = k === 'unit' ? Math.ceil(count / UNITS_A_ROW) : count;
      deepest = Math.max(deepest, rows * (h + GAP));
      left += across * (w + GAP) + 1;
    }
    top -= deepest + 1;
  }
  return d.done(ariaLabel);
}

/**
 * A rectangle split into its term blocks (no slab): `cols` and `rows` are its parts [length drawn, label]; the top edge
 * of the first row and the right edge of the last column carry the labels; `away` names the cells « à retirer »
 * ([row, column]). Laid from `x0`, so that two can stand side by side.
 */
function blocksOn(d, x0, cols, rows, away = []) {
  let top = 0;
  rows.forEach(([h, rl], ri) => {
    let left = x0;
    cols.forEach(([w, cl], ci) => {
      const out = away.some(([r, c]) => r === ri && c === ci);
      d.rect(left, top, w, h, out, {
        ...(ri === 0 ? { 0: cl } : {}),
        ...(ci === cols.length - 1 ? { 1: rl } : {}),
      });
      left += w + 0.3;
    });
    top -= h + 0.3;
  });
}
/** A side of length x is drawn LONG units, a number n is drawn n units. */
const part = (n) => (n === 'x' ? [LONG, 'x'] : [n, String(n).replace('-', '−')]);
/** A rectangle x by x + 8 — the recipe x(x + 8) — in its two blocks. */
export function rectBlocks(add, ariaLabel) {
  const d = drawing();
  blocksOn(d, 0, [part('x'), part(add)], [part('x')]);
  return d.done(ariaLabel);
}
/** The yard's two recipes side by side: A a rectangle x by x + a, B a square x + b with its b by b corner taken away. */
export function recipesFigure({ a, b }, ariaLabel) {
  const d = drawing();
  blocksOn(d, 0, [part('x'), part(a.add)], [part('x')]);
  blocksOn(d, LONG + a.add + 3, [part('x'), part(b.add)], [part('x'), part(b.add)], [[1, 1]]);
  return d.done(ariaLabel);
}
/** A square whose side is the first step's result, written on two of its sides: « −1 − 3 ». */
export function squareOf(label, ariaLabel) {
  const d = drawing();
  d.rect(0, 0, 4, 4, false, { 0: label, 1: label });
  return d.done(ariaLabel);
}

// ── what the board computes ──
// 1 · the recipes, run with a number: each step on the WHOLE result — and the slip that forgets it
const R_RUN = (R.try + R.add) * R.times - R.take;
const R_SLIP = R.try * R.times + R.add - R.take;
const Q_RUN = (Q.try - Q.take) ** 2;
const Q_SLIP = Q.try ** 2 - Q.take;
const Q_TWICE = (Q.try - Q.take) * 2;
// 2 · two recipes, developed: Léna x(x + 8) = x² + 8x, Hugo (x + 4)² − 16 = x² + 8x + 16 − 16
const LENA = (x) => x * (x + T.add);
const HUGO = (x) => (x + T.half) ** 2 - T.half ** 2;
/** Hugo's recipe developed: [x², x, number] — (x + h)² − h² = x² + 2h·x + h² − h². */
const HUGO_OUT = [1, 2 * T.half, T.half ** 2 - T.half ** 2];
/** A: (x + 4) × 3 − 2x = 3x + 12 − 2x; B: x + 12. */
const PAIR_OUT = [P.times - P.twice, P.add * P.times];
// 3 · the claims: the numbers that break them
const C_BREAK = C.tries.filter((x) => x * x + C.square !== C.times * x);
const M_BREAK = M.tries.filter((x) => !(M.times * x > x + M.plus));
// 4 · the rows: five integers n … n + 4 sum to 5n + 10 = 5(n + 2); 2n + 1 + 2n + 3 = 4n + 4 = 4(n + 1)
const F_SUM = [F.count, (F.count * (F.count - 1)) / 2];
const F_KEEP = F.offer.filter((d) => F_SUM.every((c) => c % d === 0));
const O_SUM = [4, 4];
const O_KEEP = O.offer.filter((d) => O_SUM.every((c) => c % d === 0));

/** The words of the cards (A10): never a plank's « Planche / Tient / S’effondre ». Plain text: no formula. */
const RESULT = { card: 'Résultat', held: 'La recette le donne', fell: 'La recette donne autre chose' };
const SLABS = (card) => ({ card, held: 'Les dalles le confirment', fell: 'Les dalles disent autre chose' });
const TRY = { card: 'Nombre essayé', held: 'La phrase tombe', fell: 'La phrase marche pour lui' };
const SPLIT = { card: 'Divise toujours par', held: 'Pour toutes les rangées', fell: 'Pas pour toutes les rangées' };
const cardOf = (n) => (n < 0 ? `−${-n}` : `${n}`);

/** French typography laid on the sentences of a step (`kit/authoring/numbers.js › fr`); its figure is kept as it is. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({ ...s, ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, frAll(s[k])])) });

/**
 * The yard's opening (`world/yard.js › STORY`, « Les deux recettes »): Inès's recipe A (add 4, multiply by the number
 * chosen) and Malik's B (add 2, square, take 4 away), run by the customers with the sides 2 and 5.
 */
export const OPENING = { a: { add: 4 }, b: { add: 2, take: 4 }, sides: [2, 5] };
const { a: OA, b: OB } = OPENING;
const runA = (v) => v * (v + OA.add);
const runB = (v) => (v + OB.add) ** 2 - OB.take;
/** Both recipes developed: [x², x, number]; A x(x + 4) = x² + 4x, B (x + 2)² − 4 = x² + 4x + 4 − 4. */
const OPENING_A = [1, OA.add, 0];
const OPENING_B = [1, 2 * OB.add, OB.add ** 2 - OB.take];

export const SCRIPT = {
  title: fr('Prouver avec des lettres : programmes de calcul'),
  steps: [
    // 0 · the yard's own situation: two apprentices, two recipes, the same result twice
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Deux recettes pour compter les dalles',
      text: `Deux apprentis, deux recettes pour compter les dalles. Inès (A) : choisir un nombre ; ajouter ${OA.add} ; multiplier par le nombre de départ. Malik (B) : choisir un nombre ; ajouter ${OB.add} ; élever au carré ; soustraire ${OB.take}.`,
      facts: OPENING.sides.map((v) => `côté $${v}$ : A et B donnent $${runA(v)}$`),
      question: 'Les deux recettes donnent-elles le même résultat pour TOUS les côtés ?',
      after: `Avec une lettre : $x(x + ${OA.add}) = x^{2} + ${OPENING_A[1]}x$ et $(x + ${OB.add})^{2} - ${OB.take} = x^{2} + ${2 * OB.add}x + ${OB.add ** 2} - ${OB.take} = x^{2} + ${OPENING_B[1]}x$. La même expression : pareil pour tous les côtés.`,
      cue: 'Pareil pour 2 et pour 5 : est-ce pareil pour tous les côtés ?',
    },
    // 1 · a recipe, with a number then with a letter
    {
      id: 'recette',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une recette pour compter les dalles',
      text: `Une recette du chantier : choisir un nombre ; lui ajouter ${R.add} ; multiplier le résultat par ${R.times} ; soustraire ${R.take}. Le client choisit ${R.try}.`,
      figure: slabFigure(
        [
          ...Array(R.times).fill([
            ['strip', 1],
            ['unit', R.add],
          ]),
          [['unit', R.take, true]],
        ],
        `${R.times} fois le lot : une bande et ${R.add} petites dalles ; puis ${R.take} petites dalles à retirer`,
      ),
      question: 'Quel nombre de dalles la recette donne-t-elle ?',
      options: [String(R_SLIP), String(R_RUN), String((R.try + R.add) * R.times)],
      answer: [String(R_RUN)],
      words: RESULT,
      after: `$(${R.try} + ${R.add}) \\times ${R.times} - ${R.take} = ${R_RUN}$. Avec la lettre : $${R.times}(x + ${R.add}) - ${R.take} = ${R.times}x + ${R.add * R.times - R.take}$. En écrivant $${R.times}x + ${R.add} - ${R.take}$, on trouverait ${R_SLIP}.`,
      cue: 'Le « multiplier par 3 » porte sur quoi ? Qui l’écrit avec $x$ ?',
    },
    {
      id: 'recette-carre',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une recette avec un carré',
      text: `Une autre recette : choisir un nombre ; lui soustraire ${Q.take} ; élever le résultat au carré. Le client choisit $${Q.try}$.`,
      figure: squareOf(
        `${Q.try} − ${Q.take}`.replace('-', '−'),
        'Un carré dont le côté est le résultat de la première étape',
      ),
      question: 'Quel nombre la recette donne-t-elle ?',
      options: [cardOf(Q_RUN), cardOf(Q_SLIP), cardOf(Q_TWICE)],
      answer: [cardOf(Q_RUN)],
      words: RESULT,
      after: `$(${Q.try} - ${Q.take})^{2} = (${Q.try - Q.take})^{2} = ${Q_RUN}$ : le carré porte sur le résultat entier. Avec la lettre : $(x - ${Q.take})^{2}$, et non $x^{2} - ${Q.take}$.`,
      cue: 'Qui écrit cette recette avec $x$ ? Où mettre la parenthèse ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['TOUT le résultat'],
      cue: 'Qui écrit : ajouter 1, multiplier par 7, soustraire 7 ?',
    },
    // 2 · two recipes, always the same?
    {
      id: 'deux-recettes',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Deux apprentis, deux recettes',
      text: `Léna : ajouter ${T.add}, puis multiplier par le nombre de départ, soit $x(x + ${T.add})$. Hugo : ajouter ${T.half}, élever au carré, soustraire ${T.half ** 2}, soit $(x + ${T.half})^{2} - ${T.half ** 2}$. Avec ${T.tried[0]} : ${LENA(T.tried[0])} et ${HUGO(T.tried[0])}. Avec ${T.tried[1]} : ${LENA(T.tried[1])} et ${HUGO(T.tried[1])}.`,
      figure: rectBlocks(T.add, `La recette de Léna : une terrasse de côtés x et x + ${T.add}`),
      question: 'Développée et réduite, quel nombre seul reste-t-il dans la recette de Hugo ?',
      options: [String(HUGO_OUT[2]), String(T.half ** 2), String(2 * T.half ** 2)],
      answer: [String(HUGO_OUT[2])],
      words: SLABS('Le nombre seul'),
      after: `$(x + ${T.half})^{2} - ${T.half ** 2} = x^{2} + ${2 * T.half}x + ${T.half ** 2} - ${T.half ** 2} = x^{2} + ${2 * T.half}x$ et $x(x + ${T.add}) = x^{2} + ${T.add}x$ : la même expression, pour TOUS les nombres.`,
      cue: 'Deux essais pareils : est-ce assez ? Combien en faudrait-il ?',
    },
    {
      id: 'deux-recettes-bis',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Encore deux recettes',
      text: `Recette A : ajouter ${P.add}, multiplier par ${P.times}, puis retirer le double du nombre de départ, soit $${P.times}(x + ${P.add}) - ${P.twice}x$. Recette B : ajouter ${P.plus}, soit $x + ${P.plus}$.`,
      figure: slabFigure(
        [
          ...Array(P.times).fill([
            ['strip', 1],
            ['unit', P.add],
          ]),
          [['strip', P.twice, true]],
        ],
        `Recette A : ${P.times} fois une bande et ${P.add} petites dalles, puis ${P.twice} bandes à retirer`,
      ),
      question: 'Réduite, combien de bandes la recette A garde-t-elle ?',
      options: [String(PAIR_OUT[0]), String(P.times), String(P.times + P.twice)],
      answer: [String(PAIR_OUT[0])],
      words: SLABS('Bandes'),
      after: `$${P.times}(x + ${P.add}) - ${P.twice}x = ${P.times}x + ${P.times * P.add} - ${P.twice}x = x + ${PAIR_OUT[1]}$ : c’est la recette B, quel que soit le nombre choisi.`,
      cue: 'Que faut-il écrire pour convaincre un client sceptique ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['toujours égaux'],
      cue: 'Qui rédige la preuve pour Léna et Hugo, en trois lignes ?',
    },
    // 3 · a sentence « toujours vraie »
    {
      id: 'affirmation',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une phrase « toujours vraie » ?',
      text: `Un apprenti affirme : « Pour tout nombre $x$, $x^{2} + ${C.square}$ et $${C.times}x$ donnent le même résultat. » Avec ${C.agree[0]} : $${C.agree[0]}^{2} + ${C.square} = ${C.agree[0] ** 2 + C.square}$ et $${C.times} \\times ${C.agree[0]} = ${C.times * C.agree[0]}$.`,
      figure: slabFigure(
        [
          [
            ['sq', 1],
            ['unit', C.square],
          ],
          [['strip', C.times]],
        ],
        `En haut, un grand carré et ${C.square} petites dalles ; en bas, ${C.times} bandes`,
      ),
      question: 'Lesquels de ces nombres font tomber la phrase ?',
      options: C.tries.map(String),
      answer: C_BREAK.map(String),
      words: TRY,
      after: `Avec 1 : $1 + ${C.square} = ${1 + C.square}$ et $${C.times} \\times 1 = ${C.times}$. Un seul de ces nombres suffit : la phrase ne tient pas, même si ${C.agree[0]} et ${C.agree[1]} la vérifient.`,
      cue: 'Deux nombres la vérifient : la phrase est-elle vraie pour autant ?',
    },
    {
      id: 'affirmation-bis',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Toujours plus grand ?',
      text: `Un autre affirme : « Le triple d’un nombre est toujours plus grand que ce nombre augmenté de ${M.plus}. »`,
      figure: slabFigure(
        [
          [['strip', M.times]],
          [
            ['strip', 1],
            ['unit', M.plus],
          ],
        ],
        `En haut, ${M.times} bandes ; en bas, une bande et ${M.plus} petites dalles`,
      ),
      question: 'Lesquels de ces nombres font tomber la phrase ?',
      options: M.tries.map(String),
      answer: M_BREAK.map(String),
      words: TRY,
      after: `Avec 1 : $${M.times} \\times 1 = ${M.times}$ et $1 + ${M.plus} = ${1 + M.plus}$ : pas plus grand. Avec 0 : $0$ contre $${M.plus}$. Les essais avec 5 et 10 réussissent, et ne prouvent pas la phrase.`,
      cue: 'Qui corrige la phrase pour qu’elle devienne vraie ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['suffit à réfuter'],
      cue: 'Qui trouve un nombre qui fait tomber : « $2x$ est plus grand que $x$ » ?',
    },
    // 4 · integers that follow each other
    {
      id: 'cinq-entiers',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Cinq entiers qui se suivent',
      text: `Des rangées de dalles pour ${F.count} entiers qui se suivent : $n$, $n + 1$, $n + 2$, $n + 3$, $n + 4$. Avec 7 : $7 + 8 + 9 + 10 + 11 = 45$.`,
      figure: slabFigure(
        Array.from({ length: F.count }, (_, i) =>
          i
            ? [
                ['strip', 1],
                ['unit', i],
              ]
            : [['strip', 1]],
        ),
        `${F.count} rangées : une bande dans chacune, puis 0, 1, 2, 3 et 4 petites dalles`,
        'n',
      ),
      question: 'Par lequel de ces nombres la somme se divise-t-elle toujours ?',
      options: F.offer.map(String),
      answer: F_KEEP.map(String),
      words: SPLIT,
      after: `$n + (n + 1) + (n + 2) + (n + 3) + (n + 4) = ${F_SUM[0]}n + ${F_SUM[1]} = ${F.count}(n + 2)$ : toujours un multiple de ${F.count}. La somme 45, avec 7, n’est multiple ni de 2 ni de 10.`,
      cue: 'Que vaut $n + 2$ dans la rangée ? Qui le montre avec les dalles ?',
    },
    {
      id: 'impairs',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Deux impairs qui se suivent',
      text: 'Deux entiers impairs qui se suivent s’écrivent $2n + 1$ et $2n + 3$. Avec $n = 4$ : $9 + 11 = 20$.',
      figure: slabFigure(
        [
          [
            ['strip', 2],
            ['unit', 1],
          ],
          [
            ['strip', 2],
            ['unit', 3],
          ],
        ],
        'En haut, 2 bandes et une petite dalle ; en bas, 2 bandes et 3 petites dalles',
        'n',
      ),
      question: 'Par lequel de ces nombres leur somme se divise-t-elle toujours ?',
      options: O.offer.map(String),
      answer: O_KEEP.map(String),
      words: SPLIT,
      after: `$(2n + 1) + (2n + 3) = ${O_SUM[0]}n + ${O_SUM[1]} = 4(n + 1)$ : toujours un multiple de 4. Avec $n = 1$ : $3 + 5 = 8$, qui n’est multiple ni de 3 ni de 6.`,
      cue: 'Et la somme de trois impairs qui se suivent ?',
    },
    {
      id: 'name-4',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[3],
      recall: ['3(n + 1)'],
      cue: 'Qui prouve que la somme de deux entiers qui se suivent est impaire ?',
    },
    // the copybook: ONE page of the four keys (two pages until the opening situation took the 14th step; the four
    // tablets are short — `board.test.js` measures them)
    {
      id: 'trace',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les quatre clés',
      tablets: KEYS,
      cue: 'Après la copie : quand un exemple suffit-il, quand ne suffit-il pas ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  opening: { runs: OPENING.sides.map((v) => [runA(v), runB(v)]), a: OPENING_A, b: OPENING_B },
  recipe: { run: R_RUN, slip: R_SLIP, out: [R.times, R.add * R.times - R.take] },
  square: { run: Q_RUN, slip: Q_SLIP, twice: Q_TWICE },
  twins: { hugo: HUGO_OUT, tried: T.tried.map((x) => [LENA(x), HUGO(x)]) },
  pair: { out: PAIR_OUT },
  claim: { breaks: C_BREAK },
  more: { breaks: M_BREAK },
  five: { sum: F_SUM, keep: F_KEEP },
  odd: { sum: O_SUM, keep: O_KEEP },
  /** The expressions the board ASKS to write, in LaTeX, for the tests of foreign numbers. */
  asked: [
    `${R.times}(x + ${R.add}) - ${R.take}`,
    `(x - ${Q.take})^{2}`,
    `x(x + ${T.add})`,
    `(x + ${T.half})^{2} - ${T.half ** 2}`,
    `${P.times}(x + ${P.add}) - ${P.twice}x`,
    /** the claim as a whole: a lone x² + c is in any bank */
    `x^{2} + ${C.square}$ et $${C.times}x`,
  ],
};
