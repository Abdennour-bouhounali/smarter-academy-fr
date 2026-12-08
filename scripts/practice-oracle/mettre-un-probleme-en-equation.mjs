// Oracle of the bank « mettre-un-probleme-en-equation » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the equations, the numbers and the words read in the sheet's text: the
// two sides of an equation are expanded (helpers.mjs `polyOf`) and brought to a·x = k, a sentence or a programme of
// calculation is played step by step on the unknown, a situation is written again from its own numbers.
import { R, A, q, val, poly, polyOf, oracleOf } from './helpers.mjs';

/** every formula written between dollars, in order */
const maths = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** the whole numbers of a text, in order */
const wholes = (text) => [...String(text).matchAll(/\d+/g)].map((m) => Number(m[0]));
const affine = (p) => {
  if (p.degree() > 1) throw new Error('affine: degree 2 left');
  return A(p.coef(1), p.coef(0));
};
/** the first equation in x written in a text, as its two sides */
const sides = (text) =>
  maths(text)
    .find((m) => /=/.test(m) && /x/.test(m))
    .split('=')
    .map(polyOf);
/** « left = right » brought to a·x = k : [a, k] */
const reduced = ([left, right]) => {
  const p = left.sub(right);
  if (p.degree() !== 1) throw new Error('reduced: not of degree 1');
  return [q(p.coef(1)), q(p.coef(0)).neg()];
};
const solution = (eq) => {
  const [a, k] = reduced(eq);
  return k.div(a);
};
const TIMES = { double: 2, triple: 3, quadruple: 4, 'deux fois': 2, 'trois fois': 3, 'quatre fois': 4, 'cinq fois': 5, 'six fois': 6, 'sept fois': 7, 'huit fois': 8 };
/** the multiplier said in words */
const times = (sentence) => {
  const word = Object.keys(TIMES).find((w) => sentence.includes(w));
  if (!word) throw new Error(`times: ${sentence}`);
  return TIMES[word];
};
/** a programme of calculation written in words, played on a polynomial */
const play = (programme, start) =>
  programme
    .split(';')
    .slice(1)
    .reduce((p, step) => {
      const [k] = wholes(step);
      if (/ajouter/.test(step)) return p.add(k);
      if (/soustraire/.test(step)) return p.sub(k);
      if (/multiplier/.test(step)) return p.mul(k);
      throw new Error(`play: ${step}`);
    }, start);

export const ORACLE = oracleOf('mettre-un-probleme-en-equation', {
  // « the triple of x, increased by k » ; « the triple of the sum of x and k »
  'Des mots aux lettres': ({ asks }) => {
    const m = times(asks[0]);
    const k = wholes(asks[0]).at(-1);
    return [affine(poly.x.mul(m).add(k)), affine(poly.x.add(wholes(asks[1]).at(-1)).mul(times(asks[1])))];
  },
  'Une seule opération': ({ asks }) => asks.map((ask) => R(solution(sides(ask)))),
  'Deux opérations': ({ text }) => [R(reduced(sides(text))[1]), R(solution(sides(text)))],
  // the left side and the right side at the first number proposed ; the left side at the second
  'Tester une valeur': ({ text, asks }) => {
    const [left, right] = sides(text);
    const at = (ask) => wholes(ask).at(-1);
    return [R(left.at(at(asks[0]))), R(right.at(at(asks[1]))), R(left.at(at(asks[2])))];
  },
  'L’inconnue des deux côtés': ({ text }) => [R(reduced(sides(text))[1]), R(solution(sides(text)))],
  // a total shared in two parts, one k times the other
  'Un partage inégal': ({ text }) => {
    const [total, k] = wholes(text);
    return [R(k), R(k + 1), R(q(total).div(k + 1).mul(k))];
  },
  'Une équation avec des parenthèses': ({ text }) => [affine(sides(text)[0]), R(solution(sides(text)))],
  // the length is the width plus d ; the perimeter is known
  'Un rectangle et son périmètre': ({ text }) => {
    const [d, perimeter] = wholes(text);
    const p = poly.x.add(poly.x.add(d)).mul(2);
    const width = solution([p, poly.of(perimeter)]);
    return [affine(p), R(width), R(width.mul(width.add(d)))];
  },
  // u euros each time ; or a card, then c euros each time
  'Deux formules de prix': ({ text, asks }) => {
    const [unit, card, each] = wholes(text);
    const plain = poly.x.mul(unit);
    const withCard = poly.x.mul(each).add(card);
    const same = solution([plain, withCard]);
    const n = wholes(asks[3])[0];
    const gap = q(plain.at(n)).sub(withCard.at(n));
    return [affine(withCard), R(same), R(plain.at(same)), R(val(gap) < 0 ? gap.neg() : gap)];
  },
  'Deux programmes, un même résultat': ({ text }) => {
    const [, a, b] = text.split(/Programme [AB]\s*:/);
    const [pa, pb] = [play(a, poly.x), play(b, poly.x)];
    const start = solution([pa, pb]);
    return [affine(pa), R(start), R(pa.at(start))];
  },
});
