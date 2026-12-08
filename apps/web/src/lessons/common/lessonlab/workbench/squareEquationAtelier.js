/**
 * « LES NOMBRES QUI ONT LE MÊME CARRÉ » — the PURE part of the atelier `square-equation-atelier` of « Mon labo »
 * (`tools/SquareEquationAtelier.jsx`; tested by `squareEquationAtelier.test.js`). Its lesson (`tools.js`):
 * x² = a has two opposite solutions when a > 0 (√a and −√a), one when a = 0, none when a < 0; a number and its opposite
 * have the same square; √a exact or approached; in a real situation the negative one may not make sense; and, further,
 * (x − h)² = a. Everything the screen reads is computed here: the situations (true numbers of France today), the
 * equation and its solutions, the scales of the drawings, the table on both sides of the mirror, the magnifier, the
 * difference of two squares, the words.
 * The count of solutions and the whole root are the island's mathematics (`gameworld/vault/math.js`, re-exported by
 * `gameworld/riddleIsle`), the French numbers the gallery's (`gameworld/numberGallery/rules.js`): imported, never rewritten.
 */
import { frTex, frText } from '../../gameworld/numberGallery/rules';
import { squareCount, wholeRoot } from '../../gameworld/vault/math';

const NB = ' ';
const NN = ' ';

export const round = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const isExact = (x, d) => Math.abs(x - round(x, d)) < 1e-9;

/** A number in TeX rounded to `d` decimals, and the sign that goes before it (= or ≈). */
export const numTex = (x, d = 2) => frTex(round(x, d));
export const relTex = (x, d = 2) => (isExact(x, d) ? '=' : '\\approx');
/** « 4,47 » or « environ 4,47 » in a sentence, the number typeset. */
const aboutWords = (x, d = 2) => `${isExact(x, d) ? '' : 'environ '}$${numTex(x, d)}$`;
/** A graduation in plain SVG text: a comma, a minus, groups of three. */
export const tickText = (n) => frText(round(n, 6)).replace(/\B(?=(\d{3})+(?!\d))/g, NN);

export const VIEWS = [
  { id: 'mirror', label: 'Miroir' },
  { id: 'parabola', label: 'Parabole' },
  { id: 'table', label: 'Tableau' },
  { id: 'factors', label: 'Facteurs' },
  { id: 'life', label: 'Vraie vie' },
];
/** « Plus loin »: (x − h)² = a, h among these (« À moi » only). */
export const SHIFTS = [0, 3, -2];
/** The magnifier: how many decimals. */
export const DIGITS = [
  { id: 0, label: 'unité' },
  { id: 1, label: 'dixième' },
  { id: 2, label: 'centième' },
  { id: 3, label: 'millième' },
];

// ───────────────────────── the situations ─────────────────────────

const P = (label, unitTex, min, max, step, first) => ({ label, unitTex, min, max, step, first });
const M2 = '\\text{ m}^2';
const CM2 = '\\text{ cm}^2';
const LENGTH = 'Un côté est une longueur, et une longueur n’est jamais négative.';

/**
 * A situation: `letter` its unknown; `p` the one real number he changes (label, unit, min, max, step, first);
 * `toA(p)` the a of « letter² = a », `toP(a)` back; `aTex(p)` a written exactly (when it is not a plain number);
 * `steps(p)` what is written BEFORE « letter² = a »; `story(p)`; `say(r)` the answer, r the positive solution;
 * `kind` what the unknown is (a length, a time, a speed: never negative), `why` the sentence of the filter;
 * `art` the drawing (`squareEquationPictures.jsx`), `unit` the unknown's unit in a sentence.
 */
export const SITUATIONS = [
  {
    id: 'own',
    name: 'À moi',
    line: 'Choisis $a$, même négatif.',
    letter: 'x',
    p: P('a', '', -25, 64, 1, 9),
    toA: (p) => p,
    toP: (a) => a,
    steps: () => [],
    story: () => `Ton équation, sans histoire. Fais passer $a$ au-dessus de $0$, sur $0$, puis en dessous.`,
    say: null,
    kind: null,
    why: `Sans situation, les deux solutions comptent${NB}: ce sont deux nombres, rien de plus.`,
    art: 'own',
    unit: '',
  },
  {
    id: 'terrace',
    name: 'La terrasse carrée',
    line: `$49$ m² de dalles${NB}: quel côté${NN}?`,
    letter: 'c',
    p: P('aire', M2, 4, 100, 1, 49),
    toA: (p) => p,
    toP: (a) => a,
    steps: () => [],
    story: (p) => `Une terrasse carrée a une aire de $${frTex(p)}$ m². Son côté mesure $c$ mètres.`,
    say: (r) => `La terrasse mesure ${aboutWords(r)} m de côté.`,
    kind: 'length',
    why: LENGTH,
    art: 'terrace',
    unit: 'm',
  },
  {
    id: 'room',
    name: 'La chambre de Léa',
    line: 'Une chambre carrée de $12$ m²',
    letter: 'c',
    p: P('aire', M2, 6, 25, 0.5, 12),
    toA: (p) => p,
    toP: (a) => a,
    steps: () => [],
    story: (p) =>
      `Léa a une chambre carrée de $${frTex(p)}$ m². Pour choisir un tapis, elle cherche le côté $c$, en mètres.`,
    say: (r) => `Chaque mur mesure ${aboutWords(r)} m.`,
    kind: 'length',
    why: LENGTH,
    art: 'room',
    unit: 'm',
  },
  {
    id: 'garden',
    name: 'Le potager de Nathan',
    line: '$36$ m² à clôturer',
    letter: 'c',
    p: P('aire', M2, 4, 100, 1, 36),
    toA: (p) => p,
    toP: (a) => a,
    steps: () => [],
    story: (p) =>
      `Nathan clôture un potager carré de $${frTex(p)}$ m² contre les lapins. Il lui faut le côté $c$, en mètres.`,
    say: (r) => `Côté ${aboutWords(r)} m${NB}: il faut ${aboutWords(4 * r)} m de grillage.`,
    kind: 'length',
    why: LENGTH,
    art: 'garden',
    unit: 'm',
  },
  {
    id: 'tile',
    name: 'Le carreau de Chloé',
    line: 'Un carreau carré de $225$ cm²',
    letter: 'c',
    p: P('aire', CM2, 100, 900, 25, 225),
    toA: (p) => p,
    toP: (a) => a,
    steps: () => [],
    story: (p) => `Chloé refait la crédence de la cuisine avec des carreaux carrés de $${frTex(p)}$ cm² chacun.`,
    say: (r) => `Un carreau mesure ${aboutWords(r, 1)} cm de côté.`,
    kind: 'length',
    why: LENGTH,
    art: 'tile',
    unit: 'cm',
  },
  {
    id: 'panel',
    name: 'Le panneau d’Adam',
    line: 'Un panneau solaire carré de $2$ m²',
    letter: 'c',
    p: P('aire', M2, 1, 4, 0.5, 2),
    toA: (p) => p,
    toP: (a) => a,
    steps: () => [],
    story: (p) =>
      `Adam pose sur le toit du garage un panneau solaire carré de $${frTex(p)}$ m². Quelle place faut-il prévoir${NN}?`,
    say: (r) => `Le panneau mesure ${aboutWords(r)} m de côté.`,
    kind: 'length',
    why: LENGTH,
    art: 'panel',
    unit: 'm',
  },
  {
    id: 'field',
    name: 'Le champ de Lucas',
    line: 'Un champ carré d’un hectare',
    letter: 'c',
    p: P('aire', '\\text{ ha}', 0.25, 4, 0.25, 1),
    toA: (p) => round(p * 10000, 6),
    toP: (a) => a / 10000,
    steps: (p) => [`c^2 = ${frTex(p)} \\text{ ha}`],
    story: (p) => `L’oncle de Lucas a un champ carré de $${frTex(p)}$ ha. Un hectare, c’est $10\\,000$ m².`,
    say: (r) => `Le champ mesure ${aboutWords(r, 1)} m de côté.`,
    kind: 'length',
    why: LENGTH,
    art: 'field',
    unit: 'm',
  },
  {
    id: 'fall',
    name: 'Le caillou de Hugo',
    line: `Lâché d’un pont${NB}: $d = 5t^2$`,
    letter: 't',
    p: P('hauteur', '\\text{ m}', 5, 100, 5, 45),
    toA: (p) => p / 5,
    toP: (a) => a * 5,
    steps: (p) => [`5t^2 = ${frTex(p)}`],
    story: (p) =>
      `Hugo lâche un caillou d’un pont, $${frTex(p)}$ m au-dessus de la rivière. Au bout de $t$ secondes, il est tombé d’environ $5t^2$ mètres.`,
    say: (r) => `Le caillou touche l’eau au bout de ${aboutWords(r)} s.`,
    kind: 'time',
    why: `Le temps est compté à partir du lâcher${NB}: il n’est jamais négatif.`,
    art: 'fall',
    unit: 's',
  },
  {
    id: 'dive',
    name: 'Le plongeon d’Inès',
    line: 'Du plongeoir de $10$ m',
    letter: 't',
    p: P('hauteur', '\\text{ m}', 1, 10, 0.5, 10),
    toA: (p) => p / 5,
    toP: (a) => a * 5,
    steps: (p) => [`5t^2 = ${frTex(p)}`],
    story: (p) =>
      `Inès saute d’un plongeoir à $${frTex(p)}$ m au-dessus de l’eau. Elle tombe d’environ $5t^2$ mètres en $t$ secondes.`,
    say: (r) => `Inès touche l’eau au bout de ${aboutWords(r)} s.`,
    kind: 'time',
    why: `Le temps est compté à partir du saut${NB}: il n’est jamais négatif.`,
    art: 'dive',
    unit: 's',
  },
  {
    id: 'pizza',
    name: 'La pizza de Jade',
    line: 'Une pizza ronde de $700$ cm²',
    letter: 'r',
    p: P('aire', CM2, 300, 1200, 50, 700),
    toA: (p) => p / Math.PI,
    toP: (a) => a * Math.PI,
    aTex: (p) => `\\dfrac{${frTex(p)}}{\\pi}`,
    steps: (p) => [`\\pi r^2 = ${frTex(p)}`],
    story: (p) => `Jade veut une pizza ronde de $${frTex(p)}$ cm². L’aire d’un disque de rayon $r$ est $\\pi r^2$.`,
    say: (r) => `Rayon ${aboutWords(r, 1)} cm${NB}: une pizza d’${aboutWords(2 * r, 0)} cm de diamètre.`,
    kind: 'length',
    why: `Un rayon est une longueur${NB}: jamais négatif.`,
    art: 'pizza',
    unit: 'cm',
  },
  {
    id: 'brake',
    name: 'Le freinage',
    line: 'Une voiture s’arrête en $25$ m',
    letter: 'v',
    p: P('arrêt', '\\text{ m}', 9, 169, 1, 25),
    toA: (p) => p * 100,
    toP: (a) => a / 100,
    steps: (p) => [`\\left(\\dfrac{v}{10}\\right)^2 = ${frTex(p)}`, `\\dfrac{v^2}{100} = ${frTex(p)}`],
    story: (p) =>
      `Sur route sèche, une voiture à $v$ km/h s’arrête en environ $\\left(\\dfrac{v}{10}\\right)^2$ mètres. Celle-ci s’est arrêtée en $${frTex(p)}$ m.`,
    say: (r) => `La voiture roulait à ${aboutWords(r, 0)} km/h.`,
    kind: 'speed',
    why: `Ici, $v$ est la vitesse lue au compteur${NB}: elle est positive.`,
    art: 'brake',
    unit: 'km/h',
  },
  {
    id: 'table',
    name: 'La table d’Emma',
    line: 'La diagonale d’une table carrée',
    letter: 'd',
    p: P('côté', '\\text{ cm}', 60, 120, 5, 80),
    toA: (p) => 2 * p * p,
    toP: (a) => Math.sqrt(Math.max(0, a) / 2),
    steps: (p) => [`d^2 = ${frTex(p)}^2 + ${frTex(p)}^2`],
    story: (p) =>
      `La table carrée d’Emma a $${frTex(p)}$ cm de côté. Deux côtés et la diagonale $d$ forment un triangle rectangle${NB}: Pythagore.`,
    say: (r) => `La diagonale mesure ${aboutWords(r, 1)} cm.`,
    kind: 'length',
    why: `Une diagonale est une longueur${NB}: jamais négative.`,
    art: 'table',
    unit: 'cm',
  },
  {
    id: 'bike',
    name: 'Le vélo de Rayan',
    line: `Rayan et son vélo${NB}: $70$ kg`,
    letter: 'v',
    p: P('énergie', '\\text{ J}', 350, 7000, 350, 3500),
    toA: (p) => p / 35,
    toP: (a) => a * 35,
    steps: (p) => [`\\dfrac{1}{2} \\times 70 \\times v^2 = ${frTex(p)}`, `35v^2 = ${frTex(p)}`],
    story: (p) =>
      `Rayan et son vélo pèsent $70$ kg. Lancés à $v$ m/s, ils ont une énergie de $\\dfrac{1}{2} \\times 70 \\times v^2$ joules${NB}: ici $${frTex(p)}$ J.`,
    say: (r) => `Rayan roule à ${aboutWords(r, 1)} m/s, soit ${aboutWords(r * 3.6, 0)} km/h.`,
    kind: 'speed',
    why: 'Ici, $v$ est une vitesse, comptée positive.',
    art: 'bike',
    unit: 'm/s',
  },
];

export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[1];

/** His number brought back to the situation's grid. */
export function paramOf(sit, v) {
  const { min, max, step, first } = sit.p;
  if (!Number.isFinite(v)) return first;
  return round(min + Math.round((clamp(v, min, max) - min) / step) * step, 6);
}
/** The a of the equation, kept clean of float dust. */
export const aOf = (sit, p) => round(sit.toA(p), 9);
/** a written exactly, in TeX. */
export const aTexOf = (sit, p) => (sit.aTex ? sit.aTex(p) : frTex(aOf(sit, p)));

// ───────────────────────── the equation ─────────────────────────

/** √a written exactly: a number when it is one (49 → 7, 0,25 → 0,5), else \sqrt{…}; null when a < 0. */
export function rootTex(a, aTex = frTex(a)) {
  if (a < 0) return null;
  const w = wholeRoot(a);
  if (w != null) return frTex(w);
  const r = round(Math.sqrt(a), 3);
  if (Math.abs(r * r - a) < 1e-9) return frTex(r);
  return `\\sqrt{${aTex}}`;
}
/** The solutions, the positive one first: h ± √a (two), h (one), none. */
export function rootsOf(a, h = 0) {
  const n = squareCount(a);
  if (n === 0) return [];
  if (n === 1) return [h];
  const r = Math.sqrt(a);
  return [round(h + r, 12), round(h - r, 12)];
}
const inner = (L, h) => (h ? `${L} ${h > 0 ? '-' : '+'} ${frTex(Math.abs(h))}` : L);
/** The left side: x^2 or (x - 3)^2. */
export const lhsTex = (L, h) => (h ? `(${inner(L, h)})^2` : `${L}^2`);

/**
 * The formula line: the equation, then what it becomes. → { eq, steps: [TeX …], count }.
 * a < 0: no step (the screen says why); a = 0: L = h; a > 0: the two opposite square roots, positive first.
 */
export function formulaOf(L, a, aTex, h = 0) {
  const count = squareCount(a);
  const eq = `${lhsTex(L, h)} = ${aTex}`;
  if (count === 0) return { eq, steps: [], count };
  const I = inner(L, h);
  if (count === 1) return { eq, steps: h ? [`${I} = 0`, `${L} = ${frTex(h)}`] : [`${L} = 0`], count };
  const r = rootTex(a, aTex);
  const first = `${I} = ${r} \\text{ ou } ${I} = -${r}`;
  if (!h) return { eq, steps: [first], count };
  const w = wholeRoot(a) ?? (/^\\sqrt/.test(r) ? null : Math.sqrt(a));
  const last =
    w != null
      ? `${L} = ${frTex(round(h + w, 9))} \\text{ ou } ${L} = ${frTex(round(h - w, 9))}`
      : `${L} = ${frTex(h)} + ${r} \\text{ ou } ${L} = ${frTex(h)} - ${r}`;
  return { eq, steps: [first, last], count };
}

/** How many solutions, in words, read on the sign of a (never a verdict). */
export function countWords(L, a, aTex) {
  const n = squareCount(a);
  if (n === 2) return `$${aTex}$ est positif${NB}: deux nombres opposés ont ce carré.`;
  if (n === 1) return `Seul $0$ a pour carré $0$${NB}: une seule solution.`;
  return `$${aTex}$ est négatif${NB}: aucun carré n’est négatif, aucune valeur de $${L}$ ne convient.`;
}
export const COUNT_NAMES = ['aucune solution', 'une solution', 'deux solutions'];
export const TONES = ['none', 'one', 'two'];

// ───────────────────────── the scales ─────────────────────────

const MANT = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
/** The first « round » number at least v. */
export function niceUp(v) {
  const mag = 10 ** Math.floor(Math.log10(v));
  return round(MANT.find((m) => m * mag >= v - 1e-9) * mag, 9);
}
/** A step of graduation for about n ticks over `span`. */
function niceStep(span, n = 5) {
  const raw = span / n;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return round([1, 2, 2.5, 5, 10].find((m) => m * mag >= raw - 1e-9) * mag, 9);
}
/** The graduations of [lo, hi]. */
export function ticksOf(lo, hi, n = 5) {
  const st = niceStep(hi - lo, n);
  const out = [];
  for (let t = Math.ceil(lo / st - 1e-9) * st; t <= hi + 1e-9; t += st) out.push(round(t, 9) || 0);
  return out;
}
/** How far the x axis reaches on each side of the mirror: fixed for a situation, so nothing moves under his pointer. */
export function reachOf(sit) {
  const big = Math.max(Math.abs(sit.toA(sit.p.min)), Math.abs(sit.toA(sit.p.max)));
  return niceUp(Math.max(1.5, 1.15 * Math.sqrt(big)));
}
/** The step a dragged point snaps to, and the step of an arrow key. */
export const fineOf = (R) => 10 ** (Math.floor(Math.log10(R)) - 2);
export const decimalsOf = (R) => Math.max(0, 2 - Math.floor(Math.log10(R)));
export const snapX = (x, R, h = 0) => round(clamp(Math.round(x / fineOf(R)) * fineOf(R), h - R, h + R), 9);

// ───────────────────────── the mirror ─────────────────────────

/** The twin of x across the mirror at h: 2h − x (−x when h = 0). */
export const twinOf = (x, h = 0) => round(2 * h - x, 9);
export const squareAt = (x, h = 0) => round((x - h) ** 2, 9);
/** Where x is on arrival, and after a new situation: on the right, well away from the solution. */
export const startX = (R, h = 0) => snapX(h + 0.42 * R, R, h);
/** Does the square of x land on a (within half a snap step)? */
export function lands(x, a, h, R) {
  if (a < 0) return false;
  return Math.abs(Math.abs(x - h) - Math.sqrt(a)) < fineOf(R) / 2 + 1e-9;
}
/** What the mirror shows, in words. */
export function mirrorWords(L, x, a, aTex, h, R) {
  const d = decimalsOf(R);
  const tw = twinOf(x, h);
  const sq = squareAt(x, h);
  const sqT = `${relTex(sq, 2 * d)} ${numTex(sq, 2 * d)}`;
  const pair = h
    ? `$${numTex(x, d)}$ et $${numTex(tw, d)}$ sont à la même distance de $${frTex(h)}$${NB}: même valeur de $${lhsTex(L, h)}$, $${sqT.replace(/^= /, '')}$.`
    : x === 0
      ? `$0$ est son propre opposé${NB}: son carré est $0$.`
      : `$${numTex(x, d)}$ et son opposé $${numTex(tw, d)}$ ont le même carré${NB}: $${sqT.replace(/^= /, '')}$.`;
  let vs;
  if (a < 0) vs = `$a = ${aTex}$ est à gauche de $0$${NB}: aucune flèche n’y arrive, jamais.`;
  else if (lands(x, a, h, R)) vs = `Les deux flèches tombent sur $${aTex}$${NB}: ce sont les deux solutions.`;
  else
    vs = `Ce carré est plus ${sq < a ? 'petit' : 'grand'} que $${aTex}$${NB}: ${sq < a ? 'éloigne' : 'rapproche'} le point du miroir.`;
  if (a === 0 && x === h) vs = `Les deux points se confondent sur le miroir${NB}: une seule solution.`;
  return [pair, vs];
}

// ───────────────────────── the parabola ─────────────────────────

/** The window of the curve y = (x − h)²: x in [h − R, h + R], y from below 0 (a negative line stays visible). */
export const plotOf = (R, h = 0) => ({ x0: h - R, x1: h + R, y0: -0.32 * R * R, y1: 1.06 * R * R });
export function parabolaWords(L, a, aTex, h) {
  const n = squareCount(a);
  const yT = `y = ${aTex}`;
  if (n === 2)
    return `La droite $${yT}$ coupe la courbe en deux points symétriques${NB}: leurs abscisses sont les solutions.`;
  if (n === 1) return `La droite $${yT}$ touche la courbe en un seul point${NB}: le sommet, en $${L} = ${frTex(h)}$.`;
  return `La droite $${yT}$ passe sous la courbe${NB}: aucun point commun, aucune solution.`;
}

// ───────────────────────── the table and the magnifier ─────────────────────────

/** The step of the table: a round step that leaves at least three columns before √a (one that divides √a if it can). */
function tableStep(a, R) {
  if (a <= 0) return niceStep(R, 4);
  const r = Math.sqrt(a);
  const mags = [];
  for (let e = Math.floor(Math.log10(r)) - 2; e <= Math.floor(Math.log10(r)) + 1; e += 1)
    for (const m of [1, 2, 2.5, 5]) mags.push(round(m * 10 ** e, 9));
  const fit = mags.filter((s) => r / s >= 3 - 1e-9);
  // an exact √a is a column of its own when a step divides it
  const whole = fit.filter((s) => Math.abs(r / s - Math.round(r / s)) < 1e-9);
  return whole.at(-1) ?? fit.at(-1) ?? mags[0];
}
/**
 * The columns of the table, on both sides of the mirror: four numbers around √a (bracketing it), their four twins, and
 * h in the middle. → [{ x, sq, vs: '<' | '=' | '>', pair: 0…4 (0 the middle; a twin has its number's pair) }].
 */
export function tableOf(a, h, R) {
  const s = tableStep(a, R);
  let c = a > 0 ? Math.floor(Math.sqrt(a) / s + 1e-9) * s : s;
  if (c - s <= 1e-9) c += s;
  const pos = [c - s, c, c + s, c + 2 * s].map((v) => round(v, 9));
  const cell = (x, pair) => {
    const sq = squareAt(x, h);
    return { x, sq, vs: Math.abs(sq - a) < 1e-9 ? '=' : sq < a ? '<' : '>', pair };
  };
  return [
    ...[...pos].reverse().map((u, i) => cell(round(h - u, 9), 4 - i)),
    cell(h, 0),
    ...pos.map((u, i) => cell(round(h + u, 9), i + 1)),
  ];
}
/**
 * √a framed at `d` decimals: lo ≤ √a < hi = lo + 10^−d, with their squares (exact: they are what the calculator gives).
 * → { lo, hi, lo2, hi2, exact } — null when a < 0.
 */
export function frameOf(a, d) {
  if (a < 0) return null;
  const q = 10 ** d;
  let k = Math.floor(Math.sqrt(a) * q + 1e-9);
  while ((k / q) ** 2 > a + 1e-12) k -= 1;
  const lo = round(k / q, d);
  const hi = round((k + 1) / q, d);
  return { lo, hi, lo2: round(lo * lo, 2 * d), hi2: round(hi * hi, 2 * d), exact: Math.abs(lo * lo - a) < 1e-9 };
}
/** The approximation of √a at d decimals, and its square — which misses a when √a is not a decimal number. */
export function approxOf(a, d) {
  if (a < 0) return null;
  const v = round(Math.sqrt(a), d);
  const sq = round(v * v, 2 * d);
  return { v, sq, exact: Math.abs(sq - a) < 1e-9, rel: relTex(Math.sqrt(a), d) };
}
export function tableWords(a, aTex, h) {
  if (a < 0) return `Tous les carrés sont positifs ou nuls${NB}: aucun n’atteint $${aTex}$.`;
  const mid = h ? `$${frTex(h)}$` : '$0$';
  return `Chaque carré apparaît deux fois, sous deux nombres symétriques autour de ${mid}. Le signe $=$ marque $${aTex}$${NB}; sinon, la solution est entre un $<$ et un $>$.`;
}

// ───────────────────────── the difference of two squares ─────────────────────────

/** The k of x² − k²: √a when a is a perfect square from 1 to 100, else null (the view lets him choose one). */
export const factorK = (a) => {
  const w = wholeRoot(a);
  return w != null && w >= 1 && w <= 10 ? w : null;
};
export const FACTOR_KS = [1, 2, 3, 4, 5, 6];
export const FACTOR_SPAN = 7;
/** x² − k² against (x − k)(x + k), at x = X. */
export const factorOf = (k, X) => ({ sq: X * X, k2: k * k, diff: X * X - k * k, f1: X - k, f2: X + k });
/** The rewriting of x² = k² as a product equal to 0, with the shift h. */
export function productTex(L, k, h = 0) {
  const I = inner(L, h);
  const p1 = h ? `${L} ${h + k > 0 ? '-' : '+'} ${frTex(Math.abs(h + k))}` : `${L} - ${k}`;
  const p2 = h ? (h - k === 0 ? L : `${L} ${h - k > 0 ? '-' : '+'} ${frTex(Math.abs(h - k))}`) : `${L} + ${k}`;
  return {
    diff: `${lhsTex(L, h)} - ${k * k} = (${I} - ${k})(${I} + ${k})`,
    zero: `(${p1})(${p2}) = 0`,
    sols: `${L} = ${frTex(h + k)} \\text{ ou } ${L} = ${frTex(h - k)}`,
  };
}

// ───────────────────────── the real life ─────────────────────────

/** Is this solution kept in the situation? Only a « vraie vie » filter on a length, a time or a speed greys it. */
export const keptIn = (sit, real, v) => !(real === 'life' && sit.kind && v < 0);
