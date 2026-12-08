// Oracle of the bank « calculer-un-angle » (3e), a COMPILED bank: one function per family (helpers.mjs `oracleOf`).
// Every answer is RECOMPUTED from what the sheet's text says, never from its key: the roles of the sides are read from
// the LETTERS of the triangle or from the words of the situation, the line is the one that compares the two known
// sides, the angle is the arc of their quotient, rounded to the degree or to the tenth of a degree.
import { R, q, oracleOf } from './helpers.mjs';

const deg = (r) => (r * 180) / Math.PI;
const rad = (a) => (a * Math.PI) / 180;
const ARC = { cos: Math.acos, sin: Math.asin, tan: Math.atan };
const FN = { cos: Math.cos, sin: Math.sin, tan: Math.tan };
/** A number as the sheets write it: « 1{,}8 ». */
const num = (s) => Number(String(s).replace('{,}', '.'));
const N = '([\\d{},]+)';
/** A measure rounded to the degree, to the tenth of a degree, as the student types it. */
const D0 = (v) => R(String(Math.round(v)));
const D1 = (v) => R(String(Math.round(v * 10) / 10));
/** The two roles a line divides: [top, bottom]. */
const LINE = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const CODE = { cos: 1, sin: 2, tan: 3 };
/** The line that compares two roles. */
const lineOf = (a, b) => Object.keys(LINE).find((k) => LINE[k].includes(a) && LINE[k].includes(b));
/** The angle whose two known sides are { role: length }, in degrees — and its line. */
const angleOf = (known) => {
  const line = lineOf(...Object.keys(known));
  const [top, bottom] = LINE[line];
  return { line, value: deg(ARC[line](known[top] / known[bottom])) };
};

/** What a triangle sheet says: the right angle's vertex, the vertex of the angle asked, the lengths by role. */
const read = (text) => {
  const right = text.match(/rectangle en \$([A-Z])\$/)[1];
  const at = text.match(/\\widehat\{[A-Z]([A-Z])[A-Z]\}/)[1];
  const known = {};
  for (const m of text.matchAll(/\$([A-Z])([A-Z]) = (\d+)\$/g)) {
    const side = m[1] + m[2];
    known[!side.includes(right) ? 'hyp' : side.includes(at) ? 'adj' : 'opp'] = Number(m[3]);
  }
  return known;
};
/** The words of the level-3 situations: what each sentence measures, as a role for the angle asked. */
const WORDS = [
  [new RegExp(`échelle de \\$${N}\\$\\sm`), 'hyp'],
  [new RegExp(`à \\$${N}\\$\\sm du mur`), 'adj'],
  [new RegExp(`glissière rectiligne d’un toboggan mesure \\$${N}\\$\\sm`), 'hyp'],
  [new RegExp(`départ est à \\$${N}\\$\\sm au-dessus`), 'opp'],
  [new RegExp(`monter de \\$${N}\\$\\sm`), 'opp'],
  [new RegExp(`occupe \\$${N}\\$\\sm de longueur au sol`), 'adj'],
  [new RegExp(`bien tendu, mesure \\$${N}\\$\\sm`), 'hyp'],
  [new RegExp(`vole \\$${N}\\$\\sm plus haut`), 'opp'],
  [new RegExp(`poteau vertical de \\$${N}\\$\\sm`), 'opp'],
  [new RegExp(`ombre de \\$${N}\\$\\sm`), 'adj'],
];
const said = (text) =>
  Object.fromEntries(WORDS.filter(([re]) => re.test(text)).map(([re, role]) => [role, num(text.match(re)[1])]));

export const ORACLE = oracleOf('calculer-un-angle', {
  // a table of values read backwards: the angle of a value, then of the quotient of two lengths
  'Lire un tableau à l’envers': ({ text, asks }) => {
    const table = [...text.matchAll(new RegExp(`\\\\(cos|sin|tan) (\\d+)\\^\\\\circ \\\\approx ${N}`, 'g'))].map((m) => ({
      line: m[1],
      angle: Number(m[2]),
      value: num(m[3]),
    }));
    // each value given is the line of its angle, to the tenth
    for (const t of table)
      if (Math.abs(FN[t.line](rad(t.angle)) - t.value) > 0.012) throw new Error(`oracle: ${t.line} ${t.angle}`);
    const find = (v) => table.find((t) => Math.abs(t.value - v) < 1e-9).angle;
    const first = num(asks[0].match(new RegExp(`\\$${N}\\$`))[1]);
    const [top, bottom] = LINE[table[0].line];
    const WORD = { adj: 'adjacent', opp: 'opposé', hyp: 'hypoténuse' };
    const len = (role) => num(asks[1].match(new RegExp(`${WORD[role]} mesure \\$${N}\\$`))[1]);
    return [R(find(first)), R(find(len(top) / len(bottom)))];
  },
  // two lengths of a triangle named by its letters: the line, then the quotient
  'Le quotient qui donne l’angle': ({ text }) => {
    const known = read(text);
    const line = lineOf(...Object.keys(known));
    const [top, bottom] = LINE[line];
    return [R(CODE[line]), R(q(known[top]).div(known[bottom]))];
  },
  // the value of a line: the angle to the degree, then to the tenth of a degree
  'De la valeur à l’angle': ({ text }) => {
    const m = text.match(new RegExp(`\\\\(cos|sin|tan) \\\\widehat\\{[A-Z]\\} = ${N}`));
    const angle = deg(ARC[m[1]](num(m[2])));
    return [D0(angle), D1(angle)];
  },
  // two lengths: the line, then the angle to the degree
  'Un angle à partir de deux longueurs': ({ text }) => {
    const { line, value } = angleOf(read(text));
    return [R(CODE[line]), D0(value)];
  },
  // what was typed gives the display: rounded to the degree, then to the tenth of a degree
  'Arrondir un affichage': ({ text }) => {
    const m = text.match(new RegExp(`\\\\arc(cos|sin|tan)\\(${N}\\)`));
    const angle = deg(ARC[m[1]](num(m[2])));
    // the display the sheet writes is this angle, cut after six decimals
    const shown = num(text.match(new RegExp(`affiche \\$${N}\\\\ldots`))[1]);
    if (Math.abs(shown - angle) > 1e-6) throw new Error(`oracle: display ${shown} for ${angle}`);
    return [D0(angle), D1(angle)];
  },
  // a situation: each sentence measures a side, named as a role for the angle asked
  'Un angle dans une situation': ({ text }) => {
    const { line, value } = angleOf(said(text));
    return [R(CODE[line]), D0(value)];
  },
  // a slope: the rise over the run, then the angle to the tenth of a degree
  'La pente d’un chemin': ({ text }) => {
    const m = text.match(new RegExp(`monte de \\$${N}\\$\\sm pendant qu’on avance de \\$${N}\\$\\sm`));
    const [up, along] = [num(m[1]), num(m[2])];
    return [R(q(String(up)).div(String(along))), D1(deg(Math.atan(up / along)))];
  },
  // a ladder (the hypotenuse) and its foot (the adjacent side): the angle, then inside the two bounds or not
  'La règle de sécurité': ({ text }) => {
    const [, lo, hi] = text.match(/entre \$(\d+)\^\\circ\$ et \$(\d+)\^\\circ\$/).map(Number);
    const length = num(text.match(new RegExp(`échelle de \\$${N}\\$\\sm`))[1]);
    const foot = num(text.match(new RegExp(`à \\$${N}\\$\\sm du mur`))[1]);
    const angle = Math.round(deg(Math.acos(foot / length)));
    return [R(angle), R(angle >= lo && angle <= hi ? 1 : 2)];
  },
  // a gable: half its base, then the angle of a slope to the tenth of a degree
  'Le pignon de la cabane': ({ text }) => {
    const base = text.match(new RegExp(`base horizontale mesure \\$${N}\\$`))[1];
    const height = num(text.match(new RegExp(`à \\$${N}\\$\\sm au-dessus`))[1]);
    return [R(q(base.replace('{,}', '.')).div(2)), D1(deg(Math.atan(height / (num(base) / 2))))];
  },
  // two tops: the difference of the heights, then the angle of the line with the horizontal
  'Entre deux sommets': ({ text }) => {
    const [high, low] = [...text.matchAll(new RegExp(`de \\$${N}\\$\\sm de haut`, 'g'))].map((m) => m[1]);
    const apart = num(text.match(new RegExp(`distants de \\$${N}\\$\\sm`))[1]);
    const diff = q(high.replace('{,}', '.')).sub(low.replace('{,}', '.'));
    return [R(diff), D0(deg(Math.atan((num(high) - num(low)) / apart)))];
  },
});
