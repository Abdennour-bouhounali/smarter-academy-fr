/** How a French page writes its numbers and its spaces. */
const NB = ' ';
const THIN = ' ';
const UNITS =
  '€|%|[ckm]m[²³]?|m[²³]?|km/h|m/s|min|h|g|kg|s|L|mL|minutes|points?|séances?|questions|heures?|semaines|juin|exercices|membres|secteurs|secondes|degrés|pas|ans|boules|ballons|grains';

/** The spaces that never break: before « ; ! ? : », inside « … », between a number and its unit. */
export const spaced = (s) =>
  s
    .replace(/ ([;!?])/g, `${THIN}$1`)
    .replace(/ :/g, `${NB}:`)
    .replace(/« /g, `«${NB}`)
    .replace(/ »/g, `${NB}»`)
    .replace(new RegExp(`(\\d) (?=(?:${UNITS})(?![a-zà-ÿ]))`, 'g'), `$1${NB}`)
    .replace(/n° /g, `n°${NB}`);

/** What follows a formula: its unit stays beside it. */
export const unitKept = (s) => s.replace(new RegExp(`^ (?=(?:${UNITS}|°)(?![a-zà-ÿ]))`), NB);

/** 13,5 — at most two decimals. */
export const num = (v) => String(Number(v.toFixed(2))).replace('.', ',');
export const points = (v) => `${num(v)}${NB}point${v >= 2 ? 's' : ''}`;

/** « 14 décembre », « 1er mars ». */
export const dayName = (d) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ');
