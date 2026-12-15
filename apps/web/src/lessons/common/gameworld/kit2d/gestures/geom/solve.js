/**
 * KIT2D GESTURES — geom/solve.js: TRIANGLES THAT KEEP WHAT THE LESSON KEEPS (GESTURE_LIBRARY_DESIGN.md §5.4 « Other
 * geometry »). PURE: no DOM, no clock, no chance. A triangle is { A, B, C } (points [x, y]); a = BC, b = CA, c = AB.
 *
 *   rightTriangle({ A, B, C, right = 'C', keep, drag, at, minLeg = 1, named, eps })  → { A, B, C, k?, moved }
 *       He drags the vertex `drag` towards the point `at`; the right angle (at `right`) is ALWAYS kept, and so is `keep`:
 *       keep 'hyp'      the hypotenuse stays: the right-angle vertex runs on the circle whose diameter it is (Thalès);
 *                       a hypotenuse end dragged turns the whole triangle about the other end
 *       keep 'angleA' | 'angleB'   that angle stays: the triangle is ENLARGED about that vertex (a homothety: the
 *                       dragged vertex runs on the ray from it, k = the ratio); that vertex dragged moves it all
 *       keep 'legA' | 'legB'       the leg [right vertex, A] (or B) stays: the other acute vertex runs on the
 *                       perpendicular at the right vertex, on its own side; a vertex of the kept leg dragged turns the
 *                       triangle about the other one
 *       keep 'shape'    nothing changes but the place: the whole triangle follows the hand (translation)
 *       Never a flat triangle: a leg never goes under `minLeg`. Each moved vertex is tidied, then snapped to `named`.
 *   trig(tri, at = 'A', right = 'C') → { adj, opp, hyp, cos, sin, tan, angle }   the classroom's ratios at an acute vertex
 *   triangleBySides({ a, b, c }, { A = [0, 0], B, side = 1 })  → { A, B, C, kind } | { kind: 'no' }
 *       the triangle built with the compass: AB = c laid from A (towards B, or along +x when B is absent or on A), C where the circles (A, b) and
 *       (B, a) meet. side = 1: C above AB ON SCREEN when AB goes right (cross(B − A, C − A) < 0 in an svg); −1 below.
 *       kind 'yes' | 'flat' (c = a + b: C on AB) | 'no' (no triangle: the triangle inequality fails)
 *   inequality(a, b, c) → 'yes' | 'flat' | 'no'   exact on decimals (written or numbers): exact.js fractions
 *   lawOfCosines({ a, b, C })      → { c }             the side facing the angle C (degrees) between a and b
 *   lawOfCosines({ a, b, c })      → { A, B, C }       the three angles (degrees), a whole degree within 1e-9 IS whole;
 *                                                      throws when the three lengths make no triangle (inequality 'no')
 *   pythagoras({ a, b } | { a, c } | { b, c })  → the missing one (c the hypotenuse): { a, b, c }
 *   isRight(a, b, c) → { right, big, rest }   the converse, EXACT on decimals (« 2,5 », 6, '6.5'): big = the longest
 *       side squared, rest = the sum of the two other squares, both exact fractions { n, d }; right only for a true
 *       triangle (0, 5, 5 is not one)
 *
 * Choices (spec silent): the right angle is named by its vertex; `keep` 'legA' keeps the leg that ends at A. Dragging a
 * vertex the constraint keeps TURNS the triangle about the other kept vertex (a set square turned on its corner) — it
 * never breaks the kept lengths; for `angle*` it TRANSLATES it (the angle's vertex is the homothety's centre).
 */
import { EPS, add, angleOf, cosD, dist, dot, mul, named as namedPoint, norm, perp, rot, sub, tidy } from './vec';
import { circleCircle } from './intersect';
import { add as fadd, cmp, fracOf, mul as fmul } from './exact';

const z = (x) => tidy(x) + 0;
const fin = (p, named, eps) => namedPoint([z(p[0]), z(p[1])], named, eps);
const NAMES = ['A', 'B', 'C'];
const others = (v) => NAMES.filter((n) => n !== v);

/** The tri turned about `pivot` so that the vertex `v` points towards `at` (lengths kept). */
function turnAbout(tri, pivotName, v, at) {
  const P = tri[pivotName];
  if (dist(at, P) <= EPS) return tri;
  const turn = angleOf(at, P) - angleOf(tri[v], P); // in the frame of the numbers, as vec.rot
  const out = {};
  for (const n of NAMES) out[n] = n === pivotName ? P : rot(tri[n], turn, P);
  return out;
}

export function rightTriangle({ A, B, C, right = 'C', keep = 'hyp', drag, at, minLeg = 1, named = [], eps = EPS }) {
  const tri = { A, B, C };
  if (!NAMES.includes(right) || !NAMES.includes(drag)) throw new Error('rightTriangle: sommets A, B ou C');
  const R = tri[right];
  const [P, Q] = others(right); // the two acute vertices
  let out = tri;
  let k;
  if (keep === 'shape') {
    const d = sub(at, tri[drag]);
    out = { A: add(A, d), B: add(B, d), C: add(C, d) };
  } else if (keep === 'hyp') {
    if (drag === right) {
      const M = mul(add(tri[P], tri[Q]), 0.5);
      const r = dist(tri[P], tri[Q]) / 2;
      const u = dist(at, M) <= EPS ? norm(sub(R, M)) : norm(sub(at, M));
      let X = add(M, mul(u, r));
      // never on a hypotenuse end: a leg keeps minLeg (the point goes back along the circle to the chord minLeg)
      for (const end of [tri[P], tri[Q]]) {
        if (dist(X, end) < minLeg) {
          const ang = 2 * Math.asin(Math.min(1, minLeg / (2 * r))) * (180 / Math.PI);
          const [c1, c2] = [rot(end, ang, M), rot(end, -ang, M)];
          X = dist(c1, X) <= dist(c2, X) ? c1 : c2;
        }
      }
      out = { ...tri, [right]: X };
    } else out = turnAbout(tri, drag === P ? Q : P, drag, at);
  } else if (keep === 'angleA' || keep === 'angleB') {
    const V = keep.slice(-1);
    if (V === right) throw new Error('rightTriangle: l’angle gardé est aigu');
    if (drag === V) {
      const d = sub(at, tri[V]);
      out = { A: add(A, d), B: add(B, d), C: add(C, d) };
    } else {
      const O = tri[V];
      const X = tri[drag];
      const len0 = dist(O, X);
      // k: the projection of the hand on the ray O → X, never giving a leg under minLeg
      const legs = [dist(R, tri[others(right).find((n) => n !== V)]), dist(R, O)];
      const kMin = minLeg / Math.min(...legs);
      k = Math.max(kMin, dot(sub(at, O), sub(X, O)) / (len0 * len0));
      out = {};
      for (const n of NAMES) out[n] = n === V ? O : add(O, mul(sub(tri[n], O), k));
    }
  } else if (keep === 'legA' || keep === 'legB') {
    const V = keep.slice(-1);
    if (V === right) throw new Error('rightTriangle: la jambe gardée va du sommet droit à un sommet aigu');
    const W = others(right).find((n) => n !== V); // the free acute vertex
    if (drag === W) {
      const u = norm(perp(sub(tri[V], R)));
      const side = Math.sign(dot(sub(tri[W], R), u)) || 1;
      const t = Math.max(minLeg, side * dot(sub(at, R), u));
      out = { ...tri, [W]: add(R, mul(u, side * t)) };
    } else out = turnAbout(tri, drag === V ? right : V, drag, at);
  } else throw new Error(`rightTriangle: keep inconnu (${keep})`);
  const res = { A: fin(out.A, named, eps), B: fin(out.B, named, eps), C: fin(out.C, named, eps), moved: true };
  if (k !== undefined) res.k = k;
  return res;
}

/** The ratios at the acute vertex `at` of a triangle right at `right`. */
export function trig(tri, at = 'A', right = 'C') {
  const other = others(right).find((n) => n !== at);
  const adj = dist(tri[at], tri[right]);
  const opp = dist(tri[other], tri[right]);
  const hyp = dist(tri[at], tri[other]);
  return {
    adj,
    opp,
    hyp,
    cos: adj / hyp,
    sin: opp / hyp,
    tan: opp / adj,
    angle: wholeIfClose((Math.atan2(opp, adj) * 180) / Math.PI),
  };
}

const wholeIfClose = (x) => (Math.abs(x - Math.round(x)) <= 1e-9 ? Math.round(x) : x);

const F = (x) => fracOf(typeof x === 'number' ? x : String(x));

/** The triangle inequality, exact: 'yes' | 'flat' | 'no'. */
export function inequality(a, b, c) {
  const s = [F(a), F(b), F(c)].sort(cmp);
  if (cmp(s[0], 0) <= 0) return 'no';
  const k = cmp(s[2], fadd(s[0], s[1]));
  return k < 0 ? 'yes' : k === 0 ? 'flat' : 'no';
}

/** The triangle of sides a = BC, b = CA, c = AB, built with the compass. */
export function triangleBySides({ a, b, c }, { A = [0, 0], B, side = 1, named = [], eps = EPS } = {}) {
  const kind = inequality(a, b, c);
  if (kind === 'no') return { kind };
  const u = B ? norm(sub(B, A)) : [0, 0];
  const dir = u[0] || u[1] ? u : [1, 0]; // B on A: AB laid along +x, as without B
  const BB = fin(add(A, mul(dir, c)), named, eps);
  const pts = circleCircle(A, b, BB, a, { named, eps });
  // circleCircle gives first the point with cross(B − A, C − A) > 0: BELOW AB on screen when AB goes right
  const C = pts.length === 1 ? pts[0] : side === 1 ? pts[1] : pts[0];
  return { A, B: BB, C, kind };
}

/** The law of cosines: a side from two sides and their angle, or the angles from three sides. */
export function lawOfCosines({ a, b, c, C }) {
  if (C !== undefined) return { c: z(Math.sqrt(Math.max(0, a * a + b * b - 2 * a * b * cosD(C)))) };
  if (inequality(a, b, c) === 'no') throw new Error('lawOfCosines: ces trois longueurs ne font pas un triangle');
  const ang = (x, y, opp) => {
    const v = Math.max(-1, Math.min(1, (x * x + y * y - opp * opp) / (2 * x * y)));
    return wholeIfClose((Math.acos(v) * 180) / Math.PI);
  };
  return { A: ang(b, c, a), B: ang(a, c, b), C: ang(a, b, c) };
}

/** The missing side of a right triangle (c the hypotenuse). */
export function pythagoras({ a, b, c }) {
  if (c === undefined) return { a, b, c: z(Math.hypot(a, b)) };
  const leg = (h, l) => {
    if (l > h) throw new Error('pythagoras: un côté de l’angle droit est plus court que l’hypoténuse');
    return z(Math.sqrt(h * h - l * l));
  };
  return a === undefined ? { a: leg(c, b), b, c } : { a, b: leg(c, a), c };
}

/** The converse of Pythagoras, exact on decimals. */
export function isRight(a, b, c) {
  const s = [F(a), F(b), F(c)].sort(cmp);
  const sq = (x) => fmul(x, x);
  const big = sq(s[2]);
  const rest = fadd(sq(s[0]), sq(s[1]));
  // three lengths that make no true triangle (a side 0, or flat) are never « rectangle »
  return { right: cmp(big, rest) === 0 && inequality(a, b, c) === 'yes', big, rest };
}
