/**
 * ROOTS IN WHOLE NUMBERS — PURE (tested by `root.test.js`): the whole part of a square root, a root cut or rounded to
 * `p` decimals as a whole number of 10⁻ᵖ (never a float), and those numbers as the screen writes them. It was the
 * mathematics of the scene kind `root` (« Le labo de sciences »), which left the road with its lesson on 2026-12-10;
 * « Le stand de sciences » (`scienceStand/`) computes with it.
 */
const NN = '\u202f';

// ───────────────────────── the mathematics, in whole numbers ─────────────────────────
/** The whole part of √v. */
export function isqrt(v) {
  let r = Math.floor(Math.sqrt(v));
  while (r * r > v) r -= 1;
  while ((r + 1) * (r + 1) <= v) r += 1;
  return r;
}
export const isSquare = (r) => isqrt(r) ** 2 === r;
/** √r CUT after `p` decimals, as a whole number of 10⁻ᵖ (√30, 1 → 54). */
export const flooredOf = (r, p) => isqrt(r * 100 ** p);
/** √r ROUNDED to `p` decimals, as a whole number of 10⁻ᵖ (√30, 1 → 55). */
export function roundedOf(r, p) {
  const s = r * 100 ** p;
  const f = isqrt(s);
  return (2 * f + 1) ** 2 <= 4 * s ? f + 1 : f;
}

// ───────────────────────── numbers as the screen writes them ─────────────────────────
const split = (v, p, trim) => {
  const s = String(v).padStart(p + 1, '0');
  const frac = p ? s.slice(-p) : '';
  return [s.slice(0, s.length - p), trim ? frac.replace(/0+$/, '') : frac];
};
const join = ([int, frac], sep, comma) =>
  `${int.replace(/\B(?=(\d{3})+(?!\d))/g, sep)}${frac ? `${comma}${frac}` : ''}`;
/** The whole number `v` of 10⁻ᵖ, as TeX (« 5{,}5 ») and as plain text; `trim` drops the final zeros. */
export const decTex = (v, p, trim = false) => join(split(v, p, trim), '\\,', '{,}');
export const decText = (v, p, trim = false) => join(split(v, p, trim), NN, ',');
