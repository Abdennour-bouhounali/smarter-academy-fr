// Oracle of the bank « double-distributivite » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the expressions read in the sheet's text: a product is expanded term by
// term (helpers.mjs `polyOf`), a coefficient is read on the expanded polynomial, a value is the polynomial at the
// number given.
import { R, A, nums, polyOf, formulas, oracleOf } from './helpers.mjs';

/** every formula written between dollars, in order */
const maths = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const affine = (p) => {
  if (p.degree() > 1) throw new Error('affine: degree 2 left');
  return A(p.coef(1), p.coef(0));
};
const given = (ask) => nums(ask).at(-1);

export const ORACLE = oracleOf('double-distributivite', {
  // « Développer $(x + 2)(x + 5)$ » : the small product asked first, then b and c
  'Développer …': ({ text, asks }) => {
    const p = polyOf(formulas(text).A);
    return [affine(polyOf(maths(asks[0]).at(-1))), R(p.coef(1)), R(p.coef(0))];
  },
  'Développer avec des signes': ({ text }) => {
    const p = polyOf(formulas(text).A);
    return [R(p.coef(1)), R(p.coef(0))];
  },
  'Un produit de deux sommes': ({ text }) => {
    const p = polyOf(formulas(text).A);
    return [R(p.coef(2)), R(p.coef(1)), R(p.coef(0))];
  },
  // the reduced form, then the starting expression and the reduced one at the same number
  'Développer, puis contrôler': ({ text, asks }) => {
    const p = polyOf(formulas(text).A);
    const start = polyOf(maths(asks[1])[0]);
    return [affine(p), R(start.at(given(asks[1]))), R(p.at(given(asks[2])))];
  },
  // a square of side x inside a rectangle of (x + a) by (x + b) : what is outside the square
  'Une aire avec des lettres': ({ text, asks }) => {
    const [side, length, width] = maths(text).filter((m) => /x/.test(m)).map(polyOf);
    const area = length.mul(width).sub(side.mul(side));
    return [affine(area), R(area.at(given(asks[1])))];
  },
});
