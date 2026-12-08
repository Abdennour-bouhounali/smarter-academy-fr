// Outils de l'oracle pour l'unité 3 « الحساب الحرفي ».
//
// L'oracle doit RECALCULER chaque réponse sans lire le contenu ni réutiliser
// le code testé : ce petit calcul polynomial à coefficients RATIONNELS exacts
// est écrit ici, indépendant de packages/core/arithmetic/polynomials.js.
//
//   const A = poly.x.add(2).mul(poly.x.mul(3).sub(1));   // (x + 2)(3x − 1)
//   A.coef(1)          → '5'        (coefficient de x, en chaîne exacte)
//   A.at(0)            → '-2'       (valeur pour x = 0)
//   A.at('1/2')        → valeur exacte pour x = 1/2
//   poly.of(7).pow(2)  → 49
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

export const R = (v) => ({ value: String(v) });
export const C = (id) => ({ choiceId: id });
/** Une ثنائية (answerType `point`) : P(13, 19), P('-1/2', '-5/2'). */
export const P = (x, y) => ({ x: String(x), y: String(y) });

const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('division by zero');
    if (d < 0n) { n = -n; d = -d; }
    const k = g(n, d) || 1n; this.n = n / k; this.d = d / k;
  }
  static from(v) {
    if (v instanceof Q) return v;
    if (typeof v === 'number') {
      if (Number.isInteger(v)) return new Q(v);
      const s = String(v); const [i, f = ''] = s.split('.'); return new Q(BigInt(i + f), 10n ** BigInt(f.length));
    }
    const s = String(v).replace(',', '.');
    if (s.includes('/')) { const [a, b] = s.split('/'); return Q.from(a).div(Q.from(b)); }
    if (s.includes('.')) { const neg = s.startsWith('-'); const [i, f] = s.replace('-', '').split('.'); const q = new Q(BigInt(i + f), 10n ** BigInt(f.length)); return neg ? q.neg() : q; }
    return new Q(BigInt(s));
  }
  add(o) { o = Q.from(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return this.add(Q.from(o).neg()); }
  mul(o) { o = Q.from(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.from(o); return new Q(this.n * o.d, this.d * o.n); }
  neg() { return new Q(-this.n, this.d); }
  isZero() { return this.n === 0n; }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
}

class Poly {
  constructor(c = []) { this.c = c.map((v) => Q.from(v)); while (this.c.length && this.c.at(-1).isZero()) this.c.pop(); }
  static of(v) { return v instanceof Poly ? v : new Poly([v]); }
  add(o) { o = Poly.of(o); const n = Math.max(this.c.length, o.c.length); return new Poly(Array.from({ length: n }, (_, i) => (this.c[i] ?? new Q(0)).add(o.c[i] ?? new Q(0)))); }
  sub(o) { return this.add(Poly.of(o).mul(-1)); }
  mul(o) {
    o = Poly.of(o);
    const out = Array.from({ length: this.c.length + o.c.length }, () => new Q(0));
    this.c.forEach((a, i) => o.c.forEach((b, j) => { out[i + j] = out[i + j].add(a.mul(b)); }));
    return new Poly(out);
  }
  pow(k) { let r = new Poly([1]); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
  coef(k) { return (this.c[k] ?? new Q(0)).toString(); }
  degree() { return this.c.length - 1; }
  at(x) { const X = Q.from(x); return this.c.reduceRight((acc, a) => acc.mul(X).add(a), new Q(0)).toString(); }
  equals(o) { o = Poly.of(o); return this.sub(o).c.length === 0; }
}

export const poly = { x: new Poly([0, 1]), of: (v) => Poly.of(v), Q: (v) => Q.from(v) };
/** Valeur exacte d'un calcul numérique (fractions et décimaux), en chaîne. */
export const q = (v) => Q.from(v);

/**
 * Unité 5 : la jumla a1·x + b1·y = c1 ; a2·x + b2·y = c2 résolue par Cramer en rationnels EXACTS
 * (indépendant de packages/core/arithmetic/linearSystem.js). Rend [x, y] en chaînes ('13', '-1/2'),
 * ou lève une erreur si le déterminant est nul.
 */
export function solve2(a1, b1, c1, a2, b2, c2) {
  const [A1, B1, C1, A2, B2, C2] = [a1, b1, c1, a2, b2, c2].map((v) => Q.from(v));
  const D = A1.mul(B2).sub(A2.mul(B1));
  if (D.isZero()) throw new Error('solve2: déterminant nul');
  return [C1.mul(B2).sub(C2.mul(B1)).div(D).toString(), A1.mul(C2).sub(A2.mul(C1)).div(D).toString()];
}

// ───────────── the COMPILED banks (a lesson's 50 sheets come from families × cases, `npm run lesson:build`) ─────────────
// Their oracle is written per FAMILY (a sheet's `metadata.title`): a function that receives the NUMBERS READ IN THE
// TEXT of the sheet — its statement and each question — and recomputes every answer from them. It never sees the key,
// the solution or the blueprint that built the sheet.

/**
 * The numbers written in a text, in order, as exact strings ('12', '-6', '2.5', '1200'). A minus sign belongs to a
 * number only when it is glued to it and does not follow a digit, a letter or a closing bracket (« 18 - 2x » → 18, 2 ;
 * « x^2 -3 » → 2, 3 ; « (0 ; -6) » → 0, -6 ; « = -6 » → -6). Thousands are grouped in the bank by a thin space; the decimal mark is a comma.
 */
export function nums(text) {
  const s = String(text)
    .replace(/−/g, '-')
    .replace(/\{,\}/g, '.')
    .replace(/(\d)(?:\\,|\\\s|[   ])(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d),(\d)/g, '$1.$2');
  const out = [];
  const re = /-?\d+(?:\.\d+)?/g;
  let m;
  while ((m = re.exec(s))) {
    let v = m[0];
    if (v.startsWith('-')) {
      const before = s.slice(0, m.index).replace(/\s+$/, '');
      const prev = before.at(-1) ?? '';
      if (/[\dA-Za-z)}\]]/.test(prev)) v = v.slice(1);
    }
    out.push(v);
  }
  return out;
}

/**
 * The affine expressions written after an « = » in a text, in order, as `[a, b]` (exact strings): « = 7x + 40 » →
 * ['7', '40'], « = x + 21 » → ['1', '21'], « = 12x » → ['12', '0'], « = -3x - 4 » → ['-3', '-4'], « = 18 - 2x » →
 * ['-2', '18'].
 */
export function affs(text) {
  const s = String(text).replace(/−/g, '-').replace(/\{,\}/g, '.').replace(/(\d),(\d)/g, '$1.$2');
  const out = [];
  const N = '\\d+(?:\\.\\d+)?';
  const re = new RegExp(`=\\s*(?:(-?)\\s*(${N})?\\s*x(?:\\s*([+-])\\s*(${N})(?!\\s*x))?|(-?${N})\\s*([+-])\\s*(${N})?\\s*x)`, 'g');
  let m;
  while ((m = re.exec(s))) {
    if (m[5] !== undefined) out.push([`${m[6] === '-' ? '-' : ''}${m[7] ?? '1'}`, m[5]]);
    else out.push([`${m[1]}${m[2] ?? '1'}`, m[4] ? `${m[3] === '-' ? '-' : ''}${m[4]}` : '0']);
  }
  return out;
}

/** An affine answer (answerType `affine`): the pair of its coefficients. */
export const A = (a, b) => ({ a: String(a), b: String(b) });

/**
 * An expression in x written in a text (« 3x + 5 », « x^2 − 3 », « −2x + 10 », « 18 - 2x », « 4x^2 - 9 ») as an exact
 * polynomial (`.at(x)`, `.coef(k)`) — also products and brackets: « 3x(6 − x) », « (x + 1)(x + 3) », « 10 + x(8 − x) ».
 */
export function polyOf(expr) {
  // a small recursive-descent reader: sums, products (written or implied), brackets, powers, \frac{…}{number}
  const s = String(expr)
    .replace(/−/g, '-')
    .replace(/\{,\}/g, '.')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/\\(?:times|cdot)/g, '*')
    .replace(/×/g, '*')
    .replace(/\\div|÷/g, '/')
    .replace(/\\(?:left|right|,|;|!|quad)/g, '')
    .replace(/\\[dt]frac/g, '\\frac')
    .replace(/\s+/g, '');
  let i = 0;
  const fail = () => {
    throw new Error(`polyOf: « ${expr} » (at ${i})`);
  };
  const startsFactor = () => /[\dx(\\]/.test(s[i] ?? '') && (s[i] !== '\\' || s.startsWith('\\frac', i));
  const atom = () => {
    if (s[i] === '(') {
      i += 1;
      const p = sum();
      if (s[i] !== ')') fail();
      i += 1;
      return p;
    }
    if (s.startsWith('\\frac{', i)) {
      i += 6;
      const n = sum();
      if (!s.startsWith('}{', i)) fail();
      i += 2;
      const d = sum();
      if (s[i] !== '}' || d.degree() > 0) fail();
      i += 1;
      return n.mul(poly.Q(1).div(d.coef(0)).toString());
    }
    if (s[i] === 'x') {
      i += 1;
      return poly.x;
    }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (!m) fail();
    i += m[0].length;
    return poly.of(m[0]);
  };
  const power = () => {
    const base = atom();
    if (s[i] !== '^') return base;
    i += 1;
    const m = /^\{(\d+)\}|^(\d)/.exec(s.slice(i));
    if (!m) fail();
    i += m[0].length;
    return base.pow(Number(m[1] ?? m[2]));
  };
  const unary = () => {
    if (s[i] === '-') {
      i += 1;
      return unary().mul(-1);
    }
    if (s[i] === '+') i += 1;
    return power();
  };
  const product = () => {
    let p = unary();
    for (;;) {
      if (s[i] === '*') {
        i += 1;
        p = p.mul(unary());
      } else if (s[i] === '/') {
        i += 1;
        const d = unary();
        if (d.degree() > 0) fail();
        p = p.mul(poly.Q(1).div(d.coef(0)).toString());
      } else if (startsFactor()) p = p.mul(power());
      else return p;
    }
  };
  function sum() {
    let p = product();
    while (s[i] === '+' || s[i] === '-') {
      const minus = s[i] === '-';
      i += 1;
      const t = product();
      p = minus ? p.sub(t) : p.add(t);
    }
    return p;
  }
  if (s === '') fail();
  const out = sum();
  if (i !== s.length) fail();
  return out;
}

/** An exact value ('7', '-3/2', a rational) as a plain number — to ORDER values only, never to compute an answer. */
export const val = (v) => {
  const [n, d = '1'] = String(v).split('/');
  return Number(n) / Number(d);
};

/** The antecedent of y by an affine polynomial ax + b: (y − b) / a, exact. */
export const antecedent = (f, y) => {
  if (f.degree() !== 1) throw new Error('antecedent: not affine');
  return q(y).sub(f.coef(0)).div(f.coef(1));
};

/** The factors of the first product of brackets written in a text — « (2x − 10)(3x + 12) » — as polynomials. */
export function factors(text) {
  const m = /((?:\([^()$]*x[^()$]*\)){2,})/.exec(String(text));
  if (!m) throw new Error(`factors: no product in « ${text} »`);
  return [...m[1].matchAll(/\(([^()]*)\)/g)].map((f) => polyOf(f[1]));
}

/** Exact statistics of a series of values (strings or numbers): sum, mean, range, median, sorted. */
export const stats = {
  sorted: (xs) => [...xs].map((x) => q(x)).sort((a, b) => val(a) - val(b)),
  sum: (xs) => xs.reduce((s, x) => s.add(x), q(0)),
  mean: (xs) => stats.sum(xs).div(xs.length),
  range: (xs) => {
    const s = stats.sorted(xs);
    return s.at(-1).sub(s[0]);
  },
  median: (xs) => {
    const s = stats.sorted(xs);
    const h = Math.floor(s.length / 2);
    return s.length % 2 ? s[h] : s[h - 1].add(s[h]).div(2);
  },
  /** a series given by its values and their counts, written out value by value */
  expand: (values, counts) => values.flatMap((v, k) => Array.from({ length: Number(counts[k]) }, () => v)),
};

/**
 * The counted things of a text — « $3$ boules rouges, $5$ boules bleues », « $6$ pour le rouge », « $12$ font natation »
 * — as `[{ n, name }]`: `name` is the LAST word of the piece that follows the number (up to a comma, a colon, a full
 * stop or « et »). `mentioned(items, ask)` gives those a question names (same first four letters).
 */
export function named(text) {
  const s = String(text).replace(/\\dfrac\{\d+\}\{\d+\}/g, '');
  return [...s.matchAll(/\$(\d+)\$\s*([^$,.:;?]*)/g)]
    .map((m) => ({ n: Number(m[1]), name: (m[2].split(/\set\s/)[0].trim().split(/\s+/).at(-1) ?? '').toLowerCase() }))
    .filter((it) => it.name.length > 1);
}
const stem = (w) => w.toLowerCase().slice(0, 4);
export const mentioned = (items, ask) => {
  const words = String(ask).toLowerCase().split(/[^\p{L}]+/u).map(stem);
  return items.filter((it) => words.includes(stem(it.name)));
};

/**
 * How many of the outcomes 1 … n (or of a given list of numbers) realise an event said in words: « multiple de k »,
 * « plus grand que k », « plus petit que k », « au moins k », « au plus k », « pair », « impair », « premier ».
 */
export function eventCount(outcomes, ask) {
  const t = String(ask);
  const k = Number(nums(t)[0]);
  const prime = (v) => v > 1 && Array.from({ length: v - 2 }, (_, i) => i + 2).every((d) => v % d !== 0);
  const test = /multiple de/.test(t)
    ? (v) => v % k === 0
    : /plus grand que|supérieur à|strictement plus de/.test(t)
      ? (v) => v > k
      : /plus petit que|inférieur à|strictement moins de/.test(t)
        ? (v) => v < k
        : /au moins/.test(t)
          ? (v) => v >= k
          : /au plus/.test(t)
            ? (v) => v <= k
            : /impair/.test(t)
              ? (v) => v % 2 === 1
              : /\bpair/.test(t)
                ? (v) => v % 2 === 0
                : /premier/.test(t)
                  ? prime
                  : null;
  if (!test) throw new Error(`eventCount: « ${ask} »`);
  return outcomes.filter(test).length;
}
export const upTo = (n) => Array.from({ length: Number(n) }, (_, i) => i + 1);

/** The exact value of a numeric expression written in a formula (fractions, brackets, × and ÷ before + and −). */
export const calc = (expr) => {
  const p = polyOf(expr);
  if (p.degree() > 0) throw new Error(`calc: « ${expr} » is not a number`);
  return q(p.coef(0));
};
/** What is written after « NAME = » in each formula of a text: `{ A: '…', B: '…' }`. */
export function formulas(text) {
  const out = {};
  for (const m of String(text).matchAll(/\$\s*([A-Za-z])(?:\([a-z]\))?\s*=\s*([^$]+?)\s*\$/g)) out[m[1]] = m[2];
  return out;
}
/** The fractions « \dfrac{a}{b} » of a text, in order, exact. */
export const fracs = (text) => [...String(text).matchAll(/\\[dt]?frac\{(\d+)\}\{(\d+)\}/g)].map((m) => q(m[1]).div(m[2]));

/** The rows of the first table (`\begin{array}`) of a text, each as its numbers — the label cell is dropped. */
export function table(text) {
  const m = /\\begin\{array\}\{[^}]*\}(.*?)\\end\{array\}/s.exec(String(text));
  if (!m) throw new Error('table: no array');
  return m[1]
    .split('\\\\')
    .map((row) => row.replace(/\\hline/g, '').trim())
    .filter(Boolean)
    .map((row) => row.split('&').slice(1).flatMap((cell) => (cell.includes('?') ? ['?'] : nums(cell).slice(0, 1))));
}

/** The points « (a ; b) » written in a text, as pairs of exact strings. */
export function points(text) {
  const s = String(text).replace(/−/g, '-').replace(/\{,\}/g, '.').replace(/\\[,;! ]/g, '');
  return [...s.matchAll(/\(\s*(-?\d+(?:[.,]\d+)?)\s*;\s*(-?\d+(?:[.,]\d+)?)\s*\)/g)].map((m) => [m[1].replace(',', '.'), m[2].replace(',', '.')]);
}

/** The expressions written after « = » or « ↦ » inside the formulas of a text, as polynomials, in order. */
export function exprs(text) {
  const out = [];
  for (const m of String(text).matchAll(/(?:=|\\mapsto)\s*([^$=]+?)\s*\$/g)) {
    if (!/x/.test(m[1])) continue;
    try {
      out.push(polyOf(m[1]));
    } catch {
      /* not an expression in x alone (« ax + b ») : left to the family */
    }
  }
  return out;
}

/**
 * A programme of calculation written in words — « multiplier par 3 », « ajouter 4 », « soustraire 7 », « prendre le
 * carré », « prendre l'opposé », « doubler », « tripler » — as the list of its steps, each a function on polynomials:
 * `run(steps, poly.x)` is the expression, `run(steps, 5)` a result.
 */
export function program(text) {
  const s = String(text).replace(/−/g, '-').replace(/\{,\}/g, '.').replace(/(\d),(\d)/g, '$1.$2');
  const steps = [];
  const re = /(multipli\w*\s+(?:le résultat\s+)?par|ajout\w*|soustrai\w*|retranch\w*|divis\w*\s+(?:le résultat\s+)?par)\s*\$?\s*(-?\d+(?:\.\d+)?)|(carré)|(opposé)|(doubl\w+)|(tripl\w+)/gi;
  let m;
  while ((m = re.exec(s))) {
    const n = m[2];
    if (m[3]) steps.push((p) => p.mul(p));
    else if (m[4]) steps.push((p) => p.mul(-1));
    else if (m[5]) steps.push((p) => p.mul(2));
    else if (m[6]) steps.push((p) => p.mul(3));
    else if (/^multipli/i.test(m[1])) steps.push((p) => p.mul(n));
    else if (/^ajout/i.test(m[1])) steps.push((p) => p.add(n));
    else if (/^divis/i.test(m[1])) steps.push((p) => p.mul(poly.Q(1).div(n).toString()));
    else steps.push((p) => p.sub(n));
  }
  return steps;
}
export const run = (steps, start) => steps.reduce((p, f) => f(p), poly.of(start));

/** The sheets of a lesson's bank WITHOUT their keys: `{ id, level, title, text, asks, types, choices }`. */
export function sheetsOf(lesson, { grade = '3e', root = join(HERE, '../../content/practice') } = {}) {
  const dir = join(root, grade, lesson);
  const out = [];
  for (const lvl of readdirSync(dir).sort()) {
    for (const f of readdirSync(join(dir, lvl)).sort()) {
      const ex = JSON.parse(readFileSync(join(dir, lvl, f), 'utf8'));
      out.push({
        id: ex.id,
        level: ex.level,
        title: ex.metadata.title,
        text: ex.statement.content,
        asks: ex.questions.map((x) => x.statement),
        types: ex.questions.map((x) => x.answerType),
        choices: ex.questions.map((x) => (x.choices ?? []).map((c) => ({ id: c.id, text: c.text ?? c.content ?? c.label ?? '' }))),
        qids: ex.questions.map((x) => x.id),
      });
    }
  }
  return out;
}

/**
 * The ORACLE table of a compiled lesson. `families[title]` receives `{ S, Q, text, asks, level, choices, types }` —
 * `S` the numbers of the statement, `Q[j]` those of question j — and returns one answer per question (`R(…)`, `C(…)`,
 * `P(…)`; `null` leaves a multiple choice to the validator). A family without a function gives no entry: the test then
 * names every question it leaves unchecked.
 */
export function oracleOf(lesson, families, options) {
  // a title is matched whatever its apostrophes and its no-break spaces
  const norm = (s) => String(s).replace(/’/g, "'").replace(/[  ]/g, ' ');
  const byTitle = Object.fromEntries(Object.entries(families).map(([k, fn]) => [norm(k), fn]));
  const table = {};
  for (const sh of sheetsOf(lesson, options)) {
    // a key that ends with « … » serves every title that begins like it (a family whose title carries its numbers)
    const open = Object.keys(byTitle).find((k) => k.endsWith('…') && norm(sh.title).startsWith(k.slice(0, -1)));
    const fn = byTitle[norm(sh.title)] ?? byTitle[open];
    if (!fn) continue;
    const answers = fn({ ...sh, S: nums(sh.text), Q: sh.asks.map(nums) });
    if (answers.length !== sh.qids.length) throw new Error(`${sh.id} « ${sh.title} »: ${answers.length} answers for ${sh.qids.length} questions`);
    answers.forEach((a, j) => {
      if (a !== null && a !== undefined) table[`${sh.id}:${sh.qids[j]}`] = a;
    });
  }
  return table;
}
