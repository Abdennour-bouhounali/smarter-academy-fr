/**
 * KIT2D GESTURES — geom/transform.js: THE MOVES OF A PLANE FIGURE (GESTURE_LIBRARY_DESIGN.md §5.4 « Transforms »). PURE:
 * no DOM, no clock, no chance. A transform is a plain affine map T = { a, b, c, d, e, f }, the svg matrix:
 * x' = a·x + c·y + e, y' = b·x + d·y + f. Nothing is ever mutated.
 *
 *   identity()                               the map that moves nothing
 *   translate(v)                             by the vector v = [dx, dy]
 *   rotate(deg, centre = [0, 0], { yDown })  a turn by `deg` degrees about centre; a multiple of 90° (and of 30°) is
 *                                            computed WITHOUT cos / sin (vec.cosD / sinD), so a quarter turn of whole
 *                                            points gives whole points
 *   reflect([p, q])                          the reflection in the line through p and q: a RATIONAL matrix (no square
 *                                            root, no cos / sin), so a mirror parallel to an axis or to a diagonal is
 *                                            exact
 *   reflectPoint(o)                          the central symmetry about o (a half turn)
 *   scale(k, centre = [0, 0])                the homothety of signed ratio k (k = −1 is the half turn)
 *   compose(t1, t2, …)                       t1 FIRST, then t2, then … (the order he does them in)
 *   invert(t)                                the map back (throws on a flat map, det = 0)
 *   apply(t, p | points, { named, eps })     a point, or a list of points (a polygon); each result tidied, then replaced
 *                                            by a named point within eps (the floating-point rule)
 *   det(t) · isIsometry(t, eps) · keepsOrientation(t) · equals(t1, t2, eps) · toSvg(t) → 'matrix(a b c d e f)'
 *   motionOnto([a, b], [a2, b2], { flip })   the rigid move that takes a onto a2 and the direction a→b onto a2→b2 (a
 *                                            piece laid along a side); `flip: true` adds the reflection in a2→b2
 *   unwrap(prev, next, period = 360)         re-exported from vec.js: continuous, counts turns, keeps the sense
 *   coincide(A, B, tol = EPS)                do two polygons coincide as SETS of vertices in polygon order?
 *                                            → { ok, map, err, shift, reversed }   map[i] = the index in B of A[i];
 *                                            `reversed` (the parity): the order runs the other way (a flip);
 *                                            err = the largest distance of the best matching (Infinity: other counts)
 *
 * Choices (spec silent):
 * - `rotate` counts degrees COUNTER-CLOCKWISE ON SCREEN by default (`yDown: true`), as support.circle / arc and the
 *   classroom do; `{ yDown: false }` counts them in the frame of the numbers (vec.rot).
 * - `compose(t1, t2)` applies t1 first: a list of moves reads in the order he made them.
 * - `coincide` with `tol` = EPS by default (exact figures); a gesture passes its own tolerance (a few scene units). It
 *   chooses the matching of smallest err; on a tie the direct order (not reversed) and the smallest shift win, so the
 *   answer never depends on anything but the two lists.
 */
import { EPS, angleOf, cosD, named as namedPoint, sinD, sub, tidy, unwrap } from './vec';

export { unwrap };

const z = (x) => tidy(x) + 0;
const T = (a, b, c, d, e, f) => ({ a: z(a), b: z(b), c: z(c), d: z(d), e: z(e), f: z(f) });

export const identity = () => T(1, 0, 0, 1, 0, 0);

export const translate = ([dx, dy]) => T(1, 0, 0, 1, dx, dy);

/** A map with linear part [[a, c], [b, d]] that leaves `o` where it is. */
const about = (a, b, c, d, [ox, oy]) => T(a, b, c, d, ox - a * ox - c * oy, oy - b * ox - d * oy);

/** A turn by deg degrees about centre (counter-clockwise on screen when yDown). */
export function rotate(deg, centre = [0, 0], { yDown = true } = {}) {
  const r = yDown ? -deg : deg;
  const c = cosD(r);
  const s = sinD(r);
  return about(c, s, -s, c, centre);
}

/** The reflection in the line through p and q (rational: exact for axis-parallel and diagonal mirrors). */
export function reflect([p, q]) {
  const [dx, dy] = sub(q, p);
  const l2 = dx * dx + dy * dy;
  if (!l2) throw new Error('reflect: deux points distincts attendus');
  const a = (dx * dx - dy * dy) / l2;
  const b = (2 * dx * dy) / l2;
  return about(a, b, b, -a, p);
}

/** The central symmetry about o. */
export const reflectPoint = (o) => about(-1, 0, 0, -1, o);

/** The homothety of centre `centre` and signed ratio k. */
export function scale(k, centre = [0, 0]) {
  if (!Number.isFinite(k)) throw new Error('scale: rapport fini attendu');
  return about(k, 0, 0, k, centre);
}

/** t1 first, then t2 … */
export function compose(...ts) {
  return ts.reduce(
    (m, t) =>
      // t ∘ m
      T(
        t.a * m.a + t.c * m.b,
        t.b * m.a + t.d * m.b,
        t.a * m.c + t.c * m.d,
        t.b * m.c + t.d * m.d,
        t.a * m.e + t.c * m.f + t.e,
        t.b * m.e + t.d * m.f + t.f,
      ),
    identity(),
  );
}

export const det = (t) => t.a * t.d - t.b * t.c;

/** The map back. */
export function invert(t) {
  const D = det(t);
  if (!D) throw new Error('invert: transformation aplatie (déterminant nul)');
  const a = t.d / D;
  const b = -t.b / D;
  const c = -t.c / D;
  const d = t.a / D;
  return T(a, b, c, d, -(a * t.e + c * t.f), -(b * t.e + d * t.f));
}

const isPoint = (p) => Array.isArray(p) && typeof p[0] === 'number';

/** A point or a list of points moved by t; each tidied, then snapped to a named point within eps. */
export function apply(t, p, { named = [], eps = EPS } = {}) {
  if (!isPoint(p)) return p.map((q) => apply(t, q, { named, eps }));
  const q = [z(t.a * p[0] + t.c * p[1] + t.e), z(t.b * p[0] + t.d * p[1] + t.f)];
  return namedPoint(q, named, eps);
}

/** Lengths kept (a rotation, a translation, a reflection, or a compound of them). */
export function isIsometry(t, eps = EPS) {
  return (
    Math.abs(t.a * t.a + t.b * t.b - 1) <= eps &&
    Math.abs(t.c * t.c + t.d * t.d - 1) <= eps &&
    Math.abs(t.a * t.c + t.b * t.d) <= eps
  );
}

/** Not a flip (det > 0). */
export const keepsOrientation = (t) => det(t) > 0;

export function equals(t1, t2, eps = EPS) {
  return ['a', 'b', 'c', 'd', 'e', 'f'].every((k) => Math.abs(t1[k] - t2[k]) <= eps);
}

export const toSvg = (t) => `matrix(${t.a} ${t.b} ${t.c} ${t.d} ${t.e} ${t.f})`;

/** The rigid move taking a onto a2 and the direction a→b onto a2→b2; `flip` adds the mirror along a2→b2. */
export function motionOnto([a, b], [a2, b2], { flip = false } = {}) {
  if (!sub(b, a).some(Boolean) || !sub(b2, a2).some(Boolean)) throw new Error('motionOnto: deux points distincts');
  // angleOf works in the frame of the numbers: turn in that frame too (yDown: false), exact on the axes and diagonals
  const turn = angleOf(b2, a2) - angleOf(b, a);
  const m = compose(rotate(turn, a, { yDown: false }), translate(sub(a2, a)));
  return flip ? compose(m, reflect([a2, b2])) : m;
}

/** Do two polygons coincide (same vertices, polygon order, either sense, any start)? */
export function coincide(A, B, tol = EPS) {
  const n = A.length;
  if (n !== B.length || !n) return { ok: false, map: null, err: Infinity, shift: 0, reversed: false };
  let best = null;
  for (const reversed of [false, true]) {
    for (let shift = 0; shift < n; shift += 1) {
      const map = [];
      let err = 0;
      for (let i = 0; i < n; i += 1) {
        const j = reversed ? (((shift - i) % n) + n) % n : (shift + i) % n;
        map.push(j);
        err = Math.max(err, Math.hypot(A[i][0] - B[j][0], A[i][1] - B[j][1]));
        if (best && err >= best.err) break;
      }
      if (map.length === n && (!best || err < best.err)) best = { map, err, shift, reversed };
    }
  }
  return { ok: best.err <= tol, ...best };
}
