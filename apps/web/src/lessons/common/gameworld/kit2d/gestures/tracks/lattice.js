/**
 * KIT2D GESTURES — tracks/lattice.js: A POINT ON A GRID, OR ON A CURVE OF THE GRID (GESTURE_LIBRARY_DESIGN.md §5.4
 * « Tracks », §6.2 `point`). PURE: no DOM, no clock, no chance.
 *
 *   lattice({ origin, unit, step = 1, bounds, curve }) → Track (values are pairs [a, b])
 *     origin: the scene point of [0, 0]; unit: scene units per value on each axis ([40, -40]: y counts upwards);
 *     step: the grid's step (a number or [sa, sb]); bounds { x: [lo, hi], y: [lo, hi] };
 *     curve(a) → b: the point is held ON the curve — a is read and snapped, b = curve(a) (a point of a function's graph:
 *     only the abscissa is the hand's)
 *   toValue(pt) → [a, b] a NODE of the grid (snapped, inside the bounds) · toPoint([a, b]) · next([a, b], [da, db], mult)
 *   nodes() → every node inside the bounds (for the world to draw, or for a magnet of ALL candidates)
 *
 * Choice (spec silent): with a curve, next() steps a only (b follows); `nodes()` with a curve gives the curve's points
 * at every a of the grid.
 */
import { lattice as latticeSet, step as stepSet } from '../geom/snapset';
import { tidy } from '../geom/vec';
import { benchDrag } from './base';

export function lattice({ origin = [0, 0], unit = [1, 1], step = 1, bounds, curve } = {}) {
  const set = latticeSet({ origin, unit, step, bounds });
  const [sa] = Array.isArray(step) ? step : [step];
  const ax = stepSet(sa);
  const onCurve = (a) => [a, tidy(curve(a))];
  const fitA = (a) => {
    const b = bounds?.x;
    let s = ax.snap(b ? Math.max(b[0], Math.min(b[1], a)) : a);
    if (b && s > b[1] + 1e-9) s = ax.next(s, -1);
    if (b && s < b[0] - 1e-9) s = ax.next(s, 1);
    return s;
  };
  const toPoint = (v) => {
    const p = set.toPoint(v);
    return [tidy(p[0]), tidy(p[1])];
  };
  const t = {
    kind: 'lattice',
    set,
    toValue(pt) {
      if (curve) return onCurve(fitA(set.fromPoint(pt)[0]));
      return set.snap(set.fromPoint(pt));
    },
    toPoint,
    fit: (v) => (curve ? onCurve(fitA(v[0])) : set.snap(v)),
    next(v, d = [1, 0], mult = 1) {
      if (curve) return onCurve(fitA(ax.next(v[0], Math.sign(d[0]) || 1, mult)));
      return set.next(v, d, mult);
    },
    nodes() {
      if (!curve) return set.list();
      if (!bounds?.x) throw new Error('track.lattice: nodes() demande bounds.x');
      return ax.list(bounds.x[0], bounds.x[1]).map(onCurve);
    },
    min: () => (bounds ? [bounds.x?.[0], bounds.y?.[0]] : [-Infinity, -Infinity]),
    max: () => (bounds ? [bounds.x?.[1], bounds.y?.[1]] : [Infinity, Infinity]),
  };
  t.drag = (id, o) => benchDrag(t, id, o);
  return t;
}
