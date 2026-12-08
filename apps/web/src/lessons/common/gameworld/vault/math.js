/**
 * THE VAULT'S MATHEMATICS — PURE (tested by `math.test.js`): exact fractions, first-degree equations, the zeros of a
 * product, the solutions of x² = a, and the way each is WRITTEN for the student (TeX, the minus `-`, French decimals).
 * Nothing here draws: `locks.js` and the lessons' yards read it.
 */
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

// ───────────────────────────── fractions ─────────────────────────────
/** A fraction [n, d], reduced, d > 0. `F(6, -8)` → [-3, 4]; an integer is `F(5)` → [5, 1]. */
export function F(n, d = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error(`not a fraction: ${n}/${d}`);
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return [(s * n) / g + 0, (s * d) / g]; // + 0: never « −0 »
}
export const add = ([a, b], [c, d]) => F(a * d + c * b, b * d);
export const sub = ([a, b], [c, d]) => F(a * d - c * b, b * d);
export const mul = ([a, b], [c, d]) => F(a * c, b * d);
export const div = ([a, b], [c, d]) => F(a * d, b * c);
export const eq = (p, q) => p[0] * q[1] === q[0] * p[1];
export const valueOf = ([n, d]) => n / d;
export const OPS = { '+': add, '−': sub, '×': mul, '÷': div };
/** A fraction as TeX: « \dfrac{3}{4} », « -\dfrac{1}{2} », « 5 ». `small` uses \frac (inside a sentence). */
export const fracT = ([n, d], small = false) =>
  d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\${small ? 'frac' : 'dfrac'}{${Math.abs(n)}}{${d}}`;
/** … and as a sentence writes it: « 3/4 ». */
export const fracS = ([n, d]) => (d === 1 ? String(n).replace('-', '−') : `${String(n).replace('-', '−')}/${d}`);

/**
 * AN EXPRESSION TO COMPUTE STEP BY STEP (`locks.js › priority`): tokens are fractions [n, d], operators '+', '−', '×',
 * '÷', and '(' / ')'. `legal(tokens, i)`: may the operator at index i be done NOW? — both neighbours are numbers, it sits
 * in the innermost bracket, × and ÷ before + and −, and among equals the leftmost. `step(tokens, i)` does it and drops
 * a bracket left around one number. `why(tokens, i)` says, in French, what must come first instead.
 */
const isNum = (t) => Array.isArray(t);
const isOp = (t) => typeof t === 'string' && t in OPS;
const strong = (t) => t === '×' || t === '÷';
/** The [from, to] of the innermost group that holds index i (the whole expression when none). */
function groupOf(tokens, i) {
  let from = 0,
    to = tokens.length - 1,
    depth = 0;
  for (let k = i; k >= 0; k--) {
    if (tokens[k] === ')') depth++;
    if (tokens[k] === '(') {
      if (depth === 0) {
        from = k + 1;
        break;
      }
      depth--;
    }
  }
  depth = 0;
  for (let k = i; k < tokens.length; k++) {
    if (tokens[k] === '(') depth++;
    if (tokens[k] === ')') {
      if (depth === 0) {
        to = k - 1;
        break;
      }
      depth--;
    }
  }
  return [from, to];
}
export function why(tokens, i) {
  if (!isOp(tokens[i])) return 'Clique une opération.';
  if (!isNum(tokens[i - 1]) || !isNum(tokens[i + 1])) return 'La parenthèse se calcule d’abord.';
  const [from, to] = groupOf(tokens, i);
  const inner = tokens.slice(from, to + 1);
  if (from === 0 && to === tokens.length - 1 && tokens.includes('(')) return 'La parenthèse se calcule d’abord.';
  if (!strong(tokens[i]) && inner.some(strong))
    return 'La multiplication et la division passent avant l’addition et la soustraction.';
  for (let k = from; k < i; k++)
    if (isOp(tokens[k]) && strong(tokens[k]) === strong(tokens[i]))
      return 'À priorité égale, on calcule de gauche à droite.';
  return null;
}
export const legal = (tokens, i) => why(tokens, i) === null;
export function step(tokens, i) {
  const r = OPS[tokens[i]](tokens[i - 1], tokens[i + 1]);
  const out = [...tokens.slice(0, i - 1), r, ...tokens.slice(i + 2)];
  const k = i - 1;
  if (out[k - 1] === '(' && out[k + 1] === ')') out.splice(k - 1, 3, r);
  return out;
}
/** The value of the whole expression (the legal steps, in order). */
export function compute(tokens) {
  let t = tokens;
  while (t.length > 1) {
    const i = t.findIndex((_, k) => legal(t, k));
    if (i < 0) throw new Error('an expression that cannot be computed');
    t = step(t, i);
  }
  return t[0];
}
/** The expression as TeX. */
export const exprT = (tokens) =>
  tokens
    .map((t) =>
      isNum(t)
        ? t[0] < 0
          ? `\\left(${fracT(t)}\\right)`
          : fracT(t)
        : ({ '×': '\\times', '÷': '\\div', '−': '-', '(': '\\left(', ')': '\\right)' }[t] ?? t),
    )
    .join(' ');

// ───────────────────────────── first degree ─────────────────────────────
/** « ax + b » as the student reads it (TeX-ready plain writing): lin(3, -5) → « 3x - 5 »; lin(1, 0) → « x ». */
export function lin(a, b, v = 'x') {
  const ax = a === 0 ? '' : `${a === 1 ? '' : a === -1 ? '-' : a}${v}`;
  if (!ax) return String(b);
  return b === 0 ? ax : `${ax} ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
}
/** The solution of ax + b = cx + d as a fraction, or null when a = c. */
export const solve = (a, b, c, d) => (a === c ? null : F(d - b, a - c));
/** The zeros of (ax + b)(cx + d), as fractions, the smaller first, each once. */
export function zeros([a, b], [c, d]) {
  const z = [];
  if (a !== 0) z.push(F(-b, a));
  if (c !== 0 && !z.some((p) => eq(p, F(-d, c)))) z.push(F(-d, c));
  return z.sort((p, q) => valueOf(p) - valueOf(q));
}
/** How many numbers have the square a: 2, 1 or 0. */
export const squareCount = (a) => (a > 0 ? 2 : a === 0 ? 1 : 0);
/** √a when it is a whole number, else null. */
export const wholeRoot = (a) => (a >= 0 && Number.isInteger(Math.sqrt(a)) ? Math.sqrt(a) : null);
/** A number as French writes it: 2.5 → « 2,5 », -3 → « −3 ». */
export const fr = (v, digits = 2) =>
  String(Math.round(v * 10 ** digits) / 10 ** digits)
    .replace('.', ',')
    .replace('-', '−');
