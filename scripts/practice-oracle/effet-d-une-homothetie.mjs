// Oracle of the bank « effet-d-une-homothetie » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the ratio is read after « rapport »,
// the lengths after « mesure » / « de … cm », the areas before « cm² », the volumes before « cm³ », the angle before
// « ^\circ ». Lengths are multiplied by |k|, areas by k × k, volumes by |k| × |k| × |k| — worked as REPEATED products in
// EXACT rationals (helpers.mjs `q`), never by a power function nor in floats; a ratio found back from two areas is the
// positive rational whose square is their quotient, searched as a fraction n / d.
import { R, oracleOf, q } from './helpers.mjs';

/** A number written in a formula (« 4{,}2 », « -1{,}5 », « 1\,200 ») → its exact value. */
const ex = (s) => q(s.replace(/\\,/g, '').replace('{,}', '.').replace('−', '-'));
const NUM = '(-?[\\d\\\\,{}]+)';
const all = (text, re) => [...String(text).matchAll(re)].map((m) => ex(m[1]));
const one = (list, what) => {
  if (list.length !== 1) throw new Error(`oracle: ${list.length} ${what}, one expected`);
  return list[0];
};
/** The answer the student types: an exact rational written as a decimal. */
const out = (Q) => {
  const [n, d] = String(Q).split('/');
  if (!d) return R(n);
  const v = Number(n) / Number(d);
  const r = Math.round(v * 1e9) / 1e9;
  if (Math.abs(r - v) > 1e-12) throw new Error(`oracle: ${Q} is not a short decimal`);
  return R(String(r));
};
const absQ = (Q) => (String(Q).startsWith('-') ? Q.neg() : Q);
const ratio = (text) => one(all(text, new RegExp(`rapport \\$${NUM}\\$`, 'g')), 'ratios');
const cm = (text) => all(text, new RegExp(`\\$${NUM}\\$ cm(?![²³\\p{L}])`, 'gu'));
const cm2 = (text) => all(text, new RegExp(`\\$${NUM}\\$ cm²`, 'g'));
const cm3 = (text) => all(text, new RegExp(`\\$${NUM}\\$ cm³`, 'g'));
const angleOf = (text) => one(all(text, new RegExp(`\\$${NUM}\\^\\\\circ\\$`, 'g')), 'angles');
/** |k| × |k| and |k| × |k| × |k|, as products. */
const sq = (k) => absQ(k).mul(absQ(k));
const cube = (k) => absQ(k).mul(absQ(k)).mul(absQ(k));
/** The positive rational r with r × r = Q, searched over small fractions (the bank's ratios are short decimals). */
const root = (Q) => {
  for (let d = 1; d <= 100; d += 1)
    for (let n = 1; n <= 100 * d; n += 1) {
      const r = q(n).div(d);
      const s = String(r.mul(r));
      if (s === String(Q)) return r;
      if (Number(n) / d > 1000) break;
    }
  throw new Error(`oracle: no ratio whose square is ${Q}`);
};

export const ORACLE = oracleOf('effet-d-une-homothetie', {
  // A′B′ = |k| × AB and B′C′ = |k| × BC (the two lengths in the order they are written)
  'Des longueurs multipliées': ({ text }) => {
    const k = absQ(ratio(text));
    const [a, b] = cm(text);
    return [out(k.mul(a)), out(k.mul(b))];
  },
  // the area is multiplied by k × k
  'Une aire multipliée par le carré du rapport': ({ text }) => {
    const k = ratio(text);
    return [out(sq(k)), out(sq(k).mul(one(cm2(text), 'areas')))];
  },
  // the first side × |k|; the rectangle's area a × b, then × k × k
  'Un rectangle transformé': ({ text }) => {
    const k = ratio(text);
    const [a, b] = cm(text);
    return [out(absQ(k).mul(a)), out(sq(k).mul(a.mul(b)))];
  },
  'Un volume multiplié par le cube du rapport': ({ text }) => {
    const k = ratio(text);
    return [out(cube(k)), out(cube(k).mul(one(cm3(text), 'volumes')))];
  },
  // the pavé a × b × c, then × |k|³
  'Un pavé agrandi ou réduit': ({ text }) => {
    const k = ratio(text);
    const [a, b, c] = cm(text);
    const V = a.mul(b).mul(c);
    return [out(V), out(cube(k).mul(V))];
  },
  'Une réduction': ({ text }) => {
    const k = ratio(text);
    return [out(sq(k).mul(one(cm2(text), 'areas'))), out(cube(k).mul(one(cm3(text), 'volumes')))];
  },
  // k is the positive root of the quotient of the areas; the side of the question × k
  'Retrouver le rapport par les aires': ({ text, asks }) => {
    const [A, A2] = cm2(text);
    const k = root(A2.div(A));
    return [out(k), out(k.mul(one(cm(asks[1]), 'sides')))];
  },
  // the angle is kept; the side × |k|
  'La nature de l’image': ({ text }) => {
    const k = ratio(text);
    return [out(angleOf(text)), out(absQ(k).mul(one(cm(text), 'sides')))];
  },
  // the height × k, the area × k × k, the volume × k × k × k
  'Une maquette': ({ text }) => {
    const k = ratio(text);
    return [
      out(absQ(k).mul(one(cm(text), 'heights'))),
      out(sq(k).mul(one(cm2(text), 'areas'))),
      out(cube(k).mul(one(cm3(text), 'volumes'))),
    ];
  },
  // the angle kept, the area × k × k, the other logo's ratio from its two areas
  'Le logo agrandi': ({ text, asks }) => {
    const k = ratio(text);
    const [B, B2] = cm2(asks[2]);
    return [out(angleOf(text)), out(sq(k).mul(one(cm2(text), 'areas'))), out(root(B2.div(B)))];
  },
});
