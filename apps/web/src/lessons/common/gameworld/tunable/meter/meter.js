/**
 * THE SCENE KIND `meter` — « Le compteur » — ITS PURE PART (no React, tested in `meter.test.js`).
 *
 * A thing that COUNTS as it goes: a taxi's meter (a pick-up charge b, then a euros per kilometre), a kitchen scale
 * (the bowl weighs b, each ladle adds a grams), a walker's pedometer on a trail (a metres a minute), the gauge of a can
 * under a fountain's tap (a centilitres a second). What it displays after x is `a·x + b`: an affine function — a
 * LINEAR one when b = 0 — he lives before he writes it. One LINE (one taxi, one scale) or TWO (two taxis side by side, compared on one graph).
 * A lift in a tower (`lift`) counts its HEIGHT: it may start under the ground (b < 0) and go down (a < 0).
 *
 *   spec = { kind: 'meter', setting: 'taxi' | 'kitchen' | 'trail' | 'fountain' | 'lift', span: 20, host?: 'Le chauffeur',
 *            lines: [{ name: 'f', label: 'le taxi bleu', tint: 'blue', a, b }, …one or two],
 *            goals: [GOAL, …] }
 *   GOAL = { kind, line?: 0, pool?, need?, battery?, once?, secret?, until?, linear?, draw?, intro?, again?,
 *            ask?(nums, T) → sentence, evidence?(nums, T) → claim builder }
 *     try      he chooses x and launches: the meter counts, the ride is written in the table and on the graph.
 *              `need` DIFFERENT x make the goal. Nothing can be missed.
 *     write    he sets a and b of `name(x) = a·x + b`; the launch tests HIS formula against the meter, km after km,
 *              until `until`. `pool: [[a, b], …]` deals another tariff (a poster he reads) for that goal.
 *              `linear`: the meter starts from 0 and he writes ONE number, the coefficient of `name(x) = a·x`.
 *     price    `pool: [[x], …]`: he announces what the meter will display after x; the launch rides x.
 *              `draw`: his announcement is a POINT he places on the graph, and the straight line from the meter's
 *              start (0 ; b) — the origin for a linear one — through it is drawn; the launch shows whether the
 *              meter's point falls on it.
 *     reverse  `pool: [[y], …]`: he announces the x that makes the meter display y; the launch rides HIS x.
 *     meet     two lines: he announces the x where both display the same; the launch rides HIS x on both.
 *              `pool: [[a1, b1, a2, b2], …]` deals other tariffs for that goal.
 *     best     two lines, `pool: [[x], …]`: which one displays less after x — the first, the second, or the same.
 *     signs    `pool: [[a, b], …]` (a and b not 0, of any sign): the line of that tariff is SHOWN on the graph; he
 *              announces where it starts (above 0: b > 0, under 0: b < 0) and which way it goes (up: a > 0, down:
 *              a < 0); the launch runs it `until`.
 *     ratio    `pool: [[a, 0], …]` (a tariff per person, as `write` deals them), `at(nums) → x`: a person SAYS one
 *              pair — the duration x and what the meter shows then, y = a·x. The unknown is the CALCULATION
 *              `a = ☐ ÷ ☐`: he carries the two numbers said (chips `x` and `y`) into the two holes (`in` ÷ `out`, named
 *              as `notate.js › dropIn` names its holes); the launch runs the meter at HIS pace (his quotient) until x,
 *              and shows what that pace gives. `ask(nums)` carries `{x}` and `{y}` where the chips sit in the bubble.
 *     ratio, `pairs: 2`   `pool: [[a, b], …]` (any start b), `at(nums) → [x1, x2]`: a person SAYS two readings —
 *              four chips `x1` `y1` `x2` `y2` (`ask` carries `{x1}` `{y1}` `{x2}` `{y2}`). Stage `a`: he carries them
 *              into « a = (☐ − ☐) ÷ (☐ − ☐) » (holes `n1` `n2` `d1` `d2`); the launch runs the meter at HIS pace from
 *              the first reading to the second and shows what it reads there. Right → stage `b`: he TYPES b, the meter
 *              starts from HIS b at the right pace and shows both readings. A `once` goal asks both in one launch
 *              (stage `both`). A miss says what HIS numbers gave, then deals another pair of readings.
 *     tool     ONE line, its formula SAID (the formula line shows it), `table: [x, …]` the rows of a table GIVEN, `grid` the
 *              graph's graduation of values (the graph is given too, its line drawn), `pool: [[y, case], …]`: a display
 *              y, and how quickly it is found — 1 a row of the table, 2 a graduation of the graph (a whole x whose value
 *              is on a gridline) not in the table, 3 neither: only the calculation. The unknown is THE TOOL: he answers
 *              through one of the three objects — taps a row of the table, drags the reading point along the line
 *              (← → one unit), or TYPES x on the calculation line; ↑ ↓ change the tool. The answer must be right AND
 *              exact: a table without that row, a point between two graduations (« environ ») is a miss that pours
 *              nothing; a wrong row, a wrong point, a wrong calculation is poured. A right answer by a slower tool counts.
 *     once     one launch, on numbers he cannot guess.
 *     secret   the formula is not known yet: the formula line never writes it.
 * A wrong announcement is RUN: the world shows what HIS numbers do, then deals other numbers.
 */
import { frTex } from '../../numberGallery/rules';
import { calcTex, exprTex, meetOf } from '../lock/lock';
import { unguessable } from '../rules';

const NB = ' ';
const NN = ' ';

/**
 * The worlds a meter lives in: their units, what reads the value, how « after x » is said, the words of his handles
 * and how the scene is laid out (`road`: something travels along a ruler; `bench`: something fills on a counter).
 */
export const SETTINGS = {
  taxi: {
    layout: 'road',
    unitX: 'km',
    unitOf: () => 'km',
    unitY: '€',
    reader: 'le compteur',
    host: 'Le chauffeur',
    at: (x) => `Pour $${frTex(x)}$${NB}km`,
    words: { try: 'Un trajet de', launch: 'Rouler', prep: 'Pour', after: 'après', same: 'le même prix' },
    empty: 'Tes trajets s’écriront ici.',
  },
  kitchen: {
    layout: 'bench',
    unitX: 'louches',
    unitOf: (n) => `louche${n > 1 ? 's' : ''}`,
    unitY: 'g',
    reader: 'la balance',
    host: 'Léa',
    at: (x) => `Avec $${frTex(x)}$${NB}louche${x > 1 ? 's' : ''}`,
    words: { try: 'Je verse', launch: 'Verser', prep: 'Avec', after: 'avec', same: 'la même chose' },
    empty: 'Tes pesées s’écriront ici.',
  },
  /** A hike: he WALKS along the trail, his pedometer counts the metres, minute after minute. */
  trail: {
    layout: 'road',
    unitX: 'min',
    unitOf: () => 'min',
    unitY: 'm',
    reader: 'le podomètre',
    host: 'Lina',
    at: (x) => `En $${frTex(x)}$${NB}min`,
    words: {
      try: 'Je marche',
      launch: 'Marcher',
      prep: 'En',
      after: 'en',
      same: 'la même distance',
      // the words of a `ratio` goal: he walks at HIS pace for the duration the walker said
      ratio: { pace: 'À ce pas', go: 'tu parcours', right: 'exactement la distance annoncée' },
    },
    empty: 'Tes marches s’écriront ici.',
  },
  /** A fountain in the park: the tap runs into a can, its gauge counts the centilitres, second after second. */
  fountain: {
    layout: 'bench',
    unitX: 's',
    unitOf: () => 's',
    unitY: 'cL',
    reader: 'la jauge',
    host: 'Lina',
    at: (x) => `En $${frTex(x)}$${NB}s`,
    words: { try: 'J’ouvre le robinet', launch: 'Remplir', prep: 'En', after: 'en', same: 'la même chose' },
    empty: 'Tes remplissages s’écriront ici.',
  },
  /** A lift in a tower: its altimeter counts the metres above the ground (under it: negative), second after second. */
  lift: {
    layout: 'tower',
    unitX: 's',
    unitOf: () => 's',
    unitY: 'm',
    reader: 'l’altimètre',
    host: 'Le gardien',
    at: (x) => `Au bout de $${frTex(x)}$${NB}s`,
    words: {
      try: 'Je laisse monter',
      launch: 'Démarrer',
      prep: 'Au bout de',
      after: 'au bout de',
      same: 'la même hauteur',
      // the words of a two-pair `ratio` goal: the cabin runs at HIS pace between the two readings, then from HIS start
      ratio: {
        pace: 'À ce rythme',
        go: 'l’altimètre passe',
        right: 'exactement la seconde mesure',
        start: 'En partant de',
        shows: 'l’altimètre affiche',
        both: 'exactement les deux mesures',
      },
      // the two announcements of a `signs` goal: where it starts (b), which way it goes (a)
      signs: {
        start: 'Elle part',
        over: 'au-dessus du sol',
        under: 'sous le sol',
        way: 'et elle',
        up: 'monte',
        down: 'descend',
      },
    },
    empty: 'Tes trajets s’écriront ici.',
  },
};

/** What he can set: a, b of a formula, a value he announces. */
const LIMIT = { a: 99, b: 999, y: 9999 };

/** What a line `[a, b]` displays after x. */
export const priceOf = ([a, b], x) => a * x + b;

/** His handles, per kind of goal. `pick`: 0 nothing chosen yet, 1 the first line, 2 the second, 3 « the same ». */
export const HANDLES = {
  try: ['x'],
  write: ['a', 'b'],
  price: ['y'],
  reverse: ['x'],
  meet: ['x'],
  best: ['pick'],
  signs: ['sb', 'sa'],
  ratio: ['in', 'out'],
  tool: ['tool'],
};

// ───────────────────────── a `tool` goal: the table, the graph or the calculation ─────────────────────────
/** The x a display y asks for on the line t (not always whole: `checkMeter` refuses such a question). */
export const askedX = ([a, b], y) => (y - b) / a;
/** The graph tells a value EXACTLY only where its line crosses a graduation: a whole x whose value is on a gridline. */
export const onGrid = (t, x, grid) => Number.isInteger(x) && priceOf(t, x) % grid === 0;
/** The quickest tool that holds the answer of y exactly: 1 the table, 2 the graph, 3 only the calculation. */
export function caseOf(t, y, { table, grid }) {
  const x = askedX(t, y);
  if (table.includes(x)) return 1;
  return onGrid(t, x, grid) ? 2 : 3;
}
/** Whether his tool has an answer to launch: a row tapped, the point (always somewhere), a number typed. */
export const toolReady = (his) =>
  his.tool === 1 ? his.row != null : his.tool === 2 ? his.pt != null : his.tool === 3 ? his.calc != null : false;
/** His answer through the tool in hand, as the formula line writes it. */
function answerTex(t, his, grid) {
  if (his.tool === 1) return `x = ${his.row == null ? '{?}' : frTex(his.row)} \\;(\\text{tableau})`;
  if (his.tool === 2) return `x ${onGrid(t, his.pt, grid) ? '=' : '\\approx'} ${frTex(his.pt)} \\;(\\text{graphique})`;
  if (his.tool === 3) return `x = ${his.calc == null ? '{?}' : frTex(his.calc)} \\;(\\text{calcul})`;
  return 'x = {?}';
}
/**
 * A `tool` launch. The table: no row shows y → nothing is poured (`norow`); else HIS row is poured. The graph: a point
 * between two graduations gives only « environ » → nothing is poured (`approx`: his reading); on a graduation HIS
 * point is poured. The calculation: HIS number is poured. `answer` the x he gave (null when the tool gave none).
 */
function toolOutcome(t, y, his, { table = [], grid = 1 } = {}) {
  const pour = (x) => ({ ok: Math.abs(priceOf(t, x) - y) < 1e-9, x, ys: [priceOf(t, x)], tool: his.tool, answer: x });
  const still = { ok: false, x: 0, ys: [priceOf(t, 0)], tool: his.tool, answer: null, still: true };
  if (his.tool === 1) return table.some((x) => priceOf(t, x) === y) ? pour(his.row) : { ...still, norow: true };
  if (his.tool === 2) return onGrid(t, his.pt, grid) ? pour(his.pt) : { ...still, approx: his.pt };
  return pour(his.calc);
}

/** A sign as he announces it: 1 above zero, 2 under zero (0: not announced yet). */
export const signOf = (v) => (v > 0 ? 1 : 2);

/** The four holes of a two-pair `ratio` line « a = (n1 − n2) ÷ (d1 − d2) ». */
export const TWO = ['n1', 'n2', 'd1', 'd2'];
/** A `ratio` goal on TWO readings (a meter that need not start from 0). */
export const isTwo = (G) => G?.kind === 'ratio' && G.pairs === 2;
/** The stage a goal opens on: a two-pair `ratio` asks a first (`a`), then b (`b`); in one launch both (`both`). */
export const stageOf = (G) => (isTwo(G) ? (G.once ? 'both' : 'a') : null);

/** The handles of a goal (a `linear` formula has ONE number to write: its coefficient). */
export function handlesOf(G, stage = stageOf(G)) {
  if (isTwo(G)) return stage === 'b' ? ['b'] : stage === 'both' ? [...TWO, 'b'] : TWO;
  return G?.kind === 'write' && G.linear ? ['a'] : (HANDLES[G?.kind] ?? []);
}

export const limitsOf = (span) => ({
  x: span,
  a: LIMIT.a,
  b: LIMIT.b,
  y: LIMIT.y,
  pick: 3,
  sa: 2,
  sb: 2,
  tool: 3,
  pt: span,
  calc: LIMIT.a,
});

/** His handles when a goal opens: nothing announced (a first ride of 1, a formula « x »; no tool, the point at 0). */
export function startHis(kind, G = null) {
  if (kind === 'try') return { x: 1 };
  if (kind === 'tool') return { tool: 0, row: null, pt: 0, calc: null };
  if (kind === 'write') return { a: 1, b: 0 };
  if (isTwo(G)) return { n1: null, n2: null, d1: null, d2: null, b: null };
  if (kind === 'ratio') return { in: null, out: null };
  return Object.fromEntries(HANDLES[kind].map((h) => [h, 0]));
}

/** One handle changed, kept inside its limits. */
export function setHandle(his, name, v, limits) {
  if (!(name in his)) return his;
  const n = Math.max(0, Math.min(limits[name], Math.round(v ?? 0)));
  return n === his[name] ? his : { ...his, [name]: n };
}

/** The tariffs `[[a, b], …]` in play in a goal: the spec's lines, or the ones the goal's pool deals. */
export function tariffsOf(spec, G, nums) {
  const base = spec.lines.map((l) => [l.a, l.b]);
  if ((G.kind === 'write' || G.kind === 'signs' || G.kind === 'ratio') && G.pool)
    base[G.line ?? 0] = [nums[0], nums[1]];
  if (G.kind === 'meet' && G.pool) return [nums.slice(0, 2), nums.slice(2, 4)];
  return base;
}

/** Which line displays less after x: 1 the first, 2 the second, 3 the same. */
export const bestOf = (T, x) => {
  const d = priceOf(T[0], x) - priceOf(T[1], x);
  return d < 0 ? 1 : d > 0 ? 2 : 3;
};

// ───────────────────────── a `ratio` goal: the quotient of the numbers a person said ─────────────────────────
/**
 * The pairs a person SAYS in a `ratio` goal: `[[x, y]]`, x the duration of `G.at(nums)`, y what the meter shows then;
 * two pairs `[[x1, y1], [x2, y2]]` when `G.pairs` is 2 (`G.at(nums)` then gives `[x1, x2]`).
 */
export const saidOf = (G, T, nums, line = 0) => {
  const xs = isTwo(G) ? G.at(nums) : [G.at(nums)];
  return xs.map((x) => [x, priceOf(T[line], x)]);
};
/** Where each chip's number sits in the flat list said: `[x, y]` (one pair) or `[x1, y1, x2, y2]` (two pairs). */
const SLOT = { x: 0, y: 1, x1: 0, y1: 1, x2: 2, y2: 3 };
/** The value of a chip of the numbers said, or null for an empty hole. */
export const chipOf = (said, c) => (c in SLOT ? said[SLOT[c]] : null);
/** A chip laid into a hole of his line; a chip already in another hole comes out of it, the two holes swap. */
export function layIn(his, hole, chip) {
  const next = { ...his, [hole]: chip };
  if (chip)
    Object.keys(his).forEach((h) => {
      if (h !== hole && his[h] === chip) next[h] = his[hole];
    });
  return next;
}
/** A two-pair line: its numerator and denominator (`n1 − n2`, `d1 − d2`), or null while a hole is empty. */
function partsOf(his, said) {
  const v = TWO.map((h) => chipOf(said, his[h]));
  if (v.some((n) => n == null)) return null;
  const den = v[2] - v[3];
  return den === 0 ? null : { num: v[0] - v[1], den };
}
/** The quotient HIS holes give (`in` ÷ `out`, or `(n1 − n2) ÷ (d1 − d2)`), or null while a hole is empty. */
export function quotientOf(his, said) {
  if ('n1' in his) {
    const p = partsOf(his, said);
    return p && p.num / p.den;
  }
  const p = chipOf(said, his.in);
  const q = chipOf(said, his.out);
  return p == null || q == null ? null : p / q;
}
/** What HIS pace gives after x units: `in` × x ÷ `out` (computed in that order: 6 × 6 ÷ 480 is 0,075 exactly). */
export function pacedOf(his, said, x) {
  const p = chipOf(said, his.in);
  const q = chipOf(said, his.out);
  return p == null || q == null ? null : (p * x) / q;
}
/** A number shown with four decimals at most: `{ v, exact }` — `exact` false when the rounding changed it. */
export const fourOf = (v) => {
  const r = Math.round(v * 1e4) / 1e4;
  return { v: r, exact: Math.abs(r - v) < 1e-12 };
};
/** « = 80 » or « ≈ 0,0143 » in TeX. */
export const eqTex = (v) => {
  const f = fourOf(v);
  return `${f.exact ? '=' : '\\approx'} ${frTex(f.v)}`;
};
/** His line « a = ☐ ÷ ☐ » (or « a = (☐ − ☐) ÷ (☐ − ☐) ») in TeX, its holes `\\square` or the numbers he laid, its
 * quotient once all are full. */
export function ratioTex(his, said) {
  const hole = (c) => (c ? frTex(chipOf(said, c)) : '\\square');
  const q = quotientOf(his, said);
  const line =
    'n1' in his
      ? `(${hole(his.n1)} - ${hole(his.n2)}) \\div (${hole(his.d1)} - ${hole(his.d2)})`
      : `${hole(his.in)} \\div ${hole(his.out)}`;
  return `a = ${line}${q == null ? '' : ` ${eqTex(q)}`}`;
}
/** A number in a product: in brackets when it is negative. */
const sgTex = (v) => (v < 0 ? `(${frTex(v)})` : frTex(v));
/** His b as he typed it, or a hole. */
const bTex = (b) => (b == null ? '\\square' : frTex(b));
/** Whether a two-pair line is ready to launch at its stage. */
export function readyTwo(his, stage) {
  const holes = TWO.every((h) => his[h]);
  const b = his.b != null;
  return stage === 'a' ? holes : stage === 'b' ? b : holes && b;
}

/**
 * A two-pair `ratio` launch. Stage `a`: the meter is at the first reading and runs at HIS pace to the second
 * (`from` x1, `base` y1 − q·x1). Stage `b` / `both`: the meter starts from HIS b at HIS pace (`from` 0, `base` b).
 * What it shows at x is `base + q·x` (computed as `num·x ÷ den` so that 6 ÷ 2 × 3 stays exact).
 */
function twoOutcome(T, his, { line, said, stage }) {
  const [x1, y1, x2] = said;
  const [a, b] = T[line];
  const q = quotientOf(his, said);
  const p = partsOf(his, said);
  const ys = T.map((t) => priceOf(t, x2));
  if (stage === 'a') {
    ys[line] = y1 + (p.num * (x2 - x1)) / p.den;
    return { ok: q === a, x: x2, from: x1, base: y1 - q * x1, ys, q };
  }
  ys[line] = (p.num * x2) / p.den + his.b;
  const at1 = (p.num * x1) / p.den + his.b;
  return { ok: q === a && his.b === b, x: x2, from: 0, base: his.b, ys, q, at1 };
}

/**
 * THE LAUNCH: what the world does with HIS numbers.
 *   → { ok, x, ys, part? }   `x` what is ridden, `ys` what each line displays there;
 *                            `part` (a `write` that differs): { x, his, real } where HIS formula leaves the meter
 *                            (`linear`: at the END of the test, never after one unit — that would say the answer);
 *                            `q` (a `ratio`): HIS quotient — the meter runs at that pace until the x said, `ys` what
 *                            it shows there.
 */
export function outcomeOf(
  kind,
  T,
  nums,
  his,
  { line = 0, until = 4, linear = false, said = null, stage = null, table, grid } = {},
) {
  const at = (x) => T.map((t) => priceOf(t, x));
  if (kind === 'try') return { ok: true, x: his.x, ys: at(his.x) };
  if (kind === 'tool') return toolOutcome(T[line], nums[0], his, { table, grid });
  if (kind === 'ratio' && stage) return twoOutcome(T, his, { line, said, stage });
  if (kind === 'ratio') {
    const [x] = said;
    const q = quotientOf(his, said);
    const ys = at(x).map((y, i) => (i === line ? pacedOf(his, said, x) : y));
    return { ok: q === T[line][0], x, ys, q };
  }
  if (kind === 'write') {
    for (let x = 0; x <= until; x += 1) {
      const mine = priceOf([his.a, his.b], x);
      const real = priceOf(T[line], x);
      if (mine === real) continue;
      // a linear formula leaves its meter after ONE unit, where the meter shows the coefficient itself: the test goes
      // on to its end, and the two values compared there do not tell the right number
      const far = linear ? until : x;
      return {
        ok: false,
        x: far,
        ys: at(far),
        part: { x: far, his: priceOf([his.a, his.b], far), real: priceOf(T[line], far) },
      };
    }
    return { ok: true, x: until, ys: at(until), part: null };
  }
  if (kind === 'price') return { ok: his.y === priceOf(T[line], nums[0]), x: nums[0], ys: at(nums[0]) };
  if (kind === 'reverse') return { ok: priceOf(T[line], his.x) === nums[0], x: his.x, ys: at(his.x) };
  if (kind === 'meet') {
    const ys = at(his.x);
    return { ok: ys[0] === ys[1], x: his.x, ys };
  }
  if (kind === 'signs') {
    const [a, b] = T[line];
    return { ok: his.sa === signOf(a) && his.sb === signOf(b), x: until, ys: at(until) };
  }
  return { ok: his.pick === bestOf(T, nums[0]), x: nums[0], ys: at(nums[0]) };
}

/** « Démo ▸ »: the handles that win the goal (`tried`: the x already ridden in a `try` goal). */
export function winOf(kind, T, nums, { line = 0, tried = [], span = 20, stage = null, table = [], grid = 1 } = {}) {
  const [a, b] = T[line];
  if (kind === 'tool') {
    // the quickest tool that holds the answer exactly
    const x = askedX(T[line], nums[0]);
    const c = caseOf(T[line], nums[0], { table, grid });
    return { tool: c, row: c === 1 ? x : null, pt: c === 2 ? x : 0, calc: c === 3 ? x : null };
  }
  if (kind === 'ratio' && stage) return { n1: 'y2', n2: 'y1', d1: 'x2', d2: 'x1', b: stage === 'a' ? null : b };
  if (kind === 'try') {
    for (let x = 1; x <= span; x += 1) if (!tried.includes(x)) return { x };
    return { x: 0 };
  }
  if (kind === 'write') return { a, b };
  if (kind === 'ratio') return { in: 'y', out: 'x' };
  if (kind === 'price') return { y: priceOf(T[line], nums[0]) };
  if (kind === 'reverse') return { x: (nums[0] - b) / a };
  if (kind === 'meet') return { x: meetOf([...T[0], ...T[1]]) };
  if (kind === 'signs') return { sa: signOf(a), sb: signOf(b) };
  return { pick: bestOf(T, nums[0]) };
}

/** The formula line WHILE HE SETS his handles: asked, never answered. `names` the lines' letters. */
export function askTex(
  kind,
  T,
  nums,
  his,
  { line = 0, names = ['f', 'g'], secret = false, said = null, stage = null, grid = 1 } = {},
) {
  const n = names[line];
  const known = (i) => `${names[i]}(x) = ${exprTex(T[i])}`;
  // the formula is said; the question; his answer through the tool in hand
  if (kind === 'tool')
    // (no tool yet: « x = ? », one question mark)
    return `${known(line)} \\qquad ${n}(x) = ${frTex(nums[0])} \\quad ${answerTex(T[line], his, grid)}${his.tool ? `${NN}?` : ''}`;
  if (kind === 'ratio' && stage) {
    const read = `${n}(${frTex(said[0])}) = ${frTex(said[1])} \\quad ${n}(${frTex(said[2])}) = ${frTex(said[3])}`;
    if (stage === 'b') {
      const q = quotientOf(his, said);
      return `${read} \\qquad ${n}(x) = ${q === 1 ? '' : frTex(q)}x + ${bTex(his.b)}${NN}?`;
    }
    const b = stage === 'both' ? ` \\quad b = ${bTex(his.b)}` : '';
    return `${read} \\qquad ${ratioTex(his, said)}${b}${NN}?`;
  }
  if (kind === 'ratio') return `${n}(${frTex(said[0])}) = ${frTex(said[1])} \\qquad ${ratioTex(his, said)}${NN}?`;
  if (kind === 'try') return T.map((_, i) => `${names[i]}(${frTex(his.x)}) = {?}`).join(' \\qquad ');
  if (kind === 'write') return `${n}(x) = ${exprTex([his.a, his.b])}${NN}?`;
  if (kind === 'price') {
    const mine = `${n}(${frTex(nums[0])}) = ${frTex(his.y)}${NN}?`;
    return secret ? mine : `${known(line)} \\qquad ${mine}`;
  }
  if (kind === 'reverse') {
    // a formula he has not written stays secret; a formula SAID is shown, then the equation it gives
    const ask = (left) => `${left} = ${frTex(nums[0])} \\quad \\text{pour } x = ${frTex(his.x)}${NN}?`;
    return secret ? ask(`${n}(x)`) : `${known(line)} \\qquad ${ask(exprTex(T[line]))}`;
  }
  if (kind === 'meet') {
    const eq = secret ? `${names[0]}(x) = ${names[1]}(x)` : `${exprTex(T[0])} = ${exprTex(T[1])}`;
    return `${eq} \\quad \\text{pour } x = ${frTex(his.x)}${NN}?`;
  }
  if (kind === 'signs') {
    const said = (v) => (v === 1 ? '> 0' : v === 2 ? '< 0' : '\\;{?}\\; 0');
    return `${n}(x) = ax + b \\qquad a ${said(his.sa)} \\qquad b ${said(his.sb)}`;
  }
  const x = frTex(nums[0]);
  return secret ? `${names[0]}(${x}) \\;{?}\\; ${names[1]}(${x})` : `${known(0)} \\qquad ${known(1)} \\qquad x = ${x}`;
}

/** The formula line at the hold of a launch: what the meter displayed, computed when the formula is known. */
export function holdTex(kind, T, o, { line = 0, names = ['f', 'g'], secret = false, said = null, stage = null } = {}) {
  const one = (i) =>
    secret || kind === 'try'
      ? `${names[i]}(${frTex(o.x)}) = ${frTex(o.ys[i])}`
      : `${names[i]}(${frTex(o.x)}) = ${calcTex(T[i], o.x)}`;
  if (kind === 'write' || kind === 'signs') return null;
  // a tool that gave no answer pours nothing: the formula line keeps his question
  if (kind === 'tool') return o.still ? null : one(line);
  if (kind === 'ratio' && stage) {
    const q = fourOf(o.q);
    const y = (v) => {
      const f = fourOf(v);
      return `${q.exact && f.exact ? '=' : '\\approx'} ${frTex(f.v)}`;
    };
    // stage a: from the first reading, his pace times the seconds between the two
    if (stage === 'a') return `${frTex(said[1])} + ${sgTex(q.v)} \\times ${frTex(said[2] - said[0])} ${y(o.ys[line])}`;
    const at = (x, v) => `${names[line]}(${frTex(x)}) = ${sgTex(q.v)} \\times ${frTex(x)} + ${sgTex(o.base)} ${y(v)}`;
    return `${at(said[0], o.at1)} \\qquad ${at(said[2], o.ys[line])}`;
  }
  if (kind === 'ratio') {
    // his pace times the duration: what the meter showed (« ≈ » when his quotient is not a short decimal)
    const q = fourOf(o.q);
    const y = fourOf(o.ys[line]);
    return `${frTex(q.v)} \\times ${frTex(o.x)} ${q.exact && y.exact ? '=' : '\\approx'} ${frTex(y.v)}`;
  }
  if (kind === 'price' || kind === 'reverse') return one(line);
  return T.map((_, i) => one(i)).join(' \\qquad ');
}

/** What Zéro says after a launch — only what the meter shows with HIS numbers. `S` the checked spec. */
export function runWords(kind, T, nums, his, S, opts = {}) {
  const o = outcomeOf(kind, T, nums, his, opts);
  const W = SETTINGS[S.setting];
  const val = (v) => `$${frTex(v)}$${NB}${W.unitY}`;
  const Reader = W.reader[0].toUpperCase() + W.reader.slice(1);
  const label = (i) => S.lines[i].label;
  const both = () => `${W.at(o.x)}${NB}: ${val(o.ys[0])} pour ${label(0)}, ${val(o.ys[1])} pour ${label(1)}.`;
  const line = opts.line ?? 0;
  if (kind === 'try') return T.length > 1 ? both() : `${W.at(o.x)}, ${W.reader} affiche ${val(o.ys[0])}.`;
  if (kind === 'write') {
    return o.ok
      ? `Ta formule donne partout ce qu’affiche ${W.reader}${NB}: c’est la bonne${NN}!`
      : `${W.at(o.part.x)}, ${W.reader} affiche ${val(o.part.real)}${NN}; ta formule donne ${val(o.part.his)}.`;
  }
  if (kind === 'tool') return toolWords(o, W, nums[0]);
  if (kind === 'ratio' && opts.stage) return twoWords(o, W, opts.said, line, opts.stage);
  if (kind === 'ratio') {
    const R = W.words.ratio;
    const y = fourOf(o.ys[line]);
    const went = `${R.pace}, ${W.words.after} $${frTex(o.x)}$${NB}${W.unitOf(o.x)}, ${R.go}`;
    return o.ok
      ? `${went} ${val(y.v)}${NB}: ${R.right}${NN}!`
      : `${went} ${y.exact ? '' : 'environ '}${val(y.v)}, pas ${val(opts.said[1])}.`;
  }
  if (kind === 'price') {
    return o.ok
      ? `${Reader} affiche ${val(o.ys[line])}${NB}: exactement ce que tu annonçais${NN}!`
      : `${Reader} affiche ${val(o.ys[line])}${NN}; tu annonçais ${val(his.y)}.`;
  }
  if (kind === 'reverse') {
    return o.ok
      ? `${W.at(o.x)}, ${W.reader} affiche ${val(o.ys[line])}${NB}: exactement ce qu’il fallait${NN}!`
      : `${W.at(o.x)}, ${W.reader} affiche ${val(o.ys[line])}${NB}: ce n’est pas ${val(nums[0])}.`;
  }
  if (kind === 'meet') {
    return o.ok
      ? `${W.at(o.x)}${NB}: ${val(o.ys[0])} des deux côtés. C’est ici que les deux se rejoignent${NN}!`
      : `${both()} Ce n’est pas la même chose.`;
  }
  if (kind === 'signs') {
    const [a, b] = T[line];
    return o.ok
      ? `La cabine part de ${val(b)} et elle ${a > 0 ? 'monte' : 'descend'}${NB}: exactement ce que tu annonçais${NN}!`
      : `Regarde la cabine${NB}: elle ne fait pas ce que tu annonçais.`;
  }
  return `${both()} ${o.ok ? `Tu avais vu juste${NN}!` : 'Ce n’est pas ce que tu annonçais.'}`;
}

/**
 * What Zéro says after a `tool` launch: what HIS tool gave — a table without that row, a reading between two
 * graduations, or what the scale shows with HIS number of units. Never the right x, never which tool was right.
 */
function toolWords(o, W, y) {
  const val = (v) => `$${frTex(v)}$${NB}${W.unitY}`;
  const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  if (o.norow) return `Ton tableau n’a pas de ligne pour ${val(y)}.`;
  if (o.approx != null)
    return `Sur le graphique, ton point est entre deux graduations${NB}: tu lis environ $${frTex(o.approx)}$${NB}${W.unitOf(o.approx)}, pas une valeur exacte.`;
  const reads = `${W.at(o.x)}, ${W.reader} affiche ${val(o.ys[0])}`;
  if (o.ok) {
    const by = { 1: 'Ton tableau le disait', 2: 'Ton point est sur une graduation', 3: 'Ton calcul tombe juste' }[
      o.tool
    ];
    return `${by}${NB}: ${low(reads)}${NN}!`;
  }
  if (o.tool === 2)
    return `Sur le graphique, tu lis $${frTex(o.x)}$${NB}${W.unitOf(o.x)}${NB}: ${low(reads)}, pas ${val(y)}.`;
  return `${reads}, pas ${val(y)}.`;
}

/** What Zéro says after a two-pair `ratio` launch: what the meter showed with HIS numbers — never the right a or b. */
function twoWords(o, W, said, line, stage) {
  const R = W.words.ratio;
  const [x1, y1, x2, y2] = said;
  const val = (v) => {
    const f = fourOf(v);
    return `${f.exact ? '' : 'environ '}$${frTex(f.v)}$${NB}${W.unitY}`;
  };
  const sec = (x) => `$${frTex(x)}$${NB}${W.unitOf(x)}`;
  if (stage === 'a') {
    const went = `${R.pace}, de ${sec(x1)} à ${sec(x2)}, ${R.go} de ${val(y1)} à ${val(o.ys[line])}`;
    return o.ok ? `${went}${NB}: ${R.right}${NN}!` : `${went}, pas ${val(y2)}.`;
  }
  const from = `${R.start} ${val(o.base)}`;
  if (o.ok)
    return `${from}, ${R.shows} ${val(y1)} ${W.words.after} ${sec(x1)} et ${val(y2)} ${W.words.after} ${sec(x2)}${NB}: ${R.both}${NN}!`;
  const one = `${from}, ${W.words.after} ${sec(x1)}, ${R.shows} ${val(o.at1)}, pas ${val(y1)}`;
  return stage === 'b'
    ? `${one}.`
    : `${R.pace}, ${one.charAt(0).toLowerCase()}${one.slice(1)}${NN}; ${W.words.after} ${sec(x2)}, ${val(o.ys[line])}, pas ${val(y2)}.`;
}

/** The top of the graph's value axis: a round number, a multiple of 4 (four graduations), over every value of the span. */
export function topOf(T, span) {
  const max = Math.max(1, ...T.map((t) => priceOf(t, span)), ...T.map((t) => priceOf(t, 0)));
  const step = 10 ** Math.floor(Math.log10(max));
  const k = [1, 2, 4, 6, 8, 10].find((m) => m * step >= max);
  return k * step;
}

/**
 * The graph's value axis: `{ lo, top, ticks }`. Nothing under 0: from 0 to `topOf`, four graduations. A line that goes
 * under 0 (a lift under the ground): round steps on both sides of 0, five at most, 0 among them.
 */
export function rangeOf(T, span) {
  const vs = T.flatMap((t) => [priceOf(t, 0), priceOf(t, span)]);
  const min = Math.min(0, ...vs);
  if (min >= 0) {
    const top = topOf(T, span);
    return { lo: 0, top, ticks: [1, 2, 3, 4].map((q) => (top * q) / 4) };
  }
  const max = Math.max(0, ...vs);
  const steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
  const step = steps.find((v) => Math.ceil(max / v) + Math.ceil(-min / v) <= 5) ?? steps.at(-1);
  const lo = -Math.max(1, Math.ceil(-min / step)) * step;
  const top = Math.max(1, Math.ceil(max / step)) * step;
  const ticks = [];
  for (let v = lo; v <= top; v += step) ticks.push(v);
  return { lo, top, ticks };
}

/**
 * The heights a TOWER shows for a line's range: the line's own, with enough above the ground (half as much again as
 * what is under it) for the street to stay on screen. `marks`: the ruler's graduations.
 */
export function towerOf({ lo, top, ticks }) {
  const step = ticks.length > 1 ? ticks[1] - ticks[0] : top;
  const high = Math.max(top, Math.ceil((-lo * 1.5) / step) * step);
  const marks = [];
  for (let v = lo; v <= high; v += step) marks.push(v);
  return { lo, top: high, marks };
}

/** The rides he has made, kept in order of x (one row per x, the last 7). */
export function addRow(rows, x, ys) {
  const next = [...rows.filter((r) => r.x !== x), { x, ys: [...ys] }].sort((p, q) => p.x - q.x);
  return next.length > 7 ? next.slice(next.length - 7) : next;
}

export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`meter: ${why}`);
};
const ints = (n, size) => Array.isArray(n) && n.length === size && n.every((v) => Number.isInteger(v) && v >= 0);

/** A `ratio` goal: a pair said whose quotient is the coefficient, exact, and that tells which way to divide. THROWS. */
function checkRatio(S, G, g, W, span) {
  const line = G.line ?? 0;
  if (!W.words.ratio) fail(`goal ${g}: « ratio » is said in a setting that has the words for it`);
  if (!Array.isArray(G.pool) || !G.pool.length) fail(`goal ${g}: a « ratio » goal deals its pairs from a pool`);
  if (typeof G.at !== 'function') fail(`goal ${g}: a « ratio » goal says the x of its pair (at)`);
  if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
  G.pool.forEach((n) => {
    if (!Array.isArray(n) || n.length !== 2) fail(`goal ${g}: a tariff (${n})`);
    const T = tariffsOf(S, G, n);
    // ONE pair: its quotient is the coefficient only on a meter that starts from 0
    if (T[line][1] !== 0) fail(`goal ${g}: one pair gives the coefficient of a meter that starts from 0 (${n})`);
    const [[x, y]] = saidOf(G, T, n, line);
    if (!Number.isInteger(x) || x < 1 || x > span) fail(`goal ${g}: the x said is on the span (${n} → ${x})`);
    if (!Number.isInteger(y) || y % x !== 0) fail(`goal ${g}: the quotient of the pair is exact (${y} ÷ ${x})`);
    if (x === y) fail(`goal ${g}: a pair whose two numbers differ — inverted, it would give the same (${x}, ${y})`);
    if (!ints(n, 2) || n[0] < 1 || n[0] > LIMIT.a) fail(`goal ${g}: a tariff (${n})`);
    if (G.ask) {
      const words = G.ask(n, T);
      if (!words.includes('{x}') || !words.includes('{y}')) fail(`goal ${g}: the bubble holds the two chips {x} {y}`);
    }
  });
}

/** Every way of laying four chips into four holes. */
const ARRANGEMENTS = (() => {
  const out = [];
  const go = (left, took) => {
    if (!left.length) out.push(took);
    left.forEach((c, i) => go([...left.slice(0, i), ...left.slice(i + 1)], [...took, c]));
  };
  go(['x1', 'y1', 'x2', 'y2'], []);
  return out;
})();

/**
 * A two-pair `ratio` goal: two readings (never at 0, the start is to be found) whose four numbers differ, whose
 * difference quotient is the whole coefficient — and that NO other arrangement of the four chips gives (only the
 * two right ones: the same differences, both turned round). THROWS.
 */
function checkRatioTwo(S, G, g, W, span) {
  const line = G.line ?? 0;
  if (!W.words.ratio?.start) fail(`goal ${g}: a two-pair « ratio » is said in a setting that has the words for it`);
  if (!Array.isArray(G.pool) || !G.pool.length) fail(`goal ${g}: a « ratio » goal deals its readings from a pool`);
  if (typeof G.at !== 'function') fail(`goal ${g}: a two-pair « ratio » goal says the x of its readings (at)`);
  if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
  G.pool.forEach((n) => {
    const whole = Array.isArray(n) && n.length === 2 && n.every(Number.isInteger);
    if (!whole || n[0] === 0 || Math.abs(n[0]) > LIMIT.a || n[1] < 0 || n[1] > LIMIT.b)
      fail(`goal ${g}: a line with a whole a ≠ 0 and a start b from 0 to ${LIMIT.b} (${n})`);
    const T = tariffsOf(S, G, n);
    const xs = G.at(n);
    if (!Array.isArray(xs) || xs.length !== 2) fail(`goal ${g}: two readings (${n})`);
    const [x1, x2] = xs;
    if (!Number.isInteger(x1) || !Number.isInteger(x2) || x1 < 1 || x2 <= x1 || x2 > span)
      fail(`goal ${g}: two readings 0 < x1 < x2 on the span — never at 0, where b would be read (${n} → ${xs})`);
    const said = saidOf(G, T, n, line).flat();
    if (new Set(said).size !== 4) fail(`goal ${g}: four different numbers said (${said})`);
    const [a] = T[line];
    const right = ARRANGEMENTS.filter(([n1, n2, d1, d2]) => quotientOf({ n1, n2, d1, d2 }, said) === a);
    const ok = right.every(([n1, n2, d1, d2]) => n1[0] === 'y' && n2[0] === 'y' && d1[1] === n1[1] && d2[1] === n2[1]);
    if (right.length !== 2 || !ok) fail(`goal ${g}: only the differences of the readings give a (${said})`);
    if (G.ask) {
      const words = G.ask(n, T);
      if (!['{x1}', '{y1}', '{x2}', '{y2}'].every((c) => words.includes(c)))
        fail(`goal ${g}: the bubble holds the four chips {x1} {y1} {x2} {y2}`);
    }
  });
}

/**
 * A `tool` goal: ONE line; a given table of 2 to 7 different whole x on the span; a graduation of the graph that
 * divides its value axis (20 gridlines at most) and that the line does NOT cross at every whole x; questions `[y, case]`
 * whose x is whole, on the span, and whose case is the one the table and the graph give; every case in a pool (a
 * one-launch pool: only values neither the table nor the graph holds, x nobody guesses). THROWS.
 */
function checkTool(S, G, g, span) {
  if (S.lines.length !== 1) fail(`goal ${g}: « tool » reads one line`);
  const t = [S.lines[G.line ?? 0].a, S.lines[G.line ?? 0].b];
  const { table, grid } = G;
  const whole = (x) => Number.isInteger(x) && x >= 0 && x <= span;
  if (!Array.isArray(table) || table.length < 2 || table.length > 7 || new Set(table).size !== table.length)
    fail(`goal ${g}: a given table of 2 to 7 different rows`);
  if (!table.every(whole)) fail(`goal ${g}: the table's x are whole, on the span (${table})`);
  const { lo, top } = rangeOf([t], span);
  if (!Number.isInteger(grid) || grid < 1 || (top - lo) % grid !== 0 || (top - lo) / grid > 20)
    fail(`goal ${g}: a graduation of the graph that divides its axis, 20 gridlines at most (${grid})`);
  if (Array.from({ length: span + 1 }, (_, x) => x).every((x) => onGrid(t, x, grid)))
    fail(`goal ${g}: a graph that is not exact at every whole x`);
  if (!Array.isArray(G.pool) || !G.pool.length) fail(`goal ${g}: a « tool » goal deals its questions from a pool`);
  if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
  const cases = new Set();
  G.pool.forEach((n) => {
    if (!Array.isArray(n) || n.length !== 2 || !Number.isInteger(n[0]) || ![1, 2, 3].includes(n[1]))
      fail(`goal ${g}: a question [y, case 1 | 2 | 3] (${n})`);
    const [y, c] = n;
    const x = askedX(t, y);
    if (!whole(x)) fail(`goal ${g}: a whole answer on the span (${y} → ${x})`);
    const real = caseOf(t, y, { table, grid });
    if (c === 1 && real !== 1) fail(`goal ${g}: a « table » question absent from the table (${y})`);
    if (c === 2 && real !== 2)
      fail(`goal ${g}: a « graph » question that is not a graduation of the graph alone (${y})`);
    if (c === 3 && real !== 3) fail(`goal ${g}: a « calculation » question the table or the graph holds (${y})`);
    if (G.once && c !== 3) fail(`goal ${g}: a one-launch question neither the table nor the graph holds (${y})`);
    if (G.once && !unguessable(x, { min: 10 })) fail(`goal ${g}: a one-launch x nobody guesses (${y} → ${x})`);
    cases.add(c);
  });
  if (!G.once && cases.size !== 3)
    fail(`goal ${g}: a pool that holds the three cases — the table, the graph, the calculation`);
}

/** THROWS on data the scene cannot play. Returns the spec with its defaults. */
export function checkMeter(spec) {
  const W = SETTINGS[spec?.setting];
  if (!W) fail(`setting « ${spec?.setting} »`);
  if (!spec.lines?.length || spec.lines.length > 2) fail('one or two lines');
  spec.lines.forEach((l, i) => {
    if (!l.name || !l.label) fail(`line ${i}: a name and a label`);
    if (!ints([l.a, l.b], 2) || l.a < 1 || l.a > LIMIT.a || l.b > LIMIT.b) fail(`line ${i}: a ≥ 1 and b ≥ 0`);
  });
  const span = spec.span ?? 20;
  if (!Number.isInteger(span) || span < 4 || span > 40) fail('a span of 4 to 40');
  if (!spec.goals?.length) fail('a meter has goals');
  const S = { host: W.host, ...spec, span };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    const line = G.line ?? 0;
    if (!S.lines[line]) fail(`goal ${g}: line ${line}`);
    const two = G.kind === 'meet' || G.kind === 'best';
    if (two && S.lines.length !== 2) fail(`goal ${g}: « ${G.kind} » compares two lines`);
    if (G.kind === 'try') {
      if ((G.need ?? 1) > span) fail(`goal ${g}: more rides than the span holds`);
      if (G.once) fail(`goal ${g}: a « try » goal seals nothing`);
      return;
    }
    if (isTwo(G)) {
      checkRatioTwo(S, G, g, W, span);
      return;
    }
    if (G.kind === 'ratio') {
      checkRatio(S, G, g, W, span);
      return;
    }
    if (G.kind === 'tool') {
      checkTool(S, G, g, span);
      return;
    }
    const pool = G.pool ?? [[]];
    if (G.once && pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (!G.pool && G.kind !== 'write' && G.kind !== 'meet') fail(`goal ${g}: a pool`);
    pool.forEach((n) => {
      const T = tariffsOf(S, G, n);
      if (G.kind === 'write') {
        if (G.pool && (!ints(n, 2) || n[0] < 1 || n[0] > LIMIT.a || n[1] > LIMIT.b)) fail(`goal ${g}: a tariff (${n})`);
        if (G.linear && T[line][1] !== 0) fail(`goal ${g}: a linear formula is for a meter that starts from 0`);
        if ((G.until ?? 4) < 1 || (G.until ?? 4) > span) fail(`goal ${g}: a test ride on the span`);
        if (G.linear && (G.until ?? 4) < 2) fail(`goal ${g}: a linear formula is tested over 2 units or more`);
        const [a, b] = T[line];
        if (a === 1 && b === 0) fail(`goal ${g}: the formula he starts from is not the answer`);
        return;
      }
      if (G.kind === 'meet') {
        if (G.pool && !ints(n, 4)) fail(`goal ${g}: two tariffs (${n})`);
        const m = meetOf([...T[0], ...T[1]]);
        if (!Number.isInteger(m) || m < 1 || m > span) fail(`goal ${g}: the lines meet on the span (${n} → ${m})`);
        if (G.once && !unguessable(m, { min: 10 })) fail(`goal ${g}: a one-launch meeting nobody guesses (${m})`);
        return;
      }
      if (G.kind === 'signs') {
        if (!W.words.signs) fail(`goal ${g}: « signs » is announced in a setting that has the words for it`);
        const whole = Array.isArray(n) && n.length === 2 && n.every((v) => Number.isInteger(v) && v !== 0);
        if (!whole || Math.abs(n[0]) > LIMIT.a || Math.abs(n[1]) > LIMIT.b)
          fail(`goal ${g}: a line with a ≠ 0 and b ≠ 0 (${n})`);
        if ((G.until ?? 4) < 2 || (G.until ?? 4) > span) fail(`goal ${g}: a run of 2 units or more, on the span`);
        return;
      }
      if (!ints(n, 1)) fail(`goal ${g}: one number (${n})`);
      if (G.draw && G.kind !== 'price') fail(`goal ${g}: « draw » places a point he announces (a « price »)`);
      if (G.kind === 'reverse') {
        const [a, b] = T[line];
        const x = (n[0] - b) / a;
        if (!Number.isInteger(x) || x < 1 || x > span) fail(`goal ${g}: a value the meter displays on the span (${n})`);
        if (G.once && !unguessable(x, { min: 10 })) fail(`goal ${g}: a one-launch x nobody guesses (${n} → ${x})`);
        return;
      }
      if (n[0] > span) fail(`goal ${g}: x on the span (${n})`);
      if (G.kind === 'price' && G.once && !unguessable(priceOf(T[line], n[0]), { min: 10 }))
        fail(`goal ${g}: a one-launch value nobody guesses (${n})`);
    });
  });
  return S;
}
