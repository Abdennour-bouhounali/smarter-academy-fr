/**
 * KIT2D GESTURES — core/dial.js: THE SHARED VALUE (GESTURE_LIBRARY_DESIGN.md §5.3). Every number-setting gesture — a
 * drag, a key, a − / + held, a typed twin, a tap on a stop, the world's own call — goes through ONE dial, so every
 * source gives the same value for the same wish. PURE but for the sound hook it is given: no DOM, no clock, no chance.
 *
 *   const d = dial({ value, min, max,                  // a number, or a function () → number (bounds that follow state)
 *                    step, origin = 0 | values: [...] | snap: SnapSet,   // where the value may stop (one of the three;
 *                                                       // none of them: no snapping)
 *                    magnet?: { targets, tolerance },  // pulls onto ALL the candidates (never the answer alone)
 *                    wrap?: [0, 360], unwrap?: true, period = 360,
 *                    format?: (v) => string, sound?: { tick(dir), refuse() } (session.sound / soundHooks),
 *                    onChange(v, info), onCommit(v, info) })
 *   info = { source: 'drag' | 'key' | 'step' | 'typed' | 'tap' | 'api', final, prev, arg, dir, exact }
 *
 *   d.get()                       the value
 *   d.set(v, src = 'api', { final, arg }) → bool   clamp, then snap (a stop past a bound steps back inside); true when
 *                                 the value changed. A locked dial refuses (false, no sound)
 *   d.nudge(k, src = 'key', { arg }) → bool   |k| stops along the snap set, the way of sign(k); at a bound it plays
 *                                 `refuse` (bump) and leaves the value unchanged (false)
 *   d.toBounds('min' | 'max', src = 'key') → bool  the first / last stop inside the bounds (Home / End)
 *   d.commit(src, { arg }) → v    onCommit (final) with the value as it is — the end of a drag, the release of a hold
 *   d.fit(v, src?) → v            what set(v, src) would leave, without setting it (a preview, a halo, a test)
 *   d.lock(on = true) · d.locked()
 *   d.watch(fn) → remover         fn(v, info) after every change (and { source: 'lock', locked } on a lock change):
 *                                 the twin field and the stepper listen here, the world keeps onChange
 *   d.flush() → bool · d.onFlush(fn) → remover   the dial's twins register their flush here, so a press of a stepper
 *                                 bound to the dial commits his pending text first even when no hand is given (P2)
 *   d.text(v = get())             format(v), else the French writing of v (num.fr with the stop's decimals)
 *   d.exact(v = get())            the exact fraction { n, d } of a stop (rational stops), or null
 *   d.bounds() → [lo, hi]         the bounds now (wrap: [lo, hi) of the wrap)
 *   d.snap                        the SnapSet in use
 *
 * Exactness (§5.3): a step keeps a whole INDEX and writes origin + k·step back with the step's decimals (snapset.step),
 * so 3 × 0.1 is 0.3, never 0.30000000000000004 — for set, nudge, a typed value and every bound alike.
 *
 * Choices (spec silent):
 * - `final` defaults to true for 'key', 'typed' and 'tap' (one act, done), false for 'drag' and 'step' (the verb calls
 *   commit() on the release) and for 'api' (the world setting a value must not trigger its own judging): onCommit
 *   runs on a final set even when the value did not change (he validated what was there).
 * - `unwrap: true` applies to 'drag' only: a dragged angle is read continuously against the value (it counts turns,
 *   geom/vec.unwrap); a typed or api value is taken as he wrote it. `wrap` and `unwrap` together throw.
 * - With `wrap`, bounds are ignored and a nudge goes round (angles wrap); everything else clamps and bumps (§5.7). A
 *   wrapped value snaps to the nearest stop on the CIRCLE, and a wrapped list of stops (notches) steps by index round
 *   the ring (review S4a).
 * - A bound function is called with the current value (`min(v)`), as bench.js `at(bound, v)` does. Without min /
 *   max, a list of stops (values, rationals) is bounded by its first and last stop (Home / End reach them).
 * - The tick sound: one `sound.tick(dir)` per change from 'drag', 'key' or 'step' (the session frames one per event);
 *   'typed', 'tap' and 'api' changes are silent (the twin and the world sound their own act).
 */
import { fix, decimals } from '../geom/exact';
import { compose, list as listSet, magnet as magnetSet, none, step as stepSet } from '../geom/snapset';
import { EPS, unwrap as unwrapAngle, wrap as wrapInto } from '../geom/vec';
import { fr } from '../../num';

const SOURCES = ['drag', 'key', 'step', 'typed', 'tap', 'api'];
const FINAL_BY_DEFAULT = new Set(['key', 'typed', 'tap']);

/** The SnapSet of the options: snap, else values, else step, else none; a magnet goes first. */
function snapOf({ snap, values, step, origin = 0, magnet }) {
  let base;
  if (snap) base = snap;
  else if (values) base = listSet(values);
  else if (step !== undefined) base = stepSet(step, { origin });
  else base = none();
  if (!magnet) return base;
  return compose(magnetSet(magnet.targets, magnet.tolerance ?? 0), base);
}

/** The decimals a value of this set is written with (for the default text). */
function digitsOf(set, v) {
  if (set.kind === 'step' || set.kind === 'ticks') return Math.max(decimals(set.step), decimals(set.origin ?? 0));
  return Math.min(6, decimals(v));
}

export function dial(o = {}) {
  const { min, max, wrap, unwrap = false, period = 360, format, sound, onChange, onCommit } = o;
  if (wrap && unwrap) throw new Error('dial: wrap ou unwrap, pas les deux');
  if (wrap && !(wrap[1] > wrap[0])) throw new Error('dial: wrap [lo, hi] avec lo < hi');
  const snap = snapOf(o);
  const watchers = new Set();
  let locked = false;

  const bound = (b, v) => (typeof b === 'function' ? b(v) : b);
  // a list of stops (values, rationals) is its own range when no bound is given
  const ends = Array.isArray(snap.values) && snap.values.length ? snap.values : null;
  const lo = (v) => bound(min, v) ?? ends?.[0] ?? -Infinity;
  const hi = (v) => bound(max, v) ?? ends?.at(-1) ?? Infinity;
  const tidy = (x) => (snap.kind === 'step' ? x : Math.abs(x) < EPS ? 0 : x) + 0;
  const flushers = new Set();
  const stops = Array.isArray(snap.values) && snap.values.length ? snap.values : null;

  /** wrap: the nearest stop ON THE CIRCLE (350° on notches 0, 90, 180, 270 is 0, not 270). */
  function circleSnap(v) {
    const p = wrap[1] - wrap[0];
    const w = wrapInto(v, wrap);
    let best = snap.snap(w);
    for (const k of [-1, 1]) {
      const s = snap.snap(w + k * p) - k * p;
      if (Math.abs(s - w) < Math.abs(best - w) - EPS) best = s;
    }
    return wrapInto(best, wrap);
  }

  /** Clamp, then snap; a stop that falls past a bound steps back inside. */
  function fitIn(v, ref) {
    if (!Number.isFinite(v)) return ref;
    if (wrap) return tidy(circleSnap(v));
    const a = lo(ref);
    const b = hi(ref);
    const c = Math.max(a, Math.min(b, v));
    let s = snap.snap(c);
    if (s > b + EPS) s = snap.next(s, -1, 1);
    if (s < a - EPS) s = snap.next(s, 1, 1);
    // a set whose stops all lie outside the bounds: the bound itself (never a value past it)
    if (s > b + EPS || s < a - EPS) s = c;
    return tidy(s);
  }

  let cur = Number.isFinite(o.value) ? o.value : Number.isFinite(lo()) ? lo() : 0;
  cur = fitIn(cur, cur);

  const exactOf = (v) => snap.exact?.(v) ?? null;
  const infoOf = (source, prev, v, { final, arg, dir } = {}) => ({
    source,
    final: final ?? FINAL_BY_DEFAULT.has(source),
    prev,
    arg,
    dir: dir ?? Math.sign(v - prev),
    exact: exactOf(v),
  });

  const notify = (v, info) => {
    onChange?.(v, info);
    for (const fn of [...watchers]) fn(v, info);
  };

  /** The value reaches `v` (already fitted): onChange + tick when it changed, onCommit when final. */
  function land(v, source, opts) {
    const prev = cur;
    const changed = Math.abs(v - prev) > 0;
    cur = v;
    const info = infoOf(source, prev, v, opts);
    if (changed) {
      notify(v, info);
      if (info.dir && (source === 'drag' || source === 'key' || source === 'step')) sound?.tick?.(info.dir);
    }
    if (info.final) onCommit?.(v, info);
    return changed;
  }

  const check = (source) => {
    if (!SOURCES.includes(source)) throw new Error(`dial: source inconnue (${source})`);
  };

  const d = {
    snap,
    get: () => cur,
    fit(v, source = 'api') {
      const w = unwrap && source === 'drag' ? unwrapAngle(cur, v, period) : v;
      return fitIn(w, cur);
    },
    set(v, source = 'api', opts = {}) {
      check(source);
      if (locked) return false;
      return land(d.fit(v, source), source, opts);
    },
    nudge(k, source = 'key', opts = {}) {
      check(source);
      if (locked) return false;
      const n = Math.trunc(Math.abs(k));
      const sg = Math.sign(k);
      if (!n || !sg) return false;
      let raw = snap.next(cur, sg, n);
      // a wrapped list of stops goes round by index (its next() stops at the last stop)
      const on = wrap && stops ? stops.findIndex((x) => Math.abs(wrapInto(x, wrap) - cur) <= EPS) : -1;
      if (on >= 0) raw = stops[(((on + sg * n) % stops.length) + stops.length) % stops.length];
      if (wrap) raw = wrapInto(raw, wrap);
      const v = fitIn(raw, cur);
      if (Math.abs(v - cur) <= EPS) {
        sound?.refuse?.();
        return false;
      }
      return land(v, source, { ...opts, dir: sg });
    },
    toBounds(which, source = 'key', opts = {}) {
      check(source);
      if (locked) return false;
      let v;
      if (wrap) v = which === 'max' ? fitIn(snap.next(wrap[1], -1, 1), cur) : fitIn(wrap[0], cur);
      else {
        const b = which === 'max' ? hi(cur) : lo(cur);
        if (!Number.isFinite(b)) return false;
        v = fitIn(b, cur);
      }
      if (Math.abs(v - cur) <= EPS) {
        sound?.refuse?.();
        return false;
      }
      return land(v, source, opts);
    },
    commit(source = 'drag', { arg } = {}) {
      check(source);
      onCommit?.(cur, infoOf(source, cur, cur, { final: true, arg, dir: 0 }));
      return cur;
    },
    /** The pending typed text of this dial (its twin) becomes a value now: before a press, a key, a step (P2). */
    flush() {
      let any = false;
      for (const fn of [...flushers]) any = fn() === true || any;
      return any;
    },
    onFlush(fn) {
      flushers.add(fn);
      return () => flushers.delete(fn);
    },
    lock(on = true) {
      const was = locked;
      locked = Boolean(on);
      if (was !== locked) for (const fn of [...watchers]) fn(cur, { source: 'lock', locked });
    },
    locked: () => locked,
    watch(fn) {
      watchers.add(fn);
      return () => watchers.delete(fn);
    },
    text(v = cur) {
      if (format) return format(v);
      return fr(v, digitsOf(snap, v));
    },
    exact: (v = cur) => exactOf(v),
    bounds: () => (wrap ? [...wrap] : [lo(cur), hi(cur)]),
  };
  return d;
}

/** A value written back with the decimals of a step (re-exported for verbs that compute a stop themselves). */
export const atStep = (origin, k, s) => fix(origin + k * s, Math.max(decimals(s), decimals(origin))) + 0;
