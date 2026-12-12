/**
 * KIT2D GESTURES — code/slots.js: A PIECE INTO A SLOT OF ITS SHAPE (GESTURE_LIBRARY_DESIGN.md §6.3 « slots »; tennis's
 * hexagon into « répéter jusqu'à ⬡ », a block into a mouth, a call into a gap of a programme, the game jam's « si » into
 * a script). The slot's SHAPE is checked first (a hexagon goes only into a hexagon slot, a number only into a round one:
 * `shapeFits`); then the world judges the content (`accepts`).
 *
 *   slots(hand, { id = 'slot', piece(arg) → { at, ghost, shape? } | null, slots: (arg) → [{ id, region, shape?,
 *                 accepts?(arg, slot) }], onFill(arg, slot, info), refused?(arg, slot, why), lift?, aim?, select? })
 *     → Ctl (code/carry.js)
 *   shapeFits(pieceShape, slotShape) → true | { say }   PURE: 'boolean' ↔ 'bool', 'reporter' ↔ 'num' | 'text',
 *                                                       'stack' | 'c' ↔ 'stack' (a gap or a mouth); no shape: fits
 */
import { carry } from './carry';

const SAY = {
  bool: 'Cette case a six côtés : elle attend une condition.',
  num: 'Cette case ronde attend un nombre.',
  stack: 'Ici se pose un bloc du programme.',
};

export function shapeFits(piece, slot) {
  if (!piece || !slot) return true;
  const kind =
    {
      boolean: 'bool',
      reporter: 'num',
      text: 'num',
      num: 'num',
      stack: 'stack',
      c: 'stack',
      cc: 'stack',
      cap: 'stack',
    }[piece] ?? piece;
  const want = { bool: 'bool', num: 'num', text: 'num', menu: 'num', stack: 'stack', mouth: 'stack' }[slot] ?? slot;
  return kind === want ? true : { say: SAY[want] ?? SAY.stack };
}

export function slots(hand, o) {
  return carry(hand, {
    id: o.id ?? 'slot',
    pad: o.pad,
    radius: o.radius,
    piece: o.piece,
    targets: (arg) =>
      (o.slots(arg) ?? []).map((s) => ({
        ...s,
        accepts: (a) => {
          const f = shapeFits(o.piece(a)?.shape, s.shape);
          if (f !== true) return f;
          return s.accepts ? s.accepts(a, s) : true;
        },
      })),
    drop: (arg, t, info) => o.onFill(arg, t, info),
    refused: o.refused,
    miss: o.miss,
    lift: o.lift,
    aim: o.aim,
    select: o.select,
  });
}
