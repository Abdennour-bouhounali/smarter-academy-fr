/**
 * KIT2D GESTURES — geom/ruler.js: THE 1-D VALUE OBJECT, for a place AND for a bench (GESTURE_LIBRARY_DESIGN.md §5.4
 * « ruler »). PURE: no DOM, no clock, no chance. One formula serves both: a place's gesture and a rule window's bench
 * read the same value from the same point.
 *
 *   const r = ruler({ support, scale = linear(), snap = none(), min, max, wrap })
 *   r.value(pt, prev?)     the value under the hand: projected on the support (continuous against `prev`, the value it
 *                          had: a circle counts turns), through the scale, clamped, then snapped
 *   r.raw(pt, prev?)       the same before clamp and snap (what the hand points at, e.g. for a halo)
 *   r.point(v)             where v sits on the support
 *   r.fit(v)               v clamped then snapped, as the hand would leave it (a stop past a bound steps back inside)
 *   r.next(v, dir, mult)   the next stop that way (a key, a − / +); at a bound it stays (the dial plays the bump)
 *   r.ticks(lo?, hi?)      [{ v, at, major }] for the world to draw (snap sets with a list; [] otherwise)
 *   r.drag(key)            a bench's spec.drag function: ([x, y], v) => ({ [key]: r.value([x, y], v[key]) })
 *   r.min() r.max()        the bounds now (min / max may be numbers or () => number: bounds that follow the state)
 *   r.support r.scale r.snap r.wrap
 *
 * `wrap: [lo, hi]` makes the value go round in [lo, hi) (a dial of 360°, a clock of 12): bounds are then ignored.
 * Choice (spec silent): the default bounds are the support's ends read through the scale; a support without ends and
 * no min / max leaves the value free.
 */
import { linear } from './scale';
import { none } from './snapset';
import { EPS, wrap as wrapInto } from './vec';

const read = (b) => (typeof b === 'function' ? b() : b);

export function ruler({ support, scale = linear(), snap = none(), min, max, wrap } = {}) {
  if (!support) throw new Error('ruler: un support est attendu');
  const ends = [support.min, support.max]
    .filter((t) => Number.isFinite(t))
    .map((t) => scale.toV(t))
    .sort((a, b) => a - b);
  const twoEnds = ends.length === 2;
  const lo = () => read(min) ?? (twoEnds ? ends[0] : -Infinity);
  const hi = () => read(max) ?? (twoEnds ? ends[1] : Infinity);
  const wrapV = (v) => (wrap ? wrapInto(v, wrap) : v);

  function fit(v) {
    if (wrap) return wrapV(snap.snap(wrapV(v)));
    const [a, b] = [lo(), hi()];
    const c = Math.max(a, Math.min(b, v));
    let s = snap.snap(c);
    if (s > b + EPS) s = snap.next(s, -1);
    if (s < a - EPS) s = snap.next(s, 1);
    return s > b + EPS || s < a - EPS ? c : s;
  }

  function raw(pt, prev) {
    const prevT = prev === undefined || prev === null ? undefined : scale.toT(prev);
    return scale.toV(support.project(pt, prevT).t);
  }

  const point = (v) => support.point(scale.toT(v));

  return {
    support,
    scale,
    snap,
    wrap,
    min: lo,
    max: hi,
    raw,
    fit,
    point,
    value: (pt, prev) => fit(raw(pt, prev)),
    next(v, dir = 1, mult = 1) {
      const n = snap.next(v, dir, mult);
      return fit(n);
    },
    ticks(from, to) {
      const a = from ?? (wrap ? wrap[0] : lo());
      const b = to ?? (wrap ? wrap[1] : hi());
      if (!Number.isFinite(a) || !Number.isFinite(b)) throw new Error('ruler.ticks: des bornes finies');
      const marks = snap.marks ? snap.marks(a, b) : snap.list ? snap.list(a, b).map((v) => ({ v, major: true })) : [];
      return marks.filter((m) => !wrap || m.v < wrap[1] - EPS).map((m) => ({ v: m.v, major: m.major, at: point(m.v) }));
    },
    drag: (key) => (pt, v) => ({ [key]: fit(raw(pt, v?.[key])) }),
  };
}
