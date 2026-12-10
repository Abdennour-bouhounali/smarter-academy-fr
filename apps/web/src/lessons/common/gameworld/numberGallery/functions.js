/**
 * A FUNCTION AS DATA, AND WHAT THE YARDS COMPUTE WITH IT — PURE (tested by `functions.test.js`). A function is
 * `FN = { name, ops: [OP, OP], labels?, unit?, x? }`, OP = ['times' | 'plus' | 'minus' | 'div', n] (n a positive
 * integer): its expression and its values (`fnOf`), a curve's points and antecedents (`curveOf`), a product of two
 * factors and its zeros (`productOf`), a reading checked by the calculation (`checkOf`). Every builder THROWS on data
 * it cannot play. They were the mathematics of the three machines of « La galerie des nombres », a world DELETED on
 * 2026-12-10 with the machines and their sentences; `namesNumber` still guards the sentences of the atelier's missions.
 */
import { applyOp, opTex, frTex, frText } from './rules';

const KINDS = ['times', 'plus', 'minus', 'div'];
const UNDO = { times: 'div', div: 'times', plus: 'minus', minus: 'plus' };
const EPS = 1e-9;

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < EPS;
const fail = (msg) => {
  throw new Error(`numberGallery: ${msg}`);
};

/** A number in TeX, the French way; a value with more than three decimals is shown rounded, followed by « … ». */
export const nTex = (v) => (same(v, round(v, 3)) ? frTex(round(v, 3)) : `${frTex(round(v, 2))}\\ldots`);
/** A number put where x stood: in parentheses when it is negative. */
const pTex = (v) => (v < 0 ? `(${nTex(v)})` : nTex(v));
const undoOp = (op) => [UNDO[op[0]], op[1]];

function checkOp(op, where) {
  if (!Array.isArray(op) || op.length !== 2 || !KINDS.includes(op[0]))
    fail(`${where}: an operation is ['times' | 'plus' | 'minus' | 'div', n]`);
  if (!Number.isInteger(op[1]) || op[1] <= 0) fail(`${where}: the number of an operation is a positive integer`);
  if ((op[0] === 'times' || op[0] === 'div') && op[1] === 1) fail(`${where}: ${op[0]} 1 changes nothing`);
}

// ───────────────────────── the expression of a function, as TeX ─────────────────────────

/** The expression of the two operations applied to x (a letter): ['times',4],['plus',3] → '4x + 3'. */
function exprOf(ops) {
  const [o, n] = ops[0];
  let e =
    o === 'times'
      ? { k: 'mono', c: n, t: `${n}x` }
      : o === 'div'
        ? { k: 'frac', d: n, t: `\\dfrac{x}{${n}}` }
        : { k: 'sum', c: o === 'plus' ? n : -n, t: `x ${o === 'plus' ? '+' : '-'} ${n}` };
  if (ops.length < 2) return e.t;
  const [p, q] = ops[1];
  if (p === 'times') e = e.k === 'mono' ? `${e.c * q}x` : e.k === 'sum' ? `${q}(${e.t})` : `\\dfrac{${q}x}{${e.d}}`;
  else if (p === 'div') e = e.k === 'frac' ? `\\dfrac{x}{${e.d * q}}` : `\\dfrac{${e.t}}{${q}}`;
  else if (e.k === 'sum') {
    const c = e.c + (p === 'plus' ? q : -q);
    e = c === 0 ? 'x' : `x ${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
  } else e = `${e.t} ${p === 'plus' ? '+' : '-'} ${q}`;
  return e;
}

/** The same with a NUMBER in place of x, nothing simplified: 4 × 3 + 3. */
function calcOf(ops, v) {
  const [o, n] = ops[0];
  const p = pTex(v);
  const first =
    o === 'times' ? `${n} \\times ${p}` : o === 'div' ? `\\dfrac{${p}}{${n}}` : `${p} ${o === 'plus' ? '+' : '-'} ${n}`;
  const [k, q] = ops[1];
  const sum = o === 'plus' || o === 'minus';
  if (k === 'times') return sum ? `${q} \\times (${first})` : `${first} \\times ${q}`;
  if (k === 'div') return `\\dfrac{${first}}{${q}}`;
  return `${first} ${k === 'plus' ? '+' : '-'} ${q}`;
}

/**
 * A function of the gallery, from its data. Throws unless it has exactly two operations it can play.
 * → { name, ops, labels, unit, x, f(x), run(x) → [x, mid, out], expr, firstExpr, maps, call(x), calc(x), inverse,
 *     antecedent(y), equation(y), steps(y), opTex }
 */
export function fnOf(FN) {
  if (FN && typeof FN.f === 'function' && FN.ops) return FN; // already built
  if (!FN || typeof FN.name !== 'string' || !FN.name) fail('a function needs a name');
  if (!Array.isArray(FN.ops) || FN.ops.length !== 2) fail(`${FN.name}: exactly TWO operations`);
  FN.ops.forEach((op, i) => checkOp(op, `${FN.name}.ops[${i}]`));
  if (FN.labels != null && (!Array.isArray(FN.labels) || FN.labels.length !== 2))
    fail(`${FN.name}: labels are two sentences, one per module`);
  const ops = FN.ops.map((o) => [...o]);
  const run = (x) => {
    const mid = round(applyOp(ops[0], x));
    return [x, mid, round(applyOp(ops[1], mid))];
  };
  const f = (x) => run(x)[2];
  const inverse = [undoOp(ops[1]), undoOp(ops[0])];
  const expr = exprOf(ops);
  const call = (x) => `${FN.name}(${nTex(x)})`;
  const antecedent = (y) => round(applyOp(inverse[1], round(applyOp(inverse[0], y))));
  return {
    name: FN.name,
    ops,
    labels: FN.labels ?? null,
    unit: FN.unit ?? '',
    x: FN.x ?? '',
    f,
    run,
    expr,
    firstExpr: exprOf([ops[0]]),
    maps: `${FN.name} : x \\mapsto ${expr}`,
    call,
    calc: (x) => `${call(x)} = ${calcOf(ops, x)} = ${nTex(f(x))}`,
    inverse,
    antecedent,
    equation: (y) => `${expr} = ${nTex(y)}`,
    /** The equation undone step by step: 4x + 3 = 31   4x = 28   x = 7. */
    steps: (y) => {
      const mid = round(applyOp(inverse[0], y));
      return `${expr} = ${nTex(y)} \\qquad ${exprOf([ops[0]])} = ${nTex(mid)} \\qquad x = ${nTex(antecedent(y))}`;
    },
    opTex,
  };
}

/** True when a sentence (TeX inside) names the number v as a whole token (7 is not in 7,75 nor in 17). */
export function namesNumber(text, v) {
  const flat = String(text)
    .replace(/(\d)\\,(?=\d)/g, '$1')
    .replace(/\{,\}/g, ',')
    .replace(/−/g, '-');
  const want = frText(v).replace('−', '-');
  const toks = flat.match(/-?\d+(?:,\d+)?/g) ?? [];
  return toks.includes(want);
}

// ───────────────────────── the kiosk ─────────────────────────

// ───────────────────────── the battery: a curve ─────────────────────────

/** The formula of the curve with a NUMBER in place of x: 5x(8 − x) at 3 → 5 × 3 × (8 − 3). */
export function substTex(tex, v) {
  const p = pTex(v);
  return tex
    .replace(/(?<![a-zA-Z\\])x(?![a-zA-Z])/g, 'X')
    .replace(/([\d)])\s*X/g, '$1 \\times X')
    .replace(/X\s*([(\d])/g, 'X \\times $1')
    .replace(/X/g, p);
}

/**
 * A curve of the battery wall. Throws unless every f(integer) from 0 to xMax is a multiple of `snap` inside [0, yMax].
 * → { …CURVE, pts, value(x), antecedents(y), atTex(x), yTicks }
 */
export function curveOf(C) {
  if (!C || typeof C.f !== 'function' || typeof C.tex !== 'string' || !C.name) fail('a curve needs name, tex, f');
  const { xMax, yMax, snap, yStep } = C;
  if (!Number.isInteger(xMax) || xMax < 2 || xMax > 12) fail(`${C.name}: xMax is an integer from 2 to 12`);
  if (!(snap > 0) || !(yStep > 0) || !(yMax > 0)) fail(`${C.name}: snap, yStep, yMax are positive`);
  if (!same(yMax / yStep, Math.round(yMax / yStep)) || yMax / yStep > 12)
    fail(`${C.name}: yMax is a multiple of yStep (12 lines at most)`);
  const pts = Array.from({ length: xMax + 1 }, (_, x) => round(C.f(x)));
  pts.forEach((v, x) => {
    if (!same(v / snap, Math.round(v / snap)) || v < 0 || v > yMax)
      fail(`${C.name}(${x}) = ${v}: not a multiple of ${snap} inside [0, ${yMax}]`);
  });
  const antecedents = (y) => pts.flatMap((v, x) => (same(v, y) ? [x] : []));
  return {
    ...C,
    pts,
    value: (x) => pts[x],
    antecedents,
    atTex: C.atTex ?? ((x) => substTex(C.tex, x)),
    yTicks: Array.from({ length: Math.round(yMax / yStep) + 1 }, (_, j) => round(j * yStep)),
    /** True when the level line y meets the curve only at whole hours (checked on a fine sampling). */
    onlyWhole: (y) => {
      for (let x = 0; x < xMax; x++)
        for (let t = 0.01; t < 0.995; t += 0.01) {
          const a = C.f(x + t - 0.01) - y;
          const b = C.f(x + t) - y;
          if (t > 0.011 && Math.abs(a) > EPS && Math.abs(b) > EPS && a * b < 0) return false;
          if (t > 0.011 && Math.abs(b) < EPS) return false;
        }
      return true;
    },
  };
}

// ───────────────────────── the reverse ─────────────────────────

const factorTex = ([a, b]) => {
  const ax = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  return b === 0 ? ax : `${ax} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
};
/**
 * `{ mode: 'product', name, factors: [[a, b], [c, d]], min, max, step }`: h(x) = (ax + b)(cx + d). Throws unless
 * there are exactly two different zeros, both on the stepper's grid.
 */
export function productOf(P) {
  const { name = 'h', factors, min = -6, max = 6, step = 1 } = P ?? {};
  if (!Array.isArray(factors) || factors.length !== 2) fail('product: two factors [a, b]');
  factors.forEach(([a, b]) => {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a === 0) fail('product: a factor is [a ≠ 0, b], integers');
  });
  if (!(step > 0) || !(max > min)) fail('product: min < max, step > 0');
  const zeros = factors.map(([a, b]) => round(-b / a));
  if (same(zeros[0], zeros[1])) fail('product: the two zeros are equal');
  zeros.forEach((z) => {
    const k = (z - min) / step;
    if (z < min - EPS || z > max + EPS || !same(k, Math.round(k))) fail(`product: the zero ${z} is not on the grid`);
  });
  const ft = factors.map(factorTex);
  const wrap = (t) => (t === 'x' ? t : `(${t})`);
  return {
    name,
    factors,
    zeros,
    min,
    max,
    step,
    factorTex: ft,
    tex: `${wrap(ft[0])}${wrap(ft[1])}`.replace(/^\(x\)/, 'x'),
    at: (x) => {
      const v = factors.map(([a, b]) => round(a * x + b));
      return [...v, round(v[0] * v[1])];
    },
  };
}

/** `{ mode: 'check', fn, target, read }`: what the kiosk shows with the read value, and whether it is exact. */
export function checkOf(fn, target, read) {
  const F = fnOf(fn);
  if (!Number.isFinite(read) || !Number.isFinite(target)) fail('check: target and read are numbers');
  const out = F.f(read);
  return { out, exact: same(out, target), x: F.antecedent(target) };
}
