/**
 * « L’atelier des séries » — the mathematics and the words of `tools/SeriesAtelier.jsx` (the 3e lesson on the range of a series:
 * the range P1, the mean and the median P2, two series compared P3). Pure: nothing here draws, plays or keeps.
 *   numText / numTex        a number the French way (decimal comma, thousands set apart by a thin no-break space)
 *   rangeOf, meanOf, medianOf, sortedOf, indicatorsOf   the indicators of ONE series (a list of numbers)
 *   expand                  a table of counts (« valeur / effectif ») as the raw list it stands for
 *   compareOf               two series side by side: which one is more regular, which one is above
 *   MYSTERY, mysteryChecks  « Mystère »: five values to find from their indicators — HIS series is checked, never one shown
 *   SITUATIONS              the wall « Dans la vraie vie » (true-looking French everyday data) and « À moi »
 * Values may carry decimals (a tenth at most): every exact calculation is done on whole tenths.
 */
export const NB = '\u00a0'; // before « : », inside « … », between a number and its unit
export const NNB = '\u202f'; // before « ; ! ? », between thousands

const tenths = (v) => Math.round(v * 10);
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const round = (v, d) => Math.round(v * 10 ** d) / 10 ** d;

/** A number as text: « 14 », « 12,5 », « 10 700 » (U+202F between thousands), « −3 ». */
export function numText(v, digits = 3) {
  const r = round(v, digits);
  const [int, dec] = String(Math.abs(r)).split('.');
  const grouped = int.length > 3 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, NNB) : int;
  return `${r < 0 ? '−' : ''}${grouped}${dec ? `,${dec}` : ''}`;
}
/** A number as LaTeX: « 12{,}5 », « 10\,700 ». */
export function numTex(v, digits = 3) {
  const r = round(v, digits);
  const [int, dec] = String(Math.abs(r)).split('.');
  const grouped = int.length > 3 ? int.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : int;
  return `${r < 0 ? '-' : ''}${grouped}${dec ? `{,}${dec}` : ''}`;
}

export const sortedOf = (values) => [...values].sort((a, b) => a - b);
export const sumOf = (values) => values.reduce((t, v) => t + tenths(v), 0) / 10;

/** { min, max, range } — the range is the largest value minus the smallest one. */
export function rangeOf(values) {
  if (!values.length) return { min: 0, max: 0, range: 0 };
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { min, max, range: (tenths(max) - tenths(min)) / 10 };
}

/**
 * The mean, EXACT: the sum divided by the count. { sum, n, num, den (the reduced fraction), value, whole, finite,
 * tex } — `finite`: a decimal that stops (at most three decimals); otherwise `tex` is the fraction and its value to
 * the hundredth (« \frac{297}{7} \approx 42{,}43 »).
 */
export function meanOf(values) {
  const n = values.length;
  if (!n) return { sum: 0, n: 0, num: 0, den: 1, value: 0, whole: true, finite: true, tex: '0' };
  const s10 = values.reduce((t, v) => t + tenths(v), 0);
  const g = gcd(s10, n * 10) || 1;
  const num = s10 / g;
  const den = (n * 10) / g;
  const value = num / den;
  let d = den;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  const finite = d === 1 && Math.abs(round(value, 3) - value) < 1e-9;
  const whole = den === 1;
  const tex = finite ? numTex(value) : `\\frac{${numTex(num)}}{${numTex(den)}} \\approx ${numTex(value, 2)}`;
  return { sum: s10 / 10, n, num, den, value, whole, finite, tex };
}

/**
 * The median: the series RANGED, the value in the middle — for an even count, halfway between the two middle ones.
 * { odd, ranks (1-based: [k] or [k, k + 1]), lo, hi, value }.
 */
export function medianOf(values) {
  const n = values.length;
  if (!n) return { odd: true, ranks: [], lo: 0, hi: 0, value: 0 };
  const s = sortedOf(values);
  if (n % 2 === 1) {
    const k = (n + 1) / 2;
    return { odd: true, ranks: [k], lo: s[k - 1], hi: s[k - 1], value: s[k - 1] };
  }
  const k = n / 2;
  const lo = s[k - 1];
  const hi = s[k];
  return { odd: false, ranks: [k, k + 1], lo, hi, value: (tenths(lo) + tenths(hi)) / 20 };
}

export const indicatorsOf = (values) => ({
  n: values.length,
  sorted: sortedOf(values),
  ...rangeOf(values),
  mean: meanOf(values),
  median: medianOf(values),
});

/** A table of counts as the raw series it stands for: xs [0, 1, 2], counts [2, 0, 3] → [0, 0, 2, 2, 2]. */
export const expand = (xs, counts) =>
  xs.flatMap((x, i) => Array.from({ length: Math.max(0, counts[i] ?? 0) }, () => x));

/** The French rank: « 1re », « 4e ». */
export const rankText = (k) => (k === 1 ? '1re' : `${k}e`);
export const rankTex = (k) => (k === 1 ? '1^{\\text{re}}' : `${k}^{\\text{e}}`);

/** A value on the grid of its situation: snapped to `step`, kept within [lo, hi]. */
export function snapValue(v, { step = 1, lo = -Infinity, hi = Infinity }) {
  const snapped = Math.round(v / step) * step;
  return Math.min(hi, Math.max(lo, round(snapped, 3)));
}

/** Readable ticks for an axis from lo to hi (about five). */
export function axisOf(lo, hi) {
  const span = Math.max(hi - lo, 1e-9);
  const raw = span / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((m) => m >= raw) ?? 10 * p;
  const a = Math.floor(lo / step) * step;
  const b = Math.ceil(hi / step) * step;
  const ticks = [];
  for (let t = a; t <= b + step / 1000; t += step) ticks.push(round(t, 3));
  return { lo: a, hi: b, step, ticks };
}

/**
 * The axis of a raw series: the situation's own frame (fixed: a bar dragged never moves the axis it is dragged on),
 * widened if a typed value goes beyond it.
 */
export function frameOf(sit, values) {
  const lo = Math.min(sit.lo, ...values);
  const hi = Math.max(sit.hi, ...values);
  return lo === sit.lo && hi === sit.hi ? { ...axisOf(lo, hi), lo: sit.lo, hi: sit.hi } : axisOf(lo, hi);
}

// ───────────────────────── two series ─────────────────────────

/**
 * Two series side by side. { a, b (their indicators), regular: 'a' | 'b' | 'same' (the smaller range: its values are
 * closer together), above: 'a' | 'b' | 'same' (the larger mean), medianAbove }.
 */
export function compareOf(va, vb) {
  const a = indicatorsOf(va);
  const b = indicatorsOf(vb);
  const cmp = (x, y, small) => (Math.abs(x - y) < 1e-9 ? 'same' : x < y === small ? 'a' : 'b');
  return {
    a,
    b,
    regular: cmp(a.range, b.range, true),
    above: cmp(a.mean.value, b.mean.value, false),
    medianAbove: cmp(a.median.value, b.median.value, false),
  };
}

const withUnit = (v, sit, digits) => `$${numTex(v, digits)}$${sit.unit ? `${NB}${sit.unit}` : ''}`;
const q = (t) => `«${NB}${t}${NB}»`;

/** The sentences of « Comparer »: which one is more regular, which one is above — with HIS numbers. */
export function compareWords(cmp, sit, nameA, nameB) {
  const nm = { a: nameA, b: nameB };
  const other = { a: 'b', b: 'a' };
  const out = [];
  if (cmp.regular === 'same')
    out.push(
      `Même étendue (${withUnit(cmp.a.range, sit)})${NB}: les deux séries sont aussi dispersées l’une que l’autre.`,
    );
  else {
    const w = cmp.regular;
    out.push(
      `${q(nm[w])} est la plus régulière${NB}: son étendue (${withUnit(cmp[w].range, sit)}) est plus petite que celle de ${q(nm[other[w]])} (${withUnit(cmp[other[w]].range, sit)}).`,
    );
  }
  if (cmp.above === 'same') out.push(`Même moyenne pour les deux${NB}: ${withUnit(cmp.a.mean.value, sit, 2)}.`);
  else {
    const w = cmp.above;
    out.push(
      `En moyenne, ${q(nm[w])} est au-dessus${NB}: ${withUnit(cmp[w].mean.value, sit, 2)} contre ${withUnit(cmp[other[w]].mean.value, sit, 2)}.`,
    );
  }
  return out;
}

// ───────────────────────── what the views say ─────────────────────────

/** One sentence per indicator, with HIS numbers and the situation's words. */
export function meaningOf(focus, ind, sit) {
  const u = (v, d) => withUnit(v, sit, d);
  if (focus === 'range')
    return `Entre la plus petite valeur (${u(ind.min)}) et la plus grande (${u(ind.max)}), il y a ${u(ind.range)} d’écart${NB}: c’est l’étendue. Plus elle est petite, plus la série est régulière.`;
  if (focus === 'mean')
    return `Même total ($${numTex(ind.mean.sum)}$), même effectif ($${ind.n}$)${NB}: si les $${ind.n}$ ${sit.items} avaient ${sit.fem ? 'toutes' : 'tous'} la même valeur, ce serait ${ind.mean.finite ? '' : 'environ '}${u(ind.mean.value, 2)}. Ce qui dépasse la ligne comble ce qui manque.`;
  if (focus === 'median') {
    const m = ind.median;
    if (m.odd)
      return `Rangées, les $${ind.n}$ valeurs ont une valeur au milieu, la ${rankText(m.ranks[0])}${NB}: ${u(m.value)}. Autant de valeurs avant qu’après.`;
    return `$${ind.n}$ valeurs${NB}: pas de valeur au milieu. La médiane est à mi-chemin entre la ${rankText(m.ranks[0])} (${u(m.lo)}) et la ${rankText(m.ranks[1])} (${u(m.hi)})${NB}: ${u(m.value)}.`;
  }
  return `L’étendue mesure l’écart (${u(ind.range)}), la moyenne partage le total (${u(ind.mean.value, 2)}), la médiane coupe la série rangée en deux (${u(ind.median.value)}).`;
}

/** The head of the formula line: the indicator's definition. */
export const HEAD_TEX = {
  range: '\\text{étendue} = \\text{max} - \\text{min}',
  mean: '\\text{moyenne} = \\text{somme} \\div \\text{effectif}',
  median: '\\text{médiane}',
};
/** The calculation with HIS numbers, as LaTeX (what follows the head): « 18 - 9 = 9 », « 98 \div 7 = 14 »… */
export function calcTex(focus, ind) {
  if (focus === 'range') return `${numTex(ind.max)} - ${numTex(ind.min)} = ${numTex(ind.range)}`;
  if (focus === 'mean') return `${numTex(ind.mean.sum)} \\div ${ind.mean.n} = ${ind.mean.tex}`;
  const m = ind.median;
  if (m.odd) return `\\text{la } ${rankTex(m.ranks[0])} \\text{ valeur rangée} = ${numTex(m.value)}`;
  return `\\frac{${numTex(m.lo)} + ${numTex(m.hi)}}{2} = ${numTex(m.value)}`;
}
/** The formula line, as LaTeX, for one focus — the definition, then HIS numbers, then the unit. */
export function formulaTex(focus, ind, sit) {
  const ut = sit.unitTex ? `\\,${sit.unitTex}` : '';
  return `${HEAD_TEX[focus]} = ${calcTex(focus, ind)}${ut}`;
}

// ───────────────────────── « Mystère » ─────────────────────────

/**
 * Five values to find from their indicators. Every riddle has a series of its situation's grid that answers it
 * (`seriesAtelier.test.js` holds one each) — never written here, never shown: the world checks HIS series.
 */
export const MYSTERY = [
  { id: 'notes', ctx: 'marks', line: 'Cinq notes sur 20', mean: 12, median: 13, range: 8, start: 10 },
  { id: 'midi', ctx: 'temps', line: 'Cinq températures de midi', mean: 15, median: 14, range: 10, start: 15 },
  { id: 'trajets', ctx: 'school', line: 'Cinq trajets jusqu’au collège', mean: 20, median: 18, range: 25, start: 20 },
  { id: 'tomates', ctx: 'plants', line: 'Cinq plants de tomate', mean: 40, median: 42, range: 12, start: 40 },
  { id: 'nuits', ctx: 'sleep', line: 'Cinq nuits de sommeil', mean: 8, median: 8.5, range: 3, start: 8 },
  { id: 'matchs', ctx: 'basket', line: 'Cinq matchs d’une équipe', mean: 70, median: 65, range: 30, start: 70 },
];
export const MYSTERY_N = 5;
export const KEYS = ['mean', 'median', 'range'];
export const KEY_NAME = { mean: 'moyenne', median: 'médiane', range: 'étendue' };

/** His series against the riddle: [{ key, target, got, ok, dir ('up': too small, 'down': too large, null) }]. */
export function mysteryChecks(values, riddle) {
  const ind = indicatorsOf(values);
  const got = { mean: ind.mean.value, median: ind.median.value, range: ind.range };
  return KEYS.filter((k) => riddle[k] != null).map((k) => {
    const ok = values.length === MYSTERY_N && Math.abs(got[k] - riddle[k]) < 1e-9;
    return { key: k, target: riddle[k], got: got[k], ok, dir: ok ? null : got[k] < riddle[k] ? 'up' : 'down' };
  });
}
export const solved = (values, riddle) => mysteryChecks(values, riddle).every((c) => c.ok);

/** What the riddle's line says beside a check — the world's answer about HIS number, never a series. */
export function checkWords(c, sit) {
  const name = KEY_NAME[c.key];
  const got = withUnit(c.got, sit, 2);
  if (c.ok) return `Ta ${name} vaut ${got}${NB}: c’est elle.`;
  return `Ta ${name} vaut ${got}${NB}: trop ${c.dir === 'up' ? 'petite' : 'grande'}.`;
}

// ───────────────────────── the wall « Dans la vraie vie » ─────────────────────────

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
/**
 * A situation: `values` (and its `labels`), its grid (`step`) and its frame (`lo`, `hi`: the axis the bars are dragged
 * on; `max` the largest value he may TYPE — the axis then widens), the words (`unit` as text and `unitTex`, `items`
 * its individuals, `who` the name of the series) and its rival for « Comparer ». A TABLE (`xs`, `counts`) is a series
 * given by its counts (« valeur / effectif »): its chart is a bar chart of counts, its range is read along the values.
 */
export const SITUATIONS = [
  {
    id: 'free',
    icon: '✏️',
    name: 'À moi',
    line: 'Ta série, tes valeurs',
    values: [8, 3, 12, 7, 10],
    step: 1,
    lo: 0,
    hi: 20,
    max: 999,
    unit: '',
    unitTex: '',
    items: 'valeurs',
    fem: true,
    who: 'Ma série',
    rival: { who: 'Ma série B', values: [6, 9, 8, 10, 7] },
  },
  {
    id: 'temps',
    icon: '🌡️',
    name: 'Une semaine à Lyon',
    line: 'Températures de midi, en °C',
    values: [14, 17, 12, 9, 15, 18, 13],
    labels: DAYS,
    step: 1,
    lo: 0,
    hi: 25,
    max: 40,
    unit: '°C',
    unitTex: '^\\circ\\text{C}',
    items: 'jours',
    who: 'Lyon',
    skin: 'thermo',
    rival: { who: 'Brest', values: [12, 13, 12, 14, 13, 12, 13] },
  },
  {
    id: 'marks',
    icon: '📝',
    name: 'Le contrôle de maths',
    line: 'Neuf notes sur 20',
    values: [12, 8, 15, 11, 17, 9, 14, 12, 10],
    labels: ['Inès', 'Hugo', 'Léa', 'Noah', 'Jade', 'Tom', 'Lina', 'Adam', 'Zoé'],
    step: 0.5,
    lo: 0,
    hi: 20,
    max: 20,
    unit: '',
    unitTex: '',
    items: 'élèves',
    who: 'Groupe 1',
    rival: { who: 'Groupe 2', values: [6, 19, 11, 13, 18, 7, 15, 10, 9] },
  },
  {
    id: 'school',
    icon: '🚲',
    name: 'Le trajet du matin',
    line: 'Minutes pour venir au collège',
    values: [12, 25, 8, 15, 20, 10, 35, 18],
    labels: ['Sam', 'Maël', 'Emma', 'Yanis', 'Chloé', 'Rayan', 'Lou', 'Nina'],
    step: 1,
    lo: 0,
    hi: 60,
    max: 90,
    unit: 'min',
    unitTex: '\\text{min}',
    items: 'élèves',
    who: '3e A',
    rival: { who: '3e B', values: [15, 18, 14, 20, 16, 17, 19, 13] },
  },
  {
    id: 'plants',
    icon: '🍅',
    name: 'Les plants de tomate',
    line: 'Hauteurs en cm, au potager',
    values: [42, 35, 51, 38, 47, 40, 44],
    labels: ['n°1', 'n°2', 'n°3', 'n°4', 'n°5', 'n°6', 'n°7'],
    step: 1,
    lo: 0,
    hi: 70,
    max: 120,
    unit: 'cm',
    unitTex: '\\text{cm}',
    items: 'plants',
    who: 'Sans engrais',
    skin: 'plant',
    rival: { who: 'Avec engrais', values: [48, 52, 45, 55, 50, 49, 51] },
  },
  {
    id: 'basket',
    icon: '🏀',
    name: 'Deux équipes de basket',
    line: 'Points marqués à chaque match',
    values: [62, 75, 58, 81, 70, 66],
    labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'],
    step: 1,
    lo: 0,
    hi: 100,
    max: 150,
    unit: 'points',
    unitTex: '\\text{ points}',
    items: 'matchs',
    who: 'Les Aigles',
    rival: { who: 'Les Lynx', values: [68, 70, 65, 72, 69, 71] },
  },
  {
    id: 'siblings',
    icon: '👨‍👩‍👧‍👦',
    name: 'Frères et sœurs',
    line: 'Un tableau d’effectifs, en 3e A',
    table: true,
    xs: [0, 1, 2, 3, 4],
    counts: [5, 9, 7, 3, 1],
    cmax: 14,
    head: 'Nombre de frères et sœurs',
    unit: '',
    unitTex: '',
    items: 'élèves',
    who: '3e A',
    rival: { who: '3e B', counts: [3, 6, 8, 5, 2] },
  },
  {
    id: 'steps',
    icon: '👟',
    name: 'Les pas de la semaine',
    line: 'Le podomètre d’un téléphone',
    values: [6200, 9800, 7500, 12300, 5400, 8100, 10700],
    labels: DAYS,
    step: 100,
    lo: 0,
    hi: 15000,
    max: 30000,
    unit: 'pas',
    unitTex: '\\text{ pas}',
    items: 'jours',
    who: 'Semaine de cours',
    rival: { who: 'Semaine de vacances', values: [3200, 14100, 4800, 11500, 2600, 13900, 6000] },
  },
  {
    id: 'sprint',
    icon: '⏱️',
    name: 'Le 100 mètres',
    line: 'Cinq courses chronométrées, en s',
    values: [14.2, 13.8, 15.1, 14.6, 13.9],
    labels: ['C1', 'C2', 'C3', 'C4', 'C5'],
    step: 0.1,
    lo: 12,
    hi: 17,
    max: 25,
    unit: 's',
    unitTex: '\\text{ s}',
    items: 'courses',
    fem: true,
    who: 'Malik',
    rival: { who: 'Sarah', values: [14, 14.9, 13.5, 15.6, 14.1] },
  },
  {
    id: 'sleep',
    icon: '🌙',
    name: 'Les nuits de la semaine',
    line: 'Heures de sommeil',
    values: [8, 7.5, 9, 6.5, 8, 10, 7],
    labels: DAYS,
    step: 0.5,
    lo: 0,
    hi: 12,
    max: 14,
    unit: 'h',
    unitTex: '\\text{ h}',
    items: 'nuits',
    fem: true,
    who: 'En période de cours',
    rival: { who: 'En vacances', values: [9.5, 10, 11, 8, 10.5, 11, 9] },
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
export const MAX_VALUES = 12;
export const MIN_VALUES = 2;

/** The name of the value at place i (its label, or « n° i + 1 » once the labels run out). */
export const labelOf = (sit, i) => sit.labels?.[i] ?? `n°${i + 1}`;
