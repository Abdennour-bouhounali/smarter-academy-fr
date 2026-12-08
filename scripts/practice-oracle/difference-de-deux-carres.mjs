// Oracle of the bank « difference-de-deux-carres » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the expressions read in the sheet's text: a product is expanded term by
// term (helpers.mjs `polyOf` — no identity is used), a coefficient is read on the expanded polynomial, the number
// whose square is given is found by squaring whole numbers.
import { R, A, q, nums, polyOf, formulas, oracleOf } from './helpers.mjs';

/** the first formula written between dollars */
const formula = (text) => /\$([^$]+)\$/.exec(text)[1];
/** the positive whole number whose square is n */
const root = (n) => {
  for (let k = 0; k <= 1000; k++) if (String(k * k) === String(n)) return k;
  throw new Error(`root: ${n}`);
};
const opposite = (v) => q(v).neg().toString();
const affine = (p) => {
  if (p.degree() > 1) throw new Error('affine: degree 2 left');
  return A(p.coef(1), p.coef(0));
};
/** the last number of a question: « pour x = −4 » */
const given = (ask) => nums(ask).at(-1);

export const ORACLE = oracleOf('difference-de-deux-carres', {
  'Somme × différence': ({ asks }) => asks.map((ask) => R(opposite(polyOf(formula(ask)).coef(0)))),
  'Reconnaître deux carrés': ({ asks }) => {
    const [p1, p2, p3] = asks.map((ask) => polyOf(formula(ask)));
    return [R(root(opposite(p1.coef(0)))), R(root(opposite(p2.coef(0)))), R(root(p3.coef(2)))];
  },
  'Factoriser une différence de deux carrés': ({ asks }) => {
    const [p1, p2] = asks.map((ask) => polyOf(formula(ask).split('=')[0]));
    return [R(root(opposite(p1.coef(0)))), R(root(p2.coef(2)))];
  },
  'Le carré d’une somme, d’une différence': ({ text }) => {
    const p = polyOf(formulas(text).A);
    return [R(p.coef(1)), R(p.coef(0))];
  },
  // p × q written (a + b)(a − b) : a is half the sum, b half the difference
  'Un calcul malin': ({ S }) => {
    const [p, r] = S.map(Number);
    return [R((p + r) / 2), R((p - r) / 2), R(p * r)];
  },
  'Développer avec un coefficient': ({ text, asks }) => {
    const p = polyOf(formulas(text).B);
    return [R(p.coef(2)), R(opposite(p.coef(0))), R(p.at(given(asks[2])))];
  },
  // a square of side x less a square of side k
  'Une terrasse et son bassin': ({ S, asks }) => {
    const k = Number(S[0]);
    const x = Number(given(asks[2]));
    return [R(k * k), R(k), R(x * x - k * k)];
  },
  'Développer, puis réduire': ({ text, asks }) => {
    const { C, D } = formulas(text);
    return [affine(polyOf(C)), R(polyOf(C).at(given(asks[1]))), affine(polyOf(D))];
  },
  'Un carré et un produit': ({ text, asks }) => {
    const p = polyOf(formulas(text).E);
    return [affine(p), R(p.at(given(asks[1])))];
  },
  'Factoriser pour calculer': ({ asks }) => asks.map((ask) => R(polyOf(formula(ask)).coef(0))),
});
