/**
 * KIT2D GESTURES — geom/polygon.js: PLANE FIGURES CUT AND REBUILT (GESTURE_LIBRARY_DESIGN.md §5.4 « Polygons »). PURE: no
 * DOM, no clock, no chance. A polygon is a list of points [[x, y], …] (simple: its sides never cross), in either order.
 * A line is two of its points [a, b]. Nothing is ever mutated.
 *
 *   signedArea(poly)                  > 0 when the order turns from +x towards +y (clockwise ON SCREEN in an svg)
 *   area(poly) · perimeter(poly) · centroid(poly) · bbox(poly) → [x0, y0, x1, y1]
 *   orient(poly)                      the same polygon, in the order of positive signed area
 *   isConvex(poly)                    collinear vertices allowed
 *   contains(poly, p)                 edges count as inside (region.polygon's rule)
 *   sideOf(p, [a, b])                 1 (cross > 0), −1, or 0 within EPS of the line
 *   clipHalfPlane(poly, [a, b], side = 1)   the part on that side (Sutherland–Hodgman) or null (nothing left); one
 *                                     polygon: exact for a convex one — a non-convex one cut in several pieces comes back
 *                                     as ONE ring joined by zero-width bridges along the line (its area is right; use
 *                                     `cut` for the pieces)
 *   cut(poly, [a, b], { named, eps }) → [piece, …]   the polygon cut along the whole line: two pieces for a convex one
 *                                     (more for a non-convex one the line crosses several times); [poly] when the line
 *                                     misses it or only touches it. Pieces on the side cross > 0 first, each side in the
 *                                     order the outline meets them. New vertices are tidied, then replaced by a named
 *                                     point within eps (the floating-point rule)
 *   triangulate(poly)                 → triangles (ear clipping; collinear vertices dropped)
 *   convexParts(poly)                 [poly] if convex, else its triangles
 *   overlap(P, Q, eps)                do their INSIDES meet? (SAT on convex parts; touching edges or corners are not an
 *                                     overlap)
 *   intersectionArea(P, Q)            the area they share (convex parts clipped two by two)
 *   covers(outline, pieces, { eps })  → { ok, outside: [i], overlaps: [[i, j]], area, sum }
 *                                     ok ⇔ every piece lies INSIDE the outline (its area shared with the outline = its own
 *                                     area), the areas add up to the outline's, and no two pieces overlap. The tolerance
 *                                     on areas is eps × max(1, area(outline)). This proves the cut-and-rebuild (hauban:
 *                                     a square of 36 → 4 triangles, + 9 → a square of 45)
 *
 * Choices (spec silent): `cut` returns a LIST (not a pair) so a non-convex outline cut across several arms is honest;
 * collinear vertices of the outline are kept (a world may have named them), only the cut's own points that are not
 * corners of a piece are dropped.
 */
import { EPS, cross, dist, dot, named as namedPoint, sub, tidy } from './vec';
import { polygon as regionPolygon } from './region';

const z = (x) => tidy(x) + 0;

export function signedArea(poly) {
  let s = 0;
  for (let i = 0, n = poly.length; i < n; i += 1) s += cross(poly[i], poly[(i + 1) % n]);
  return s / 2;
}

export const area = (poly) => Math.abs(signedArea(poly));

export function perimeter(poly) {
  let s = 0;
  for (let i = 0, n = poly.length; i < n; i += 1) s += dist(poly[i], poly[(i + 1) % n]);
  return s;
}

export function centroid(poly) {
  const a = signedArea(poly);
  if (!a) {
    const n = poly.length;
    return [z(poly.reduce((s, p) => s + p[0], 0) / n), z(poly.reduce((s, p) => s + p[1], 0) / n)];
  }
  let cx = 0;
  let cy = 0;
  for (let i = 0, n = poly.length; i < n; i += 1) {
    const p = poly[i];
    const q = poly[(i + 1) % n];
    const c = cross(p, q);
    cx += (p[0] + q[0]) * c;
    cy += (p[1] + q[1]) * c;
  }
  return [z(cx / (6 * a)), z(cy / (6 * a))];
}

export const bbox = (poly) => [
  Math.min(...poly.map((p) => p[0])),
  Math.min(...poly.map((p) => p[1])),
  Math.max(...poly.map((p) => p[0])),
  Math.max(...poly.map((p) => p[1])),
];

export const orient = (poly) => (signedArea(poly) < 0 ? [...poly].reverse() : [...poly]);

export function isConvex(poly) {
  let sign = 0;
  for (let i = 0, n = poly.length; i < n; i += 1) {
    const c = cross(sub(poly[(i + 1) % n], poly[i]), sub(poly[(i + 2) % n], poly[(i + 1) % n]));
    if (Math.abs(c) <= EPS) continue;
    if (sign && Math.sign(c) !== sign) return false;
    sign = Math.sign(c);
  }
  return true;
}

export const contains = (poly, p) => regionPolygon(poly).contains(p);

/** The distance from p to the outline of poly. */
function edgeDist(poly, p) {
  let d = Infinity;
  for (let i = 0, n = poly.length; i < n; i += 1) {
    const a = poly[i];
    const e = sub(poly[(i + 1) % n], a);
    const ee = dot(e, e);
    const s = ee ? Math.max(0, Math.min(1, dot(sub(p, a), e) / ee)) : 0;
    d = Math.min(d, dist(p, [a[0] + e[0] * s, a[1] + e[1] * s]));
  }
  return d;
}

/** The signed distance of p from the line a→b (> 0 on the side cross > 0), 0 within EPS. */
function lineDist(p, [a, b]) {
  const d = sub(b, a);
  const l = Math.hypot(d[0], d[1]);
  if (!l) throw new Error('polygon: une droite passe par deux points distincts');
  const s = cross(d, sub(p, a)) / l;
  return Math.abs(s) <= EPS ? 0 : s;
}

export const sideOf = (p, line) => Math.sign(lineDist(p, line));

/** The point where the side p→q crosses the line (dp, dq: their signed distances, of opposite signs). */
function crossing(p, q, dp, dq, named, eps) {
  const s = dp / (dp - dq);
  return namedPoint([z(p[0] + (q[0] - p[0]) * s), z(p[1] + (q[1] - p[1]) * s)], named, eps);
}

/** The part of poly on one side of the line (Sutherland–Hodgman), or null. */
export function clipHalfPlane(poly, line, side = 1, { named = [], eps = EPS } = {}) {
  const out = [];
  const n = poly.length;
  for (let i = 0; i < n; i += 1) {
    const p = poly[i];
    const q = poly[(i + 1) % n];
    const dp = side * lineDist(p, line);
    const dq = side * lineDist(q, line);
    if (dp >= 0) out.push(p);
    if ((dp > 0 && dq < 0) || (dp < 0 && dq > 0)) out.push(crossing(p, q, dp, dq, named, eps));
  }
  const clean = out.filter((p, i) => !eqP(p, out[(i + 1) % out.length]));
  return clean.length >= 3 && area(clean) > EPS ? clean : null;
}

const eqP = (p, q) => p[0] === q[0] && p[1] === q[1];

/** The polygon cut along the whole line. */
export function cut(poly, line, { named = [], eps = EPS } = {}) {
  const P = orient(poly);
  const ds = P.map((p) => lineDist(p, line));
  if (ds.every((d) => d >= 0) || ds.every((d) => d <= 0)) return [poly];
  // the outline with its crossing points, each marked on the line or not
  const V = [];
  const n = P.length;
  for (let i = 0; i < n; i += 1) {
    const j = (i + 1) % n;
    V.push({ p: P[i], on: ds[i] === 0, mine: true });
    if ((ds[i] > 0 && ds[j] < 0) || (ds[i] < 0 && ds[j] > 0))
      V.push({ p: crossing(P[i], P[j], ds[i], ds[j], named, eps), on: true, mine: false });
  }
  const m = V.length;
  const [a, b] = line;
  const dir = sub(b, a);
  const along = (k) => dot(sub(V[k].p, a), dir);
  const onIdx = V.map((v, k) => k)
    .filter((k) => V[k].on)
    .sort((k1, k2) => along(k1) - along(k2));
  // a chord joins two neighbours on the line when the stretch between them is INSIDE the outline
  const chords = Array.from({ length: m }, () => []);
  for (let s = 0; s + 1 < onIdx.length; s += 1) {
    const [k1, k2] = [onIdx[s], onIdx[s + 1]];
    const mid = [(V[k1].p[0] + V[k2].p[0]) / 2, (V[k1].p[1] + V[k2].p[1]) / 2];
    if (contains(P, mid) && edgeDist(P, mid) > eps) {
      chords[k1].push(k2);
      chords[k2].push(k1);
    }
  }
  // faces on the left of each directed edge (the outline runs with its inside on the left): take the leftmost turn
  const used = new Set();
  const key = (u, v) => `${u}>${v}`;
  const pieces = [];
  for (let start = 0; start < m; start += 1) {
    if (used.has(key(start, (start + 1) % m))) continue;
    const face = [];
    let [u, v] = [start, (start + 1) % m];
    for (let guard = 0; guard <= 4 * m && !used.has(key(u, v)); guard += 1) {
      used.add(key(u, v));
      face.push(u);
      const back = Math.atan2(V[u].p[1] - V[v].p[1], V[u].p[0] - V[v].p[0]);
      let best = null;
      for (const w of [(v + 1) % m, ...chords[v]]) {
        if (w === u) continue; // never straight back the way he came
        const ang = Math.atan2(V[w].p[1] - V[v].p[1], V[w].p[0] - V[v].p[0]);
        // the clockwise angle from the way back to this way: the smallest is the leftmost turn
        let cw = back - ang;
        while (cw <= 0) cw += 2 * Math.PI;
        while (cw > 2 * Math.PI) cw -= 2 * Math.PI;
        if (!best || cw < best.cw) best = { w, cw };
      }
      [u, v] = [v, best.w];
    }
    // drop the cut's own points that are no corner of this piece
    const ring = face.filter((k, i) => {
      if (V[k].mine) return true;
      const p = V[face[(i - 1 + face.length) % face.length]].p;
      const q = V[face[(i + 1) % face.length]].p;
      return Math.abs(cross(sub(V[k].p, p), sub(q, V[k].p))) > EPS * Math.max(1, dist(p, q));
    });
    const pts = ring.map((k) => V[k].p);
    if (pts.length >= 3 && area(pts) > eps) pieces.push(pts);
  }
  const sideOfPiece = (pc) => Math.sign(lineDist(centroid(pc), line));
  return [...pieces.filter((pc) => sideOfPiece(pc) > 0), ...pieces.filter((pc) => sideOfPiece(pc) <= 0)];
}

/** Triangles of a simple polygon (ear clipping). */
export function triangulate(poly) {
  let idx = orient(poly);
  const tris = [];
  let guard = 0;
  while (idx.length > 3 && guard < 10000) {
    guard += 1;
    const n = idx.length;
    let cutOne = false;
    for (let i = 0; i < n; i += 1) {
      const [p, v, q] = [idx[(i - 1 + n) % n], idx[i], idx[(i + 1) % n]];
      const c = cross(sub(v, p), sub(q, v));
      if (Math.abs(c) <= EPS) {
        idx = idx.filter((_, k) => k !== i); // a flat corner: no triangle, just gone
        cutOne = true;
        break;
      }
      if (c < 0) continue;
      const tri = [p, v, q];
      const blocked = idx.some(
        (r) => r !== p && r !== v && r !== q && !eqP(r, p) && !eqP(r, v) && !eqP(r, q) && contains(tri, r),
      );
      if (blocked) continue;
      tris.push(tri);
      idx = idx.filter((_, k) => k !== i);
      cutOne = true;
      break;
    }
    if (!cutOne) break; // not a simple polygon: what is left is given as is
  }
  if (idx.length === 3 && area(idx) > EPS) tris.push(idx);
  return tris;
}

export const convexParts = (poly) => (isConvex(poly) ? [orient(poly)] : triangulate(poly));

/** SAT on two convex polygons: do their insides meet by more than eps? */
function convexOverlap(A, B, eps) {
  for (const P of [A, B]) {
    for (let i = 0, n = P.length; i < n; i += 1) {
      const e = sub(P[(i + 1) % n], P[i]);
      const l = Math.hypot(e[0], e[1]);
      if (!l) continue;
      const ax = [-e[1] / l, e[0] / l];
      const pa = A.map((p) => dot(p, ax));
      const pb = B.map((p) => dot(p, ax));
      if (Math.max(...pa) <= Math.min(...pb) + eps || Math.max(...pb) <= Math.min(...pa) + eps) return false;
    }
  }
  return true;
}

/** Do the insides of P and Q meet? Touching edges or corners are not an overlap. */
export function overlap(P, Q, eps = EPS) {
  const ps = convexParts(P);
  const qs = convexParts(Q);
  return ps.some((a) => qs.some((b) => convexOverlap(a, b, eps)));
}

/** A convex subject clipped by a convex window (both in positive order). */
function clipConvex(subject, win) {
  let out = subject;
  for (let i = 0, n = win.length; i < n && out; i += 1) {
    const a = win[i];
    const b = win[(i + 1) % n];
    if (eqP(a, b)) continue;
    out = clipHalfPlane(out, [a, b], 1);
  }
  return out;
}

/** The area P and Q share. */
export function intersectionArea(P, Q) {
  let s = 0;
  for (const a of convexParts(P))
    for (const b of convexParts(Q)) {
      const c = clipConvex(a, b);
      if (c) s += area(c);
    }
  return s;
}

/** Do the pieces rebuild the outline: each inside it, areas adding up, none overlapping? */
export function covers(outline, pieces, { eps = EPS } = {}) {
  const A = area(outline);
  const tol = eps * Math.max(1, A);
  const outside = [];
  pieces.forEach((pc, i) => {
    if (Math.abs(intersectionArea(pc, outline) - area(pc)) > tol) outside.push(i);
  });
  const overlaps = [];
  for (let i = 0; i < pieces.length; i += 1)
    for (let j = i + 1; j < pieces.length; j += 1) if (overlap(pieces[i], pieces[j], eps)) overlaps.push([i, j]);
  const sum = pieces.reduce((s, pc) => s + area(pc), 0);
  return { ok: !outside.length && !overlaps.length && Math.abs(sum - A) <= tol, outside, overlaps, area: A, sum };
}
