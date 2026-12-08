/**
 * THE SCENE KIND `slope` — PURE (no React, no DOM): a place of a treetop adventure park where something LEANS — a
 * zip-line from a platform to its anchor, a ladder against a hut, a mast and its two guy-wires. What leans, what
 * stands and the ground are a RIGHT TRIANGLE: B the foot (the right angle), A the anchor on the ground, C the top.
 *
 *   a triangle T = { d, h, L, a, c, known }   d = AB (the ground), h = BC (what stands), L = AC (what leans),
 *                                             a = the angle at A, c = the angle at C, in degrees;
 *                                             `known`: the items written on the figure.
 *   two triangles `T: [T0, T1]` share BC: the second one is B, C and D, the anchor on the other side.
 *
 * A question is an object (the lesson's data). Whatever he announces is played, and the right answer is never said
 * after a miss:
 *   `sides`  { T, corner }            he names the three sides for the marked angle: hypotenuse, adjacent, opposite.
 *   `same`   { T, k, want }           a second cable k times as long, at the same angle: he announces its height
 *                                     (`want: 'h'`) or its ground (`want: 'd'`). HIS cable is stretched.
 *   `ratio`  { T, corner, line }      he writes a line (cos, sin, tan) as a quotient: the side on top, the side below.
 *   `step`   { T, t?, want }          he finds the item `want` of triangle `t`: a TOOL (cos, sin, tan, Pythagoras,
 *                                     the complement to 90°) and what to do with it (× or ÷, + or −, the key or its
 *                                     inverse). The calculator computes what HE composed and the world draws it.
 *                                     `ops: false` on the goal: the tool alone is asked.
 *   `seek`   { T, corner, line }      two lengths are known: he looks for the angle by trials, his ray is drawn.
 *   `round`  { value, digits, unit }  the calculator's display: he rounds it (units, tenths).
 * A question may say `follows: true`: it writes what the question before it asked, and is dealt only after a hit.
 * `checkSlope(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';
const KINDS = ['sides', 'same', 'ratio', 'step', 'seek', 'round'];
export const SIDES = ['d', 'h', 'L'];
const ANGLES = ['a', 'c'];
/** The roles of a side for an acute angle, in the order he names them. */
const ROLES = ['hyp', 'adj', 'opp'];
export const ROLE_NAMES = ['hypoténuse', 'côté adjacent', 'côté opposé'];
/** The same in a row of his table. */
const ROLE_SHORT = ['hyp.', 'adj.', 'opp.'];
const ROLE_THE = { hyp: 'l’hypoténuse', adj: 'le côté adjacent', opp: 'le côté opposé' };
/** The tools: three lines, Pythagoras, the complement of an acute angle. */
export const TOOLS = ['cos', 'sin', 'tan', 'pyth', 'comp'];
const LINE_WORD = ['Le cosinus', 'Le sinus', 'La tangente'];
/** A line is a quotient of two roles. */
const LINES = [
  ['adj', 'hyp'],
  ['opp', 'hyp'],
  ['opp', 'adj'],
];
const PYTH = 3;
const COMP = 4;
const EPS = 1e-6;
const T = (s) => `\\text{${s}}`;
const rad = (deg) => (deg * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const FN = [Math.cos, Math.sin, Math.tan];
const ARC = [Math.acos, Math.asin, Math.atan];
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// ───────────────────────── the triangle ─────────────────────────
/**
 * The right triangle that two data give: two lengths, or a length and an acute angle. `shown`: the items written on
 * the figure (the data, unless said otherwise).
 */
export function tri(data, shown) {
  const keys = Object.keys(data);
  const lens = keys.filter((k) => SIDES.includes(k));
  const angs = keys.filter((k) => ANGLES.includes(k));
  if (keys.length !== 2 || lens.length + angs.length !== 2 || lens.length < 1)
    throw new Error(`slope: a triangle is two data, one of them a length (${JSON.stringify(data)})`);
  let { d, h, L } = data;
  let a;
  if (angs.length) {
    a = angs[0] === 'a' ? data.a : 90 - data.c;
    if (!(a > 0 && a < 90)) throw new Error(`slope: an acute angle (${JSON.stringify(data)})`);
    if (L !== undefined) [d, h] = [L * Math.cos(rad(a)), L * Math.sin(rad(a))];
    else if (d !== undefined) [h, L] = [d * Math.tan(rad(a)), d / Math.cos(rad(a))];
    else [d, L] = [h / Math.tan(rad(a)), h / Math.sin(rad(a))];
  } else {
    if (L === undefined) L = Math.hypot(d, h);
    else if (!(L > (d ?? h))) throw new Error(`slope: the hypotenuse is the longest side (${JSON.stringify(data)})`);
    else if (d === undefined) d = Math.sqrt(L * L - h * h);
    else h = Math.sqrt(L * L - d * d);
    a = deg(Math.atan2(h, d));
  }
  return { d, h, L, a, c: 90 - a, known: shown ?? keys };
}
/** The second triangle of a mast: it shares BC with the first one. */
export const beside = (T0, data, shown) => {
  const [key] = Object.keys(data);
  return tri({ h: T0.h, ...data }, shown ?? [key]);
};
/** The roles of the sides for an acute angle: { hyp, adj, opp } → items. */
export const rolesOf = (corner) =>
  corner === 'a' ? { hyp: 'L', adj: 'd', opp: 'h' } : { hyp: 'L', adj: 'h', opp: 'd' };
/** The role of a side for an acute angle. */
export const roleOf = (corner, side) => ROLES.find((r) => rolesOf(corner)[r] === side);
/** The two sides a line divides, for an acute angle: [top, bottom]. */
export const lineSides = (line, corner) => LINES[line].map((r) => rolesOf(corner)[r]);
const isLen = (item) => SIDES.includes(item);

// ───────────────────────── the names and the numbers ─────────────────────────
const LETTERS = [
  { d: 'AB', h: 'BC', L: 'AC', a: '\\widehat{BAC}', c: '\\widehat{ACB}' },
  { d: 'BD', h: 'BC', L: 'CD', a: '\\widehat{BDC}', c: '\\widehat{BCD}' },
];
/** The name of an item of triangle `t` inside a formula: « AB », « \widehat{BAC} ». */
export const nameOf = (item, t = 0) => LETTERS[t][item];
export const triangleName = (t = 0) => (t ? 'BCD' : 'ABC');
/** A number as French writes it, `n` decimals at most: 6,9 — inside a formula. */
const dec = (v, n = 1) => String(Number(v.toFixed(n))).replace('.', '{,}');
/** The same in plain text (a label drawn on the figure). */
export const plainDec = (v, n = 1) => String(Number(v.toFixed(n))).replace('.', ',');
/** A display CUT after `n` decimals, as a calculator's screen shows it before « … ». */
export const cut = (v, n) => Math.floor(v * 10 ** n) / 10 ** n;
const exact = (v, n) => Math.abs(v - Number(v.toFixed(n))) < 1e-9;
/** « = 5 » or « ≈ 6,9 ». */
const eq = (v, n) => `${exact(v, n) ? '=' : '\\approx'} ${dec(v, n)}`;
/** A value with its unit, in a formula: a length (one decimal), an angle (a whole number of degrees). */
const valueTex = (item, v, unit = 'm') => (isLen(item) ? `${dec(v, 1)}${T(`${NB}${unit}`)}` : `${dec(v, 0)}^\\circ`);
const eqValue = (item, v, unit) =>
  isLen(item) ? `${eq(v, 1)}${T(`${NB}${unit}`)}` : `${exact(v, 0) ? '=' : '\\approx'} ${dec(v, 0)}^\\circ`;
/** The rounded value he must reach, in tenths (a whole number: what a claim carries). */
const tenthsOf = (v) => Math.round(v * 10);
/** What a question asks for, in tenths. */
export const answerOf = (n) => tenthsOf(n.T[n.t ?? 0][n.want]);

// ───────────────────────── his handles ─────────────────────────
const toolsOf = (G) => G.tools ?? [0, 1, 2];
/** The two things a tool can do, for what is asked: [label, label] in a formula — or null when it does one thing. */
export function opsOf(G, n, his) {
  if (G.ops === false || his.tool < 0 || his.tool === COMP) return null;
  if (his.tool === PYTH) return ['+', '-'];
  if (isLen(n.want)) return ['\\times', '\\div'];
  return [`\\${TOOLS[his.tool]}`, `\\arc${TOOLS[his.tool]}`];
}
export function handlesOf(G, n = null, his = {}) {
  if (G.kind === 'sides') return [...SIDES];
  if (G.kind === 'same') return ['n'];
  if (G.kind === 'ratio') return ['top', 'bottom'];
  if (G.kind === 'seek') return ['deg'];
  if (G.kind === 'round') return n?.digits ? ['u', 't'] : ['u'];
  const duo = (n?.T.length ?? 1) > 1;
  return [...(duo ? ['tri'] : []), 'tool', ...(n && opsOf(G, n, his) ? ['op'] : [])];
}
const isNumber = (G) => G.kind === 'same' || G.kind === 'seek' || G.kind === 'round';
export const isChoice = (G) => !isNumber(G);
/** The values a handle takes: [lo, hi] for a number, the list of its choices for a word. */
export function rangeOf(G, name) {
  if (G.kind === 'sides' || G.kind === 'ratio') return [0, 1, 2];
  if (name === 'tri' || name === 'op') return [0, 1];
  if (name === 'tool') return toolsOf(G);
  if (name === 'deg') return [1, 89];
  if (name === 't') return [0, 9];
  return [0, 99];
}
/** His numbers start at 0 (an angle he seeks at 45°); his words start unsaid (−1). */
export function startHis(G, n) {
  if (G.kind === 'seek') return { deg: 45 };
  if (G.kind === 'step') return { ...(n.T.length > 1 ? { tri: -1 } : {}), tool: -1, op: -1 };
  return Object.fromEntries(handlesOf(G, n).map((k) => [k, isNumber(G) ? 0 : -1]));
}
export function setHandle(G, his, name, v) {
  let next;
  if (isNumber(G)) {
    const [lo, hi] = rangeOf(G, name);
    next = Math.max(lo, Math.min(hi, Math.round(v)));
  } else {
    if (!rangeOf(G, name).includes(v)) return his;
    next = v;
  }
  if (next === his[name]) return his;
  // another tool: what to do with it is asked again
  return name === 'tool' ? { ...his, tool: next, op: -1 } : { ...his, [name]: next };
}
/** The next choice of a word handle (↑ ↓). */
export function stepChoice(G, his, name, dir) {
  const list = rangeOf(G, name);
  const i = list.indexOf(his[name]);
  return list[i < 0 ? (dir > 0 ? 0 : list.length - 1) : (i + dir + list.length) % list.length];
}
/** What is still to choose before a launch: null, or a sentence. */
export function mustChoose(G, n, his) {
  if (G.kind === 'sides') {
    if (SIDES.some((s) => his[s] < 0)) return `Donne d’abord un nom à chacun des trois côtés.`;
    if (new Set(SIDES.map((s) => his[s])).size < 3)
      return `Trois côtés, trois noms différents${NB}: chaque nom sert une fois.`;
    return null;
  }
  if (G.kind === 'ratio') {
    if (his.top < 0 || his.bottom < 0) return `Choisis d’abord le côté du haut et le côté du bas.`;
    if (his.top === his.bottom) return `Un quotient compare deux côtés différents.`;
    return null;
  }
  if (G.kind !== 'step') return null;
  if (n.T.length > 1 && his.tri < 0) return `Dis d’abord dans quel triangle tu travailles.`;
  if (his.tool < 0) return `Choisis d’abord ton outil.`;
  if (opsOf(G, n, his) && his.op < 0) return `Dis aussi ce que tu fais avec cet outil.`;
  return null;
}

// ───────────────────────── what a launch plays ─────────────────────────
/** The acute angle of a triangle that is written on the figure (the first one), or null. */
const knownAngle = (X) => ANGLES.find((k) => X.known.includes(k)) ?? null;
/**
 * What HIS tool computes for the item `want` of the triangle X. → { value, why, uses, corner, lack }
 *   why: null — a number comes out; 'unlinked' — his line does not hold the side asked; 'missing' — it needs an item
 *   the figure does not give (`lack`); 'noangle' — no acute angle is known; 'kind' — the tool gives the other kind of
 *   thing (a length for an angle); 'key' — the direct key on a quotient; 'elsewhere' — the item is not in his triangle.
 */
function calcOf(G, X, want, his, has = true) {
  const tool = his.tool;
  const full = G.ops !== false;
  const out = (o) => ({ value: null, why: null, uses: [], corner: null, lack: null, ...o });
  if (!has) return out({ why: 'elsewhere' });
  const knows = (k) => X.known.includes(k);
  if (isLen(want)) {
    if (tool === COMP) return out({ why: 'kind' });
    if (tool === PYTH) {
      const others = SIDES.filter((s) => s !== want);
      const lack = others.find((s) => !knows(s));
      if (lack) return out({ why: 'missing', lack, uses: others });
      const [x, y] = others.map((s) => X[s]);
      const plus = full ? his.op === 0 : want === 'L';
      const value = plus ? Math.hypot(x, y) : Math.sqrt(Math.abs(x * x - y * y));
      return out({ value, uses: others, plus });
    }
    const corner = knownAngle(X);
    if (!corner) return out({ why: 'noangle' });
    const [p, q] = lineSides(tool, corner);
    if (want !== p && want !== q) return out({ why: 'unlinked', uses: [p, q], corner });
    const other = want === p ? q : p;
    if (!knows(other)) return out({ why: 'missing', lack: other, uses: [p, q], corner });
    const f = FN[tool](rad(X[corner]));
    const times = full ? his.op === 0 : want === p;
    return out({ value: times ? X[other] * f : X[other] / f, uses: [p, q], corner, other, times });
  }
  // an angle is asked
  if (tool === PYTH) return out({ why: 'kind' });
  if (tool === COMP) {
    const other = want === 'a' ? 'c' : 'a';
    if (!knows(other)) return out({ why: 'missing', lack: other, uses: [other] });
    return out({ value: 90 - X[other], uses: [other] });
  }
  const [p, q] = lineSides(tool, want);
  const lack = [p, q].find((s) => !knows(s));
  if (lack) return out({ why: 'missing', lack, uses: [p, q], corner: want });
  const r = X[p] / X[q];
  const inverse = full ? his.op === 1 : true;
  if (!inverse) return out({ value: FN[tool](rad(r)), why: 'key', uses: [p, q], corner: want, ratio: r });
  // a cosine or a sine never exceeds 1 (a rounding may); a tangent may
  return out({ value: deg(ARC[tool](tool === 2 ? r : Math.min(r, 1))), uses: [p, q], corner: want, ratio: r });
}

/** What a launch plays. `ok`; `why`: what does not hold; `values`: what a claim reads. */
export function outcomeOf(G, n, his) {
  if (G.kind === 'sides') {
    const R = rolesOf(n.corner);
    const mine = (role) => SIDES.find((s) => his[s] === ROLES.indexOf(role));
    const why = mine('hyp') !== R.hyp ? 'hyp' : mine('adj') !== R.adj ? 'adj' : null;
    return {
      ok: !why,
      why,
      mine: { hyp: mine('hyp'), adj: mine('adj'), opp: mine('opp') },
      values: SIDES.map((s) => his[s]),
    };
  }
  if (G.kind === 'same') {
    const X = n.T[0];
    const long = n.k * X.L;
    const right = n.k * X[n.want];
    const reach = his.n > 0 && his.n < long;
    // the angle HIS cable makes with the ground
    const angle = reach ? deg(n.want === 'h' ? Math.asin(his.n / long) : Math.acos(his.n / long)) : null;
    const ok = his.n === right;
    return { ok, why: ok ? null : reach ? 'angle' : 'reach', long, angle, values: [his.n] };
  }
  if (G.kind === 'ratio') {
    const [p, q] = lineSides(n.line, n.corner);
    const top = SIDES[his.top];
    const bottom = SIDES[his.bottom];
    const X = n.T[0];
    const ok = top === p && bottom === q;
    return { ok, why: ok ? null : 'ratio', top, bottom, value: X[top] / X[bottom], values: [his.top, his.bottom] };
  }
  if (G.kind === 'seek') {
    const right = Math.round(n.T[0][n.corner]);
    const ok = his.deg === right;
    return { ok, why: ok ? null : 'ray', side: Math.sign(his.deg - right), values: [his.deg] };
  }
  if (G.kind === 'round') {
    const k = 10 ** n.digits;
    const said = his.u + (n.digits ? his.t / 10 : 0);
    const right = Math.round(n.value * k) / k;
    const lo = Math.floor(n.value * k) / k;
    const near = Math.abs(said - lo) < EPS || Math.abs(said - (lo + 1 / k)) < EPS;
    const ok = Math.abs(said - right) < EPS;
    return {
      ok,
      why: ok ? null : near ? 'far' : 'out',
      said,
      lo,
      hi: lo + 1 / k,
      values: [his.u, n.digits ? his.t : 0],
    };
  }
  // a step
  const t = n.t ?? 0;
  const mine = n.T.length > 1 ? his.tri : 0;
  const X = n.T[mine];
  // BC belongs to both triangles of a mast
  const has = mine === t || n.want === 'h';
  const calc = calcOf(G, X, n.want, his, has);
  const right = n.T[t][n.want];
  const ok = !calc.why && Math.abs(calc.value - right) < EPS;
  const off = calc.value === null ? 999 : Math.min(tenthsOf(Math.abs(calc.value)), 998);
  return {
    ...calc,
    ok,
    why: calc.why ?? (ok ? null : 'value'),
    tri: mine,
    side: calc.value === null ? 0 : Math.sign(calc.value - right),
    // a claim reads the result in tenths; a result that is off never reads as the right one
    values: [ok ? tenthsOf(right) : off === tenthsOf(right) ? 999 : off],
  };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { test: role, item, pass } — a side he named is tried; { lit: [items], t } — sides lit; { calc: tex } — the
 *   calculator's screen; { draw: { item, value, t } } — a side or an angle drawn at HIS value; { cable: { n } } — the
 *   second cable stretched; { ray: deg } — his ray; { zoom: true } — the ruler between the two neighbours.
 */
export function playOf(G, n, his, o, unit = 'm') {
  const frames = [];
  if (G.kind === 'sides') {
    frames.push({ test: 'hyp', item: o.mine.hyp, pass: o.why !== 'hyp' });
    if (o.why === 'hyp') return frames;
    frames.push({ test: 'adj', item: o.mine.adj, pass: o.why !== 'adj' });
    if (o.why === 'adj') return frames;
    frames.push({ test: 'opp', item: o.mine.opp, pass: true });
    return frames;
  }
  if (G.kind === 'same') return [{ cable: { n: his.n } }];
  if (G.kind === 'ratio') {
    const X = n.T[0];
    return [
      { lit: [o.top], t: 0 },
      { lit: [o.top, o.bottom], t: 0 },
      { lit: [o.top, o.bottom], t: 0, calc: `${dec(X[o.top])} \\div ${dec(X[o.bottom])} ${eq(o.value, 2)}` },
    ];
  }
  if (G.kind === 'seek') return [{ ray: his.deg }];
  if (G.kind === 'round') return [{ zoom: true }];
  if (o.why === 'elsewhere' || o.why === 'kind' || o.why === 'noangle') return [{ lit: [], t: o.tri }];
  frames.push({ lit: o.uses, t: o.tri });
  if (o.why === 'unlinked' || o.why === 'missing' || G.ops === false) return frames;
  const calc = calcTex(G, n, his, o, unit);
  frames.push({ lit: o.uses, t: o.tri, calc });
  if (o.why !== 'key')
    frames.push({ lit: o.uses, t: o.tri, calc, draw: { item: n.want, value: o.value, t: n.t ?? 0 } });
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, n) {
  if (G.kind === 'sides') {
    const R = rolesOf(n.corner);
    return Object.fromEntries(SIDES.map((s) => [s, ROLES.findIndex((r) => R[r] === s)]));
  }
  if (G.kind === 'same') return { n: n.k * n.T[0][n.want] };
  if (G.kind === 'ratio') {
    const [p, q] = lineSides(n.line, n.corner);
    return { top: SIDES.indexOf(p), bottom: SIDES.indexOf(q) };
  }
  if (G.kind === 'seek') return { deg: Math.round(n.T[0][n.corner]) };
  if (G.kind === 'round') {
    const tenths = Math.round(n.value * 10 ** n.digits) * (n.digits ? 1 : 10);
    return n.digits ? { u: Math.floor(tenths / 10), t: tenths % 10 } : { u: tenths / 10 };
  }
  const t = n.t ?? 0;
  const tris = n.T.length > 1 ? [t, 1 - t] : [0];
  for (const tri of tris)
    for (const tool of toolsOf(G))
      for (const op of [0, 1]) {
        const his = { ...(n.T.length > 1 ? { tri } : {}), tool, op };
        if (outcomeOf(G, n, his).ok) return opsOf(G, n, his) ? his : { ...his, op: -1 };
      }
  throw new Error(`slope: no tool finds ${n.want} (${JSON.stringify(n.T.map((X) => X.known))})`);
}

// ───────────────────────── the formula line ─────────────────────────
const fnTex = (tool, corner, X, t) =>
  `\\${TOOLS[tool]} ${X.known.includes(corner) ? `${dec(X[corner], 0)}^\\circ` : nameOf(corner, t)}`;
/** The calculation HIS tool makes, written with the figure's numbers (a film frame, the line after a launch). */
function calcTex(G, n, his, o, unit = 'm') {
  const X = n.T[o.tri];
  const want = n.want;
  if (isLen(want)) {
    if (his.tool === PYTH) {
      const [x, y] = o.uses.map((s) => X[s]).sort((u, v) => v - u);
      return `\\sqrt{${dec(x)}^2 ${o.plus ? '+' : '-'} ${dec(y)}^2} ${eqValue(want, o.value, unit)}`;
    }
    return `${dec(X[o.other])} ${o.times ? '\\times' : '\\div'} ${fnTex(his.tool, o.corner, X, o.tri)} ${eqValue(want, o.value, unit)}`;
  }
  if (his.tool === COMP) return `90^\\circ - ${dec(X[o.uses[0]], 0)}^\\circ = ${dec(o.value, 0)}^\\circ`;
  const quot = `\\dfrac{${dec(X[o.uses[0]])}}{${dec(X[o.uses[1]])}}`;
  if (o.why === 'key') return `\\${TOOLS[his.tool]}\\left(${quot}\\right) ${eq(o.value, 2)}`;
  return `\\arc${TOOLS[his.tool]}\\left(${quot}\\right) ${eqValue(want, o.value, unit)}`;
}
/** The definition of a line for an acute angle, in letters: « \cos\widehat{BAC} = \dfrac{AB}{AC} ». */
const lineTex = (line, corner, t = 0) => {
  const [p, q] = lineSides(line, corner);
  return `\\${TOOLS[line]} ${nameOf(corner, t)} = \\dfrac{${nameOf(p, t)}}{${nameOf(q, t)}}`;
};
/** What a tool says in letters, in triangle t: a line's quotient, Pythagoras' equality, the sum of the acute angles. */
const toolTex = (tool, corner, t) =>
  tool === PYTH
    ? `${nameOf('L', t)}^2 = ${nameOf('d', t)}^2 + ${nameOf('h', t)}^2`
    : tool === COMP
      ? `${nameOf('a', t)} + ${nameOf('c', t)} = 90^\\circ`
      : lineTex(tool, corner, t);
/** The formula line, on top, with HIS choices — never the calculation itself before the launch. */
export function askTex(G, n, his, unit = 'm') {
  if (G.kind === 'sides')
    return `${T('angle ')}${nameOf(n.corner)} \\qquad ${SIDES.map((s) => `${nameOf(s)} : ${T(his[s] < 0 ? '…' : ROLE_NAMES[his[s]])}`).join(' \\quad ')}`;
  if (G.kind === 'same') {
    const X = n.T[0];
    return `\\dfrac{${dec(X[n.want])}}{${dec(X.L)}} = \\dfrac{${his.n || '?'}}{${dec(n.k * X.L)}} \\;?`;
  }
  if (G.kind === 'ratio') {
    const side = (i) => (i < 0 ? '\\ldots' : nameOf(SIDES[i]));
    return `\\${TOOLS[n.line]} ${nameOf(n.corner)} = \\dfrac{${side(his.top)}}{${side(his.bottom)}} \\;?`;
  }
  if (G.kind === 'seek') {
    const X = n.T[0];
    const [p, q] = lineSides(n.line, n.corner);
    return `\\dfrac{${nameOf(p)}}{${nameOf(q)}} = \\dfrac{${dec(X[p])}}{${dec(X[q])}} ${eq(X[p] / X[q], 3)} \\qquad \\${TOOLS[n.line]} ${his.deg}^\\circ ${eq(FN[n.line](rad(his.deg)), 3)}`;
  }
  if (G.kind === 'round') {
    const said = n.digits ? `${his.u}{,}${his.t}` : `${his.u}`;
    return `${dec(cut(n.value, 6), 6)}\\ldots \\approx ${said}${n.unit === '°' ? '^\\circ' : T(`${NB}${n.unit ?? unit}`)} \\;?`;
  }
  const name = nameOf(n.want, n.t ?? 0);
  const tool = his.tool;
  if (tool < 0) return `${name} = \\;?`;
  const ops = opsOf(G, n, his);
  const op = ops && his.op >= 0 ? ops[his.op] : null;
  if (tool === COMP) return `${name} = 90^\\circ - \\ldots \\;?`;
  if (!ops) return `${name} : \\; ${tool === PYTH ? T('Pythagore') : `\\${TOOLS[tool]}`} \\;?`;
  if (tool === PYTH) return `${name} = \\sqrt{\\ldots^2 \\; ${op ?? '\\square'} \\; \\ldots^2} \\;?`;
  if (isLen(n.want)) return `${name} = \\ldots \\; ${op ?? '\\square'} \\; \\${TOOLS[tool]}(\\ldots) \\;?`;
  return `${name} = ${op ?? '\\square'}\\left(\\dfrac{\\ldots}{\\ldots}\\right) \\;?`;
}
/** The formula line once the launch is played. A miss writes what HIS choice does, never the answer. */
export function holdTex(G, n, o, his, unit = 'm') {
  if (G.kind === 'sides') {
    if (!o.ok) return `${nameOf(o.mine[o.why])} : ${T(`${ROLE_NAMES[ROLES.indexOf(o.why)]} ?`)}`;
    return `${T('angle ')}${nameOf(n.corner)} \\qquad ${ROLES.map((r) => `${nameOf(o.mine[r])} : ${T(ROLE_NAMES[ROLES.indexOf(r)])}`).join(' \\quad ')}`;
  }
  if (G.kind === 'same') {
    const X = n.T[0];
    const pair = `\\dfrac{${dec(X[n.want])}}{${dec(X.L)}}`;
    const mine = `\\dfrac{${his.n}}{${dec(o.long)}}`;
    return o.ok ? `${pair} = ${mine} = ${dec(X[n.want] / X.L, 2)}` : `${pair} \\neq ${mine}`;
  }
  if (G.kind === 'ratio') {
    const X = n.T[0];
    const mine = `\\dfrac{${nameOf(o.top)}}{${nameOf(o.bottom)}}`;
    const value = `\\dfrac{${dec(X[o.top])}}{${dec(X[o.bottom])}} ${eq(o.value, 2)}`;
    return o.ok ? `\\${TOOLS[n.line]} ${nameOf(n.corner)} = ${mine} = ${value}` : `${mine} = ${value}`;
  }
  if (G.kind === 'seek') {
    const X = n.T[0];
    const [p, q] = lineSides(n.line, n.corner);
    const line = `\\${TOOLS[n.line]} ${his.deg}^\\circ ${eq(FN[n.line](rad(his.deg)), 3)}`;
    return o.ok
      ? `${line} \\qquad ${nameOf(n.corner)} \\approx ${his.deg}^\\circ`
      : `${line} \\neq ${dec(X[p] / X[q], 3)}`;
  }
  if (G.kind === 'round') {
    const u = n.unit === '°' ? '^\\circ' : T(`${NB}${n.unit ?? unit}`);
    return o.ok
      ? `${dec(cut(n.value, 6), 6)}\\ldots \\approx ${dec(o.said, 1)}${u}`
      : `${dec(o.lo, 1)} < ${dec(cut(n.value, 6), 6)}\\ldots < ${dec(o.hi, 1)}`;
  }
  const name = nameOf(n.want, n.t ?? 0);
  if (o.why === 'elsewhere') return `${name} \\;?`;
  if (o.why === 'kind') return his.tool === PYTH ? T('Pythagore : une longueur') : T('90° − … : un angle');
  if (o.why === 'noangle') return `\\${TOOLS[his.tool]}(\\;?\\;)`;
  if (o.why === 'unlinked' || o.why === 'missing' || G.ops === false) return toolTex(his.tool, o.corner, o.tri);
  return o.ok ? `${name} = ${calcTex(G, n, his, o, unit)}` : calcTex(G, n, his, o, unit);
}
/** A row of his table: what he announced. */
export function rowTex(G, n, o, his, unit = 'm') {
  if (G.kind === 'sides') return SIDES.map((s) => `${nameOf(s)} : ${T(ROLE_SHORT[his[s]])}`).join(' \\;\\; ');
  if (G.kind === 'same') return `${his.n}${T(`${NB}${unit}`)} \\; / \\; ${dec(o.long)}${T(`${NB}${unit}`)}`;
  if (G.kind === 'ratio') return `\\${TOOLS[n.line]} : \\dfrac{${nameOf(o.top)}}{${nameOf(o.bottom)}}`;
  if (G.kind === 'seek') return `${nameOf(n.corner)} : ${his.deg}^\\circ`;
  if (G.kind === 'round') return `${dec(cut(n.value, 2), 2)}\\ldots \\to ${dec(o.said, 1)}`;
  const name = nameOf(n.want, n.t ?? 0);
  const ops = opsOf(G, n, his);
  if (his.tool === COMP) return `${name} : 90^\\circ - \\ldots`;
  if (his.tool === PYTH) return `${name} : ${T('Pythagore')}${ops ? ` \\; (${ops[his.op]})` : ''}`;
  if (!ops) return `${name} : \\${TOOLS[his.tool]}`;
  return isLen(n.want) ? `${name} : ${ops[his.op]} \\; \\${TOOLS[his.tool]}` : `${name} : ${ops[his.op]}`;
}

// ───────────────────────── the words ─────────────────────────
const M = (s) => `$${s}$`;
const sideOf = (item, t) => `le côté ${M(nameOf(item, t))}`;
/** What a line links for an angle, in words: « le côté adjacent et l’hypoténuse ». */
const linkWords = (line) => `${ROLE_THE[LINES[line][0]]} et ${ROLE_THE[LINES[line][1]]}`;
function stepWords(S, G, n, o, his) {
  const t = n.t ?? 0;
  const unit = S.unit;
  const name = M(nameOf(n.want, t));
  const tool = his.tool;
  if (o.why === 'elsewhere')
    return `Tu travailles dans le triangle ${M(triangleName(o.tri))}, et ${name} n’en fait pas partie${NB}: ce triangle ne peut rien te dire sur lui.`;
  if (o.why === 'kind')
    return tool === PYTH
      ? `Le théorème de Pythagore relie les trois longueurs d’un triangle rectangle${NB}: il ne donne pas un angle.`
      : `«${NB}$90^\\circ - \\ldots$${NB}» donne l’autre angle aigu${NB}: ce n’est pas une longueur.`;
  if (o.why === 'noangle')
    return `${LINE_WORD[tool]} est celui d’un angle aigu, et aucun angle aigu n’est connu dans ce triangle.`;
  if (o.why === 'unlinked')
    return `${LINE_WORD[tool]} de l’angle ${M(nameOf(o.corner, o.tri))} relie ${linkWords(tool)}${NB}: ${sideOf(o.uses[0], o.tri)} et ${sideOf(o.uses[1], o.tri)}. La longueur cherchée, ${name}, n’y est pas.`;
  if (o.why === 'missing') {
    const lack = M(nameOf(o.lack, o.tri));
    if (tool === PYTH)
      return `Le théorème de Pythagore demande deux longueurs connues, et ${lack} ne l’est pas dans ce triangle.`;
    if (tool === COMP)
      return `«${NB}$90^\\circ - \\ldots$${NB}» part de l’autre angle aigu, et ${lack} n’est pas connu.`;
    return `${LINE_WORD[tool]} de l’angle ${M(nameOf(o.corner, o.tri))} relie ${sideOf(o.uses[0], o.tri)} et ${sideOf(o.uses[1], o.tri)}${NB}: il te faudrait ${lack}, qui n’est pas connu.`;
  }
  if (G.ops === false) {
    if (tool === PYTH)
      return `Deux longueurs connues, la troisième cherchée${NB}: le théorème de Pythagore relie les trois côtés, sans aucun angle.`;
    if (tool === COMP)
      return `Les deux angles aigus d’un triangle rectangle font $90^\\circ$ à eux deux${NB}: l’un donne l’autre.`;
    const [p, q] = o.uses;
    return `${LINE_WORD[tool]} de l’angle ${M(nameOf(o.corner, o.tri))} relie ${sideOf(p, o.tri)} et ${sideOf(q, o.tri)}${NB}: ${isLen(n.want) ? 'la longueur connue et la longueur cherchée' : 'les deux longueurs connues'}.`;
  }
  if (o.why === 'key')
    return `La touche ${M(`\\${TOOLS[tool]}`)} part d’un angle et donne un quotient. Ici tu lui donnes un quotient${NB}: elle affiche ${M(dec(o.value, 2))}, ce n’est pas une mesure d’angle.`;
  if (o.why === 'value') {
    if (!isLen(n.want))
      return `Ton calcul donne ${M(valueTex(n.want, o.value))}${NB}: tracé avec cet angle, le rayon ne passe pas par le sommet.`;
    const what = M(valueTex(n.want, o.value, unit));
    if (n.want === 'L')
      return o.side > 0
        ? `Ton calcul donne ${what}${NB}: à cette longueur, ${sideOf('L', t)} dépasse son point d’arrivée. Le triangle ne se ferme pas.`
        : `Ton calcul donne ${what}${NB}: à cette longueur, ${sideOf('L', t)} n’atteint pas son point d’arrivée. Le triangle ne se ferme pas.`;
    return o.side > 0
      ? `Ton calcul donne ${what}${NB}: tracé à cette longueur, ${sideOf(n.want, t)} dépasse le sommet. Le triangle ne se ferme pas.`
      : `Ton calcul donne ${what}${NB}: tracé à cette longueur, ${sideOf(n.want, t)} s’arrête avant le sommet. Le triangle ne se ferme pas.`;
  }
  // it holds
  if (isLen(n.want)) {
    const found = M(`${nameOf(n.want, t)} ${eqValue(n.want, o.value, unit)}`);
    if (tool === PYTH)
      return `Le triangle se ferme${NB}: ${found}. ${o.plus ? 'L’hypoténuse se calcule en ajoutant les deux carrés.' : 'Un côté de l’angle droit se calcule en retirant un carré à celui de l’hypoténuse.'}`;
    return `Le triangle se ferme${NB}: ${found}. La longueur cherchée est ${o.times ? 'en haut' : 'en bas'} du quotient${NB}: on ${o.times ? 'multiplie' : 'divise'}.`;
  }
  if (tool === COMP)
    return `Les deux angles aigus font $90^\\circ$ à eux deux${NB}: ${M(`${nameOf(n.want, t)} = ${dec(o.value, 0)}^\\circ`)}.`;
  return `Le rayon passe par le sommet${NB}: ${M(`${nameOf(n.want, t)} ${eqValue(n.want, o.value)}`)}. La touche ${M(`\\arc${TOOLS[tool]}`)} remonte du quotient à l’angle.`;
}
/** What Zéro says of a launch. A miss says what the world does with HIS choice, never the answer. */
export function runWords(S, G, n, o, his) {
  const unit = S.unit;
  if (G.kind === 'sides') {
    const corner = M(nameOf(n.corner));
    if (o.why === 'hyp')
      return `Tu nommes hypoténuse ${sideOf(o.mine.hyp)}${NB}: ce côté touche l’angle droit. L’hypoténuse, elle, ne le touche pas.`;
    if (o.why === 'adj')
      return `Tu nommes côté adjacent ${sideOf(o.mine.adj)}${NB}: ce côté ne touche pas l’angle ${corner}. «${NB}Adjacent${NB}» veut dire «${NB}qui touche${NB}».`;
    return `Pour l’angle ${corner}${NB}: l’hypoténuse ${M(nameOf(o.mine.hyp))} est en face de l’angle droit, le côté adjacent ${M(nameOf(o.mine.adj))} touche l’angle, le côté opposé ${M(nameOf(o.mine.opp))} est en face de lui.`;
  }
  if (G.kind === 'same') {
    const X = n.T[0];
    const what = n.want === 'h' ? 'une plateforme à' : 'un ancrage à';
    if (o.why === 'reach')
      return `Un câble de ${M(dec(o.long))}${NB}${unit} ne peut pas se tendre avec ${what} ${M(his.n)}${NB}${unit}${NB}: il ne ferme aucun triangle.`;
    if (o.why === 'angle')
      return `Avec ${what} ${M(his.n)}${NB}${unit}, ton câble fait un angle de ${M(`${dec(o.angle, 0)}^\\circ`)} avec le sol${NB}: ce n’est pas la pente du premier câble.`;
    return `Même angle, même quotient${NB}: ${M(`\\dfrac{${dec(X[n.want])}}{${dec(X.L)}} = \\dfrac{${his.n}}{${dec(o.long)}} = ${dec(X[n.want] / X.L, 2)}`)}. Les deux câbles ont la même pente.`;
  }
  if (G.kind === 'ratio') {
    const mine = `${ROLE_THE[roleOf(n.corner, o.top)]} par ${ROLE_THE[roleOf(n.corner, o.bottom)]}`;
    const value = M(`\\dfrac{${nameOf(o.top)}}{${nameOf(o.bottom)}} ${eq(o.value, 2)}`);
    if (!o.ok)
      return `Tu divises ${mine}${NB}: ${value}. Ce n’est pas ce que la calculatrice affiche pour ${M(`\\${TOOLS[n.line]} ${nameOf(n.corner)}`)}.`;
    return `${LINE_WORD[n.line]} de l’angle ${M(nameOf(n.corner))}, c’est ${mine}${NB}: ${value}.`;
  }
  if (G.kind === 'seek') {
    if (o.ok)
      return `Ton rayon passe par le sommet${NB}: l’angle ${M(nameOf(n.corner))} mesure environ ${M(`${his.deg}^\\circ`)}. Par essais, c’est long${NB}: la calculatrice a une touche pour cela.`;
    const up = o.side > 0 === (n.corner === 'a');
    return `Avec ${M(`${his.deg}^\\circ`)}, ton rayon passe ${up ? 'au-dessus' : 'en dessous'} du sommet. Compare les deux nombres de la ligne du haut.`;
  }
  if (G.kind === 'round') {
    const what = n.digits ? 'dixième' : 'nombre entier';
    const whats = n.digits ? 'dixièmes' : 'nombres entiers';
    if (o.why === 'out')
      return `${M(dec(o.said, 1))} n’est pas l’un des deux ${whats} qui encadrent la valeur affichée.`;
    if (o.why === 'far')
      return `${M(dec(o.said, 1))} encadre bien la valeur affichée, mais l’autre ${what} voisin en est plus près.`;
    return `${M(dec(o.said, 1))} est le ${what} le plus proche de la valeur affichée${NB}: c’est son arrondi ${n.digits ? 'au dixième' : 'à l’unité'}.`;
  }
  return stepWords(S, G, n, o, his);
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
/**
 * The next question of a pool. A question that `follows` the one before it (it WRITES what that one asked: a measure
 * found, carried to the next step) is dealt only after a hit: after a miss it is skipped, so nothing he missed is told.
 */
export const nextIndex = (pool, i, ok = true) => {
  let next = (i + 1) % pool.length;
  if (!ok) for (let k = 0; k < pool.length && pool[next].follows; k += 1) next = (next + 1) % pool.length;
  return next;
};

const SKINS = ['zip', 'ladder', 'mast', 'slide'];
const fail = (why) => {
  throw new Error(`slope: ${why}`);
};
export function checkSlope(spec) {
  if (!spec?.goals?.length) fail('a place has goals');
  const S = { host: 'Le moniteur', unit: 'm', skin: 'zip', ...spec };
  if (!SKINS.includes(S.skin)) fail(`skin « ${S.skin} »`);
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    if (G.pool[0].follows) fail(`goal ${g}: the first question follows nothing`);
    if (G.pool.some((n) => n.follows) && G.pool.filter((n) => !n.follows).length < 2)
      fail(`goal ${g}: after a miss ANOTHER question is dealt — two questions at least that follow nothing`);
    if (G.tools && !G.tools.every((t) => whole(t, 0, TOOLS.length - 1)))
      fail(`goal ${g}: tools that exist (${G.tools})`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (G.kind === 'round') {
        const scaled = n.value * 10 ** n.digits;
        if (!(n.value > 0 && n.value < 99) || ![0, 1].includes(n.digits))
          fail(`${where}: a value under 99, rounded to the unit or the tenth`);
        if (Math.abs(scaled - Math.round(scaled)) < 0.02) fail(`${where}: a value that is not already rounded`);
        if (Math.abs(scaled - Math.floor(scaled) - 0.5) < 0.02) fail(`${where}: a value that is not half-way`);
        return;
      }
      if (!Array.isArray(n.T) || !whole(n.T.length, 1, 2)) fail(`${where}: one or two triangles`);
      n.T.forEach((X) => {
        if (!(X.d > 0 && X.h > 0 && X.L > 0)) fail(`${where}: a triangle (tri())`);
        if (X.a < 12 || X.a > 78) fail(`${where}: an angle the figure can show (${X.a.toFixed(1)}°)`);
      });
      if (n.T.length > 1 && Math.abs(n.T[0].h - n.T[1].h) > EPS) fail(`${where}: the two triangles share BC`);
      if (G.kind !== 'step' && n.T.length > 1) fail(`${where}: two triangles are for a step`);
      const X = n.T[0];
      if (G.kind === 'sides' || G.kind === 'ratio' || G.kind === 'seek')
        if (!ANGLES.includes(n.corner)) fail(`${where}: a corner (a or c)`);
      if (G.kind === 'ratio' || G.kind === 'seek')
        if (!whole(n.line, 0, 2)) fail(`${where}: a line (0 cos, 1 sin, 2 tan)`);
      if (G.kind === 'ratio') {
        if (!SIDES.every((s) => X.known.includes(s))) fail(`${where}: the three lengths are written`);
        if (new Set(SIDES.map((s) => X[s].toFixed(3))).size < 3) fail(`${where}: three different lengths`);
      }
      if (G.kind === 'seek') {
        if (!lineSides(n.line, n.corner).every((s) => X.known.includes(s)))
          fail(`${where}: the two lengths of the line are written`);
        if (Math.abs(X[n.corner] - Math.round(X[n.corner])) > 0.2)
          fail(`${where}: an angle near a whole number of degrees (${X[n.corner].toFixed(2)})`);
      }
      if (G.kind === 'same') {
        if (!whole(n.k, 2, 5) || !['h', 'd'].includes(n.want))
          fail(`${where}: a cable k times as long, its height or its ground`);
        if (!SIDES.every((s) => X.known.includes(s) && Number.isInteger(X[s])))
          fail(`${where}: three whole lengths, written`);
        if (n.k * X.L > 60) fail(`${where}: a cable of 60 m at most`);
      }
      if (G.kind === 'step') {
        const t = n.t ?? 0;
        if (!n.T[t] || ![...SIDES, ...ANGLES].includes(n.want)) fail(`${where}: an item of a triangle that exists`);
        if (n.T[t].known.includes(n.want)) fail(`${where}: the item asked is not written on the figure`);
        if (isLen(n.want) && n.T[t][n.want] > 99) fail(`${where}: a length under 100`);
        winOf(G, n);
      }
    });
  });
  return S;
}
