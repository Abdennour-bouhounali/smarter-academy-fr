/**
 * THE WRITTEN MATHEMATICS OF THE SLAB YARD — PURE (no DOM). How the board writes what the hand did: a sum of terms in
 * the order given (never reduced behind the student's back), a polynomial c2·x² + c1·x + c0, a list of slabs, the
 * value of an expression for one x. French typography: the minus sign is U+2212 (« − »), a decimal comma.
 * Tested by `poly.test.js`; used by the rounds (`gestures.js`, `panels.js`) and by the lessons' own content.
 *
 * TWO OUTPUTS (GAME_WORLD.md « The slab yard » › LaTeX): every formatter writes PLAIN text (« 2x − 3 », « x² » — the
 * aria labels, the walk, the tests, the evidence code read it) and has a TeX twin (`numT`, `termT`, `sumT`, `polyT`,
 * `sideT`, `exprT` — « 2x - 3 », « x^{2} ») for what the student READS: a sentence marks it `$…$`, or `m()` does it.
 * `tx()` turns any plain formula of the engine into TeX, `plain()` a marked sentence back into plain text.
 */

const sgn = (n) => (n < 0 ? '−' : '+');
/** A number as the student reads it: « −4 », « 2,5 ». */
export const num = (n) => String(n).replace('-', '−').replace('.', ',');
/** One term of a sum: c·s, written first (« −3x ») or after another (« − 3x »). A zero coefficient writes nothing. */
export const term = (c, s, first) => {
  if (c === 0) return '';
  const n = Math.abs(c);
  const b = s === '' ? String(n) : (n === 1 ? '' : n) + s;
  return first ? (c < 0 ? '−' : '') + b : ` ${sgn(c)} ${b}`;
};
/** Writes a sum from [coefficient, letters] pairs, in the order given, without reducing. An empty sum is « 0 ». */
export const sum = (parts) => {
  let o = '';
  parts.forEach(([c, s]) => (o += term(c, s, o === '')));
  return o || '0';
};
export const poly = (c2, c1, c0) =>
  sum([
    [c2, 'x²'],
    [c1, 'x'],
    [c0, ''],
  ]);
/** « x + 3 », « x − 2 ». */
export const side = (n) => (n < 0 ? `x − ${-n}` : `x + ${n}`);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// —— slabs as data: S('strip') is + x, S('unit', true) is − 1 ——
export const KINDS = ['sq', 'strip', 'unit'];
export const LET = { sq: 'x²', strip: 'x', unit: '' };
export const S = (k, neg = false) => ({ k, neg });
export const many = (n, k, neg = false) => Array.from({ length: n }, () => S(k, neg));
/** A list of slabs written as it lies (not reduced): by kind, the slabs to lay then the slabs to remove. */
export const exprOf = (list) =>
  sum(
    KINDS.flatMap((k) =>
      [false, true].map((neg) => [(neg ? -1 : 1) * list.filter((o) => o.k === k && o.neg === neg).length, LET[k]]),
    ).filter(([c]) => c),
  );
/** The reduced coefficients [x², x, 1] of a list of slabs. */
export const reduce = (list) =>
  KINDS.map((k) => list.filter((o) => o.k === k).reduce((t, o) => t + (o.neg ? -1 : 1), 0));

/** c = [c2, c1, c0] at x. */
export const valueAt = (c, x) => c[0] * x * x + c[1] * x + c[2];
export const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
/** A value of x for which two different expressions do NOT give the same number (the check must show the gap). */
export const witness = (c, d) => [2, 1, 3, 5, 10, 0].find((x) => valueAt(c, x) !== valueAt(d, x)) ?? 2;
export const shown = (n) => String(n).replace('-', '−');

/**
 * Σ k·Π(a·x + b) expanded: terms = [{ k, f: [[a, b], …] }] (a term with `f: []` is the constant k) → [c2, c1, c0].
 * The same reading as the claim kind `poly` (`kit/claims.js`); a product of degree above 2 is refused (null).
 */
export function expand(terms) {
  const out = [0, 0, 0]; // [x², x, 1]
  for (const { k, f } of terms) {
    let p = [k]; // coefficients by power: p[0] + p[1]·x + …
    for (const [a, b] of f) {
      const q = new Array(p.length + 1).fill(0);
      p.forEach((c, i) => {
        q[i] += c * b;
        q[i + 1] += c * a;
      });
      p = q;
    }
    if (p.slice(3).some((c) => c !== 0)) return null;
    out[2] += p[0] ?? 0;
    out[1] += p[1] ?? 0;
    out[0] += p[2] ?? 0;
  }
  return out;
}

// ———————————————————————— the TeX twins: what the student reads is typeset ————————————————————————
/**
 * A plain formula of the engine as TeX (what goes between `$…$`): the minus U+2212 → `-`, « x² » → `x^{2}`, « × » →
 * `\times`, a decimal comma → `{,}`, « … » → `\ldots`. A TeX formula stays as it is (it is idempotent).
 */
export const tx = (s) =>
  String(s)
    .replace(/−/g, '-')
    .replace(/²/g, '^{2}')
    .replace(/³/g, '^{3}')
    .replace(/×/g, '\\times ')
    .replace(/·/g, '\\cdot ')
    .replace(/…/g, '\\ldots ')
    .replace(/(\d),(\d)/g, '$1{,}$2');
/** A formula ready for a sentence: `m('2x − 3')` → `$2x - 3$` (from a plain formula or a TeX one; a marked one stays). */
export const m = (s) => (String(s).includes('$') ? String(s) : `$${tx(s)}$`);
export const numT = (n) => tx(num(n));
export const termT = (c, s, first) => tx(term(c, s, first));
export const sumT = (parts) => tx(sum(parts));
export const polyT = (c2, c1, c0) => tx(poly(c2, c1, c0));
export const sideT = (n) => tx(side(n));
export const exprT = (list) => tx(exprOf(list));

/** One TeX formula as plain text: « -(2x + 3) » → « −(2x + 3) », « x^{2} » → « x² », « 2{,}5 » → « 2,5 ». */
export function texPlain(t) {
  let s = String(t);
  for (let i = 0; i < 3; i++)
    s = s
      .replace(/\\(?:text|mathrm|mathbf|textbf|mathit|operatorname)\s*\{([^{}]*)\}/g, '$1')
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '$1/$2')
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
  return s
    .replace(/\^\{?2\}?/g, '²')
    .replace(/\^\{?3\}?/g, '³')
    .replace(/\{,\}/g, ',')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq?(?![a-z])/g, '≤')
    .replace(/\\geq?(?![a-z])/g, '≥')
    .replace(/\\(?:ldots|dots|cdots)/g, '…')
    .replace(/\\(?:left|right)(?![a-z])/g, '')
    .replace(/\\(?:quad|qquad|[,;: !])/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .replace(/-/g, '−')
    .replace(/[{}]/g, '')
    .replace(/ {2,}/g, ' ')
    .trim();
}
/** A sentence with its `$…$` formulas written as plain text (an aria label, a test, the walk). */
export const plain = (s) => String(s ?? '').replace(/\$([^$]+)\$/g, (_, f) => texPlain(f));
