// Oracle of the bank « oppose-d-une-expression » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the expressions read in the sheet's text: the opposite is the product
// by −1, a bracket is opened by expanding term by term (helpers.mjs `polyOf`), a value is the polynomial at the number
// given.
import { R, A, polyOf, oracleOf } from './helpers.mjs';

/** every formula written between dollars, in order */
const maths = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** the right side of « A = … », as a polynomial */
const named = (text, letter) => polyOf(maths(text).find((m) => m.startsWith(`${letter} =`)).split('=')[1]);
const affine = (p) => {
  if (p.degree() > 1) throw new Error('affine: degree 2 left');
  return A(p.coef(1), p.coef(0));
};
/** the last signed number of a question: « pour x = −1 » */
const given = (ask) => Number(String(ask).replace(/−/g, '-').match(/-?\d+/g).at(-1));

export const ORACLE = oracleOf('oppose-d-une-expression', {
  // « L’opposé de $3x + 5$ » : the opposite of A, then a bracket to open
  'L’opposé de …': ({ text, asks }) => [affine(named(text, 'A').mul(-1)), affine(polyOf(maths(asks[1])[0]))],
  'Un moins devant une parenthèse': ({ asks }) => [affine(named(asks[0], 'A')), affine(named(asks[1], 'B'))],
  'Développer avec un facteur négatif': ({ asks }) => [affine(named(asks[0], 'A')), affine(named(asks[1], 'B'))],
  'Deux expressions à simplifier': ({ text, asks }) => {
    const [a, b] = [named(text, 'A'), named(text, 'B')];
    return [affine(a), affine(b), affine(a.add(b)), R(a.add(b).at(given(asks[3])))];
  },
  // a stock, less a first part, less k lots of a second part
  'Ce qui reste, avec des lettres': ({ text, asks }) => {
    const [stock, first, lots, each] = maths(text).slice(0, 4).map(polyOf);
    const left = stock.sub(first).sub(lots.mul(each));
    return [affine(left), R(left.at(given(asks[1])))];
  },
});
