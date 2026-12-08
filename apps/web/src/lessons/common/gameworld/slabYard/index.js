/**
 * WHAT A SLAB-YARD LESSON IMPORTS (GAME_WORLD.md « The slab yard » — the lesson-side contract): the rounds, the drawing
 * helpers, the written mathematics, and `slabLesson` that turns the lesson's yard into what the platform reads.
 * A lesson's `world/` imports from HERE only, never from `engine/` directly.
 *
 * WHAT THE STUDENT READS IS TYPESET: a sentence marks its mathematics `$…$` (TeX: two backslashes in a JS string, the
 * minus `-`, a decimal comma `{,}`); a computed formula comes from a TeX twin (`m(exprOf(list))`, `polyT(…)`) — never
 * TeX written by hand for it. `text()` and `setText()` draw a sentence on the board, `tex()` gives its HTML.
 */
export {
  // the screen and the drawing helpers (core.js)
  U,
  X,
  FILL,
  NEG,
  fillOf,
  el,
  text,
  html,
  wait,
  later,
  anim,
  line,
  zero,
  chest,
  toast,
  burst,
  floatText,
  good,
  bad,
  penalty,
  hint,
  drag,
  piece,
  tagPiece,
  nameOf,
  moveTo,
  inside,
  dropIn,
  popOut,
  flipAnim,
  button,
  sides,
  terraceSlots,
  backdrop,
  person,
  zeroArt,
  done,
  setSolver,
  setStars,
  setText,
  wide,
  SFX,
} from './engine/core';
// a sentence of the lesson as HTML, its `$…$` typeset (for a lesson's own HTML)
export { tex } from './engine/tex';
// the written mathematics (pure)
export { num, sum, poly, side, clamp, S, many, exprOf, reduce, valueAt, expand } from './engine/poly';
// …and its TeX twins: what the student reads (`m()` marks a formula `$…$`, `plain()` reads a marked sentence back)
export { m, tx, numT, sumT, polyT, sideT, termT, exprT, plain } from './engine/poly';
// a written answer as data (pure)
export { readNumber, holeValues, acceptHoles, answerOf, signedTerm, templatePlain } from './engine/holes';
// the rounds with the hands
export {
  cover,
  order,
  stretch,
  cutter,
  flipper,
  subtract,
  multiply,
  canceller,
  corner,
  namer,
  cheater,
  cancelTest,
  terraceTest,
  holesMsg,
} from './engine/gestures';
// the other rounds
export { story, quiz, sprint, forge, written, brevet, fiche } from './engine/panels';
// « La course de Zéro »: the platform game (the sprint's arguments) and its short break between two keys
export { arcade, arcadeBreak } from './engine/arcade';
// the lesson object the platform reads
export { slabLesson } from './engine/rules';
// one round in a box, for a page that is not the yard (a unit's last lesson)
export { default as SlabRound } from './SlabRound';
