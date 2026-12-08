// Oracle of the bank « notion-de-fonction » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what is read in the sheet's text: an expression is parsed into an exact polynomial
// and evaluated, a programme of calculation is replayed step by step on the number (or on x, which gives its
// expression), « f(a) = b » is read as « b is the image of a, a is an antecedent of b ».
import { R, A, q, poly, nums, exprs, program, run, oracleOf } from './helpers.mjs';

const at = (p, x) => R(p.at(x));
/** the expression a·x + b of a programme, as an affine answer */
const affine = (steps) => {
  const p = run(steps, poly.x);
  if (p.degree() > 1) throw new Error('not affine');
  return A(p.coef(1), p.coef(0));
};
/** the two programmes of a text « Programme A : … Programme B : … » */
const programmes = (text) => {
  const [, a, b] = /Programme A\s*:(.*)Programme B\s*:(.*)/s.exec(text);
  return [program(a), program(b.split('On note')[0])];
};
/** « so much each time » and « so much once » in a tariff written in words */
const tariff = (text) => {
  const per = nums((/\$[^$]*\$\s*€\s+par\s|chaque\s[^$]*coûte\s+\$[^$]*\$/.exec(text) ?? [''])[0])[0];
  const [x, y] = nums(text);
  if (per === undefined || (per !== x && per !== y)) throw new Error(`tariff: ${text}`);
  return [per, per === x ? y : x];
};

export const ORACLE = oracleOf('notion-de-fonction', {
  'Calculer une image': ({ text, Q }) => Q.map(([x]) => at(exprs(text)[0], x)),
  // « t maps a to b » : t(…) = b, then t(a)
  'Lire la notation des fonctions': ({ S: [a, b] }) => [R(a), R(b)],
  'Un programme de calcul': ({ text, Q }) => Q.map(([x]) => R(run(program(text), x).at(0))),
  'Du programme à l’expression': ({ text, Q }) => [affine(program(text)), R(run(program(text), Q[1][0]).at(0))],
  // « h(a) = b »
  'Image et antécédent': ({ S: [a, b] }) => [R(b), R(a)],
  // an image, and the same number said the other way round
  'Calculer, puis le dire': ({ text, Q }) => [at(exprs(text)[0], Q[0][0]), at(exprs(text)[0], Q[1][0])],
  'Une fonction de la vie courante': ({ text, Q }) => {
    const [per, once] = tariff(text);
    const price = (x) => R(q(per).mul(x).add(once));
    return [A(per, once), price(Q[1][0]), price(Q[2][0])];
  },
  // A on a number, B on a number, the expression of A, then the number A sends on a given result
  'Deux programmes de calcul': ({ text, Q }) => {
    const [a, b] = programmes(text);
    const f = run(a, poly.x);
    return [R(run(a, Q[0][0]).at(0)), R(run(b, Q[1][0]).at(0)), affine(a), R(q(Q[3].at(-1)).sub(f.coef(0)).div(f.coef(1)))];
  },
});
