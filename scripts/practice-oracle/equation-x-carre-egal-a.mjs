// Oracle of the bank « equation-x-carre-egal-a » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from the numbers and the expressions read in the sheet's text: the number
// whose square is given is found by squaring whole numbers one by one, the number of solutions of x² = a follows the
// sign of a (two, one, none), an equation is brought to x² = a by expanding both sides (helpers.mjs `polyOf`).
import { R, q, val, polyOf, oracleOf } from './helpers.mjs';

/** every formula written between dollars, in order */
const maths = (text) => [...String(text).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
/** the signed whole numbers of a text, in order (« −3 » keeps its sign) */
const signed = (text) => [...String(text).replace(/−/g, '-').matchAll(/-?\d+/g)].map((m) => Number(m[0]));
/** the greatest whole number whose square is at most n */
const floorRoot = (n) => {
  let r = 0;
  while ((r + 1) * (r + 1) <= n) r += 1;
  return r;
};
/** the positive whole number whose square is n */
const root = (n) => {
  const r = floorRoot(Number(n));
  if (r * r !== Number(n)) throw new Error(`root: ${n} is not a perfect square`);
  return r;
};
/** how many numbers have the square a */
const count = (a) => (val(q(a)) > 0 ? 2 : val(q(a)) === 0 ? 1 : 0);
/** the a of « … = … » once brought to x² = a */
const isolated = (equation) => {
  const [left, right] = equation.split('=');
  const p = polyOf(left).sub(polyOf(right));
  if (p.coef(1) !== '0') throw new Error(`isolated: ${equation}`);
  return q(p.coef(0)).neg().div(p.coef(2));
};
const equations = (text) => maths(text).filter((m) => /=/.test(m) && /x/.test(m));
const pair = (a) => [R(root(a)), R(-root(a))];

export const ORACLE = oracleOf('equation-x-carre-egal-a', {
  'Deux nombres, un même carré': ({ asks }) => [R(polyOf(maths(asks[0])[0]).coef(0)), ...pair(isolated(equations(asks[1])[0]))],
  'Le signe décide': ({ asks }) => asks.map((ask) => R(count(isolated(equations(ask)[0])))),
  'Les deux solutions': ({ text }) => {
    const a = isolated(equations(text)[0]);
    return [R(count(a)), ...pair(a)];
  },
  // a square of a given area : the equation, its side, its perimeter
  'Le côté d’un carré': ({ text }) => {
    const a = isolated(equations(text)[0]);
    return [R(count(a)), R(root(a)), R(4 * root(a))];
  },
  'Isoler le carré': ({ text }) => {
    const [first, second] = equations(text).map(isolated);
    return [R(first), R(-root(first)), R(count(second))];
  },
  // √a between two whole numbers that follow each other, then its opposite
  'Une racine qui ne tombe pas juste': ({ text }) => {
    const a = isolated(equations(text)[0]);
    const low = floorRoot(Number(a));
    return [R(count(a)), R(low), R(-(low + 1))];
  },
  'Deux opérations pour isoler': ({ text }) => {
    const a = isolated(equations(text)[0]);
    return [R(a), ...pair(a)];
  },
  // a rectangle L by l, a square of the same area
  'Un carré de même aire': ({ text }) => {
    const [length, width] = signed(text);
    const side = root(length * width);
    return [R(length * width), R(side), R(2 * (length + width) - 4 * side)];
  },
  // (x − c)² = a : the whole numbers are tried one by one
  'Le carré d’une parenthèse': ({ text, asks }) => {
    const [left, right] = equations(text)[0].split('=');
    const p = polyOf(left).sub(polyOf(right));
    const found = [];
    for (let x = -500; x <= 500; x++) if (p.at(x) === '0') found.push(x);
    return [R(root(isolated(maths(asks[0])[0].replace(/X/g, 'x')))), R(found.at(-1)), R(found[0])];
  },
  // choose a number ; square it ; multiply by k ; subtract c
  'Un programme à l’envers': ({ text, asks }) => {
    const [k, c] = signed(text);
    const target = (ask) => q(signed(ask.split('$')[0]).at(-1)).add(c).div(k);
    const start = signed(asks[0]).at(-1);
    return [R(start * start * k - c), R(target(asks[1])), R(-root(target(asks[2]))), R(count(target(asks[3])))];
  },
});
