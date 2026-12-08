// Oracle of the bank « probabilite-deux-epreuves » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED by LISTING the cells of the double-entry table read in the sheet's text —
// every pair (first result, second result) — and counting those of the event, one by one. No product rule is used:
// the count of cells is the proof.
import { R, q, nums, named, mentioned, eventCount, upTo, oracleOf } from './helpers.mjs';

/** every cell of the table of two trials whose results are the lists `a` and `b` */
const cells = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const prob = (part, whole) => R(q(part).div(whole));
/** the n of « numérotés de 1 à n » — every occurrence */
const ranges = (text) => [...text.matchAll(/de \$1\$ à \$(\d+)\$/g)].map((m) => Number(m[1]));
/** the balls of an urn, one entry per ball, each with its colour */
const balls = (items) => items.flatMap((it) => Array.from({ length: it.n }, () => it.name));

export const ORACLE = oracleOf('probabilite-deux-epreuves', {
  // the size of a line (the second trial), then the number of cells
  'Les cases du tableau': ({ text, S }) => {
    const [first, second] = /une pièce/.test(text) ? [2, ranges(text)[0]] : S.map(Number);
    return [R(second), R(cells(upTo(first), upTo(second)).length)];
  },
  'Deux fois la même épreuve': ({ text }) => {
    const n = /pièce/.test(text) ? 2 : ranges(text)[0];
    const all = cells(upTo(n), upTo(n));
    return [R(all.length), R(all.filter(([x, y]) => x === y).length)];
  },
  'La somme de deux jetons': ({ text, Q }) => {
    const [a, b] = ranges(text);
    const all = cells(upTo(a), upTo(b));
    const hit = all.filter(([x, y]) => x + y === Number(Q[0][0])).length;
    return [R(hit), prob(hit, all.length)];
  },
  // both of the colour named, then both of the same colour
  'Deux tirages avec remise': ({ text, asks }) => {
    const items = named(text.split('indiscernables')[0]);
    const urn = balls(items);
    const all = cells(urn, urn);
    const colour = mentioned(items, asks[0])[0].name;
    return [R(all.filter(([x, y]) => x === colour && y === colour).length), prob(all.filter(([x, y]) => x === y).length, all.length)];
  },
  // a coin, then a wheel of n parts : « heads / tails, then <an event on the number> »
  'Une pièce, puis une roue': ({ text, asks }) => {
    const n = ranges(text)[0];
    return asks.map((ask) => prob(eventCount(upTo(n), ask.split('puis')[1]), cells(['pile', 'face'], upTo(n)).length));
  },
  // n things of which k are special, drawn twice with replacement : none, then at least one
  'Aucune fois, au moins une fois': ({ text, S }) => {
    const [n, k] = /, dont\s+\$/.test(text) ? S.map(Number) : [ranges(text)[0], 1];
    const things = upTo(n).map((v) => v <= k);
    const all = cells(things, things);
    const none = all.filter(([x, y]) => !x && !y).length;
    return [prob(none, all.length), prob(all.length - none, all.length)];
  },
  'Une somme au moins, une somme au plus': ({ text, Q }) => {
    const n = ranges(text)[0];
    const all = cells(upTo(n), upTo(n));
    return [
      prob(all.filter(([x, y]) => x + y >= Number(Q[0][0])).length, all.length),
      prob(all.filter(([x, y]) => x + y <= Number(Q[1][0])).length, all.length),
    ];
  },
  // the cells where a number never shows, then « at least once » by the opposite
  'Au moins une fois par le contraire': ({ text, Q }) => {
    const n = ranges(text)[0];
    const v = Number(Q[0][0]);
    const all = cells(upTo(n), upTo(n));
    const none = all.filter(([x, y]) => x !== v && y !== v).length;
    return [R(none), prob(all.length - none, all.length)];
  },
  'Un produit pair ou impair': ({ text }) => {
    const [a, b] = ranges(text);
    const all = cells(upTo(a), upTo(b));
    const odd = all.filter(([x, y]) => (x * y) % 2 === 1).length;
    return [prob(odd, all.length), prob(all.length - odd, all.length)];
  },
  // n1 things of which k1 are of the colour, then n2 of which k2
  'Deux choix au hasard': ({ S }) => {
    const [n1, k1, n2, k2] = S.map(Number);
    const all = cells(
      upTo(n1).map((v) => v <= k1),
      upTo(n2).map((v) => v <= k2),
    );
    return [R(all.length), prob(all.filter(([x, y]) => x && y).length, all.length)];
  },
});

// a guard: the numbers of a text are read as written
if (nums('de $1$ à $6$').join() !== '1,6') throw new Error('probabilite-deux-epreuves: nums');
