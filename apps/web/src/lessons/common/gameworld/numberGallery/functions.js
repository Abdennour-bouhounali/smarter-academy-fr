/**
 * « LA GALERIE DES NOMBRES » — THE MATHEMATICS OF THE THREE MACHINES (`machines.js`), PURE (tested by
 * `functions.test.js`). A function is DATA: `FN = { name, ops: [OP, OP], labels?, unit?, x? }`, OP = ['times' | 'plus' |
 * 'minus' | 'div', n] (n a positive integer). Every builder THROWS on data the machines cannot play.
 *
 * The sentences « what is wrong with HIS choice » live here too, so that a test can check that NONE of them names the
 * right answer (owner, 2026-12-02: the world never plays, shows or states the right one after a wrong answer).
 */
import { applyOp, opTex, frTex, frText } from './rules';

const KINDS = ['times', 'plus', 'minus', 'div'];
const UNDO = { times: 'div', div: 'times', plus: 'minus', minus: 'plus' };
const EPS = 1e-9;
const NBSP = ' ';

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < EPS;
const fail = (msg) => {
  throw new Error(`numberGallery: ${msg}`);
};

/** A number in TeX, the French way; a value with more than three decimals is shown rounded, followed by « … ». */
export const nTex = (v) => (same(v, round(v, 3)) ? frTex(round(v, 3)) : `${frTex(round(v, 2))}\\ldots`);
/** A number put where x stood: in parentheses when it is negative. */
const pTex = (v) => (v < 0 ? `(${nTex(v)})` : nTex(v));
/** A unit after a number, in TeX. */
export const unitTex = (u) => (!u ? '' : u === '%' ? '\\,\\%' : `\\ \\text{${u}}`);
/** The id of an operation (a token's hook): ['times', 4] → 'times4'. */
export const opId = (op) => `${op[0]}${op[1]}`;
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

/** How a number of the function reads in a sentence: « $5$ menus », « $23$ € ». */
const countOf = (F, x) => {
  if (!F.x) return `$x = ${nTex(x)}$`;
  const word = Math.abs(x) < 2 && F.x.endsWith('s') ? F.x.slice(0, -1) : F.x;
  return `$${nTex(x)}$${NBSP}${word}`;
};
const moneyOf = (F, v) => (F.unit ? `$${nTex(v)}$${NBSP}${F.unit}` : `$${nTex(v)}$`);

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

/**
 * The three tickets of `{ mode: 'ticket', x }`: the right one and two known mistakes, each with the sentence that says
 * what is wrong with IT. Throws if two tickets are equal, or if a sentence would name the right ticket.
 */
export function ticketOf(fn, x) {
  const F = fnOf(fn);
  const [o0, o1] = F.ops;
  const right = F.f(x);
  const rev = round(applyOp(o0, applyOp(o1, x)));
  const wrongs = [
    {
      v: rev,
      kind: 'order',
      why: `La borne fait *d’abord* $${opTex(o0)}$, *puis* $${opTex(o1)}$. Ton ticket, $${nTex(rev)}$, sort de l’ordre inverse.`,
    },
  ];
  if (o0[0] === 'times' && Number.isInteger(x) && x >= 0 && x < 10) {
    const glued = Number(`${o0[1]}${x}`);
    const v = round(applyOp(o1, glued));
    wrongs.push({
      v,
      kind: 'glued',
      why: `$${o0[1]}x$ veut dire $${o0[1]} \\times x$. Ton ticket, $${nTex(v)}$, lit $${o0[1]}$ et $${x}$ collés, comme le nombre $${glued}$.`,
    });
  } else {
    const v = F.run(x)[1];
    wrongs.push({
      v,
      kind: 'half',
      why: `Ton ticket, $${nTex(v)}$, c’est ce qui sort du *premier* module : la commande passe encore par $${opTex(o1)}$.`,
    });
  }
  const all = [right, ...wrongs.map((w) => w.v)];
  if (new Set(all.map((v) => round(v, 6))).size !== 3) fail(`ticketOf(${F.name}, ${x}): two tickets are equal`);
  wrongs.forEach((w) => namesNumber(w.why, right) && fail(`ticketOf(${F.name}, ${x}): a sentence names ${right}`));
  return { x, right, wrongs };
}

/** `{ mode: 'order', target }`: the one integer x in [min, max] that gives the target. Throws unless there is one. */
export function orderOf(fn, target, min = 0, max = 12) {
  const F = fnOf(fn);
  if (!Number.isInteger(min) || !Number.isInteger(max) || min >= max) fail('orderOf: min < max, integers');
  const xs = [];
  for (let x = min; x <= max; x++) if (same(F.f(x), target)) xs.push(x);
  if (xs.length !== 1) fail(`orderOf(${F.name}, ${target}): no integer x in [${min}, ${max}] gives it`);
  return { x: xs[0], target, min, max };
}
/** His order gave another price: his x, his price, the price wanted, and a QUESTION. */
export const orderMiss = (fn, x, target) => {
  const F = fnOf(fn);
  return `Avec ${countOf(F, x)}, la borne affiche ${moneyOf(F, F.f(x))}, pas ${moneyOf(F, target)}. Regarde l’historique : ton nombre doit-il être plus grand, ou plus petit ?`;
};

/**
 * `{ mode: 'write', x }`: the tokens of g(□) = □ (x, f(x), the number of the first module) and of g : x ↦ □ (the
 * expression, the one in the wrong order, and a third mistake). Throws when two tokens would look alike.
 */
export function writeOf(fn, x) {
  const F = fnOf(fn);
  const [o0, o1] = F.ops;
  const out = F.f(x);
  const nums = [
    { id: 'x', v: x },
    { id: 'out', v: out },
    { id: 'k', v: o0[1] },
  ];
  if (new Set(nums.map((t) => round(t.v, 6))).size !== 3) fail(`writeOf(${F.name}, ${x}): two number tokens are equal`);
  const rev = exprOf([o1, o0]);
  const third =
    o0[0] === 'times' && o1[0] === 'plus'
      ? { id: 'glued', tex: `x + ${o0[1]}${o1[1]}` }
      : { id: 'const', tex: nTex(out) };
  const exprs = [{ id: 'expr', tex: F.expr }, { id: 'rev', tex: rev }, third];
  if (new Set(exprs.map((t) => t.tex)).size !== 3) fail(`writeOf(${F.name}): two expressions are equal`);
  return { x, out, nums, exprs, gaps: { in: 'x', out: 'out', expr: 'expr' } };
}
/** A token in the wrong gap: what THAT token is. */
export function writeMiss(fn, x, gap, tok) {
  const F = fnOf(fn);
  const [o0, o1] = F.ops;
  const out = F.f(x);
  if (tok === 'out')
    return `$${nTex(out)}$, c’est ce que la borne *affiche* : entre les parenthèses, on écrit ce qui *entre*.`;
  if (tok === 'x')
    return `$${nTex(x)}$, c’est ce qui *entre* dans la borne : après le signe $=$, on écrit ce qu’elle affiche.`;
  if (tok === 'k')
    return `$${o0[1]}$, c’est le nombre du module $${opTex(o0)}$ : il est le même à chaque commande. Ici, il faut un nombre de *cette* commande.`;
  if (tok === 'rev')
    return `$${exprOf([o1, o0])}$ fait d’abord $${opTex(o1)}$, puis $${opTex(o0)}$ : ce n’est pas l’ordre des modules de la borne.`;
  if (tok === 'glued')
    return `$x + ${o0[1]}${o1[1]}$ ajoute $${o0[1]}${o1[1]}$ à $x$ : la borne ne colle pas $${o0[1]}$ et $${o1[1]}$. Regarde ses deux modules.`;
  if (tok === 'const')
    return `$${nTex(out)}$, c’est ce que la borne affiche pour $${nTex(x)}$ seulement : après $\\mapsto$, on écrit ce qu’elle fait à *n’importe quel* nombre $x$.`;
  return gap ? 'Ce n’est pas ça : regarde encore la borne.' : 'Ce n’est pas ça.';
}

/** `{ mode: 'words' }`: a word in the wrong gap — what THAT word means, as a question on the number of the gap. */
export const WORDS = { img: 'l’image', ant: 'un antécédent' };
export const wordsMiss = (x, y, word) =>
  word === 'img'
    ? `L’image, c’est ce qui *sort* de la borne. Est-ce que $${nTex(x)}$ en est sorti ?`
    : `Un antécédent, c’est ce qui *entre* dans la borne. Est-ce que $${nTex(y)}$ y est entré ?`;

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
const yU = (c) => unitTex(c.yUnit);
const xU = (c) => unitTex(c.xUnit);

/** `{ mode: 'trace', ask }`: checked. Throws on an hour out of the wall, or a sentence that would name the value. */
export function traceOf(curve, ask) {
  const c = curveOf(curve);
  if (!Array.isArray(ask) || !ask.length) fail(`trace: ask is a list of hours`);
  ask.forEach((x) => {
    if (!Number.isInteger(x) || x < 1 || x > c.xMax) fail(`trace: ${x} is not an hour from 1 to ${c.xMax}`);
    if (namesNumber(c.atTex(x), c.value(x))) fail(`trace: at ${x}, the calculation would show its value`);
  });
  return { ask: [...new Set(ask)].sort((a, b) => a - b) };
}
/** He set the point at height h, not f(x): his calculation does not make h. */
export const traceMiss = (curve, x, h) => {
  const c = curveOf(curve);
  return `$${c.atTex(x)}$ ne fait pas $${nTex(h)}$ : ${c.tex.includes('(') ? 'calcule d’abord la parenthèse, puis les multiplications' : 'refais le calcul, une opération après l’autre'}.`;
};
/** `{ mode: 'image' }`: his level line is not on the point. */
export const imageMiss = (curve, x, h) => {
  const c = curveOf(curve);
  return `À $${nTex(x)}${xU(c)}$, ta ligne est à $${nTex(h)}${yU(c)}$ : elle passe ${h > c.value(x) ? 'au-dessus du' : 'sous le'} point de la courbe.`;
};
/** `{ mode: 'antecedents', y }`: checked — at least one antecedent, met only at whole hours. */
export function antecedentsOf(curve, y) {
  const c = curveOf(curve);
  const xs = c.antecedents(y);
  if (!xs.length) fail(`antecedents: ${y} has no antecedent at a whole hour`);
  if (!c.onlyWhole(y)) fail(`antecedents: the line ${y} meets the curve between two hours`);
  return xs;
}
/** His flags: null when they are exactly the antecedents; else what is wrong with them (a wrong flag by ITS value). */
export function flagsMiss(curve, y, flags) {
  const c = curveOf(curve);
  const good = c.antecedents(y);
  const bad = [...flags].filter((x) => !good.includes(x)).sort((a, b) => a - b);
  if (bad.length) {
    const b = bad[0];
    return `À $${nTex(b)}${xU(c)}$, ${c.what} est à $${nTex(c.value(b))}${yU(c)}$, pas $${nTex(y)}${yU(c)}$ : ce drapeau-là ne convient pas.`;
  }
  const n = [...flags].length;
  if (!n) return 'Plante un drapeau à chaque endroit où la ligne rouge touche la courbe.';
  if (n < good.length)
    return good.length - n > 1
      ? 'La ligne touche la courbe ailleurs aussi : il manque des drapeaux.'
      : 'La ligne touche la courbe ailleurs aussi : il manque un drapeau.';
  return null;
}

/**
 * `{ mode: 'meaning', x | y, sentence? }`: the reading f(x) = y said in the context. Tokens: x and y with their
 * units, and the two swapped ones. Throws when two tokens would look alike.
 */
export function meaningOf(curve, lv) {
  const c = curveOf(curve);
  let x = lv.x;
  if (x == null) {
    const xs = c.antecedents(lv.y);
    if (!xs.length) fail(`meaning: ${lv.y} has no antecedent`);
    [x] = xs;
  }
  if (!Number.isInteger(x) || x < 0 || x > c.xMax) fail(`meaning: ${x} is not an hour of the wall`);
  const y = c.value(x);
  if (lv.y != null && !same(lv.y, y)) fail(`meaning: f(${x}) is ${y}, not ${lv.y}`);
  const toks = [
    { id: 'x', tex: `${nTex(x)}${xU(c)}` },
    { id: 'y', tex: `${nTex(y)}${yU(c)}` },
    { id: 'xs', tex: `${nTex(x)}${yU(c)}` },
    { id: 'ys', tex: `${nTex(y)}${xU(c)}` },
  ];
  if (new Set(toks.map((t) => t.tex)).size !== 4) fail(`meaning: two tokens look alike at x = ${x}`);
  const sentence = lv.sentence ?? ['À ', 'x', `, ${c.what} est à `, 'y', '.'];
  if (sentence.filter((s) => s === 'x' || s === 'y').length !== 2) fail('meaning: the sentence has the gaps x and y');
  return { x, y, toks, sentence, sign: `${c.name}(${nTex(x)}) = ${nTex(y)}` };
}
/** A token in the wrong gap: what THAT token is. */
export function meaningMiss(curve, x, y, tok) {
  const c = curveOf(curve);
  if (tok === 'y') return `$${nTex(y)}${yU(c)}$, c’est ${c.what}, pas des ${c.xLabel}.`;
  if (tok === 'xs') return `$${nTex(x)}${yU(c)}$ : ce symbole mesure ${c.what}, pas des ${c.xLabel}.`;
  if (tok === 'x') return `$${nTex(x)}${xU(c)}$, ce sont des ${c.xLabel} : ce n’est pas ${c.what}.`;
  return `$${nTex(y)}${xU(c)}$, ce sont des ${c.xLabel} : ce n’est pas ${c.what}.`;
}

// ───────────────────────── the reverse ─────────────────────────

/**
 * `{ mode: 'pipe', fn, target }`: the antecedent and the four tokens (the two undoing operations, the two original
 * ones). Throws unless the antecedent is an integer or has one decimal, or when two tokens are equal.
 */
export function pipeOf(fn, target) {
  const F = fnOf(fn);
  const x = F.antecedent(target);
  if (!same(x * 10, Math.round(x * 10)))
    fail(`pipe(${F.name}, ${target}): the antecedent ${x} has more than one decimal`);
  if (!same(F.f(x), target)) fail(`pipe(${F.name}, ${target}): no antecedent`);
  const toks = [...F.inverse, ...F.ops].map((op) => ({ id: opId(op), op }));
  if (new Set(toks.map((t) => t.id)).size !== 4) fail(`pipe(${F.name}): two tokens are equal`);
  return { x, toks, slots: { last: opId(F.inverse[0]), first: opId(F.inverse[1]) } };
}
/** The return pipe run with HIS two modules (the one under the last module first), then forward. */
export function pipeRun(fn, target, last, first) {
  const F = fnOf(fn);
  const mid = round(applyOp(last, target));
  const r = round(applyOp(first, mid));
  return { mid, r, out: F.f(r), right: same(F.f(r), target) };
}
/** What the forward check shows with HIS result, and the question. */
export const pipeMiss = (fn, target, r) => {
  const F = fnOf(fn);
  return `Avec $${nTex(r)}$, la borne affiche ${moneyOf(F, F.f(r))}, pas ${moneyOf(F, target)}. Quelle opération la borne a-t-elle faite en *dernier* ?`;
};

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
/** His x does not make the product 0: his two factors and their product. */
export const productMiss = (P, x) => {
  const p = productOf(P);
  const [u, v, w] = p.at(x);
  return `Avec $x = ${nTex(x)}$ : $${nTex(u)}$ et $${nTex(v)}$, leur produit vaut $${nTex(w)}$, pas $0$.`;
};

/** `{ mode: 'check', fn, target, read }`: what the kiosk shows with the read value, and whether it is exact. */
export function checkOf(fn, target, read) {
  const F = fnOf(fn);
  if (!Number.isFinite(read) || !Number.isFinite(target)) fail('check: target and read are numbers');
  const out = F.f(read);
  return { out, exact: same(out, target), x: F.antecedent(target) };
}
/** His verdict is not what the kiosk shows: compare what it shows with the target. */
export const checkMiss = (fn, target, read, verdict) => {
  const F = fnOf(fn);
  const out = F.f(read);
  return verdict === 'exact'
    ? `Avec $${nTex(read)}$, la borne affiche ${moneyOf(F, out)}, pas ${moneyOf(F, target)} : ce n’est pas le même nombre.`
    : `Avec $${nTex(read)}$, la borne affiche ${moneyOf(F, out)}, et on voulait ${moneyOf(F, target)} : compare les deux nombres.`;
};
