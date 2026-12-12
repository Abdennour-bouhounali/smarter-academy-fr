/**
 * KIT2D GESTURES — geom/vec.js: POINTS, VECTORS AND ANGLES (GESTURE_LIBRARY_DESIGN.md §4, §5.4). PURE: no DOM, no clock,
 * no chance. A point or a vector is a plain array [x, y] in the scene's units; nothing is ever mutated.
 *
 *   add(a, b) sub(a, b) mul(v, k) dot(a, b) cross(a, b) len(v) dist(a, b) norm(v) perp(v) lerp(a, b, t)
 *   rot(v, deg, centre = [0, 0])    a turn by `deg` degrees; a multiple of 90° is computed WITHOUT cos / sin
 *   eq(a, b, eps = EPS)             two points (or two numbers) equal within eps
 *   named(p, points, eps = EPS)     p replaced by the first named point within eps of it (the floating-point rule)
 *   cosD(deg) sinD(deg)             cos / sin of degrees, exact (0, ±1, ±1/2 on the axes and at 30° / 60° multiples)
 *   angleOf(p, centre = [0, 0])     the direction of p − centre in degrees, in (−180, 180], exact on the axes
 *   normAngle(a, period = 360)      a brought into (−period/2, period/2]
 *   wrap(v, [lo, hi])               v brought into [lo, hi) (a dial that goes round: 360 → 0, 13 h → 1 h)
 *   unwrap(prev, next, period = 360) next moved by whole periods to the nearest of prev: continuous, counts turns,
 *                                    keeps the sense (179 → −179 gives 181; on a clock of 12, 12 → 1 gives 13)
 *   EPS = 1e-9
 *
 * Frame (choice, written here because the spec is silent): `angleOf` and `rot` work in the frame of the numbers given —
 * in an svg (y down) a positive angle turns CLOCKWISE on screen. The circle and the arc of support.js take
 * `{ yDown: true }` (their default) and count their degrees counter-clockwise ON SCREEN, the classroom's sense.
 */

export const EPS = 1e-9;

/**
 * x brought back to its short writing when it is only a float's last-digit error away from it (0.07 × 100 =
 * 7.000000000000001 → 7; 0.7 × 40 → 28). A number with a long writing (1/3 × 40) is left as it is. Pure, deterministic.
 */
export function tidy(x) {
  if (!Number.isFinite(x) || Number.isInteger(x)) return x;
  const r = Number(x.toPrecision(12));
  if (r === x || String(r).length > 12) return x;
  return Math.abs(r - x) <= 1e-12 * Math.max(1, Math.abs(x)) ? r + 0 : x;
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (v, k) => [v[0] * k, v[1] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
export const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
export const len = (v) => Math.hypot(v[0], v[1]);
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const perp = (v) => [-v[1], v[0]];
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** The unit vector of v ([0, 0] stays [0, 0]). */
export function norm(v) {
  const l = len(v);
  return l ? [v[0] / l, v[1] / l] : [0, 0];
}

/** Two points (or two numbers) equal within eps. */
export function eq(a, b, eps = EPS) {
  if (typeof a === 'number') return Math.abs(a - b) <= eps;
  return Math.abs(a[0] - b[0]) <= eps && Math.abs(a[1] - b[1]) <= eps;
}

/** p replaced by the first named point within eps (a lattice node, a vertex, a known intersection), else p. */
export function named(p, points, eps = EPS) {
  for (const q of points) if (eq(p, q, eps)) return q;
  return p;
}

/** a brought into (−period/2, period/2]. */
export function normAngle(a, period = 360) {
  const h = period / 2;
  let r = ((a % period) + period) % period; // [0, period)
  if (r > h) r -= period;
  return r + 0;
}

/** v brought into [lo, hi). */
export function wrap(v, [lo, hi]) {
  const p = hi - lo;
  const r = (((v - lo) % p) + p) % p;
  return lo + (r >= p ? 0 : r);
}

/** next moved by whole periods to the nearest of prev: a continuous value that counts turns. */
export function unwrap(prev, next, period = 360) {
  if (prev === undefined || prev === null || !Number.isFinite(prev)) return next;
  // exactly half a turn away counts as +half: the choice is fixed, so live and replay agree
  return prev + normAngle(next - prev, period);
}

const QUARTER = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
const SPECIAL = { 30: [Math.sqrt(3) / 2, 0.5], 60: [0.5, Math.sqrt(3) / 2] };

/** [cos, sin] of degrees, exact on the quarter turns and on the multiples of 30°. */
function cs(deg) {
  const r = ((deg % 360) + 360) % 360;
  if (r % 90 === 0) return QUARTER[r / 90];
  const q = Math.floor(r / 90);
  const rest = r - q * 90;
  const base = SPECIAL[rest];
  if (!base) {
    const rad = (deg * Math.PI) / 180;
    return [Math.cos(rad), Math.sin(rad)];
  }
  // turn the first-quadrant value by q quarter turns, exactly
  let [c, s] = base;
  for (let i = 0; i < q; i += 1) [c, s] = [-s, c];
  return [c, s];
}

export const cosD = (deg) => cs(deg)[0];
export const sinD = (deg) => cs(deg)[1];

/** v turned by `deg` degrees about `centre` (in the frame of the numbers: clockwise on screen in an svg). */
export function rot(v, deg, centre = [0, 0]) {
  const [c, s] = cs(deg);
  const x = v[0] - centre[0];
  const y = v[1] - centre[1];
  return [centre[0] + (x * c - y * s) + 0, centre[1] + (x * s + y * c) + 0];
}

/** The direction of p − centre in degrees, in (−180, 180], exact on the axes and the diagonals. */
export function angleOf(p, centre = [0, 0]) {
  const x = p[0] - centre[0];
  const y = p[1] - centre[1];
  if (y === 0) return x < 0 ? 180 : 0;
  if (x === 0) return y > 0 ? 90 : -90;
  if (Math.abs(x) === Math.abs(y)) return (y > 0 ? 1 : -1) * (x > 0 ? 45 : 135);
  return (Math.atan2(y, x) * 180) / Math.PI;
}
