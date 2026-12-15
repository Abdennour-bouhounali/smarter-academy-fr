/**
 * KIT2D GESTURES — geom/exact.js: EXACT NUMBERS (GESTURE_LIBRARY_DESIGN.md §5.4 « Exactness »). PURE: no DOM, no clock,
 * no chance.
 *
 * Nothing in `geom/` is exact in binary floats but what this file holds as INTEGERS or STRINGS:
 *
 *   frac(n, d = 1)          → { n, d }  a fraction, reduced, d > 0, n and d safe integers (throws on d = 0 or a
 *                                       non-integer: a fraction of floats is not exact)
 *   fracOf(x)               → { n, d }  a decimal number or string (« 0,35 », '1.25', -2) read exactly as a fraction
 *   add sub mul div neg     (a, b) → frac   (a number is read as fracOf(number))
 *   cmp(a, b) → -1 | 0 | 1  eq(a, b) → bool   value(f) → number   isFrac(x) → bool
 *   fracText(f)             → '3/4', '−1/2', '2' (the platform's minus « − »)
 *   decimalOf(f)            → '0,75' | null  (null when the fraction has no finite decimal writing)
 *   gcd(a, b)               the greatest common divisor of two integers (≥ 0)
 *   decimals(x)             how many decimals a number is written with (1e-7 → 7, 0.30000000000000004 → 17)
 *   fix(x, d)               Number(x.toFixed(d)) — the way an index × step is brought back to its written value
 *   shiftComma(s, k)        a decimal STRING times 10^k, as a French string: shiftComma('3200000', -6) = '3,2'
 *   sciOf(s)                a decimal string → { mantissa: '3,2', exp: 6, text: '3,2 × 10^6' } (1 ≤ mantissa < 10)
 *   digitsOf(s)             a decimal string → { sign, digits, point } the bare form both use (null if not a decimal)
 *
 * Choices (spec silent): a decimal string accepts « , » or « . », spaces between thousands and a leading « − » or « - »;
 * results are written with a comma and no thousands separator (a world formats them with num.fr if it wants spaces).
 */

const MINUS = '−';

/** The greatest common divisor of two integers, always ≥ 0. */
export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}

/** A fraction n/d, reduced, with d > 0. */
export function frac(n, d = 1) {
  if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) throw new Error(`frac: entiers attendus (${n}/${d})`);
  if (d === 0) throw new Error('frac: dénominateur nul');
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g + 0, d: (s * d) / g };
}

export const isFrac = (x) =>
  !!x && typeof x === 'object' && Number.isSafeInteger(x.n) && Number.isSafeInteger(x.d) && x.d !== 0;

/** The bare form of a decimal string: { sign: 1 | -1, digits: '32', point: 1 } means 3.2 (point = digits before it). */
export function digitsOf(s) {
  const t = String(s ?? '')
    .replace(/[\s  ]/g, '')
    .replace(/^[−–]/, '-')
    .replace(',', '.');
  const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(t);
  if (!m || (m[2] === '' && (m[3] ?? '') === '')) return null;
  const sign = m[1] === '-' ? -1 : 1;
  return { sign, digits: `${m[2]}${m[3] ?? ''}`, point: m[2].length };
}

/** A number's own decimal writing (never with an exponent), e.g. 1e-7 → '0.0000001'. */
function plain(x) {
  if (!Number.isFinite(x)) throw new Error(`exact: nombre fini attendu (${x})`);
  const s = String(x);
  if (!/e/i.test(s)) return s;
  const [m, e] = s.split(/e/i);
  const d = digitsOf(m);
  return writeDigits(d.sign, d.digits, d.point + Number(e), '.');
}

/** digits with the point at `point`, trimmed, with `sep` as the decimal mark. */
function writeDigits(sign, digits, point, sep) {
  let ds = digits;
  let p = point;
  if (p <= 0) {
    ds = '0'.repeat(1 - p) + ds;
    p = 1;
  }
  if (p > ds.length) ds += '0'.repeat(p - ds.length);
  let int = ds.slice(0, p).replace(/^0+(?=\d)/, '');
  const dec = ds.slice(p).replace(/0+$/, '');
  if (int === '') int = '0';
  const zero = /^0+$/.test(int + dec);
  return `${sign < 0 && !zero ? '-' : ''}${int}${dec ? `${sep}${dec}` : ''}`;
}

/** How many decimals `x` is written with. */
export function decimals(x) {
  const s = plain(x);
  const i = s.indexOf('.');
  return i < 0 ? 0 : s.length - i - 1;
}

/** x brought back to `d` decimals (the written value of index × step). */
export const fix = (x, d) => Number(x.toFixed(Math.min(100, Math.max(0, d))));

/** A decimal number or string read exactly as a fraction. */
export function fracOf(x) {
  if (isFrac(x)) return frac(x.n, x.d);
  const d = digitsOf(typeof x === 'number' ? plain(x) : x);
  if (!d) throw new Error(`fracOf: pas un nombre décimal (${x})`);
  const decs = d.digits.length - d.point;
  const n = Number(d.digits || '0');
  if (!Number.isSafeInteger(n) || decs > 15) throw new Error(`fracOf: trop de chiffres (${x})`);
  return frac(d.sign * n, 10 ** decs);
}

const F = (x) => (isFrac(x) ? x : fracOf(x));
const safe = (v) => {
  if (!Number.isSafeInteger(v)) throw new Error('exact: dépassement des entiers sûrs');
  return v;
};

export const add = (a, b) => {
  const [x, y] = [F(a), F(b)];
  const g = gcd(x.d, y.d);
  // each product checked on its own: two overflowing products may cancel into a safe but WRONG sum
  return frac(safe(safe(x.n * (y.d / g)) + safe(y.n * (x.d / g))), safe((x.d / g) * y.d));
};
export const neg = (a) => {
  const x = F(a);
  return frac(-x.n, x.d);
};
export const sub = (a, b) => add(a, neg(b));
export const mul = (a, b) => {
  const [x, y] = [F(a), F(b)];
  const g1 = gcd(x.n, y.d) || 1;
  const g2 = gcd(y.n, x.d) || 1;
  return frac(safe((x.n / g1) * (y.n / g2)), safe((x.d / g2) * (y.d / g1)));
};
export const div = (a, b) => {
  const y = F(b);
  if (y.n === 0) throw new Error('exact: division par zéro');
  return mul(a, frac(y.d, y.n));
};
export const cmp = (a, b) => Math.sign(sub(a, b).n);
export const eq = (a, b) => cmp(a, b) === 0;
export const value = (f) => F(f).n / F(f).d;

/** '3/4', '−1/2', '2'. */
export function fracText(f) {
  const x = F(f);
  const s = x.n < 0 ? MINUS : '';
  return x.d === 1 ? `${s}${Math.abs(x.n)}` : `${s}${Math.abs(x.n)}/${x.d}`;
}

/** The finite decimal writing of a fraction ('0,75'), or null (1/3). */
export function decimalOf(f) {
  const x = F(f);
  let d = x.d;
  let k2 = 0;
  let k5 = 0;
  while (d % 2 === 0) [d, k2] = [d / 2, k2 + 1];
  while (d % 5 === 0) [d, k5] = [d / 5, k5 + 1];
  if (d !== 1) return null;
  const k = Math.max(k2, k5);
  const n = safe(Math.abs(x.n) * (10 ** k / x.d));
  return writeDigits(Math.sign(x.n) || 1, String(n), String(n).length - k, ',');
}

/** A decimal string times 10^k, written in French: shiftComma('3200000', -6) = '3,2', shiftComma('3,2', 4) = '32000'. */
export function shiftComma(s, k) {
  const d = digitsOf(s);
  if (!d) throw new Error(`shiftComma: pas un nombre décimal (${s})`);
  if (!Number.isInteger(k)) throw new Error('shiftComma: puissance entière attendue');
  return writeDigits(d.sign, d.digits, d.point + k, ',');
}

/** A decimal string in scientific writing: '3200000' → { mantissa: '3,2', exp: 6, text: '3,2 × 10^6' }. */
export function sciOf(s) {
  const d = digitsOf(s);
  if (!d) throw new Error(`sciOf: pas un nombre décimal (${s})`);
  const lead = d.digits.search(/[1-9]/);
  if (lead < 0) return { mantissa: '0', exp: 0, text: '0' };
  const exp = d.point - lead - 1;
  const mantissa = writeDigits(d.sign, d.digits.slice(lead), 1, ',');
  return { mantissa, exp, text: `${mantissa.replace('-', MINUS)} × 10^${String(exp).replace('-', MINUS)}` };
}
