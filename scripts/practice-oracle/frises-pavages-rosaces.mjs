// Oracle of the bank « frises-pavages-rosaces » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: a rosace's angle by turning a point
// with cos / sin until it comes back on the first one; a frieze's step counted motif by motif; a half-turn and a
// reflection as a point carried to the other side of the centre (or of the line) by its vector; the ratio of two squares
// from their areas; the closing stamps by turning a stamp again and again until it lands on the first.
import { R, oracleOf } from './helpers.mjs';

const num = (s) => Number(String(s).replace(/\\,/g, '').replace('{,}', '.').replace('−', '-'));
const one = (text, re, what) => {
  const m = text.match(re);
  if (!m) throw new Error(`oracle: no ${what} in « ${text} »`);
  return num(m[1]);
};
const N = (v) => R(String(Math.round(v * 1e6) / 1e6 + 0));
/** The points « $X(a ; b)$ » of a text, in order. */
const points = (text) => [...text.matchAll(/\((-?[\d{},]+) ; (-?[\d{},]+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
/** A point turned about the origin by `deg` degrees, with cos and sin. */
const turned = ([x, y], deg) => {
  const a = (deg * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};
const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-9;
/** How many turns of `deg` bring a point back on itself (the stamps of a closed rosace); Infinity past 1000. */
const turnsBack = (deg) => {
  let p = [1, 0];
  for (let k = 1; k <= 1000; k += 1) {
    p = turned(p, deg);
    if (near(p, [1, 0])) return k;
  }
  return Infinity;
};
/** The smallest angle that brings n identical motifs, evenly spread, back on themselves: a whole one when there is. */
const firstBack = (n) => {
  for (let d = 1; d <= 360; d += 1) if (turnsBack(d) === n) return d;
  return 360 / n;
};
const count = (text, re, what) => one(text, re, what);

export const ORACLE = oracleOf('frises-pavages-rosaces', {
  'L’angle d’une rosace': ({ text }) => {
    const n = count(text, /de \$(\d+)\$ (?:pétales|branches|feuilles|flammes)/, 'count');
    return [N(firstBack(n))];
  },
  'Le pas d’une frise': ({ text, asks }) => {
    const s = one(text, /tous les \$([\d{},]+)\$ cm/, 'step');
    const k = one(asks[0], /motif \$(\d+)\$ est/, 'motif');
    // motif 1 at 0, motif 2 at s, …: walk the frieze motif by motif
    let x = 0;
    for (let m = 1; m < k; m += 1) x += s;
    return [N(x)];
  },
  'Combien de motifs': ({ text }) => {
    const a = one(text, /tourne de \$(\d+)\^\\circ\$/, 'angle');
    return [N(turnsBack(a))];
  },
  'Un demi-tour sur un quadrillage': ({ text }) => {
    const [o, p] = points(text);
    // the vector from the point to the centre, carried once more beyond the centre
    return [N(o[0] + (o[0] - p[0])), N(o[1] + (o[1] - p[1]))];
  },
  'Le reflet d’un motif': ({ text }) => {
    const a = one(text, /x = (-?[\d{},]+)\$/, 'line');
    const [p] = points(text);
    return [N(a + (a - p[0])), N(p[1])];
  },
  'Du motif 1 au motif k': ({ text, asks }) => {
    const n = one(text, /de \$(\d+)\$ (?:pétales|branches|feuilles|rayons|flammes)/, 'count');
    const k = one(asks[1], /motif \$(\d+)\$\s*\?/, 'motif');
    const step = firstBack(n);
    let a = 0;
    for (let m = 1; m < k; m += 1) a += step;
    return [N(step), N(a)];
  },
  'Un carreau gigogne': ({ text }) => {
    const [a, b] = [...text.matchAll(/carré de \$([\d{},]+)\$ cm/g)].map((m) => num(m[1]));
    // the areas are in the ratio k²: k is the square root of their quotient
    return [N(Math.sqrt((b * b) / (a * a)))];
  },
  'Le tampon qui tourne': ({ text }) => {
    const a = one(text, /de \$(\d+)\^\\circ\$/, 'angle');
    const n = turnsBack(a);
    return [N(n), N(((n - 1) * a) % 360)];
  },
  'L’angle et les axes': ({ text }) => {
    const n = one(text, /a \$(\d+)\$ (?:pétales|ailes|losanges|pales)/, 'count');
    const symmetric = /est symétrique/.test(text) && !/aucune/.test(text);
    return [N(firstBack(n)), N(symmetric ? n : 0)];
  },
  'Une rosace à tracer': ({ text, asks }) => {
    const n = one(text, /de \$(\d+)\$ (?:pétales|losanges|feuilles|rayons|flammes)/, 'count');
    const k = one(asks[2], /motif \$(\d+)\$\s*\?/, 'motif');
    const step = firstBack(n);
    return [N(step), N(n - 1), N((k - 1) * step)];
  },
});
