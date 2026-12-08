// Oracle of the bank « calculer-avec-des-fractions » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the fractions, the numbers and the words read in the sheet's text, in
// exact rationals: a fraction OF a quantity is a product, « what is left » is 1 less the fraction, a written
// expression is evaluated with its own priorities (helpers.mjs `calc`).
import { R, q, nums, calc, formulas, fracs, oracleOf } from './helpers.mjs';

/** the whole numbers of a text that are NOT inside a fraction */
const plain = (text) => nums(String(text).replace(/\\[dt]?frac\{\d+\}\{\d+\}/g, ''));

export const ORACLE = oracleOf('calculer-avec-des-fractions', {
  "Une fraction d'une quantité": ({ asks }) => asks.map((ask) => R(fracs(ask)[0].mul(plain(ask)[0]))),
  // « the a/b of a stock of n were sold »
  'Ce qui reste': ({ text }) => {
    const left = q(1).sub(fracs(text)[0]);
    return [R(left), R(left.mul(plain(text)[0]))];
  },
  // the words decide: « in all » adds, « the a/b OF it » multiplies
  'Somme ou produit': ({ asks }) =>
    asks.map((ask) => {
      const [a, b] = fracs(ask);
      return R(/en tout|au total|ensemble/.test(ask) ? a.add(b) : a.mul(b));
    }),
  'Puis une fraction du reste': ({ text }) => {
    const [a, b] = fracs(text);
    const left = q(1).sub(a);
    return [R(left), R(b.mul(left))];
  },
  // a sum ; a/b of it ; then c/d of what is left
  'Deux dépenses': ({ text }) => {
    const [a, b] = fracs(text);
    const sum = q(plain(text)[0]);
    const first = sum.mul(a);
    const second = sum.sub(first).mul(b);
    return [R(first), R(second), R(sum.sub(first).sub(second))];
  },
  // the product that comes first, then the whole expression
  "Le produit d'abord": ({ text }) => {
    const expr = formulas(text).A;
    const product = /(\\dfrac\{\d+\}\{\d+\})\s*\\times\s*(\\dfrac\{\d+\}\{\d+\})/.exec(expr);
    return [R(calc(`${product[1]} \\times ${product[2]}`)), R(calc(expr))];
  },
  'Avec ou sans parenthèses': ({ text }) => [R(calc(formulas(text).B)), R(calc(formulas(text).C))],
  // a container of a/b, glasses of c/d : how many ; then what is left when only k are filled
  'Combien de fois': ({ text, asks }) => {
    const [whole, part] = fracs(text);
    return [R(whole.div(part)), R(whole.sub(part.mul(plain(asks[1])[0])))];
  },
  // first a/b ; second c/d of what is left ; third the rest, a given amount
  'Un partage en trois': ({ text }) => {
    const [a, b] = fracs(text);
    const second = b.mul(q(1).sub(a));
    const third = q(1).sub(a).sub(second);
    return [R(second), R(third), R(q(plain(text).at(-1)).div(third))];
  },
  'Un calcul avec des nombres relatifs': ({ text }) => [R(calc(formulas(text).D)), R(calc(formulas(text).E))],
});
