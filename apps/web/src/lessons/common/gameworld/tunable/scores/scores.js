/**
 * THE ARITHMETIC OF A SERIES — PURE (tested by `scores.test.js`): its sum, its range, its mean, its values in order,
 * its median. It was the mathematics of the scene kind `scores` (the basket stand of « La fête du collège »), which
 * left the road with its lesson on 2026-12-10; the yard of the lesson on the range of a series computes its written answers with it.
 */
export const sumOf = (values) => values.reduce((s, v) => s + v, 0);
export const spanOf = (values) => Math.max(...values) - Math.min(...values);
export const meanOf = (values) => sumOf(values) / values.length;
export const sortedOf = (values) => [...values].sort((a, b) => a - b);
/** The median: the middle value, or the half-sum of the two middle values. */
export function medianOf(values) {
  const s = sortedOf(values);
  const h = s.length / 2;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[h - 1] + s[h]) / 2;
}
