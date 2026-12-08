/**
 * « L’ATELIER DES CONVERSIONS » — the mathematics and the words of the workbench's tool `convert-atelier`
 * (`tools/ConvertAtelier.jsx`), the atelier of the lesson on the conversions of compound quantities, of areas and of
 * volumes. PURE: no React, no DOM.
 *
 * Three views. A RATE (a speed, a flow) is a measure during ONE duration: said in another unit, its upper measure is
 * converted, then its duration. An AREA is a square whose side counts 10^p smaller units: the square holds 10^p rows
 * of 10^p small squares. A VOLUME is a cube: 10^p layers of 10^p rows of 10^p small cubes.
 */
export const NB = '\u00a0';
export const NN = '\u202f';
const grouped = (s, gap) => s.replace(/\B(?=(\d{3})+(?!\d))/g, gap);
/**
 * A number as it is written: exact when six decimals say it, rounded otherwise (two decimals from 10, three from 0,1,
 * six under). `s` is the plain decimal string.
 */
export function shown(v) {
  const clean = Number(v.toPrecision(12));
  const fixed = clean.toFixed(9).replace(/\.?0+$/, '');
  if ((fixed.split('.')[1] ?? '').length <= 6) return { s: fixed, exact: true };
  const digits = Math.abs(clean) >= 10 ? 2 : Math.abs(clean) >= 0.1 ? 3 : 6;
  return { s: clean.toFixed(digits).replace(/\.?0+$/, ''), exact: false };
}
const write = (v, gap, comma) => {
  const [whole, frac] = shown(v).s.split('.');
  return frac ? `${grouped(whole, gap)}${comma}${frac}` : grouped(whole, gap);
};
/** A number in French text (comma, thousands set apart) and in a formula. */
export const numText = (v) => write(v, NN, ',');
export const numTex = (v) => write(v, '\\,', '{,}');
/** « = » when the number is written whole, « ≈ » when it is rounded. */
export const eqTex = (v) => (shown(v).exact ? '=' : '\\approx');
export const french = (s) => s.replace(/ :/g, `${NB}:`).replace(/ ([;?!])/g, `${NN}$1`);
const T = (u) => `\\text{${NB}${u}}`;
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;

// —— a rate: a measure during one duration ——
/** The seconds of a duration, the metres of a length, the litres of a volume. */
const SECONDS = { s: 1, min: 60, h: 3600 };
const SIZE = { km: 1000, m: 1, cm: 0.01, 'm³': 1000, L: 1, 'cm³': 0.001 };
export const RATES = {
  speed: { name: 'Une vitesse', top: 'la distance', units: ['km/h', 'm/s', 'm/min', 'km/min', 'cm/s'] },
  flow: { name: 'Un débit', top: 'le volume', units: ['m³/h', 'L/h', 'L/min', 'L/s', 'cm³/s'] },
};
/** Which kind of rate a unit says. */
export const kindOf = (unit) => (RATES.speed.units.includes(unit) ? 'speed' : 'flow');
const cleanOf = (v) => Number(v.toPrecision(12));
/**
 * `v` in the unit `from` said in the unit `to` (both « a/b »). `k` multiplies the upper measure, `f` is how many of
 * the shorter duration the longer one counts; `den` is the old duration counted in the new one when it is shorter;
 * `long`/`short` are the two durations, `perLong`/`perShort` the upper measure during each — in the NEW upper unit.
 */
export function rateOf(v, from, to) {
  const [uA, uB] = from.split('/');
  const [toA, toB] = to.split('/');
  const k = cleanOf(SIZE[uA] / SIZE[toA]);
  const upper = cleanOf(v * k);
  const shorter = SECONDS[toB] < SECONDS[uB];
  const longer = SECONDS[toB] > SECONDS[uB];
  const f = shorter ? SECONDS[uB] / SECONDS[toB] : SECONDS[toB] / SECONDS[uB];
  const out = cleanOf(shorter ? upper / f : upper * f);
  return {
    uA,
    uB,
    toA,
    toB,
    k,
    upper,
    f,
    time: shorter ? 'shorter' : longer ? 'longer' : 'same',
    out,
    den: shorter ? f : 1,
    long: shorter ? uB : toB,
    short: shorter ? toB : uB,
    perLong: shorter ? upper : out,
    perShort: shorter ? out : upper,
  };
}
/** The line on top: the rate as a fraction of two measures, each converted, then the quotient. */
export function rateTex(v, from, to) {
  const R = rateOf(v, from, to);
  const start = `${numTex(v)}${T(from)}`;
  const end = `${eqTex(R.out)} ${numTex(R.out)}${T(to)}`;
  if (R.time === 'longer')
    return `${start} = ${frac(`${numTex(R.upper)}${T(R.toA)}`, `1${T(R.uB)}`)} = ${frac(`${numTex(R.upper)} \\times ${R.f}${T(R.toA)}`, `${R.f}${T(R.uB)}`)} ${end}`;
  return `${start} = ${frac(`${numTex(v)}${T(R.uA)}`, `1${T(R.uB)}`)} = ${frac(`${numTex(R.upper)}${T(R.toA)}`, `${numTex(R.den)}${T(R.toB)}`)} ${end}`;
}
/** The three rows under the stage: the upper measure, the duration, the calculation. */
export function rateRows(v, from, to) {
  const R = rateOf(v, from, to);
  return {
    top: R.k === 1 ? `${numTex(v)}${T(R.uA)}` : `${numTex(v)}${T(R.uA)} = ${numTex(R.upper)}${T(R.toA)}`,
    bottom: R.time === 'same' ? `1${T(R.uB)}` : `1${T(R.long)} = ${numTex(R.f)}${T(R.short)}`,
    calc:
      R.time === 'same'
        ? `${numTex(R.upper)}`
        : `${numTex(R.upper)} ${R.time === 'shorter' ? '\\div' : '\\times'} ${numTex(R.f)} ${eqTex(R.out)} ${numTex(R.out)}`,
  };
}
export function rateWords(v, from, to) {
  const R = rateOf(v, from, to);
  if (from === to) return french('Les deux unités sont les mêmes : rien ne change.');
  const time = {
    shorter: `en 1${NB}${R.toB}, il passe ${numText(R.f)} fois moins qu’en 1${NB}${R.uB} : je divise`,
    longer: `en 1${NB}${R.toB}, il passe ${numText(R.f)} fois plus qu’en 1${NB}${R.uB} : je multiplie`,
    same: 'la durée ne change pas',
  }[R.time];
  const line = `${R.k === 1 ? '' : `Je convertis d’abord ${RATES[kindOf(from)].top} ; puis, `}${time}.`;
  return french(line[0].toUpperCase() + line.slice(1));
}
/** The step of a value's stepper: 1 under 20, 2 under 100, 10 from there. */
export const stepOf = (v) => (v >= 100 ? 10 : v >= 20 ? 2 : 1);

// —— an area, a volume: a side counted two or three times ——
/** A length unit's power of ten against the metre. */
const TEN = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
/** The pairs of length units he may choose: [the big one, the small one]. */
export const PAIRS = [
  ['m', 'dm'],
  ['m', 'cm'],
  ['dm', 'cm'],
  ['cm', 'mm'],
  ['m', 'mm'],
  ['km', 'm'],
];
/** The pairs a view offers: a volume stops at 10^6 (a billion small cubes is no number to read). */
export const pairsOf = (view) => PAIRS.map((_, i) => i).filter((i) => view === 'area' || i < 4);
export const SHAPES = {
  area: { dim: 2, sup: '²', the: 'le carré', side: 'Un côté', piece: 'carrés' },
  volume: { dim: 3, sup: '³', the: 'le cube', side: 'Une arête', piece: 'cubes' },
};
const ten = (n) => (n === 1 ? '10' : `10^{${n}}`);
/**
 * A measure `v` between the two units of a pair, `dir` 'down' (from the big unit to the small one) or 'up'. `p` is
 * the exponent of the side, `n` the one of the measure; `per` how many small units a side counts.
 */
export function shapeOf(view, pair, v, dir) {
  const { dim, sup } = SHAPES[view];
  const [big, small] = PAIRS[pair];
  const p = TEN[big] - TEN[small];
  const n = p * dim;
  return {
    dim,
    big,
    small,
    bigU: `${big}${sup}`,
    smallU: `${small}${sup}`,
    litre: dim === 3 && small === 'dm',
    p,
    n,
    per: 10 ** p,
    out: cleanOf(dir === 'down' ? v * 10 ** n : v / 10 ** n),
  };
}
/** The value a direction starts from, the step and the end of its stepper. */
export function shapeStart(view, pair, dir) {
  const { n } = shapeOf(view, pair, 1, dir);
  return dir === 'down' ? { v: 3, step: 1, max: 60 } : { v: 25 * 10 ** (n - 2), step: 10 ** (n - 2), max: 10 ** n };
}
/** The line on top: the measure, the power of ten, the result. */
export function shapeTex(view, pair, v, dir) {
  const S = shapeOf(view, pair, v, dir);
  return dir === 'down'
    ? `${numTex(v)}${T(S.bigU)} = ${numTex(v)} \\times ${ten(S.n)}${T(S.smallU)} = ${numTex(S.out)}${T(S.smallU)}`
    : `${numTex(v)}${T(S.smallU)} = ${numTex(v)} \\div ${ten(S.n)}${T(S.bigU)} = ${numTex(S.out)}${T(S.bigU)}`;
}
/** The two rows beside the shape: the side, then the unit of area or of volume. */
export function shapeRows(view, pair) {
  const S = shapeOf(view, pair, 1, 'down');
  return {
    side: `1${T(S.big)} = ${ten(S.p)}${T(S.small)}`,
    unit: `1${T(S.bigU)} = ${Array.from({ length: S.dim }, () => ten(S.p)).join(' \\times ')} = ${ten(S.n)}${T(S.smallU)}`,
  };
}
export function shapeWords(view, pair, dir) {
  const S = shapeOf(view, pair, 1, dir);
  const W = SHAPES[view];
  const per = numText(S.per);
  const count =
    view === 'area'
      ? `${per} rangées de ${per} ${W.piece} de 1${NB}${S.smallU}`
      : `${per} couches de ${per} rangées de ${per} ${W.piece} de 1${NB}${S.smallU}`;
  const litre = S.litre ? ` Et 1${NB}dm³, c’est 1${NB}L.` : '';
  return french(
    dir === 'down'
      ? `${W.side} de 1${NB}${S.big} mesure ${per}${NB}${S.small} : ${W.the} compte ${count}.${litre}`
      : `Vers une unité plus grande, il en faut moins : le nombre est divisé.${litre}`,
  );
}

const rate = (id, icon, name, line, v, from, to) => ({ id, icon, name, line, view: 'rate', v, from, to });
const shape = (id, icon, name, line, view, pair, v, dir) => ({ id, icon, name, line, view, pair, v, dir });
export const SITUATIONS = [
  rate('free', '✏️', 'À moi', 'Ta grandeur, tes unités.', 90, 'km/h', 'm/s'),
  rate('car', '🚗', 'La voiture', `72${NB}km/h, en m/s.`, 72, 'km/h', 'm/s'),
  rate('cheetah', '🐆', 'Le guépard', `30${NB}m/s, en km/h.`, 30, 'm/s', 'km/h'),
  rate('ant', '🐜', 'La fourmi', `4${NB}cm/s, en m/min.`, 4, 'cm/s', 'm/min'),
  rate('tap', '🚰', 'Le robinet', `12${NB}L/min, en L/h.`, 12, 'L/min', 'L/h'),
  rate('pump', '🌊', 'La pompe', `6${NB}m³/h, en L/min.`, 6, 'm³/h', 'L/min'),
  rate('leak', '💧', 'La fuite', `2${NB}cm³/s, en L/h.`, 2, 'cm³/s', 'L/h'),
  shape('cloth', '🧺', 'La nappe', `2${NB}m², en cm².`, 'area', 1, 2, 'down'),
  shape('stamp', '✉️', 'Le timbre', `6${NB}cm², en mm².`, 'area', 3, 6, 'down'),
  shape('sheet', '📄', 'La feuille', `600${NB}cm², en m².`, 'area', 1, 600, 'up'),
  shape('tank', '🐟', 'L’aquarium', `3${NB}m³, en dm³.`, 'volume', 0, 3, 'down'),
  shape('box', '📦', 'Le carton', `45${NN}000${NB}cm³, en m³.`, 'volume', 1, 45000, 'up'),
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
