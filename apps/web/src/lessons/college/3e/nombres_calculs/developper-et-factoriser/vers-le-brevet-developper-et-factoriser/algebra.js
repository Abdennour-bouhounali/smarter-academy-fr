/**
 * « Vers le brevet — Développer et factoriser » — PURE: an expression as the student READS it on the screen
 * (« (x + 4)(x − 3) − (x² − 5) », the minus sign U+2212, « × », « ² », a decimal comma, a product written without its
 * sign) turned into a function of its letters. The picture of a solved exercise computes its control table with it, and
 * the tests check every expression of `brevet.js` with it — expanded and reduced by code, never by hand.
 */

const SUP = { '²': 2, '³': 3 };

function tokenize(src) {
  const out = [];
  const s = src.replace(/\$/g, '');
  for (let i = 0; i < s.length; ) {
    const c = s[i];
    if (/\s/.test(c)) i += 1;
    else if (/\d/.test(c)) {
      let j = i;
      while (j < s.length && /[\d,.]/.test(s[j])) j += 1;
      out.push({ k: 'num', v: Number(s.slice(i, j).replace(',', '.')) });
      i = j;
    } else if (/[a-z]/i.test(c)) {
      out.push({ k: 'var', v: c });
      i += 1;
    } else if (c in SUP) {
      out.push({ k: 'pow', v: SUP[c] });
      i += 1;
    } else if (c === '^') {
      let j = i + 1;
      while (j < s.length && /[\d{}]/.test(s[j])) j += 1;
      out.push({ k: 'pow', v: Number(s.slice(i + 1, j).replace(/[{}]/g, '')) });
      i = j;
    } else if (c === '−' || c === '-') {
      out.push({ k: 'op', v: '-' });
      i += 1;
    } else if (c === '+' || c === '(' || c === ')') {
      out.push({ k: 'op', v: c });
      i += 1;
    } else if (c === '×' || c === '·' || c === '*') {
      out.push({ k: 'op', v: '*' });
      i += 1;
    } else throw new Error(`algebra: « ${c} » is not read in « ${src} »`);
  }
  return out;
}

/** « (x + 4)(x − 3) » → (env) => number. Throws on what it cannot read. */
export function compile(src) {
  const t = tokenize(src);
  let p = 0;
  const peek = () => t[p];
  const isOp = (v) => peek()?.k === 'op' && peek().v === v;
  const startsFactor = () => peek() && (peek().k === 'num' || peek().k === 'var' || isOp('('));

  function atom() {
    const tok = t[p];
    if (!tok) throw new Error(`algebra: « ${src} » ends too soon`);
    p += 1;
    if (tok.k === 'num') return () => tok.v;
    if (tok.k === 'var')
      return (env) => {
        if (!(tok.v in env)) throw new Error(`algebra: no value for ${tok.v} in « ${src} »`);
        return env[tok.v];
      };
    if (tok.k === 'op' && tok.v === '(') {
      const e = sum();
      if (!isOp(')')) throw new Error(`algebra: « ${src} » misses a « ) »`);
      p += 1;
      return e;
    }
    throw new Error(`algebra: « ${src} » has « ${tok.v} » where a number is expected`);
  }
  function power() {
    const a = atom();
    if (peek()?.k === 'pow') {
      const n = t[p].v;
      p += 1;
      return (env) => a(env) ** n;
    }
    return a;
  }
  function unary() {
    if (isOp('-')) {
      p += 1;
      const u = unary();
      return (env) => -u(env);
    }
    return power();
  }
  function product() {
    let f = unary();
    for (;;) {
      if (isOp('*')) p += 1;
      else if (!startsFactor()) return f;
      const g = unary();
      const h = f;
      f = (env) => h(env) * g(env);
    }
  }
  function sum() {
    let f = product();
    while (isOp('+') || isOp('-')) {
      const minus = t[p].v === '-';
      p += 1;
      const g = product();
      const h = f;
      f = minus ? (env) => h(env) - g(env) : (env) => h(env) + g(env);
    }
    return f;
  }
  const e = sum();
  if (p !== t.length) throw new Error(`algebra: « ${src} » has more than one expression`);
  return e;
}

/** The value of an expression for the given letters: value('(x + 2)²', { x: 3 }) = 25. */
export const value = (src, env) => compile(src)(env);

/** The letters an expression uses, in order of first appearance. */
export const lettersOf = (...srcs) => [
  ...new Set(
    srcs.flatMap((s) =>
      tokenize(s)
        .filter((k) => k.k === 'var')
        .map((k) => k.v),
    ),
  ),
];

// eight integers per letter: two polynomials of degree below 8 in each letter that agree on the whole grid are equal
const GRID = [-3, -2, -1, 0, 1, 2, 3, 5];

/** True when two expressions are equal for EVERY value of their letters (an identity), e.g. a² − b² and (a + b)(a − b). */
export function identical(a, b) {
  const [f, g] = [compile(a), compile(b)];
  const vars = lettersOf(a, b);
  const at = (k, env) => {
    if (k === vars.length) return Math.abs(f(env) - g(env)) < 1e-9;
    return GRID.every((v) => at(k + 1, { ...env, [vars[k]]: v }));
  };
  return at(0, {});
}

/** A number as the student reads it: « −4 », « 2,5 ». */
export const shown = (n) => String(n).replace('-', '−').replace('.', ',');
