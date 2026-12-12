/**
 * KIT2D GESTURES — code/link.js: A ROPE PULLED FROM ONE THING TO ANOTHER (GESTURE_LIBRARY_DESIGN.md §6.3 « link »; the
 * game jam's message ropes: from « envoyer à tous [arrêt] » to a « quand je reçois [arrêt] » hat). The rope follows the
 * hand from its anchor; let go on a target, the world judges the link (only `accepts() === true` ties it); elsewhere the
 * rope springs back. Tap path: a tap on the source, then a tap on the target.
 *
 *   link(hand, { id = 'link', from(arg) → { at } | null, targets(arg) → [{ id, region, accepts? }],
 *                rope(a, b) → svg (the rope drawn in the drag layer), onLink(arg, target, info), refused?, miss?, select? })
 *     → Ctl (code/carry.js)
 */
import { carry } from './carry';

export function link(hand, o) {
  return carry(hand, {
    id: o.id ?? 'link',
    pad: o.pad,
    radius: o.radius,
    piece: (arg) => {
      const f = o.from(arg);
      return f ? { at: f.at, ghost: (x, y) => o.rope(f.at, [x, y]) } : null;
    },
    targets: o.targets,
    drop: (arg, t, info) => o.onLink(arg, t, info),
    refused: o.refused,
    miss: o.miss,
    aim: o.aim,
    select: o.select,
  });
}
