/**
 * THE SCENE KIND `trials` — PURE (no React, no DOM): a stand of the school fair where an experiment is REPEATED a
 * great many times by a machine — the maths club's spreadsheet, an automatic thrower. An experiment is DATA:
 * `die()` (six numbered faces), `spinner(n)` (n numbered equal parts), `wheel(n, k, c)` (n equal parts, k of them of
 * the colour `c` — the event is that colour), `coin()` (the event is « pile »). A series of throws is the sequence a
 * SEED gives (`kit/random › rng`): the same seed replays the same throws on every machine, so every number the
 * student meets can be computed again by a test.
 *
 * Whatever he announces is played, and the right number is never said after a miss:
 *   `bounds` `[X]`: the two bounds of the random function that simulates a numbered experiment. The numbers HIS
 *            formula can give are laid under the faces; a formula that holds fills ten cells of the sheet.
 *   `code`   `[X]`: a coloured wheel simulated by numbers: how many numbers, and up to which one they stand for the
 *            colour. His numbers are laid under the parts of the wheel, then tinted.
 *   `point`  `[X, seed, n]`: the frequency of the event after n throws of a running series (the counter shows the
 *            hits): his point is put on the chart, where the points he got right stay.
 *   `settle` `[X, seed]`: the level the frequency settles around over 1000 throws: the curve is drawn over HIS line.
 *   `expect` `[X, seed, N]`: how many times each face should come in N throws of a balanced experiment: the counts
 *            of the series are drawn as bars against HIS line.
 *   `judge`  `[X, counts]`: observed counts are given: the expected count, and his word — do these throws fit the
 *            balanced model, or not. A band is laid around the expected count; the bars that leave it are flagged.
 * `checkTrials(spec)` THROWS on data the scene cannot play.
 */
import { int, rng } from '../../kit/random';
import { NAMES } from '../chance/chance';

const NB = '\u00a0';
const KINDS = ['bounds', 'code', 'point', 'settle', 'expect', 'judge'];
/** The numbers of throws at which a running series is read. */
export const STEPS = [10, 20, 50, 100, 200, 500, 1000];
/** A long series. */
export const LONG = 1000;
/** A count within NEAR of the expected one is « close »; beyond FAR it is « far ». Data never sits in between. */
export const NEAR = 0.2;
export const FAR = 0.4;
/** The greatest number a bound takes; the greatest count. */
const SIDE = 12;
const TOP = 999;
const T = (s) => `\\text{${s}}`;
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const frac = (a, n) => `\\dfrac{${a}}{${n}}`;
const pct = (f) => `${f}\\,\\%`;
const many = (n, one, more) => `$${n}$${NB}${n > 1 ? more : one}`;
const half = (n) => Math.ceil(n / 2);
/** A whole number inside a formula, grouped by thousands (« 1 200 »). */
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
/** A number as it is written in French inside a formula. */
const fr = (x) => {
  const [units, decimals] = String(Math.round(x * 100) / 100).split('.');
  return decimals ? `${nb(units)}{,}${decimals}` : nb(units);
};
/** The colours of a wheel's parts, said of « parts » (feminine plural). */
const PARTS = ['rouges', 'bleues', 'vertes', 'jaunes', 'violettes', 'roses'];

// ───────────────────────── the experiments ─────────────────────────
export const die = () => ({ look: 'die', n: 6 });
export const spinner = (n) => ({ look: 'spinner', n });
export const wheel = (n, k, c) => ({ look: 'wheel', n, k, c });
export const coin = () => ({ look: 'coin', n: 2, k: 1 });
/** Does the experiment carry an event (a colour, « pile »)? */
const counted = (X) => X.look === 'wheel' || X.look === 'coin';
/** The event, as it is named. */
export const eventName = (X) => (X.look === 'coin' ? 'pile' : NAMES[X.c]);
/** A piece of the experiment, as it is named: a face of a die, a part of a wheel. */
const piece = (X) => (X.look === 'die' ? 'face' : 'part');
const model = (X) => (X.look === 'die' ? 'un dé équilibré' : 'une roue équilibrée');
/** The probability of the event, in percent. */
export const percentOf = (X) => (100 * X.k) / X.n;

// ───────────────────────── the series ─────────────────────────
/** The hits of the event after each throw of a seeded series: `c[t]` after t throws (`c[0]` is 0). */
export function hitsOf(X, seed, upto) {
  const rand = rng(seed);
  const c = [0];
  for (let t = 1; t <= upto; t += 1) c.push(c[t - 1] + (rand() < X.k / X.n ? 1 : 0));
  return c;
}
/** How many times each face comes in N throws of a seeded series of a numbered experiment. */
export function countsOf(X, seed, N) {
  const rand = rng(seed);
  const c = Array.from({ length: X.n }, () => 0);
  for (let t = 0; t < N; t += 1) c[int(rand, 1, X.n) - 1] += 1;
  return c;
}
/** Ten numbers his formula gives. */
export function drawsOf(lo, hi, seed) {
  const rand = rng(seed);
  return Array.from({ length: 10 }, () => int(rand, lo, hi));
}
/** The frequency (in percent) along a long series, every ten throws: [[t, f] …]. */
export function curveOf(X, seed, upto = LONG) {
  const c = hitsOf(X, seed, upto);
  const out = [];
  for (let t = 10; t <= upto; t += 10) out.push([t, (100 * c[t]) / t]);
  return out;
}
const sum = (s) => s.reduce((t, v) => t + v, 0);
/** Do observed counts stay close to the expected one? */
export const fitsOf = (counts) => {
  const e = sum(counts) / counts.length;
  return counts.every((c) => Math.abs(c - e) <= NEAR * e);
};
/** The face whose count is the farthest from the expected one (its index). */
export const farOf = (counts) => {
  const e = sum(counts) / counts.length;
  return counts.reduce((best, c, i) => (Math.abs(c - e) > Math.abs(counts[best] - e) ? i : best), 0);
};

// ───────────────────────── his handles ─────────────────────────
export function handlesOf(G) {
  if (G.kind === 'bounds') return ['lo', 'hi'];
  if (G.kind === 'code') return ['n', 'k'];
  if (G.kind === 'point' || G.kind === 'settle') return ['f'];
  return G.kind === 'expect' ? ['e'] : ['e', 'w'];
}
export const rangeOf = (name) =>
  name === 'w' ? [0, 1] : name === 'f' ? [0, 100] : name === 'e' ? [0, TOP] : [0, SIDE];
/** His word on the model starts unsaid (−1); his numbers at 0. */
export const startHis = (G) => Object.fromEntries(handlesOf(G).map((h) => [h, h === 'w' ? -1 : 0]));
export function setHandle(his, name, v) {
  const [lo, hi] = rangeOf(name);
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A `judge` launch needs his word. */
export const mustChoose = (G, his) => G.kind === 'judge' && his.w < 0;

/** What a launch plays. `ok`; `why`: the part that does not hold; `side`: his number against it; `values`: a claim. */
export function outcomeOf(G, nums, his) {
  const [X] = nums;
  if (G.kind === 'bounds') {
    const why = his.lo > his.hi ? 'order' : his.lo !== 1 ? 'low' : his.hi !== X.n ? 'high' : null;
    const side = why === 'low' ? Math.sign(his.lo - 1) : why === 'high' ? Math.sign(his.hi - X.n) : 0;
    return { ok: !why, why, side, values: [his.lo, his.hi] };
  }
  if (G.kind === 'code') {
    const why = his.n !== X.n ? 'parts' : his.k !== X.k ? 'event' : null;
    const side = why === 'parts' ? Math.sign(his.n - X.n) : why === 'event' ? Math.sign(his.k - X.k) : 0;
    return { ok: !why, why, side, values: [his.n, his.k] };
  }
  if (G.kind === 'point') {
    const [, seed, n] = nums;
    const hits = hitsOf(X, seed, n)[n];
    const truth = (100 * hits) / n;
    return {
      ok: his.f === truth,
      why: his.f === truth ? null : 'freq',
      side: Math.sign(his.f - truth),
      hits,
      n,
      values: [his.f],
    };
  }
  if (G.kind === 'settle') {
    const truth = percentOf(X);
    return {
      ok: his.f === truth,
      why: his.f === truth ? null : 'level',
      side: Math.sign(his.f - truth),
      near: Math.abs(his.f - truth) < 5,
      values: [his.f],
    };
  }
  const counts = G.kind === 'expect' ? countsOf(X, nums[1], nums[2]) : nums[1];
  const total = sum(counts);
  const truth = total / X.n;
  if (G.kind === 'expect')
    return {
      ok: his.e === truth,
      why: his.e === truth ? null : 'expect',
      side: Math.sign(his.e - truth),
      total,
      values: [his.e],
    };
  const fits = fitsOf(counts);
  const why = his.e !== truth ? 'expect' : his.w !== (fits ? 1 : 0) ? 'word' : null;
  return {
    ok: !why,
    why,
    side: Math.sign(his.e - truth),
    total,
    fits,
    far: farOf(counts),
    values: [his.e, Math.max(his.w, 0)],
  };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { strip: n — the numbers of HIS formula laid under the experiment; tint: n — those that stand for the colour;
 *     draws: n — the cells of the sheet that are filled; dot — his point is put on the chart; upto: t — the curve is
 *     drawn up to t throws; bars — the counts are drawn; line — his line is laid across; band — the band around the
 *     expected count, the bars that leave it flagged }
 */
export function playOf(G, nums, his, o) {
  const blank = { strip: 0, tint: 0, draws: 0, dot: false, upto: 0, bars: false, line: false, band: false };
  const frames = [];
  const push = (f) => frames.push({ ...blank, ...f });
  const sheet = (base) => {
    push({ ...base, draws: 5 });
    push({ ...base, draws: 10 });
  };
  if (G.kind === 'bounds') {
    const strip = Math.max(0, his.hi - his.lo + 1);
    if (strip > 1) push({ strip: half(strip) });
    push({ strip });
    if (o.ok) sheet({ strip });
    return frames;
  }
  if (G.kind === 'code') {
    if (his.n > 1) push({ strip: half(his.n) });
    push({ strip: his.n });
    if (o.why === 'parts') return frames;
    const tint = Math.min(his.k, his.n);
    push({ strip: his.n, tint });
    if (o.ok) sheet({ strip: his.n, tint });
    return frames;
  }
  if (G.kind === 'point') {
    push({ dot: true });
    return frames;
  }
  if (G.kind === 'settle') {
    for (const upto of [100, 300, 600, LONG]) push({ line: true, upto });
    return frames;
  }
  if (G.kind === 'expect') {
    push({ bars: true });
    push({ bars: true, line: true });
    return frames;
  }
  push({ bars: true, line: true });
  if (o.why !== 'expect') push({ bars: true, line: true, band: true });
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  const [X] = nums;
  if (G.kind === 'bounds') return { lo: 1, hi: X.n };
  if (G.kind === 'code') return { n: X.n, k: X.k };
  if (G.kind === 'point') return { f: (100 * hitsOf(X, nums[1], nums[2])[nums[2]]) / nums[2] };
  if (G.kind === 'settle') return { f: percentOf(X) };
  if (G.kind === 'expect') return { e: nums[2] / X.n };
  return { e: sum(nums[1]) / X.n, w: fitsOf(nums[1]) ? 1 : 0 };
}
/** What a row of his table remembers for the chart: the point he announced. */
export const markOf = (G, nums, o, his) => (G.kind === 'point' ? { n: nums[2], f: his.f } : null);

// ───────────────────────── the words ─────────────────────────
/** His two words on the model. */
export const wordOf = (w) => (w === 1 ? 'le modèle tient' : 'le modèle ne tient pas');
const P = (X) => `p(${T(eventName(X))})`;
const totalOf = (G, nums) => (G.kind === 'expect' ? nums[2] : sum(nums[1]));

/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  const [X] = nums;
  if (G.kind === 'bounds') return `${his.lo} \\leqslant ${T('nombre tiré')} \\leqslant ${his.hi}`;
  if (G.kind === 'code')
    return `1 \\leqslant ${T('nombre tiré')} \\leqslant ${his.n} \\qquad ${T(`${eventName(X)} si nombre tiré`)} \\leqslant ${his.k}`;
  if (G.kind === 'point')
    return `${T('fréquence')} = ${frac(hitsOf(X, nums[1], nums[2])[nums[2]], nb(nums[2]))} = ${pct(his.f)}`;
  if (G.kind === 'settle') return `${T('fréquence')} \\approx ${pct(his.f)}`;
  return `${T(`chaque ${piece(X)}`)} \\approx ${his.e}${T(' fois sur ')}${nb(totalOf(G, nums))}`;
}
/** The formula line once the launch is played. A miss writes HIS number against the machine, never the answer. */
export function holdTex(G, nums, o, his) {
  const [X] = nums;
  if (G.kind === 'bounds')
    return o.ok
      ? `1 \\leqslant ${T('nombre tiré')} \\leqslant ${his.hi}`
      : `${his.lo} \\leqslant ${T('nombre tiré')} \\leqslant ${his.hi} \\quad \\neq \\quad ${T(`les ${piece(X)}s`)}`;
  if (G.kind === 'code') {
    if (o.ok) return `${P(X)} = ${frac(his.k, his.n)}`;
    return o.why === 'parts'
      ? `${his.n}${T(' nombres')} \\neq ${T('les parts de la roue')}`
      : `${his.k}${T(` ${his.k > 1 ? 'nombres' : 'nombre'} pour ${eventName(X)}`)} \\neq ${T(`les parts ${PARTS[X.c]}`)}`;
  }
  if (G.kind === 'point')
    return o.ok
      ? `${T('fréquence')} = ${frac(o.hits, nb(o.n))} = ${pct(his.f)}`
      : `${pct(his.f)}${T(' de ')}${nb(o.n)} \\neq ${o.hits}`;
  if (G.kind === 'settle')
    return o.ok
      ? `${T('fréquence')} \\approx ${P(X)} = ${frac(X.k, X.n)} = ${pct(his.f)}`
      : `${T('fréquence')} \\not\\approx ${pct(his.f)}`;
  if (o.why === 'expect') return `${X.n} \\times ${his.e} = ${nb(X.n * his.e)} \\neq ${nb(o.total)}`;
  if (G.kind === 'expect' || o.why === 'word') return `${frac(nb(o.total), X.n)} = ${his.e}`;
  return o.fits
    ? `${T('fréquences')} \\approx ${frac(1, X.n)}`
    : `${frac(nums[1][o.far], nb(o.total))} \\not\\approx ${frac(1, X.n)}`;
}
/** A row of his table: what he announced. */
export function rowTex(G, nums, o, his) {
  if (G.kind === 'bounds') return `${his.lo}${T(' à ')}${his.hi}`;
  if (G.kind === 'code') return `1${T(' à ')}${his.n}${T(', ')}\\leqslant ${his.k}`;
  if (G.kind === 'point') return `${nb(nums[2])}${T(' lancers')} \\to ${pct(his.f)}`;
  if (G.kind === 'settle') return `\\approx ${pct(his.f)}`;
  if (G.kind === 'expect') return `${his.e}${T(` par ${piece(nums[0])}`)}`;
  return `${his.e}${T(`, ${his.w === 1 ? 'tient' : 'ne tient pas'}`)}`;
}

/** What Zéro says of a launch. A miss says what the machine does with HIS numbers, never the answer. */
export function runWords(S, G, nums, o, his) {
  const [X] = nums;
  const tool = G.tool === 'block' ? 'le programme' : 'le tableur';
  if (G.kind === 'bounds') {
    if (o.why === 'order')
      return `Ta formule va de $${his.lo}$ à $${his.hi}$${NB}: la première borne est la plus petite.`;
    if (o.why === 'low')
      return o.side < 0
        ? `Ta formule peut donner $${his.lo}$${NB}: aucune ${piece(X)} ne porte ce nombre.`
        : `Ta formule commence à $${his.lo}$${NB}: la plus petite ${piece(X)} ne sortirait jamais.`;
    if (o.why === 'high')
      return o.side > 0
        ? `Ta formule peut donner $${his.hi}$${NB}: aucune ${piece(X)} ne porte ce nombre.`
        : `Ta formule s’arrête à $${his.hi}$${NB}: la plus grande ${piece(X)} ne sortirait jamais.`;
    return `Chaque nombre de $1$ à $${X.n}$ a autant de chances de sortir, comme les $${X.n}$ ${piece(X)}s${NB}: ${tool} peut jouer à la place ${X.look === 'die' ? 'du dé' : 'de la roue'}.`;
  }
  if (G.kind === 'code') {
    const name = `«${NB}${eventName(X)}${NB}»`;
    if (o.why === 'parts')
      return o.side < 0
        ? `Ta formule tire parmi ${many(his.n, 'nombre', 'nombres')}${NB}: des parts de la roue ne sortiraient jamais.`
        : `Ta formule tire parmi ${many(his.n, 'nombre', 'nombres')}${NB}: certains ne correspondent à aucune part de la roue.`;
    if (o.why === 'event')
      return o.side < 0
        ? `Tes $${his.n}$ nombres comptent bien les parts. Mais ${many(his.k, 'nombre donne', 'nombres donnent')} ${name}${NB}: la roue a plus de parts ${PARTS[X.c]}.`
        : `Tes $${his.n}$ nombres comptent bien les parts. Mais ${many(his.k, 'nombre donne', 'nombres donnent')} ${name}${NB}: la roue n’a pas autant de parts ${PARTS[X.c]}.`;
    return `$${X.n}$ nombres pour les $${X.n}$ parts, dont $${X.k}$ pour ${name}${NB}: ${tool} a les mêmes chances que la roue, $${P(X)} = ${frac(X.k, X.n)}$.`;
  }
  const name = counted(X) ? `«${NB}${eventName(X)}${NB}»` : '';
  if (G.kind === 'point') {
    if (!o.ok)
      return `Tu annonces $${pct(his.f)}$ de $${nb(o.n)}$ lancers, soit $${fr((his.f * o.n) / 100)}$ fois ${name}${NB}: ce n’est pas ce qu’affiche le compteur.`;
    return `$${o.hits}$ fois ${name} sur $${nb(o.n)}$ lancers${NB}: la fréquence est $${frac(o.hits, nb(o.n))} = ${pct(his.f)}$.`;
  }
  if (G.kind === 'settle') {
    if (o.ok)
      return `La fréquence bouge beaucoup au début, puis elle se stabilise autour de $${pct(his.f)}$${NB}: c’est la probabilité, $${P(X)} = ${frac(X.k, X.n)}$.`;
    if (o.near)
      return `La courbe finit tout près de ta ligne, sans s’y installer. Calcule la probabilité de l’événement.`;
    return o.side < 0
      ? `La courbe bouge beaucoup au début, puis elle s’installe au-dessus de ta ligne.`
      : `La courbe bouge beaucoup au début, puis elle s’installe au-dessous de ta ligne.`;
  }
  if (o.why === 'expect')
    return `$${X.n}$ ${piece(X)}s à $${his.e}$ fois chacune, cela ferait $${nb(X.n * his.e)}$ lancers${NB}: la machine en compte $${nb(o.total)}$.`;
  if (G.kind === 'expect')
    return `$${nb(o.total)}$ lancers pour $${X.n}$ ${piece(X)}s qui ont autant de chances${NB}: autour de $${his.e}$ fois chacune. Les barres tournent autour de ta ligne, sans s’y poser exactement.`;
  const far = `$${o.far + 1}$`;
  const seen = `$${nums[1][o.far]}$`;
  if (o.why === 'word')
    return o.fits
      ? `Toutes les barres restent près de $${his.e}$${NB}: de petits écarts, c’est le hasard. Rien ne contredit le modèle.`
      : `La ${piece(X)} ${far} sort ${seen} fois${NB}: bien loin des $${his.e}$ attendues. Sur autant de lancers, le hasard seul n’explique pas un tel écart.`;
  return o.fits
    ? `Les effectifs tournent tous autour de $${his.e}$${NB}: les fréquences restent proches de la probabilité $${frac(1, X.n)}$. Ces lancers sont compatibles avec ${model(X)}.`
    : `La ${piece(X)} ${far} sort ${seen} fois au lieu d’environ $${his.e}$${NB}: sa fréquence, $${frac(nums[1][o.far], nb(o.total))}$, est loin de la probabilité $${frac(1, X.n)}$. Le modèle ne tient pas.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`trials: ${why}`);
};
function checkExperiment(X, where, looks) {
  if (!X || !looks.includes(X.look)) fail(`${where}: an experiment among ${looks.join(', ')}`);
  if (X.look === 'die' && X.n !== 6) fail(`${where}: a die has six faces`);
  if (X.look === 'spinner' && !whole(X.n, 3, 10)) fail(`${where}: a numbered wheel has 3 to 10 parts`);
  if (X.look === 'coin' && !(X.n === 2 && X.k === 1)) fail(`${where}: a coin has two sides`);
  if (X.look === 'wheel' && !(whole(X.n, 3, 10) && whole(X.k, 1, X.n - 1) && whole(X.c, 0, PARTS.length - 1)))
    fail(`${where}: a wheel of 3 to 10 parts, some of one colour`);
}
/** A long series must show what the lesson says: it wobbles first, then stays close to the probability. */
function checkSettles(X, seed, where) {
  const p = percentOf(X);
  if (!Number.isInteger(p)) fail(`${where}: a probability that is a whole number of percents`);
  const curve = curveOf(X, seed);
  if (curve.some(([t, f]) => t >= 400 && Math.abs(f - p) > 3))
    fail(`${where}: the series does not settle (seed ${seed})`);
  if (!curve.some(([t, f]) => t <= 60 && Math.abs(f - p) >= 8)) fail(`${where}: the series does not wobble first`);
}
export function checkTrials(spec) {
  if (!spec?.goals?.length) fail('a stand has goals');
  const S = { host: 'Le club de maths', ...spec };
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.tool !== undefined && !['sheet', 'block'].includes(G.tool)) fail(`goal ${g}: tool « ${G.tool} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      const [X] = n;
      if (G.kind === 'bounds') checkExperiment(X, where, ['die', 'spinner']);
      if (G.kind === 'code') checkExperiment(X, where, ['wheel']);
      if (G.kind === 'point') {
        checkExperiment(X, where, ['wheel', 'coin']);
        if (!STEPS.includes(n[2])) fail(`${where}: a series is read after ${STEPS.join(', ')} throws`);
        if (!Number.isInteger((100 * hitsOf(X, n[1], n[2])[n[2]]) / n[2]))
          fail(`${where}: a frequency that is a whole number of percents`);
        // the points of a goal belong to ONE running series, read later and later
        if (
          i > 0 &&
          (n[1] !== G.pool[0][1] || n[2] <= G.pool[i - 1][2] || JSON.stringify(X) !== JSON.stringify(G.pool[0][0]))
        )
          fail(`${where}: the points of a goal are read on one series, later and later`);
      }
      if (G.kind === 'settle') {
        checkExperiment(X, where, ['wheel', 'coin']);
        checkSettles(X, n[1], where);
      }
      if (G.kind === 'expect') {
        checkExperiment(X, where, ['die', 'spinner']);
        if (!whole(n[2] / X.n, 10, TOP)) fail(`${where}: throws shared evenly between the faces`);
        if (!fitsOf(countsOf(X, n[1], n[2]))) fail(`${where}: a balanced series stays close to its expected count`);
      }
      if (G.kind === 'judge') {
        checkExperiment(X, where, ['die', 'spinner']);
        const counts = n[1];
        if (!Array.isArray(counts) || counts.length !== X.n || !counts.every((c) => whole(c, 1, TOP)))
          fail(`${where}: one count per face`);
        const e = sum(counts) / X.n;
        if (!whole(e, 10, TOP)) fail(`${where}: throws shared evenly between the faces`);
        const off = counts.map((c) => Math.abs(c - e) / e);
        // clear-cut data: every face close — or one far and the others close
        if (!fitsOf(counts) && !(off.filter((d) => d > NEAR).length === 1 && Math.max(...off) >= FAR))
          fail(`${where}: counts that fit, or one face that is far`);
      }
    });
  });
  return S;
}
