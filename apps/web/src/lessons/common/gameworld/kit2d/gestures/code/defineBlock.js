/**
 * KIT2D GESTURES — code/defineBlock.js: A CUSTOM BLOCK MADE BY HAND (GESTURE_LIBRARY_DESIGN.md §6.9 « h.defineBlock »:
 * selection, naming, params). Two gestures on the pink « définir » hat:
 *   1. a loose STACK of blocks dragged under the hat → the stack becomes the block's body (code/ast.js › define);
 *   2. a NUMBER of the body pulled out onto the hat → it becomes an INPUT: the hat gets « (côté) », the body's slot now
 *      reads the input's name, and every call gets a slot to type (code/ast.js › toInput).
 * The name is typed by the world (a field of its dock); nothing here writes words on screen.
 *
 *   defineBlock(hand, {
 *     id = 'define',
 *     stack() → { at, ghost(x, y) } | null        the loose stack, while it may be carried
 *     numbers() → [{ key, at, ghost(x, y) }]      the numbers of the body that may be pulled out (after the stack is in)
 *     hat() → Region                              the hat (where the stack lands)
 *     input() → Region                            the hat's input place (where a number lands)
 *     onDefine(info) · onInput(key, info)         what landed
 *     refused?(arg, why) · miss?(arg) · lift?(arg, on) · aim?(arg, on)
 *   }) → Ctl (code/carry.js)   pieces are `data-<P>-hand="<id>:stack"` and `data-<P>-hand="<id>:num-<key>"`
 *   makeBlock(stack, name) · pullInput(def, path, i, param)   the PURE halves (code/ast.js › define, toInput)
 */
import { define, toInput } from './ast';
import { carry } from './carry';

export const makeBlock = (stack, name, params = []) => define(stack, name, params);
export const pullInput = (def, path, i, param) => toInput(def, path, i, param);

export function defineBlock(hand, o) {
  const num = (arg) => (String(arg).startsWith('num-') ? String(arg).slice(4) : null);
  return carry(hand, {
    id: o.id ?? 'define',
    pad: o.pad ?? 30,
    piece: (arg) => {
      if (arg === 'stack') return o.stack();
      const k = num(arg);
      const n = k === null ? null : o.numbers().find((x) => String(x.key) === k);
      return n ? { at: n.at, ghost: n.ghost } : null;
    },
    targets: (arg) => (arg === 'stack' ? [{ id: 'hat', region: o.hat() }] : [{ id: 'input', region: o.input() }]),
    drop: (arg, t, info) => (arg === 'stack' ? o.onDefine(info) : o.onInput(num(arg), info)),
    refused: (arg, t, why) => o.refused?.(arg, why),
    miss: o.miss,
    lift: o.lift,
    aim: o.aim && ((arg, t) => o.aim(arg, Boolean(t))),
    select: o.select,
  });
}
