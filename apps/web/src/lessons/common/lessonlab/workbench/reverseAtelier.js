/**
 * « Le ticket à l’envers » — THE PURE PART of the atelier `return-pipe` (`tools/ReverseAtelier.jsx`), tested by
 * `reverseAtelier.test.js`. Lesson « Trouver un antécédent par le calcul » (3e, « La notion de fonction »).
 *
 * A MACHINE is a list of 1 to 3 modules `[kind, n]`, kind ∈ times | plus | minus | div | square (n = 2 for square).
 * A PIECE of the way back is a module too; its kinds add `root` (« ± √ », the way back of a square: the pipe forks).
 * Numbers are EXACT: a fraction `{ n, d }` (d > 0, reduced) — a decimal module (× 0,7) is a fraction too — or, after a
 * square root that does not fall right, a real `{ r, t? }` (`t` its exact TeX, « \sqrt{10} », while it is known).
 * Every sentence is French with its typography (U+00A0 before « : », U+202F before « ; ? ! », the apostrophe « ’ »).
 */
import { frTex } from '../../gameworld/numberGallery/rules';
import { nTex } from '../../gameworld/numberGallery/functions';

const NB = ' ';
const NN = ' ';
const E = `${NB}€`;
const EPS = 1e-9;
const round = (v, p = 9) => Math.round(v * 10 ** p) / 10 ** p;

// ───────────────────────── exact numbers ─────────────────────────

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const Q = (n, d = 1) => {
  const s = d < 0 ? -1 : 1;
  const g = gcd(Math.abs(n), Math.abs(d)) || 1;
  return { n: (s * n) / g || 0, d: (s * d) / g };
};
/** A decimal number as an exact fraction: 0.7 → 7/10. */
export const qOf = (v) => {
  let d = 1;
  while (!Number.isInteger(round(v * d)) && d < 1e6) d *= 10;
  return Q(Math.round(v * d), d);
};
const isQ = (v) => v.r === undefined;
export const numOf = (v) => (isQ(v) ? v.n / v.d : v.r);
/** A real that fell back on a decimal with 6 places at most becomes exact again (√2 × √2 = 2). */
const tidy = (r, t) => (Math.abs(r - round(r, 6)) < EPS ? qOf(round(r, 6)) : t ? { r, t } : { r });
const decimalDen = (d) => {
  let k = d;
  for (const p of [2, 5]) while (k % p === 0) k /= p;
  return k === 1;
};
const places = (v) => {
  let k = 0;
  while (k < 7 && !Number.isInteger(round(v * 10 ** k))) k++;
  return k;
};
/** True when the number is a decimal written with at most `max` decimals (7,75 — not 22/3, not √10). */
const isShortDecimal = (v, max = 3) => isQ(v) && decimalDen(v.d) && places(v.n / v.d) <= max;
export const isWhole = (v) => isQ(v) && v.d === 1;

/** Two numbers equal: exactly for two fractions, to 10⁻⁹ when a real is involved. */
export const sameVal = (a, b) => (isQ(a) && isQ(b) ? a.n === b.n && a.d === b.d : Math.abs(numOf(a) - numOf(b)) < EPS);

/** A number in TeX: 5, 7{,}75, \tfrac{22}{3} (or \dfrac), \sqrt{10}, or « ≈ 3{,}16 » for a real with no exact form. */
export function valTex(v, big = false) {
  if (!isQ(v)) return v.t ?? `\\approx ${frTex(round(v.r, 2))}`;
  if (v.d === 1) return frTex(v.n);
  if (isShortDecimal(v)) return frTex(v.n / v.d);
  return `${v.n < 0 ? '-' : ''}\\${big ? 'd' : 't'}frac{${Math.abs(v.n)}}{${v.d}}`;
}
/** The same as a fraction whenever it is not whole: \dfrac{31}{4} (the « nombre trouvé » panel). */
export const fracTex = (v) =>
  !isQ(v) || v.d === 1 ? valTex(v) : `${v.n < 0 ? '-' : ''}\\dfrac{${Math.abs(v.n)}}{${v.d}}`;
/** Its decimal writing: « = 7{,}75 » when it is exact, « \approx 7{,}33 » when it is not. */
export const decimalTex = (v) => (isShortDecimal(v) ? `= ${frTex(numOf(v))}` : `\\approx ${frTex(round(numOf(v), 2))}`);
/** A number for a data attribute: « 5 », « 7.75 », « 22/3 », « 3.162278 ». */
export const valAttr = (v) =>
  !isQ(v) ? String(round(v.r, 6)) : v.d === 1 || isShortDecimal(v, 6) ? String(round(v.n / v.d, 6)) : `${v.n}/${v.d}`;
/** A number inside a sentence about the situation: 5, 7{,}33\ldots (the world's `nTex`). */
const wordTex = (v) => (isQ(v) || !v.t ? nTex(numOf(v)) : v.t);

// ───────────────────────── modules and pieces ─────────────────────────

const INVERSE = { times: 'div', div: 'times', plus: 'minus', minus: 'plus', square: 'root', root: 'square' };
/** The piece that undoes a module: + 3 → − 3, × 4 → ÷ 4, au carré → ± √. */
export const inverseOf = ([k, n]) => [INVERSE[k], n];
/** A piece's id (its hook): `minus:3`, `times:0.7`, `root:2`. */
export const pieceId = ([k, n]) => `${k}:${n}`;
/** A piece as written on its block: \times 4, - 3, (\ldots)^2, \pm\sqrt{\ldots}. */
export function pieceTex([k, n]) {
  if (k === 'square') return '(\\ldots)^2';
  if (k === 'root') return '\\pm\\sqrt{\\ldots}';
  const v = frTex(n);
  return { times: `\\times ${v}`, div: `\\div ${v}`, plus: `+ ${v}`, minus: `- ${v}` }[k];
}

/** One number through one piece → the numbers that come out: one, two (± √), or none (√ of a negative). */
export function applyPiece([k, n], v) {
  if (!isQ(v)) {
    const r = v.r;
    if (k === 'root') {
      if (r < -EPS) return [];
      const s = Math.sqrt(Math.max(0, r));
      return s < EPS ? [Q(0)] : [tidy(s), tidy(-s)];
    }
    const t = v.t && (k === 'plus' || k === 'minus') ? `${v.t} ${k === 'plus' ? '+' : '-'} ${frTex(n)}` : undefined;
    const out = { times: r * n, div: r / n, plus: r + n, minus: r - n, square: r * r }[k];
    return [tidy(out, t)];
  }
  if (k === 'square') return [Q(v.n * v.n, v.d * v.d)];
  if (k === 'root') {
    if (v.n < 0) return [];
    if (v.n === 0) return [Q(0)];
    const [sn, sd] = [Math.round(Math.sqrt(v.n)), Math.round(Math.sqrt(v.d))];
    if (sn * sn === v.n && sd * sd === v.d) return [Q(sn, sd), Q(-sn, sd)];
    const s = Math.sqrt(v.n / v.d);
    const inside = valTex(v);
    return [
      { r: s, t: `\\sqrt{${inside}}` },
      { r: -s, t: `-\\sqrt{${inside}}` },
    ];
  }
  const K = qOf(n);
  if (k === 'times') return [Q(v.n * K.n, v.d * K.d)];
  if (k === 'div') return [Q(v.n * K.d, v.d * K.n)];
  const sign = k === 'plus' ? 1 : -1;
  return [Q(v.n * K.d + sign * K.n * v.d, v.d * K.d)];
}

/** The ticket y back through the pieces he laid, in order: [[y], [after the 1st piece…], …, [the x found…]]. */
export function runBack(y, pieces) {
  const stages = [[qOf(y)]];
  for (const p of pieces) stages.push(stages.at(-1).flatMap((v) => applyPiece(p, v)));
  return stages;
}
/** A number forward through the machine: [x, after module 1, …, what the machine prints]. */
export function runForward(mods, x) {
  const out = [x];
  for (const m of mods) out.push(applyPiece(m, out.at(-1))[0]);
  return out;
}
/** The way back in the reverse order: the last module undone first. */
export const undoAuto = (mods) => mods.map(inverseOf).reverse();
const ascending = (vs) => [...vs].sort((a, b) => numOf(a) - numOf(b));
/** Every antecedent of y, smallest first. */
export const solve = (mods, y) => ascending(runBack(y, undoAuto(mods)).at(-1));

/**
 * HIS way back checked: the pieces he laid (every slot filled), the numbers found, each fed FORWARD.
 * → { stages, xs (in the order the pipe gives them), forwards: [[x, …, out]…], outs, same }
 * `same`: every number found gives the ticket back — and there is one at least.
 */
export function checkRun(mods, y, pieces) {
  const stages = runBack(y, pieces);
  const xs = stages.at(-1);
  const forwards = xs.map((x) => runForward(mods, x));
  const outs = forwards.map((f) => f.at(-1));
  return { stages, xs, forwards, outs, same: xs.length > 0 && outs.every((o) => sameVal(o, qOf(y))) };
}

/** A small seeded shuffle: the tray is dealt in an order of its own for each machine, the same while he works. */
const seeded = (text) => {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h >>>= 0) % 10000) / 10000;
  };
};
/** The tray: what undoes each module, and the modules themselves — each once, dealt in a mixed order. */
export function trayOf(mods) {
  const seen = new Map();
  for (const p of [...mods.map(inverseOf), ...mods]) seen.set(pieceId(p), p);
  const out = [...seen.values()];
  const rnd = seeded(mods.map(pieceId).join('|'));
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ───────────────────────── the machine as an expression, the equation solved ─────────────────────────

/** The machine's expression of x, as it is built: 4x + 3, \dfrac{9x}{5} + 32, 0{,}7x, x^2, 5x^2, \left(x - 2\right)^2. */
export function exprTex(mods) {
  let e = { t: 'x', p: 4 };
  for (const [k, n] of mods) {
    const v = frTex(n);
    if (k === 'times') {
      if (e.t === 'x' || /^x\^2$/.test(e.t)) e = { t: `${v}${e.t}`, p: 3 };
      else if (e.p === 1) e = { t: `${v}\\left(${e.t}\\right)`, p: 3 };
      else e = { t: `${v} \\times ${e.t}`, p: 2 };
    } else if (k === 'div') e = { t: `\\dfrac{${e.t}}{${v}}`, p: 4 };
    else if (k === 'square') e = { t: e.t === 'x' ? 'x^2' : `\\left(${e.t}\\right)^2`, p: 4 };
    else e = { t: `${e.t} ${k === 'plus' ? '+' : '-'} ${v}`, p: 1 };
  }
  return e.t;
}

/**
 * The equation f(x) = y solved line by line, the last module undone first (the balance):
 * [{ left, rights, tex, gesture }] — `left` the expression still to undo, `rights` the number(s) on the other side,
 * `gesture` the piece applied to both sides to reach this line (none on the first); `tex` null when no number fits
 * (a square that should be negative).
 */
export function equationLines(mods, y) {
  const line = (left, vals) =>
    vals.length ? vals.map((v) => `${left} = ${valTex(v, true)}`).join(' \\quad\\text{ou}\\quad ') : null;
  const at = (left, rights, gesture) => ({ left, rights, tex: line(left, rights), gesture });
  const lines = [at(exprTex(mods), [qOf(y)], null)];
  let vals = [qOf(y)];
  for (let k = mods.length - 1; k >= 0; k--) {
    const piece = inverseOf(mods[k]);
    vals = vals.flatMap((v) => applyPiece(piece, v));
    lines.push(at(exprTex(mods.slice(0, k)), vals, piece));
    if (!vals.length) break;
  }
  return lines;
}
/** A number through the machine, written as a chain: 5 \xrightarrow{\times 4} 20 \xrightarrow{+ 3} 23. */
export const chainTex = (mods, x) =>
  runForward(mods, x)
    .map((v, i) => (i === 0 ? valTex(v) : `\\xrightarrow{${pieceTex(mods[i - 1])}} ${valTex(v)}`))
    .join(' ');
/** The gesture of a line, in words: « $- 3$ des deux côtés ». */
export const gestureWords = (piece) =>
  piece[0] === 'root' ? `deux nombres ont ce carré${NB}: on garde les deux` : `$${pieceTex(piece)}$ des deux côtés`;

// ───────────────────────── exact or approximate ─────────────────────────

/**
 * The number line around x at zoom `level` (0: units, 1: tenths, 2: hundredths, 3: thousandths):
 * { lo, hi, step, on } — x lies between lo and hi, or right `on` lo.
 */
export function bracket(x, level) {
  const step = 10 ** -level;
  const lo = round(Math.floor(round(x / step, 6)) * step, 6);
  return { lo, hi: round(lo + step, 6), step, on: Math.abs(x - lo) < EPS };
}
export const bracketWords = ({ lo, hi, on }) =>
  on ? `pile sur la graduation $${frTex(lo)}$` : `entre $${frTex(lo)}$ et $${frTex(hi)}$`;

/** The number rounded to the hundredth, fed forward: what the machine gives with it. Null when the decimal is exact. */
export function roundedCheck(mods, x) {
  if (isShortDecimal(x, 2)) return null;
  const xr = qOf(round(numOf(x), 2));
  return { xr, out: runForward(mods, xr).at(-1) };
}

// ───────────────────────── the graph ─────────────────────────

/** A graduation step of 1, 2 or 5 × 10ⁿ giving about `count` steps on the span. */
export function niceStep(span, count = 6) {
  const raw = span / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((k) => k * mag).find((s) => s >= raw - EPS);
}
/** The machine as a numeric function (the curve). */
export const fNum = (mods, x) =>
  mods.reduce((v, [k, n]) => ({ times: v * n, div: v / n, plus: v + n, minus: v - n, square: v * v })[k], x);

/**
 * The window of the graph: x from a little before 0 (and the antecedents) to a little after them; y around the curve
 * and the ticket. → { x0, x1, y0, y1, xStep, yStep, readStep }
 */
export function graphWindow(mods, y, xs) {
  const nums = xs.map(numOf);
  const lo = Math.min(0, ...nums);
  const hi = Math.max(nums.length ? 0 : 3, ...nums);
  const pad = Math.max(1, (hi - lo) * 0.25);
  const x0 = Math.floor(lo - (lo < 0 ? pad : pad / 2));
  const x1 = Math.ceil(hi + pad);
  const ys = Array.from({ length: 81 }, (_, i) => fNum(mods, x0 + ((x1 - x0) * i) / 80));
  let y0 = Math.min(0, y, ...ys);
  let y1 = Math.max(0, y, ...ys);
  if (y1 - y0 < 1) y1 = y0 + 1;
  const yStep = niceStep(y1 - y0);
  y0 = Math.floor(y0 / yStep) * yStep;
  y1 = Math.ceil(y1 / yStep) * yStep;
  const span = x1 - x0;
  return { x0, x1, y0, y1, xStep: niceStep(span, 8), yStep, readStep: span <= 14 ? 0.1 : span <= 40 ? 0.5 : 1 };
}
/** A value on a grid of `step`, inside [lo, hi]. */
export const snap = (v, step, lo, hi) => Math.max(lo, Math.min(hi, round(Math.round(v / step) * step, 6)));
/** A value read on the graph, fed forward: { out, exact } — exact when it gives the ticket right back. */
export function readCheck(mods, y, read) {
  const out = runForward(mods, qOf(read)).at(-1);
  return { out, exact: sameVal(out, qOf(y)) };
}

// ───────────────────────── the situations ─────────────────────────

const pl = (v, one, many) => (Math.abs(v) >= 2 ? many : one);
/** An amount in euros: whole (12), or to the cent (13{,}50 — its zero kept). */
const moneyTex = (v) => {
  if (Number.isInteger(round(v, 6))) return frTex(round(v, 6));
  const [w, c] = Math.abs(v).toFixed(2).split('.');
  return `${v < 0 ? '-' : ''}${frTex(Number(w))}{,}${c}`;
};
/** The ticket's number as the situation writes it: euros to the cent (13{,}50), the rest as it is. */
export const yTexOf = (sit, y) => (sit.money ? moneyTex(y) : frTex(y));

/**
 * The wall. Each: { id, icon, name, line (its card), letter, mods, y (the ticket), yRange: [min, max, step], kind,
 * money? (the ticket is in euros) or yUnit (its unit), labels (a caption under each module), ask(yT), say(v, xT, yT) the situation's own
 * sentence, and what « Ça a du sens ? » needs: noun / whole / up (count), unit / neg / hm (measure) }.
 * kind: free (À moi) | count (whole things) | money (a price) | measure (a length, a duration) | temp (a temperature).
 */
export const SITUATIONS = [
  {
    id: 'moi',
    icon: '🛠️',
    name: 'À moi',
    line: 'Ta machine, ton ticket',
    letter: 'f',
    mods: [
      ['times', 3],
      ['minus', 5],
    ],
    y: 10,
    yRange: [-50, 200, 1],
    kind: 'free',
    labels: [],
    ask: (y) => `Ta machine a imprimé $${y}$${NB}: quel nombre est entré${NN}?`,
  },
  {
    id: 'menus',
    icon: '🍔',
    name: 'La borne à menus',
    line: `$23$${E} payés${NB}: combien de menus${NN}?`,
    letter: 'g',
    mods: [
      ['times', 4],
      ['plus', 3],
    ],
    y: 23,
    yRange: [3, 80, 1],
    kind: 'count',
    money: true,
    noun: ['menu', 'menus'],
    whole: 'la borne ne vend que des menus entiers',
    labels: [`$4$${E} le menu enfant`, `$3$${E} de livraison`],
    ask: (y) => `Nathan a payé $${y}$${E} à la borne${NB}: combien de menus${NN}?`,
    say: (v, x, y) => `$${x}$ ${pl(v, 'menu', 'menus')}, livraison comprise${NB}: $${y}$${E}.`,
  },
  {
    id: 'taxi',
    icon: '🚕',
    name: 'Le taxi',
    line: `$20$${E} de taxi${NB}: combien de km${NN}?`,
    letter: 't',
    mods: [
      ['times', 2],
      ['plus', 4],
    ],
    y: 20,
    yRange: [4, 80, 1],
    kind: 'measure',
    money: true,
    unit: 'km',
    neg: 'une distance n’est jamais négative',
    labels: [`$2$${E} le kilomètre`, `$4$${E} de prise en charge`],
    ask: (y) => `Le taxi a coûté $${y}$${E} à Chloé${NB}: combien de kilomètres${NN}?`,
    say: (v, x, y) => `$${x}$${NB}km de taxi${NB}: $${y}$${E} au compteur.`,
  },
  {
    id: 'newyork',
    icon: '🗽',
    name: 'Il fait chaud à New York',
    line: `$77$${NB}°F${NB}: combien de °C${NN}?`,
    letter: 'F',
    mods: [
      ['times', 9],
      ['div', 5],
      ['plus', 32],
    ],
    y: 77,
    yRange: [-40, 212, 1],
    yUnit: '°F',
    kind: 'temp',
    labels: ['$9$ fois…', '…divisé par $5$', `l’eau gèle à $32$${NB}°F`],
    ask: (y) => `À New York, Sami lit $${y}$${NB}°F${NB}: combien de degrés Celsius${NN}?`,
    say: (v, x, y) => `$${x}$${NB}°C, c’est $${y}$${NB}°F.`,
  },
  {
    id: 'soldes',
    icon: '👖',
    name: 'Les soldes',
    line: `Un jean à $42$${E} soldé${NB}: son prix d’avant${NN}?`,
    letter: 's',
    mods: [['times', 0.7]],
    y: 42,
    yRange: [1, 140, 1],
    kind: 'money',
    money: true,
    labels: [`$-30$${NB}%${NB}: on paie $70$${NB}%`],
    ask: (y) => `En soldes à $-30$${NB}%, le jean de Jade coûte $${y}$${E}${NB}: quel était son prix${NN}?`,
    say: (v, x, y) => `Un jean à $${x}$${E}, soldé à $-30$${NB}%${NB}: $${y}$${E}.`,
  },
  {
    id: 'forfait',
    icon: '📱',
    name: 'Le forfait de téléphone',
    line: `$16$${E} de facture${NB}: combien de Go en plus${NN}?`,
    letter: 'p',
    mods: [
      ['times', 2],
      ['plus', 10],
    ],
    y: 16,
    yRange: [10, 60, 1],
    kind: 'count',
    money: true,
    noun: ['Go', 'Go'],
    whole: 'l’opérateur facture des Go entiers',
    labels: [`$2$${E} le Go en plus`, `$10$${E} le forfait`],
    ask: (y) => `La facture de téléphone d’Adam est de $${y}$${E}${NB}: combien de Go en plus${NN}?`,
    say: (v, x, y) => `$${x}$${NB}Go en plus du forfait${NB}: $${y}$${E} sur la facture.`,
  },
  {
    id: 'sport',
    icon: '🏋️',
    name: 'La salle de sport',
    line: `$190$${E} dépensés${NB}: combien de mois${NN}?`,
    letter: 'a',
    mods: [
      ['times', 20],
      ['plus', 30],
    ],
    y: 190,
    yRange: [30, 400, 5],
    kind: 'count',
    money: true,
    noun: ['mois', 'mois'],
    whole: 'la salle se paie au mois entier',
    labels: [`$20$${E} par mois`, `$30$${E} d’inscription`],
    ask: (y) => `Emma a dépensé $${y}$${E} à la salle de sport${NB}: combien de mois${NN}?`,
    say: (v, x, y) => `$${x}$ mois de salle de sport, inscription comprise${NB}: $${y}$${E}.`,
  },
  {
    id: 'tirelire',
    icon: '🐷',
    name: 'La tirelire',
    line: `Dans combien de semaines $150$${E}${NN}?`,
    letter: 'e',
    mods: [
      ['times', 15],
      ['plus', 40],
    ],
    y: 150,
    yRange: [40, 400, 5],
    kind: 'count',
    money: true,
    noun: ['semaine', 'semaines'],
    whole: 'Inès ne remplit sa tirelire qu’une fois par semaine',
    up: true,
    labels: [`$15$${E} par semaine`, `$40$${E} au départ`],
    ask: (y) =>
      `Inès a $40$${E} et en ajoute $15$ chaque semaine${NB}: dans combien de semaines aura-t-elle $${y}$${E}${NN}?`,
    say: (v, x, y) => `Au bout de $${x}$ ${pl(v, 'semaine', 'semaines')}, la tirelire contient $${y}$${E}.`,
  },
  {
    id: 'jardin',
    icon: '🌱',
    name: 'Le jardin carré',
    line: `$49$${NB}m²${NB}: quel côté${NN}?`,
    letter: 'A',
    mods: [['square', 2]],
    y: 49,
    yRange: [0, 200, 1],
    yUnit: 'm²',
    kind: 'measure',
    unit: 'm',
    neg: 'une longueur n’est jamais négative',
    labels: ['l’aire d’un carré'],
    ask: (y) => `Le jardin carré de Noah a une aire de $${y}$${NB}m²${NB}: combien mesure son côté${NN}?`,
    say: (v, x, y) => `Un carré de $${x}$${NB}m de côté a une aire de $${y}$${NB}m².`,
  },
  {
    id: 'concert',
    icon: '🎤',
    name: 'Le concert',
    line: `$134$${E} pour la bande${NB}: combien de places${NN}?`,
    letter: 'c',
    mods: [
      ['times', 32],
      ['plus', 6],
    ],
    y: 134,
    yRange: [6, 400, 1],
    kind: 'count',
    money: true,
    noun: ['place', 'places'],
    whole: 'on n’achète que des places entières',
    labels: [`$32$${E} la place`, `$6$${E} de frais de dossier`],
    ask: (y) => `Hugo a payé $${y}$${E} pour le concert, frais compris${NB}: combien de places${NN}?`,
    say: (v, x, y) => `$${x}$ ${pl(v, 'place', 'places')} de concert, frais compris${NB}: $${y}$${E}.`,
  },
  {
    id: 'trottinette',
    icon: '🛴',
    name: 'La trottinette',
    line: `$6$${E} de trajet${NB}: combien de minutes${NN}?`,
    letter: 'm',
    mods: [
      ['times', 0.25],
      ['plus', 1],
    ],
    y: 6,
    yRange: [1, 30, 0.5],
    kind: 'count',
    money: true,
    noun: ['minute', 'minutes'],
    whole: 'le trajet se compte en minutes entières',
    labels: [`$0{,}25$${E} la minute`, `$1$${E} pour la déverrouiller`],
    ask: (y) => `Le trajet de Zoé en trottinette électrique a coûté $${y}$${E}${NB}: combien de minutes${NN}?`,
    say: (v, x, y) => `$${x}$ ${pl(v, 'minute', 'minutes')} de trottinette${NB}: $${y}$${E}.`,
  },
  {
    id: 'bille',
    icon: '🔮',
    name: 'La bille qui tombe',
    line: `$45$${NB}m de chute${NB}: combien de secondes${NN}?`,
    letter: 'd',
    mods: [
      ['square', 2],
      ['times', 5],
    ],
    y: 45,
    yRange: [0, 200, 1],
    yUnit: 'm',
    kind: 'measure',
    unit: 's',
    neg: 'une durée de chute n’est jamais négative',
    labels: ['le temps, au carré', `$5$${NB}m par s²`],
    ask: (y) =>
      `Une bille lâchée du haut d’une tour tombe de $${y}$${NB}m${NB}: combien de secondes dure sa chute${NN}?`,
    say: (v, x, y) => `En $${x}$${NB}s, la bille tombe de $${y}$${NB}m.`,
  },
  {
    id: 'pizzas',
    icon: '🍕',
    name: 'Les pizzas partagées',
    line: `$13{,}50$${E} chacun${NB}: combien de pizzas${NN}?`,
    letter: 'q',
    mods: [
      ['times', 9],
      ['div', 4],
    ],
    y: 13.5,
    yRange: [2, 60, 0.5],
    kind: 'count',
    money: true,
    noun: ['pizza', 'pizzas'],
    whole: 'la pizzeria ne vend que des pizzas entières',
    labels: [`$9$${E} la pizza`, 'partagé entre $4$ amis'],
    ask: (y) => `Léa et ses trois amis partagent l’addition${NB}: $${y}$${E} chacun. Combien de pizzas${NN}?`,
    say: (v, x, y) => `$${x}$ ${pl(v, 'pizza', 'pizzas')} pour quatre${NB}: $${y}$${E} chacun.`,
  },
  {
    id: 'velo',
    icon: '🚲',
    name: 'Le vélo en libre-service',
    line: `$20$${E} de location${NB}: combien d’heures${NN}?`,
    letter: 'v',
    mods: [
      ['times', 3],
      ['plus', 4],
    ],
    y: 20,
    yRange: [4, 60, 1],
    kind: 'measure',
    money: true,
    unit: 'h',
    hm: true,
    neg: 'une durée n’est jamais négative',
    labels: [`$3$${E} l’heure`, `$4$${E} d’abonnement`],
    ask: (y) => `Lucas a payé $${y}$${E} de vélo en libre-service${NB}: combien d’heures a-t-il roulé${NN}?`,
    say: (v, x, y) => `$${x}$${NB}h de vélo, abonnement compris${NB}: $${y}$${E}.`,
  },
];
export const sitById = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[1];

/** What he may build in « À moi »: the kinds a module cycles through, and the range of each number. */
export const MINE_KINDS = ['times', 'plus', 'minus', 'div', 'square'];
export const MINE_RANGE = { times: [2, 12], div: [2, 12], plus: [1, 50], minus: [1, 50], square: [2, 2] };
/** The next kind of a module of « À moi » (one square at most in the machine); its number kept in its range. */
export function nextKind(mods, i) {
  const others = mods.filter((_, j) => j !== i).some(([k]) => k === 'square');
  let k = mods[i][0];
  do k = MINE_KINDS[(MINE_KINDS.indexOf(k) + 1) % MINE_KINDS.length];
  while (k === 'square' && others);
  const [lo, hi] = MINE_RANGE[k];
  const n = k === 'square' ? 2 : Math.max(lo, Math.min(hi, mods[i][0] === 'square' ? 3 : mods[i][1]));
  return mods.map((m, j) => (j === i ? [k, n] : m));
}

// ───────────────────────── the words ─────────────────────────

/** « 5 est l’antécédent de 23 par g. » — one, two, or none. */
export function antecedentWords(letter, yT, xs) {
  if (!xs.length) return `$${yT}$ n’a pas d’antécédent par $${letter}$${NB}: aucun nombre n’a un carré négatif.`;
  if (xs.length === 1) return `$${valTex(xs[0], true)}$ est l’antécédent de $${yT}$ par $${letter}$.`;
  const [a, b] = ascending(xs);
  return `$${valTex(a, true)}$ et $${valTex(b, true)}$ sont les deux antécédents de $${yT}$ par $${letter}$.`;
}
/** The situation's own sentence, with each number found that the situation can take. */
export function situationWords(sit, yT, xs) {
  if (!sit.say) return null;
  const fit = ascending(xs).filter((x) => numOf(x) >= -EPS || sit.kind === 'temp');
  return fit.map((x) => sit.say(numOf(x), wordTex(x), yT)).join(' ') || null;
}

/** What the number found MEANS in the situation — a remark about the situation, never about him. */
export function senseOf(sit, xs) {
  if (sit.kind === 'free')
    return `Une machine sans histoire${NB}: tout nombre peut y entrer, entier ou non, positif ou négatif.`;
  if (!xs.length) return `Aucun nombre n’a un carré négatif${NB}: ce ticket ne peut pas sortir de la machine.`;
  return ascending(xs)
    .map((x) => senseOne(sit, x))
    .join(' ');
}
function senseOne(sit, x) {
  const v = numOf(x);
  const t = `$${wordTex(x)}$`;
  if (sit.kind === 'temp') return `${t}${NB}°C${NB}: une température peut être négative ou à virgule.`;
  if (sit.kind === 'money') {
    if (v < -EPS) return `${t}${E}${NB}: un prix n’est jamais négatif.`;
    return isShortDecimal(x, 2)
      ? `${t}${E}${NB}: un prix au centime près, la situation tient debout.`
      : `${t}${E}${NB}: un prix se paie au centime, soit environ $${moneyTex(round(v, 2))}$${E}.`;
  }
  if (sit.kind === 'measure') {
    if (v < -EPS) return `${t}${NB}${sit.unit}${NB}: ${sit.neg}.`;
    if (sit.hm && !isWhole(x)) {
      const min = Math.round(v * 60);
      return `${t}${NB}h, soit environ $${Math.floor(min / 60)}$${NB}h $${min % 60}$${NB}min${NB}: une durée peut tomber entre deux heures.`;
    }
    return `${t}${NB}${sit.unit}${NB}: une mesure peut être entière ou à virgule, la situation tient debout.`;
  }
  const [one, many] = sit.noun;
  if (v < -EPS) return `${t} ${many}${NB}: un nombre de ${many} n’est jamais négatif.`;
  if (isWhole(x)) return `${t} ${pl(v, one, many)}${NB}: un nombre entier, la situation tient debout.`;
  if (sit.up) {
    const k = Math.floor(v);
    const got = runForward(sit.mods, Q(k)).at(-1);
    return `${t} ${many}${NB}: ${sit.whole}. Au bout de $${k}$ ${pl(k, one, many)}, elle a $${moneyTex(numOf(got))}$${E}${NN}; il faut attendre $${k + 1}$ ${pl(k + 1, one, many)}.`;
  }
  return `${t} ${pl(v, one, many)}${NB}: ${sit.whole}. Aucun nombre entier de ${many} ne donne ce ticket.`;
}

// ───────────────────────── the product that gives 0 ─────────────────────────

/** A factor [a, b] = ax + b in TeX, written the natural way: x - 3, 5t, 4 - t, 60 - 10x, -2x + 1. */
export function factorTex([a, b], v = 'x') {
  const ax = a === 1 ? v : a === -1 ? `-${v}` : `${a}${v}`;
  if (b === 0) return ax;
  if (a < 0 && b > 0) return `${b} - ${a === -1 ? v : `${-a}${v}`}`;
  return `${ax} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
}
/** The product: (x - 3)(x + 4), 5t(4 - t), (x - 2) \times 5x. */
export function productTex(f1, f2, v = 'x') {
  const [t1, t2] = [factorTex(f1, v), factorTex(f2, v)];
  const sum1 = f1[1] !== 0;
  const sum2 = f2[1] !== 0;
  if (!sum1) return sum2 ? `${t1}(${t2})` : `${t1} \\times ${t2.startsWith('-') ? `(${t2})` : t2}`;
  return sum2 ? `(${t1})(${t2})` : `(${t1}) \\times ${t2.startsWith('-') ? `(${t2})` : t2}`;
}
/** At x: [first factor, second factor, their product]. */
export function productAt(f1, f2, x) {
  const u = round(f1[0] * x + f1[1]);
  const w2 = round(f2[0] * x + f2[1]);
  return [u + 0, w2 + 0, round(u * w2) + 0];
}
/** The numbers that make each factor 0: [p, q] as exact fractions (p = −b/a). */
export const zerosOf = (f1, f2) => [Q(-f1[1], f1[0]), Q(-f2[1], f2[0])];
/** A value of the slider brought onto a zero when it passes close to it (a magnet of `eps`). */
export function magnet(x, zeros, eps) {
  const z = zeros.map(numOf).find((v) => Math.abs(v - x) <= eps);
  return z ?? x;
}
/** The slider's range: the hook's, widened to show both zeros. */
export const productRange = (range, zeros) => {
  const nums = zeros.map(numOf);
  return [Math.min(range[0], Math.floor(Math.min(...nums) - 1)), Math.max(range[1], Math.ceil(Math.max(...nums) + 1))];
};
/** What the machine says at x. */
export function productWords(f1, f2, x) {
  const [u, v, w] = productAt(f1, f2, x);
  if (w !== 0) return `Aucun facteur ne vaut $0$${NB}: le produit vaut $${nTex(w)}$.`;
  const which =
    u === 0 && v === 0 ? 'Les deux facteurs valent' : u === 0 ? 'Le premier facteur vaut' : 'Le second facteur vaut';
  return `${which} $0$${NB}: le produit vaut $0$, quel que soit l’autre facteur.`;
}
/** « −4 et 3 sont les deux antécédents de 0 par h. » */
export function zeroWords(f1, f2) {
  const [p, q] = ascending(zerosOf(f1, f2));
  return sameVal(p, q)
    ? `$${valTex(p, true)}$ est le seul antécédent de $0$ par $h$${NB}: les deux facteurs s’annulent ensemble.`
    : `$${valTex(p, true)}$ et $${valTex(q, true)}$ sont les deux antécédents de $0$ par $h$.`;
}

/**
 * The real hooks of « Le produit nul ». Each: { id, icon, name, line, v (its letter), f1, f2, range, unit?, say(x, u, v, w) }.
 * The ball: h(t) = 5t(4 − t), in metres after t seconds (a kick straight up at 20 m/s, g ≈ 10 m/s²). The kitchen
 * garden: a square plot of x m, an alley of 2 m and a hedge of 3 m taken off. The pancakes: a price of x €, 2 € of
 * cost each, 60 − 10x pancakes sold at the school fair.
 */
export const HOOKS = [
  {
    id: 'p-moi',
    icon: '🛠️',
    name: 'À moi',
    line: 'Tes deux facteurs',
    v: 'x',
    f1: [1, -3],
    f2: [1, 4],
    range: [-6, 6],
  },
  {
    id: 'p-ballon',
    icon: '⚽',
    name: 'Le ballon',
    line: 'Il quitte le sol, il y revient',
    v: 't',
    f1: [5, 0],
    f2: [-1, 4],
    range: [-1, 5],
    say: (t, u, v, w) =>
      t < 0
        ? `Avant $t = 0$, le ballon n’est pas encore parti${NB}: le calcul n’a pas de sens ici.`
        : t === 0
          ? `À $t = 0$${NB}s, le ballon quitte le sol.`
          : t < 4
            ? `Au bout de $${nTex(t)}$${NB}s, le ballon est à $${nTex(w)}$${NB}m de haut.`
            : t === 4
              ? `Au bout de $4$${NB}s, le ballon retombe au sol.`
              : `Après $4$${NB}s, le calcul donne une hauteur négative${NB}: le ballon est déjà au sol.`,
  },
  {
    id: 'p-potager',
    icon: '🥕',
    name: 'Le potager',
    line: 'Un côté à zéro, plus de potager',
    v: 'x',
    f1: [1, -2],
    f2: [1, -3],
    range: [0, 8],
    say: (x, u, v, w) =>
      x < 2
        ? `Moins de $2$${NB}m de terrain${NB}: il n’y a même pas la place de l’allée.`
        : x === 2 || x === 3
          ? `Un côté mesure $0$${NB}m${NB}: plus de potager, son aire vaut $0$${NB}m².`
          : x < 3
            ? `Un côté serait négatif${NB}: aucun potager ne mesure ça.`
            : `Le potager mesure $${nTex(u)}$${NB}m sur $${nTex(v)}$${NB}m${NB}: $${nTex(w)}$${NB}m².`,
  },
  {
    id: 'p-crepes',
    icon: '🥞',
    name: 'Les crêpes de la kermesse',
    line: 'Le bénéfice selon le prix',
    v: 'x',
    f1: [1, -2],
    f2: [-10, 60],
    range: [0, 8],
    say: (x, u, v, w) =>
      x < 2
        ? `Vendue moins de $2$${E}, son coût, chaque crêpe fait perdre de l’argent.`
        : x === 2
          ? `À $2$${E}, le prix couvre juste le coût${NB}: bénéfice nul.`
          : x < 6
            ? `À $${moneyTex(x)}$${E} la crêpe, on en vend $${nTex(v)}$${NB}: $${moneyTex(w)}$${E} de bénéfice.`
            : x === 6
              ? `À $6$${E}, plus personne n’en achète${NB}: bénéfice nul.`
              : `Au-dessus de $6$${E}, le calcul compte des crêpes négatives${NB}: personne n’en achète.`,
  },
];
export const hookById = (id) => HOOKS.find((h) => h.id === id) ?? HOOKS[1];
