// Oracle of the bank « resoudre-un-triangle-rectangle » (3e), a COMPILED bank: one function per family (helpers.mjs
// `oracleOf`). Every answer is RECOMPUTED from what the sheet's text says, never from its key: the roles of the sides
// are read from the LETTERS of the triangle or from the words of the situation, the tool is the one the data and the
// question call for (Pythagoras when three lengths are in play, a line when an acute angle is), every measure is
// computed with this file's own trigonometry and rounded as the question asks.
import { R, oracleOf } from './helpers.mjs';

const deg = (r) => (r * 180) / Math.PI;
const rad = (a) => (a * Math.PI) / 180;
const sin = (a) => Math.sin(rad(a));
const cos = (a) => Math.cos(rad(a));
const tan = (a) => Math.tan(rad(a));
/** A number as the sheets write it: « 1{,}8 ». */
const num = (s) => Number(String(s).replace('{,}', '.'));
const N = '([\\d{},]+)';
/** A measure rounded to the unit, to the tenth, as the student types it. */
const R0 = (v) => R(String(Math.round(v)));
const R1 = (v) => R(String(Math.round(v * 10) / 10));
/** The two roles a line compares. */
const LINE = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const CODE = { cos: 1, sin: 2, tan: 3, pyth: 4 };
const lineOf = (a, b) => Object.keys(LINE).find((k) => LINE[k].includes(a) && LINE[k].includes(b));

/** What a lettered triangle's sheet says: the right angle's vertex, the lengths by side, the angle given. */
const read = (text) => {
  const right = text.match(/rectangle en \$([A-Z])\$/)[1];
  const lengths = Object.fromEntries(
    [...text.matchAll(/\$([A-Z])([A-Z]) = (\d+)\$/g)].map((m) => [[m[1], m[2]].sort().join(''), Number(m[3])]),
  );
  const angle = text.match(/\\widehat\{[A-Z]([A-Z])[A-Z]\} = (\d+)\^/);
  return { right, lengths, at: angle?.[1] ?? null, angle: angle ? Number(angle[2]) : null };
};
/** The role of a side for the acute angle at vertex `at`. */
const roleOf = (side, right, at) => (!side.includes(right) ? 'hyp' : side.includes(at) ? 'adj' : 'opp');
/** The side a question names: « la longueur $AC$ ». */
const sideAsked = (ask) =>
  ask
    .match(/longueur \$([A-Z])([A-Z])\$/)
    ?.slice(1)
    .sort()
    .join('') ?? null;
/** The vertex of the angle a question names: « l’angle $\widehat{BAC}$ ». */
const angleAsked = (ask) => ask.match(/\\widehat\{[A-Z]([A-Z])[A-Z]\}/)?.[1] ?? null;
/** The three lengths { hyp, adj, opp } for an angle of `a` degrees, from one of them. */
const solved = (role, len, a) => {
  if (role === 'hyp') return { hyp: len, adj: len * cos(a), opp: len * sin(a) };
  if (role === 'adj') return { adj: len, opp: len * tan(a), hyp: len / cos(a) };
  return { opp: len, adj: len / tan(a), hyp: len / sin(a) };
};
/** The third length of a right triangle from two of them, by role (any acute vertex names the same hypotenuse). */
const third = (known) =>
  'hyp' in known ? Math.sqrt(known.hyp ** 2 - (known.adj ?? known.opp) ** 2) : Math.hypot(known.adj, known.opp);
/** The lengths a lettered sheet gives, by role for the angle at `at`. */
const byRole = (T, at) =>
  Object.fromEntries(Object.entries(T.lengths).map(([side, len]) => [roleOf(side, T.right, at), len]));

/** The situations in words: what is asked, the tool, the measure. */
const SITUATIONS = [
  // a ladder (the hypotenuse) and its foot: the height reached
  [
    new RegExp(`échelle de \\$${N}\\$\\sm.*à \\$${N}\\$\\sm du mur`),
    ([ladder, foot]) => ['pyth', Math.sqrt(ladder ** 2 - foot ** 2)],
  ],
  // a kite's string (the hypotenuse) and its angle: the height is opposite
  [
    new RegExp(`mesure \\$${N}\\$\\sm.*angle de \\$${N}\\^\\\\circ\\$ avec l’horizontale`),
    ([string, a]) => ['sin', string * sin(a)],
  ],
  // a ramp's rise (opposite) and its angle: the ground is adjacent
  [new RegExp(`monter de \\$${N}\\$\\sm.*angle de \\$${N}\\^`), ([rise, a]) => ['tan', rise / tan(a)]],
  // a post and a point of the ground: the rope is the hypotenuse
  [
    new RegExp(`piquet vertical de \\$${N}\\$\\sm.*situé à \\$${N}\\$\\sm`),
    ([post, away]) => ['pyth', Math.hypot(post, away)],
  ],
  // an escalator (the hypotenuse) and its angle: the ground is adjacent
  [
    new RegExp(`escalier mécanique rectiligne mesure \\$${N}\\$\\sm.*angle de \\$${N}\\^`),
    ([long, a]) => ['cos', long * cos(a)],
  ],
];
/** Every angle a sheet gives, in the order of the text. */
const angles = (text) => [...text.matchAll(/(\d+)\^\\circ/g)].map((m) => Number(m[1]));

export const ORACLE = oracleOf('resoudre-un-triangle-rectangle', {
  // two data and an item asked, twice: Pythagoras for three lengths, the line of the two sides in play otherwise
  'Quel outil pour quelle mesure': ({ text, asks }) => {
    const T = read(text);
    const sides = Object.keys(T.lengths);
    return asks.map((ask) => {
      const side = sideAsked(ask);
      if (side) {
        if (sides.length === 2) return R(CODE.pyth);
        return R(CODE[lineOf(roleOf(sides[0], T.right, T.at), roleOf(side, T.right, T.at))]);
      }
      const at = angleAsked(ask);
      return R(CODE[lineOf(...sides.map((s) => roleOf(s, T.right, at)))]);
    });
  },
  // a third side by Pythagoras, then the other acute angle
  'Le troisième côté et l’autre angle': ({ text }) => {
    const T = read(text);
    const [, at, given] = text.match(/\\widehat\{[A-Z]([A-Z])[A-Z]\}\$ mesure environ \$(\d+)\^/);
    const known = byRole(T, at);
    const all = { ...known, [['hyp', 'adj', 'opp'].find((r) => !(r in known))]: third(known) };
    // the angle the sheet gives is the one its two lengths make, to the degree
    if (Math.round(deg(Math.atan2(all.opp, all.adj))) !== Number(given)) throw new Error(`oracle: angle ${given}`);
    const side = Math.round(third(known));
    // whole lengths: a Pythagorean triple
    if (Math.abs(third(known) - side) > 1e-9) throw new Error(`oracle: side ${third(known)}`);
    return [R(side), R(90 - Number(given))];
  },
  // the hypotenuse and an acute angle: the side each question names
  'À partir de l’hypoténuse et d’un angle': ({ text, asks }) => {
    const T = read(text);
    const [[side, len]] = Object.entries(T.lengths);
    const all = solved(roleOf(side, T.right, T.at), len, T.angle);
    return asks.map((ask) => R1(all[roleOf(sideAsked(ask), T.right, T.at)]));
  },
  // two lengths: the third one to the tenth, then the angle asked to the degree
  'À partir de deux longueurs': ({ text, asks }) => {
    const T = read(text);
    const at = angleAsked(asks[1]);
    const known = byRole(T, at);
    const all = { ...known, [['hyp', 'adj', 'opp'].find((r) => !(r in known))]: third(known) };
    return [R1(third(known)), R0(deg(Math.atan2(all.opp, all.adj)))];
  },
  // a situation in words: the tool, then the measure to the tenth
  'Le bon outil dans une situation': ({ text }) => {
    const hit = SITUATIONS.find(([re]) => re.test(text));
    const [tool, value] = hit[1](text.match(hit[0]).slice(1).map(num));
    return [R(CODE[tool]), R1(value)];
  },
  // a side of the right angle and an acute angle: the side each question names
  'À partir d’un côté et d’un angle': ({ text, asks }) => {
    const T = read(text);
    const [[side, len]] = Object.entries(T.lengths);
    const all = solved(roleOf(side, T.right, T.at), len, T.angle);
    return asks.map((ask) => R1(all[roleOf(sideAsked(ask), T.right, T.at)]));
  },
  // a pole and two cables: its height from the first anchor, then the second cable (the height is opposite its angle)
  'Un poteau et deux câbles': ({ text }) => {
    const foot = num(text.match(new RegExp(`à \\$${N}\\$\\sm du pied`))[1]);
    const first = Number(text.match(/\\widehat\{BAC\} = (\d+)\^/)[1]);
    const second = Number(text.match(/\\widehat\{BDC\} = (\d+)\^/)[1]);
    const height = foot * tan(first);
    return [R1(height), R1(height / sin(second))];
  },
  // a lighthouse and two boats: the nearer boat's distance, then the gap between the two
  'Le phare et les deux bateaux': ({ text }) => {
    const high = num(text.match(new RegExp(`à \\$${N}\\$\\sm au-dessus`))[1]);
    const [near, far] = angles(text);
    return [R0(high / tan(near)), R0(high / tan(far) - high / tan(near))];
  },
  // an antenna on a roof: the roof's height, then the gap up to the antenna's top
  'L’antenne sur le toit': ({ text }) => {
    const away = num(text.match(new RegExp(`à \\$${N}\\$\\sm du pied`))[1]);
    const [roof, top] = angles(text);
    return [R1(away * tan(roof)), R1(away * tan(top) - away * tan(roof))];
  },
  // a field in two right triangles: the fence by Pythagoras, then the side opposite the angle at A
  'Le terrain en deux parcelles': ({ text }) => {
    const [ab, bc] = ['AB', 'BC'].map((s) => Number(text.match(new RegExp(`\\$${s} = (\\d+)\\$`))[1]));
    const a = Number(text.match(/\\widehat\{CAD\} = (\d+)\^/)[1]);
    const fence = Math.hypot(ab, bc);
    // whole lengths: a Pythagorean triple (the float is rounded to its whole number, checked against the squares)
    if (Math.round(fence) ** 2 !== ab ** 2 + bc ** 2) throw new Error(`oracle: fence ${fence}`);
    return [R0(fence), R1(fence * tan(a))];
  },
});
