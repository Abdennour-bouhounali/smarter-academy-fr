// Oracle of the bank « volume-boule-et-assemblages » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from what the sheet's text says, never from its key: the lengths are read
// from the statement, each volume is computed with this file's own formulas (a ball, half a ball, a cylinder, a cone,
// a cube), a part is named from the faces its description gives, an operation from the word that says whether the
// second part is full or a hollow, and every measure is rounded as the question asks.
import { R, oracleOf } from './helpers.mjs';

const PI = Math.PI;
/** The first whole number that follows a word of the statement: « rayon $3$ ». */
const after = (text, word) => {
  const m = text.match(new RegExp(`${word} \\$(\\d+)\\$`));
  if (!m) throw new Error(`oracle: no « ${word} » in « ${text} »`);
  return Number(m[1]);
};
/** A whole number that a float computation must give exactly. */
const W = (v) => {
  if (Math.abs(v - Math.round(v)) > 1e-9) throw new Error(`oracle: ${v} is not a whole number`);
  return R(String(Math.round(v)));
};
/** A measure rounded to the unit, to the tenth, as the student types it. */
const R0 = (v) => R(String(Math.round(v)));
const R1 = (v) => R(String(Math.round(v * 10) / 10));
/** The volumes, with π. */
const ball = (r) => (4 / 3) * PI * r ** 3;
const cylinder = (r, h) => PI * r * r * h;
const cone = (r, h) => cylinder(r, h) / 3;

/** The solid a description names by its faces: 1 ball, 2 half-ball, 3 cylinder, 4 cone, 5 box, 6 pyramid. */
const solidOf = (words) => {
  if (/aucune face plane/.test(words)) return 1;
  if (/dôme/.test(words)) return 2;
  if (/deux (bouts|bases) sont des disques/.test(words)) return 3;
  if (/pointu/.test(words)) return 4;
  if (/six faces rectangulaires/.test(words)) return 5;
  if (/faces triangulaires/.test(words)) return 6;
  throw new Error(`oracle: no solid in « ${words} »`);
};

export const ORACLE = oracleOf('volume-boule-et-assemblages', {
  // a diameter: its half, then the cube of that half
  'Le rayon, puis son cube': ({ text }) => {
    const r = after(text, 'diamètre') / 2;
    return [W(r), W(r * r * r)];
  },
  // an object in two parts: the words that follow each part's noun, up to the other part's noun, describe its faces
  'Les solides d’un objet': ({ text, asks }) => {
    const said = text.slice(text.search(/[  ]?:/) + 1);
    const nouns = asks.map((ask) => ask.match(/dans (?:le|la|les) (\S+)/)[1]);
    const starts = nouns.map((noun) => said.indexOf(noun));
    if (starts.some((i) => i < 0)) throw new Error(`oracle: a part is not in « ${said} »`);
    return starts.map((from) => {
      const next = starts.filter((i) => i > from).sort((a, b) => a - b)[0] ?? said.length;
      return R(String(solidOf(said.slice(from, next))));
    });
  },
  // half a ball: the whole ball's number in front of π, then its half
  'La demi-boule et la boule': ({ text }) => {
    const r = after(text, 'rayon');
    return [W(ball(r) / PI), W(ball(r) / PI / 2)];
  },
  // k × π, to the unit then to the tenth
  'De la valeur exacte à l’arrondi': ({ text }) => {
    const k = Number(text.match(/\$(\d+)\\pi\$/)[1]);
    return [R0(k * PI), R1(k * PI)];
  },
  // a ball's diameter: its radius, then its volume to the unit
  'Le volume d’une boule à la calculatrice': ({ text }) => {
    const r = after(text, 'diamètre') / 2;
    return [R(String(r)), R0(ball(r))];
  },
  // two volumes: added when the second part is set on the first, taken away when it is carved or pierced
  'Ajouter ou retrancher': ({ text }) => {
    const [a, b] = [...text.matchAll(/volume \$(\d+)\$/g)].map((m) => Number(m[1]));
    const hollow = /creusé|percé/.test(text);
    if (hollow === /surmonté/.test(text)) throw new Error(`oracle: full or hollow? « ${text} »`);
    return [R(hollow ? '2' : '1'), R(String(hollow ? a - b : a + b))];
  },
  // a cylinder under half a ball of the same radius
  'Le silo à grains': ({ text }) => {
    const r = after(text, 'rayon');
    const h = after(text, 'hauteur');
    const volume = cylinder(r, h) + ball(r) / 2;
    return [W(volume / PI), R0(volume)];
  },
  // a cone under half a ball of the same radius: the cone alone, then the whole
  'Le cornet de glace': ({ text }) => {
    const r = after(text, 'rayon');
    const h = after(text, 'hauteur');
    return [W(cone(r, h) / PI), R1(cone(r, h) + ball(r) / 2)];
  },
  // a cube pierced through: the hole is a cylinder as high as the cube's edge
  'Le cube percé': ({ text }) => {
    const a = after(text, 'arête');
    const r = after(text, 'rayon');
    return [R(String(a ** 3)), R0(a ** 3 - cylinder(r, a))];
  },
  // three balls in a tube of the same radius, three diameters high
  'Trois balles dans un tube': ({ text }) => {
    const r = after(text, 'rayon');
    return [W((3 * ball(r)) / PI), R0(cylinder(r, 3 * 2 * r) - 3 * ball(r))];
  },
});
