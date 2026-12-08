/**
 * Reading a world's « k / N » counter (a machine's plate, the sign, the HUD) whatever the spaces around the slash.
 *
 * The app writes these counters with NO-BREAK spaces (U+00A0 or U+202F) around the slash, so that « 3 / 5 » never
 * breaks across two lines (`src/lessons/common/unbreakableCounters.test.js`). A walk must read them with any space:
 * plain, no-break or narrow no-break.
 */

/** Every no-break space a counter may carry, made a plain space. */
export const plainSpaces = (text) => String(text ?? '').replace(/[   ]/g, ' ');

/**
 * The counter's pattern, as a RegExp SOURCE (a string), so a function run in the page can rebuild it:
 * `new RegExp(COUNTER)` — group 1 is k, group 2 is N. `\s` already matches U+00A0 and U+202F in JavaScript.
 */
export const COUNTER = String.raw`(\d+)\s*\/\s*(\d+)`;

/** `[k, N]` of the first « k / N » in `text` (after `prefix`, a RegExp source, if given), or null. */
export const counterOf = (text, prefix = '') => {
  const g = new RegExp(`${prefix}${COUNTER}`).exec(plainSpaces(text));
  return g ? [Number(g[1]), Number(g[2])] : null;
};
