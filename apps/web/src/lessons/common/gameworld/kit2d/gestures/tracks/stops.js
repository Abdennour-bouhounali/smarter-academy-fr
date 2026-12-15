/**
 * KIT2D GESTURES — tracks/stops.js: UNEVEN STOPS AT PLACES OF THE SCENE (GESTURE_LIBRARY_DESIGN.md §5.4 « Tracks »,
 * §6.2 `stops`: a knob with uneven notches, a frame's corner that stops at given sizes, a measuring tool's end on its
 * hooks). PURE: no DOM, no clock, no chance.
 *
 *   stops([{ v, at: [x, y] }], { rest, dead = Infinity }) → Track
 *     toValue(pt, prev): the value of the stop NEAREST the hand (a tie goes to the first listed), when it is within
 *       `dead` scene units; farther than `dead` from every stop, the hand is in the dead zone: the value is `rest`
 *       (a { v, at } the piece falls back to, e.g. a knob's rest position) or, without one, `prev` (it stays)
 *     toPoint(v): that stop's place (or rest's) · next(v, dir, mult): the next stop in the LIST's order (clamped)
 *     values(): every stop's value (a magnet of all candidates, never the answer alone)
 *
 * Choice (spec silent): stops are walked by next() in the order given (the world lists them along its rail); values
 * may be anything comparable with === (numbers, ids).
 */
import { dist } from '../geom/vec';
import { benchDrag } from './base';

export function stops(list, { rest, dead = Infinity } = {}) {
  if (!list?.length) throw new Error('track.stops: au moins un arrêt');
  const all = rest ? [...list, rest] : list;
  const indexOf = (v) => list.findIndex((s) => s.v === v);
  const t = {
    kind: 'stops',
    stops: list,
    rest,
    toValue(pt, prev) {
      let best = -1;
      let bd = Infinity;
      list.forEach((s, i) => {
        const d = dist(pt, s.at);
        if (d < bd - 1e-9) [best, bd] = [i, d];
      });
      if (best >= 0 && bd <= dead) return list[best].v;
      return rest ? rest.v : prev;
    },
    toPoint: (v) => all.find((s) => s.v === v)?.at ?? null,
    fit: (v) => (all.some((s) => s.v === v) ? v : list[0].v),
    next(v, d = 1, mult = 1) {
      const i = indexOf(v);
      if (i < 0) return (Math.sign(d) || 1) > 0 ? list[0].v : list[list.length - 1].v;
      const j = Math.max(0, Math.min(list.length - 1, i + (Math.sign(d) || 1) * mult));
      return list[j].v;
    },
    values: () => list.map((s) => s.v),
    min: () => list[0].v,
    max: () => list[list.length - 1].v,
  };
  t.drag = (id, o) => benchDrag(t, id, o);
  return t;
}
