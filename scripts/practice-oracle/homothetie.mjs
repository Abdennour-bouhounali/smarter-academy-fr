// Oracle of the bank « homothetie » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the ratio is read after « rapport »,
// the lengths after their names (« $OA = 4{,}2$ cm »), the side from the words of the statement (« de l’autre côté »,
// « de part et d’autre », « du même côté »), the coordinates from « $A(x ; y)$ ». The products and quotients are
// worked in EXACT rationals (helpers.mjs `q`), never in floats.
import { R, oracleOf, q } from './helpers.mjs';

/** A number written in a formula (« 4{,}2 », « -1{,}5 », « 1\,200 ») → its exact decimal string. */
const dec = (s) => s.replace(/\\,/g, '').replace('{,}', '.').replace('−', '-');
const ex = (s) => q(dec(s));
/** The answer the student types: an exact rational written as a decimal (the bank's answers are decimals). */
const out = (Q) => {
  const [n, d] = String(Q).split('/');
  if (!d) return R(n);
  const v = Number(n) / Number(d);
  const r = Math.round(v * 1e6) / 1e6;
  if (Math.abs(r - v) > 1e-12) throw new Error(`oracle: ${Q} is not a short decimal`);
  return R(String(r));
};
const one = (list, what) => {
  if (list.length !== 1) throw new Error(`oracle: ${list.length} ${what}, one expected`);
  return list[0];
};
/** The ratio « rapport $k$ » of a text. */
const ratioIn = (text) => ex(one([...text.matchAll(/rapport \$(-?[\d\\,{}]+)\$/g)], 'ratios')[1]);
/** A named length « $XY = 4{,}2$ cm » (XY may carry primes). */
const len = (text, name) => {
  return ex(one([...text.matchAll(new RegExp(`\\$${name} = (-?[\\d\\\\,{}]+)\\$`, 'g'))], `lengths ${name}`)[1]);
};
/** Every « $<number>$ cm » of a text, in order. */
const cms = (text) => [...text.matchAll(/\$(-?[\d\\,{}]+)\$ cm/g)].map((m) => ex(m[1]));
const absQ = (Q) => (String(Q).startsWith('-') ? Q.neg() : Q);
/** The side of the image, from the words: +1 the same side, −1 the other side. */
const sideOf = (text) => {
  const other = /de l’autre côté de \$O\$|de part et d’autre de \$O\$/.test(text);
  const same = /du même côté/.test(text);
  if (other === same) throw new Error(`oracle: no single side in « ${text} »`);
  return other ? -1 : 1;
};
/** « $A(x \,;\, y)$ » → [x, y] exact. */
const pointIn = (text, name) => {
  const m = one(
    [...text.matchAll(new RegExp(`\\$${name}\\((-?[\\d\\\\,{}]+) \\\\,;\\\\, (-?[\\d\\\\,{}]+)\\)\\$`, 'g'))],
    `points ${name}`,
  );
  return [ex(m[1]), ex(m[2])];
};
/** 1 when the ratio enlarges, 2 when it reduces (a positive ratio). */
const natureOf = (k) => (k.n > k.d ? 1 : 2);

export const ORACLE = oracleOf('homothetie', {
  // OA′ = k × OA and A′B′ = k × AB
  'Une image par un rapport positif': ({ text }) => {
    const k = ratioIn(text);
    return [out(k.mul(len(text, 'OA'))), out(k.mul(len(text, 'AB')))];
  },
  // k > 1 enlarges; the image of the side is k times it
  'Agrandissement ou réduction': ({ text }) => {
    const k = ratioIn(text);
    return [R(String(natureOf(k))), out(k.mul(one(cms(text), 'sides')))];
  },
  // the sign of k says the side; OM′ = |k| × OM
  'Le côté de l’image': ({ text }) => {
    const k = ratioIn(text);
    return [R(String(k).startsWith('-') ? '2' : '1'), out(absQ(k).mul(len(text, 'OM')))];
  },
  'L’image d’un triangle': ({ text }) => {
    const k = absQ(ratioIn(text));
    return [out(k.mul(len(text, 'AB'))), out(k.mul(len(text, 'BC')))];
  },
  // k = ± OA′ / OA, the sign from the side; A′B′ = |k| × AB (AB is given in the question)
  'Le rapport par deux distances': ({ text, asks }) => {
    const v = len(text, "OA'").div(len(text, 'OA'));
    const k = sideOf(text) < 0 ? v.neg() : v;
    return [out(k), out(v.mul(one(cms(asks[1]), 'lengths in the question')))];
  },
  // k = A′B′ / AB (the two « $…$ cm » of the statement, in that order: [AB] then [A′B′]); OA′ = k × OA
  'Le rapport par deux longueurs': ({ text, asks }) => {
    const [ab, ab2] = cms(text);
    const k = ab2.div(ab);
    return [out(k), out(k.mul(len(asks[1], 'OA')))];
  },
  'Des triangles emboîtés': ({ text }) => {
    if (sideOf(text) < 0) throw new Error('oracle: nested triangles on both sides');
    const k = len(text, "OA'").div(len(text, 'OA'));
    return [out(k), out(k.mul(len(text, 'AB')))];
  },
  // the papillon: the image on the other side, k < 0; AB = A′B′ ÷ |k|
  'Le papillon': ({ text }) => {
    if (sideOf(text) > 0) throw new Error('oracle: a papillon on one side');
    const v = len(text, "OA'").div(len(text, 'OA'));
    return [out(v.neg()), out(len(text, "A'B'").div(v))];
  },
  // the ratio from the two lengths of the statement, then two lengths of the questions multiplied by it
  'Le dessin agrandi': ({ text, asks }) => {
    const [a, b] = cms(text);
    const k = b.div(a);
    return [out(k), out(k.mul(one(cms(asks[1]), 'lengths'))), out(k.mul(one(cms(asks[2]), 'distances')))];
  },
  // centre at the origin: each coordinate times k; the other ratio from B and B′
  'Dans un repère': ({ text, asks }) => {
    const k = ratioIn(text);
    const [x, y] = pointIn(text, 'A');
    const [u, v] = pointIn(asks[2], 'B');
    const [u2, v2] = pointIn(asks[2], "B'");
    const k2 = u2.div(u);
    if (String(v2.div(v)) !== String(k2)) throw new Error('oracle: B′ is not an image of B by a homothety of centre O');
    return [out(k.mul(x)), out(k.mul(y)), out(k2)];
  },
});
