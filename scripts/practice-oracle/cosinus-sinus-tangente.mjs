// Oracle of the bank « cosinus-sinus-tangente » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the roles of the sides are read from
// the LETTERS of the triangle (the hypotenuse does not touch the right angle's vertex, the opposite side does not touch
// the angle's vertex), a quotient is an exact rational of two lengths, a length is the known length times or divided
// by the line of the angle, rounded to the tenth.
import { R, q, oracleOf } from './helpers.mjs';

const rad = (a) => (Number(a) * Math.PI) / 180;
const cos = (a) => Math.cos(rad(a));
const sin = (a) => Math.sin(rad(a));
const tan = (a) => Math.tan(rad(a));
/** A length rounded to the tenth, as the student types it. */
const T = (v) => R(String(Math.round(v * 10) / 10));

/** What a triangle sheet says: the right angle's vertex, the vertex of the angle looked at, the lengths by side. */
const read = (text) => {
  const right = text.match(/rectangle en \$([A-Z])\$/)[1];
  const at = text.match(/\\widehat\{[A-Z]([A-Z])[A-Z]\}/)[1];
  const len = {};
  for (const m of text.matchAll(/\$([A-Z])([A-Z]) = (\d+)\$/g)) len[[m[1], m[2]].sort().join('')] = Number(m[3]);
  return { right, at, len };
};
/** The role of a side (its two letters) for the angle at `at` in a triangle right-angled at `right`. */
const roleOf = (side, { right, at }) => (!side.includes(right) ? 'hyp' : side.includes(at) ? 'adj' : 'opp');
/** The length of the side that plays a role. */
const sideOf = (role, X) => X.len[Object.keys(X.len).find((s) => roleOf(s, X) === role)];
/** The two roles a line divides: [top, bottom]. */
const LINE = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const CODE = { cos: 1, sin: 2, tan: 3 };
/** The line that links two roles, and the role on top of it. */
const link = (a, b) => {
  const name = Object.keys(LINE).find((k) => LINE[k].includes(a) && LINE[k].includes(b));
  return { name, top: LINE[name][0] };
};
/** The length that plays `want`, from the one that plays `known` and the angle. */
const lengthOf = (known, want, value, angle) => {
  const { name, top } = link(known, want);
  const f = { cos, sin, tan }[name](angle);
  return want === top ? value * f : value / f;
};
/** The words of the level-4 situations, read as roles for the angle of the sheet. */
const WORDS = [
  ['distance parcourue dans l’air', 'hyp'],
  ['altitude', 'opp'],
  ['hauteur gagnée', 'opp'],
  ['longueur de la voie', 'hyp'],
  ['longueur de l’ombre', 'adj'],
  ['hauteur du poteau', 'opp'],
  ['distance entre les arbres', 'adj'],
  ['longueur du câble', 'hyp'],
  ['distance nagée', 'hyp'],
  ['distance horizontale parcourue', 'adj'],
];

export const ORACLE = oracleOf('cosinus-sinus-tangente', {
  // the hypotenuse, then the side opposite or adjacent to the angle looked at
  'Nommer les côtés': ({ text, asks }) => {
    const X = read(text);
    return [R(sideOf('hyp', X)), R(sideOf(asks[1].includes('opposé') ? 'opp' : 'adj', X))];
  },
  // cos, sin or tan of the angle looked at, as a quotient of two lengths
  'Écrire les quotients': ({ text, asks }) => {
    const X = read(text);
    return asks.map((ask) => {
      const [top, bottom] = LINE[ask.match(/\\(cos|sin|tan)/)[1]];
      return R(q(sideOf(top, X)).div(sideOf(bottom, X)));
    });
  },
  // an angle, a length known, a length asked: the line, then the length
  'Choisir le quotient': ({ text }) => {
    const X = read(text);
    const angle = Number(text.match(/mesure \$(\d+)\^\\circ\$/)[1]);
    const [known] = Object.keys(X.len);
    const want = text
      .match(/longueur \$([A-Z])([A-Z])\$/)
      .slice(1, 3)
      .sort()
      .join('');
    const [a, b] = [roleOf(known, X), roleOf(want, X)];
    return [R(CODE[link(a, b).name]), T(lengthOf(a, b, X.len[known], angle))];
  },
  // a leaning length L and its angle with the ground: the height, then the length on the ground
  'Deux longueurs à partir de l’hypoténuse': ({ S: [L, a] }) => [T(L * sin(a)), T(L * cos(a))],
  // a distance on the ground and the angle: the height, then the leaning length
  'Une hauteur avec la tangente': ({ S: [d, a] }) => [T(d * tan(a)), T(d / cos(a))],
  // a height and the angle: the leaning length, then the length on the ground
  'La longueur cherchée est en bas': ({ S: [h, a] }) => [T(h / sin(a)), T(h / tan(a))],
  // a situation: the two things the question names are two roles
  'Choisir puis calculer': ({ S: [a, value], asks }) => {
    const said = asks[0].match(/relie l’angle, (.+?) et (.+?)\s\?/);
    const role = (words) => WORDS.find(([w]) => words.includes(w))[1];
    const [known, want] = [role(said[1]), role(said[2])];
    return [R(CODE[link(known, want).name]), T(lengthOf(known, want, Number(value), a))];
  },
  // a top sighted from eyes above the ground: what is above the eyes, then the whole height
  'Viser un sommet': ({ S: [d, eyes, a] }) => [T(d * tan(a)), T(d * tan(a) + Number(eyes))],
  // an isosceles roof cut in two right triangles: half the base, the height, a side of the roof
  'La charpente': ({ S: [base, a] }) => [R(q(base).div(2)), T((base / 2) * tan(a)), T(base / 2 / cos(a))],
  // the river: the right angle is at B, the angle at C, BC is walked
  'La largeur de la rivière': ({ S: [d, a] }) => [T(d * tan(a)), T(d / cos(a))],
});
