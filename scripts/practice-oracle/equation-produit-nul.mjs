// Oracle of the bank « equation-produit-nul » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from the expressions read in the sheet's text. An equation is NOT solved by factorising:
// its two sides are expanded (helpers.mjs `polyOf`) and every candidate fraction is TRIED in it, one by one — the
// solutions are the numbers that make both sides equal.
import { R, q, val, nums, polyOf, oracleOf } from './helpers.mjs';

/** every formula written between dollars, in order */
const maths = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** the right side of « A = … » */
const named = (text, letter) => polyOf(maths(text).find((m) => m.startsWith(`${letter} =`)).split('=')[1]);
/** the numbers that annul a polynomial, smallest first: every n/d with d ≤ 12 is tried */
const roots = (p) => {
  const found = new Map();
  for (let d = 1; d <= 12; d++) {
    for (let n = -600; n <= 600; n++) {
      const c = q(n).div(d);
      if (p.at(c) === '0') found.set(c.toString(), c);
    }
  }
  return [...found.values()].sort((a, b) => val(a) - val(b));
};
/** the solutions of « left = right » */
const solve = (equation) => {
  const [left, right] = equation.split('=');
  return roots(polyOf(left).sub(polyOf(right)));
};
const equations = (text) => maths(text).filter((m) => /=/.test(m) && /x/.test(m));
const nonZero = (list) => list.find((r) => !r.isZero());
const ends = (list) => [R(list[0]), R(list.at(-1))];

export const ORACLE = oracleOf('equation-produit-nul', {
  'Un facteur nul': ({ text, Q }) => {
    const p = named(text, 'A');
    return [R(p.at(Q[0][0])), R(p.at(Q[1][0])), R(roots(p).find((r) => val(r) < 0))];
  },
  'Les petites équations': ({ asks }) => asks.map((ask) => R(solve(maths(ask)[0])[0])),
  'Deux solutions': ({ text }) => ends(solve(equations(text)[0])),
  // of the three numbers written, the one that annuls B ; then B at a number
  'La valeur qui annule': ({ text, S, Q }) => {
    const p = named(text, 'B');
    return [R(S.slice(-3).find((v) => p.at(v) === '0')), R(p.at(Q[1][0]))];
  },
  'Avec des coefficients': ({ text }) => ends(solve(equations(text)[0])),
  'Un facteur commun': ({ text, asks }) => {
    const [first] = equations(text);
    return [R(q(polyOf(maths(asks[0])[0]).coef(1)).neg()), R(nonZero(solve(first))), R(nonZero(solve(equations(asks[2])[0])))];
  },
  'Une différence de deux carrés': ({ asks }) => {
    const first = roots(polyOf(maths(asks[0])[0].split('=')[0]));
    return [R(first.at(-1)), R(solve(equations(asks[1])[0])[0]), R(solve(equations(asks[2])[0]).at(-1))];
  },
  'Se ramener à un produit nul': ({ asks }) => [R(nonZero(solve(equations(asks[0])[0]))), ...ends(solve(equations(asks[1])[0]))],
  // h = k·t·(c − t), the time written t
  'Une hauteur qui s’annule': ({ text, asks }) => {
    const h = polyOf(maths(text).find((m) => m.startsWith('h =')).split('=')[1].replace(/t/g, 'x'));
    return [R(h.at(nums(asks[0])[0])), R(nonZero(roots(h))), R(h.at(nums(asks[2]).at(-1)))];
  },
  'Factoriser pour résoudre': ({ text, Q }) => {
    const p = named(text, 'E');
    return [R(p.at(Q[0][0])), ...ends(roots(p))];
  },
});
