// Oracle of the bank « notation-scientifique-en-probleme » (3e), a COMPILED bank: one function per family
// (helpers.mjs `oracleOf`). Every answer is RECOMPUTED from the numbers read in the sheet's text, in exact rationals:
// a number is brought between 1 and 10 by multiplying or dividing by ten, one rank at a time, and the ranks are
// counted — that count is the exponent.
import { R, q, val, oracleOf } from './helpers.mjs';

/** a decimal written in French LaTeX (« 0{,}000\,71 ») as an exact rational */
const dec = (s) => q(String(s).replace(/\\,/g, '').replace(/\{,\}/g, '.').replace(/−/g, '-'));
/** the first number written between dollars in a text */
const first = (text) => dec(/\$(\d[\d{},\\]*)\$/.exec(text)[1]);
/** the numbers « a × 10^{n} » of a text, in order, each as an exact rational */
const sci = (text) =>
  [...String(text).replace(/−/g, '-').matchAll(/(\d[\d{},]*)\s*\\times\s*10\^\{(-?\d+)\}/g)].map((m) => {
    let v = dec(m[1]);
    for (let i = 0; i < Math.abs(Number(m[2])); i++) v = Number(m[2]) < 0 ? v.div(10) : v.mul(10);
    return v;
  });
/** [a, n] with value = a × 10^n and 1 ≤ a < 10, one rank at a time */
const scientific = (value) => {
  let a = value;
  let n = 0;
  while (val(a) >= 10) [a, n] = [a.div(10), n + 1];
  while (val(a) < 1) [a, n] = [a.mul(10), n - 1];
  return [R(a), R(n)];
};

export const ORACLE = oracleOf('notation-scientifique-en-probleme', {
  'Un grand nombre': ({ text }) => scientific(first(text)),
  'Un petit nombre': ({ text }) => scientific(first(text)),
  'Un produit': ({ text }) => {
    const [a, b] = sci(text);
    return scientific(a.mul(b));
  },
  'Un quotient': ({ text }) => {
    const [a, b] = sci(text);
    return scientific(a.div(b));
  },
  // a quantity, and what one thing takes : how many times
  'Combien de fois ?': ({ text }) => {
    const [whole, one] = sci(text);
    return scientific(whole.div(one));
  },
});
