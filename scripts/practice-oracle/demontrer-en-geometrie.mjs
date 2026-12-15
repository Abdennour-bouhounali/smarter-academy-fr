// Oracle of the bank « demontrer-en-geometrie » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: a named length is read where the text
// writes « $XY = n$ », an unnamed one before « cm » after a known word (« à … cm du sol », « de … cm »). Rotations keep
// lengths; two perpendiculars give parallels, and Thalès is worked as a PROPORTION in exact rationals (helpers.mjs `q`):
// the small side × (big side ÷ small side of the other pair); Pythagoras' square root is found as a whole number by
// BigInt search, never by a floating sqrt.
import { R, oracleOf, q } from './helpers.mjs';

/** A number written in a formula (« 4{,}2 », « 1\,200 ») → its exact value. */
const ex = (s) => q(String(s).replace(/\\,/g, '').replace('{,}', '.'));
const NUM = '([\\d\\\\,{}.]+)';
/** The length named XY in a text: « $XY = 36$ » (the last letters before « = »). */
const named = (text, name) => {
  const all = [...String(text).matchAll(new RegExp(`\\$${name.replace("'", "\\'")} = ${NUM}\\$`, 'g'))];
  if (all.length !== 1) throw new Error(`oracle: ${all.length} « ${name} », one expected`);
  return ex(all[0][1]);
};
/** Every « $n$ cm » of a text, in order. */
const cms = (text) =>
  [...String(text).matchAll(new RegExp(`\\$${NUM}\\$ cm(?![²³\\p{L}])`, 'gu'))].map((m) => ex(m[1]));
/** The answer the student types: an exact rational written as a decimal. */
const out = (Q) => {
  const [n, d] = String(Q).split('/');
  if (!d) return R(n);
  const v = Number(n) / Number(d);
  const r = Math.round(v * 1e9) / 1e9;
  if (Math.abs(r - v) > 1e-12) throw new Error(`oracle: ${Q} is not a short decimal`);
  return R(String(r));
};
/** The whole number whose square is Q (Pythagoras on this bank's cases), by BigInt bisection. */
const root = (Q) => {
  const s = String(Q);
  if (s.includes('/')) throw new Error(`oracle: ${s} is not a whole square`);
  const N = BigInt(s);
  let [lo, hi] = [0n, N + 1n];
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (mid * mid <= N) lo = mid;
    else hi = mid;
  }
  if (lo * lo !== N) throw new Error(`oracle: ${s} is not a whole square`);
  return q(String(lo));
};
/** Thalès from the vertex: the side `small` of the little triangle, the side `big` of the big one, the other side `other`
 * of the big one → the matching side of the little one (`other × small ÷ big`). */
const thales = (small, big, other) => other.mul(small).div(big);

export const ORACLE = oracleOf('demontrer-en-geometrie', {
  // a rotation keeps the lengths: OA' = OA, A'B' = AB (the angle is not used)
  'Une longueur gardée par une rotation': ({ text }) => [out(named(text, 'OA')), out(named(text, 'AB'))],
  // the quotient RD ÷ RF, then CD by Thalès
  'Deux perpendiculaires, puis Thalès': ({ text }) => {
    const [RD, RF, TF] = ['RD', 'RF', 'TF'].map((n) => named(text, n));
    return [out(RD.div(RF)), out(thales(RD, RF, TF))];
  },
  // the ratio AH ÷ AM, then HK = ratio × ME
  'Un point image par une homothétie': ({ text }) => {
    const [AH, AM, ME] = ['AH', 'AM', 'ME'].map((n) => named(text, n));
    return [out(AH.div(AM)), out(thales(AH, AM, ME))];
  },
  // PC² = PT² + TC²; then PC minus the ceiling's height (the last « $n$ cm » of the statement)
  'Pythagore, puis une rotation': ({ text }) => {
    const [PT, TC] = ['PT', 'TC'].map((n) => named(text, n));
    const PC = root(PT.mul(PT).add(TC.mul(TC)));
    const h = cms(text).at(-1);
    return [out(PC), out(PC.sub(h))];
  },
  // a block at RD, then one at the distance the second question gives
  'Deux cales sous une rampe': ({ text, asks }) => {
    const [TF, RF] = ['TF', 'RF'].map((n) => named(text, n));
    const RD = named(asks[0], 'RD');
    const [RD2] = cms(asks[1]);
    return [out(thales(RD, RF, TF)), out(thales(RD2, RF, TF))];
  },
  // k = OA' ÷ OA, then A'B' = k × AB
  'Le rapport d’abord': ({ text }) => {
    const OA = named(text, 'OA');
    const OA2 = named(text, "OA'");
    const AB = named(text, 'AB');
    return [out(OA2.div(OA)), out(OA2.div(OA).mul(AB))];
  },
  // HK by Thalès; then AH where the room equals the hatch: Thalès backwards
  'La trappe sous la pente': ({ text }) => {
    const [ME, AM, AH] = ['ME', 'AM', 'AH'].map((n) => named(text, n));
    const [L] = cms(text);
    return [out(thales(AH, AM, ME)), out(thales(L, ME, AM))];
  },
  // the wall's height by Thalès; then the wall's height minus (hinge + plateau)
  'Le bureau contre le muret': ({ text }) => {
    const [ME, AM, AP] = ['ME', 'AM', 'AP'].map((n) => named(text, n));
    const [h, L] = cms(text);
    const room = thales(AP, AM, ME);
    return [out(room), out(room.sub(h.add(L)))];
  },
  // CD by Thalès; RT by Pythagoras; RC by Thalès on the hypotenuse
  'La rampe de la camionnette': ({ text }) => {
    const [TF, RF, RD] = ['TF', 'RF', 'RD'].map((n) => named(text, n));
    const RT = root(RF.mul(RF).add(TF.mul(TF)));
    return [out(thales(RD, RF, TF)), out(RT), out(thales(RD, RF, RT))];
  },
  // HK by Thalès; the room left over the hatch; the least AH by Thalès backwards
  'La trappe du grenier': ({ text }) => {
    const [ME, AM, AH] = ['ME', 'AM', 'AH'].map((n) => named(text, n));
    const [L] = cms(text);
    const HK = thales(AH, AM, ME);
    return [out(HK), out(HK.sub(L)), out(thales(L, ME, AM))];
  },
});
