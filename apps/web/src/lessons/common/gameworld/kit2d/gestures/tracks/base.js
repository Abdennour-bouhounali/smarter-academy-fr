/**
 * KIT2D GESTURES — tracks/base.js: WHAT EVERY TRACK IS (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »). PURE: no DOM, no
 * clock, no chance. A track is a named factory over geom (support + scale + snap set) so a verb takes ONE `track:`
 * option, and the same object serves a place's gesture and a rule window's bench.
 *
 *   Track = { kind, toValue(pt, prev?, arg?), toPoint(v, arg?), next(v, dir, mult, arg?), fit(v, arg?),
 *             min(arg?), max(arg?), ticks?(lo, hi), zone?(pt) → arg | false, tangent?(v) → [dx, dy],
 *             drag(id, { step }) → a bench `spec.drag` function ([x, y], v, v0, arg) → { [id]: value } }
 *
 *   fromRuler(kind, ruler, extra)           a track over a geom ruler (line, axis, path, angle, log10, a column)
 *   snapOf({ snap, step, values, origin })  the snap set an option names: `snap` as given, else `values` → list,
 *                                           `step` → step, else none
 *   boundedFit(snap, lo, hi)                clamp then snap, a stop past a bound stepping back inside (the ruler's rule
 *                                           for tracks that are not rulers)
 *
 * Choices (spec silent): `drag(id, { step })` re-snaps the track's value to `step` (kept inside its bounds), for a bench
 * that wants coarser stops than the place; a value the track cannot read (a hand too near an angle's centre) is
 * returned as `prev` — the gesture then changes nothing.
 */
import { list, none, step as stepSet } from '../geom/snapset';
import { EPS } from '../geom/vec';

const read = (b) => (typeof b === 'function' ? b() : b);

/** The snap set an option names. */
export function snapOf({ snap, step, values, origin = 0 } = {}) {
  if (snap) return snap;
  if (values) return list(values);
  if (step) return stepSet(step, { origin });
  return none();
}

/** Clamp to [lo, hi] then snap; a stop past a bound steps back inside. */
export function boundedFit(snap, lo, hi) {
  return (v) => {
    const [a, b] = [read(lo) ?? -Infinity, read(hi) ?? Infinity];
    const c = Math.max(a, Math.min(b, v));
    let s = snap.snap(c);
    if (s > b + EPS) s = snap.next(s, -1);
    if (s < a - EPS) s = snap.next(s, 1);
    return s > b + EPS || s < a - EPS ? c : s;
  };
}

/** A bench `spec.drag` function from a track (`step`: coarser stops for the bench). */
export function benchDrag(track, id, { step } = {}) {
  const set = step ? stepSet(step) : null;
  const re = (val, arg) =>
    set && typeof val === 'number'
      ? boundedFit(
          set,
          () => track.min(arg),
          () => track.max(arg),
        )(val)
      : val;
  return (pt, v, v0, arg) => {
    const cur = v?.[id];
    if (Array.isArray(cur) && arg !== undefined) {
      const i = Number(arg);
      const out = [...cur];
      out[i] = re(track.toValue(pt, cur[i], i), i);
      return { [id]: out };
    }
    return { [id]: re(track.toValue(pt, cur, arg), arg) };
  };
}

/** A track over a geom ruler. */
export function fromRuler(kind, r, extra = {}) {
  const t = {
    kind,
    ruler: r,
    toValue: (pt, prev) => r.value(pt, prev),
    raw: (pt, prev) => r.raw(pt, prev),
    toPoint: (v) => r.point(v),
    next: (v, dir = 1, mult = 1) => r.next(v, dir, mult),
    fit: (v) => r.fit(v),
    min: () => r.min(),
    max: () => r.max(),
    ticks: (lo, hi) => r.ticks(lo, hi),
    tangent: (v) => r.support.tangent(r.scale.toT(v)),
    ...extra,
  };
  t.drag = (id, o) => benchDrag(t, id, o);
  return t;
}
