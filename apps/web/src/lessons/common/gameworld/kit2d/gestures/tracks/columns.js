/**
 * KIT2D GESTURES — tracks/columns.js: SEVERAL COLUMNS, EACH ITS OWN HEIGHT (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »,
 * §6.2 `levels`: exponents per prime, histogram classes, piles). PURE: no DOM, no clock, no chance.
 *
 *   columns([{ x, max, min = 0 }], { unit, floor, halfWidth = 30, step = 1, snap }) → Track (the arg is the column's
 *   index)
 *     a column stands at abscissa x on the floor line y = `floor`, `unit` scene units per unit of value, upwards
 *     toValue(pt, prev, i) → column i's value under the hand (snapped, in [min, max])
 *     toPoint(v, i) → [x_i, floor − v·unit]
 *     zone(pt) → the index of the column whose band |x − x_i| ≤ halfWidth holds the hand (below the floor + halfWidth),
 *                else false — the nearest column wins where two bands meet
 *     next(v, dir, mult, i) · fit(v, i) · min(i) · max(i) · column(i) → that column's own ruler track
 *     drag(id, { step }) → a bench function: `data-drag="id:i"` sets v[id][i]
 */
import { ruler } from '../geom/ruler';
import { linear } from '../geom/scale';
import { axis } from '../geom/support';
import { benchDrag, fromRuler, snapOf } from './base';

export function columns(cols, { unit, floor, halfWidth = 30, step = 1, snap } = {}) {
  if (!cols?.length) throw new Error('track.columns: au moins une colonne');
  if (!(unit > 0)) throw new Error('track.columns: unit > 0');
  const tracks = cols.map(({ x, max, min = 0 }) =>
    fromRuler(
      'column',
      ruler({
        support: axis([x, floor], [0, -unit], { min, max }),
        scale: linear(),
        snap: snapOf({ snap, step, origin: min }),
        min,
        max,
      }),
    ),
  );
  const at = (i) => {
    const k = Number(i);
    if (!tracks[k]) throw new Error(`track.columns: pas de colonne ${i}`);
    return tracks[k];
  };
  const t = {
    kind: 'columns',
    columns: cols,
    column: at,
    toValue: (pt, prev, i) => at(i).toValue(pt, prev),
    toPoint: (v, i) => at(i).toPoint(v),
    next: (v, d, mult, i) => at(i).next(v, d, mult),
    fit: (v, i) => at(i).fit(v),
    min: (i = 0) => at(i).min(),
    max: (i = 0) => at(i).max(),
    zone(pt) {
      if (pt[1] > floor + halfWidth) return false;
      let best = false;
      let bd = Infinity;
      cols.forEach((c, i) => {
        const d = Math.abs(pt[0] - c.x);
        if (d <= halfWidth && d < bd) [best, bd] = [i, d];
      });
      return best;
    },
  };
  t.drag = (id, o) => benchDrag(t, id, o);
  return t;
}
