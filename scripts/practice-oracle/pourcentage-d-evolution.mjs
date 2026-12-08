// Oracle of the bank « pourcentage-d-evolution » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the numbers and the WORDS of the sheet's text (« augmente » / « diminue »),
// in exact rationals: an evolution of p % multiplies by 1 ± p/100, a coefficient k is an evolution of (k − 1) × 100 %,
// two evolutions multiply their coefficients.
import { R, q, oracleOf } from './helpers.mjs';

/** the coefficient of an evolution of p % — `dir` is +1 (a rise) or −1 (a fall) */
const coef = (p, dir) => q(1).add(q(p).div(100).mul(dir));
/** the evolution, in %, of a coefficient */
const pct = (k) => q(k).sub(1).mul(100);
/** the directions written in a text, in order: +1 for a rise, −1 for a fall */
const dirs = (text) =>
  [...String(text).matchAll(/augment|hausse|de plus|diminu|baisse|réduction|de moins/g)].map((m) =>
    /augment|hausse|de plus/.test(m[0]) ? 1 : -1,
  );

const once = (dir) => ({ S: [n, p] }) => [R(coef(p, dir)), R(coef(p, dir).mul(n))];

export const ORACLE = oracleOf('pourcentage-d-evolution', {
  "Le coefficient d'une augmentation": once(1),
  "Le coefficient d'une diminution": once(-1),
  'Une quantité qui augmente': once(1),
  'Une quantité qui diminue': once(-1),
  // « multiplied by k » : the evolution, then a new value
  'Lire un coefficient multiplicateur': ({ S: [k], Q }) => [R(pct(k)), R(q(k).mul(Q[1][0]))],
  // « from a to b »
  "D'une valeur à l'autre": ({ S: [a, b] }) => [R(q(b).div(a)), R(pct(q(b).div(a)))],
  // « after a rise / a fall of p %, the value is v » : the coefficient, the value before
  'Retrouver la valeur de départ': ({ text, S: [p, v] }) => {
    const k = coef(p, dirs(text)[0]);
    return [R(k), R(q(v).div(k))];
  },
  'Deux évolutions à la suite': ({ text, S: [p1, p2] }) => {
    const [d1, d2] = dirs(text);
    const k = coef(p1, d1).mul(coef(p2, d2));
    return [R(k), R(pct(k))];
  },
  // f(x) = kx
  'Une évolution, une fonction linéaire': ({ S: [k], Q }) => [R(pct(k)), R(q(k).mul(Q[1][0])), R(q(Q[2][0]).div(k))],
  // April n ; May ± p1 % ; June ± p2 % of May
  'Un bilan sur trois mois': ({ text, S: [n, p1, p2] }) => {
    const [d1, d2] = dirs(text);
    const may = coef(p1, d1).mul(n);
    const june = coef(p2, d2).mul(may);
    return [R(may), R(june), R(pct(june.div(n)))];
  },
});
