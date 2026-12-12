// Oracle of the bank « rotation » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`). Every answer
// is RECOMPUTED from what the sheet's text says, never from its key: the measures are read from the statement, an image
// on a grid is computed with cos / sin (rounded at the end — never the « (−y ; x) » rule the sheets teach), an angle
// between n pieces from the full turn, an area of a right triangle from its two sides.
import { R, oracleOf } from './helpers.mjs';

const num = (s) => Number(String(s).replace(/\\,/g, '').replace('{,}', '.').replace('−', '-'));
const one = (text, re, what) => {
  const m = text.match(re);
  if (!m) throw new Error(`oracle: no ${what} in « ${text} »`);
  return num(m[1]);
};
const N = (v) => R(String(Math.round(v * 1e6) / 1e6));
/** The sens a statement names: +1 counter-clockwise, −1 clockwise. */
const sensOf = (text) => {
  const inverse = /sens inverse des aiguilles/.test(text);
  const direct = /sens des aiguilles/.test(text.replace(/sens inverse des aiguilles/g, ''));
  if (inverse === direct) throw new Error(`oracle: one sens expected in « ${text} »`);
  return inverse ? 1 : -1;
};
/** A point turned about the origin by `deg` degrees (counter-clockwise positive), by cos and sin. */
const turned = ([x, y], deg) => {
  const a = (deg * Math.PI) / 180;
  const r = (v) => Math.round(v * 1e9) / 1e9 + 0;
  return [r(x * Math.cos(a) - y * Math.sin(a)), r(x * Math.sin(a) + y * Math.cos(a))];
};
/** The points « $X(a ; b)$ » or « $(a ; b)$ » of a text, in order. */
const points = (text) => [...text.matchAll(/\((-?[\d{},]+) ; (-?[\d{},]+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
const degrees = (text) => [...text.matchAll(/\$(\d+)\^\\circ\$/g)].map((m) => Number(m[1]));

export const ORACLE = oracleOf('rotation', {
  'La distance au centre': ({ text }) => {
    const d = one(text, /est à \$([\d{},]+)\$/, 'distance');
    const [a] = degrees(text);
    return [N(d), N(a)];
  },
  'Dans l’autre sens': ({ text }) => {
    const [a] = degrees(text);
    // the other way round the same circle: what is left of the full turn
    return [N(360 - a)];
  },
  'Un quart de tour sur un quadrillage': ({ text }) => {
    const [p] = points(text);
    const [x, y] = turned(p, 90 * sensOf(text));
    return [N(x), N(y)];
  },
  'Un quart de tour dans chaque sens': ({ text }) => {
    const [p] = points(text);
    return [N(turned(p, 90)[0]), N(turned(p, -90)[0])];
  },
  'L’image d’un triangle': ({ text }) => {
    const [, B, C] = points(text);
    const s = sensOf(text);
    return [N(turned(B, 90 * s)[0]), N(turned(C, 90 * s)[1]), N(90)];
  },
  'Une figure tournée': ({ text }) => {
    const len = one(text, /de \$([\d{},]+)\$ (?:cm|m)/, 'side');
    const a = one(text, /d’angle \$(\d+)\^\\circ\$/, 'angle');
    return [N(len), N(a)];
  },
  'Reporter les mesures': ({ text }) => {
    const ab = one(text, /AB = ([\d{},]+)\$/, 'AB');
    const bc = one(text, /BC = ([\d{},]+)\$/, 'BC');
    if (!/rectangle en \$B\$/.test(text)) throw new Error('oracle: the right angle is not at B');
    return [N(ab), N(90), N((ab * bc) / 2)];
  },
  'Des pièces autour d’un centre': ({ text }) => {
    const n = one(text, /\$(\d+)\$ (?:pales|pétales|parts|ailes)/, 'count');
    const s = one(text, /aire de \$([\d{},]+)\$/, 'area');
    return [N(360 / n), N(n * s)];
  },
  'Deux voisins et le centre': ({ text }) => {
    const r = one(text, /à \$([\d{},]+)\$ (?:cm|m) d/, 'radius');
    // six around a centre: 60° between neighbours, and an isosceles triangle with a 60° apex is equilateral
    return [N(360 / 6), N(r), N(6 * r)];
  },
  'Retrouver une pièce': ({ text }) => {
    const n = one(text, /\$(\d+)\$ (?:secteurs|pétales|branches|aubes|pans)/, 'count');
    const total = one(text, /aire totale est \$([\d{},]+)\$/, 'total');
    return [N(total / n), N(360 / n)];
  },
});
