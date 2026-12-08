// Oracle of the bank « prouver-avec-le-calcul-litteral » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the programmes and the expressions read in the sheet's text: a programme
// of calculation written in words is PLAYED step by step, on a number or on the unknown; an expression is expanded
// term by term (helpers.mjs `polyOf`); the greatest common factor of two coefficients is found by Euclid's divisions.
import { R, A, q, poly, polyOf, oracleOf } from './helpers.mjs';

/** every formula written between dollars, in order */
const maths = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
const wholes = (text) => [...String(text).matchAll(/\d+/g)].map((m) => Number(m[0]));
/** the last signed number of a question: « en choisissant −5 » */
const last = (ask) => Number(String(ask).replace(/−/g, '-').match(/-?\d+/g).at(-1));
/** the number given to the letter: « pour $n = 10$ » */
const given = (ask) => Number(/[xn] = (-?\d+)/.exec(String(ask).replace(/−/g, '-'))[1]);
/** an expression in x or in n, as a polynomial */
const expr = (formula) => polyOf(formula.replace(/n/g, 'x'));
const affine = (p) => {
  if (p.degree() > 1) throw new Error('affine: degree 2 left');
  return A(p.coef(1), p.coef(0));
};
const gcd = (a, b) => (Number(b) === 0 ? Math.abs(Number(a)) : gcd(b, Number(a) % Number(b)));
/** a programme written in words, played from `start` (a number or the unknown) */
const play = (programme, start) => {
  const s = poly.of(start);
  return programme
    .split(';')
    .slice(1)
    .reduce((p, step) => {
      const [k] = wholes(step);
      if (/la somme du nombre de départ et de/.test(step)) return p.mul(s.add(k));
      if (/par le nombre de départ/.test(step)) return p.mul(s);
      if (/au carré/.test(step)) return p.mul(p);
      if (/ajouter/.test(step)) return p.add(k);
      if (/soustraire/.test(step)) return p.sub(k);
      if (/multiplier/.test(step)) return p.mul(k);
      throw new Error(`play: ${step}`);
    }, s);
};
/** the programmes A and B of a text */
const programmes = (text) => text.split(/Programme(?: [AB])?\s*:/).slice(1);
/** the number that gives `target` through an expression of degree 1 */
const back = (p, target) => {
  if (p.degree() !== 1) throw new Error('back: not of degree 1');
  return q(target).sub(p.coef(0)).div(p.coef(1));
};

export const ORACLE = oracleOf('prouver-avec-le-calcul-litteral', {
  'Deux étapes, deux ordres': ({ text, asks }) => {
    const [a, b] = programmes(text);
    return [R(play(a, last(asks[0])).coef(0)), affine(play(a, poly.x)), affine(play(b, poly.x))];
  },
  // the whole number after n + k, the one before ; then a sum at a given n
  'Les entiers voisins': ({ asks }) => [
    R(expr(maths(asks[0])[0]).add(1).coef(0)),
    R(expr(maths(asks[1])[0]).sub(1).coef(0)),
    R(expr(maths(asks[2]).at(-1)).at(given(asks[2]))),
  ],
  'Un essai, puis une preuve': ({ text, asks }) => {
    const [a, b] = programmes(text);
    return [R(play(a, last(asks[0])).coef(0)), R(play(b, last(asks[1])).coef(0)), affine(play(a, poly.x))];
  },
  // two expressions said equal « for every x », tried at one number
  'Un essai qui trompe': ({ text, asks }) => [
    R(expr(maths(text)[1]).at(given(asks[0]))),
    R(expr(maths(asks[1])[0]).at(given(asks[1]))),
    R(expr(maths(asks[2])[0]).at(given(asks[2]))),
  ],
  'Un programme avec un carré': ({ text, asks }) => {
    const [programme] = programmes(text);
    const p = play(programme, poly.x);
    return [R(play(programme, last(asks[0])).coef(0)), R(p.coef(1)), R(p.coef(0))];
  },
  // the m whole numbers that follow each other from n
  'Une somme d’entiers qui se suivent': ({ text, asks }) => {
    const [count] = wholes(text);
    let sum = poly.of(0);
    for (let i = 0; i < count; i++) sum = sum.add(poly.x.add(i));
    return [R(sum.at(given(asks[0]))), R(sum.coef(1)), R(sum.coef(0)), R(gcd(sum.coef(1), sum.coef(0)))];
  },
  'Deux programmes, un même résultat': ({ text, asks }) => {
    const [a, b] = programmes(text);
    const p = play(a, poly.x);
    return [R(play(a, last(asks[0])).coef(0)), R(play(b, last(asks[1])).coef(0)), R(p.coef(1)), R(p.coef(0))];
  },
  // two expressions said equal ; of three numbers, the one where they differ
  'Une affirmation à réfuter': ({ text, asks }) => {
    const [, first, second] = maths(text).map((m) => (/^x$/.test(m) ? null : expr(m)));
    return [R(first.at(given(asks[0]))), R(second.at(given(asks[1]))), R(wholes(asks[2]).find((v) => first.at(v) !== second.at(v)))];
  },
  // (start + a) × (start + b), less the square of the start
  'Un programme de calcul, type brevet': ({ text, asks }) => {
    const [a, b] = wholes(text);
    const result = (s) => poly.of(s).add(a).mul(poly.of(s).add(b)).sub(poly.of(s).mul(s));
    const p = result(poly.x);
    return [R(result(last(asks[0])).coef(0)), R(result(last(asks[1])).coef(0)), affine(p), R(back(p, last(asks[3])))];
  },
  // the square of n + k less the square of n
  'Une propriété des entiers': ({ text, asks }) => {
    const p = expr(maths(text).at(-1));
    return [R(p.at(given(asks[0]))), R(p.coef(1)), R(p.coef(0)), R(gcd(p.coef(1), p.coef(0))), R(back(p, last(asks[4])))];
  },
});
