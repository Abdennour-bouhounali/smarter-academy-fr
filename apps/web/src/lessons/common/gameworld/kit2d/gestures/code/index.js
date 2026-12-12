/**
 * KIT2D GESTURES — code/: BLOCK PROGRAMMING (GESTURE_LIBRARY_DESIGN.md §6.9), built once for the 3e unit « Programmer :
 * blocs, boucles et scripts » and named after no lesson or world. What each module offers: its own head comment.
 *   ast        the programme as a tree: same, cut, distinct, define, toInput, expand, SPECS (French Scratch 3 words)
 *   interp     createInterp (a script, step by step) · createMachine (several scripts, ticks, events, messages)
 *   turtle     a pen that moves: OPS, merged, sameDrawing, overlap, paintedLength
 *   runner     ▶ ⏭ ⏮ over the steps (tape-safe) · runnerKeys
 *   blocks     Scratch's shapes drawn (layout, svgOf, slotsOf, dropsOf) · the verb `blocks` (a block carried)
 *   carry      the hand under the verbs: a code piece carried, judged, glided back; tap-then-tap
 *   cut        a ribbon of blocks and its scissors
 *   stack      twins stacked
 *   slots      a piece into a slot of its shape
 *   defineBlock  a stack under « définir », a number pulled out as an input
 *   link       a rope from a sender to a receiver
 *   repeat     a motif in a loop: wrapRange, turnsOf, left, fillCount, closeCount
 */
export * as ast from './ast';
export * as interp from './interp';
export * as turtle from './turtle';
export * as runner from './runner';
export * as blocks from './blocks';
export { carry } from './carry';
export { cut, ribbon, nearestSeam, blockAt } from './cut';
export { stack } from './stack';
export { slots, shapeFits } from './slots';
export { defineBlock, makeBlock, pullInput } from './defineBlock';
export { link } from './link';
export * as repeat from './repeat';
