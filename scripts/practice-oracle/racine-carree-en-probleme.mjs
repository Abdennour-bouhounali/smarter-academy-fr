// Oracle of the bank « racine-carree-en-probleme » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the lengths and the areas read in the sheet's text. The calculator's
// display written in the sheet is NOT read: a square root is found again by squaring whole numbers (BigInt), so a
// rounded value is exact.
import { R, q, oracleOf } from './helpers.mjs';

/** the whole numbers written alone between dollars, in order: « $5$ cm et $6$ cm » → [5, 6] */
const wholes = (text) => [...String(text).matchAll(/\$(\d+)\$/g)].map((m) => Number(m[1]));
/** the greatest whole number whose square is at most n */
const floorRoot = (n) => {
  let r = 0n;
  while ((r + 1n) * (r + 1n) <= BigInt(n)) r += 1n;
  return r;
};
/** √n rounded to `places` decimal places: the nearest m / 10^places, found by comparing squares */
const rounded = (n, places) => {
  const scale = 10n ** BigInt(places);
  const twice = floorRoot(4n * BigInt(n) * scale * scale); // ⌊2·√n·scale⌋
  return R(q((twice + 1n) / 2n).div(scale));
};

export const ORACLE = oracleOf('racine-carree-en-probleme', {
  'Encadrer une racine carrée': ({ text }) => {
    const n = Number(/\\sqrt\{(\d+)\}/.exec(text)[1]);
    return [R(floorRoot(n)), rounded(n, 1)];
  },
  'Le côté d’un carré': ({ text }) => {
    const [area] = wholes(text);
    return [R(area), rounded(area, 1)];
  },
  'Calculer une hypoténuse': ({ text }) => {
    const [a, b] = wholes(text);
    return [R(a * a + b * b), rounded(a * a + b * b, 1)];
  },
  'Calculer un côté de l’angle droit': ({ text }) => {
    const [hyp, side] = wholes(text);
    return [R(hyp * hyp - side * side), rounded(hyp * hyp - side * side, 1)];
  },
  // two legs read in a situation : x², then x to the unit, then to the centimetre
  'La précision demandée': ({ text }) => {
    const [a, b] = wholes(text);
    const square = a * a + b * b;
    return [R(square), rounded(square, 0), rounded(square, 2)];
  },
});
