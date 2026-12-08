// Oracle of the bank « puissances-d-exposant-negatif » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the powers read in the sheet's text, in exact rationals: a power is a
// repeated product (or a repeated division for a negative exponent), exponents are counted — added for a product,
// subtracted for a quotient, multiplied for a power of a power.
import { R, q, nums, oracleOf } from './helpers.mjs';

/** base^n by repeated multiplication or division, exact */
const power = (base, n) => {
  let v = q(1);
  for (let i = 0; i < Math.abs(n); i++) v = n < 0 ? v.div(base) : v.mul(base);
  return v;
};
/** the powers « a^{n} » written in a text, in order: [[base, exponent], …] */
const pows = (text) => [...String(text).replace(/−/g, '-').matchAll(/(\d+)\^\{(-?\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])]);
/** the exponent n such that base^n is the given value */
const exponentOf = (base, value) => {
  for (let n = -12; n <= 12; n++) if (power(base, n).toString() === q(value).toString()) return n;
  throw new Error(`exponentOf: ${value}`);
};
const sum = (list) => list.reduce((s, [, n]) => s + n, 0);

export const ORACLE = oracleOf('puissances-d-exposant-negatif', {
  // a quotient of repeated factors : how many are left, and its value
  'Simplifier par paires': ({ text }) => {
    const [, top, bottom] = /\\dfrac\{([^{}]*)\}\{([^{}]*)\}/.exec(text);
    const base = nums(top)[0];
    const left = nums(top).length - nums(bottom).length;
    return [R(Math.abs(left)), R(power(base, left))];
  },
  "L'inverse d'une puissance": ({ asks }) => asks.map((ask) => R(power(...pows(ask)[0]))),
  // 10^{-n} as a decimal ; then the exponent of a decimal
  'Les puissances de dix sous 1': ({ asks, Q }) => [R(power(...pows(asks[0])[0])), R(exponentOf(10, Q[1][0]))],
  'Un quotient de puissances': ({ text }) => {
    const [[, m], [, n]] = pows(text);
    return [R(m - n)];
  },
  'Un produit de puissances': ({ text }) => {
    const list = pows(text);
    return [R(sum(list)), R(power(list[0][0], sum(list)))];
  },
  // « start from 10^{e}, multiply t times by 10 »
  'Un cran de plus, un cran de moins': ({ text }) => {
    const [[base, e]] = pows(text);
    const times = Number(nums(text.split('et on')[1])[0]) * (/divise/.test(text) ? -1 : 1);
    return [R(e + times), R(power(base, e + times))];
  },
  // (b^m × b^n) / b^p
  'Un calcul en deux temps': ({ text }) => {
    const [a, b, c] = pows(text);
    return [R(a[1] + b[1]), R(a[1] + b[1] - c[1])];
  },
  'Compter les exposants': ({ asks }) => {
    const [, , m, n] = /\((\d+)\^\{(-?\d+)\}\)\^\{(-?\d+)\}/.exec(asks[1]).map(Number);
    return [R(sum(pows(asks[0]))), R(m * n)];
  },
  // a lenses that enlarge 10 times, b that reduce 10 times, an object of L mm
  'Un zoom en plusieurs lentilles': ({ S }) => {
    const [up, , down, , length] = S.map(Number);
    return [R(up - down), R(power(10, up - down).mul(length))];
  },
  // halved every hour, a dose in mg ; after h hours
  'Moitié après moitié': ({ S, Q }) => {
    const hours = Number(Q[0][0]);
    return [R(-hours), R(power(2, -hours)), R(power(2, -hours).mul(S.at(-1)))];
  },
});
