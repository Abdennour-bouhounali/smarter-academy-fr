/**
 * « L’atelier des machines » (`tools/MachineAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART, tested by
 * `machineAtelier.test.js`. A machine is a line of 1 to 3 MODULES a number goes through; the formula on top, the
 * programme de calcul, the sentences, the table and the graph are all read from that line. Here: the modules and what
 * they do to a number, the expression they write (their ORDER shows: 4x + 3 or 4(x + 3)), the words, the real
 * situations (each a true machine of a 14-year-old's week, prices of France today) with their rival, the mystery
 * machines, the history of runs, the axes of the graph. The four operations and the French numbers are the world's
 * (`gameworld/numberGallery/rules.js`), never rewritten.
 */
import { applyOp, frTex } from '../../gameworld/numberGallery/rules';
import { nTex } from '../../gameworld/numberGallery/functions';

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < 1e-7;

// ───────────────────────── the modules ─────────────────────────

/**
 * The kinds of module, in the tray's order. `n` the number a new one carries (null: the module has none); `face` what
 * is written on it (TeX), `word` its name.
 */
export const KINDS = [
  { k: 'times', n: 2, face: '\\times', word: 'multiplier' },
  { k: 'plus', n: 1, face: '+', word: 'ajouter' },
  { k: 'minus', n: 1, face: '-', word: 'soustraire' },
  { k: 'div', n: 2, face: '\\div', word: 'diviser' },
  { k: 'square', n: null, face: '\\square^2', word: 'au carré' },
  { k: 'neg', n: null, face: '-\\square', word: 'l’opposé' },
];
export const kindOf = (k) => KINDS.find((d) => d.k === k);
export const MAX_MODS = 3;

/** The numbers a module may carry, in order: − and + walk this ladder (never 0: a division by 0 is not a machine). */
export const LADDER = [
  0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 1, 1.2, 1.5, 1.8, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8,
  9, 10, 12, 15, 20, 25, 30, 32, 35, 40, 45, 50, 60, 75, 80, 90, 100,
];
/** The next number of the ladder up (d = 1) or down (d = −1); it stays at the ends. */
export function ladderStep(n, d) {
  const i = LADDER.findIndex((v) => v >= n - 1e-9);
  if (i < 0) return LADDER.at(-1);
  const j = same(LADDER[i], n) ? i + d : d > 0 ? i : i - 1;
  return LADDER[Math.max(0, Math.min(LADDER.length - 1, j))];
}

/** A module applied to a number. */
export function applyMod(m, v) {
  if (m.k === 'square') return round(v * v);
  if (m.k === 'neg') return round(-v);
  return applyOp([m.k, m.n], v);
}
/** A number through the line: [what enters, after module 1, …, what comes out]. */
export function runMods(mods, x) {
  const out = [x];
  for (const m of mods) out.push(applyMod(m, out.at(-1)));
  return out;
}
export const outOf = (mods, x) => runMods(mods, x).at(-1);

/** « times:4|plus:3|square » → modules, each with an id (`tag` + its place) for the screen's keys. */
export const parseMods = (str, tag = 'm') =>
  str
    ? str.split('|').map((s, i) => {
        const [k, n] = s.split(':');
        return { id: `${tag}${i}`, k, n: kindOf(k).n == null ? null : Number(n) };
      })
    : [];
/** The modules as the walk reads them: `times:4|plus:3|square`. */
export const modsKey = (mods) => mods.map((m) => (m.n == null ? m.k : `${m.k}:${m.n}`)).join('|');

/** A module as TeX, the way it is written on an arrow: \times 4, + 3, \div 2, (\ldots)^2, -(\ldots). */
export function modTex(m) {
  if (m.k === 'square') return '(\\ldots)^2';
  if (m.k === 'neg') return '-(\\ldots)';
  return `${kindOf(m.k).face} ${frTex(m.n)}`;
}

// ───────────────────────── the expression the line writes ─────────────────────────

/**
 * The expression of the line, in TeX. `v` absent: written with x (4x + 3, 4(x + 3), (x - 1)^2); `v` a number: the
 * same with v in the place of x (4 \times 3 + 3), a negative v in parentheses. Every module wraps what came before, so
 * the ORDER shows. `kind` of a piece: x, num (a number), pow, paren, prod, frac, sum, neg.
 */
export function exprTex(mods, v) {
  let e;
  if (v == null) e = { t: 'x', kind: 'x' };
  else e = v < 0 ? { t: `(${nTex(v)})`, kind: 'paren' } : { t: nTex(v), kind: 'num' };
  for (const m of mods) {
    const N = m.n == null ? '' : frTex(m.n);
    const digit = /^\d/.test(e.t);
    if (m.k === 'times') {
      if (e.kind === 'sum') e = { t: `${N}(${e.t})`, kind: 'prod' };
      else if (e.kind === 'neg') e = { t: `${N} \\times (${e.t})`, kind: 'prod' };
      else if (['x', 'paren', 'pow'].includes(e.kind) && !digit && m.n !== 1) e = { t: `${N}${e.t}`, kind: 'prod' };
      else if (['num', 'pow', 'x', 'paren'].includes(e.kind)) e = { t: `${N} \\times ${e.t}`, kind: 'prod' };
      else e = { t: `${e.t} \\times ${N}`, kind: 'prod' };
    } else if (m.k === 'plus') e = { t: `${e.t} + ${N}`, kind: 'sum' };
    else if (m.k === 'minus') e = { t: `${e.t} - ${N}`, kind: 'sum' };
    else if (m.k === 'div') e = { t: `\\dfrac{${e.t}}{${N}}`, kind: 'frac' };
    else if (m.k === 'square')
      e = { t: e.kind === 'x' || e.kind === 'num' || e.kind === 'paren' ? `${e.t}^2` : `(${e.t})^2`, kind: 'pow' };
    else if (m.k === 'neg') e = { t: e.kind === 'sum' || e.kind === 'neg' ? `-(${e.t})` : `-${e.t}`, kind: 'neg' };
  }
  return e.t;
}
/** The calculation of one run: f(3) = 4 \times 3 + 3 = 15 (nothing repeated when there is nothing to calculate). */
export function calcTex(name, mods, x) {
  const head = `${name}(${nTex(x)})`;
  const y = nTex(outOf(mods, x));
  const mid = exprTex(mods, x);
  return mid === y ? `${head} = ${y}` : `${head} = ${mid} = ${y}`;
}
/**
 * The run as a chain of arrows, in pieces that may wrap on screen (a long chain never leaves its box):
 * ['3', '\overset{\times 4}{\longrightarrow} 12', …]. A glyph arrow, never \xrightarrow: KaTeX draws that one as
 * an SVG path far wider than its box.
 */
export function chainParts(mods, x) {
  const vs = runMods(mods, x);
  return [nTex(x), ...mods.map((m, i) => `\\overset{${modTex(m)}}{\\longrightarrow} ${nTex(vs[i + 1])}`)];
}

// ───────────────────────── the words ─────────────────────────

const NBSP = ' ';
const STEP_WORDS = {
  times: (n) => `je le multiplie par $${frTex(n)}$`,
  plus: (n) => `j’ajoute $${frTex(n)}$`,
  minus: (n) => `je soustrais $${frTex(n)}$`,
  div: (n) => `je le divise par $${frTex(n)}$`,
  square: () => 'je l’élève au carré',
  neg: () => 'je prends son opposé',
};
/** The programme de calcul the line follows: « Je choisis un nombre, je le multiplie par 4, j’ajoute 3. » */
export const programWords = (mods) =>
  mods.length
    ? `Je choisis un nombre, ${mods.map((m) => STEP_WORDS[m.k](m.n)).join(', ')}.`
    : `Je choisis un nombre${NBSP}: aucun module, il ressort tel quel.`;
/** The two sentences of a run, with the words of the chapter. */
export const runWords = (name, x, y) => [
  `L’image de $${nTex(x)}$ par $${name}$ est $${nTex(y)}$.`,
  `$${nTex(x)}$ est un antécédent de $${nTex(y)}$ par $${name}$.`,
];
/** What the strip « même entrée, une seule sortie » says of the last number that entered. */
export const sameWords = (x, y, n) =>
  n > 1
    ? `$${nTex(x)}$ est entré $${n}$ fois${NBSP}: il est sorti $${nTex(y)}$ à chaque fois.`
    : `$${nTex(x)}$ est entré une fois${NBSP}: il est sorti $${nTex(y)}$. Relance-le pour voir.`;
/** The two machines fed the same number. */
export function compareWords(x, ya, yb) {
  const head = `$f(${nTex(x)}) = ${nTex(ya)}$ et $g(${nTex(x)}) = ${nTex(yb)}$`;
  if (same(ya, yb)) return `${head}${NBSP}: la même sortie.`;
  return `${head}${NBSP}: $${ya > yb ? 'f' : 'g'}$ donne la plus grande sortie.`;
}

// ───────────────────────── numbers with their unit ─────────────────────────

/** An amount of money in TeX: 15, 7{,}50 (cents always two digits), 1\,250. */
export function moneyTex(v) {
  const r = Math.round(v * 100) / 100;
  const [a, b] = Math.abs(r).toFixed(2).split('.');
  const whole = a.replace(/\B(?=(\d{3})+$)/g, '\\,');
  return `${r < 0 ? '-' : ''}${whole}${b === '00' ? '' : `{,}${b}`}`;
}
const eur = (v) => `$${moneyTex(v)}$${NBSP}€`;
const num = (v) => `$${nTex(v)}$`;
const pl = (v) => Math.abs(v) >= 2;

// ───────────────────────── the situations ─────────────────────────

/**
 * The wall of situations. Each: `mods` the true machine; `x` [min, max, step] the sensible inputs and `x0` the first;
 * `inName` what goes in, `outName` what comes out (the table's two headers); `money` when the output is in euros;
 * `say(x, y)` the situation's own sentence; `rival` a second true machine of the same kind (« Comparer »).
 * The first, « À moi », is the free mode. Prices: France, 2026 (the world's kiosk, bowling and car park are the
 * lesson's own: its `world/yard.js`).
 */
export const SITUATIONS = [
  {
    id: 'free',
    icon: '✏️',
    name: 'À moi',
    line: 'Ta machine, tes modules',
    mods: 'times:4|plus:3',
    x: [-10, 10, 0.5],
    x0: 3,
    inName: 'nombre',
    outName: 'nombre',
    say: null,
    rival: { name: 'Les mêmes modules, dans l’autre ordre', mods: 'plus:3|times:4' },
  },
  {
    id: 'menus',
    icon: '🍔',
    name: 'Menus livrés',
    line: `4${NBSP}€ le menu, 3${NBSP}€ de livraison`,
    mods: 'times:4|plus:3',
    x: [1, 10, 1],
    x0: 3,
    inName: 'menus',
    outName: '€',
    money: true,
    say: (x, y) => (pl(x) ? `${num(x)} menus livrés coûtent ${eur(y)}.` : `${num(x)} menu livré coûte ${eur(y)}.`),
    rival: { name: `Le snack d’en face${NBSP}: 5${NBSP}€ le menu, livraison offerte`, mods: 'times:5' },
  },
  {
    id: 'bowling',
    icon: '🎳',
    name: 'Le bowling',
    line: `6${NBSP}€ la partie, 2${NBSP}€ les chaussures`,
    mods: 'times:6|plus:2',
    x: [1, 8, 1],
    x0: 4,
    inName: 'parties',
    outName: '€',
    money: true,
    say: (x, y) =>
      pl(x)
        ? `${num(x)} parties, chaussures comprises, coûtent ${eur(y)}.`
        : `${num(x)} partie, chaussures comprises, coûte ${eur(y)}.`,
    rival: { name: `L’autre bowling${NBSP}: 5${NBSP}€ la partie, 4${NBSP}€ les chaussures`, mods: 'times:5|plus:4' },
  },
  {
    id: 'parking',
    icon: '🅿️',
    name: 'Le parking',
    line: `2${NBSP}€ l’heure, 1${NBSP}€ le ticket`,
    mods: 'times:2|plus:1',
    x: [0.5, 10, 0.5],
    x0: 1.5,
    inName: 'heures',
    outName: '€',
    money: true,
    say: (x, y) =>
      pl(x) ? `${num(x)} heures de parking coûtent ${eur(y)}.` : `${num(x)} heure de parking coûte ${eur(y)}.`,
    rival: { name: `Le parking du centre${NBSP}: 2,50${NBSP}€ l’heure, sans ticket`, mods: 'times:2.5' },
  },
  {
    id: 'taxi',
    icon: '🚕',
    name: 'Le taxi',
    line: `4${NBSP}€ de prise en charge, 1,50${NBSP}€ le km`,
    mods: 'times:1.5|plus:4',
    x: [1, 30, 1],
    x0: 8,
    inName: 'km',
    outName: '€',
    money: true,
    say: (x, y) => `Une course de ${num(x)}${NBSP}km coûte ${eur(y)}.`,
    rival: { name: `L’autre compagnie${NBSP}: 7${NBSP}€, puis 1,20${NBSP}€ le km`, mods: 'times:1.2|plus:7' },
  },
  {
    id: 'phone',
    icon: '📱',
    name: 'Le forfait mobile',
    line: `10${NBSP}€ par mois, 2${NBSP}€ le Go en plus`,
    mods: 'times:2|plus:10',
    x: [0, 12, 1],
    x0: 3,
    inName: 'Go en plus',
    outName: '€',
    money: true,
    say: (x, y) => `Avec ${num(x)}${NBSP}Go en plus, le mois coûte ${eur(y)}.`,
    rival: { name: `Le forfait B${NBSP}: 12${NBSP}€, puis 1,50${NBSP}€ le Go en plus`, mods: 'times:1.5|plus:12' },
  },
  {
    id: 'gym',
    icon: '🏋️',
    name: 'La salle de sport',
    line: `30${NBSP}€ d’inscription, 25${NBSP}€ par mois`,
    mods: 'times:25|plus:30',
    x: [1, 12, 1],
    x0: 6,
    inName: 'mois',
    outName: '€',
    money: true,
    say: (x, y) => (pl(x) ? `${num(x)} mois de sport coûtent ${eur(y)}.` : `${num(x)} mois de sport coûte ${eur(y)}.`),
    rival: { name: `L’autre salle${NBSP}: 35${NBSP}€ par mois, sans inscription`, mods: 'times:35' },
  },
  {
    id: 'photos',
    icon: '🖼️',
    name: 'Les tirages photo',
    line: `0,15${NBSP}€ le tirage, 3${NBSP}€ d’envoi`,
    mods: 'times:0.15|plus:3',
    x: [10, 150, 10],
    x0: 40,
    inName: 'tirages',
    outName: '€',
    money: true,
    say: (x, y) => `${num(x)} tirages, envoi compris, coûtent ${eur(y)}.`,
    rival: { name: `L’autre site${NBSP}: 0,10${NBSP}€ le tirage, 8${NBSP}€ d’envoi`, mods: 'times:0.1|plus:8' },
  },
  {
    id: 'degrees',
    icon: '🌡️',
    name: 'Celsius en Fahrenheit',
    line: 'Le thermomètre américain',
    mods: 'times:1.8|plus:32',
    x: [-10, 40, 1],
    x0: 20,
    inName: '°C',
    outName: '°F',
    say: (x, y) => `${num(x)}${NBSP}°C, c’est ${num(y)}${NBSP}°F.`,
    rival: { name: `La règle rapide${NBSP}: doubler, puis ajouter 30`, mods: 'times:2|plus:30' },
  },
  {
    id: 'sales',
    icon: '🏷️',
    name: `Les soldes −30${NBSP}%`,
    line: `On paie 70${NBSP}% du prix`,
    mods: 'times:0.7',
    x: [5, 100, 5],
    x0: 40,
    inName: 'prix (€)',
    outName: '€',
    money: true,
    say: (x, y) => `Un article à ${eur(x)} coûte ${eur(y)} en soldes.`,
    rival: { name: `−20${NBSP}%, puis encore −10${NBSP}%`, mods: 'times:0.8|times:0.9' },
  },
  {
    id: 'concert',
    icon: '🎤',
    name: 'Le concert à quatre',
    line: `4 billets, 2,50${NBSP}€ de frais chacun`,
    mods: 'plus:2.5|times:4',
    x: [15, 60, 1],
    x0: 30,
    inName: 'prix du billet (€)',
    outName: '€',
    money: true,
    say: (x, y) => `À ${eur(x)} le billet, les quatre places coûtent ${eur(y)}.`,
    rival: { name: `Les frais en une fois${NBSP}: 10${NBSP}€ pour la commande`, mods: 'times:4|plus:10' },
  },
  {
    id: 'savings',
    icon: '🐷',
    name: 'La tirelire de Lina',
    line: `40${NBSP}€ au départ, 10${NBSP}€ par semaine`,
    mods: 'times:10|plus:40',
    x: [0, 20, 1],
    x0: 5,
    inName: 'semaines',
    outName: '€',
    money: true,
    say: (x, y) =>
      pl(x) ? `Après ${num(x)} semaines, Lina a ${eur(y)}.` : `Après ${num(x)} semaine, Lina a ${eur(y)}.`,
    rival: { name: `Nathan${NBSP}: rien au départ, 15${NBSP}€ par semaine`, mods: 'times:15' },
  },
  {
    id: 'square',
    icon: '🟦',
    name: 'L’aire d’un carré',
    line: 'Le côté entre, l’aire sort',
    mods: 'square',
    x: [0.5, 10, 0.5],
    x0: 3,
    inName: 'côté (m)',
    outName: 'm²',
    say: (x, y) => `Un carré de ${num(x)}${NBSP}m de côté a une aire de ${num(y)}${NBSP}m².`,
    rival: { name: 'Son périmètre, en mètres', mods: 'times:4' },
  },
  {
    id: 'playlist',
    icon: '🎧',
    name: 'La playlist',
    line: `3${NBSP}min${NBSP}30${NBSP}s par titre`,
    mods: 'times:3.5',
    x: [1, 30, 1],
    x0: 12,
    inName: 'titres',
    outName: 'min',
    say: (x, y) =>
      pl(x) ? `${num(x)} titres durent ${num(y)}${NBSP}min.` : `${num(x)} titre dure ${num(y)}${NBSP}min.`,
    rival: { name: `La version gratuite${NBSP}: titres de 3${NBSP}min, 5${NBSP}min de pub`, mods: 'times:3|plus:5' },
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/** The machines of « La machine mystère », in turn. */
export const MYSTERY = [
  'times:3|minus:1',
  'plus:2|times:5',
  'square|plus:1',
  'neg|plus:10',
  'times:2|square',
  'div:2|plus:4',
  'minus:1|square|times:2',
];
export const MYSTERY_RANGE = [-10, 10, 1];
/** The number a mystery machine is first fed. */
export const MYSTERY_X0 = 2;

// ───────────────────────── the inputs and the runs ─────────────────────────

/** A value brought back inside [lo, hi], on the grid of `step` that starts at lo. */
export const clampStep = (v, [lo, hi, step]) =>
  Math.max(lo, Math.min(hi, round(lo + Math.round((Number(v) - lo) / step) * step, 6)));
/** The five numbers « Lancer 5 d’un coup » sends: spread over the range, on its grid, each once. */
export const fiveOf = (range) => [
  ...new Set([0, 1, 2, 3, 4].map((k) => clampStep(range[0] + (k * (range[1] - range[0])) / 4, range))),
];
/** The runs a machine opens with, so that it is never empty: the smallest input, the middle one, then x0 (the last). */
export const firstRuns = (range, x0) => {
  const f = fiveOf(range);
  return [...new Set([f[0], f[Math.floor(f.length / 2)], x0])].map((x) => ({ x, n: 1 }));
};
/** The history: [{ x, n }] in the order they first entered, `n` the times x entered; 10 columns at most. */
export const MAX_RUNS = 10;
export function addRun(runs, x) {
  const i = runs.findIndex((r) => same(r.x, x));
  if (i >= 0) return runs.map((r, j) => (j === i ? { ...r, n: r.n + 1 } : r));
  return [...runs, { x, n: 1 }].slice(-MAX_RUNS);
}

// ───────────────────────── the graph ─────────────────────────

/** A graduated axis around [lo, hi]: { lo, hi, step, ticks } with a step of 1, 2, 2,5 or 5 times a power of ten. */
export function axisOf(lo0, hi0, n = 5) {
  let [lo, hi] = [lo0, hi0];
  if (hi - lo < 1e-9) [lo, hi] = [lo - 1, hi + 1];
  const raw = (hi - lo) / n;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => round(m * p)).find((s) => s >= raw - 1e-12);
  const a = round(Math.floor(round(lo / step, 6)) * step);
  const b = round(Math.ceil(round(hi / step, 6)) * step);
  const ticks = [];
  for (let t = a; t <= b + step / 1000; t = round(t + step)) ticks.push(t);
  return { lo: a, hi: b, step, ticks };
}
/** The axes of the graph: x over the range, y over every output of the machines on that range (0 always seen). */
export function axesOf(range, machines) {
  const [lo, hi, step] = range;
  const xs = [];
  for (let v = lo; v <= hi + 1e-9; v = round(v + step)) xs.push(v);
  const ys = machines.flatMap((mods) => xs.map((v) => outOf(mods, v)));
  return { x: axisOf(Math.min(lo, 0), hi), y: axisOf(Math.min(0, ...ys), Math.max(0, ...ys)) };
}
