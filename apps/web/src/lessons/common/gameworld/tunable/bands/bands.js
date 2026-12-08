/**
 * THE SCENE KIND `bands` — PURE (no React, no DOM): a stand of the school fair whose ground is cut in BANDS of the
 * same width (a throwing lawn marked every 5 m, a race timed in slices of 5 s). Every throw falls in its band and adds
 * one CELL to the pile above it: the piles are a histogram — classes of the same width, bars that touch.
 *
 * The axis is the scene's (`axis: { start, step, count, unit }`): `count` classes [start + i·step ; start + (i+1)·step[.
 * A value is written in TENTHS of the unit (124 is 12,4 m). Whatever he announces is played on the bars, and the right
 * number is never said after a miss:
 *   `sort`   `[V]`: one throw. He chooses its band; the throw lands where it lands and adds its cell to the pile.
 *   `read`   `[COUNTS, k]`: the count of ONE class. His number of cells is ticked on that bar: cells are left, or
 *            the bar is ticked before his number is reached.
 *   `group`  `[COUNTS, lo, hi]`: the count of a GROUP of classes (« at least », « less than », « between »): the
 *            same film on the bars of the group.
 *   `share`  `[COUNTS, lo, hi]`: the count of a group AND its frequency in percent.
 *   `build`  `[VALUES]`: a list of raw values. He raises one bar per class; the values then fall in their bands and
 *            the first bar that is not its pile is shown, higher or lower.
 * `checkBands(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';

const KINDS = ['sort', 'read', 'group', 'share', 'build'];
/** The tallest bar. */
export const TOP = 9;
const d = (v) => String(v).replace('.', '{,}');
const T = (s) => `\\text{${s}}`;
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

export const axisOf = (S) => ({ start: 0, step: 5, count: 5, unit: 'm', ...(S?.axis ?? {}) });
/** The bounds of the classes: count + 1 numbers. */
export const boundsOf = (A) => Array.from({ length: A.count + 1 }, (_, i) => A.start + i * A.step);
/** The class of a value (tenths of the unit): the left bound belongs to it, the right one does not. */
export const classOf = (A, v) => Math.floor((v - 10 * A.start) / (10 * A.step));
export const sumOf = (list) => list.reduce((s, v) => s + v, 0);
/** The counts of a list of values, class by class. */
export function countsOf(A, values) {
  const counts = Array(A.count).fill(0);
  for (const v of values) counts[classOf(A, v)] += 1;
  return counts;
}
/** The count of the classes lo … hi. */
export const groupOf = (counts, lo, hi) => sumOf(counts.slice(lo, hi + 1));
/** The classes a question lights: [lo, hi]. */
const litOf = (G, nums) => (G.kind === 'read' ? [nums[1], nums[1]] : [nums[1], nums[2]]);

export function handlesOf(A, G) {
  if (G.kind === 'sort') return ['k'];
  if (G.kind === 'build') return Array.from({ length: A.count }, (_, i) => `b${i}`);
  return G.kind === 'share' ? ['n', 'p'] : ['n'];
}
export const rangeOf = (A, name) =>
  name === 'k' ? [0, A.count - 1] : name === 'p' ? [0, 100] : name[0] === 'b' ? [0, TOP] : [0, A.count * TOP];
/** His band starts unchosen (−1); his numbers at 0. */
export function startHis(A, G) {
  if (G.kind === 'sort') return { k: -1 };
  return Object.fromEntries(handlesOf(A, G).map((h) => [h, 0]));
}
export function setHandle(A, his, name, v) {
  const [lo, hi] = rangeOf(A, name);
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A throw needs his band. */
export const mustChoose = (G, his) => G.kind === 'sort' && his.k < 0;
const heightsOf = (A, his) => Array.from({ length: A.count }, (_, i) => his[`b${i}`]);

/** What a launch plays. `ok`; `why`: the part that does not hold; `values`: what a claim reads. */
export function outcomeOf(A, G, nums, his) {
  if (G.kind === 'sort') {
    const k = classOf(A, nums[0]);
    return { ok: his.k === k, k, values: [his.k] };
  }
  if (G.kind === 'build') {
    const counts = countsOf(A, nums[0]);
    const heights = heightsOf(A, his);
    const off = heights.findIndex((h, i) => h !== counts[i]);
    return {
      ok: off < 0,
      off: off < 0 ? null : off,
      side: off < 0 ? 0 : Math.sign(heights[off] - counts[off]),
      values: heights,
    };
  }
  const [lo, hi] = litOf(G, nums);
  const have = groupOf(nums[0], lo, hi);
  const count = { ok: his.n === have, side: Math.sign(his.n - have), have, lo, hi };
  if (G.kind !== 'share') return { ...count, values: [his.n] };
  const total = sumOf(nums[0]);
  const share = his.p * total === 100 * have;
  return {
    ...count,
    ok: count.ok && share,
    why: count.ok ? (share ? null : 'share') : 'count',
    total,
    values: [his.n, his.p],
  };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { piles: [cells of each class], ball: { v, landed } | null, lit: [lo, hi] | null, ticked: n, bars: [his heights]
 *     | null, flag: class | null, upto: class | null, spare: 0 | 1, hole: 0 | 1 }
 * `upto` (a missed `build`): the classes before it are played, the others are not; `spare`: a value left over
 * above the flagged bar; `hole`: a place left empty at its top.
 * `ticked`: the cells of the lit bars that are ticked, from the first bar up; `flag`: the bar that is not its pile.
 * `pile`: the piles of the throws sorted so far (a `sort` goal).
 */
export function playOf(A, G, nums, his, o, pile = []) {
  const blank = { piles: [], ball: null, lit: null, ticked: 0, bars: null, flag: null, upto: null, spare: 0, hole: 0 };
  const frames = [];
  const push = (f) => frames.push({ ...blank, ...f });
  if (G.kind === 'sort') {
    const before = Array.from({ length: A.count }, (_, i) => pile[i] ?? 0);
    const after = before.map((c, i) => (i === o.k ? Math.min(c + 1, TOP) : c));
    push({ piles: before, ball: { v: nums[0], landed: false }, lit: [his.k, his.k] });
    push({ piles: after, ball: { v: nums[0], landed: true }, lit: [his.k, his.k] });
    return frames;
  }
  if (G.kind === 'build') {
    const values = nums[0];
    const bars = heightsOf(A, his);
    if (o.ok) {
      for (let part = 1; part <= 3; part += 1)
        push({ piles: countsOf(A, values.slice(0, Math.ceil((values.length * part) / 3))), bars });
      push({ piles: countsOf(A, values), bars });
      return frames;
    }
    // a miss: the classes are filled from the left and the check STOPS at the first bar that is not its pile — a
    // place stays empty at its top, or a value is left over above it; the heights he did not find are never shown
    const counts = countsOf(A, values);
    const before = counts.map((c, k) => (k < o.off ? c : 0));
    push({ piles: before, bars, upto: o.off });
    push({
      piles: before.map((c, k) => (k === o.off ? bars[k] - (o.side > 0 ? 1 : 0) : c)),
      bars,
      upto: o.off,
      flag: o.off,
      spare: o.side < 0 ? 1 : 0,
      hole: o.side > 0 ? 1 : 0,
    });
    return frames;
  }
  const lit = [o.lo, o.hi];
  push({ piles: [...nums[0]], lit });
  push({ piles: [...nums[0]], lit, ticked: Math.min(his.n, o.have) });
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(A, G, nums) {
  if (G.kind === 'sort') return { k: classOf(A, nums[0]) };
  if (G.kind === 'build') return Object.fromEntries(countsOf(A, nums[0]).map((c, i) => [`b${i}`, c]));
  const [lo, hi] = litOf(G, nums);
  const have = groupOf(nums[0], lo, hi);
  return G.kind === 'share' ? { n: have, p: (100 * have) / sumOf(nums[0]) } : { n: have };
}

/** A class as it is written: [10 ; 15[ (in a formula). */
export const classTex = (A, k) => `[${boundsOf(A)[k]}\\,;${boundsOf(A)[k + 1]}[`;
/** A value in a formula: tenths, with a decimal comma. */
export const valueTex = (v) => d(v / 10);
/**
 * A group of classes, in words: « de la classe [10 ; 15[ », « en tout », « d’au moins 10 m », « de moins de 15 m »,
 * « d’au moins 5 m et de moins de 15 m ».
 */
export function groupWords(A, lo, hi) {
  const b = boundsOf(A);
  if (lo === hi) return `de la classe $${classTex(A, lo)}$`;
  if (lo === 0 && hi === A.count - 1) return 'en tout';
  if (hi === A.count - 1) return `d’au moins $${b[lo]}$${NB}${A.unit}`;
  if (lo === 0) return `de moins de $${b[hi + 1]}$${NB}${A.unit}`;
  return `d’au moins $${b[lo]}$${NB}${A.unit} et de moins de $${b[hi + 1]}$${NB}${A.unit}`;
}

/** The formula line, on top, with HIS numbers. */
export function askTex(A, G, nums, his) {
  if (G.kind === 'sort')
    return his.k < 0
      ? `${valueTex(nums[0])}${T(` ${A.unit}`)} \\in \\;?`
      : `${valueTex(nums[0])}${T(` ${A.unit}`)} \\in ${classTex(A, his.k)}\\;?`;
  if (G.kind === 'build') return `${T('hauteurs')}\\;:\\quad ${heightsOf(A, his).join(' \\quad ')}`;
  if (G.kind === 'share') return `${T('effectif')} = ${his.n} \\qquad ${T('fréquence')} = ${his.p}\\,\\%`;
  return `${T('effectif')} = ${his.n}\\;?`;
}
const offCount = (o, n) =>
  `${n} ${o.side > 0 ? '>' : '<'} ${T(o.lo === o.hi ? 'les cases de la barre' : 'les cases du groupe')}`;
const sumTex = (counts, o) =>
  o.lo === o.hi ? `${T('effectif')} = ${o.have}` : `${counts.slice(o.lo, o.hi + 1).join(' + ')} = ${o.have}`;
/** The formula line once the launch is played. A miss writes HIS number against the bars, never the answer. */
export function holdTex(A, G, nums, o, his) {
  if (G.kind === 'sort') {
    const b = boundsOf(A);
    const v = valueTex(nums[0]);
    return o.ok ? `${b[his.k]} \\leqslant ${v} < ${b[his.k + 1]}` : `${v} \\notin ${classTex(A, his.k)}`;
  }
  if (G.kind === 'build')
    return o.ok
      ? `${o.values.join(' + ')} = ${sumOf(o.values)}`
      : `${classTex(A, o.off)}\\;:\\quad ${T('ta barre')} \\neq ${T('la pile')}`;
  if (G.kind === 'share') {
    if (o.why === 'count') return offCount(o, his.n);
    if (o.why === 'share') return `${his.p}\\,\\% \\times ${o.total} \\neq ${his.n}`;
    return `\\dfrac{${o.have}}{${o.total}} = ${d(o.have / o.total)} = ${his.p}\\,\\%`;
  }
  return o.ok ? sumTex(nums[0], o) : offCount(o, his.n);
}
/** A row of his table: what he announced. */
export function rowTex(A, G, nums, o, his) {
  if (G.kind === 'sort') return `${valueTex(nums[0])} \\rightarrow ${classTex(A, his.k)}`;
  if (G.kind === 'build') return o.values.join(' \\mid ');
  if (G.kind === 'share') return `${T('effectif')}\\; ${his.n} \\quad ${his.p}\\,\\%`;
  return `${T('effectif')}\\; ${his.n}`;
}

const cells = (n) => `$${n}$ case${n > 1 ? 's' : ''}`;
function countWords(S, A, nums, o, his) {
  const many = S.noun.many;
  if (!o.side) {
    const group = groupWords(A, o.lo, o.hi);
    return o.lo === o.hi
      ? `La barre ${group} monte à $${o.have}$${NB}: $${o.have}$ ${many}.`
      : `$${nums[0].slice(o.lo, o.hi + 1).join(' + ')} = ${o.have}$${NB}: $${o.have}$ ${many} ${group}.`;
  }
  return o.side < 0
    ? `Tu as coché ${cells(his.n)}, et il en reste dans ${o.lo === o.hi ? 'cette barre' : 'ce groupe'}.`
    : `Toutes les cases ${o.lo === o.hi ? 'de cette barre' : 'du groupe'} sont cochées avant d’arriver à $${his.n}$.`;
}
/** What Zéro says of a launch. A miss says what the bars do with HIS number, never the answer. */
export function runWords(S, A, G, nums, o, his) {
  const b = boundsOf(A);
  if (G.kind === 'sort')
    return o.ok
      ? `$${b[his.k]} \\leqslant ${valueTex(nums[0])} < ${b[his.k + 1]}$${NB}: le ${S.noun.one} tombe dans ta bande. Une case de plus sur sa pile.`
      : `Le ${S.noun.one} ne tombe pas dans ta bande. Une bande commence à sa borne de gauche, qui en fait partie, et s’arrête juste avant sa borne de droite.`;
  if (G.kind === 'build')
    return o.ok
      ? `Chaque barre a la hauteur de sa pile${NB}: ton histogramme représente la série. Les barres se touchent, car les classes se suivent sans trou.`
      : `Dans la classe $${classTex(A, o.off)}$, ta barre est ${o.side > 0 ? 'plus haute' : 'plus basse'} que la pile. Recompte ses valeurs${NB}: $${b[o.off]}$ en fait partie, $${b[o.off + 1]}$ n’en fait pas partie.`;
  if (G.kind === 'share') {
    if (o.why === 'count') return countWords(S, A, nums, o, his);
    if (o.why === 'share') {
      const made = (his.p * o.total) / 100;
      return `Ton effectif tient. Mais $${his.p}\\,\\%$ de $${o.total}$ ${S.noun.many}, ${Number.isInteger(made) ? `cela ferait $${made}$` : 'ce ne serait pas un nombre entier'}. La fréquence compare le groupe au total.`;
    }
    return `$${o.have}$ ${S.noun.many} sur $${o.total}$${NB}: $\\dfrac{${o.have}}{${o.total}} = ${d(o.have / o.total)}$, soit $${his.p}\\,\\%$ des ${S.noun.many}.`;
  }
  return countWords(S, A, nums, o, his);
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

/** The claim of a raised histogram of at most four bars: its heights read as the digits of one number. */
export const heightsClaim = (key, expected) => (values) => {
  const fits = (list) => Array.isArray(list) && list.length === expected.length && list.every((v) => whole(v, 0, TOP));
  if (expected.length > 4 || !fits(expected) || !fits(values))
    return { key, claim: { kind: 'poly', terms: [], out: [0, 0, 0] } };
  return {
    key,
    claim: {
      kind: 'poly',
      terms: values.map((v, i) => ({ k: 10 ** i, f: [[0, v]] })),
      out: [0, 0, expected.reduce((t, v, i) => t + v * 10 ** i, 0)],
    },
  };
};

const fail = (why) => {
  throw new Error(`bands: ${why}`);
};
function checkCounts(A, counts, where) {
  if (!Array.isArray(counts) || counts.length !== A.count) fail(`${where}: one count per class (${A.count})`);
  if (!counts.every((c) => whole(c, 0, TOP))) fail(`${where}: a bar holds 0 to ${TOP} cells (${counts})`);
  if (sumOf(counts) < 4) fail(`${where}: a series has four values or more`);
}
export function checkBands(spec) {
  if (!spec?.goals?.length) fail('a stand has goals');
  const S = { host: 'Sami, au lancer de balle', noun: { one: 'lancer', many: 'lancers' }, ...spec, axis: axisOf(spec) };
  const A = S.axis;
  if (!whole(A.count, 3, 6) || !whole(A.step, 1, 100) || !whole(A.start, 0, 1000)) fail('an axis of 3 to 6 classes');
  const inside = (v) => Number.isInteger(v) && classOf(A, v) >= 0 && classOf(A, v) < A.count;
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (G.kind === 'sort') {
        if (n.length !== 1 || !inside(n[0])) fail(`${where}: a throw that lands on the lawn (${n})`);
        return;
      }
      if (G.kind === 'build') {
        if (A.count > 4) fail(`${where}: a histogram he raises has four bars at most`);
        const values = n[0];
        if (n.length !== 1 || !Array.isArray(values) || values.length < 6 || values.length > 16)
          fail(`${where}: a list of 6 to 16 values`);
        if (!values.every(inside)) fail(`${where}: every value falls in a class (${values})`);
        checkCounts(A, countsOf(A, values), where);
        if (String(values) === String([...values].sort((a, b) => a - b))) fail(`${where}: the values are not in order`);
        return;
      }
      checkCounts(A, n[0], where);
      const [lo, hi] = litOf(G, n);
      if (n.length !== (G.kind === 'read' ? 2 : 3) || !whole(lo, 0, A.count - 1) || !whole(hi, lo, A.count - 1))
        fail(`${where}: classes that exist (${n.slice(1)})`);
      if (G.kind !== 'read' && lo === hi) fail(`${where}: a group has two classes or more`);
      if (G.kind === 'share') {
        const have = groupOf(n[0], lo, hi);
        if (have === 0 || have === sumOf(n[0]) || (100 * have) % sumOf(n[0]) !== 0)
          fail(`${where}: a frequency that is a whole number of percent, neither 0 nor 100 (${have}/${sumOf(n[0])})`);
      }
    });
  });
  return S;
}
