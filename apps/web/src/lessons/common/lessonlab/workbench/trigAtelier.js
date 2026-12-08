/**
 * « L’ATELIER DU TRIANGLE RECTANGLE » — the mathematics and the words of the workbench's tool `trig-atelier`
 * (`tools/TrigAtelier.jsx`), the atelier of the chapter « Trigonométrie ». PURE: no React, no DOM.
 *
 * ONE triangle ABC, right-angled at B: A on the ground, B the foot, C the top. It is set by the angle at A (degrees)
 * and its hypotenuse AC. Items: `d` = AB, `h` = BC, `L` = AC, `a` = the angle BAC, `c` = the angle ACB.
 * Five views read the same triangle: the names of its sides, the three quotients, a length, an angle, the whole triangle.
 * A length he reads is rounded to the tenth, and what is computed from it is computed from what is WRITTEN.
 */
export const NB = ' ';
export const NN = ' ';
const rad = (x) => (x * Math.PI) / 180;
const deg = (x) => (x * 180) / Math.PI;
export const round = (v, digits = 1) => Math.round(v * 10 ** digits) / 10 ** digits;

/** A number in French text (comma) and in a formula. */
export const numText = (v, digits = 1) => String(round(v, digits)).replace('.', ',');
export const numTex = (v, digits = 1) => String(round(v, digits)).replace('.', '{,}');

export const SIDES = ['d', 'h', 'L'];
export const SIDE = { d: 'AB', h: 'BC', L: 'AC' };
export const ANGLE = { a: '\\widehat{BAC}', c: '\\widehat{ACB}' };
export const ROLE_NAME = { hyp: 'hypoténuse', adj: 'côté adjacent', opp: 'côté opposé' };
export const LINES = ['cos', 'sin', 'tan'];
export const LINE_NAME = ['cosinus', 'sinus', 'tangente'];
/** The two roles a line divides: [top, bottom]. */
export const LINE_ROLES = [
  ['adj', 'hyp'],
  ['opp', 'hyp'],
  ['opp', 'adj'],
];
const FN = [Math.cos, Math.sin, Math.tan];
const INV = [Math.acos, Math.asin, Math.atan];
export const ANGLES = [10, 80];
export const HYPS = [2, 60];

/** The triangle of an angle at A and a hypotenuse. */
export const triOf = (a, L) => ({ a, c: 90 - a, L, d: L * Math.cos(rad(a)), h: L * Math.sin(rad(a)) });

/** The role of each side for the angle looked at (`a` or `c`). */
export const rolesOf = (corner) =>
  corner === 'c' ? { d: 'opp', h: 'adj', L: 'hyp' } : { d: 'adj', h: 'opp', L: 'hyp' };
/** The side that plays a role for the angle looked at. */
export const sideOf = (corner, role) => SIDES.find((k) => rolesOf(corner)[k] === role);

/** The three quotients of the angle looked at: [{ line, top, bottom, value }] — sides by their key. */
export const ratiosOf = (T, corner) =>
  LINE_ROLES.map(([top, bottom], line) => {
    const [t, b] = [sideOf(corner, top), sideOf(corner, bottom)];
    return { line, top: t, bottom: b, value: T[t] / T[b] };
  });

/** The line that links two sides for the angle looked at (0 cos, 1 sin, 2 tan). */
export const lineOf = (corner, s1, s2) => {
  const R = rolesOf(corner);
  return LINE_ROLES.findIndex((pair) => pair.includes(R[s1]) && pair.includes(R[s2]));
};

/**
 * A LENGTH from the angle looked at and one length: which line, whether the asked side is on top (he multiplies) or
 * below (he divides), the result. The known length is the one WRITTEN on the figure (to the tenth).
 */
export function lengthStep(T, corner, known, want) {
  const line = lineOf(corner, known, want);
  const top = sideOf(corner, LINE_ROLES[line][0]);
  const onTop = want === top;
  const angle = T[corner];
  const given = round(T[known]);
  const f = FN[line](rad(angle));
  return { line, onTop, angle, given, value: onTop ? given * f : given / f };
}
/** Its two lines of writing: the quotient, then the calculation. */
export function lengthTex(T, corner, known, want) {
  const S = lengthStep(T, corner, known, want);
  const f = `\\${LINES[S.line]} ${numTex(S.angle, 0)}^\\circ`;
  const [top, bottom] = S.onTop ? [SIDE[want], numTex(S.given)] : [numTex(S.given), SIDE[want]];
  return [
    `${f} = \\dfrac{${top}}{${bottom}}`,
    `${SIDE[want]} = ${numTex(S.given)} ${S.onTop ? '\\times' : '\\div'} ${f} \\approx ${numTex(S.value)}`,
  ];
}

/** The pairs of sides an angle is found from. */
export const PAIRS = [
  { id: 'hL', sides: ['h', 'L'] },
  { id: 'dL', sides: ['d', 'L'] },
  { id: 'hd', sides: ['h', 'd'] },
];
/** AN ANGLE from two lengths written on the figure: the line, the quotient, the angle in degrees. */
export function angleStep(T, corner, pairId) {
  const { sides } = PAIRS.find((p) => p.id === pairId) ?? PAIRS[0];
  const line = lineOf(corner, sides[0], sides[1]);
  const top = sideOf(corner, LINE_ROLES[line][0]);
  const bottom = sides.find((k) => k !== top);
  const [vt, vb] = [round(T[top]), round(T[bottom])];
  const quotient = vt / vb;
  return { line, top, bottom, vt, vb, quotient, deg: deg(INV[line](line === 2 ? quotient : Math.min(1, quotient))) };
}
export function angleTex(T, corner, pairId) {
  const S = angleStep(T, corner, pairId);
  return [
    `\\${LINES[S.line]} ${ANGLE[corner]} = \\dfrac{${SIDE[S.top]}}{${SIDE[S.bottom]}} = \\dfrac{${numTex(S.vt)}}{${numTex(S.vb)}}`,
    `${ANGLE[corner]} \\approx ${numTex(S.deg, 0)}^\\circ`,
  ];
}

/** What he may start from to find the whole triangle. */
export const GIVES = [
  { id: 'aL', label: 'Un angle et l’hypoténuse', known: ['a', 'L'] },
  { id: 'ad', label: 'Un angle et un côté', known: ['a', 'd'] },
  { id: 'dh', label: 'Deux côtés', known: ['d', 'h'] },
];
export const TOOL_NAME = {
  given: 'donné',
  sum: 'somme des angles',
  cos: 'cosinus',
  sin: 'sinus',
  tan: 'tangente',
  pythagore: 'Pythagore',
};
/**
 * THE WHOLE TRIANGLE from two data: one row per item, { item, tool, value, tex } — the data first (`given`), then each
 * item found with the tool that finds it. Everything is computed from the data as they are WRITTEN.
 */
export function solveOf(T, giveId) {
  const give = GIVES.find((g) => g.id === giveId) ?? GIVES[0];
  const V = Object.fromEntries(give.known.map((k) => [k, k === 'a' ? round(T.a, 0) : round(T[k])]));
  const rows = give.known.map((k) => ({ item: k, tool: 'given', value: V[k] }));
  const add = (item, tool, value, tex) => rows.push({ item, tool, value, tex });
  const lenTex = (item, tool, from, op) =>
    `${SIDE[item]} = ${numTex(V[from])} ${op} \\${tool} ${numTex(V.a, 0)}^\\circ`;
  if (give.id === 'aL') {
    add('c', 'sum', 90 - V.a, `${ANGLE.c} = 90^\\circ - ${numTex(V.a, 0)}^\\circ`);
    add('d', 'cos', V.L * Math.cos(rad(V.a)), lenTex('d', 'cos', 'L', '\\times'));
    add('h', 'sin', V.L * Math.sin(rad(V.a)), lenTex('h', 'sin', 'L', '\\times'));
  } else if (give.id === 'ad') {
    add('c', 'sum', 90 - V.a, `${ANGLE.c} = 90^\\circ - ${numTex(V.a, 0)}^\\circ`);
    add('h', 'tan', V.d * Math.tan(rad(V.a)), lenTex('h', 'tan', 'd', '\\times'));
    add('L', 'cos', V.d / Math.cos(rad(V.a)), lenTex('L', 'cos', 'd', '\\div'));
  } else {
    add('L', 'pythagore', Math.hypot(V.d, V.h), `AC^2 = ${numTex(V.d)}^2 + ${numTex(V.h)}^2`);
    const a = deg(Math.atan(V.h / V.d));
    add('a', 'tan', a, `\\tan ${ANGLE.a} = \\dfrac{${numTex(V.h)}}{${numTex(V.d)}}`);
    add('c', 'sum', 90 - round(a, 0), `${ANGLE.c} = 90^\\circ - ${numTex(a, 0)}^\\circ`);
  }
  return rows;
}
/** An item's value as it is written: a length to the tenth, an angle to the degree. */
export const itemTex = (item, value, unit) =>
  item === 'a' || item === 'c'
    ? `${ANGLE[item]} ${Number.isInteger(value) ? '=' : '\\approx'} ${numTex(value, 0)}^\\circ`
    : `${SIDE[item]} ${Math.abs(value - round(value)) < 1e-9 ? '=' : '\\approx'} ${numTex(value)}\\text{${NB}${unit}}`;

/**
 * THE WALL OF SITUATIONS. Each is a real right triangle: the angle with the ground, the leaning length, the unit, and
 * the word of each side — `d` on the ground, `h` upright, `L` leaning. The first card is the free mode.
 */
export const SITUATIONS = [
  { id: 'free', icon: '✏️', name: 'À moi', line: 'Ton triangle, tes mesures.', a: 35, L: 10, unit: 'cm' },
  { id: 'zip', icon: '🌲', name: 'La tyrolienne', line: `Un câble de 40${NB}m, tendu à 20° du sol.`, a: 20, L: 40 },
  { id: 'ladder', icon: '🪜', name: 'L’échelle', line: `Une échelle de 6${NB}m contre un mur.`, a: 70, L: 6 },
  { id: 'ramp', icon: '♿', name: 'La rampe', line: `Une rampe d’accès de 6${NB}m, très douce.`, a: 10, L: 6 },
  { id: 'kite', icon: '🪁', name: 'Le cerf-volant', line: `Un fil tendu de 30${NB}m.`, a: 52, L: 30 },
  { id: 'slide', icon: '🛝', name: 'Le toboggan', line: `Une glissière de 5${NB}m.`, a: 35, L: 5 },
  { id: 'mast', icon: '⛵', name: 'Le hauban', line: `Un câble de 18${NB}m retient le mât.`, a: 57, L: 18 },
  { id: 'roof', icon: '🏠', name: 'Le toit', line: `Un pan de toit de 6${NB}m.`, a: 38, L: 6 },
  { id: 'stairs', icon: '🛗', name: 'L’escalator', line: `Un escalator de 9${NB}m entre deux étages.`, a: 30, L: 9 },
  { id: 'shadow', icon: '☀️', name: 'L’ombre', line: `Un rayon de soleil de 12${NB}m jusqu’au sol.`, a: 44, L: 12 },
].map((s) => ({ unit: 'm', ...s }));
const WORDS = {
  free: ['le côté [AB]', 'le côté [BC]', 'le côté [AC]'],
  zip: ['la distance au sol', 'la hauteur de la plateforme', 'le câble'],
  ladder: ['la distance au mur', 'la hauteur atteinte', 'l’échelle'],
  ramp: ['la longueur au sol', 'la hauteur montée', 'la rampe'],
  kite: ['la distance au sol', 'la hauteur du cerf-volant', 'le fil'],
  slide: ['la longueur au sol', 'la hauteur du départ', 'la glissière'],
  mast: ['la distance de l’ancrage', 'la hauteur du mât', 'le hauban'],
  roof: ['la demi-largeur', 'la hauteur du faîtage', 'le pan de toit'],
  stairs: ['la longueur au sol', 'la hauteur entre les étages', 'l’escalator'],
  shadow: ['l’ombre', 'la hauteur du poteau', 'le rayon de soleil'],
};
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
/** The word of a side in a situation. */
export const wordOf = (sitId, side) => (WORDS[sitId] ?? WORDS.free)[SIDES.indexOf(side)];
/** « Dans la vraie vie »: the three lengths of the situation, in words. */
export const lifeLines = (sitId, T, unit) =>
  SIDES.map((k) => {
    const w = wordOf(sitId, k);
    return `${w.charAt(0).toUpperCase()}${w.slice(1)}${NB}: ${numText(T[k])}${NB}${unit}`;
  });

/** The triangle drawn in a box: A, B, C in pixels. `zoom` (0–1] shrinks it around its foot. */
export function placeTri(T, { w, h, padX = 70, padTop = 46, padBottom = 54, zoom = 1 }) {
  const g = Math.min((w - 2 * padX) / T.d, (h - padTop - padBottom) / T.h) * zoom;
  const x0 = (w - T.d * g) / 2;
  const y0 = h - padBottom;
  return { A: { x: x0, y: y0 }, B: { x: x0 + T.d * g, y: y0 }, C: { x: x0 + T.d * g, y: y0 - T.h * g }, g };
}

/** French spaces of a sentence written with plain ones. */
export const french = (s) => s.replace(/ :/g, `${NB}:`).replace(/ ([;?!])/g, `${NN}$1`);
/** The sentence under each view. */
export const viewWords = {
  sides: (corner) =>
    french(
      corner === 'a'
        ? 'Pour l’angle en A : [AC] est en face de l’angle droit, [AB] touche l’angle, [BC] est en face.'
        : 'Pour l’angle en C : [AC] reste l’hypoténuse, [BC] touche l’angle, [AB] est en face.',
    ),
  ratio: () =>
    french('Change la taille : les longueurs changent, les trois quotients restent. Change l’angle : ils bougent.'),
  length: (onTop) =>
    french(
      onTop
        ? 'La longueur cherchée est en haut du quotient : on multiplie.'
        : 'La longueur cherchée est en bas du quotient : on divise.',
    ),
  angle: (line) =>
    french(
      `Deux longueurs donnent ${['le cosinus', 'le sinus', 'la tangente'][line]} ; la calculatrice remonte à l’angle.`,
    ),
  solve: () => french('Deux données suffisent : chaque outil trouve une mesure de plus.'),
};
