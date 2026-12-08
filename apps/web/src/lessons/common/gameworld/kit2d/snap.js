/**
 * KIT2D — MAGNETS FOR DRAG GESTURES (GAME_WORLD.md §0bis, owner, 2026-12-08: « the student must not struggle to place
 * the green square, it must be easy to position »). The standard of every drag in a 2D lesson: NO FINE MOTOR SKILL IS
 * EVER THE OBSTACLE — a generous catch, a glide into place, a click that does the gesture for a mouse-only student, a
 * wrong place that springs back. PURE but for `glide` (which only schedules through the caller's `later`).
 *
 *   snapRotate(angle, target, { tolerance = 20, min, max })   → { angle, lock }   a turn clamped to [min, max] (one way
 *                                     to go: it never swings through the scene), locked when within `tolerance`°
 *   dropSnap(at, slots, { radius = 2.4, fits })               → { slot, verdict }  the nearest slot centre within
 *                                     `radius` of the drop: 'ok' (it fits), 'no' (another shape or taken: spring back),
 *                                     'miss' (none near)
 *   glide(later, from, to, onStep, onDone, { steps = 8, ms = 26 })   an ease-out from one value to another
 */

/** A turn, clamped to [min, max], locked onto `target` when within `tolerance` degrees. PURE. */
export function snapRotate(angle, target, { tolerance = 20, min = -Infinity, max = Infinity } = {}) {
  const a = Math.max(min, Math.min(max, angle));
  return Math.abs(a - target) <= tolerance ? { angle: target, lock: true } : { angle: a, lock: false };
}

/** The slot a drop at `at` ([x, y]) lands on: `slots` [{ c: [x, y], ... }], `fits(slot, i)` → boolean. PURE. */
export function dropSnap(at, slots, { radius = 2.4, fits = () => true } = {}) {
  const near = slots
    .map((s, i) => ({ i, d: Math.hypot(s.c[0] - at[0], s.c[1] - at[1]) }))
    .filter((o) => o.d <= radius)
    .sort((p, q) => p.d - q.d)[0];
  if (!near) return { slot: null, verdict: 'miss' };
  return { slot: near.i, verdict: fits(slots[near.i], near.i) ? 'ok' : 'no' };
}

/** An ease-out glide of a number (or an array of numbers) from `from` to `to`. */
export function glide(later, from, to, onStep, onDone = () => {}, { steps = 8, ms = 26 } = {}) {
  let k = 0;
  const lerp = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], t)) : a + (b - a) * t);
  const step = () => {
    k += 1;
    const t = 1 - (1 - k / steps) ** 3;
    onStep(lerp(from, to, t));
    if (k < steps) later(step, ms);
    else onDone();
  };
  step();
}
