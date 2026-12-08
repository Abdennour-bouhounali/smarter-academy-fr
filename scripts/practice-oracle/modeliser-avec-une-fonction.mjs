// Oracle of the bank « modeliser-avec-une-fonction » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the numbers and the formulas read in the sheet's text, in exact
// rationals: a price is « so much each time, plus what is paid once », two formulas cost the same where their
// difference is zero, a rectangle's length is its half-perimeter less its width.
import { R, q, affs, oracleOf } from './helpers.mjs';

const img = ([a, b], x) => q(a).mul(x).add(b);
const abs = (v) => (v.toString().startsWith('-') ? v.neg() : v);
/** where two affine formulas give the same value */
const meet = ([a1, b1], [a2, b2]) => q(b2).sub(b1).div(q(a1).sub(a2));

export const ORACLE = oracleOf('modeliser-avec-une-fonction', {
  // « B once, then A per hour » : the number that multiplies x, a price
  'Du tarif à la formule': ({ S: [b, a], Q }) => [R(a), R(img([a, b], Q[1][0]))],
  // « A the kilo » : a price, then the quantity paid
  'Un prix proportionnel': ({ S: [a], Q }) => [R(q(a).mul(Q[0][0])), R(q(Q[1][0]).div(a))],
  'Calculer avec la formule': ({ text, Q }) => Q.map(([x]) => R(img(affs(text)[0], x))),
  // ax + b = total : what ax is worth, then x
  'Retrouver la valeur de départ': ({ text, S }) => {
    const [a, b] = affs(text)[0];
    const ax = q(S.at(-1)).sub(b);
    return [R(ax), R(ax.div(a))];
  },
  // f(x) = a1·x and g(x) = a2·x + card : the number of times, then the price
  'Le même prix': ({ text }) => {
    const [f, g] = affs(text);
    const x = meet(f, g);
    return [R(x), R(img(f, x))];
  },
  // formula B for n times, then the gap between the two
  'La formule la moins chère': ({ text, Q }) => {
    const [f, g] = affs(text);
    const n = Q[0][0];
    return [R(img(g, n)), R(abs(img(f, n).sub(img(g, n))))];
  },
  'Deux abonnements': ({ text, Q }) => {
    const [f, g] = affs(text);
    return [R(meet(f, g)), R(img(g, Q[1][0]))];
  },
  // a formula and its table (x : 5 values, then their 5 images) : a reading, then an antecedent by the formula
  'Le tableau, puis le calcul': ({ text, S, Q }) => {
    const [a, b] = affs(text)[0];
    const xs = S.slice(2, 7);
    const ys = S.slice(7, 12);
    return [R(ys[xs.indexOf(Q[0][0])]), R(q(Q[1].at(-1)).sub(b).div(a))];
  },
  // perimeter P, width x : the length is P/2 − x, the area is width × length
  'Un rectangle de périmètre fixé': ({ S: [p], Q }) => {
    const x = Q[0][0];
    const length = q(p).div(2).sub(x);
    return [R(length), R(length.mul(x))];
  },
  // A : a each time. B : a card, then b each time. Same price ; what a budget pays with B ; what B saves then
  'Un problème de tarifs': ({ S: [a, card, b], Q }) => {
    const same = q(card).div(q(a).sub(b));
    const budget = Q[1][0];
    const n = q(budget).sub(card).div(b);
    return [R(same), R(n), R(q(a).mul(n).sub(budget))];
  },
});
