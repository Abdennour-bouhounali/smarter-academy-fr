/**
 * KIT2D GESTURES — geom/intersect.js: WHERE TWO LINES MEET (GESTURE_LIBRARY_DESIGN.md §5.4 « Other geometry »): the
 * points of compass arcs, the snap points of a rubber band. PURE: no DOM, no clock, no chance.
 * A line or a segment is two points [a, b]; a circle is (centre, r). Every result point is tidied, then replaced by a
 * named point within eps (`{ named, eps }`, the floating-point rule): a judged point is never off by 1e-16.
 *
 *   lineLine([a, b], [c, d], o)               → point | null   (null: parallel, or the same line)
 *   lineSeg([a, b], [c, d], o)                → point | null   the line a b against the segment [c d] (ends included)
 *   segSeg([a, b], [c, d], o)                 → point | null   two segments (ends included); two collinear segments
 *                                               that share ONE end give it, a longer common stretch gives null; a
 *                                               zero-length segment is its point (lineSeg the same), never NaN
 *   lineCircle([a, b], centre, r, o)          → [] | [p] | [p, q]   ordered along a → b; [p] when tangent within eps
 *   segCircle([a, b], centre, r, o)           → the same, only the points on the segment
 *   circleCircle(c1, r1, c2, r2, o)           → [] | [p] | [p, q]   p on the side cross(c2 − c1, p − c1) > 0 first;
 *                                               [p] when tangent within eps; [] for one circle drawn twice
 *
 * Exactness: a meeting found by a square root is within EPS, so tangency is decided on DISTANCES within eps (never on a
 * discriminant's sign), and the points are written as centre + (c2 − c1)·(a/d) ± perp·(h/d): whole circles that meet at
 * whole points give whole points (circles of radius 5 centred 6 apart meet at (3, ±4) exactly).
 */
import { EPS, add, cross, dist, dot, named as namedPoint, sub, tidy } from './vec';

const z = (x) => tidy(x) + 0;
const fin = (p, { named = [], eps = EPS } = {}) => namedPoint([z(p[0]), z(p[1])], named, eps);
const at = (a, e, s) => [a[0] + e[0] * s, a[1] + e[1] * s];

/** s, t such that a + s(b − a) = c + t(d − c), or null when parallel. */
function params([a, b], [c, d]) {
  const r = sub(b, a);
  const q = sub(d, c);
  const den = cross(r, q);
  if (Math.abs(den) <= EPS * Math.hypot(...r) * Math.hypot(...q)) return null;
  const w = sub(c, a);
  return { s: cross(w, q) / den, t: cross(w, r) / den };
}

export function lineLine(l1, l2, o) {
  const k = params(l1, l2);
  return k ? fin(at(l1[0], sub(l1[1], l1[0]), k.s), o) : null;
}

/** Is s inside [0, 1] once measured in scene units (within eps)? */
const within = (s, L, eps = EPS) => s * L >= -eps && (s - 1) * L <= eps;

/** The distance from p to the segment [a b] (a zero-length segment is its point). */
function toSeg(p, [a, b]) {
  const e = sub(b, a);
  const ee = dot(e, e);
  const s = ee ? Math.max(0, Math.min(1, dot(sub(p, a), e) / ee)) : 0;
  return dist(p, at(a, e, s));
}

const isDot = ([a, b]) => a[0] === b[0] && a[1] === b[1];

export function lineSeg(l, sg, o = {}) {
  // a zero-length segment is a point: it is met when it lies on the line
  if (isDot(sg)) {
    const e = sub(l[1], l[0]);
    const L = Math.hypot(...e);
    return L && Math.abs(cross(e, sub(sg[0], l[0]))) / L <= (o.eps ?? EPS) ? fin(sg[0], o) : null;
  }
  const k = params(l, sg);
  if (!k || !within(k.t, dist(...sg), o.eps)) return null;
  return fin(at(sg[0], sub(sg[1], sg[0]), Math.max(0, Math.min(1, k.t))), o);
}

export function segSeg(s1, s2, o = {}) {
  // a zero-length segment is a point: met when it lies on the other segment (never NaN)
  if (isDot(s1) || isDot(s2)) {
    const [p, other] = isDot(s1) ? [s1[0], s2] : [s2[0], s1];
    return toSeg(p, other) <= (o.eps ?? EPS) ? fin(p, o) : null;
  }
  const k = params(s1, s2);
  if (k) {
    if (!within(k.s, dist(...s1), o.eps) || !within(k.t, dist(...s2), o.eps)) return null;
    return fin(at(s1[0], sub(s1[1], s1[0]), Math.max(0, Math.min(1, k.s))), o);
  }
  // parallel: collinear segments that share exactly one end
  const [a, b] = s1;
  const r = sub(b, a);
  const L = Math.hypot(...r);
  if (Math.abs(cross(r, sub(s2[0], a))) / L > (o.eps ?? EPS)) return null;
  const t0 = dot(sub(s2[0], a), r) / (L * L);
  const t1 = dot(sub(s2[1], a), r) / (L * L);
  const lo = Math.max(0, Math.min(t0, t1));
  const hi = Math.min(1, Math.max(t0, t1));
  if ((hi - lo) * L > (o.eps ?? EPS) || (lo - hi) * L > (o.eps ?? EPS)) return null;
  return fin(at(a, r, lo), o);
}

export function lineCircle([a, b], centre, r, o = {}) {
  const eps = o.eps ?? EPS;
  const e = sub(b, a);
  const ee = dot(e, e);
  if (!ee) throw new Error('lineCircle: deux points distincts attendus');
  const s0 = dot(sub(centre, a), e) / ee; // the foot of the centre on the line
  const foot = at(a, e, s0);
  const d = dist(centre, foot);
  if (d > r + eps) return [];
  if (Math.abs(d - r) <= eps) return [fin(foot, o)];
  const h = Math.sqrt(r * r - d * d) / Math.sqrt(ee);
  return [fin(at(a, e, s0 - h), o), fin(at(a, e, s0 + h), o)];
}

export function segCircle(sg, centre, r, o = {}) {
  const L = dist(...sg);
  const e = sub(sg[1], sg[0]);
  return lineCircle(sg, centre, r, o).filter((p) => within(dot(sub(p, sg[0]), e) / (L * L), L, o.eps));
}

export function circleCircle(c1, r1, c2, r2, o = {}) {
  const eps = o.eps ?? EPS;
  const v = sub(c2, c1);
  const d = Math.hypot(...v);
  if (d <= eps) return [];
  if (d > r1 + r2 + eps || d < Math.abs(r1 - r2) - eps) return [];
  const a = (d * d + r1 * r1 - r2 * r2) / (2 * d);
  const mid = add(c1, [(v[0] * a) / d, (v[1] * a) / d]);
  if (Math.abs(d - (r1 + r2)) <= eps || Math.abs(d - Math.abs(r1 - r2)) <= eps) return [fin(mid, o)];
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const n = [(-v[1] * h) / d, (v[0] * h) / d]; // cross(v, n) > 0
  return [fin(add(mid, n), o), fin(sub(mid, n), o)];
}
