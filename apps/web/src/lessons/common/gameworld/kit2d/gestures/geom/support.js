/**
 * KIT2D GESTURES — geom/support.js: THE LINES A HAND MOVES ALONG (GESTURE_LIBRARY_DESIGN.md §5.4 « Supports »). PURE: no
 * DOM, no clock, no chance. Every support has one shape:
 *
 *   Support = { kind, project(p, prevT?) → { t, p, d }, point(t), tangent(t) → unit vector, length, min, max,
 *               clampT(t), closed, sign?(t, special = 0) → −1 | 0 | 1 }
 *   (`d`: the distance from the hand to the projected point; `prevT`: the last t, used by the circle to stay continuous)
 *
 *   axis(origin, unit, { min, max })   a straight line where t COUNTS `unit` vectors from `origin` (a graph's axis:
 *                                       t is the graph's own number); bounded by min / max when given
 *   segment(a, b)                       t = the distance walked from a, in [0, |ab|]
 *   ray(origin, towards, { through })   t = the distance from origin, ≥ 0; `through: true` lets it cross its origin with a
 *                                       sign (t < 0 behind it)
 *   line(a, b)                          t = the signed distance from a, along a → b, unbounded
 *   circle(centre, r, { yDown })        t in DEGREES, unwrapped (it counts turns: give `prevT` to `project`)
 *   arc(centre, r, from, to, { yDown }) t in degrees in [min(from, to), max(from, to)]; a hand beyond it lands on the
 *                                       nearer end ALONG THE CIRCLE (span ≤ 360°)
 *   polyline(points, { closed })        t = the distance walked along it (a closed one wraps)
 *   bezier([p0, p1, p2(, p3)])          quadratic or cubic; t = the distance walked (64-segment table, each segment's
 *                                       length by 5-point Gauss–Legendre; projection: nearest sample, then Newton)
 *   curve(f, { from, to, samples })     the graph y = f(x) in scene units; t = x
 *   path(fn, { from, to, samples, closed })  any parametric line fn(s) → [x, y]; t = s
 *
 * Exactness (§5.4 « Floating point »): projection is exact on axis, segment, ray and line up to the float of one dot
 * product; a projection that lands within EPS of an end (or a vertex) IS that end. The circle and the arc use the exact
 * cos / sin of vec.js, so quarter turns carry no 6e-17.
 * Choices (spec silent): t is the distance walked wherever that is defined (so a linear scale means the same thing on a
 * segment, a polyline and a bezier), degrees on circles, the parameter on a curve or a path. `yDown: true` (default):
 * the scene is an svg, and the circle's degrees turn counter-clockwise ON SCREEN (0° to the right, 90° up).
 */
import { EPS, add, angleOf, cosD, dist, dot, len, mul, norm, normAngle, sinD, sub, tidy, unwrap } from './vec';

const clampTo = (t, lo, hi) => Math.max(lo, Math.min(hi, t));

/**
 * A straight support: t = L·s where a + e·s is the point (L = 1 counts `e` vectors, L = |e| walks distance). Kept in s
 * so a projection of whole numbers stays whole: dot / dot, then one product.
 */
function straight(kind, a, e, lo, hi, { ends = {}, walk = true } = {}) {
  const ee = dot(e, e);
  if (!ee) throw new Error(`${kind}: deux points distincts attendus`);
  const L = walk ? Math.sqrt(ee) : 1;
  const unit = norm(e);
  const clampT = (t) => clampTo(t, lo, hi);
  const point = (t) => {
    const c = clampT(t);
    if (c === lo && ends.lo) return ends.lo;
    if (c === hi && ends.hi) return ends.hi;
    // (e · c) / L, not e · (c / L): 7 / 100 × 100 is 7.000000000000001, 100 × 7 / 100 is 7
    return [tidy(a[0] + (e[0] * c) / L) + 0, tidy(a[1] + (e[1] * c) / L) + 0];
  };
  return {
    kind,
    min: lo,
    max: hi,
    closed: false,
    length: Number.isFinite(lo) && Number.isFinite(hi) ? ((hi - lo) * Math.sqrt(ee)) / L : Infinity,
    clampT,
    point,
    tangent: () => unit,
    sign: (t, special = 0) => Math.sign(t - special),
    project(p) {
      // dot / L (or dot / ee on an axis), then tidied: whole inputs give whole t (never 0.07 × 100)
      let t = tidy(walk ? dot(sub(p, a), e) / L : dot(sub(p, a), e) / ee);
      const perT = Math.sqrt(ee) / L; // scene units per unit of t
      if (Number.isFinite(lo) && Math.abs(t - lo) * perT <= EPS) t = lo;
      if (Number.isFinite(hi) && Math.abs(t - hi) * perT <= EPS) t = hi;
      t = clampT(t);
      const q = point(t);
      return { t, p: q, d: dist(p, q) };
    },
  };
}

/** A straight line where t counts `unit` vectors from `origin` (a graph's axis). */
export function axis(origin, unit, { min = -Infinity, max = Infinity } = {}) {
  return straight('axis', origin, unit, min, max, { walk: false });
}

/** The segment [ab]; t = the distance walked from a. */
export function segment(a, b) {
  return straight('segment', a, sub(b, a), 0, dist(a, b), { ends: { lo: a, hi: b } });
}

/** The ray [origin, towards); `through: true` crosses its origin (t signed). */
export function ray(origin, towards, { through = false } = {}) {
  const s = straight('ray', origin, sub(towards, origin), through ? -Infinity : 0, Infinity, { ends: { lo: origin } });
  return { ...s, through };
}

/** The line (ab); t = the signed distance from a. */
export function line(a, b) {
  return straight('line', a, sub(b, a), -Infinity, Infinity);
}

/** The point at `deg` on a circle (exact on the quarter turns). */
const onCircle = (c, r, deg, yDown) => [c[0] + r * cosD(deg) + 0, c[1] + (yDown ? -r : r) * sinD(deg) + 0];
const angleAt = (c, p, yDown) => angleOf(yDown ? [p[0] - c[0], c[1] - p[1]] : sub(p, c));
const circleTangent = (deg, yDown) => [-sinD(deg) + 0, (yDown ? -cosD(deg) : cosD(deg)) + 0];

/** A circle; t in degrees, unwrapped against `prevT`. */
export function circle(centre, r, { yDown = true } = {}) {
  return {
    kind: 'circle',
    min: -Infinity,
    max: Infinity,
    closed: true,
    length: 2 * Math.PI * r,
    clampT: (t) => t,
    point: (t) => onCircle(centre, r, t, yDown),
    tangent: (t) => circleTangent(t, yDown),
    sign: (t, special = 0) => Math.sign(t - special),
    project(p, prevT) {
      const t = unwrap(prevT, angleAt(centre, p, yDown));
      const q = onCircle(centre, r, t, yDown);
      return { t, p: q, d: Math.abs(dist(p, centre) - r) <= EPS ? 0 : dist(p, q) };
    },
  };
}

/** An arc of a circle from `from` to `to` degrees (span ≤ 360). */
export function arc(centre, r, from, to, { yDown = true } = {}) {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  if (hi - lo > 360) throw new Error('arc: au plus un tour (un cercle sinon)');
  const mid = (lo + hi) / 2;
  const clampT = (t) => clampTo(t, lo, hi);
  const point = (t) => onCircle(centre, r, clampT(t), yDown);
  return {
    kind: 'arc',
    min: lo,
    max: hi,
    closed: false,
    length: (r * (hi - lo) * Math.PI) / 180,
    clampT,
    point,
    tangent: (t) => circleTangent(clampT(t), yDown),
    sign: (t, special = 0) => Math.sign(t - special),
    project(p) {
      const a = mid + normAngle(angleAt(centre, p, yDown) - mid);
      let t = a;
      if (a < lo || a > hi) {
        const toLo = Math.abs(normAngle(a - lo));
        const toHi = Math.abs(normAngle(a - hi));
        t = toHi < toLo ? hi : lo;
      }
      if (Math.abs(t - lo) <= EPS) t = lo;
      if (Math.abs(t - hi) <= EPS) t = hi;
      const q = point(t);
      return { t, p: q, d: dist(p, q) };
    },
  };
}

/** The closest point of segment [a, b] to p: { s in [0, 1], q, d }. */
function onSegment(p, a, b) {
  const e = sub(b, a);
  const ee = dot(e, e);
  let s = ee ? dot(sub(p, a), e) / ee : 0;
  const l = Math.sqrt(ee);
  if (s * l <= EPS) s = 0;
  if ((1 - s) * l <= EPS) s = 1;
  s = clampTo(s, 0, 1);
  const q = s === 0 ? a : s === 1 ? b : add(a, mul(e, s));
  return { s, q, d: dist(p, q) };
}

/** A broken line; t = the distance walked along it. */
export function polyline(points, { closed = false } = {}) {
  if (points.length < 2) throw new Error('polyline: deux points au moins');
  if (points.every((q) => q[0] === points[0][0] && q[1] === points[0][1]))
    throw new Error('polyline: des points distincts attendus');
  const pts = closed ? [...points, points[0]] : points;
  const segs = [];
  const cum = [0];
  for (let i = 0; i + 1 < pts.length; i += 1) {
    segs.push(dist(pts[i], pts[i + 1]));
    cum.push(cum[i] + segs[i]);
  }
  const total = cum[cum.length - 1];
  const clampT = closed ? (t) => ((t % total) + total) % total : (t) => clampTo(t, 0, total);
  const segOf = (t) => {
    let i = 0;
    while (i < segs.length - 1 && t >= cum[i + 1]) i += 1;
    return i;
  };
  const point = (t) => {
    const c = clampT(t);
    const i = segOf(c);
    if (c === cum[i]) return pts[i];
    if (c === cum[i + 1]) return pts[i + 1];
    return add(pts[i], mul(sub(pts[i + 1], pts[i]), (c - cum[i]) / segs[i]));
  };
  return {
    kind: 'polyline',
    min: 0,
    max: total,
    closed,
    length: total,
    clampT,
    point,
    tangent: (t) => {
      const i = segOf(clampT(t));
      return norm(sub(pts[i + 1], pts[i]));
    },
    sign: (t, special = 0) => Math.sign(t - special),
    project(p) {
      let best = null;
      for (let i = 0; i < segs.length; i += 1) {
        const o = onSegment(p, pts[i], pts[i + 1]);
        if (!best || o.d < best.d - EPS) best = { ...o, i };
      }
      const t = best.s === 1 ? cum[best.i + 1] : cum[best.i] + best.s * segs[best.i];
      return { t: closed && t === total ? 0 : t, p: best.q, d: best.d };
    },
  };
}

const N = 64;
const GL = [
  [0, 0.5688888888888889],
  [-0.5384693101056831, 0.4786286704993665],
  [0.5384693101056831, 0.4786286704993665],
  [-0.906179845938664, 0.2369268850561891],
  [0.906179845938664, 0.2369268850561891],
];

/** A quadratic or cubic Bézier; t = the distance walked (table of 64 segments). */
export function bezier(ctrl) {
  if (ctrl.length !== 3 && ctrl.length !== 4) throw new Error('bezier: 3 ou 4 points de contrôle');
  const cubic = ctrl.length === 4;
  const [p0, p1, p2, p3] = ctrl;
  const at = (u) => {
    if (u <= 0) return p0;
    if (u >= 1) return cubic ? p3 : p2;
    const v = 1 - u;
    const w = cubic ? [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u] : [v * v, 2 * v * u, u * u];
    return [0, 1].map((k) => ctrl.reduce((s, c, i) => s + w[i] * c[k], 0));
  };
  const d1 = (u) => {
    const v = 1 - u;
    if (!cubic) return [0, 1].map((k) => 2 * v * (p1[k] - p0[k]) + 2 * u * (p2[k] - p1[k]));
    return [0, 1].map((k) => 3 * v * v * (p1[k] - p0[k]) + 6 * v * u * (p2[k] - p1[k]) + 3 * u * u * (p3[k] - p2[k]));
  };
  const d2 = (u) => {
    const v = 1 - u;
    if (!cubic) return [0, 1].map((k) => 2 * (p2[k] - 2 * p1[k] + p0[k]));
    return [0, 1].map((k) => 6 * v * (p2[k] - 2 * p1[k] + p0[k]) + 6 * u * (p3[k] - 2 * p2[k] + p1[k]));
  };
  const segs = [];
  const cum = [0];
  for (let i = 0; i < N; i += 1) {
    const [a, b] = [i / N, (i + 1) / N];
    const h = (b - a) / 2;
    const m = (a + b) / 2;
    segs.push(GL.reduce((s, [x, w]) => s + w * h * len(d1(m + h * x)), 0));
    cum.push(cum[i] + segs[i]);
  }
  const total = cum[N];
  const clampT = (t) => clampTo(t, 0, total);
  const lenAt = (u) => {
    if (u <= 0) return 0;
    if (u >= 1) return total;
    const i = Math.min(N - 1, Math.floor(u * N));
    return cum[i] + (u * N - i) * segs[i];
  };
  const uAt = (t) => {
    const c = clampT(t);
    if (c <= 0) return 0;
    if (c >= total) return 1;
    let i = 0;
    while (i < N - 1 && c >= cum[i + 1]) i += 1;
    return segs[i] ? (i + (c - cum[i]) / segs[i]) / N : i / N;
  };
  const point = (t) => at(uAt(t));
  const d2of = (u, p) => {
    const q = at(u);
    return (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
  };
  return {
    kind: 'bezier',
    min: 0,
    max: total,
    closed: false,
    length: total,
    clampT,
    point,
    tangent: (t) => norm(d1(uAt(t))),
    sign: (t, special = 0) => Math.sign(t - special),
    lenAt,
    uAt,
    project(p) {
      let bu = 0;
      let bd = Infinity;
      for (let i = 0; i <= N; i += 1) {
        const dd = d2of(i / N, p);
        if (dd < bd) [bu, bd] = [i / N, dd];
      }
      const lo = Math.max(0, bu - 1 / N);
      const hi = Math.min(1, bu + 1 / N);
      let u = bu;
      for (let k = 0; k < 8; k += 1) {
        const q = at(u);
        const r = sub(q, p);
        const a1 = d1(u);
        const f = dot(r, a1);
        const fp = dot(a1, a1) + dot(r, d2(u));
        if (!fp) break;
        const nu = clampTo(u - f / fp, lo, hi);
        if (d2of(nu, p) > d2of(u, p)) break;
        if (Math.abs(nu - u) < 1e-15) break;
        u = nu;
      }
      const t = lenAt(u);
      const q = point(t);
      return { t, p: q, d: dist(p, q) };
    },
  };
}

/** A projector by samples then a golden-section search: deterministic, the same steps every time. */
function sampled(fn, from, to, samples) {
  const xs = Array.from({ length: samples + 1 }, (_, i) => from + ((to - from) * i) / samples);
  const d2of = (s, p) => {
    const q = fn(s);
    return (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
  };
  let total = 0;
  for (let i = 0; i < samples; i += 1) total += dist(fn(xs[i]), fn(xs[i + 1]));
  return {
    total,
    project(p) {
      let bi = 0;
      let bd = Infinity;
      xs.forEach((s, i) => {
        const dd = d2of(s, p);
        if (Number.isFinite(dd) && dd < bd) [bi, bd] = [i, dd];
      });
      let a = xs[Math.max(0, bi - 1)];
      let b = xs[Math.min(samples, bi + 1)];
      const g = (Math.sqrt(5) - 1) / 2;
      for (let k = 0; k < 60; k += 1) {
        const c = b - g * (b - a);
        const d = a + g * (b - a);
        if (d2of(c, p) <= d2of(d, p)) b = d;
        else a = c;
      }
      let s = (a + b) / 2;
      if (d2of(xs[bi], p) <= d2of(s, p)) s = xs[bi];
      return s;
    },
  };
}

/** The graph y = f(x), x in [from, to]; t = x. */
export function curve(f, { from, to, samples = 128 } = {}) {
  if (!(to > from)) throw new Error('curve: from < to attendu');
  const fn = (x) => [x, f(x)];
  const S = sampled(fn, from, to, samples);
  const clampT = (t) => clampTo(t, from, to);
  const h = (to - from) * 1e-6;
  return {
    kind: 'curve',
    min: from,
    max: to,
    closed: false,
    length: S.total,
    clampT,
    point: (t) => fn(clampT(t)),
    tangent: (t) => {
      const x = clampT(t);
      const [x0, x1] = [Math.max(from, x - h), Math.min(to, x + h)];
      return norm([x1 - x0, f(x1) - f(x0)]);
    },
    sign: (t, special = 0) => Math.sign(t - special),
    project(p) {
      const t = S.project(p);
      const q = fn(t);
      return { t, p: q, d: dist(p, q) };
    },
  };
}

/** Any parametric line fn(s) → [x, y], s in [from, to]; t = s. */
export function path(fn, { from = 0, to = 1, samples = 128, closed = false } = {}) {
  if (!(to > from)) throw new Error('path: from < to attendu');
  const S = sampled(fn, from, to, samples);
  const span = to - from;
  const clampT = closed ? (t) => from + ((((t - from) % span) + span) % span) : (t) => clampTo(t, from, to);
  const h = span * 1e-6;
  return {
    kind: 'path',
    min: from,
    max: to,
    closed,
    length: S.total,
    clampT,
    point: (t) => fn(clampT(t)),
    tangent: (t) => {
      const s = clampT(t);
      const [s0, s1] = [Math.max(from, s - h), Math.min(to, s + h)];
      return norm(sub(fn(s1), fn(s0)));
    },
    sign: (t, special = 0) => Math.sign(t - special),
    project(p) {
      const t = S.project(p);
      const q = fn(t);
      return { t, p: q, d: dist(p, q) };
    },
  };
}
