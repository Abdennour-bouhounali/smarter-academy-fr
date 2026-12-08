/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Nothing is ported (the Algerian platform has no board for these points). The hour follows the student's world « Le
 * Grand Zoom »: a WINCH whose wheels « × a » lift the cabin one floor and whose wheels « ÷ a » lower it one floor, on a
 * ruler of the powers of a — the board's OWN winches, never the student's levels nor a sheet of the bank:
 *   1 one wheel up and five down on a winch of 10: the cabin stops at 0,000 1, never at 0 (`quotient`); two up and two
 *     down on a winch of 5: it comes back to 1;
 *   2 only wheels down: the floor written 2⁻³ holds 0,125, a positive number under 1; the floor 10⁻⁵ holds 0,000 01
 *     (`inverse`);
 *   3 3³ × 3⁻⁵ unfolded into wheels: three up, five down, 3⁻² (`definition`);
 *   4 too many wheels to draw: 10⁹ × 10⁻⁶ is counted, five packets of 3² are counted (`regles`, beyond the programme).
 * KIT LIMIT (reported, not bent): the board proves an `ask` over plank bridges unless the lesson's world content says
 * `boardAsk: 'none'` (`lessonScripts.js › askProof`) — the world « Le Grand Zoom » does not say it. Each station
 * therefore CARRIES its figure (`figure`): the ruler of floors of its winch, drawn by the practice space's StatementFigure;
 * once the class has checked, `figureAfter` puts the cabin on the floor where it stops. With a figure, no bridge is drawn
 * and a card agrees when it is in `answer` (`askHeld`).
 * The numbers are the board's own (`BOARD`); `board.test.js` computes every card and every floor apart. A `cue` is at
 * most 70 characters; nothing the class reads before a naming says its key's name (the words are listed in the test).
 */
import { formatFr } from '@smarter-academy/core';
import { fr } from '../../../../../../common/gameworld/kit/authoring/numbers';

/** The four keys of the lesson (the tablets of the student's world, `world/yard.js`), in the order of his climb. */
export const KEYS = ['quotient', 'inverse', 'definition', 'regles'];
const [K1, K2, K3, K4] = KEYS;

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** 1 · a winch of 10: one wheel up, five wheels down; its ruler from 0,000 1 to 10 */
  treuil: { a: 10, up: 1, down: 5, lo: -4, hi: 1 },
  /** 1 · a winch of 5: as many wheels up as down */
  autant: { a: 5, up: 2, down: 2, lo: -2, hi: 2 },
  /** 2 · a winch of 2 with wheels down only */
  descente: { a: 2, up: 0, down: 3, lo: -3, hi: 3 },
  /** 2 · the floor written 10⁻⁵ */
  plancher: { a: 10, e: -5, lo: -5, hi: 1 },
  /** 3 · a product of two powers of 3, to unfold */
  deplie: { a: 3, m: 3, n: -5, lo: -3, hi: 3 },
  /** 4 · a product of powers of 10, too many wheels to draw; the ruler every third floor */
  compteur: { a: 10, m: 9, n: -6, lo: -6, hi: 9, step: 3 },
  /** 4 · five packets of 3² ; the ruler every second floor */
  paquets: { a: 3, m: 2, k: 5, lo: 0, hi: 12, step: 2 },
};
const { treuil: T, autant: A, descente: D, plancher: P, deplie: U, compteur: C, paquets: Q } = BOARD;

// ───────────────────────── writing numbers ─────────────────────────

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
/** An exponent in plain text: « ⁻³ ». */
const supText = (e) => [...String(e)].map((c) => SUP[c]).join('');
/** A power in plain text, as a card or a floor writes it: « 3⁻² », « 10³ », « 3 », « 1 ». */
export const powText = (a, e) => (e === 0 ? '1' : e === 1 ? String(a) : `${a}${supText(e)}`);
/** The digits of a positive value, exact to twelve decimals: [whole part, decimals]. */
const digitsOf = (v) => {
  const [w, d = ''] = Math.abs(v)
    .toFixed(12)
    .replace(/\.?0+$/, '')
    .split('.');
  return [Number(w), d];
};
/** A decimal in plain text, French: « 0,000 1 », « 1 000 », « −8 » (decimals grouped by three, U+202F). */
export function decText(v) {
  const [w, d] = digitsOf(v);
  const dec = d ? `,${d.replace(/(\d{3})(?=\d)/g, '$1 ')}` : '';
  return `${v < 0 ? '−' : ''}${formatFr(w)}${dec}`;
}
/** The same in LaTeX: « 0{,}000\\,1 ». */
export function decTex(v) {
  const [w, d] = digitsOf(v);
  const whole = String(w).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return `${v < 0 ? '-' : ''}${whole}${d ? `{,}${d.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : ''}`;
}
/** a × a × … (k factors), in LaTeX. */
const times = (a, k) => Array(k).fill(a).join(' \\times ');
/** What the wheels write: up over down, as a fraction (1 on top when nothing goes up). */
const wheels = (a, up, down) => `\\dfrac{${up ? times(a, up) : 1}}{${times(a, down)}}`;

// ───────────────────────── the ruler of floors (a station's figure) ─────────────────────────

/** The floors of a ruler, from its lowest exponent to its highest. */
const floorsOf = ({ lo, hi, step = 1 }) => Array.from({ length: (hi - lo) / step + 1 }, (_, i) => lo + i * step);
/** A floor's name on the ruler: its decimal value, or its power (once the class has met the notation). */
const LABELS = { decimal: (a, e) => decText(a ** e), power: powText };
/**
 * The ruler of a winch as a plane figure (a bank sheet's `statement.figure`): its floors in a row, the lowest on the left,
 * each named below; with `stop`, the cabin stands over the floor where it stops (the proof, `figureAfter`).
 */
export function ruler(r, label, aria, stop = null) {
  const name = (e) => LABELS[label](r.a, e);
  const floors = floorsOf(r);
  // a decimal floor name is long (« 0,000 1 »): its floors stand further apart
  const gap = label === 'decimal' ? 2.2 : 1.5;
  const points = Object.fromEntries(floors.map((e, i) => [name(e), [i * gap, 0]]));
  const fig = {
    points,
    segments: [[name(floors[0]), name(floors.at(-1))]],
    labels: Object.fromEntries(floors.map((e) => [name(e), 's'])),
    ariaLabel: aria,
  };
  if (stop == null) {
    // BEFORE the check the ruler names no floor the class must find (A12): a decimal ruler names the floors from 1 up
    // (those under 1 are what the lesson writes), a ruler of powers names 1 and its two ends only
    const unnamed = floors.filter((e) =>
      label === 'decimal' ? e < 0 : e !== 0 && e !== floors[0] && e !== floors.at(-1),
    );
    return unnamed.length ? { ...fig, hidden: unnamed.map(name) } : fig;
  }
  return {
    ...fig,
    points: { ...points, Cabine: [points[name(stop)][0], 1.5] },
    segments: [...fig.segments, { from: 'Cabine', to: name(stop), tone: 'emerald' }],
    labels: { ...fig.labels, Cabine: 'n' },
  };
}
/** A station's two figures: the ruler before the check, the ruler and the cabin after it. */
const figures = (r, label, aria, stop) => ({
  figure: ruler(r, label, aria),
  figureAfter: ruler(r, label, `${aria}, la cabine à l’étage où elle s’arrête`, stop),
});

/** The cards of a station: [text, value]; the answer is every card whose value is the truth. */
const ask = (cards, truth) => ({
  options: cards.map(([t]) => t),
  answer: cards.filter(([, v]) => Math.abs(v - truth) < 1e-12).map(([t]) => t),
});
/** The words of a card: a floor of the winch, never a plank (A10). */
const FLOOR = { card: 'Étage', held: 'La cabine y arrive', fell: 'Pas cet étage' };
const POWER = { card: 'Exposant', held: 'La cabine y arrive', fell: 'Pas cet étage' };
/** An exponent on a card, in plain text: « −2 », « 10 ». */
const expText = (e) => (e < 0 ? `−${-e}` : String(e));
/** The cards of a power station: the exponents; the answer is the exponent where the cabin stops. */
const askExp = (es, truth) =>
  ask(
    es.map((e) => [expText(e), e]),
    truth,
  );

// 1 · the pairs
const T_E = T.up - T.down;
const A_E = A.up - A.down;
// 2 · below 1
const D_E = D.up - D.down;
// 3 · unfolded
const U_E = U.m + U.n;
// 4 · counted
const C_E = C.m + C.n;
const Q_E = Q.m * Q.k;

/**
 * The situation the lesson OPENS with: the first winch of the student's climb (`world/yard.js › WINCH.quotient[0]`),
 * quoted on purpose — the only numbers of the board that are the world's; its ruler is the world's floors around 1.
 */
export const SITUATION = { a: 10, up: 3, down: 5, lo: -2, hi: 2 };
const S = SITUATION;
const S_E = S.up - S.down;

/** French typography laid on the sentences of a step; its figures are kept as they are (their names are numbers). */
const TEXTS = ['title', 'text', 'question', 'after', 'cue'];
const french = (s) => ({
  ...s,
  ...Object.fromEntries(TEXTS.filter((k) => s[k]).map((k) => [k, fr(s[k])])),
  ...(s.facts ? { facts: s.facts.map(fr) } : {}),
});

export const SCRIPT = {
  title: 'Les puissances d’exposant négatif',
  steps: [
    // 0 · the real situation of the world: Zéro's first winch
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'Le treuil du jetpack',
      text: `Zéro monte sur son jetpack. Son treuil a $${S.up}$ roues « $\\times ${S.a}$ » : chacune fait monter la cabine d’un étage. Il a aussi $${S.down}$ roues « $\\div ${S.a}$ » : chacune la fait redescendre d’un étage. La cabine part de l’étage $1$.`,
      facts: [`$${S.up}$ roues qui montent`, `$${S.down}$ roues qui descendent`],
      figure: ruler(S, 'decimal', `La règle des étages du treuil de ${S.a}`),
      question: 'À quel étage la cabine s’arrête-t-elle ?',
      after: `$${wheels(S.a, S.up, S.down)} = \\dfrac{1}{${times(S.a, -S_E)}} = ${decTex(S.a ** S_E)}$ : la cabine s’arrête sous l’étage $1$, jamais à $0$.`,
      cue: 'Au-dessus ou au-dessous de l’étage 1 ? Qui prévoit ?',
    },
    // 1 · what is left when wheels up and wheels down meet
    {
      id: 'treuil',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le treuil du tableau',
      text: `Une roue « $\\times ${T.a}$ » fait monter la cabine d’un étage, une roue « $\\div ${T.a}$ » la fait descendre d’un étage. La cabine part de l’étage 1. Ce treuil a une roue qui monte et cinq qui descendent : $${wheels(T.a, T.up, T.down)}$.`,
      question: 'À quel étage la cabine s’arrête-t-elle ?',
      ...ask(
        [
          [decText(T.a ** T_E), T.a ** T_E],
          [decText(T.a ** -T_E), T.a ** -T_E],
          [decText(0), 0],
        ],
        T.a ** T_E,
      ),
      words: FLOOR,
      ...figures(T, 'decimal', `La règle des étages du treuil de ${T.a}`, T_E),
      after: `Une roue qui monte et une qui descend se compensent : $\\dfrac{${T.a}}{${T.a}} = 1$. Il reste quatre roues « $\\div ${T.a}$ » : $\\dfrac{1}{${times(T.a, -T_E)}} = \\dfrac{1}{${decTex(T.a ** -T_E)}} = ${decTex(T.a ** T_E)}$.`,
      cue: 'Avant de lancer : qui prévoit l’étage ? Qui dit pourquoi ?',
    },
    {
      id: 'autant',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Autant de roues dans chaque sens',
      text: `Un autre treuil a deux roues « $\\times ${A.a}$ » et deux roues « $\\div ${A.a}$ » : $${wheels(A.a, A.up, A.down)}$.`,
      question: 'À quel étage la cabine s’arrête-t-elle ?',
      ...ask(
        [
          [decText(0), 0],
          [decText(A.a ** A_E), A.a ** A_E],
          [decText(A.a ** A.up), A.a ** A.up],
          [decText(A.a ** -A.down), A.a ** -A.down],
        ],
        A.a ** A_E,
      ),
      words: FLOOR,
      ...figures(A, 'decimal', `La règle des étages du treuil de ${A.a}`, A_E),
      after: `Chaque roue qui monte est compensée par une roue qui descend : $${wheels(A.a, A.up, A.down)} = 1$. La cabine revient à l’étage 1. En haut de la fraction, il reste 1, jamais 0.`,
      cue: 'Tout se compense : que reste-t-il en haut de la fraction ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K1,
      recall: ['paire'],
      cue: 'Que vaut $7 \\times 7 \\times 7$ sur $7 \\times 7$ ? Et $7 \\times 7$ sur $7 \\times 7 \\times 7$ ?',
    },
    // 2 · below the floor 1
    {
      id: 'descente',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Rien que des descentes',
      text: `Trois roues « $\\div ${D.a}$ », aucune qui monte : $${wheels(D.a, D.up, D.down).replace('\\dfrac', '\\tfrac')}$. Le treuil note cet étage $${D.a}^{${D_E}}$ : trois crans sous l’étage 1.`,
      question: 'Quel nombre est écrit à cet étage ?',
      ...ask(
        [
          [decText(D.a ** D_E), D.a ** D_E],
          [decText(-(D.a ** -D_E)), -(D.a ** -D_E)],
          [decText(D.a * D_E), D.a * D_E],
          [decText(D.a ** -D_E), D.a ** -D_E],
        ],
        D.a ** D_E,
      ),
      words: FLOOR,
      ...figures(D, 'decimal', `La règle des étages du treuil de ${D.a}`, D_E),
      after: `On part de 1 et on divise trois fois par ${D.a} : $${D.a}^{${D_E}} = \\dfrac{1}{${D.a}^{${-D_E}}} = \\dfrac{1}{${D.a ** -D_E}} = ${decTex(D.a ** D_E)}$. Le nombre reste positif, plus petit que 1.`,
      cue: 'Le signe moins de l’exposant : dit-il « négatif », ou « en bas » ?',
    },
    {
      id: 'plancher',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Cinq crans sous 1',
      text: `Sur un treuil à roues « $\\div ${P.a}$ », la cabine s’arrête à l’étage noté $${P.a}^{${P.e}}$.`,
      question: 'Quel nombre est écrit à cet étage ?',
      ...ask(
        [
          [decText(P.a ** P.e), P.a ** P.e],
          [decText(-(P.a ** -P.e)), -(P.a ** -P.e)],
          [decText(P.a * P.e), P.a * P.e],
        ],
        P.a ** P.e,
      ),
      words: FLOOR,
      ...figures(P, 'decimal', `La règle des étages du treuil de ${P.a}`, P.e),
      after: `$${P.a}^{${P.e}} = \\dfrac{1}{${P.a}^{${-P.e}}} = \\dfrac{1}{${decTex(P.a ** -P.e)}} = ${decTex(P.a ** P.e)}$ : cinq divisions par ${P.a} en partant de 1.`,
      cue: 'Combien de divisions par 10 ? À quel rang tombe le chiffre 1 ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K2,
      recall: ['inverse'],
      cue: 'Un exposant négatif rend-il le nombre négatif ? Qui le prouve ?',
    },
    // 3 · two powers, unfolded into wheels
    {
      id: 'deplie',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Deux puissances sur un treuil',
      text: `Le treuil reçoit $${U.a}^{${U.m}} \\times ${U.a}^{${U.n}}$. $${U.a}^{${U.m}}$, ce sont trois roues « $\\times ${U.a}$ » ; $${U.a}^{${U.n}}$, cinq roues « $\\div ${U.a}$ ».`,
      question: `La cabine s’arrête à une puissance de ${U.a} : quel est son exposant ?`,
      ...askExp([U_E, U.m * U.n, -U_E, U.m - U.n], U_E),
      words: POWER,
      ...figures(U, 'power', `La règle des étages du treuil de ${U.a}`, U_E),
      after: `$${U.a}^{${U.m}} \\times ${U.a}^{${U.n}} = \\dfrac{${times(U.a, U.m)}}{${times(U.a, -U.n)}} = \\dfrac{1}{${times(U.a, -U_E)}} = ${U.a}^{${U_E}}$ : trois facteurs en haut, cinq en bas, il en reste deux en bas.`,
      cue: 'Les cinq roues qui descendent : en haut ou en bas de la fraction ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K3,
      recall: ['déplie'],
      cue: 'Trois roues qui montent, cinq qui descendent : quel exposant ?',
    },
    // 4 · too many wheels: they are counted
    {
      id: 'neuf-six',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Trop de roues pour les dessiner',
      text: `Le treuil reçoit $${C.a}^{${C.m}} \\times ${C.a}^{${C.n}}$ : neuf roues « $\\times ${C.a}$ » et six roues « $\\div ${C.a}$ ». On ne les dessine plus.`,
      question: `La cabine s’arrête à une puissance de ${C.a} : quel est son exposant ?`,
      ...askExp([C_E, C.m * C.n, C.m - C.n, -C_E], C_E),
      words: POWER,
      ...figures(C, 'power', `La règle des étages du treuil de ${C.a}, de trois en trois`, C_E),
      after: `Neuf montées, six descentes : $${C.m} + (${C.n}) = ${C_E}$, donc $${C.a}^{${C.m}} \\times ${C.a}^{${C.n}} = ${C.a}^{${C_E}}$. Avec $${C.m} \\times (${C.n})$, la cabine tomberait à $${C.a}^{${C.m * C.n}}$.`,
      cue: 'Combien de roues montent ? Combien de descentes les compensent ?',
    },
    {
      id: 'paquets',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Des paquets de roues',
      text: `Le treuil reçoit cinq paquets pareils, chacun de deux roues « $\\times ${Q.a}$ ». Un paquet s’écrit $${Q.a}^{${Q.m}}$, les cinq s’écrivent $(${Q.a}^{${Q.m}})^{${Q.k}}$.`,
      question: `La cabine s’arrête à une puissance de ${Q.a} : quel est son exposant ?`,
      ...askExp([Q_E, Q.m + Q.k, Q.m ** Q.k], Q_E),
      words: POWER,
      ...figures(Q, 'power', `La règle des étages du treuil de ${Q.a}, de deux en deux`, Q_E),
      after: `Cinq paquets de deux roues : $${Q.m} \\times ${Q.k} = ${Q_E}$ roues, donc $(${Q.a}^{${Q.m}})^{${Q.k}} = ${Q.a}^{${Q_E}}$. Le calcul $${Q.m} + ${Q.k} = ${Q.m + Q.k}$ ne compte pas les paquets.`,
      cue: 'Cinq paquets de deux roues : combien de roues en tout ?',
    },
    {
      id: 'name-4',
      kind: 'name',
      chapter: 'On nomme',
      tablet: K4,
      recall: ['ajoute', 'multiplie'],
      cue: 'Trois paquets de deux roues qui montent : quel exposant ?',
    },
    // the copybook: two pages of two keys
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [K1, K2],
      cue: 'Après la copie : qui écrit l’inverse de $2 \\times 2$ sans regarder ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 3 et 4',
      tablets: [K3, K4],
      cue: 'Après la copie : quand déplier, quand compter les exposants ?',
    },
  ].map(french),
};

/** For the memo and the tests: what the board computes — the exponent where each cabin stops. */
export const FACTS = {
  treuil: { e: T_E, value: T.a ** T_E },
  autant: { e: A_E, value: A.a ** A_E },
  descente: { e: D_E, value: D.a ** D_E },
  plancher: { e: P.e, value: P.a ** P.e },
  deplie: { e: U_E },
  compteur: { e: C_E },
  paquets: { e: Q_E },
};
