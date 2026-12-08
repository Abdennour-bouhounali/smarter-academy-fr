// Oracle of the bank « grandeurs-composees » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the measures are read from the
// statement WITH their units, a quotient's direction is decided by the kind of each unit (a duration divides, a mass
// is divided by a volume), an operation by the unit the other measure shares with the compound one, and the unit of a
// calculation is worked here as a fraction of units, with this file's own little algebra.
import { R, oracleOf } from './helpers.mjs';

const TIME = ['s', 'min', 'h'];
const MASS = ['g', 'kg'];
const VOLUME = ['L', 'cm³', 'dm³', 'm³'];
const LENGTH = ['m', 'km', 'cm', 'dm'];
const SIMPLE = [...TIME, ...MASS, ...VOLUME, ...LENGTH];
const COMPOUND = ['km/h', 'm/s', 'm/min', 'cm/min', 'L/min', 'L/h', 'L/s', 'g/cm³', 'g/L', 'kg/L'];
const UNITS = new Set([...SIMPLE, ...COMPOUND]);
const num = (s) => Number(s.replace(/\\,/g, '').replace('{,}', '.'));
/** Every measure a text gives: a number in a formula, a space, a unit this bank uses — in the order of the text. */
const measures = (text) =>
  [...text.matchAll(/\$(\d[\d\\,{}]*)\$[   ]([A-Za-z³²/]+)/g)]
    .map((m) => ({ v: num(m[1]), u: m[2] }))
    .filter((x) => UNITS.has(x.u));
const only = (list, what) => {
  if (list.length !== 1) throw new Error(`oracle: ${list.length} ${what}, one expected`);
  return list[0];
};
/** A number a float computation gives, freed from its dust, as the student types it. */
const N = (v) => R(String(Math.round(v * 1e6) / 1e6));

// —— units worked as fractions ——
const parse = (u) => {
  const [top, bottom] = u.split('/');
  return { top: top ? [top] : [], bottom: bottom ? [bottom] : [] };
};
const times = (a, b) => {
  const top = [...a.top, ...b.top];
  const bottom = [...a.bottom, ...b.bottom];
  for (const u of [...top]) {
    const at = bottom.indexOf(u);
    if (at < 0) continue;
    bottom.splice(at, 1);
    top.splice(top.indexOf(u), 1);
  }
  return { top, bottom };
};
const over = (a, b) => times(a, { top: b.bottom, bottom: b.top });
/** A side of a unit: each name once, « ² » when it is there twice. */
const side = (names) =>
  [...new Set(names)]
    .map((u) => {
      const count = names.filter((x) => x === u).length;
      if (count > 2) throw new Error(`oracle: ${u} three times`);
      return count === 2 ? `${u}²` : u;
    })
    .join('·');
const write = ({ top, bottom }) => (bottom.length ? `${side(top) || '1'}/${side(bottom)}` : side(top));
const unitOf = (a, op, b) => write(op === '×' ? times(parse(a), parse(b)) : over(parse(a), parse(b)));
const opOf = (text) => {
  const mul = text.includes('\\times');
  const div = text.includes('\\div');
  if (mul === div) throw new Error(`oracle: no single operation in « ${text} »`);
  return mul ? '×' : '÷';
};
/** The code a question gives to a unit: « $2$ pour « L/min » ». */
const codeOf = (ask, unit) => {
  const found = [...ask.matchAll(/\$(\d)\$ pour «[\s  ]*([^»]*?)[\s  ]*»/g)].filter(
    (m) => m[2] === unit,
  );
  return R(only(found, `codes for « ${unit} » in « ${ask} »`)[1]);
};

/** Two measures: a duration divides the other one; without a duration, a mass is divided by a volume. */
const quotient = ({ text, asks }) => {
  const all = measures(text);
  if (all.length !== 2) throw new Error(`oracle: ${all.length} measures in « ${text} »`);
  let bottom = all.find((x) => TIME.includes(x.u));
  let top = all.find((x) => x !== bottom);
  if (!bottom) {
    top = only(all.filter((x) => MASS.includes(x.u)), 'masses');
    bottom = only(all.filter((x) => VOLUME.includes(x.u)), 'volumes');
  }
  return [codeOf(asks[0], `${top.u}/${bottom.u}`), N(top.v / bottom.v)];
};
/** What the word after « Pour calculer » is measured in. */
const SOUGHT = { durée: TIME, distance: LENGTH, volume: VOLUME, masse: MASS };

export const ORACLE = oracleOf('grandeurs-composees', {
  'Une vitesse moyenne': quotient,
  'Un débit, une masse volumique': quotient,
  // the compound quantity of the statement, multiplied by the measure each question gives in its denominator's unit
  'Une distance, un volume, une masse': ({ text, asks }) => {
    const rate = only(measures(text), 'measures in the statement');
    return asks.map((ask) => {
      const known = only(measures(ask), 'measures in the question');
      if (known.u !== rate.u.split('/')[1]) throw new Error(`oracle: ${known.u} is not under ${rate.u}`);
      return N(rate.v * known.v);
    });
  },
  // a calculation with its units: the unit worked as a fraction, then the numbers
  'L’unité d’un calcul': ({ text, asks }) => {
    const [x, y] = measures(text);
    const op = opOf(text);
    return [codeOf(asks[0], unitOf(x.u, op, y.u)), N(op === '×' ? x.v * y.v : x.v / y.v)];
  },
  // the other measure is in the unit under the bar: a product; in the unit above it: a quotient
  'Multiplier ou diviser': ({ text }) => {
    const all = measures(text);
    const rate = only(all.filter((x) => x.u.includes('/')), 'compound quantities');
    const known = only(all.filter((x) => !x.u.includes('/')), 'simple measures');
    const [top, bottom] = rate.u.split('/');
    if (known.u === bottom) return [R('1'), N(rate.v * known.v)];
    if (known.u === top) return [R('2'), N(known.v / rate.v)];
    throw new Error(`oracle: ${known.u} is not in ${rate.u}`);
  },
  // the calculation written after « écrit »: its unit, and whether it measures what the sentence seeks
  'Un calcul à contrôler': ({ text, asks }) => {
    const written = text.slice(text.indexOf('écrit'));
    const [x, y] = measures(written);
    const unit = unitOf(x.u, opOf(written), y.u);
    const word = text.slice(text.indexOf('Pour calculer')).match(/durée|distance|volume|masse/);
    if (!word) throw new Error(`oracle: nothing sought in « ${text} »`);
    return [codeOf(asks[0], unit), R(SOUGHT[word[0]].includes(unit) ? '1' : '2')];
  },
  // two parts, each with its hours and its speed: the first distance, the whole, the whole divided by all the hours
  'Un trajet en deux parties': ({ text }) => {
    const all = measures(text);
    const hours = all.filter((x) => x.u === 'h');
    const speeds = all.filter((x) => x.u === 'km/h');
    if (hours.length !== 2 || speeds.length !== 2) throw new Error(`oracle: not two parts in « ${text} »`);
    const first = hours[0].v * speeds[0].v;
    const total = first + hours[1].v * speeds[1].v;
    return [N(first), N(total), N(total / (hours[0].v + hours[1].v))];
  },
  // three lengths in dm: litres; divided by the tap's litres per minute
  'Remplir un récipient': ({ text }) => {
    const all = measures(text);
    const sides = all.filter((x) => x.u === 'dm');
    if (sides.length !== 3) throw new Error(`oracle: ${sides.length} lengths in « ${text} »`);
    const litres = sides.reduce((p, x) => p * x.v, 1);
    return [N(litres), N(litres / only(all.filter((x) => x.u === 'L/min'), 'flows').v)];
  },
  // three lengths in cm and a mass: grams per cm³; then a volume gives a mass, a mass gives a volume
  'La matière d’un objet': ({ text, asks }) => {
    const all = measures(text);
    const sides = all.filter((x) => x.u === 'cm');
    if (sides.length !== 3) throw new Error(`oracle: ${sides.length} lengths in « ${text} »`);
    const rho = only(all.filter((x) => x.u === 'g'), 'masses').v / sides.reduce((p, x) => p * x.v, 1);
    const piece = only(measures(asks[1]).filter((x) => x.u === 'cm³'), 'volumes in question 2');
    const third = only(measures(asks[2]).filter((x) => x.u === 'g'), 'masses in question 3');
    return [N(rho), N(rho * piece.v), N(third.v / rho)];
  },
  // two readings of a meter and the minutes between them; then the litres asked; then litres times litres per minute
  'Le compteur d’eau': ({ text, asks }) => {
    const all = measures(text);
    const [before, after] = all.filter((x) => x.u === 'L');
    const flow = (after.v - before.v) / only(all.filter((x) => x.u === 'min'), 'durations').v;
    const target = only(measures(asks[1]).filter((x) => x.u === 'L'), 'volumes in question 2');
    const said = [...asks[2].matchAll(/, en ([A-Za-z³²/]+)/g)].map((m) => m[1]);
    if (said.length !== 2 || !/multiplier/.test(asks[2])) throw new Error(`oracle: no product in « ${asks[2]} »`);
    return [N(flow), N(target.v / flow), codeOf(asks[2], unitOf(said[0], '×', said[1]))];
  },
});
