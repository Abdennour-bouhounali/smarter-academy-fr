/**
 * KIT2D GESTURES — tracks/diagonal.js: A CORNER DRAGGED, READ AS ONE VALUE (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »:
 * one mapping for the three corner → side mappings of scienceStand). PURE: no DOM, no clock, no chance.
 *
 *   diagonal(mode, { origin = [0, 0], per = 1, dir = [1, 1], min, max, step | values | snap }) → Track
 *     mode 'x'       the corner's horizontal distance from `origin`
 *          'y'       its vertical distance
 *          'mean'    the mean of both (a square corner pulled on the diagonal)
 *          'max'     the larger of both (the side that leads)
 *          [vx, vy]  its projection on that vector
 *     `per`: scene units per unit of value; `dir`: the sense of each axis (dir [1, -1]: a corner that grows up-right,
 *     the svg's y going down). toPoint(v) is where the corner stands for v: on the diagonal for 'mean' / 'max', on the
 *     axis for 'x' / 'y', on the vector for a vector — so toValue(toPoint(v)) = v on every mode. A `dir` with a 0
 *     component is refused (it would halve a 'mean').
 */
import { norm, tidy } from '../geom/vec';
import { benchDrag, boundedFit, snapOf } from './base';

export function diagonal(mode = 'mean', { origin = [0, 0], per = 1, dir = [1, 1], min, max, step, values, snap } = {}) {
  if (!per) throw new Error('track.diagonal: per ≠ 0');
  const set = snapOf({ snap, step, values });
  const fit = boundedFit(set, min, max);
  const vec = Array.isArray(mode) ? norm(mode) : null;
  if (Array.isArray(mode) && !(Math.hypot(mode[0], mode[1]) > 0)) throw new Error('track.diagonal: un vecteur non nul');
  // 'mean' / 'max' read both axes: a sense of 0 on one would break toValue(toPoint(v)) = v (mean gives v / 2)
  if ((mode === 'mean' || mode === 'max') && !(dir[0] !== 0 && dir[1] !== 0))
    throw new Error('track.diagonal: dir sans composante nulle');
  const raw = (pt) => {
    const dx = pt[0] - origin[0];
    const dy = pt[1] - origin[1];
    if (vec) return tidy((dx * vec[0] + dy * vec[1]) / per);
    const sx = dx * dir[0];
    const sy = dy * dir[1];
    if (mode === 'x') return tidy(sx / per);
    if (mode === 'y') return tidy(sy / per);
    if (mode === 'max') return tidy(Math.max(sx, sy) / per);
    return tidy((sx + sy) / 2 / per);
  };
  const toPoint = (v) => {
    const k = v * per;
    if (vec) return [tidy(origin[0] + vec[0] * k), tidy(origin[1] + vec[1] * k)];
    if (mode === 'x') return [tidy(origin[0] + k * dir[0]), origin[1]];
    if (mode === 'y') return [origin[0], tidy(origin[1] + k * dir[1])];
    return [tidy(origin[0] + k * dir[0]), tidy(origin[1] + k * dir[1])];
  };
  const read = (b, d) => (typeof b === 'function' ? b() : (b ?? d));
  const t = {
    kind: 'diagonal',
    mode,
    raw,
    toValue: (pt) => fit(raw(pt)),
    toPoint,
    fit,
    next: (v, d = 1, mult = 1) => fit(set.next(v, d, mult)),
    min: () => read(min, -Infinity),
    max: () => read(max, Infinity),
    tangent: () => (vec ? vec : mode === 'x' ? [dir[0], 0] : mode === 'y' ? [0, dir[1]] : norm(dir)),
  };
  t.drag = (id, o) => benchDrag(t, id, o);
  return t;
}
