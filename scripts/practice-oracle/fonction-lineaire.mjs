// Oracle of the bank « fonction-lineaire » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from the numbers read in the sheet's text, in exact rationals: an image is a·x, the
// coefficient is an image divided by its number, an antecedent is an image divided by the coefficient.
import { R, q, oracleOf } from './helpers.mjs';

/** the coefficient of a table of proportionality — both columns must agree */
const coefOf = (x1, y1, x2, y2) => {
  const a = q(y1).div(x1);
  if (a.toString() !== q(y2).div(x2).toString()) throw new Error(`not proportional: ${x1}→${y1}, ${x2}→${y2}`);
  return a;
};

export const ORACLE = oracleOf('fonction-lineaire', {
  'Calculer une image': ({ S: [a], Q }) => Q.map(([x]) => R(q(a).mul(x))),
  // « A each minute » : the coefficient, an image
  'Des mots à la fonction': ({ S: [a], Q }) => [R(a), R(q(a).mul(Q[1][0]))],
  // an ordinate, then an abscissa
  'Un point de la droite': ({ S: [a], Q }) => [R(q(a).mul(Q[0][0])), R(q(Q[1][0]).div(a))],
  // f(x0) = y0
  'Retrouver le coefficient': ({ S: [x0, y0], Q }) => [R(q(y0).div(x0)), R(q(y0).div(x0).mul(Q[1][0]))],
  'La bonne quantité': ({ S: [a], Q }) => [R(q(a).mul(Q[0][0])), R(q(Q[1][0]).div(a))],
  // the line through the origin and (x0 ; y0)
  'De la droite à la fonction': ({ S: [x0, y0], Q }) => [R(q(y0).div(x0)), R(q(y0).div(x0).mul(Q[1][0]))],
  // a table x1 x2 x3 / y1 y2 ?
  'Un tableau de proportionnalité': ({ S: [x1, x2, x3, y1, y2] }) => {
    const a = coefOf(x1, y1, x2, y2);
    return [R(a), R(a.mul(x3))];
  },
  // « N things in T minutes »
  'Modéliser une situation': ({ S: [n, t], Q }) => {
    const a = q(n).div(t);
    return [R(a), R(a.mul(Q[1][0])), R(q(Q[2][0]).div(a))];
  },
  // two rates a and b : an image, the gap at a moment, the moment the gap reaches a value
  'Deux allures régulières': ({ S: [a, b], Q }) => {
    const gap = q(a).sub(b);
    return [R(q(a).mul(Q[0][0])), R(gap.mul(Q[1][0])), R(q(Q[2].at(-1)).div(gap))];
  },
  'Un problème de proportionnalité': ({ S: [v, t], Q }) => {
    const a = q(v).div(t);
    return [R(a), R(a.mul(Q[1][0])), R(q(Q[2][0]).div(a))];
  },
});
