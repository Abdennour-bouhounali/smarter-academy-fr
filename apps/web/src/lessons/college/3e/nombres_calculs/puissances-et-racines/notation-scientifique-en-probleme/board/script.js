/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Nothing is ported (the Algerian platform has no board for these points). The hour follows the student's world « Le
 * Grand Zoom », a climb along a ruler of the powers of ten — on quantities of the board's OWN, never the student's
 * targets nor a sheet of the bank:
 *   1 4 700 000 trees and a blood cell of 0,000 007 m: of the writings that give the same number, one only has a single
 *     digit before the comma; counting the zeros sends the number a floor too low (`ecrire`);
 *   2 a pile of 2,5 × 10⁵ sheets of 6 × 10⁻⁵ m, then 6,3 × 10⁹ litres for 2,1 × 10⁵ inhabitants: the numbers on one side,
 *     the powers on the other, then the writing put back in shape (`calculer`);
 *   3 how many drops fill a bath, how many times the Earth outweighs the Moon: « how many times » divides, the exponent
 *     of the result gives its size (`ordre`).
 * KIT LIMIT (reported, not bent): the board proves an `ask` over plank bridges unless the lesson's world content says
 * `boardAsk: 'none'` (`lessonScripts.js › askProof`) — the world « Le Grand Zoom » does not say it. Each station
 * therefore CARRIES its figure (`figure`): the ruler of the powers of ten around its quantity, drawn by the practice
 * space's StatementFigure; once the class has checked, `figureAfter` places the quantity on the ruler. With a figure,
 * no bridge is drawn and a card agrees when it is in `answer` (`askHeld`).
 * The numbers are the board's own (`BOARD`); `board.test.js` computes every card apart. A `cue` is at most 70 characters;
 * nothing the class reads before a naming says its key's name (the words are listed in the test).
 */
import { formatFr } from '@smarter-academy/core';
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The three keys of the lesson (the tablets of the student's world, `world/yard.js`), in the order of his climb. */
export const KEYS = ['ecrire', 'calculer', 'ordre'];
const [K1, K2, K3] = KEYS;

/**
 * The board's numbers — ONE place: the script, the memo and the tests read them from here. A number in scientific
 * notation is { m, e } (m × 10ᵉ); `lo`, `hi`: the floors of the station's ruler.
 */
export const BOARD = {
  /** 1 · the trees of a region */
  foret: { n: 4700000, lo: 3, hi: 8 },
  /** 1 · a red blood cell, in metres */
  globule: { n: 0.000007, lo: -8, hi: -3 },
  /** 2 · a pile of sheets: how many, how thick (m) */
  pile: { count: { m: 2.5, e: 5 }, thick: { m: 6, e: -5 }, lo: -1, hi: 4 },
  /** 2 · the water of a town (litres a year) and its inhabitants */
  eau: { water: { m: 6.3, e: 9 }, people: { m: 2.1, e: 5 }, lo: 2, hi: 6 },
  /** 3 · a bath and a drop (millilitres) */
  gouttes: { bath: { m: 1.4, e: 5 }, drop: { m: 5, e: -2 }, lo: 2, hi: 8 },
  /** 3 · the masses of the Earth and the Moon (kg, rounded) */
  masses: { earth: { m: 6, e: 24 }, moon: { m: 7.3, e: 22 }, lo: -2, hi: 3 },
};
const { foret: F, globule: G, pile: P, eau: W, gouttes: D, masses: M } = BOARD;

// ───────────────────────── numbers in scientific notation ─────────────────────────

/** A value exact to twelve significant digits (the board's numbers are short decimals). */
const tidy = (v) => Number(v.toPrecision(12));
export const valueOf = ({ m, e }) => tidy(m * 10 ** e);
/** The scientific notation of a positive value: { m, e } with 1 ≤ m < 10. */
export function sci(v) {
  const e = Math.floor(Math.log10(v) + 1e-12);
  return { m: tidy(v / 10 ** e), e };
}
const product = (x, y) => ({ m: tidy(x.m * y.m), e: x.e + y.e });
const quotient = (x, y) => ({ m: tidy(x.m / y.m), e: x.e - y.e });

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const supText = (e) => [...String(e)].map((c) => SUP[c]).join('');
/** A decimal in plain text, French: « 4,7 », « 0,000 007 », « 4 700 000 ». */
export function decText(v) {
  const [w, d = ''] = Math.abs(v)
    .toFixed(12)
    .replace(/\.?0+$/, '')
    .split('.');
  return `${v < 0 ? '−' : ''}${formatFr(Number(w))}${d ? `,${d.replace(/(\d{3})(?=\d)/g, '$1 ')}` : ''}`;
}
/** The same in LaTeX: « 0{,}000\\,007 ». */
export function decTex(v) {
  const [w, d = ''] = Math.abs(v)
    .toFixed(12)
    .replace(/\.?0+$/, '')
    .split('.');
  return `${String(w).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,')}${d ? `{,}${d.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : ''}`;
}
/** « 4{,}7 \\times 10^{6} ». */
export const sciTex = ({ m, e }) => `${decTex(m)} \\times 10^{${e}}`;
/** A card, in KaTeX (the board typesets a card holding `$`): « $4{,}7 \\times 10^{6}$ »; « $10^{6}$ » when `bare`. */
export const cardTex = ({ m, e }, bare = false) => (bare && m === 1 ? `$10^{${e}}$` : `$${sciTex({ m, e })}$`);

// ───────────────────────── the ruler of the powers of ten (a station's figure) ─────────────────────────

/**
 * The powers of ten from 10^lo to 10^hi as a plane figure (a bank sheet's `statement.figure`): its floors in a row, the
 * smallest on the left, each named below; with `at`, the quantity stands over its place on the ruler (the proof,
 * `figureAfter`), its name above it.
 */
export function ruler({ lo, hi }, aria, at = null) {
  const name = (e) => (e === 0 ? '1' : e === 1 ? '10' : `10${supText(e)}`);
  const floors = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const points = Object.fromEntries(floors.map((e) => [name(e), [(e - lo) * 1.5, 0]]));
  const fig = {
    points,
    segments: [[name(lo), name(hi)]],
    labels: Object.fromEntries(floors.map((e) => [name(e), 's'])),
    ariaLabel: aria,
  };
  if (!at) return fig;
  const x = Math.round((Math.log10(at.value) - lo) * 1.5 * 100) / 100;
  return {
    ...fig,
    points: { ...points, [at.name]: [x, 1.5], ici: [x, 0] },
    segments: [...fig.segments, { from: at.name, to: 'ici', tone: 'emerald' }],
    labels: { ...fig.labels, [at.name]: 'n' },
    hidden: ['ici'],
  };
}
const figures = (r, aria, name, value) => ({
  figure: ruler(r, aria),
  figureAfter: ruler(r, `${aria}, et la place de la quantité`, { name, value }),
});

/** The cards of a station, as { text: value }; the answer is every card whose value is the truth (`right` decides). */
const ask = (cards, right) => ({
  options: cards.map(([t]) => t),
  answer: cards.filter(([, v]) => right(v)).map(([t]) => t),
});
const same = (truth) => (v) => Math.abs(v - truth) <= 1e-9 * Math.abs(truth);

// 1 · the trees and the blood cell
const F_S = sci(F.n);
const G_S = sci(G.n);
// 2 · the pile and the water
const P_RAW = product(P.count, P.thick);
const P_V = valueOf(P_RAW);
const W_RAW = quotient(W.water, W.people);
const W_V = valueOf(W_RAW);
// 3 · the drops and the masses: the quotient, and the power of ten nearest to it
const D_Q = quotient(D.bath, D.drop);
const D_V = valueOf(D_Q);
const M_Q = quotient(M.earth, M.moon);
const M_V = valueOf(M_Q);
/** The order of magnitude: the power of ten nearest to a value. */
export const orderOf = (v) => Math.round(Math.log10(v));
const pow = (e) => ({ m: 1, e });

/** The words of the cards: writings, heights, litres, sizes — never planks (A10). */
const WRITING = { card: 'Écriture', held: 'Le même nombre', fell: 'Un autre nombre' };
const HEIGHT = { card: 'Hauteur', held: 'La bonne hauteur', fell: 'Une autre hauteur' };
const LITRES = { card: 'Litres', held: 'Le compte est bon', fell: 'Un autre compte' };
const SIZE = { card: 'Environ', held: 'Le plus proche', fell: 'Plus loin' };

/** French typography laid on the sentences of a step; its figures are kept as they are. */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({
  ...s,
  ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, fr(s[k])])),
  ...(s.facts ? { facts: s.facts.map(fr) } : {}),
});

/**
 * The situation the lesson OPENS with: the first target of the student's lighthouse (`world/yard.js › TARGETS[0]`, the
 * Moon at 3,84 × 10⁵ km), quoted on purpose — the only numbers of the board that are the world's; its ruler is the
 * world's track, three powers of ten on each side (`grandZoom/rules.js › beamOf`).
 */
export const SITUATION = { m: 3.84, e: 5, lo: 2, hi: 8 };
const S = SITUATION;
const S_V = valueOf(S);

export const SCRIPT = {
  title: 'Très grand, très petit\u00a0: la notation scientifique',
  steps: [
    // 0 · the real situation of the world: the lighthouse aims at the Moon
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Le phare vise la Lune',
      text: `Zéro règle son phare sur la Lune. La Lune est à $${decTex(S_V)}$ km. Le faisceau mesure $${decTex(S.m)} \\times 10^{n}$ km : Zéro choisit l’exposant $n$, puis il envoie.`,
      facts: [`$${decTex(S_V)}$ km`, `$${decTex(S.m)} \\times 10^{\\,?}$ km`],
      figure: ruler(S, 'La règle des puissances de dix, du phare à la Lune'),
      question: 'Quel exposant faut-il pour que le faisceau touche la Lune ?',
      after: `$${sciTex(S)} = ${decTex(S_V)}$ : avec l’exposant $${S.e}$, le faisceau touche la Lune. Avec $${S.e - 1}$, il s’arrête à $${decTex(valueOf({ m: S.m, e: S.e - 1 }))}$ km, bien avant.`,
      cue: 'Combien de fois la virgule doit-elle sauter ? Qui prévoit ?',
    },
    // 1 · one number, several writings
    {
      id: 'foret',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Les arbres d’une région',
      text: `Une région compte $${decTex(F.n)}$ arbres. On veut écrire ce nombre avec une puissance de 10.`,
      question: 'Quelles écritures donnent ce nombre d’arbres ?',
      ...ask(
        [
          [cardTex(F_S), valueOf(F_S)],
          [cardTex({ m: F_S.m * 10, e: F_S.e - 1 }), valueOf({ m: F_S.m * 10, e: F_S.e - 1 })],
          [cardTex({ m: F_S.m, e: F_S.e - 1 }), valueOf({ m: F_S.m, e: F_S.e - 1 })],
          [cardTex({ m: tidy(F_S.m / 10), e: F_S.e }), valueOf({ m: tidy(F_S.m / 10), e: F_S.e })],
        ],
        same(F.n),
      ),
      words: WRITING,
      ...figures(F, 'Les puissances de 10, de mille à cent millions', 'Arbres', F.n),
      after: `$${decTex(F.n)} = ${sciTex(F_S)} = ${sciTex({ m: F_S.m * 10, e: F_S.e - 1 })}$. Parmi les deux, une seule a un chiffre entre 1 et 9 devant la virgule. Compter les cinq zéros donne $${sciTex({ m: F_S.m, e: F_S.e - 1 })}$, dix fois trop peu.`,
      cue: 'Combien de zéros ? De combien de chiffres la virgule a-t-elle sauté ?',
    },
    {
      id: 'globule',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Un globule rouge',
      text: `Un globule rouge mesure environ $${decTex(G.n)}$ m de large.`,
      question: 'Quelles écritures donnent cette largeur, en mètres ?',
      ...ask(
        [
          [cardTex(G_S), valueOf(G_S)],
          [cardTex({ m: G_S.m, e: -G_S.e }), valueOf({ m: G_S.m, e: -G_S.e })],
          [cardTex({ m: G_S.m * 10, e: G_S.e - 1 }), valueOf({ m: G_S.m * 10, e: G_S.e - 1 })],
          [cardTex({ m: G_S.m, e: G_S.e + 1 }), valueOf({ m: G_S.m, e: G_S.e + 1 })],
        ],
        same(G.n),
      ),
      words: WRITING,
      ...figures(G, 'Les puissances de 10, de cent millionièmes à un millième', 'Globule', G.n),
      after: `$${decTex(G.n)} = \\dfrac{${G_S.m}}{${decTex(10 ** -G_S.e)}} = ${sciTex(G_S)}$ : pour passer après le ${G_S.m}, la virgule saute six chiffres vers la droite. Les cinq zéros après la virgule ne font que cinq sauts.`,
      cue: 'Après le 7 : de combien de chiffres la virgule saute-t-elle ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['rangs'],
      cue: `Qui écrit ${formatFr(81000)} et 0,000 3 en notation scientifique ?`,
    },
    // 2 · products and quotients
    {
      id: 'pile',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une pile de feuilles',
      text: `Une imprimerie empile $${sciTex(P.count)}$ feuilles. Chaque feuille a une épaisseur de $${sciTex(P.thick)}$ m.`,
      question: 'Quelles écritures donnent la hauteur de la pile, en mètres ?',
      ...ask(
        [
          [cardTex(sci(P_V)), valueOf(sci(P_V))],
          [cardTex(P_RAW), P_V],
          [cardTex({ m: P.count.m + P.thick.m, e: P_RAW.e }), valueOf({ m: P.count.m + P.thick.m, e: P_RAW.e })],
          [cardTex({ m: P_RAW.m, e: P.count.e * P.thick.e }), valueOf({ m: P_RAW.m, e: P.count.e * P.thick.e })],
        ],
        same(P_V),
      ),
      words: HEIGHT,
      ...figures(P, 'Les puissances de 10, d’un dixième à dix mille', 'Pile', P_V),
      after: `D’un côté $${decTex(P.count.m)} \\times ${decTex(P.thick.m)} = ${decTex(P_RAW.m)}$, de l’autre $10^{${P.count.e}} \\times 10^{${P.thick.e}} = 10^{${P_RAW.e}} = 1$. La pile mesure ${decText(P_V)} m, soit $${sciTex(sci(P_V))}$ m.`,
      cue: 'Qui multiplie d’abord les nombres ? Qui s’occupe des puissances ?',
    },
    {
      id: 'eau',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'L’eau d’une ville',
      text: `Une ville utilise $${sciTex(W.water)}$ litres d’eau par an pour $${sciTex(W.people)}$ habitants.`,
      question: 'Combien de litres par habitant et par an ?',
      ...ask(
        [
          [cardTex(W_RAW), W_V],
          [cardTex({ m: W_RAW.m, e: W.water.e + W.people.e }), valueOf({ m: W_RAW.m, e: W.water.e + W.people.e })],
          [
            cardTex({ m: tidy(W.water.m - W.people.m), e: W_RAW.e }),
            valueOf({ m: tidy(W.water.m - W.people.m), e: W_RAW.e }),
          ],
          [cardTex({ m: W_RAW.m, e: -W_RAW.e }), valueOf({ m: W_RAW.m, e: -W_RAW.e })],
        ],
        same(W_V),
      ),
      words: LITRES,
      ...figures(W, 'Les puissances de 10, de cent à un million', 'Habitant', W_V),
      after: `$${decTex(W.water.m)} \\div ${decTex(W.people.m)} = ${W_RAW.m}$ et $\\dfrac{10^{${W.water.e}}}{10^{${W.people.e}}} = 10^{${W_RAW.e}}$ : chaque habitant utilise $${sciTex(W_RAW)}$ litres par an, soit ${formatFr(W_V)} litres.`,
      cue: 'Diviser deux puissances de 10 : combien de facteurs 10 restent ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['ensemble'],
      cue: 'Qui multiplie deux nombres écrits ainsi, puis remet en forme ?',
    },
    // 3 · « how many times »: a size, read on the exponent
    {
      id: 'gouttes',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Une baignoire goutte à goutte',
      text: `Une baignoire contient $${sciTex(D.bath)}$ mL d’eau. Une goutte d’eau fait environ $${sciTex(D.drop)}$ mL.`,
      question: 'Il faut environ combien de gouttes pour la remplir ?',
      ...ask(
        [
          [cardTex(pow(orderOf(D_V)), true), 10 ** orderOf(D_V)],
          [cardTex(pow(D_Q.e), true), 10 ** D_Q.e],
          [cardTex(pow(D.bath.e + D.drop.e), true), 10 ** (D.bath.e + D.drop.e)],
          [cardTex(D.bath), valueOf(D.bath)],
        ],
        (v) => v === 10 ** orderOf(D_V),
      ),
      words: SIZE,
      ...figures(D, 'Les puissances de 10, de cent à cent millions', 'Gouttes', D_V),
      after: `« Combien de fois » : on divise. $\\dfrac{${sciTex(D.bath)}}{${sciTex(D.drop)}} = ${sciTex(D_Q)} = ${sciTex(sci(D_V))}$ : environ $10^{${orderOf(D_V)}}$, de l’ordre du million de gouttes.`,
      cue: 'Combien de fois une goutte tient-elle dans la baignoire ?',
    },
    {
      id: 'masses',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'La Terre et la Lune',
      text: `La Terre a une masse d’environ $${sciTex(M.earth)}$ kg, la Lune d’environ $${sciTex(M.moon)}$ kg.`,
      question: 'La Terre est environ combien de fois plus lourde que la Lune ?',
      ...ask(
        [
          [cardTex(pow(orderOf(M_V)), true), 10 ** orderOf(M_V)],
          [cardTex(pow(M.earth.e + M.moon.e), true), 10 ** (M.earth.e + M.moon.e)],
          [cardTex(pow(-orderOf(M_V)), true), 10 ** -orderOf(M_V)],
          [cardTex(pow(orderOf(M_V) - 1), true), 10 ** (orderOf(M_V) - 1)],
        ],
        (v) => v === 10 ** orderOf(M_V),
      ),
      words: SIZE,
      ...figures(M, 'Les puissances de 10, d’un centième à mille', 'Rapport', M_V),
      after: `$\\dfrac{${sciTex(M.earth)}}{${sciTex(M.moon)}} \\approx ${decTex(Math.round(M_V * 10) / 10)}$ : le résultat est près de $10^{${orderOf(M_V)}}$. La Terre est environ cent fois plus lourde.`,
      cue: 'Comparer deux masses : on soustrait ou on divise ? Pourquoi ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['quotient', 'taille'],
      cue: 'Un quotient de deux grands nombres : où lire son ordre de grandeur ?',
    },
    // the copybook: two pages
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: `Après la copie : qui écrit 0,000 45 et ${formatFr(6200)} sans regarder ?`,
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : la clé 3',
      tablets: [K3],
      cue: 'Après la copie : quand diviser, quand soustraire deux quantités ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  foret: F_S,
  globule: G_S,
  pile: { raw: P_RAW, value: P_V, sci: sci(P_V) },
  eau: { raw: W_RAW, value: W_V },
  gouttes: { raw: D_Q, value: D_V, order: orderOf(D_V) },
  masses: { value: M_V, order: orderOf(M_V) },
};
