/**
 * KIT2D GESTURES — tracks/log.js: A RULER OF POWERS OF TEN (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »: notation
 * scientifique, ordres de grandeur). PURE: no DOM, no clock, no chance.
 *
 *   log10({ from, to, e0, e1, step = 1, snap, lo, hi }) → Track
 *     the segment [from, to] of the scene reads 10^e0 at `from` and 10^e1 at `to`, one power of ten every
 *     |from to| / (e1 − e0) units; it snaps on the EXPONENT: a whole index k gives 10^(k·step) written exactly
 *     (1e-3, never 0.0010000000000000002); `snap`: another snap set on the value instead (e.g. a list of 1, 2, 5 ×
 *     10^n); `lo` / `hi`: bounds inside the ends
 *   exponentOf(v) → the exponent of a value of the track (whole for an exact power)
 *   ticks(lo?, hi?) → [{ v, at, major }] one per stop (major on whole exponents)
 *
 * The snap set it makes (`expSteps(step)`) is exported for a ruler that wants powers of ten on another support.
 */
import { fix } from '../geom/exact';
import { ruler } from '../geom/ruler';
import { log10 as logScale } from '../geom/scale';
import { segment } from '../geom/support';
import { dist } from '../geom/vec';
import { fromRuler } from './base';

const pow10 = (e) => (Number.isInteger(e) ? Number(`1e${e}`) : 10 ** e);
const expOf = (v) => {
  const e = Math.log10(v);
  const r = Math.round(e);
  return Math.abs(e - r) < 1e-12 ? r : e;
};

/** Stops at 10^(k·step), k whole: a snap set on values. */
export function expSteps(step = 1) {
  if (!(step > 0)) throw new Error('expSteps: un pas > 0');
  const d = (String(step).split('.')[1] ?? '').length;
  const at = (k) => pow10(fix(k * step, d) + 0);
  const index = (v) => (v > 0 ? expOf(v) / step : -Infinity);
  const near = (x) => Math.abs(x - Math.round(x)) <= 1e-9;
  return {
    kind: 'exp',
    at,
    index,
    snap: (v) => (v > 0 ? at(Math.round(index(v))) : v),
    next(v, dir = 1, mult = 1) {
      const sg = Math.sign(dir) || 1;
      const x = index(v);
      if (!Number.isFinite(x)) return v;
      if (near(x)) return at(Math.round(x) + sg * mult);
      return at((sg > 0 ? Math.ceil(x) : Math.floor(x)) + sg * (mult - 1));
    },
    list(lo, hi) {
      const k0 = Math.ceil(index(lo) - 1e-9);
      const k1 = Math.floor(index(hi) + 1e-9);
      const out = [];
      for (let k = k0; k <= k1 && out.length < 1000; k += 1) out.push(at(k));
      return out;
    },
    marks(lo, hi) {
      return this.list(lo, hi).map((v) => ({ v, major: Number.isInteger(expOf(v)) }));
    },
  };
}

export function log10({ from, to, e0, e1, step = 1, snap, lo, hi } = {}) {
  if (e1 === e0) throw new Error('track.log10: e0 ≠ e1');
  const r = ruler({
    support: segment(from, to),
    scale: logScale({ from: [0, e0], per: dist(from, to) / (e1 - e0) }),
    snap: snap ?? expSteps(step),
    min: lo,
    max: hi,
  });
  return fromRuler('log10', r, { from, to, exponentOf: expOf });
}
