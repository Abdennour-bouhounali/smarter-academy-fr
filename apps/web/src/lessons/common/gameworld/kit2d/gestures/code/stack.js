/**
 * KIT2D GESTURES — code/stack.js: A PIECE DROPPED ON ANOTHER STACKS WHEN THEY ARE TWINS (GESTURE_LIBRARY_DESIGN.md §6.3
 * « stack »; the robot's « morceaux jumeaux »). The world says what « twin » means (for code: the same blocks, block for
 * block and number for number — code/ast.js › sameList); a piece that is not a twin of the one under it GLIDES BACK with
 * the world's sentence about HIS pair, never a hint of the right one.
 *
 *   stack(hand, { id = 'stack', pieces: () => [{ id, at: [x, y], region, ghost(x, y) → svg }],
 *                 twins(a, b) → true | { say, family }, onStack(a, b, info), refused?(a, b, why), lift?, aim?, select? })
 *     → Ctl (code/carry.js)   a piece carried onto another piece; `twins` judges the pair (only `true` stacks)
 */
import { carry } from './carry';

export function stack(hand, o) {
  const find = (id) => o.pieces().find((p) => String(p.id) === String(id));
  return carry(hand, {
    id: o.id ?? 'stack',
    pad: o.pad ?? 12,
    piece: (arg) => {
      const p = find(arg);
      return p ? { at: p.at, ghost: p.ghost } : null;
    },
    targets: (arg) =>
      o
        .pieces()
        .filter((p) => String(p.id) !== String(arg))
        .map((p) => ({ id: p.id, region: p.region, accepts: (a) => o.twins(a, p.id) })),
    drop: (arg, t, info) => o.onStack(arg, t.id, info),
    refused: (arg, t, why) => o.refused?.(arg, t?.id, why),
    miss: o.miss,
    lift: o.lift,
    aim: o.aim && ((arg, t) => o.aim(arg, t?.id ?? null)),
    select: o.select,
  });
}
