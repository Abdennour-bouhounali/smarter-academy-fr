/**
 * KIT2D GESTURES — tracks/angle.js: AN ANGLE READ ROUND A CENTRE (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks », §6.2
 * `turn`). PURE: no DOM, no clock, no chance.
 *
 *   angle({ centre, zero, radius, minRadius = 40, unwrap = true, wrap, clockwise = false,
 *           step | angles (a list) | snap, min, max, yDown = true }) → Track
 *
 *   - the value is in DEGREES, 0 along `zero` (a point of the scene, or a direction in degrees counted counter-clockwise
 *     on screen from the right), growing counter-clockwise on screen (the classroom's sense; `clockwise: true` turns it);
 *   - `unwrap: true` (default): continuous against the value it had — it counts turns and keeps the sense (−360, 720 …;
 *     no 12 → 1 jump); `unwrap: false`: the value goes round in `wrap` (default [0, 360));
 *   - a hand nearer the centre than `minRadius` reads nothing: toValue returns `prev` (an angle is not read at its
 *     centre; no fine motor skill is the obstacle);
 *   - a `zero` POINT on the centre is refused (it names no direction);
 *   - toPoint(v) is on the circle of `radius` (default: the distance from the centre to `zero`, else 100); quarter turns
 *     are exact (geom/vec cosD / sinD, no 6e-17).
 */
import { ruler } from '../geom/ruler';
import { linear } from '../geom/scale';
import { angles as angleSet } from '../geom/snapset';
import { circle } from '../geom/support';
import { dist } from '../geom/vec';
import { fromRuler, snapOf } from './base';

export function angle({
  centre,
  zero = 0,
  radius,
  minRadius = 40,
  unwrap = true,
  wrap,
  clockwise = false,
  step,
  angles,
  snap,
  min,
  max,
  yDown = true,
} = {}) {
  const zeroPoint = Array.isArray(zero) ? zero : null;
  if (zeroPoint && !(dist(zeroPoint, centre) > 0)) throw new Error('track.angle: le point zéro ≠ le centre');
  const R = radius ?? (zeroPoint && dist(zeroPoint, centre) > 0 ? dist(zeroPoint, centre) : 100);
  const support = circle(centre, R, { yDown });
  const a0 = zeroPoint ? support.project(zeroPoint).t : zero;
  const set = snap ?? (angles ? angleSet({ list: angles }) : step ? angleSet({ step }) : snapOf({}));
  const r = ruler({
    support,
    scale: linear({ at: [a0, 0], per: clockwise ? -1 : 1 }),
    snap: set,
    min,
    max,
    wrap: unwrap ? wrap : (wrap ?? [0, 360]),
  });
  const readable = (pt) => dist(pt, centre) >= minRadius;
  return fromRuler('angle', r, {
    centre,
    radius: R,
    zero: a0,
    toValue: (pt, prev) => (readable(pt) ? r.value(pt, prev) : (prev ?? null)),
    raw: (pt, prev) => (readable(pt) ? r.raw(pt, prev) : (prev ?? null)),
    zone: (pt) => dist(pt, centre) <= R + 28,
  });
}
