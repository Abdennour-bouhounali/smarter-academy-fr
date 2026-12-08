/**
 * THE QUICK QUESTIONS of lesson `conversions-grandeurs-composees` — PURE. One generator per kind of bare question: a
 * wave is { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of
 * « Espace jeu » (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT,
 * never which answer is right. A generator that deals numbers whose three answers would not differ returns null
 * (dealt again).
 */
import { int } from '../../../../../../common/gameworld/kit/random';
import { makeWave as rawWave, isRight } from '../../../../../../common/gameworld/vault';

export { isRight };
const NB = ' ';
const M = (s) => `$${s}$`;
/** French typography outside the formulas: U+00A0 before « : » and inside « », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/ :/g, ' :')
            .replace(/ ([;?!])/g, ' $1')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const makeWave = (rand, base, right, slips) =>
  new Set([right, ...slips.map((s) => s[0])]).size < 3
    ? null
    : rawWave(
        rand,
        { ...base, q: fr(base.q) },
        fr(right),
        slips.map(([t, why]) => [fr(t), fr(why)]),
      );
/** A number with its unit: « $54\,000$ m ». */
const qty = (v, u) => `${M(String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'))}${NB}${u}`;
const ten = (e) => M(`10^{${e}}`);

/** A flow whose duration changes: [from, to, the factor, he multiplies, what a slip forgot]. */
const MINUTES = [
  ['L/s', 'L/min', 60, true, 'Une minute ne dure pas $100$ secondes.'],
  ['L/min', 'L/h', 60, true, 'Une heure ne dure pas $100$ minutes.'],
  ['L/min', 'L/s', 60, false, 'Une minute ne dure pas $10$ secondes.'],
  ['L/h', 'L/min', 60, false, 'Une heure ne dure pas $10$ minutes.'],
];
/** An area in a smaller unit: [the big unit, the small one, the exponent of the side]. */
const AREAS = [
  ['m²', 'cm²', 2],
  ['m²', 'dm²', 1],
  ['dm²', 'cm²', 1],
  ['m²', 'mm²', 3],
  ['km²', 'm²', 3],
];
/** A volume in a smaller unit: [the big unit, the small one, the exponent of the edge]. */
const VOLUMES = [
  ['m³', 'cm³', 2],
  ['m³', 'dm³', 1],
  ['dm³', 'cm³', 1],
  ['m³', 'L', 1],
  ['cm³', 'mm³', 1],
];

export const GENERATORS = {
  /** A speed in km/h said in m/s. */
  kmh(rand, { key }) {
    const k = int(rand, 1, 6);
    const v = 18 * k;
    return makeWave(rand, { type: 'kmh', key, v, q: `${qty(v, 'km/h')}, c’est :` }, qty(5 * k, 'm/s'), [
      [qty(v * 1000, 'm/s'), 'La durée n’a pas été convertie : ce sont des mètres par heure.'],
      [qty((v * 1000) / 60, 'm/s'), 'Une heure ne dure pas $60$ secondes.'],
    ]);
  },
  /** A speed in m/s said in km/h. */
  ms(rand, { key }) {
    const k = int(rand, 1, 6);
    const v = 5 * k;
    return makeWave(rand, { type: 'ms', key, v, q: `${qty(v, 'm/s')}, c’est :` }, qty(18 * k, 'km/h'), [
      [qty(v * 3600, 'km/h'), 'La distance est restée en mètres : ce sont des mètres par heure.'],
      [qty(v * 36, 'km/h'), 'Un kilomètre ne compte pas $100$ mètres.'],
    ]);
  },
  /** A flow whose duration changes. */
  minute(rand, { key }) {
    const s = int(rand, 0, MINUTES.length - 1);
    const r = int(rand, 2, 9);
    const [from, to, f, times, slip] = MINUTES[s];
    const v = times ? r : r * f;
    const right = times ? r * f : r;
    return makeWave(rand, { type: 'minute', key, s, v, q: `${qty(v, from)}, c’est :` }, qty(right, to), [
      times
        ? [qty(r * 100, to), slip]
        : [qty(v * f, to), 'Le débit a été multiplié : en une durée plus courte, il s’écoule moins.'],
      times ? [qty(r + f, to), 'Les deux nombres ont été ajoutés.'] : [qty(r * 6, to), slip],
    ]);
  },
  /** A flow in m³/h said in L/min. */
  cube(rand, { key }) {
    const k = int(rand, 1, 12);
    const v = 3 * k;
    return makeWave(rand, { type: 'cube', key, v, q: `${qty(v, 'm³/h')}, c’est :` }, qty(50 * k, 'L/min'), [
      [qty(v * 1000, 'L/min'), 'La durée n’a pas été convertie : ce sont des litres par heure.'],
      [qty(v * 60, 'L/min'), 'Le volume est resté en mètres cubes, et le débit a été multiplié.'],
    ]);
  },
  /** One area unit in a smaller one: the power of ten. */
  aire(rand, { key }) {
    const s = int(rand, 0, AREAS.length - 1);
    const [big, small, p] = AREAS[s];
    return makeWave(
      rand,
      { type: 'aire', key, s, q: `${qty(1, big)} $=$ … ${small}. Le nombre qui manque :` },
      ten(2 * p),
      [
        [ten(p), 'C’est le nombre pour le côté : une aire a deux directions.'],
        [ten(3 * p), 'Trois directions : ce serait pour un volume.'],
      ],
    );
  },
  /** One volume unit in a smaller one: the power of ten. */
  volume(rand, { key }) {
    const s = int(rand, 0, VOLUMES.length - 1);
    const [big, small, p] = VOLUMES[s];
    return makeWave(
      rand,
      { type: 'volume', key, s, q: `${qty(1, big)} $=$ … ${small}. Le nombre qui manque :` },
      ten(3 * p),
      [
        [ten(p), 'C’est le nombre pour l’arête : un volume a trois directions.'],
        [ten(2 * p), 'Deux directions : ce serait pour une aire.'],
      ],
    );
  },
};
