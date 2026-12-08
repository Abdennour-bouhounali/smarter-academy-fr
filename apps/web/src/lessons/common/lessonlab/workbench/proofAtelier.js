/**
 * « L’atelier des preuves » (`tools/ProofAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART, tested
 * by `proofAtelier.test.js`. Six benches of one idea — examples suggest, ONE counter-example destroys, only the letter
 * proves: a PROGRAMME DE CALCUL built step by step and run on five numbers and on x (each line written, then reduced);
 * a MAGIC TRICK whose slabs show why; a DUEL of two ways to compute; a HUNT for a counter-example; DOTS that pair up;
 * PATTERNS that grow. Here: polynomials of degree 2 at most, the steps, the lines, the words, the situations, the
 * claims, the dots and the patterns. The expansion of a written product is the slab yard's (`slabYard/engine/poly.js`);
 * the French numbers are the gallery's (`numberGallery/rules.js`) — never rewritten.
 */
import { expand } from '../../gameworld/slabYard/engine/poly';
import { frTex } from '../../gameworld/numberGallery/rules';

const NB = ' ';
const NN = ' ';
const round = (v, p = 9) => Math.round(v * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < 1e-9;
/** A number in TeX (French comma, thin spaces by thousands). */
export const nT = (v) => frTex(round(v, 6));
/** The same, in parentheses when negative (where a letter stood). */
const pT = (v) => (v < 0 ? `(${nT(v)})` : nT(v));

// ───────────────────────── polynomials [c0, c1, c2] ─────────────────────────

const X = [0, 1, 0];
const padd = (a, b) => [0, 1, 2].map((i) => round((a[i] ?? 0) + (b[i] ?? 0)));
const pscale = (a, k) => a.map((c) => round(c * k));
/** The product, or null beyond degree 2 (the atelier stops at x²). */
function pmul(a, b) {
  const out = [0, 0, 0, 0, 0];
  a.forEach((u, i) => b.forEach((v, j) => (out[i + j] += u * v)));
  if (out.slice(3).some((c) => !same(c, 0))) return null;
  return out.slice(0, 3).map((c) => round(c));
}
export const pval = (p, v) => round(p[0] + p[1] * v + p[2] * v * v);
const pequal = (a, b) => a.every((c, i) => same(c, b[i]));
const termsCount = (p) => p.filter((c) => !same(c, 0)).length;
/** A reduced polynomial in TeX, highest power first: « 2x^2 - x + 3 », « 0 ». */
export function polyTex(p, L = 'x') {
  let out = '';
  for (const [c, s] of [
    [p[2], `${L}^2`],
    [p[1], L],
    [p[0], ''],
  ]) {
    if (same(c, 0)) continue;
    const a = Math.abs(c);
    const body = s && same(a, 1) ? s : `${nT(a)}${s}`;
    out += out ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
  }
  return out || '0';
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** The common whole factor of a polynomial with whole coefficients (2x + 6 → 2), 1 when there is none. */
function commonFactor(p) {
  if (!p.every(Number.isInteger) || termsCount(p) < 2) return 1;
  return p.reduce((g, c) => gcd(g, Math.abs(c)), 0) || 1;
}

// ───────────────────────── the steps of a programme ─────────────────────────

/** The kinds of step, in the tray's order. `n` the number a new one carries (null: none). */
export const STEP_KINDS = [
  { k: 'plus', n: 3, face: '+', word: 'ajouter' },
  { k: 'minus', n: 2, face: '-', word: 'soustraire' },
  { k: 'times', n: 2, face: '\\times', word: 'multiplier' },
  { k: 'div', n: 2, face: '\\div', word: 'diviser' },
  { k: 'square', n: null, face: '\\square^2', word: 'au carré' },
  { k: 'addx', n: null, face: '+\\,x', word: '+ départ' },
  { k: 'subx', n: null, face: '-\\,x', word: '− départ' },
  { k: 'timesx', n: null, face: '\\times x', word: '× départ' },
];
export const kindOf = (k) => STEP_KINDS.find((d) => d.k === k);
export const MAX_STEPS = 5;
/** The numbers a step may carry (a division only by numbers that end: its results stay readable). */
const LADDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 50, 100];
const DIV_LADDER = [2, 4, 5, 10];
export function stepNum(st, d) {
  const L = st.k === 'div' ? DIV_LADDER : LADDER;
  const i = L.indexOf(st.n);
  return L[Math.max(0, Math.min(L.length - 1, (i < 0 ? 0 : i) + d))];
}
/** « plus:3|times:2|subx » → steps, each with an id (`tag` + its place). */
export const parseSteps = (str, tag = 's') =>
  str
    ? str.split('|').map((s, i) => {
        const [k, n] = s.split(':');
        return { id: `${tag}${i}`, k, n: kindOf(k).n == null ? null : Number(n) };
      })
    : [];
export const stepsKey = (steps) => steps.map((s) => (s.n == null ? s.k : `${s.k}:${s.n}`)).join('|');

/** One step on a number; `x0` the number chosen at the start. */
function applyStep(st, v, x0) {
  const r = {
    plus: () => v + st.n,
    minus: () => v - st.n,
    times: () => v * st.n,
    div: () => v / st.n,
    square: () => v * v,
    addx: () => v + x0,
    subx: () => v - x0,
    timesx: () => v * x0,
  }[st.k]();
  return round(r);
}
/** A number through the programme: [the start, after step 1, …, the result]. */
export function runSteps(steps, x0) {
  const out = [x0];
  for (const st of steps) out.push(applyStep(st, out.at(-1), x0));
  return out;
}
/** One step on the polynomial of the previous result; null beyond x². */
function stepPoly(st, p) {
  if (st.k === 'plus') return padd(p, [st.n, 0, 0]);
  if (st.k === 'minus') return padd(p, [-st.n, 0, 0]);
  if (st.k === 'times') return pscale(p, st.n);
  if (st.k === 'div') return pscale(p, 1 / st.n);
  if (st.k === 'square') return pmul(p, p);
  if (st.k === 'addx') return padd(p, X);
  if (st.k === 'subx') return padd(p, [0, -1, 0]);
  return pmul(p, X);
}
/** [x, after step 1, …]: the reduced result of each step written with x (null from the step that passes x²). */
export function polysOf(steps) {
  const out = [X];
  for (const st of steps) out.push(out.at(-1) && stepPoly(st, out.at(-1)));
  return out;
}
export const fits = (steps) => steps.length <= MAX_STEPS && polysOf(steps).every(Boolean);

/** The line of one step: the step applied to the WHOLE reduced result before it (parentheses when it is a sum). */
function writtenTex(st, prev, L = 'x') {
  const t = polyTex(prev, L);
  const n = st.n == null ? '' : nT(st.n);
  const sum = termsCount(prev) > 1;
  const neg = !sum && t.startsWith('-');
  const wrap = sum || neg ? `(${t})` : t;
  if (st.k === 'plus') return `${t} + ${n}`;
  if (st.k === 'minus') return `${t} - ${n}`;
  if (st.k === 'addx') return `${t} + ${L}`;
  if (st.k === 'subx') return `${t} - ${L}`;
  if (st.k === 'div') return `${wrap} \\div ${n}`;
  if (st.k === 'square') return t === L ? `${L}^2` : `(${t})^2`;
  if (st.k === 'times') return sum ? `${n}(${t})` : `${n} \\times ${wrap}`;
  return sum || neg ? `${L}(${t})` : `${L} \\times ${t}`;
}
/** The programme with x, line by line: [{ written, reduced, p }] — it stops where x² would be passed. */
export function linesOf(steps, L = 'x') {
  const ps = polysOf(steps);
  const out = [];
  steps.forEach((st, i) => {
    if (!ps[i] || !ps[i + 1]) return;
    out.push({ written: writtenTex(st, ps[i], L), reduced: polyTex(ps[i + 1], L), p: ps[i + 1] });
  });
  return out;
}
/**
 * The whole programme as ONE expression, never reduced (every step wraps what came before): « 2(x + 3) - x ». `sheet`
 * writes a product the spreadsheet way, the factor after: « (A2 + 4) \times 5 - 20 ».
 */
export function rawTex(steps, L = 'x', sheet = false) {
  let e = { t: L, kind: 'x' };
  for (const st of steps) {
    const n = st.n == null ? '' : nT(st.n);
    const par = e.kind === 'sum' || e.kind === 'neg' ? `(${e.t})` : e.t;
    if (st.k === 'plus') e = { t: `${e.t} + ${n}`, kind: 'sum' };
    else if (st.k === 'minus') e = { t: `${e.t} - ${n}`, kind: 'sum' };
    else if (st.k === 'addx') e = { t: `${e.t} + ${L}`, kind: 'sum' };
    else if (st.k === 'subx') e = { t: `${e.t} - ${L}`, kind: 'sum' };
    else if (st.k === 'times')
      e = sheet || e.kind !== 'sum' ? { t: `${par} \\times ${n}`, kind: 'prod' } : { t: `${n}(${e.t})`, kind: 'prod' };
    else if (st.k === 'div') e = { t: `${par} \\div ${n}`, kind: 'prod' };
    else if (st.k === 'square') e = { t: e.kind === 'x' ? `${e.t}^2` : `(${e.t})^2`, kind: 'pow' };
    else e = { t: e.kind === 'sum' ? `(${e.t}) \\times ${L}` : `${par} \\times ${L}`, kind: 'prod' };
  }
  return e.t;
}

// ───────────────────────── the words of a programme ─────────────────────────

const STEP_WORDS = {
  plus: (n) => `j’ajoute $${nT(n)}$`,
  minus: (n) => `je soustrais $${nT(n)}$`,
  times: (n) => `je multiplie par $${nT(n)}$`,
  div: (n) => `je divise par $${nT(n)}$`,
  square: () => 'j’élève au carré',
  addx: () => 'j’ajoute le nombre de départ',
  subx: () => 'je soustrais le nombre de départ',
  timesx: () => 'je multiplie par le nombre de départ',
};
/** One step, said: « j’ajoute 3 ». */
const stepWords = (st) => STEP_WORDS[st.k](st.n);
/** The programme de calcul in words. */
export const programWords = (steps) =>
  steps.length
    ? `Je choisis un nombre, ${steps.map(stepWords).join(', ')}.`
    : `Je choisis un nombre${NB}: aucune étape, il ressort tel quel.`;

/**
 * What the five results SHOW (read on the numbers, not on x): [{ kind, words }]. `const`: all equal; `shift`: the start
 * plus a number; `times`: a number of times the start; `even`: all even; `free`: nothing that simple.
 */
export function observe(nums, outs) {
  if (outs.every((r) => same(r, outs[0])))
    return { kind: 'const', words: `Les cinq résultats valent tous $${nT(outs[0])}$.` };
  const d = round(outs[0] - nums[0]);
  if (outs.every((r, i) => same(r - nums[i], d)))
    return same(d, 0)
      ? { kind: 'shift', words: 'Chaque résultat est le nombre de départ lui-même.' }
      : {
          kind: 'shift',
          words: `Chaque résultat est le nombre de départ ${d > 0 ? 'plus' : 'moins'} $${nT(Math.abs(d))}$.`,
        };
  const i0 = nums.findIndex((v) => !same(v, 0));
  const k = round(outs[i0] / nums[i0]);
  if (outs.every((r, i) => same(r, k * nums[i])))
    return { kind: 'times', words: `Chaque résultat vaut $${nT(k)}$ fois le nombre de départ.` };
  if (nums.every(Number.isInteger) && outs.every((r) => Number.isInteger(r) && r % 2 === 0))
    return { kind: 'even', words: 'Les cinq résultats sont des nombres pairs.' };
  return { kind: 'free', words: 'Les résultats changent avec le nombre de départ.' };
}
/** What x says of EVERY number, from the reduced result. */
export function letterWords(p) {
  if (same(p[1], 0) && same(p[2], 0))
    return `Avec $x$, le résultat se réduit à $${nT(p[0])}$${NB}: il vaut $${nT(p[0])}$ pour tout nombre.`;
  const red = polyTex(p);
  if (same(p[2], 0) && same(p[1], 1))
    return `Avec $x$, le résultat se réduit à $${red}$${NB}: c’est vrai pour tout nombre.`;
  if (same(p[2], 0) && same(p[0], 0))
    return `Avec $x$, le résultat se réduit à $${red}$${NB}: $${nT(p[1])}$ fois le départ, pour tout nombre.`;
  return `Avec $x$, le résultat se réduit à $${red}$${NB}: la même forme donne le résultat de n’importe quel nombre.`;
}
/** « 2x + 6 = 2(x + 3) » when the reduced result has a common whole factor, else null. */
export function factorTex(p, L = 'x') {
  const k = commonFactor(p);
  return k > 1 ? `${polyTex(p, L)} = ${k}(${polyTex(pscale(p, 1 / k), L)})` : null;
}

/** The five numbers he can deal, in turn (« D’autres nombres »). */
export const NUM_SETS = [
  [1, 2, 3, 5, 10],
  [0, -1, -4, 7, 100],
  [0.5, 2.5, -3, 12, 1000],
  [6, 11, 20, 31, 64],
];
export const NUM_RANGE = [-100, 1000];

// ───────────────────────── the magic tricks ─────────────────────────

/**
 * What the magician reads at the end: `const` (every number gives r) or `find` (he turns the result back into the
 * number thought of: x = (r − c0) ÷ c1).
 */
export function magicRead(p, r) {
  if (same(p[1], 0) && same(p[2], 0)) return { kind: 'const', r: p[0] };
  return { kind: 'find', x: round((r - p[0]) / p[1]) };
}
const ORDERS = {
  plus: (n) => `Ajoute $${nT(n)}$.`,
  minus: (n) => `Retire $${nT(n)}$.`,
  times: (n) => `Multiplie par $${nT(n)}$.`,
  div: (n) => `Divise par $${nT(n)}$.`,
  square: () => 'Élève au carré.',
  addx: () => 'Ajoute ton nombre de départ.',
  subx: () => 'Retire ton nombre de départ.',
  timesx: () => 'Multiplie par ton nombre de départ.',
};
/** What the magician says at a step: an order. */
export const orderWords = (st) => ORDERS[st.k](st.n);
/** What the board shows at the end of a trick, in words. */
export function magicWhy(p) {
  const bag = (b) => (b > 1 ? `$${nT(b)}$ sacs` : 'un sac');
  if (same(p[1], 0) && same(p[2], 0))
    return `Les sacs sont partis${NB}: il ne reste que $${nT(p[0])}$, quel que soit le nombre caché dedans.`;
  if (same(p[0], 0)) return `Il reste ${bag(p[1])}${NB}: le magicien divise ton résultat par $${nT(p[1])}$.`;
  return `Il reste ${bag(p[1])} et $${nT(p[0])}$${NB}: le magicien retire $${nT(p[0])}$, puis divise par $${nT(p[1])}$.`;
}
/** The slabs of a polynomial on the trick's board: x² tiles, bags of x, units (tens drawn as bars); null if too many. */
export function slabsOf(p) {
  const [u, b, q] = p;
  const whole = [u, b, q].every(Number.isInteger);
  if (!whole || q < 0 || q > 4 || Math.abs(b) > 12 || Math.abs(u) > 60) return null;
  const a = Math.abs(u);
  return { sq: q, bags: Math.abs(b), negBags: b < 0, tens: Math.floor(a / 10), units: a % 10, neg: u < 0 };
}

// ───────────────────────── the duels: two ways to compute ─────────────────────────

/** [c0, c1, c2] of Σ k·Π(a·x + b), by the slab yard's expansion. */
export const termsPoly = (terms) => {
  const [c2, c1, c0] = expand(terms);
  return [c0, c1, c2].map((c) => round(c));
};
const linTex = (f, L) => polyTex([f[1], f[0], 0], L);
/** Σ k·Π(a·x + b) as it is WRITTEN: « 4(n + 1) - 4 », « x(x + 6) », « (x + 3)^2 - 9 ». */
export function termsTex(terms, L = 'x') {
  let out = '';
  terms.forEach(({ k, f }) => {
    const fs = f.map((g) => linTex(g, L));
    const k0 = Math.abs(k) === 1 && fs.length ? '' : nT(Math.abs(k));
    let body;
    if (fs.length === 2 && fs[0] === fs[1]) body = `${k0}${fs[0] === L ? `${L}^2` : `(${fs[0]})^2`}`;
    else body = `${k0}${fs.map((t) => (t === L ? t : `(${t})`)).join('')}`;
    out += out ? ` ${k < 0 ? '-' : '+'} ${body}` : `${k < 0 ? '-' : ''}${body}`;
  });
  return out || '0';
}
/** Σ k·Π(a·x + b) developed term by term, NOT reduced: « 4n + 4 - 4 ». */
function developTex(terms, L = 'x') {
  let out = '';
  terms.forEach((t) => {
    const p = termsPoly([t]);
    for (const [c, s] of [
      [p[2], `${L}^2`],
      [p[1], L],
      [p[0], ''],
    ]) {
      if (same(c, 0)) continue;
      const a = Math.abs(c);
      const body = s && same(a, 1) ? s : `${nT(a)}${s}`;
      out += out ? ` ${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`;
    }
  });
  return out || '0';
}
/** The lines of a side: written, developed, reduced (a line that repeats the one before is left out). */
export function duelLines(terms, L = 'x') {
  const lines = [termsTex(terms, L), developTex(terms, L), polyTex(termsPoly(terms), L)];
  return lines.filter((t, i) => i === 0 || t !== lines[i - 1]);
}
/** The numbers of the duel's table. */
export const DUEL_XS = [-2, -1, 0, 1, 2, 3, 5, 10];
/** Same reduced form? The numbers where the two agree; the first that separates them (or null). */
export function duelVerdict(a, b, xs) {
  const pa = termsPoly(a);
  const pb = termsPoly(b);
  const agree = xs.filter((v) => same(pval(pa, v), pval(pb, v)));
  const probe = [...xs, ...Array.from({ length: 21 }, (_, i) => i)];
  const witness = pequal(pa, pb) ? null : probe.find((v) => !same(pval(pa, v), pval(pb, v)));
  return { same: pequal(pa, pb), agree, witness: witness ?? null, pa, pb };
}

/** What the duel's table shows, and what the letter says. */
export function duelWords(s, v) {
  const n = DUEL_XS.length;
  const seen =
    v.agree.length === n
      ? `${s.A.who} et ${s.B.who} trouvent le même résultat pour les $${n}$ nombres du tableau.`
      : v.agree.length
        ? `${s.A.who} et ${s.B.who} trouvent le même résultat pour $${v.agree.length}$ des $${n}$ nombres du tableau.`
        : `${s.A.who} et ${s.B.who} ne trouvent jamais le même résultat dans le tableau.`;
  const ra = polyTex(v.pa, s.L);
  if (v.same) return { seen, letter: `Les deux se réduisent à $${ra}$${NB}: le même résultat pour tout nombre.` };
  const w = v.witness;
  return {
    seen,
    letter: `$${ra}$ et $${polyTex(v.pb, s.L)}$ ne sont pas la même forme. Avec $${s.L} = ${nT(w)}$, ${s.A.who} trouve $${nT(pval(v.pa, w))}$ et ${s.B.who} $${nT(pval(v.pb, w))}$${NB}: un contre-exemple.`,
  };
}

// ───────────────────────── the hunt for a counter-example ─────────────────────────

export function smallestFactor(n) {
  if (n < 2) return null;
  for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return d;
  return null;
}
export const isPrime = (n) => n >= 2 && smallestFactor(n) == null;
const primeTex = (v) => {
  if (isPrime(v)) return { ok: true, tex: `${nT(v)} \\text{ est premier}` };
  if (v < 2) return { ok: false, tex: `${nT(v)} \\text{ n’est pas premier}` };
  const d = smallestFactor(v);
  return { ok: false, tex: `${nT(v)} = ${nT(d)} \\times ${nT(v / d)}` };
};
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/**
 * The claims. `values` the numbers of the bench, in the order « Tester le suivant » takes them; `test(v)` → { ok, tex }
 * (tex: the calculation of that number); `why` what the letter says (TeX sentences), shown beside.
 */
export const CLAIMS = {
  euler: {
    L: 'n',
    tex: 'n^2 + n + 41',
    words: `Pour tout entier $n$ positif, $n^2 + n + 41$ est un nombre premier.`,
    values: range(0, 50),
    test: (n) => primeTex(n * n + n + 41),
    why: [
      `$n^2 + n + 41 = n(n + 1) + 41$${NB}: pour $n = 40$, on trouve $40 \\times 41 + 41 = 41 \\times 41$.`,
      `Et pour $n = 41$${NB}: $41 \\times 42 + 41 = 41 \\times 43$.`,
    ],
  },
  odd: {
    L: 'n',
    tex: '2n + 1',
    words: `Pour tout entier $n$ à partir de $1$, $2n + 1$ est un nombre premier.`,
    values: range(1, 30),
    test: (n) => primeTex(2 * n + 1),
    why: [`$2n + 1$ est toujours impair, mais un impair n’est pas toujours premier${NB}: $9 = 3 \\times 3$.`],
  },
  square: {
    L: 'x',
    tex: 'x^2 \\geq x',
    words: 'Le carré d’un nombre est toujours au moins aussi grand que ce nombre.',
    values: [1, 2, 3, 5, 10, 0, -1, -3, 1.5, 0.5, 0.2],
    test: (x) => {
      const q = round(x * x);
      const ok = q >= x - 1e-12;
      return { ok, tex: `${pT(x)}^2 = ${nT(q)} ${ok ? '\\geq' : '<'} ${nT(x)}` };
    },
    why: [`$x^2 - x = x(x - 1)$${NB}: entre $0$ et $1$, $x$ est positif et $x - 1$ négatif, leur produit est négatif.`],
  },
  triple: {
    L: 'x',
    tex: '3x > x',
    words: 'Le triple d’un nombre est toujours plus grand que ce nombre.',
    values: [1, 2, 5, 10, 100, 0.5, 0, -1, -4],
    test: (x) => {
      const t = round(3 * x);
      const ok = t > x;
      return { ok, tex: `3 \\times ${pT(x)} = ${nT(t)} ${ok ? '>' : '\\leq'} ${nT(x)}` };
    },
    why: [`$3x - x = 2x$${NB}: c’est positif seulement quand $x$ est positif.`],
  },
  proved: {
    L: 'n',
    tex: 'n(n + 1)',
    words: `Pour tout entier $n$, $n(n + 1)$ est un nombre pair.`,
    values: range(0, 50),
    test: (n) => {
      const v = n * (n + 1);
      return { ok: v % 2 === 0, tex: `${nT(n)} \\times ${nT(n + 1)} = ${nT(v)} = 2 \\times ${nT(v / 2)}` };
    },
    why: [
      `Si $n$ est pair, $n = 2k$${NB}: $n(n + 1) = 2k(n + 1)$, un double.`,
      `Si $n$ est impair, $n + 1 = 2k$${NB}: $n(n + 1) = 2kn$, encore un double.`,
      `Aucun entier n’échappe à ces deux cas${NB}: c’est une preuve, pour tous les entiers.`,
    ],
  },
};
/** The first number of the bench that does not hold, or null. */
export const firstCounter = (c) => c.values.find((v) => !c.test(v).ok) ?? null;
/** The numbers already tested when a claim opens: the first ones that hold (five at most), never its counter-example. */
export function openDone(c) {
  const i = c.values.indexOf(firstCounter(c));
  return Array.from({ length: Math.min(5, i < 0 ? 5 : i) }, (_, k) => k);
}
/** The first number of the bench not tested yet (its index), or -1. */
export const nextUntested = (c, done) => c.values.findIndex((_, i) => !done.includes(i));
/** What the tested numbers say, in words: the tally, never a verdict on him. */
export function huntWords(c, done) {
  const tested = done.map((i) => c.values[i]);
  const bad = tested.filter((v) => !c.test(v).ok);
  const good = tested.length - bad.length;
  const ex = good > 1 ? `$${good}$ exemples marchent` : 'Un exemple marche';
  if (bad.length) {
    const fall = `$${c.L} = ${nT(bad[0])}$ ne marche pas${NB}: un seul contre-exemple, et l’affirmation tombe.`;
    return good ? `${ex}, mais ${fall}` : fall;
  }
  if (!tested.length) return `Teste un nombre${NB}: touche une case, ou lance la chasse.`;
  return `${ex}${NB}: aucun contre-exemple pour l’instant. Des exemples ne prouvent rien.`;
}

// ───────────────────────── the dots ─────────────────────────

/** The formula of a dots board: the letter identity, then the same with his numbers. */
export function dotsTex(id, q) {
  if (id === 'odd2') {
    const a = 2 * q.m + 1;
    const b = 2 * q.k + 1;
    return {
      letter: '(2m + 1) + (2k + 1) = 2(m + k + 1)',
      nums: `${a} + ${b} = ${a + b} = 2 \\times ${(a + b) / 2}`,
    };
  }
  if (id === 'three') {
    const n = q.n;
    return {
      letter: 'n + (n + 1) + (n + 2) = 3(n + 1)',
      nums: `${n} + ${n + 1} + ${n + 2} = ${3 * n + 3} = 3 \\times ${n + 1}`,
    };
  }
  if (id === 'rect') {
    const n = q.n;
    return {
      letter: 'n(n + 1) = 2 \\times (1 + 2 + \\ldots + n)',
      nums: `${n} \\times ${n + 1} = ${n * (n + 1)} = 2 \\times ${(n * (n + 1)) / 2}`,
    };
  }
  const ab = 10 * q.a + q.b;
  const ba = 10 * q.b + q.a;
  const d = ab - ba;
  return {
    letter: '(10a + b) - (10b + a) = 9(a - b)',
    nums: `${ab} - ${pT(ba)} = ${nT(d)} = 9 \\times ${pT(q.a - q.b)}`,
  };
}
/** What a dots board shows, before and after the gesture (`joined`). */
export function dotsWords(id, q, joined) {
  if (id === 'odd2') {
    const [a, b] = [2 * q.m + 1, 2 * q.k + 1];
    return joined
      ? `Les deux points seuls se sont mis ensemble${NB}: $${a} + ${b}$ tient sur deux rangées pleines, c’est un nombre pair.`
      : `$${a}$ et $${b}$${NB}: deux rangées, et chaque fois un point seul qui dépasse.`;
  }
  if (id === 'three')
    return joined
      ? `Un point est passé de la dernière colonne à la première${NB}: trois colonnes de $${q.n + 1}$ points.`
      : `Trois colonnes de $${q.n}$, $${q.n + 1}$ et $${q.n + 2}$ points, chaque fois un de plus.`;
  if (id === 'rect')
    return joined
      ? `Les deux escaliers sont identiques${NB}: la tablette en contient deux, son nombre de carrés est pair.`
      : `Une tablette de $${q.n}$ rangées de $${q.n + 1}$ carrés, coupée en deux escaliers.`;
  const [ab, ba] = [10 * q.a + q.b, 10 * q.b + q.a];
  const d = Math.abs(q.a - q.b);
  if (!joined) return `$${ab}$ et $${ba}$, les mêmes chiffres dans l’autre ordre.`;
  if (!d) return `Les deux nombres sont les mêmes${NB}: l’écart est $0$, et $0 = 9 \\times 0$.`;
  return `L’écart se range en paquets de $9$${NB}: ${d > 1 ? `$${d}$ paquets` : 'un paquet'}, autant que l’écart des chiffres.`;
}
/** What the letter says of each dots board. */
export const DOT_PROOF = {
  odd2: [
    `Un impair, c’est un double plus $1$${NB}: $2m + 1$ et $2k + 1$.`,
    `Leur somme vaut $2m + 2k + 2$, soit $2(m + k + 1)$${NB}: un double, donc un nombre pair.`,
  ],
  three: [
    `Trois entiers qui se suivent${NB}: $n$, $n + 1$ et $n + 2$.`,
    `Leur somme vaut $3n + 3$, soit $3(n + 1)$${NB}: un multiple de $3$, trois fois celui du milieu.`,
  ],
  rect: [
    `La tablette a $n(n + 1)$ carrés, faite de deux escaliers identiques.`,
    `C’est deux fois le même nombre${NB}: un nombre pair, pour tout entier $n$.`,
  ],
  digits: [
    `Avec les chiffres $a$ et $b$, le nombre vaut $10a + b$${NN}; inversé, il vaut $10b + a$.`,
    `L’écart vaut $9a - 9b$, soit $9(a - b)$${NB}: un multiple de $9$, toujours.`,
  ],
};
/** The bounds of each parameter of the dots. */
export const DOT_RANGES = { m: [0, 6], k: [0, 6], n: [1, 8], a: [1, 9], b: [0, 9] };

// ───────────────────────── the growing patterns ─────────────────────────

/** Matches in a row of n squares, counted three ways; tables in a line and their chairs, three ways. */
export const WAYS = {
  matches: [
    {
      id: 'lea',
      who: 'Léa',
      tex: '1 + 3n',
      count: (n) => 1 + 3 * n,
      say: (n) => `Léa pose une allumette debout, puis $3$ par carré${NB}: $1 + 3 \\times ${n} = ${1 + 3 * n}$.`,
    },
    {
      id: 'hugo',
      who: 'Hugo',
      tex: '4 + 3(n - 1)',
      count: (n) => 4 + 3 * (n - 1),
      say: (n) =>
        `Hugo compte $4$ pour le premier carré, puis $3$ pour chaque autre${NB}: $4 + 3 \\times ${n - 1} = ${1 + 3 * n}$.`,
    },
    {
      id: 'sami',
      who: 'Sami',
      tex: '2n + (n + 1)',
      count: (n) => 2 * n + (n + 1),
      say: (n) =>
        `Sami compte les couchées, $2 \\times ${n}$, puis les debout, $${n} + 1$${NB}: $${2 * n} + ${n + 1} = ${3 * n + 1}$.`,
    },
  ],
  tables: [
    {
      id: 'lea',
      who: 'Zoé',
      tex: '2n + 2',
      count: (n) => 2 * n + 2,
      say: (n) =>
        `Zoé compte $${n}$ chaises de chaque côté, et $2$ aux bouts${NB}: $2 \\times ${n} + 2 = ${2 * n + 2}$.`,
    },
    {
      id: 'hugo',
      who: 'Tom',
      tex: '4n - 2(n - 1)',
      count: (n) => 4 * n - 2 * (n - 1),
      say: (n) =>
        `Tom compte $4$ chaises par table, puis retire les $2$ de chaque jonction${NB}: $4 \\times ${n} - 2 \\times ${n - 1} = ${2 * n + 2}$.`,
    },
    {
      id: 'sami',
      who: 'Rose',
      tex: '2(n + 1)',
      count: (n) => 2 * (n + 1),
      say: (n) => `Rose compte les chaises par paires, face à face${NB}: $2 \\times ${n + 1} = ${2 * n + 2}$.`,
    },
  ],
};
/** What the letter says of the patterns and of the calendar. */
export const PATTERN_PROOF = {
  matches: `Les trois écritures se réduisent à $3n + 1$${NB}: elles comptent pareil pour tout entier $n$.`,
  tables: `Les trois écritures se réduisent à $2n + 2$${NB}: elles comptent pareil pour tout entier $n$.`,
  calendar: [
    `Le jour du milieu s’appelle $n$${NB}: la veille $n - 1$, le lendemain $n + 1$, une semaine avant $n - 7$.`,
    `Les $-8$ et les $+8$, les $-7$ et les $+7$… s’annulent deux à deux${NB}: il reste $9n$.`,
  ],
};
/** The nine days of the square, what they add up to, in words. */
export const calendarWords = (mid) =>
  `Les neuf jours du carré font $${9 * mid}$, et $9 \\times ${mid} = ${9 * mid}$${NB}: neuf fois le jour du milieu.`;
/** The reduced count of a pattern (every way reduces to it). */
export const PATTERN_POLY = { matches: [1, 3, 0], tables: [2, 2, 0] };
export const PATTERN_N = [1, 10];

/** December 2026, Monday first: { offset (empty cells before the 1st), days }. */
export function monthOf(y = 2026, m = 11) {
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  return { offset: (first + 6) % 7, days: new Date(Date.UTC(y, m + 1, 0)).getUTCDate() };
}
export const cellOf = (mo, d) => ({ r: Math.floor((mo.offset + d - 1) / 7), c: (mo.offset + d - 1) % 7 });
/** The days that can sit in the middle of a 3 × 3 square of the month. */
export function middlesOf(mo) {
  const out = [];
  for (let d = 9; d <= mo.days - 8; d += 1) {
    const { c } = cellOf(mo, d);
    if (c >= 1 && c <= 5) out.push(d);
  }
  return out;
}
/** The nine days around a middle n, row by row, as offsets: n − 8 … n + 8. */
export const SQUARE_OFFSETS = [-8, -7, -6, -1, 0, 1, 6, 7, 8];
/** The square moved by a step (±1 a day, ±7 a week): it stays where it was if it would leave the month. */
export function moveSquare(mo, n, d) {
  const t = n + d;
  return middlesOf(mo).includes(t) ? t : n;
}

// ───────────────────────── the situations ─────────────────────────

/**
 * The wall. Each situation belongs to one bench (`view`); picking it opens that bench. « À moi » is first.
 * programme: `steps`, `sheet` (a spreadsheet's column); magie: `steps`, `secret`, `range`, `reveal`;
 * duel: `L`, `A`, `B` ({ who, how, terms }); chasse: `claim`; points: `dots`, `q`; motifs: `pattern`.
 */
export const SITUATIONS = [
  {
    id: 'free',
    view: 'programme',
    icon: '✏️',
    name: 'À moi',
    line: 'Ton programme, tes étapes',
    steps: 'plus:3|times:2|subx',
  },
  {
    id: 'sheet',
    view: 'programme',
    icon: '📊',
    name: 'La colonne du tableur',
    line: 'Une formule recopiée vers le bas',
    steps: 'plus:4|times:5|minus:20',
    sheet: true,
  },
  {
    id: 'detour',
    view: 'programme',
    icon: '🔁',
    name: 'Le détour du carré',
    line: `Cinq étapes… pour rien${NN}?`,
    steps: 'plus:1|square|subx|subx|minus:1',
  },
  {
    id: 'even',
    view: 'programme',
    icon: '🧮',
    name: `Toujours pair${NN}?`,
    line: 'Un nombre fois son suivant',
    steps: 'plus:1|timesx',
  },
  {
    id: 'magic7',
    view: 'magie',
    icon: '🎩',
    name: 'Le magicien',
    line: `«${NB}Tu trouves toujours 7${NN}!${NB}»`,
    steps: 'plus:3|times:2|plus:8|div:2|subx',
    secret: 12,
    range: [1, 50],
  },
  {
    id: 'receipt',
    view: 'magie',
    icon: '🧾',
    name: 'Le ticket de caisse',
    line: 'Le total en euros, sans les centimes',
    steps: 'times:2|plus:10|div:2|subx',
    secret: 23,
    range: [1, 99],
  },
  {
    id: 'age',
    view: 'magie',
    icon: '🎂',
    name: 'L’âge deviné',
    line: 'Le magicien lit ton âge',
    steps: 'times:2|plus:10|times:5|minus:50',
    secret: 14,
    range: [8, 99],
    reveal: (x) => `Tu as $${nT(x)}$${NB}ans${NN}!`,
  },
  {
    id: 'promo',
    view: 'duel',
    icon: '🎵',
    name: 'L’abonnement musique',
    line: `9${NB}€ par mois, le premier offert`,
    L: 'x',
    unit: 'mois',
    A: { who: 'Inès', how: `Elle paie tous les mois sauf le premier.`, terms: [{ k: 9, f: [[1, -1]] }] },
    B: {
      who: 'Malik',
      how: `Il paie tous les mois, puis retire $9$${NB}€.`,
      terms: [
        { k: 9, f: [[1, 0]] },
        { k: -9, f: [] },
      ],
    },
  },
  {
    id: 'fence',
    view: 'duel',
    icon: '🪵',
    name: 'La clôture du potager',
    line: 'Un carré, un poteau tous les mètres',
    L: 'n',
    A: {
      who: 'Léa',
      how: `$n + 1$ poteaux par côté, moins les coins comptés deux fois.`,
      terms: [
        { k: 4, f: [[1, 1]] },
        { k: -4, f: [] },
      ],
    },
    B: { who: 'Hugo', how: `$n$ poteaux par côté, sans recompter un coin.`, terms: [{ k: 4, f: [[1, 0]] }] },
  },
  {
    id: 'recipes',
    view: 'duel',
    icon: '🧪',
    name: 'Deux programmes',
    line: 'Celui de Chloé, celui de Yanis',
    L: 'x',
    A: {
      who: 'Chloé',
      how: 'Multiplier un nombre par ce nombre augmenté de 6.',
      terms: [
        {
          k: 1,
          f: [
            [1, 0],
            [1, 6],
          ],
        },
      ],
    },
    B: {
      who: 'Yanis',
      how: 'Ajouter 3, élever au carré, retirer 9.',
      terms: [
        {
          k: 1,
          f: [
            [1, 3],
            [1, 3],
          ],
        },
        { k: -9, f: [] },
      ],
    },
  },
  {
    id: 'trap',
    view: 'duel',
    icon: '🪤',
    name: 'Le piège du carré',
    line: `Égaux pour 0… et ensuite${NN}?`,
    L: 'x',
    A: {
      who: 'Emma',
      how: 'Ajouter 3, puis élever au carré.',
      terms: [
        {
          k: 1,
          f: [
            [1, 3],
            [1, 3],
          ],
        },
      ],
    },
    B: {
      who: 'Lucas',
      how: 'Élever au carré, puis ajouter 9.',
      terms: [
        {
          k: 1,
          f: [
            [1, 0],
            [1, 0],
          ],
        },
        { k: 9, f: [] },
      ],
    },
  },
  {
    id: 'twins',
    view: 'duel',
    icon: '👯',
    name: 'Presque jumeaux',
    line: 'Égaux pour 1 et pour 2',
    L: 'x',
    A: {
      who: 'Jade',
      how: 'Élever au carré, puis ajouter 2.',
      terms: [
        {
          k: 1,
          f: [
            [1, 0],
            [1, 0],
          ],
        },
        { k: 2, f: [] },
      ],
    },
    B: { who: 'Nathan', how: 'Multiplier par 3.', terms: [{ k: 3, f: [[1, 0]] }] },
  },
  {
    id: 'euler',
    view: 'chasse',
    icon: '🔢',
    name: 'Le nombre premier de 41',
    line: `Premier… jusqu’où${NN}?`,
    claim: 'euler',
  },
  {
    id: 'odd',
    view: 'chasse',
    icon: '🧱',
    name: 'Les impairs premiers',
    line: `3, 5, 7… et ensuite${NN}?`,
    claim: 'odd',
  },
  {
    id: 'square',
    view: 'chasse',
    icon: '🟪',
    name: 'Le carré plus grand',
    line: `Même entre 0 et 1${NN}?`,
    claim: 'square',
  },
  {
    id: 'triple',
    view: 'chasse',
    icon: '✖️',
    name: 'Le triple plus grand',
    line: `Tripler, c’est grandir${NN}?`,
    claim: 'triple',
  },
  {
    id: 'proved',
    view: 'chasse',
    icon: '✅',
    name: 'Le produit de deux voisins',
    line: `Pair, à chaque fois${NN}?`,
    claim: 'proved',
  },
  {
    id: 'odd2',
    view: 'points',
    icon: '⚫',
    name: 'Deux impairs',
    line: 'Leurs points seuls font la paire',
    dots: 'odd2',
  },
  {
    id: 'three',
    view: 'points',
    icon: '🪜',
    name: 'Trois à la suite',
    line: 'Trois entiers qui se suivent',
    dots: 'three',
  },
  { id: 'rect', view: 'points', icon: '🍫', name: 'La tablette', line: 'Deux escaliers identiques', dots: 'rect' },
  {
    id: 'digits',
    view: 'points',
    icon: '🔄',
    name: 'Les chiffres inversés',
    line: `52 − 25 = 27, et 27 = 3 × 9`,
    dots: 'digits',
  },
  {
    id: 'matches',
    view: 'motifs',
    icon: '🔥',
    name: 'La rangée d’allumettes',
    line: '3 allumettes par carré de plus',
    pattern: 'matches',
  },
  {
    id: 'tables',
    view: 'motifs',
    icon: '🍽️',
    name: 'Tables et chaises',
    line: 'Des tables mises bout à bout',
    pattern: 'tables',
  },
  {
    id: 'calendar',
    view: 'motifs',
    icon: '📅',
    name: 'Le carré du calendrier',
    line: '9 jours, 9 fois le milieu',
    pattern: 'calendar',
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
export const VIEWS = [
  { id: 'programme', label: 'Programme' },
  { id: 'magie', label: 'Magie' },
  { id: 'duel', label: 'Duel' },
  { id: 'chasse', label: 'Contre-exemple' },
  { id: 'points', label: 'Points' },
  { id: 'motifs', label: 'Motifs' },
];
/** The situation a bench opens on. */
export const FIRST_OF = Object.fromEntries(VIEWS.map((v) => [v.id, SITUATIONS.find((s) => s.view === v.id).id]));
