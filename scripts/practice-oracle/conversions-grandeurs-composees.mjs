// Oracle of the bank « conversions-grandeurs-composees » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from what the sheet's text says, never from its key: the measures are read
// from the statement WITH their units, a conversion's factor comes from this file's own tables (the seconds of a
// duration, the power of ten of a length unit against the metre, the number of directions of an area or a volume), and
// the unit asked for is read in the question.
import { R, oracleOf } from './helpers.mjs';

const SECONDS = { s: 1, min: 60, h: 3600 };
/** A length unit's power of ten against the metre. */
const TEN = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
const num = (s) => Number(s.replace(/\\,/g, '').replace('{,}', '.'));
const GAP = '[\\s\\u00a0\\u202f]';
const UNIT = '([A-Za-z]+[²³]?(?:/[a-z]+)?)';
/** Every measure a text gives: a number in a formula, a space, a unit — in the order of the text. */
const measures = (text) =>
  [...text.matchAll(new RegExp(`\\$(\\d[\\d\\\\,{}]*)\\$${GAP}${UNIT}`, 'g'))].map((m) => ({
    v: num(m[1]),
    u: m[2],
  }));
const only = (list, what) => {
  if (list.length !== 1) throw new Error(`oracle: ${list.length} ${what}, one expected`);
  return list[0];
};
const withUnit = (text, unit) =>
  only(
    measures(text).filter((x) => x.u === unit),
    `measures in ${unit}`,
  ).v;
/** A number a float computation gives, freed from its dust, as the student types it. */
const N = (v) => R(String(Math.round(v * 1e6) / 1e6));
/** The unit a question asks for: its last « en L/min ». */
const asked = (ask) => {
  const found = [...ask.matchAll(new RegExp(`en${GAP}${UNIT}${GAP}*[.,]`, 'g'))];
  if (!found.length) throw new Error(`oracle: no unit asked in « ${ask} »`);
  return found[found.length - 1][1];
};
/** The code a question gives to an operation: « $1$ pour « multiplier par … » ». */
const codeOf = (ask, word) =>
  R(
    only(
      [...ask.matchAll(/\$(\d)\$ pour «[\s  ]*([a-zé]+)/g)].filter((m) => m[2] === word),
      `codes for ${word}`,
    )[1],
  );
/** An area or volume unit: its length unit and its number of directions; the litre is the cubic decimetre. */
const shape = (u) => {
  if (u === 'L') return { side: 'dm', dim: 3 };
  const dim = u.endsWith('²') ? 2 : u.endsWith('³') ? 3 : 0;
  const side = u.slice(0, -1);
  if (!dim || !(side in TEN)) throw new Error(`oracle: « ${u} » is no unit of area or volume`);
  return { side, dim };
};
/** The exponent n of « 1 big = 10^n small ». */
const exponent = (big, small) => {
  const B = shape(big);
  const S = shape(small);
  if (B.dim !== S.dim) throw new Error(`oracle: ${big} and ${small} do not measure the same thing`);
  return (TEN[B.side] - TEN[S.side]) * B.dim;
};
const LITRES = 10 ** exponent('m³', 'L');
const MINUTES = SECONDS.h / SECONDS.min;

export const ORACLE = oracleOf('conversions-grandeurs-composees', {
  'Des km/h aux m/s': ({ text }) => {
    const v = withUnit(text, 'km/h');
    return [N(v * 1000), N((v * 1000) / SECONDS.h)];
  },
  'D’un débit à l’autre': ({ text, asks }) => {
    const { v, u } = only(measures(text), 'measures');
    const [volume, from] = u.split('/');
    const [volume2, to] = asked(asks[1]).split('/');
    if (volume !== volume2) throw new Error(`oracle: ${volume} becomes ${volume2}`);
    const ratio = SECONDS[to] / SECONDS[from];
    return [codeOf(asks[0], ratio > 1 ? 'multiplier' : 'diviser'), N(v * ratio)];
  },
  'Des m/s aux km/h': ({ text }) => {
    const v = withUnit(text, 'm/s');
    return [N(v * SECONDS.h), N((v * SECONDS.h) / 1000)];
  },
  'Des m³/h aux L/min': ({ text }) => {
    const litres = withUnit(text, 'm³/h') * LITRES;
    return [N(litres), N(litres / MINUTES)];
  },
  'Une puissance de 10': ({ text, asks }) => {
    const { v, u } = only(measures(text), 'measures');
    const n = exponent(u, asked(asks[1]));
    return [R(String(n)), N(v * 10 ** n)];
  },
  'Vers une unité plus grande': ({ text, asks }) => {
    const { v, u } = only(measures(text), 'measures');
    const n = exponent(asked(asks[1]), u);
    return [codeOf(asks[0], n > 0 ? 'diviser' : 'multiplier'), N(v / 10 ** n)];
  },
  'Comparer deux vitesses': ({ text }) => {
    const all = measures(text);
    if (all.length !== 2 || all[0].u !== 'm/s' || all[1].u !== 'km/h') throw new Error(`oracle: « ${text} »`);
    const first = (all[0].v * SECONDS.h) / 1000;
    const second = all[1].v;
    if (first === second) throw new Error('oracle: two equal speeds');
    // the first one named has the code 1
    return [N(first), R(first > second ? '1' : '2'), N(Math.abs(first - second))];
  },
  'Remplir une citerne': ({ text }) => {
    const litres = withUnit(text, 'm³') * LITRES;
    const flow = withUnit(text, 'L/min');
    return [N(litres), N(litres / flow), N((flow * MINUTES) / LITRES)];
  },
  'Une fuite d’eau': ({ text }) => {
    const hour = withUnit(text, 'cm³') * SECONDS.h;
    const litres = hour / 10 ** exponent('L', 'cm³');
    return [N(hour), N(litres), N(litres * 24)];
  },
  'Paver une terrasse': ({ text }) => {
    const all = measures(text);
    const [long, wide] = all.filter((x) => x.u === 'm').map((x) => x.v);
    const side = only(
      all.filter((x) => x.u === 'cm'),
      'sides',
    ).v;
    if (long === undefined || wide === undefined) throw new Error(`oracle: « ${text} »`);
    return [N(long * wide), N(side * side), N((long * wide * 10 ** exponent('m²', 'cm²')) / (side * side))];
  },
});
