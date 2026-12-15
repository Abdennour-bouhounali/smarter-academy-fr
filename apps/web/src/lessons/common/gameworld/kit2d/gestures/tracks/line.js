/**
 * KIT2D GESTURES — tracks/line.js: A STRAIGHT RULER, AND A KIT GRAPH'S AXIS (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »).
 * PURE: no DOM, no clock, no chance.
 *
 *   line({ from, to, min = 0, max = 1, step | values | snap, origin, lo, hi })  → Track
 *        the segment [from, to] of the scene, reading `min` at `from` and `max` at `to` (max < min counts backwards);
 *        `lo` / `hi`: bounds inside them (numbers or () => number: bounds that follow the state, a saw stop that never
 *        passes the batten)
 *   axis(G, 'x' | 'y', { min, max, step | values | snap })                      → Track
 *        a kit graph's axis (graph.js: G.px / G.py): the value IS the graph's number, on the same scale as the graph
 *        (A9: an object beside a graph lies along the matching axis); a hand anywhere is projected on it
 *
 * Choice (spec silent): `axis` bounds default to none (the graph does not tell its xMax): give min / max.
 */
import { ruler } from '../geom/ruler';
import { linear } from '../geom/scale';
import { axis as axisSupport, segment } from '../geom/support';
import { dist } from '../geom/vec';
import { fromRuler, snapOf } from './base';

/** The segment [from, to] reading min → max. */
export function line({ from, to, min = 0, max = 1, step, values, snap, origin, lo, hi } = {}) {
  if (max === min) throw new Error('track.line: min ≠ max');
  const L = dist(from, to);
  const r = ruler({
    support: segment(from, to),
    scale: linear({ at: [0, min], per: L / (max - min) }),
    snap: snapOf({ snap, step, values, origin: origin ?? min }),
    min: lo,
    max: hi,
  });
  return fromRuler('line', r, { from, to });
}

/** A kit graph's axis: the value is the graph's own number. */
export function axis(G, which = 'x', { min, max, step, values, snap, origin = 0 } = {}) {
  const o = [G.px(0), G.py(0)];
  const unit = which === 'y' ? [0, G.py(1) - G.py(0)] : [G.px(1) - G.px(0), 0];
  const r = ruler({
    support: axisSupport(o, unit, {
      min: Number.isFinite(min) ? min : -Infinity,
      max: Number.isFinite(max) ? max : Infinity,
    }),
    scale: linear(),
    snap: snapOf({ snap, step, values, origin }),
    min,
    max,
  });
  return fromRuler(`axis-${which}`, r, { which });
}
