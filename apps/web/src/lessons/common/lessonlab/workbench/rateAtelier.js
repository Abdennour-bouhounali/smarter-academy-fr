/**
 * « L’ATELIER DES GRANDEURS COMPOSÉES » — the mathematics and the words of the workbench's tool `rate-atelier`
 * (`tools/RateAtelier.jsx`), the atelier of the lesson on speed, flow and mass per volume. PURE: no React, no DOM.
 *
 * ONE real situation gives TWO measures: `a` in the unit `uA` (a distance, a volume, a mass) and `b` in the unit `uB`
 * (a duration, a volume). Their quotient is the compound quantity, in `uA/uB`. Three views read it: the quotient (and
 * the two measures multiplied together: it does not move), a forecast (a measure found from the quantity: a product
 * when the lower measure is known, a quotient when the upper one is), and the units of that calculation, worked as
 * fractions.
 */
export const NB = ' ';
export const NN = ' ';
export const round = (v, digits = 2) => Math.round(v * 10 ** digits) / 10 ** digits;
const grouped = (s, gap) => s.replace(/\B(?=(\d{3})+(?!\d))/g, gap);
/** A number in French text (comma) and in a formula; thousands set apart; two decimals at most by default. */
export const numText = (v, digits = 2) => {
  const [whole, frac] = String(round(v, digits)).split('.');
  return frac ? `${grouped(whole, NN)},${frac}` : grouped(whole, NN);
};
export const numTex = (v, digits = 2) => {
  const [whole, frac] = String(round(v, digits)).split('.');
  return frac ? `${grouped(whole, '\\,')}{,}${frac}` : grouped(whole, '\\,');
};
/** « = » when two decimals say the whole number, « ≈ » otherwise. */
export const eqTex = (v) => (Math.abs(v - round(v)) < 1e-9 ? '=' : '\\approx');
export const french = (s) => s.replace(/ :/g, `${NB}:`).replace(/ ([;?!])/g, `${NN}$1`);

/** The three compound quantities: the letter, the words, the two measures. */
export const KIND = {
  speed: { sym: 'v', the: 'la vitesse', top: 'd', topName: 'la distance', bottom: 't', bottomName: 'la durée' },
  flow: { sym: 'D', the: 'le débit', top: 'V', topName: 'le volume', bottom: 't', bottomName: 'la durée' },
  dens: {
    sym: '\\rho',
    the: 'la masse volumique',
    top: 'm',
    topName: 'la masse',
    bottom: 'V',
    bottomName: 'le volume',
  },
};
/** ONE of a unit, in words. */
export const ONE = {
  s: 'à chaque seconde',
  min: 'à chaque minute',
  h: 'à chaque heure',
  L: 'pour chaque litre',
  'cm³': 'pour chaque centimètre cube',
};

const sit = (id, icon, name, line, kind, a, uA, b, uB, maxA, maxB) => ({
  id,
  icon,
  name,
  line,
  kind,
  a,
  uA,
  b,
  uB,
  maxA,
  maxB,
});
export const SITUATIONS = [
  sit('free', '✏️', 'À moi', 'Tes deux mesures.', 'speed', 90, 'm', 3, 'min', 600, 20),
  sit('bike', '🚴', 'La cycliste', `45${NB}km en 3${NB}h.`, 'speed', 45, 'km', 3, 'h', 200, 10),
  sit('train', '🚄', 'Le train', `600${NB}km en 2${NB}h.`, 'speed', 600, 'km', 2, 'h', 1200, 8),
  sit('snail', '🐌', 'L’escargot', `60${NB}cm en 4${NB}min.`, 'speed', 60, 'cm', 4, 'min', 300, 30),
  sit('lift', '🛗', 'L’ascenseur', `30${NB}m en 20${NB}s.`, 'speed', 30, 'm', 20, 's', 120, 60),
  sit('tap', '🚰', 'Le robinet', `60${NB}L en 5${NB}min.`, 'flow', 60, 'L', 5, 'min', 400, 30),
  sit('spring', '⛲', 'La source', `900${NB}L en 3${NB}h.`, 'flow', 900, 'L', 3, 'h', 6000, 24),
  sit('honey', '🍯', 'Le miel', `2${NN}800${NB}g pour 2${NB}L.`, 'dens', 2800, 'g', 2, 'L', 9000, 6),
  sit('iron', '🔩', 'Le fer', `800${NB}g pour 100${NB}cm³.`, 'dens', 800, 'g', 100, 'cm³', 4000, 500),
  sit('ice', '🧊', 'La glace', `450${NB}g pour 500${NB}cm³.`, 'dens', 450, 'g', 500, 'cm³', 2000, 2000),
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
/** The step of a measure's stepper: a sixtieth of its range, as a round number — never under a half. */
export const stepOf = (max) => {
  const raw = max / 60;
  const scale = 10 ** Math.floor(Math.log10(raw));
  return Math.max(0.5, [1, 2, 5, 10].map((k) => k * scale).find((k) => k >= raw) ?? 10 * scale);
};
export const unitOf = (S) => `${S.uA}/${S.uB}`;
/** The two measures multiplied by `times`, and their quotient. */
export function quotientOf(a, b, times = 1) {
  return { a: a * times, b: b * times, rate: a / b };
}
/** A forecast: the lower measure is known (`times`, a product), or the upper one (`divide`, a quotient). */
export function forecastOf(rate, mode, known) {
  return mode === 'times' ? rate * known : known / rate;
}
/** The measure he sets in a forecast: its unit, its range; and the unit of what is found. */
export function forecastSides(S, mode) {
  return mode === 'times'
    ? { knownUnit: S.uB, max: S.maxB, foundUnit: S.uA }
    : { knownUnit: S.uA, max: S.maxA, foundUnit: S.uB };
}
/** The strip of a forecast: `n` equal cells (the last one may be a part of a cell), 12 drawn at most. */
export function cellsOf(n, most = 12) {
  if (!(n > 0) || n > most) return [];
  const whole = Math.floor(n + 1e-9);
  const rest = n - whole;
  return [...Array.from({ length: whole }, () => 1), ...(rest > 1e-9 ? [rest] : [])];
}

const T = (u) => `\\text{${u}}`;
const frac = (a, b) => `\\dfrac{${a}}{${b}}`;
const cut = (u) => `\\cancel{${T(u)}}`;
/** How many steps the units of a mode are worked in. */
export const stepsOf = (mode) => (mode === 'times' ? 2 : 3);
/** The units of a forecast, worked as fractions: written, (turned over,) simplified. */
export function unitsTex(S, mode, step) {
  const { uA, uB } = S;
  if (mode === 'times')
    return step < 1
      ? `${frac(T(uA), T(uB))} \\times ${T(uB)}`
      : `${frac(T(uA), cut(uB))} \\times ${cut(uB)} = ${T(uA)}`;
  if (step < 1) return `${T(uA)} \\div ${frac(T(uA), T(uB))}`;
  if (step < 2) return `${T(uA)} \\times ${frac(T(uB), T(uA))}`;
  return `${cut(uA)} \\times ${frac(T(uB), cut(uA))} = ${T(uB)}`;
}
/** The line on top of each view. */
export function formulaTex(S, view, { a, b, rate, mode, known, found }) {
  const K = KIND[S.kind];
  const unit = unitOf(S);
  if (view === 'quotient')
    return `${K.sym} = ${frac(K.top, K.bottom)} = ${frac(`${numTex(a)}${T(NB + S.uA)}`, `${numTex(b)}${T(NB + S.uB)}`)} ${eqTex(rate)} ${numTex(rate)}${T(NB + unit)}`;
  return mode === 'times'
    ? `${K.top} = ${K.sym} \\times ${K.bottom} = ${numTex(rate)} \\times ${numTex(known)} ${eqTex(found)} ${numTex(found)}${T(NB + S.uA)}`
    : `${K.bottom} = ${K.top} \\div ${K.sym} = ${numTex(known)} \\div ${numTex(rate)} ${eqTex(found)} ${numTex(found)}${T(NB + S.uB)}`;
}
/** The feminine « e » of a past participle said of a measure's name. */
const e = (name) => (name.startsWith('la ') ? 'e' : '');
/** « la durée est connue », « le volume est connu ». */
export const knownLabel = (name) => `${name} est connu${e(name)}`;
/** A measure's name without its article, as a label: « Distance ». */
export const bareName = (name) => cap(name.replace(/^l[ae] /, ''));
/** The sentence under each view. */
export const viewWords = {
  quotient: (S, rate, times) => {
    const K = KIND[S.kind];
    return french(
      times === 1
        ? `${numText(rate)}${NB}${S.uA} ${ONE[S.uB]} : ${K.the} est ${K.topName} divisé${e(K.topName)} par ${K.bottomName}.`
        : `Les deux mesures sont multipliées par ${times} : leur quotient ne change pas.`,
    );
  },
  forecast: (S, mode) => {
    const K = KIND[S.kind];
    return french(
      mode === 'times'
        ? `${cap(knownLabel(K.bottomName))} : je multiplie, une case ${ONE[S.uB]}.`
        : `${cap(knownLabel(K.topName))} : je divise, pour compter les cases.`,
    );
  },
  units: (S, mode, step) =>
    french(
      step < stepsOf(mode) - 1
        ? mode === 'divide' && step === 1
          ? 'Diviser par une fraction, c’est multiplier par son inverse : l’unité qui divise est retournée.'
          : 'Chaque unité s’écrit comme une fraction : les unités se calculent comme des nombres.'
        : `Ce qui est en haut et en bas se simplifie : il reste des ${mode === 'times' ? S.uA : S.uB}, l’unité cherchée.`,
    ),
};
function cap(s) {
  return s[0].toUpperCase() + s.slice(1);
}
/** The situation in three lines, beside the stage. */
export function lifeLines(S, a, b) {
  const K = KIND[S.kind];
  return [
    `${cap(K.topName)}${NB}: ${numText(a)}${NB}${S.uA}`,
    `${cap(K.bottomName)}${NB}: ${numText(b)}${NB}${S.uB}`,
    `${cap(K.the)}${NB}: ${numText(a / b)}${NB}${unitOf(S)}`,
  ];
}
