/**
 * KIT2D GESTURES — geom/region.js: WHERE A HAND OR A DROP COUNTS (GESTURE_LIBRARY_DESIGN.md §5.4 « Regions »). PURE: no
 * DOM, no clock, no chance. A drop is accepted anywhere on the target's SHAPE (founder): a region is that shape.
 *
 *   Region = { kind, contains(p), distance(p) (0 inside), depth(p) (inside: how far from the edge; 0 outside),
 *              centre, bbox: [x0, y0, x1, y1] }
 *
 *   rect(x, y, w, h)                         (a negative w or h counts the other way)
 *   circle(centre, r)
 *   polygon(points)                          any simple polygon, convex or not; its edges count as inside
 *   capsule(a, b, width = 28)                a thin side made thick enough to hit: never under 28 units wide
 *   arcBand(centre, r0, r1, from, to, { yDown })   a ring's piece between two radii and two angles (degrees,
 *                                            counter-clockwise on screen when yDown, as support.arc); 360° = a ring
 *   band(lo, hi, ruler, { width = 28 })      the stretch of a ruler's support between the values lo and hi, `width`
 *                                            thick (a stretch of a number line, of a dial)
 *   union(...regions)                        any of them
 *   inset(region, k)                         k > 0 shrinks it by k, k < 0 grows it by −k (a reach pad)
 *
 * Choices (spec silent): edges are inside (a drop on the line is on the shape); a band's distance outside its two ends is
 * measured to the end points of its spine (exact on straight supports, close on curved ones); the centre of a polygon is
 * its area centroid, of a union the middle of its box.
 */
import { EPS, add, angleOf, cosD, dist, dot, mul, normAngle, sinD, sub } from './vec';

/** The distance from p to the segment [a, b]. */
function segDist(p, a, b) {
  const e = sub(b, a);
  const ee = dot(e, e);
  const s = ee ? Math.max(0, Math.min(1, dot(sub(p, a), e) / ee)) : 0;
  return dist(p, add(a, mul(e, s)));
}

const boxOf = (pts) => [
  Math.min(...pts.map((p) => p[0])),
  Math.min(...pts.map((p) => p[1])),
  Math.max(...pts.map((p) => p[0])),
  Math.max(...pts.map((p) => p[1])),
];

/** A rectangle. */
export function rect(x, y, w, h) {
  const [x0, x1] = w < 0 ? [x + w, x] : [x, x + w];
  const [y0, y1] = h < 0 ? [y + h, y] : [y, y + h];
  const contains = ([px, py]) => px >= x0 - EPS && px <= x1 + EPS && py >= y0 - EPS && py <= y1 + EPS;
  return {
    kind: 'rect',
    contains,
    distance: ([px, py]) => Math.hypot(Math.max(x0 - px, 0, px - x1), Math.max(y0 - py, 0, py - y1)),
    depth: (p) => (contains(p) ? Math.max(0, Math.min(p[0] - x0, x1 - p[0], p[1] - y0, y1 - p[1])) : 0),
    centre: [(x0 + x1) / 2, (y0 + y1) / 2],
    bbox: [x0, y0, x1, y1],
  };
}

/** A disc. */
export function circle(centre, r) {
  return {
    kind: 'circle',
    contains: (p) => dist(p, centre) <= r + EPS,
    distance: (p) => Math.max(0, dist(p, centre) - r),
    depth: (p) => Math.max(0, r - dist(p, centre)),
    centre,
    bbox: [centre[0] - r, centre[1] - r, centre[0] + r, centre[1] + r],
  };
}

/** Any simple polygon; its edges count as inside. */
export function polygon(points) {
  if (points.length < 3) throw new Error('polygon: trois sommets au moins');
  const n = points.length;
  const edgeDist = (p) => {
    let d = Infinity;
    for (let i = 0; i < n; i += 1) d = Math.min(d, segDist(p, points[i], points[(i + 1) % n]));
    return d;
  };
  const contains = (p) => {
    if (edgeDist(p) <= EPS) return true;
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i, i += 1) {
      const [xi, yi] = points[i];
      const [xj, yj] = points[j];
      if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < n; i += 1) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[(i + 1) % n];
    const c = x0 * y1 - x1 * y0;
    a += c;
    cx += (x0 + x1) * c;
    cy += (y0 + y1) * c;
  }
  const centre = a
    ? [cx / (3 * a), cy / (3 * a)]
    : [points.reduce((s, p) => s + p[0], 0) / n, points.reduce((s, p) => s + p[1], 0) / n];
  return {
    kind: 'polygon',
    points,
    contains,
    distance: (p) => (contains(p) ? 0 : edgeDist(p)),
    depth: (p) => (contains(p) ? edgeDist(p) : 0),
    centre,
    bbox: boxOf(points),
  };
}

/** A thin side made thick enough to hit (never under 28 units wide). */
export function capsule(a, b, width = 28) {
  const r = Math.max(width, 28) / 2;
  const box = boxOf([a, b]);
  return {
    kind: 'capsule',
    radius: r,
    contains: (p) => segDist(p, a, b) <= r + EPS,
    distance: (p) => Math.max(0, segDist(p, a, b) - r),
    depth: (p) => Math.max(0, r - segDist(p, a, b)),
    centre: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    bbox: [box[0] - r, box[1] - r, box[2] + r, box[3] + r],
  };
}

/** A piece of a ring: radii r0..r1, angles from..to (degrees, counter-clockwise on screen when yDown). */
export function arcBand(centre, r0, r1, from, to, { yDown = true } = {}) {
  const [ra, rb] = [Math.min(r0, r1), Math.max(r0, r1)];
  const [lo, hi] = [Math.min(from, to), Math.max(from, to)];
  const full = hi - lo >= 360;
  const mid = (lo + hi) / 2;
  const at = (deg, r) => [centre[0] + r * cosD(deg) + 0, centre[1] + (yDown ? -r : r) * sinD(deg) + 0];
  const angle = (p) => mid + normAngle(angleOf(yDown ? [p[0] - centre[0], centre[1] - p[1]] : sub(p, centre)) - mid);
  const within = (p) => full || (angle(p) >= lo - EPS && angle(p) <= hi + EPS);
  const ends = full
    ? []
    : [
        [at(lo, ra), at(lo, rb)],
        [at(hi, ra), at(hi, rb)],
      ];
  const toEnds = (p) => Math.min(...ends.map(([a, b]) => segDist(p, a, b)));
  const contains = (p) => {
    const rr = dist(p, centre);
    return rr >= ra - EPS && rr <= rb + EPS && within(p);
  };
  const pts = [at(lo, ra), at(lo, rb), at(hi, ra), at(hi, rb)];
  for (let k = Math.ceil(lo / 90) * 90; k <= hi; k += 90) pts.push(at(k, rb));
  return {
    kind: 'arcBand',
    contains,
    distance(p) {
      if (contains(p)) return 0;
      const rr = dist(p, centre);
      if (within(p)) return Math.max(ra - rr, rr - rb, 0);
      return toEnds(p);
    },
    depth(p) {
      if (!contains(p)) return 0;
      const rr = dist(p, centre);
      return Math.min(rr - ra, rb - rr, full ? Infinity : toEnds(p));
    },
    centre: at(mid, (ra + rb) / 2),
    bbox: boxOf(pts),
  };
}

/** The stretch of a ruler's support between the values lo and hi, `width` thick. */
export function band(lo, hi, ruler, { width = 28 } = {}) {
  const [a, b] = [Math.min(lo, hi), Math.max(lo, hi)];
  const { support, scale } = ruler;
  const [ta, tb] = [scale.toT(a), scale.toT(b)];
  const tm = (ta + tb) / 2;
  const h = width / 2;
  const [pa, pb] = [support.point(ta), support.point(tb)];
  const look = (p) => {
    const o = support.project(p, tm);
    const v = scale.toV(o.t);
    return { ...o, v, on: v >= a - EPS && v <= b + EPS };
  };
  const contains = (p) => {
    const o = look(p);
    return o.on && o.d <= h + EPS;
  };
  const spine = Array.from({ length: 33 }, (_, i) => support.point(ta + ((tb - ta) * i) / 32));
  const box = boxOf(spine);
  return {
    kind: 'band',
    contains,
    distance(p) {
      const o = look(p);
      if (o.on) return Math.max(0, o.d - h);
      return Math.max(0, Math.min(dist(p, pa), dist(p, pb)) - h);
    },
    depth(p) {
      const o = look(p);
      if (!o.on || o.d > h + EPS) return 0;
      return Math.max(0, Math.min(h - o.d, dist(o.p, pa), dist(o.p, pb)));
    },
    centre: support.point(tm),
    bbox: [box[0] - h, box[1] - h, box[2] + h, box[3] + h],
  };
}

/** Any of the regions. */
export function union(...regions) {
  if (!regions.length) throw new Error('union: une région au moins');
  const bbox = [
    Math.min(...regions.map((r) => r.bbox[0])),
    Math.min(...regions.map((r) => r.bbox[1])),
    Math.max(...regions.map((r) => r.bbox[2])),
    Math.max(...regions.map((r) => r.bbox[3])),
  ];
  return {
    kind: 'union',
    regions,
    contains: (p) => regions.some((r) => r.contains(p)),
    distance: (p) => Math.min(...regions.map((r) => r.distance(p))),
    depth: (p) => Math.max(...regions.map((r) => r.depth(p))),
    centre: [(bbox[0] + bbox[2]) / 2, (bbox[1] + bbox[3]) / 2],
    bbox,
  };
}

/** k > 0 shrinks the region by k, k < 0 grows it by −k. */
export function inset(region, k) {
  if (k >= 0) {
    return {
      kind: 'inset',
      contains: (p) => region.depth(p) >= k - EPS && region.contains(p),
      distance: (p) => (region.contains(p) ? Math.max(0, k - region.depth(p)) : region.distance(p) + k),
      depth: (p) => Math.max(0, region.depth(p) - k),
      centre: region.centre,
      bbox: [region.bbox[0] + k, region.bbox[1] + k, region.bbox[2] - k, region.bbox[3] - k],
    };
  }
  const g = -k;
  return {
    kind: 'inset',
    contains: (p) => region.distance(p) <= g + EPS,
    distance: (p) => Math.max(0, region.distance(p) - g),
    depth: (p) => (region.contains(p) ? region.depth(p) + g : Math.max(0, g - region.distance(p))),
    centre: region.centre,
    bbox: [region.bbox[0] - g, region.bbox[1] - g, region.bbox[2] + g, region.bbox[3] + g],
  };
}
