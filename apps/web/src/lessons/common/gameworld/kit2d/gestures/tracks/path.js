/**
 * KIT2D GESTURES — tracks/path.js: ANY SUPPORT AS A TRACK (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »). PURE.
 *
 *   path(support, { scale, step | values | snap, origin, min, max, wrap }) → Track
 *        a geom support (segment, ray, line, circle, arc, polyline, bezier, curve, path) read through a scale (default:
 *        t itself — the distance walked, or degrees on a circle), snapped and bounded as a ruler is.
 *        `zone`: none (a press on the support itself is the world's `zone:` option of the verb).
 */
import { ruler } from '../geom/ruler';
import { linear } from '../geom/scale';
import { fromRuler, snapOf } from './base';

export function path(support, { scale = linear(), step, values, snap, origin = 0, min, max, wrap } = {}) {
  const r = ruler({ support, scale, snap: snapOf({ snap, step, values, origin }), min, max, wrap });
  return fromRuler('path', r, { support });
}
