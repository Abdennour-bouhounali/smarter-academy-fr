/**
 * THE QUICK QUESTIONS of lesson `grandeurs-composees` — PURE. One generator per kind of bare question: a wave is
 * { type, key, q, o: [three answers], why, gates, good } (`vault/rules.js › makeWave`). The ladder of « Espace jeu »
 * (`world/practice.js`, generated) draws from them. A wrong answer's `why` says what is wrong with IT, never which
 * answer is right. A generator that deals numbers whose three answers would not differ returns null (dealt again).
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
/** A number with its unit: « $30$ m/min ». */
const qty = (v, u) => `${M(String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,'))}${NB}${u}`;

/** Two measures and their quotient: [the sentence (A, B), the unit, the quantity's name]. */
const QUOTIENTS = [
  [(a, b) => `Un coureur parcourt ${qty(a, 'm')} en ${qty(b, 's')}. Sa vitesse moyenne est :`, 'm/s', 'une vitesse'],
  [(a, b) => `Un robinet verse ${qty(a, 'L')} en ${qty(b, 'min')}. Son débit est :`, 'L/min', 'un débit'],
  [
    (a, b) => `Un bloc de ${qty(b, 'L')} a une masse de ${qty(a, 'g')}. Sa masse volumique est :`,
    'g/L',
    'une masse volumique',
  ],
];
/** A division of two measures: [the measure divided, its unit, the measure it is divided by, its unit]. */
const UNITS = [
  ['une distance en km', 'km', 'une durée en h', 'h'],
  ['un volume en L', 'L', 'une durée en s', 's'],
  ['une masse en kg', 'kg', 'un volume en m³', 'm³'],
  ['une distance en m', 'm', 'une durée en min', 'min'],
  ['un volume en m³', 'm³', 'une durée en h', 'h'],
  ['une masse en g', 'g', 'un volume en cm³', 'cm³'],
];
/** A quantity and a duration: [the sentence (r, b), the unit of what is found, what was done by the slip]. */
const PRODUCTS = [
  [(r, b) => `Un tapis roulant avance à ${qty(r, 'm/s')}. En ${qty(b, 's')}, il parcourt :`, 'm', 'la vitesse'],
  [(r, b) => `Une fontaine a un débit de ${qty(r, 'L/min')}. En ${qty(b, 'min')}, elle verse :`, 'L', 'le débit'],
  [(r, b) => `Un escargot avance à ${qty(r, 'cm/min')}. En ${qty(b, 'min')}, il parcourt :`, 'cm', 'la vitesse'],
];
/** A quantity and what must be reached: [the sentence (r, a), the unit of the duration, the two words]. */
const DURATIONS = [
  [
    (r, a) => `Un tuyau a un débit de ${qty(r, 'L/min')}. Pour verser ${qty(a, 'L')}, il faut :`,
    'min',
    'Le volume a été multiplié',
    'le débit',
  ],
  [
    (r, a) => `Une péniche avance à ${qty(r, 'km/h')}. Pour parcourir ${qty(a, 'km')}, il lui faut :`,
    'h',
    'La distance a été multipliée',
    'la vitesse',
  ],
  [
    (r, a) => `Un ascenseur monte à ${qty(r, 'm/s')}. Pour monter de ${qty(a, 'm')}, il lui faut :`,
    's',
    'La hauteur a été multipliée',
    'la vitesse',
  ],
];
/** The unit of a calculation: [the calculation in words, its unit, two units that do not fit and why]. */
const CHECKS = [
  [
    'des m/s multipliés par des s',
    'm',
    ['m/s²', 'Les secondes ne passent pas deux fois au dénominateur : ici, elles se simplifient.'],
    ['s', 'Ce ne sont pas les mètres qui se simplifient.'],
  ],
  [
    'des L divisés par des L/min',
    'min',
    ['L/min', 'Diviser par des L/min change l’unité : les litres se simplifient.'],
    ['L²/min', 'Cette unité viendrait d’une multiplication, pas d’une division.'],
  ],
  [
    'des km divisés par des km/h',
    'h',
    ['km/h', 'Diviser par des km/h change l’unité : les kilomètres se simplifient.'],
    ['km²/h', 'Cette unité viendrait d’une multiplication, pas d’une division.'],
  ],
  [
    'des g/L multipliés par des L',
    'g',
    ['g/L²', 'Les litres ne passent pas deux fois au dénominateur : ici, ils se simplifient.'],
    ['L', 'Ce ne sont pas les grammes qui se simplifient.'],
  ],
  [
    'des kg divisés par des kg/m³',
    'm³',
    ['kg/m³', 'Diviser par des kg/m³ change l’unité : les kilogrammes se simplifient.'],
    ['kg²/m³', 'Cette unité viendrait d’une multiplication, pas d’une division.'],
  ],
  [
    'des L/min multipliés par des min',
    'L',
    ['L/min²', 'Les minutes ne passent pas deux fois au dénominateur : ici, elles se simplifient.'],
    ['min', 'Ce ne sont pas les litres qui se simplifient.'],
  ],
];

export const GENERATORS = {
  /** Two measures: the quantity is their quotient. */
  quotient(rand, { key }) {
    const s = int(rand, 0, QUOTIENTS.length - 1);
    const r = int(rand, 2, 12);
    const b = int(rand, 2, 9);
    const a = r * b;
    const [ask, unit, name] = QUOTIENTS[s];
    return makeWave(rand, { type: 'quotient', key, s, a, b, q: ask(a, b) }, qty(r, unit), [
      [qty(a * b, unit), `Les deux mesures ont été multipliées : ${name} est un quotient.`],
      [qty(a - b, unit), `Les deux mesures ont été retranchées : ${name} est un quotient.`],
    ]);
  },
  /** A division of two measures: the unit of its result. */
  unite(rand, { key }) {
    const s = int(rand, 0, UNITS.length - 1);
    const [top, uA, bottom, uB] = UNITS[s];
    return makeWave(
      rand,
      { type: 'unite', key, s, q: `On divise ${top} par ${bottom}. Le résultat est en :` },
      `${uA}/${uB}`,
      [
        [`${uB}/${uA}`, 'Cette unité viendrait de la division dans l’autre sens.'],
        [`${uA}·${uB}`, 'Cette unité viendrait d’une multiplication, pas d’une division.'],
      ],
    );
  },
  /** A quantity and a duration: a distance, a volume. */
  produit(rand, { key }) {
    const s = int(rand, 0, PRODUCTS.length - 1);
    const r = int(rand, 2, 6);
    const k = int(rand, 2, 5);
    const b = r * k;
    const [ask, unit, name] = PRODUCTS[s];
    return makeWave(rand, { type: 'produit', key, s, r, b, q: ask(r, b) }, qty(r * b, unit), [
      [qty(r + b, unit), 'Les deux nombres ont été ajoutés.'],
      [qty(k, unit), `La durée a été divisée par ${name}.`],
    ]);
  },
  /** A quantity and what must be reached: a duration. */
  duree(rand, { key }) {
    const s = int(rand, 0, DURATIONS.length - 1);
    const r = int(rand, 2, 9);
    const t = int(rand, 2, 12);
    const a = r * t;
    const [ask, unit, what, rate] = DURATIONS[s];
    return makeWave(rand, { type: 'duree', key, s, r, a, q: ask(r, a) }, qty(t, unit), [
      [qty(a * r, unit), `${what} par ${rate} : l’unité ne serait pas une durée.`],
      [qty(a - r, unit), 'Les deux nombres ont été retranchés.'],
    ]);
  },
  /** A calculation on quantities: the unit of its result. */
  coherence(rand, { key }) {
    const s = int(rand, 0, CHECKS.length - 1);
    const [text, right, ...slips] = CHECKS[s];
    return makeWave(rand, { type: 'coherence', key, s, q: `On calcule ${text}. Le résultat est en :` }, right, slips);
  },
};
