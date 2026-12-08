/**
 * « Le studio des courbes » (`tools/CurveStudio.jsx`, its lesson in `tools.js`) — THE PURE PART, tested by
 * `curveStudio.test.js`: the wall of real situations (their data, their units, their words), the curve each one draws
 * (a formula, measures joined smoothly, or straight pieces), and every reading the studio shows: the image under the
 * cursor, EVERY antecedent of the level line (a point, or a whole stretch when the curve stays flat), the stretches
 * above or under the line, the highest and the lowest, where it rises and falls, where two curves cross, and the
 * vertical sweep of « Une seule image ». The battery and the hike are the lesson's own curves (`world/yard.js`; the
 * test checks they are the same). Nothing is asked, judged, counted or kept.
 * Every sentence is French with its typography (U+00A0 before « : » and inside « … », the apostrophe « ’ »).
 */
import { frTex, frText } from '../../gameworld/numberGallery/rules';

const NBSP = ' ';
const EPS = 1e-9;
const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < 1e-7;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** A value brought back inside [lo, hi], on the grid of `step` that starts at lo. */
export const snap = (v, lo, hi, step) =>
  Math.max(lo, Math.min(hi, round(lo + Math.round((Number(v) - lo) / step) * step, 6)));

/** A number in TeX, the French way (two decimals at most). */
export const num = (v, p = 2) => frTex(round(v, p));
/** A graduation of an axis, plain text: « 2,5 ». */
export const grad = (v) => frText(round(v, 6));

// ───────────────────────── the curves ─────────────────────────

/**
 * Measures joined SMOOTHLY (a monotone cubic, Fritsch–Carlson): the curve passes through every measure, never
 * overshoots between two of them, so its highest and lowest points are measures.
 */
function smooth(pts) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const n = xs.length;
  const d = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) =>
    i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2,
  );
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}
/** Straight pieces between the measures (a bathtub that fills at a steady rate). */
function linear(pts) {
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    const last = pts[pts.length - 1];
    if (x >= last[0]) return last[1];
    let i = 0;
    while (x > pts[i + 1][0]) i++;
    const [[x0, y0], [x1, y1]] = [pts[i], pts[i + 1]];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  };
}
const hours = (lo, hi, step = 1) => Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
const tide = (shift) =>
  hours(0, 12).map((t) => [t, round(3.6 + 2.4 * Math.cos((2 * Math.PI * (t - shift)) / 12.4), 1)]);
const listOf = (xs, ys) => xs.map((x, i) => [x, ys[i]]);

// ───────────────────────── the wall of situations ─────────────────────────

/**
 * A situation: { id, name, line (its story, one line), fn (the letter), kind: 'formula' | 'data' | 'lines' | 'own',
 *   tex + f (a formula) or pts (measures [x, y]), x / y: { lo, hi, tick, step (a drag), key (an arrow) }, xUnit, yUnit,
 *   clock (x is the hour of the day), xAxis / yAxis (the axes' names), prec (decimals of a reading between measures),
 *   read (the reading in words, {x} and {y}), what / is / isnt (the quantity and its verb), at (a place on x, {x}),
 *   start: { x, y }, twin (a second curve of the same units, for « Comparer »: { fn, label, kind, tex/f or pts }) }.
 */
export const OWN_X = hours(0, 8);
export const OWN_PRESETS = [
  { id: 'hill', label: 'Une bosse', ys: [2, 4, 6, 7, 6, 4, 3, 4, 6] },
  { id: 'dip', label: 'Un creux', ys: [8, 6, 4, 2.5, 2, 2.5, 4, 6, 8] },
  { id: 'waves', label: 'Des vagues', ys: [5, 8, 5, 2, 5, 8, 5, 2, 5] },
  { id: 'stairs', label: 'Des marches', ys: [1, 1, 3, 3, 5, 5, 7, 7, 9] },
];
export const SITUATIONS = [
  {
    id: 'mine',
    name: 'À moi',
    line: 'Dessine ta courbe, puis lis-la.',
    fn: 'f',
    kind: 'own',
    x: { lo: 0, hi: 8, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 10, tick: 1, step: 0.5, key: 0.5 },
    xUnit: '',
    yUnit: '',
    xAxis: 'x',
    yAxis: 'y',
    what: 'ta courbe',
    is: 'est à',
    isnt: 'n’est jamais à',
    at: 'pour {x}',
    start: { x: 3, y: 5 },
    twin: { fn: 'g', label: 'Une droite', kind: 'formula', tex: '0{,}5x + 3', f: (x) => 0.5 * x + 3 },
  },
  {
    id: 'battery',
    name: 'La batterie',
    line: 'Le téléphone se charge, puis se vide.',
    fn: 'f',
    kind: 'formula',
    tex: '5x(8 - x)',
    f: (x) => 5 * x * (8 - x),
    x: { lo: 0, hi: 8, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 90, tick: 10, step: 1, key: 5 },
    xUnit: 'h',
    yUnit: '%',
    xAxis: 'temps (h)',
    yAxis: 'batterie (%)',
    read: 'Au bout de {x}, la batterie est à {y}.',
    what: 'la batterie',
    is: 'est à',
    isnt: 'n’est jamais à',
    at: 'à {x}',
    start: { x: 3, y: 60 },
    twin: { fn: 'g', label: 'La tablette', kind: 'formula', tex: '4x(9 - x)', f: (x) => 4 * x * (9 - x) },
  },
  {
    id: 'hike',
    name: 'La randonnée',
    line: 'En montagne, départ à 8 h.',
    fn: 'T',
    kind: 'formula',
    tex: 'x(10 - x)',
    f: (x) => x * (10 - x),
    x: { lo: 0, hi: 8, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 30, tick: 5, step: 0.5, key: 1 },
    xUnit: 'h',
    yUnit: '°C',
    xAxis: 'marche (h)',
    yAxis: 'température (°C)',
    read: 'Au bout de {x} de marche, il fait {y}.',
    what: 'la température',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'au bout de {x}',
    start: { x: 3, y: 21 },
    twin: { fn: 'g', label: 'Dans la vallée', kind: 'formula', tex: '2x + 8', f: (x) => 2 * x + 8 },
  },
  {
    id: 'basket',
    name: 'Le lancer franc',
    line: 'Le ballon de Lina, vers le panier à 3,05 m.',
    fn: 'h',
    kind: 'formula',
    tex: '-0{,}3x^2 + 1{,}5x + 2{,}1',
    f: (x) => -0.3 * x * x + 1.5 * x + 2.1,
    x: { lo: 0, hi: 5, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 5, tick: 1, step: 0.1, key: 0.2 },
    xUnit: 'm',
    yUnit: 'm',
    xAxis: 'distance (m)',
    yAxis: 'hauteur (m)',
    read: 'À {x} de Lina, le ballon est à {y} de haut.',
    what: 'la hauteur du ballon',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'à {x}',
    start: { x: 2, y: 3.3 },
    twin: {
      fn: 'g',
      label: 'Le tir de Hugo',
      kind: 'formula',
      tex: '-0{,}4x^2 + 1{,}9x + 1{,}9',
      f: (x) => -0.4 * x * x + 1.9 * x + 1.9,
    },
  },
  {
    id: 'skate',
    name: 'La rampe de skate',
    line: 'La rampe en U de Nathan, vue de profil.',
    fn: 'r',
    kind: 'formula',
    tex: '0{,}2(x - 3)^2',
    f: (x) => 0.2 * (x - 3) ** 2,
    x: { lo: 0, hi: 6, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 2, tick: 0.5, step: 0.05, key: 0.1 },
    xUnit: 'm',
    yUnit: 'm',
    xAxis: 'largeur (m)',
    yAxis: 'hauteur (m)',
    read: 'À {x} du bord, la rampe est haute de {y}.',
    what: 'la hauteur de la rampe',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'à {x} du bord',
    start: { x: 1, y: 0.8 },
    twin: { fn: 'g', label: 'La petite rampe', kind: 'formula', tex: '0{,}1(x - 3)^2', f: (x) => 0.1 * (x - 3) ** 2 },
  },
  {
    id: 'day',
    name: 'Une journée de mai',
    line: 'À Lyon, un relevé toutes les 2 h.',
    fn: 'T',
    kind: 'data',
    pts: listOf(hours(6, 22, 2), [9, 11, 15, 19, 22, 23, 20, 16, 13]),
    x: { lo: 6, hi: 22, tick: 2, step: 0.25, key: 1 },
    y: { lo: 0, hi: 25, tick: 5, step: 0.5, key: 1 },
    xUnit: 'h',
    yUnit: '°C',
    clock: true,
    xAxis: 'heure (h)',
    yAxis: 'température (°C)',
    read: 'À {x}, il fait {y}.',
    what: 'la température',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'à {x}',
    start: { x: 14, y: 20 },
    twin: {
      fn: 'g',
      label: 'La veille',
      kind: 'data',
      pts: listOf(hours(6, 22, 2), [7, 8, 12, 17, 21, 24, 22, 18, 14]),
    },
  },
  {
    id: 'bike',
    name: 'À vélo au collège',
    line: 'La vitesse de Hugo, minute par minute.',
    fn: 'v',
    kind: 'data',
    pts: listOf(hours(0, 10), [0, 14, 18, 20, 16, 12, 22, 25, 18, 10, 0]),
    x: { lo: 0, hi: 10, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 30, tick: 5, step: 0.5, key: 1 },
    xUnit: 'min',
    yUnit: 'km/h',
    xAxis: 'temps (min)',
    yAxis: 'vitesse (km/h)',
    read: 'Au bout de {x}, Hugo roule à {y}.',
    what: 'la vitesse',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'au bout de {x}',
    start: { x: 2, y: 16 },
    twin: {
      fn: 'g',
      label: 'Chloé',
      kind: 'data',
      pts: listOf(hours(0, 10), [0, 10, 15, 17, 18, 18, 16, 17, 15, 12, 0]),
    },
  },
  {
    id: 'tide',
    name: 'La marée',
    line: 'La hauteur d’eau au port, chaque heure.',
    fn: 'h',
    kind: 'data',
    pts: tide(0),
    x: { lo: 0, hi: 12, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 7, tick: 1, step: 0.1, key: 0.5 },
    xUnit: 'h',
    yUnit: 'm',
    xAxis: 'temps (h)',
    yAxis: 'hauteur d’eau (m)',
    read: 'Au bout de {x}, il y a {y} d’eau.',
    what: 'la hauteur d’eau',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'au bout de {x}',
    start: { x: 3, y: 4 },
    twin: { fn: 'g', label: 'Le lendemain', kind: 'data', pts: tide(0.8) },
  },
  {
    id: 'taxi',
    name: 'Le taxi',
    line: '4 € au départ, puis 1,50 € par km.',
    fn: 'p',
    kind: 'formula',
    tex: '1{,}5x + 4',
    f: (x) => 1.5 * x + 4,
    x: { lo: 0, hi: 12, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 30, tick: 5, step: 0.5, key: 1 },
    xUnit: 'km',
    yUnit: '€',
    xAxis: 'distance (km)',
    yAxis: 'prix (€)',
    read: 'Pour {x}, la course coûte {y}.',
    what: 'le prix',
    is: 'est de',
    isnt: 'n’est jamais de',
    at: 'pour {x}',
    start: { x: 4, y: 10 },
    twin: { fn: 'g', label: 'L’autre tarif', kind: 'formula', tex: '2x + 2', f: (x) => 2 * x + 2 },
  },
  {
    id: 'download',
    name: 'Le téléchargement',
    line: 'La mise à jour du jeu de Théo, 3 Go.',
    fn: 'd',
    kind: 'data',
    pts: listOf(hours(0, 10), [0, 0.4, 0.9, 1.3, 1.3, 1.6, 2.1, 2.5, 2.8, 3, 3]),
    x: { lo: 0, hi: 10, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 3.5, tick: 0.5, step: 0.05, key: 0.1 },
    xUnit: 'min',
    yUnit: 'Go',
    xAxis: 'temps (min)',
    yAxis: 'téléchargé (Go)',
    read: 'Au bout de {x}, Théo a téléchargé {y}.',
    what: 'le téléchargement',
    is: 'en est à',
    isnt: 'n’en est jamais à',
    at: 'au bout de {x}',
    start: { x: 2, y: 2 },
    twin: {
      fn: 'g',
      label: 'Sur la fibre',
      kind: 'data',
      pts: listOf(hours(0, 10), [0, 0.6, 1.2, 1.8, 2.4, 3, 3, 3, 3, 3, 3]),
    },
  },
  {
    id: 'bath',
    name: 'La baignoire',
    line: 'Elle se remplit, puis on la vide.',
    fn: 'n',
    kind: 'lines',
    pts: [
      [0, 0],
      [6, 30],
      [8, 30],
      [12, 0],
    ],
    x: { lo: 0, hi: 12, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 0, hi: 40, tick: 10, step: 1, key: 2 },
    xUnit: 'min',
    yUnit: 'cm',
    xAxis: 'temps (min)',
    yAxis: 'niveau (cm)',
    read: 'Au bout de {x}, l’eau est à {y}.',
    what: 'l’eau',
    is: 'est à',
    isnt: 'n’est jamais à',
    at: 'au bout de {x}',
    start: { x: 3, y: 15 },
    twin: {
      fn: 'g',
      label: 'Le robinet à moitié',
      kind: 'lines',
      pts: [
        [0, 0],
        [12, 30],
      ],
    },
  },
  {
    id: 'heart',
    name: 'Le footing',
    line: 'Le cœur d’Inès, avec un sprint.',
    fn: 'c',
    kind: 'data',
    pts: listOf(hours(0, 12), [70, 105, 135, 150, 155, 158, 160, 172, 175, 150, 125, 105, 95]),
    x: { lo: 0, hi: 12, tick: 1, step: 0.1, key: 0.5 },
    y: { lo: 40, hi: 180, tick: 20, step: 1, key: 5 },
    xUnit: 'min',
    yUnit: 'bpm',
    prec: 0,
    xAxis: 'temps (min)',
    yAxis: 'cœur (bpm)',
    read: 'Au bout de {x}, le cœur d’Inès bat à {y}.',
    what: 'le cœur',
    is: 'bat à',
    isnt: 'ne bat jamais à',
    at: 'au bout de {x}',
    start: { x: 5, y: 150 },
    twin: {
      fn: 'g',
      label: 'Nathan',
      kind: 'data',
      pts: listOf(hours(0, 12), [72, 100, 125, 140, 148, 150, 152, 155, 156, 150, 130, 110, 98]),
    },
  },
];
export const situationById = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[1];

/**
 * The curve a situation draws: { f, lo, hi, table: [[x, y]] (what a table of values knows), exactAt(x) (true where
 * a reading is exact: everywhere on a formula or on straight pieces, only at the measures on joined measures) }.
 * `own` = his nine heights, for « À moi ».
 */
export function curveOf(sit, own, range = sit) {
  const { lo, hi } = range.x;
  const ints = hours(Math.ceil(lo), Math.floor(hi));
  if (sit.kind === 'formula') {
    return { f: sit.f, lo, hi, table: ints.map((x) => [x, round(sit.f(x), 6)]), exactAt: () => true };
  }
  if (sit.kind === 'lines') {
    const f = linear(sit.pts);
    return { f, lo, hi, table: ints.map((x) => [x, round(f(x), 6)]), exactAt: () => true };
  }
  const pts = sit.kind === 'own' ? listOf(OWN_X, own) : sit.pts;
  return { f: smooth(pts), lo, hi, table: pts, exactAt: (x) => pts.some(([px]) => same(px, x)) };
}
/** The twin of a situation (« Comparer »), drawn on the same axes. */
export const twinOf = (sit) => curveOf(sit.twin, null, sit);

// ───────────────────────── readings ─────────────────────────

/** The image at x: { y, exact, known }. On the table alone, only its columns are known. */
export function imageAt(curve, x, prec = 1, tableOnly = false) {
  const row = curve.table.find(([tx]) => same(tx, x));
  if (tableOnly) return row ? { y: row[1], exact: true, known: true } : { y: null, exact: false, known: false };
  const v = curve.f(x);
  const r2 = round(v, 2);
  if (curve.exactAt(x) && same(v, r2)) return { y: r2, exact: true, known: true };
  return { y: round(v, prec), exact: false, known: true };
}

/**
 * Every place where g vanishes on [lo, hi], in order: { x } a point, { from, to } a whole stretch where it stays 0.
 * Sampled 240 times per unit (every half, quarter, tenth falls on a sample); a change of sign is narrowed by halves.
 */
function zeros(g, lo, hi) {
  const n = Math.round((hi - lo) * 240);
  const X = (i) => round(lo + (i * (hi - lo)) / n, 9);
  const out = [];
  let run = null;
  let prev = g(X(0));
  const flush = () => {
    if (run) out.push(run.a === run.b ? { x: run.a } : { from: run.a, to: run.b });
    run = null;
  };
  for (let i = 0; i <= n; i++) {
    const x = X(i);
    const v = i === 0 ? prev : g(x);
    if (Math.abs(v) < EPS) {
      if (run) run.b = x;
      else run = { a: x, b: x };
    } else {
      flush();
      if (i > 0 && Math.abs(prev) >= EPS && prev * v < 0) {
        let [a, b] = [X(i - 1), x];
        for (let k = 0; k < 60; k++) {
          const mid = (a + b) / 2;
          if (g(a) * g(mid) <= 0) b = mid;
          else a = mid;
        }
        out.push({ x: (a + b) / 2 });
      }
    }
    prev = v;
  }
  flush();
  return out;
}
/** A point found: exact when it has at most two decimals AND the curve is exact there; else « ≈ ». */
const pin = (exactAt, x) => {
  const r = round(x, 2);
  return same(x, r) && exactAt(r) ? { x: r, exact: true } : { x, exact: false };
};
const pinAll = (list, exactAt) => list.map((h) => (h.from !== undefined ? { ...h, exact: true } : pin(exactAt, h.x)));

/** EVERY antecedent of y: [{ x, exact } | { from, to, exact }]. On the table alone: its columns that show y. */
export function levelHits(curve, y, tableOnly = false) {
  if (tableOnly) return curve.table.filter(([, v]) => same(v, y)).map(([x]) => ({ x, exact: true }));
  return pinAll(
    zeros((x) => curve.f(x) - y, curve.lo, curve.hi),
    curve.exactAt,
  );
}
/** How many: a number, or Infinity when the curve stays on the line along a stretch. */
export const countOf = (hits) => (hits.some((h) => h.from !== undefined) ? Infinity : hits.length);
/** The hits for the walk: « 2;6 », « ~1.55;~6.45 », « 6..8 ». */
export const hitsAttr = (hits) =>
  hits
    .map((h) => (h.from !== undefined ? `${h.from}..${h.to}` : h.exact ? String(h.x) : `~${h.x.toFixed(2)}`))
    .join(';');

/**
 * Where the curve is strictly ABOVE (or under) the level y: [{ from, to, fromExact, toExact, fromIn, toIn }]
 * (`fromIn` when the stretch starts at the edge of the graph, so that edge is in it). Two stretches that only touch
 * at a point of the line are one.
 */
export function zonesOf(curve, y, above = true, hits = levelHits(curve, y)) {
  const cuts = new Map([
    [curve.lo, true],
    [curve.hi, true],
  ]);
  for (const h of hits) {
    if (h.from !== undefined) {
      cuts.set(h.from, true);
      cuts.set(h.to, true);
    } else if (!cuts.has(h.x)) cuts.set(h.x, h.exact);
  }
  const xs = [...cuts.keys()].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const v = curve.f((a + b) / 2) - y;
    if (!(above ? v > EPS : v < -EPS)) continue;
    const last = out[out.length - 1];
    if (last && last.to === a) {
      last.to = b;
      last.toExact = cuts.get(b);
      last.toIn = b === curve.hi;
    } else
      out.push({
        from: a,
        to: b,
        fromExact: cuts.get(a),
        toExact: cuts.get(b),
        fromIn: a === curve.lo,
        toIn: b === curve.hi,
      });
  }
  return out;
}

const samples = (curve) => {
  const n = Math.round((curve.hi - curve.lo) * 240);
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = round(curve.lo + (i * (curve.hi - curve.lo)) / n, 9);
    return [x, curve.f(x)];
  });
};
/** The highest (top) or lowest value and every place it is reached: { y, at: [{ x, exact } | { from, to }] }. */
export function extremeOf(curve, top = true, tableOnly = false) {
  const pts = tableOnly ? curve.table : samples(curve);
  const best = pts.reduce((m, [, v]) => (top ? Math.max(m, v) : Math.min(m, v)), top ? -Infinity : Infinity);
  if (tableOnly) return { y: best, at: pts.filter(([, v]) => same(v, best)).map(([x]) => ({ x, exact: true })) };
  const at = [];
  let run = null;
  for (const [x, v] of pts) {
    if (Math.abs(v - best) < 1e-7) {
      if (run) run.b = x;
      else run = { a: x, b: x };
    } else if (run) {
      at.push(run);
      run = null;
    }
  }
  if (run) at.push(run);
  return {
    y: round(best, 6),
    at: at.map((r) =>
      r.a === r.b ? pin(curve.exactAt, r.a) : { from: round(r.a, 6), to: round(r.b, 6), exact: true },
    ),
  };
}
/** Where it rises, falls, stays: [{ dir: 'up' | 'down' | 'flat', from, to }]. */
export function variationsOf(curve) {
  const pts = samples(curve);
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const d = pts[i + 1][1] - pts[i][1];
    const dir = d > EPS ? 'up' : d < -EPS ? 'down' : 'flat';
    const last = out[out.length - 1];
    if (last && last.dir === dir) last.to = pts[i + 1][0];
    else out.push({ dir, from: pts[i][0], to: pts[i + 1][0] });
  }
  return out.map((s) => ({ ...s, from: round(s.from, 6), to: round(s.to, 6) }));
}
/** Where two curves of the same axes cross: [{ x, y, exact } | { from, to, y, exact }]. */
export function crossingsOf(a, b) {
  const both = (x) => a.exactAt(x) && b.exactAt(x);
  return pinAll(
    zeros((x) => a.f(x) - b.f(x), a.lo, a.hi),
    both,
  ).map((c) => ({ ...c, y: round(a.f(c.from ?? c.x), 6) }));
}

// ───────────────────────── words ─────────────────────────

/** An x of a situation in words: « $3$ h », « environ $1{,}6$ h », « $14$ h $30$ », « $x = 3$ » on his own curve. */
function xWords(sit, x, exact = true) {
  const about = exact ? '' : 'environ ';
  if (sit.kind === 'own') return `${about}$x = ${num(x, exact ? 2 : 1)}$`;
  if (sit.clock) {
    const q = exact ? 1 : 5;
    let h = Math.floor(x + 1e-9);
    let m = Math.round(((x - h) * 60) / q) * q;
    if (m === 60) [h, m] = [h + 1, 0];
    return `${about}$${h}$${NBSP}h${m ? `${NBSP}$${String(m).padStart(2, '0')}$` : ''}`;
  }
  return `${about}$${num(x, exact ? 2 : 1)}$${sit.xUnit ? NBSP + sit.xUnit : ''}`;
}
/** A y of a situation in words: « $75$ % », « environ $66{,}7$ % ». */
const yWords = (sit, y, exact = true) =>
  `${exact ? '' : 'environ '}$${num(y, exact ? 2 : (sit.prec ?? 1))}$${sit.yUnit ? NBSP + sit.yUnit : ''}`;

const fill = (tpl, map) =>
  Object.entries(map)
    .reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), tpl)
    .replace(/\bde environ/g, 'd’environ');
const andList = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} et ${items.at(-1)}`);
const spanWords = (sit, s) => `de ${xWords(sit, s.from)} à ${xWords(sit, s.to)}`;
const placeWords = (sit, h) =>
  h.from !== undefined ? spanWords(sit, h) : fill(sit.at, { x: xWords(sit, h.x, h.exact) });
const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const NUMBERS = ['aucun', 'un seul', 'deux', 'trois', 'quatre', 'cinq', 'six'];

/** The cursor in the situation: « Au bout de 3 h, la batterie est à 75 %. » (null on his own curve). */
export function readWords(sit, x, img) {
  if (!img.known)
    return `Le tableau ne dit rien pour ${xWords(sit, x)}${NBSP}: entre deux colonnes, il faut la courbe.`;
  if (!sit.read) return null;
  return cap(fill(sit.read, { x: xWords(sit, x), y: yWords(sit, img.y, img.exact) }));
}
/** The cursor with the chapter's words: « L’image de $3$ par $f$ est $75$. » */
export const imageVocab = (sit, x, img) =>
  img.known
    ? `L’image de $${num(x)}$ par $${sit.fn}$ est ${img.exact ? '' : 'environ '}$${num(img.y, img.exact ? 2 : (sit.prec ?? 1))}$.`
    : `Le tableau ne donne pas l’image de $${num(x)}$ par $${sit.fn}$.`;

/** The level line in the situation: « La batterie est à 60 % à 2 h et à 6 h. » (null on his own curve). */
export function levelWords(sit, y, hits) {
  if (!sit.read) return null;
  if (!hits.length) return `${cap(sit.what)} ${sit.isnt} ${yWords(sit, y)} sur ce graphique.`;
  return `${cap(sit.what)} ${sit.is} ${yWords(sit, y)} ${andList(hits.map((h) => placeWords(sit, h)))}.`;
}
/** The level line with the chapter's words: « $60$ a deux antécédents par $f$ : $2$ et $6$. » */
export function levelVocab(sit, y, hits, tableOnly = false) {
  const yT = `$${num(y)}$`;
  const by = `par $${sit.fn}$`;
  if (!hits.length)
    return tableOnly
      ? `${yT} n’apparaît pas dans le tableau${NBSP}: entre deux colonnes, il ne sait rien.`
      : `${yT} n’a pas d’antécédent ${by} sur ce graphique.`;
  const items = hits.map((h) =>
    h.from !== undefined
      ? `tous les nombres de $${num(h.from)}$ à $${num(h.to)}$`
      : `$${h.exact ? '' : '\\approx '}${num(h.x, h.exact ? 2 : 1)}$`,
  );
  const n = countOf(hits);
  const how =
    n === Infinity
      ? 'une infinité d’antécédents'
      : n === 1
        ? 'un seul antécédent'
        : `${NUMBERS[n] ?? `$${n}$`} antécédents`;
  return `${yT} a ${how} ${by}${tableOnly ? ' dans le tableau' : ''}${NBSP}: ${andList(items)}.`;
}
/** The zone in words: « La batterie dépasse 60 % entre 2 h et 6 h. » */
export function zoneWords(sit, y, zones, above = true) {
  const what = cap(sit.what);
  const yW = yWords(sit, y);
  if (!zones.length) return above ? `${what} ne dépasse jamais ${yW}.` : `${what} n’est jamais sous ${yW}.`;
  const curve = { lo: sit.x.lo, hi: sit.x.hi };
  const items = zones.map((z) =>
    z.from === curve.lo && z.to === curve.hi
      ? 'sur tout le graphique'
      : `entre ${xWords(sit, z.from, z.fromExact)} et ${xWords(sit, z.to, z.toExact)}`,
  );
  return `${what} ${above ? 'dépasse' : 'est sous'} ${yW} ${andList(items)}.`;
}
/** The highest or the lowest: « Au plus haut, la batterie est à 80 %, à 4 h. » */
export const extremeWords = (sit, ex, top = true) =>
  `Au plus ${top ? 'haut' : 'bas'}, ${sit.what} ${sit.is} ${yWords(sit, ex.y)}, ${andList(ex.at.map((h) => placeWords(sit, h)))}.`;
const VERB = { up: 'monte', down: 'descend', flat: 'reste stable' };
/** Rises and falls: « La batterie monte de 0 h à 4 h, puis descend de 4 h à 8 h. » */
export function variationWords(sit, segs) {
  const parts = segs.map((s) => `${VERB[s.dir]} ${spanWords(sit, s)}`);
  const said = parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(', ')}, puis ${parts.at(-1)}`;
  return `${cap(sit.what)} ${said}.`;
}
/** Two curves: « Les deux courbes se croisent à 0 h (0 %) et à 4 h (80 %). » */
export function crossWords(sit, cs) {
  if (!cs.length) return 'Les deux courbes ne se croisent pas sur ce graphique.';
  const items = cs.map((c) => `${placeWords(sit, c)} (${yWords(sit, c.y, c.exact)})`);
  return `Les deux courbes ${cs.length > 1 ? 'se croisent' : 'se croisent une fois'} ${andList(items)}.`;
}

// ───────────────────────── the formula line ─────────────────────────

const xTex = (h) => (h.exact ? `x = ${num(h.x)}` : `x \\approx ${num(h.x, 1)}`);
/** f(3) = 75, f(2{,}5) \approx 68{,}8, f(2{,}5) = ? */
export const imageTex = (sit, fn, x, img) =>
  img.known
    ? `${fn}(${num(x)}) ${img.exact ? '=' : '\\approx'} ${num(img.y, img.exact ? 2 : (sit.prec ?? 1))}`
    : `${fn}(${num(x)}) = \\;?`;
/** f(x) = 60 pour x = 2 ou x = 6. */
export function levelTex(fn, y, hits) {
  const head = `${fn}(x) = ${num(y)}`;
  if (!hits.length) return `${head} \\text{ pour aucun } x`;
  const items = hits.map((h) => (h.from !== undefined ? `${num(h.from)} \\leq x \\leq ${num(h.to)}` : xTex(h)));
  return `${head} \\text{ pour } ${items.join(' \\text{ ou } ')}`;
}
/** f(x) > 60 pour 2 < x < 6 (exact bounds), « entre x ≈ 1,6 et x ≈ 6,4 » (read ones). */
export function zoneTex(fn, y, zones, above = true) {
  const head = `${fn}(x) ${above ? '>' : '<'} ${num(y)}`;
  if (!zones.length) return `${head} \\text{ pour aucun } x`;
  const items = zones.map((z) =>
    z.fromExact && z.toExact
      ? `${num(z.from)} ${z.fromIn ? '\\leq' : '<'} x ${z.toIn ? '\\leq' : '<'} ${num(z.to)}`
      : `x \\text{ entre } ${z.fromExact ? num(z.from) : `\\approx ${num(z.from, 1)}`} \\text{ et } ${z.toExact ? num(z.to) : `\\approx ${num(z.to, 1)}`}`,
  );
  return `${head} \\text{ pour } ${items.join(' \\text{ ou } ')}`;
}

// ───────────────────────── « Une seule image »: the vertical sweep ─────────────────────────

/**
 * Four drawn shapes on a 10 × 10 board, and where the vertical line at x meets each: a curve (a function: always
 * one point), a circle and a sideways parabola (two points above the same x), a « Z » (three).
 */
const zigzag = [
  [1.5, 8],
  [8.5, 8],
  [1.5, 2],
  [8.5, 2],
];
export const SHAPES = [
  { id: 'curve', name: 'La courbe', fn: true, d: (x) => [1 + 0.32 * (x - 5) ** 2] },
  {
    id: 'circle',
    name: 'Le cercle',
    d: (x) => {
      const r = 3.5 ** 2 - (x - 5) ** 2;
      if (r < -EPS) return [];
      return Math.abs(r) <= EPS ? [5] : [5 - Math.sqrt(r), 5 + Math.sqrt(r)];
    },
  },
  {
    id: 'side',
    name: 'La parabole couchée',
    d: (x) => {
      const r = (x - 1.5) / 0.3;
      if (r < -EPS) return [];
      if (Math.abs(r) <= EPS) return [5];
      return [5 - Math.sqrt(r), 5 + Math.sqrt(r)].filter((y) => y >= -EPS && y <= 10 + EPS);
    },
  },
  {
    id: 'zigzag',
    name: 'Le Z',
    pts: zigzag,
    d: (x) => {
      const ys = [];
      for (let i = 0; i < zigzag.length - 1; i++) {
        const [[x0, y0], [x1, y1]] = [zigzag[i], zigzag[i + 1]];
        if (x < Math.min(x0, x1) - EPS || x > Math.max(x0, x1) + EPS) continue;
        const y = x0 === x1 ? y0 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
        if (!ys.some((v) => same(v, y))) ys.push(round(y, 6));
      }
      return ys.sort((a, b) => a - b);
    },
  },
];
/** Where the vertical at x meets each shape: [{ id, ys }]. */
export const sweepOf = (x) => SHAPES.map((s) => ({ id: s.id, ys: s.d(x).map((y) => round(y, 6)) }));
const POINTS = ['aucun point', 'un point', 'deux points', 'trois points'];
/** « La verticale rencontre le cercle en deux points. » */
export const meetWords = (shape, n) =>
  `La verticale rencontre ${lower(shape.name)} en ${POINTS[n]}${n > 1 ? `${NBSP}: ${NUMBERS[n]} images pour un même nombre` : ''}.`;

// ───────────────────────── the studio's state ─────────────────────────

const MODES = ['read', 'zone', 'own', 'sweep'];
export const START = {
  sit: 'battery',
  mode: 'read',
  x: 3,
  y: 60,
  own: OWN_PRESETS[0].ys,
  handle: 3,
  points: false,
  compare: false,
  marks: [],
  above: true,
  sweep: 3,
};
/** His state, whatever it holds, brought back to what the studio can show. */
export function settle(state) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationById(s.sit);
  const own = OWN_X.map((_, i) => snap(s.own?.[i] ?? START.own[i], 0, 10, 0.1));
  const mode = MODES.includes(s.mode) ? (s.mode === 'own' && sit.kind !== 'own' ? 'read' : s.mode) : 'read';
  return {
    ...s,
    sit: sit.id,
    mode,
    own,
    handle: snap(s.handle, 0, OWN_X.length - 1, 1),
    x: snap(s.x, sit.x.lo, sit.x.hi, sit.x.step),
    y: snap(s.y, sit.y.lo, sit.y.hi, sit.y.step),
    marks: (s.marks ?? []).filter((m) => ['max', 'min', 'vary'].includes(m)),
    sweep: snap(s.sweep, 0, 10, 0.1),
  };
}
/** He picks a card of the wall: its cursor and line where its story starts; « À moi » opens the drawing. */
export function pick(s, id) {
  const sit = situationById(id);
  const mode = sit.kind === 'own' ? 'own' : s.mode === 'own' ? 'read' : s.mode;
  return settle({ ...s, sit: sit.id, mode, x: sit.start.x, y: sit.start.y });
}
/** An arrow (or a button of the pad): the cursor ← →, the line ↑ ↓; a handle when he draws; the sweep. */
export function stepOf(s, dir, fine = false) {
  const sit = situationById(s.sit);
  const sign = dir === 'left' || dir === 'down' ? -1 : 1;
  const across = dir === 'left' || dir === 'right';
  if (s.mode === 'sweep') return across ? settle({ ...s, sweep: s.sweep + sign * (fine ? 0.1 : 0.5) }) : s;
  if (s.mode === 'own') {
    if (across) return settle({ ...s, handle: s.handle + sign });
    const own = s.own.map((v, i) => (i === s.handle ? v + sign * (fine ? 0.1 : 0.5) : v));
    return settle({ ...s, own });
  }
  if (across) return settle({ ...s, x: s.x + sign * (fine ? sit.x.step : sit.x.key) });
  return settle({ ...s, y: s.y + sign * (fine ? sit.y.step : sit.y.key) });
}

/**
 * Everything the studio shows for a state: the situation, its curve (and its twin), the readings, their words, the
 * formula line's pieces and the root's attributes for a walk.
 */
export function studioOf(state) {
  const s = settle(state);
  const sit = situationById(s.sit);
  const curve = curveOf(sit, s.own);
  const tableOnly = s.points && s.mode === 'read';
  const img = imageAt(curve, s.x, sit.prec ?? 1, tableOnly);
  const hits = levelHits(curve, s.y, tableOnly);
  const zones = s.mode === 'zone' ? zonesOf(curve, s.y, s.above) : [];
  const twin = s.compare && s.mode !== 'own' && s.mode !== 'sweep' ? twinOf(sit) : null;
  const twinImg = twin ? imageAt(twin, s.x, sit.prec ?? 1) : null;
  const crossings = twin ? crossingsOf(curve, twin) : [];
  const max = s.marks.includes('max') ? extremeOf(curve, true, tableOnly) : null;
  const min = s.marks.includes('min') ? extremeOf(curve, false, tableOnly) : null;
  const vary = s.marks.includes('vary') && !tableOnly ? variationsOf(curve) : null;
  const sweep = sweepOf(s.sweep);
  const words = {
    read: readWords(sit, s.x, img),
    image: imageVocab(sit, s.x, img),
    level: levelWords(sit, s.y, hits),
    levelVocab: levelVocab(sit, s.y, hits, tableOnly),
    zone: s.mode === 'zone' ? zoneWords(sit, s.y, zones, s.above) : null,
    max: max && extremeWords(sit, max, true),
    min: min && extremeWords(sit, min, false),
    vary: vary && variationWords(sit, vary),
    cross: twin ? crossWords(sit, crossings) : null,
    sweep: SHAPES.map((sh, i) => meetWords(sh, sweep[i].ys.length)),
  };
  const tex = {
    expr: sit.kind === 'formula' ? `${sit.fn}(x) = ${sit.tex}` : null,
    image: imageTex(sit, sit.fn, s.x, img),
    twin: twin && twinImg ? imageTex(sit, sit.twin.fn, s.x, twinImg) : null,
    level: levelTex(sit.fn, s.y, hits),
    zone: s.mode === 'zone' ? zoneTex(sit.fn, s.y, zones, s.above) : null,
  };
  const attrs = {
    'data-lab-situation': sit.id,
    'data-lab-mode': s.mode,
    'data-lab-x': String(s.x),
    'data-lab-image': img.known ? `${img.exact ? '' : '~'}${img.y}` : '?',
    'data-lab-y': String(s.y),
    'data-lab-hits': hitsAttr(hits),
    'data-lab-count': String(countOf(hits)),
    'data-lab-compare': twin ? 'on' : 'off',
    'data-lab-crossings': twin ? hitsAttr(crossings) : undefined,
    'data-lab-points': tableOnly ? 'on' : 'off',
    'data-lab-marks': s.marks.join(','),
    'data-lab-zone':
      s.mode === 'zone'
        ? `${s.above ? 'above' : 'below'}:${zones.map((z) => `${grad(z.from)}..${grad(z.to)}`).join(';')}`
        : undefined,
    'data-lab-handle-on': s.mode === 'own' ? String(s.handle) : undefined,
    'data-lab-own': sit.kind === 'own' ? s.own.join(';') : undefined,
    'data-lab-sweep': s.mode === 'sweep' ? String(s.sweep) : undefined,
    'data-lab-meets': s.mode === 'sweep' ? sweep.map((m) => `${m.id}:${m.ys.length}`).join(';') : undefined,
  };
  return {
    s,
    sit,
    curve,
    tableOnly,
    img,
    hits,
    zones,
    twin,
    twinImg,
    crossings,
    max,
    min,
    vary,
    sweep,
    words,
    tex,
    attrs,
  };
}
