// Oracle of the bank « antecedent-par-le-calcul » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the expression read in the sheet's text: the antecedent of y by ax + b
// is (y − b) / a ; the antecedents of 0 by a product are the numbers that make one factor zero.
import { R, q, val, exprs, factors, antecedent, oracleOf } from './helpers.mjs';

const f = (text) => exprs(text)[0];
/** the numbers that make a product of affine factors zero, from the smallest */
const roots = (text) => factors(text).map((p) => antecedent(p, 0)).sort((a, b) => val(a) - val(b));

/** « ax ± b = y » : what ax is worth, then x */
const undo = ({ text, Q }) => {
  const y = Q[0][0];
  return [R(q(y).sub(f(text).coef(0))), R(antecedent(f(text), y))];
};
const zeros = ({ text, asks }) => {
  const r = roots(`${text} ${asks[0]}`);
  return [R(r[0]), R(r.at(-1))];
};

export const ORACLE = oracleOf('antecedent-par-le-calcul', {
  'Une étape à défaire': ({ text, Q }) => Q.map(([y]) => R(antecedent(f(text), y))),
  // « an antecedent of y is x » : f(x), then y − f(x)
  "L'image du nombre lu": ({ text, Q }) => [R(f(text).at(Q[0][0])), R(q(Q[1][0]).sub(f(text).at(Q[1][1])))],
  'Remonter une fonction affine': undo,
  'Une machine qui soustrait': undo,
  'Les antécédents de 0': zeros,
  'Deux facteurs à annuler': zeros,
  'Vérifier une lecture graphique': ({ text, Q }) => [R(f(text).at(Q[0][0])), R(antecedent(f(text), Q[1][0]))],
  // what was paid without the fixed part, then the number of times
  'Combien de séances ?': ({ text, S }) => [R(q(S.at(-1)).sub(f(text).coef(0))), R(antecedent(f(text), S.at(-1)))],
  'Un tarif, une courbe': ({ text, Q }) => [R(f(text).at(Q[0][0])), R(antecedent(f(text), Q[1][0])), R(antecedent(f(text), Q[2][0]))],
  // the starts that give 0, then the start when the programme stops after its first bracket
  'Un programme de calcul': ({ text, Q }) => {
    const r = roots(text);
    return [R(r[0]), R(r.at(-1)), R(antecedent(factors(text)[0], Q[2].at(-1)))];
  },
});
