/**
 * KIT2D GESTURES — core/targets.js: WHERE A DROP LANDS (GESTURE_LIBRARY_DESIGN.md §5.8). A drop is accepted anywhere on
 * the target's SHAPE, with a reach pad (founder: « accepted anywhere on the target object »); a refused or missed piece
 * GLIDES BACK, it never vanishes or jumps home. The world judges: only `accepts() === true` accepts (§9, the end of the
 * « truthy refusal » class of bug).
 *
 *   pick(hot, targets, { pad = 24, radius = 90, fits(piece, target), piece, hot: mode }) →
 *        { target, index, verdict: 'ok' | 'refused' | 'miss', distance, say?, family?, sound? }
 *   under(hot, targets, o) → { target, index, distance } | null   the target a drop WOULD land on (for the halo: it
 *                                                                 judges nothing, it never says whether it is right)
 *   regionOf(target, radius) → Region   a target's shape (`region`, or `{ c }` alone → circle(c, radius))
 *   hotOf(mode, { hand, piece, ghost })  → the hot point or region: 'hand' (default), 'piece-centre', 'piece-region'
 *   glideBack(env, from, home, onStep, onDone, o) → timing.glideTo handle (8 × 26 ms through env.later)
 *
 * targets: [{ id?, region? | c?, accepts?(piece, target) → true | { say, family, sound } }]
 *
 * Rules:
 * - Distance is measured to the target's shape (0 inside); a target farther than `pad` is not caught.
 * - TIES (several shapes at the same distance — typically 0, a slot drawn on a table) go to the SMALLER region first, then
 *   to the nearest centre, then to the first listed: a big table whose centre is nearer never swallows the slot on it.
 * - The nearest target alone is judged: `fits(piece, target)` false, or `accepts` anything but `true`, is 'refused' (the
 *   world's `say`, `family`, `sound` come back with it). It never falls through to another target: the drop is where
 *   HE put it.
 * - Compatibility with the old carry (`place.js:133`, `snap.dropSnap`): targets given as `{ c }` with `pad: 0` and
 *   `radius: 90`, `hot: 'piece-centre'`, catch exactly what dropSnap caught (a circle of 90 around the centre; ties at
 *   equal distance go to the first, as dropSnap's stable sort did — equal circles are equal in size).
 *
 * Choices (spec silent): a bare `{ c }` target is caught by a point exactly when |hot − c| ≤ radius + pad (dropSnap's own
 * test, no EPS); the size of a region is its `area` when it has one, else its bbox's area; 'piece-region' hot
 * measures from the ghost region to a target by the smallest target distance over the ghost's centre, its bbox's
 * corners and edge middles that the ghost contains (deterministic, no polygon clipping), minus nothing — 0 when they
 * overlap there.
 */
import { circle } from '../geom/region';
import { EPS, dist } from '../geom/vec';
import { glideTo } from './timing';

/** A target's shape. */
export function regionOf(target, radius = 90) {
  if (target.region) return target.region;
  if (target.c) return circle(target.c, radius);
  throw new Error('targets: une cible a une region ou un centre c');
}

const sizeOf = (r) => {
  if (Number.isFinite(r.area)) return r.area;
  const [x0, y0, x1, y1] = r.bbox;
  return Math.abs((x1 - x0) * (y1 - y0));
};

/** Sample points of a ghost region that lie on it: its centre, its bbox's corners and edge middles. */
function ghostPoints(g) {
  const [x0, y0, x1, y1] = g.bbox;
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const pts = [g.centre, [x0, y0], [x1, y0], [x1, y1], [x0, y1], [mx, y0], [x1, my], [mx, y1], [x0, my]];
  return pts.filter((p, i) => i === 0 || g.contains(p));
}

/** The distance from the hot point (or ghost region) to a region. */
function distanceTo(hot, region) {
  if (Array.isArray(hot)) return region.distance(hot);
  let best = Infinity;
  for (const p of ghostPoints(hot)) best = Math.min(best, region.distance(p));
  if (best > 0 && hot.contains(region.centre)) best = 0;
  return best;
}

/** The hot point (or region) of a drop. `piece`: the piece's position (hand + grab offset); `ghost`: its region there. */
export function hotOf(mode = 'hand', { hand, piece, ghost } = {}) {
  if (mode === 'piece-centre') return piece ?? hand;
  if (mode === 'piece-region') return ghost ?? piece ?? hand;
  return hand;
}

/** The target a drop at `hot` would land on, without judging. */
export function under(hot, targets, { pad = 24, radius = 90 } = {}) {
  let best = null;
  targets.forEach((target, index) => {
    const region = regionOf(target, radius);
    const d = distanceTo(hot, region);
    // a bare { c } caught by a point is measured as dropSnap measured it (|hot − c| ≤ radius, no EPS): exactly the same
    // drops are caught, even at the edge; a drawn region keeps the EPS of geom (a point on its edge is on it)
    const caught =
      !target.region && Array.isArray(hot)
        ? Math.hypot(hot[0] - target.c[0], hot[1] - target.c[1]) <= radius + pad
        : d <= pad + EPS;
    if (!caught) return;
    const cand = {
      target,
      index,
      distance: d,
      size: sizeOf(region),
      centre: Array.isArray(hot) ? dist(hot, region.centre) : dist(hot.centre, region.centre),
    };
    if (!best) {
      best = cand;
      return;
    }
    const tieD = Math.abs(cand.distance - best.distance) <= EPS;
    if (!tieD) {
      if (cand.distance < best.distance) best = cand;
      return;
    }
    const tieS = Math.abs(cand.size - best.size) <= EPS;
    if (!tieS) {
      if (cand.size < best.size) best = cand;
      return;
    }
    if (cand.centre < best.centre - EPS) best = cand;
  });
  return best ? { target: best.target, index: best.index, distance: best.distance } : null;
}

/** Where a drop lands, and whether the world takes it there. */
export function pick(hot, targets, { pad = 24, radius = 90, fits = () => true, piece } = {}) {
  const u = under(hot, targets, { pad, radius });
  if (!u) return { target: null, index: -1, verdict: 'miss', distance: Infinity };
  const { target, index, distance } = u;
  if (!fits(piece, target)) return { target, index, verdict: 'refused', distance };
  if (!target.accepts) return { target, index, verdict: 'ok', distance };
  const a = target.accepts(piece, target);
  if (a === true) return { target, index, verdict: 'ok', distance };
  const why = a && typeof a === 'object' ? a : {};
  return { target, index, verdict: 'refused', distance, say: why.say, family: why.family, sound: why.sound };
}

/** A refused or missed piece glides back home (8 × 26 ms through env.later, never a jump). */
export function glideBack(env, from, home, onStep, onDone, o) {
  return glideTo(env, from, home, onStep, onDone, o);
}
