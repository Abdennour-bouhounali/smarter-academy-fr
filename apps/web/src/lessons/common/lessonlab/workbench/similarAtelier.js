/**
 * « L’atelier des triangles semblables » (`tools/SimilarAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART,
 * tested by `similarAtelier.test.js`. Two triangles of a real situation: ABC (the small one, in its unit u1) and its
 * enlargement (in u2; `f` is how many u1 make one u2, so the coefficient k is « side of the big × f ÷ side of ABC »).
 * Here: the situations (true numbers of France today), the geometry (every point computed from the three sides), the
 * angles, the quotients ranked from the shortest side, the pose of the copy he moves, the tiles of an enlargement,
 * a triangle built from two angles, the detective's two lists of numbers, and every sentence the screen says.
 * A triangle's sides are written [AB, BC, CA]: side j joins vertex j and vertex j + 1, it faces vertex j + 2.
 * Facts only: nothing here judges.
 */

export const NB = ' ';
const NNB = ' ';
const DEG = 180 / Math.PI;

const round = (v, p = 9) => Math.round(v * 10 ** p) / 10 ** p;
/** Two numbers equal up to the float's noise. */
export const same = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(1, Math.abs(a), Math.abs(b));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ───────────────────────── numbers in French ─────────────────────────

/** Has the number at most `digits` decimals? */
const isExact = (v, digits = 2) => Math.abs(v * 10 ** digits - Math.round(v * 10 ** digits)) < 1e-6;
/** A number as TeX, rounded to `digits` decimals: French comma, thousands grouped by a thin space. */
export function numTex(v, digits = 2) {
  const r = Math.round(v * 10 ** digits) / 10 ** digits;
  const [a, b = ''] = Math.abs(r).toFixed(digits).split('.');
  const whole = a.replace(/\B(?=(\d{3})+$)/g, '\\,');
  const dec = b.replace(/0+$/, '');
  return `${r < 0 && !same(r, 0) ? '-' : ''}${whole}${dec ? `{,}${dec}` : ''}`;
}
/** The same number as plain text (a thin no-break space between thousands). */
export const numText = (v, digits = 2) => numTex(v, digits).replace(/\\,/g, NNB).replace('{,}', ',');
/** A length: exact, or its first two decimals followed by « … ». */
export const lenTex = (v) => (isExact(v) ? numTex(v) : `${numTex(Math.floor(v * 100) / 100)}\\ldots`);
/** « = 7,5 » or « ≈ 7,53 »: the end of a calculation. */
export const eqTex = (v) => `${isExact(v) ? '=' : '\\approx'} ${numTex(v)}`;
/** A quotient: a short decimal, else a fraction of small terms, else « ≈ ». */
export function ratioTex(v) {
  if (isExact(v)) return numTex(v);
  for (let d = 2; d <= 12; d += 1) if (isExact(v * d, 0) && v * d < 10000) return `\\dfrac{${numTex(v * d)}}{${d}}`;
  return `${numTex(Math.floor(v * 100) / 100)}\\ldots`;
}
/** An angle in degrees: whole, or rounded to a tenth with « ≈ ». */
export const angTex = (d) => (isExact(d, 0) ? `${numTex(d, 0)}^\\circ` : `\\approx ${numTex(d, 1)}^\\circ`);
export const hat = (n) => `\\widehat{${n}}`;
/** The three angles of a triangle: « \widehat{A} = 90^\circ \quad \widehat{B} \approx 33{,}7^\circ … ». */
export const anglesTex = (t) =>
  t.ang.map((v, i) => `${hat(t.names[i])} ${isExact(v, 0) ? '= ' : ''}${angTex(v)}`).join('\\quad ');

// ───────────────────────── one triangle ─────────────────────────

export const isTriangle = ([a, b, c]) =>
  a > 0 && b > 0 && c > 0 && a < b + c - 1e-9 && b < a + c - 1e-9 && c < a + b - 1e-9;
/** Its vertices from its sides [AB, BC, CA]: A at the origin, B on the x-axis, C above (y up). */
export function placeTri([ab, bc, ca]) {
  const x = (ab * ab + ca * ca - bc * bc) / (2 * ab);
  return [
    { x: 0, y: 0 },
    { x: ab, y: 0 },
    { x, y: Math.sqrt(Math.max(0, ca * ca - x * x)) },
  ];
}
/** Its angles at A, B, C in degrees. */
export function anglesOf([ab, bc, ca]) {
  const at = (opp, p, q) => Math.acos(clamp((p * p + q * q - opp * opp) / (2 * p * q), -1, 1)) * DEG;
  return [at(bc, ab, ca), at(ca, ab, bc), at(ab, bc, ca)];
}
export const areaOf = ([a, b, c]) => {
  const p = (a + b + c) / 2;
  return Math.sqrt(Math.max(0, p * (p - a) * (p - b) * (p - c)));
};
export const centroid = (P) => ({ x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3 });
/** The name of side j of a triangle named `names` (letters in alphabetical order: « DF », never « FD »). */
export const sideName = (names, j) => [names[j], names[(j + 1) % 3]].sort().join('');
/** The side facing vertex i. */
export const facing = (i) => (i + 1) % 3;
/** The indices of the sides, shortest first. */
export const order = (s) => [0, 1, 2].sort((p, q) => s[p] - s[q] || p - q);

/** A triangle: its names, sides, angles, side names. */
export const triOf = (names, s) => ({ names, s, ang: anglesOf(s), sides: [0, 1, 2].map((j) => sideName(names, j)) });

// ───────────────────────── the situations ─────────────────────────

const hyp = (a, b) => Math.hypot(a, b);
const times = (k, f) => (x) => (x * k) / f;
/** « 2 parties » / « 1 partie »: a unit after a number, with its no-break space. */
const u = (v, unit) => `$${numTex(v)}$${NB}${unit}`;

/**
 * The wall. Each: `small` [AB, BC, CA] in u1; `big` its enlargement in u2, names `names2` (names2[i] is the homologue of
 * A, B, C in turn), k the coefficient (big × f ÷ small); `twin` a triangle that LOOKS like the big one and is not;
 * `turn`/`flip` how the copy lies at first; `bench` the measuring bench of « Dans la vraie vie » (x he sets, y what it
 * gives, `say` the sentence). The first, « À moi », is the free mode: its triangle is his (`freeSit`).
 */
export const SITUATIONS = [
  {
    id: 'free',
    pic: 'free',
    name: 'À moi',
    line: 'Ton triangle, ton coefficient',
    u1: 'cm',
    u2: 'cm',
    f: 1,
    small: [4, 6, 5],
    k: 1.5,
    big: [6, 9, 7.5],
    names2: 'DEF',
    twin: { name: 'Un côté de travers', big: [6, 9, 8] },
    turn: 135,
    flip: true,
    bench: null,
  },
  {
    id: 'shadow',
    pic: 'shadow',
    name: 'L’ombre de la pyramide',
    line: 'Un bâton et son ombre',
    u1: 'm',
    u2: 'm',
    f: 1,
    small: [2, 3, hyp(2, 3)],
    k: 73,
    big: [146, 219, hyp(146, 219)],
    names2: 'FDE',
    twin: { name: 'L’ombre mesurée à une autre heure', big: [146, 250, hyp(146, 250)] },
    turn: 210,
    flip: false,
    bench: {
      x0: 219,
      min: 150,
      max: 300,
      step: 3,
      unit: 'm',
      label: 'ombre de la pyramide',
      calc: (x) => (x * 2) / 3,
      say: (x, y) =>
        `Yanis plante un bâton de ${u(2, 'm')}${NNB}; son ombre mesure ${u(3, 'm')}. L’ombre de la pyramide mesure ${u(x, 'm')}${NB}: sa hauteur est $${numTex(x)} \\times 2 \\div 3 ${eqTex(y)}$${NB}m.`,
    },
  },
  {
    id: 'kheops',
    pic: 'kheops',
    name: 'La maquette de Khéops',
    line: `Une face, au 1/500`,
    u1: 'cm',
    u2: 'm',
    f: 100,
    small: [46, 43.8, 43.8],
    k: 500,
    big: [230, 219, 219],
    names2: 'DEF',
    twin: { name: 'Une face de la pyramide du Louvre', big: [35.4, 33, 33] },
    turn: 75,
    flip: false,
    bench: {
      x0: 43.8,
      min: 10,
      max: 60,
      step: 0.2,
      unit: 'cm',
      label: 'sur la maquette',
      calc: times(500, 100),
      say: (x, y) =>
        `Zoé mesure ${u(x, 'cm')} sur la maquette au $\\dfrac{1}{500}$${NB}: en vrai, $${numTex(x)} \\times 500 = ${numTex(x * 500)}$${NB}cm, soit ${u(y, 'm')}.`,
    },
  },
  {
    id: 'map',
    pic: 'map',
    name: `La carte au 1/25${NNB}000`,
    line: 'Le collège, le stade, le lac',
    u1: 'cm',
    u2: 'km',
    f: 100000,
    small: [4, 6, 8],
    k: 25000,
    big: [1, 1.5, 2],
    names2: 'EFD',
    twin: { name: 'Les distances lues au podomètre', big: [1.1, 1.5, 2] },
    turn: 300,
    flip: true,
    bench: {
      x0: 6,
      min: 1,
      max: 20,
      step: 0.5,
      unit: 'cm',
      label: 'sur la carte',
      calc: times(25000, 100000),
      say: (x, y) =>
        `Chloé mesure ${u(x, 'cm')} sur la carte${NNB}: en vrai, $${numTex(x)} \\times 25\\,000 = ${numTex(x * 25000)}$${NB}cm, soit ${u(y, 'km')} à pied.`,
    },
  },
  {
    id: 'photo',
    pic: 'photo',
    name: 'La photo et son tirage',
    line: `De l’écran au tirage 10${NB}×${NB}15`,
    u1: 'cm',
    u2: 'cm',
    f: 1,
    small: [3, 4.5, 6],
    k: 5 / 3,
    big: [5, 7.5, 10],
    names2: 'DFE',
    twin: { name: 'Le tirage recadré', big: [5, 7, 10] },
    turn: 165,
    flip: true,
    bench: {
      x0: 4.5,
      min: 1,
      max: 9,
      step: 0.5,
      unit: 'cm',
      label: 'sur l’écran',
      calc: times(5, 3),
      say: (x, y) =>
        `La photo fait $6 \\times 9$${NB}cm sur l’écran, $10 \\times 15$${NB}cm sur le tirage. ${u(x, 'cm')} de l’écran deviennent $${numTex(x)} \\times \\dfrac{5}{3} ${eqTex(y)}$${NB}cm.`,
    },
  },
  {
    id: 'plane',
    pic: 'plane',
    name: 'L’avion en papier',
    line: `Le patron agrandi à 150${NB}%`,
    u1: 'cm',
    u2: 'cm',
    f: 1,
    small: [8, 12, 16],
    k: 1.5,
    big: [12, 18, 24],
    names2: 'EDF',
    twin: { name: 'Le patron recopié à la main', big: [12, 18, 25] },
    turn: 45,
    flip: false,
    bench: {
      x0: 12,
      min: 2,
      max: 30,
      step: 1,
      unit: 'cm',
      label: 'sur le patron',
      calc: times(1.5, 1),
      say: (x, y) =>
        `Lucas agrandit le patron de son avion à $150\\,\\%$${NB}: un pli de ${u(x, 'cm')} devient $${numTex(x)} \\times 1{,}5 ${eqTex(y)}$${NB}cm.`,
    },
  },
  {
    id: 'truss',
    pic: 'truss',
    name: 'La charpente et son plan',
    line: 'Le plan au 1/50',
    u1: 'cm',
    u2: 'm',
    f: 100,
    small: [16, 10, 10],
    k: 50,
    big: [8, 5, 5],
    names2: 'DEF',
    twin: { name: 'La charpente du garage, plus plate', big: [8, 4.5, 4.5] },
    turn: 330,
    flip: true,
    bench: {
      x0: 10,
      min: 2,
      max: 30,
      step: 0.5,
      unit: 'cm',
      label: 'sur le plan',
      calc: times(50, 100),
      say: (x, y) =>
        `Gabriel lit ${u(x, 'cm')} sur le plan au $\\dfrac{1}{50}$${NB}: la poutre mesure $${numTex(x)} \\times 50 = ${numTex(x * 50)}$${NB}cm, soit ${u(y, 'm')}.`,
    },
  },
  {
    id: 'sail',
    pic: 'sail',
    name: 'La voile et sa maquette',
    line: 'Le voilier au 1/20',
    u1: 'cm',
    u2: 'm',
    f: 100,
    small: [25, 12.5, 27.5],
    k: 20,
    big: [5, 2.5, 5.5],
    names2: 'FED',
    twin: { name: 'La voile d’un autre bateau', big: [5, 3, 5.5] },
    turn: 105,
    flip: true,
    bench: {
      x0: 25,
      min: 5,
      max: 40,
      step: 0.5,
      unit: 'cm',
      label: 'sur la maquette',
      calc: times(20, 100),
      say: (x, y) =>
        `Jade mesure ${u(x, 'cm')} sur la voile de la maquette au $\\dfrac{1}{20}$${NB}: la vraie voile a $${numTex(x)} \\times 20 = ${numTex(x * 20)}$${NB}cm, soit ${u(y, 'm')}.`,
    },
  },
  {
    id: 'pizza',
    pic: 'pizza',
    name: 'La part de pizza',
    line: `26${NB}cm ou 39${NB}cm de diamètre`,
    u1: 'cm',
    u2: 'cm',
    f: 1,
    small: [13, 10, 13],
    k: 1.5,
    big: [19.5, 15, 19.5],
    names2: 'DEF',
    twin: { name: 'Une part de la grande coupée en 6', big: [19.5, 19.5, 19.5] },
    turn: 240,
    flip: false,
    bench: {
      x0: 39,
      min: 26,
      max: 52,
      step: 1,
      unit: 'cm',
      label: 'diamètre de la grande',
      calc: (x) => 60 * (x / 26) ** 2,
      say: (x, y) =>
        `Emma compare${NNB}: une part de la pizza de ${u(26, 'cm')} a une aire de ${u(60, 'cm²')}. Pour une pizza de ${u(x, 'cm')}, $k = \\dfrac{${numTex(x)}}{26}$ et l’aire de la part vaut $60 \\times k^2 ${eqTex(y)}$${NB}cm².`,
    },
  },
  {
    id: 'sign',
    pic: 'sign',
    name: 'Le panneau de danger',
    line: `Côté 1${NB}m ou 1,5${NB}m`,
    u1: 'cm',
    u2: 'cm',
    f: 1,
    small: [100, 100, 100],
    k: 1.5,
    big: [150, 150, 150],
    names2: 'EFD',
    twin: { name: 'Un panneau dessiné de travers', big: [150, 150, 120] },
    turn: 20,
    flip: false,
    bench: {
      x0: 150,
      min: 50,
      max: 200,
      step: 10,
      unit: 'cm',
      label: 'côté du panneau',
      calc: (x) => 3 * x,
      say: (x, y) =>
        `Un panneau de ${u(x, 'cm')} de côté${NB}: $k = \\dfrac{${numTex(x)}}{100}$, ses trois angles restent à $60^\\circ$ et son périmètre vaut $3 \\times ${numTex(x)} = ${numTex(y)}$${NB}cm.`,
    },
  },
  {
    id: 'tent',
    pic: 'tent',
    name: 'La tente canadienne',
    line: 'Deux places ou quatre places',
    u1: 'm',
    u2: 'm',
    f: 1,
    small: [1.5, 1.25, 1.25],
    k: 1.6,
    big: [2.4, 2, 2],
    names2: 'DEF',
    twin: { name: 'La tente d’à côté, plus pointue', big: [2.4, 2.2, 2.2] },
    turn: 200,
    flip: false,
    bench: {
      x0: 2.4,
      min: 1.5,
      max: 3.6,
      step: 0.3,
      unit: 'm',
      label: 'largeur de la grande',
      calc: (x) => x / 1.5,
      say: (x, y) =>
        `La tente de Léa fait ${u(1.5, 'm')} de large et ${u(1, 'm')} de haut. Une tente de même forme, large de ${u(x, 'm')}${NB}: $k = \\dfrac{${numTex(x)}}{1{,}5}$, sa hauteur est $1 \\times k ${eqTex(y)}$${NB}m.`,
    },
  },
  {
    id: 'ramp',
    pic: 'ramp',
    name: 'Le tremplin du skatepark',
    line: 'Le petit et le grand',
    u1: 'm',
    u2: 'm',
    f: 1,
    small: [0.75, 0.4, 0.85],
    k: 2,
    big: [1.5, 0.8, 1.7],
    names2: 'FDE',
    twin: { name: 'Le tremplin plus raide', big: [1.5, 1, hyp(1.5, 1)] },
    turn: 140,
    flip: true,
    bench: {
      x0: 0.8,
      min: 0.2,
      max: 1.6,
      step: 0.1,
      unit: 'm',
      label: 'hauteur du grand',
      calc: (x) => (x / 0.4) * 0.75,
      say: (x, y) =>
        `Le petit tremplin d’Adam${NB}: ${u(0.4, 'm')} de haut, ${u(0.75, 'm')} au sol. Un tremplin de même pente, haut de ${u(x, 'm')}, prend $0{,}75 \\times \\dfrac{${numTex(x)}}{0{,}4} ${eqTex(y)}$${NB}m au sol.`,
    },
  },
  {
    id: 'copier',
    pic: 'copier',
    name: `La photocopie à 141${NB}%`,
    line: 'Une feuille A4 devient A3',
    u1: 'cm',
    u2: 'cm',
    f: 1,
    small: [8, 6, 10],
    k: 1.41,
    big: [11.28, 8.46, 14.1],
    names2: 'DEF',
    twin: { name: 'La copie étirée en largeur', big: [11.28, 6, hyp(11.28, 6)] },
    turn: 260,
    flip: true,
    bench: {
      x0: 21,
      min: 1,
      max: 30,
      step: 0.5,
      unit: 'cm',
      label: 'sur la feuille A4',
      calc: times(1.41, 1),
      say: (x, y) =>
        `Noah photocopie à $141\\,\\%$${NB}: ${u(x, 'cm')} deviennent $${numTex(x)} \\times 1{,}41 ${eqTex(y)}$${NB}cm. La largeur de l’A4, ${u(21, 'cm')}, devient presque les ${u(29.7, 'cm')} de l’A3.`,
    },
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/** « À moi »: his triangle (whole sides) and his coefficient; its twin has its third side one unit longer. */
export const FREE_K = [0.5, 0.75, 1.25, 1.5, 2, 2.5, 3];
export function freeSit(sides, k) {
  const base = SITUATIONS[0];
  const big = sides.map((v) => round(v * k));
  return { ...base, small: sides, k, big, twin: { ...base.twin, big: [big[0], big[1], round(big[2] + 1)] } };
}
/** A side of his triangle set to v, kept a strict triangle and between 2 and 12. */
export function setFreeSide(sides, j, v) {
  const next = sides.map((x, i) => (i === j ? clamp(Math.round(v), 2, 12) : x));
  return isTriangle(next) ? next : sides;
}

/** The two triangles at work: ABC and the big one (or its twin), the quotients ranked from the shortest side. */
export function pairOf(sit, twin = false) {
  const t1 = triOf('ABC', sit.small);
  const t2 = triOf(sit.names2, twin ? sit.twin.big : sit.big);
  const o1 = order(t1.s);
  const o2 = order(t2.s);
  const ranked = o1.map((i1, n) => ({ i1, i2: o2[n], q: (t2.s[o2[n]] * sit.f) / t1.s[i1] }));
  const eq = [same(ranked[0].q, ranked[1].q), same(ranked[1].q, ranked[2].q)];
  const classes = [];
  t1.ang.forEach((a) => {
    if (!classes.some((c) => same(c, a))) classes.push(a);
  });
  const classOf = (a) => classes.findIndex((c) => Math.abs(c - a) < 1e-6);
  return {
    t1,
    t2,
    f: sit.f,
    ranked,
    eq,
    prop: eq[0] && eq[1],
    // the colour of each angle: one per different angle of ABC; an angle of the other wears it only when EQUAL
    c1: t1.ang.map(classOf),
    c2: t2.ang.map(classOf),
  };
}
/** The chain of the three quotients, ranked: « \dfrac{DE}{AB} = \dfrac{EF}{BC} = \dfrac{DF}{AC} = 1{,}5 », ≠ where they differ. */
export function chainTex(P, withValues = false) {
  const parts = P.ranked.map((r) =>
    withValues
      ? `\\dfrac{${lenTex(P.t2.s[r.i2] * P.f)}}{${lenTex(P.t1.s[r.i1])}}`
      : `\\dfrac{${P.t2.sides[r.i2]}}{${P.t1.sides[r.i1]}}`,
  );
  if (P.prop) return `${parts.join(' = ')} = ${ratioTex(P.ranked[0].q)}`;
  return P.ranked.map((r, n) => `${parts[n]} = ${ratioTex(r.q)}`).join('\\qquad ');
}

// ───────────────────────── « Superposer »: the copy he moves ─────────────────────────

/** The board of « Superposer » (SVG units = px): ABC sits centred on c1. */
export const COVER = { w: 530, h: 270, c1: { x: 150, y: 135 }, box: 180 };
/** The pixels per u1 that make ABC hold in a box of `box` px (its height at most 0.9 of it). */
export function fitOf(s, box) {
  const P = placeTri(s);
  const xs = P.map((p) => p.x);
  const ys = P.map((p) => p.y);
  return Math.min(box / (Math.max(...xs) - Math.min(...xs)), (0.9 * box) / (Math.max(...ys) - Math.min(...ys)));
}
/**
 * The triangle of sides `s` drawn on screen (y down): its centre of gravity at (x, y), scale g px per unit, turned by
 * `rot` degrees (clockwise), mirrored when sx = −1 (between −1 and 1 while it turns over).
 */
export function drawTri(s, { x, y, g, rot = 0, sx = 1 }) {
  const P = placeTri(s);
  const G = centroid(P);
  const th = (rot * Math.PI) / 180;
  const c = Math.cos(th);
  const si = Math.sin(th);
  return P.map((p) => {
    const lx = (p.x - G.x) * g * sx;
    const ly = -(p.y - G.y) * g;
    return { x: x + lx * c - ly * si, y: y + lx * si + ly * c };
  });
}
const NICE = [1, 1.2, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8];
/** The divisors « ÷ r » his copy can be reduced by: round numbers around k, and k itself. */
export function ladderOf(k) {
  const out = [k];
  for (let e = -2; e <= 5; e += 1)
    for (const m of NICE) {
      const v = round(m * 10 ** e);
      if (v >= k / 2.6 && v <= k * 2.6 && !out.some((w) => same(w, v))) out.push(v);
    }
  return out.sort((a, b) => a - b);
}
/** The rung of the ladder nearest to r (on a log scale). */
export const snapR = (r, ladder) =>
  ladder.reduce((best, v) => (Math.abs(Math.log(v / r)) < Math.abs(Math.log(best / r)) ? v : best), ladder[0]);
/** One rung up (d = 1, the copy smaller) or down. */
export function stepR(r, d, ladder) {
  const i = ladder.indexOf(snapR(r, ladder));
  return ladder[clamp(i + d, 0, ladder.length - 1)];
}
/** The pose of the copy on arrival: on the right, turned, maybe turned over, one rung too small (it holds on its half of the board). */
export function startPose(sit) {
  const L = ladderOf(sit.k);
  const i = L.findIndex((v) => same(v, sit.k));
  return { x: 395, y: 135, rot: sit.turn, flip: sit.flip, r: L[Math.min(L.length - 1, i + 1)] };
}
const SNAP_PX = 18;
/** Its turn in [0, 360). */
export const turnOf = (rot) => ((Math.round(rot) % 360) + 360) % 360;
/** What « Superposer » reads: the scale of each, the three bars (the copy's side ÷ the side of ABC), cover or not. */
export function coverOf(sit, P, pose) {
  const g1 = fitOf(sit.small, COVER.box);
  const g2 = (g1 * sit.f) / pose.r;
  const bars = P.ranked.map((r) => r.q / pose.r);
  const sized = P.prop && same(pose.r, sit.k);
  const placed = Math.hypot(pose.x - COVER.c1.x, pose.y - COVER.c1.y) < 0.5;
  const upright = turnOf(pose.rot) === 0 && !pose.flip;
  return { g1, g2, bars, sized, placed, upright, covers: sized && placed && upright };
}
/** Bring the copy onto ABC when it is close enough (after a drag, a nudge). */
export const snapPose = (pose) =>
  Math.hypot(pose.x - COVER.c1.x, pose.y - COVER.c1.y) < SNAP_PX ? { ...pose, ...COVER.c1 } : pose;

// ───────────────────────── « Agrandir »: tiles ─────────────────────────

export const SCALE_KS = [0.5, 1, 1.5, 2, 2.5, 3];
/**
 * The image of ABC by k (a multiple of ½) from A, paved by copies of ABC (whole k) or of ABC halved (a quarter of its
 * area, k not whole): [{ pts, up }] in the triangle's own coordinates (y up), and how many.
 */
export function tilesOf(s, k) {
  const [A, B, C] = placeTri(s);
  const whole = Number.isInteger(k);
  const m = whole ? k : Math.round(2 * k);
  const t = whole ? 1 : 0.5;
  const U = { x: (B.x - A.x) * t, y: (B.y - A.y) * t };
  const V = { x: (C.x - A.x) * t, y: (C.y - A.y) * t };
  const at = (i, j) => ({ x: A.x + i * U.x + j * V.x, y: A.y + i * U.y + j * V.y });
  const tiles = [];
  for (let i = 0; i < m; i += 1)
    for (let j = 0; i + j < m; j += 1) {
      tiles.push({ pts: [at(i, j), at(i + 1, j), at(i, j + 1)], up: true });
      if (i + j <= m - 2) tiles.push({ pts: [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], up: false });
    }
  return { tiles, count: m * m, quarter: !whole, area: k * k };
}

// ───────────────────────── « Deux angles » ─────────────────────────

/** A triangle from two angles and the side between them: Â = a at the first vertex, B̂ = b at the second, AB = base. */
export function fromAngles(a, b, base) {
  const c = 180 - a - b;
  const sin = (d) => Math.sin(d / DEG);
  return { s: [base, (base * sin(a)) / sin(c), (base * sin(b)) / sin(c)], ang: [a, b, c] };
}
/** The two angles he may set: each 10° at least, their sum 170° at most. */
export const angleRange = (other) => [10, 170 - other];
/** Do the two triangles have the same three angles? */
export const sameAngles = (p, q) => {
  const x = [...p].sort((m, n) => m - n);
  const y = [...q].sort((m, n) => m - n);
  return x.every((v, i) => Math.abs(v - y[i]) < 1e-6);
};
/**
 * The second triangle laid on the first along AB: its smallest angle on the smallest of ABC, and so on (the angles
 * ranked); the third vertex lands on C exactly when the angles are the same → its angles at A and at B.
 */
export function laidAngles(ang1, ang2) {
  const o1 = [0, 1, 2].sort((p, q) => ang1[p] - ang1[q] || p - q);
  const o2 = [0, 1, 2].sort((p, q) => ang2[p] - ang2[q] || p - q);
  const matched = [];
  o1.forEach((i, n) => {
    matched[i] = ang2[o2[n]];
  });
  return [matched[0], matched[1]];
}
/** Where the two angles of each triangle start: the angles of the situation's two triangles, rounded. */
export function twoStart(sit) {
  const a1 = anglesOf(sit.small).map((v) => Math.round(v));
  const fit = (p, q) => (p + q > 170 ? [p, 170 - p] : [p, q]);
  const [x, y] = fit(Math.max(10, a1[0]), Math.max(10, a1[1]));
  return { a1: x, b1: y, a2: y, b2: x, base2: 7 };
}

// ───────────────────────── « Détective » ─────────────────────────

/** Three numbers against three: paired ranked (smallest with smallest) or in the order given; their quotients. */
export function detective(a, b, f, ranked) {
  const ia = ranked ? order(a) : [0, 1, 2];
  const ib = ranked ? order(b) : [0, 1, 2];
  const pairs = ia.map((i, n) => ({ a: a[i], b: b[ib[n]], q: (b[ib[n]] * f) / a[i], ia: i, ib: ib[n] }));
  const eq = [same(pairs[0].q, pairs[1].q), same(pairs[1].q, pairs[2].q)];
  return { pairs, eq, prop: eq[0] && eq[1], triA: isTriangle(a), triB: isTriangle(b) };
}
/** The second list as it is first given: the big triangle's sides, shuffled (so that the order given misleads). */
export const detStart = (sit, twin) => {
  const b = twin ? sit.twin.big : sit.big;
  return { a: [...sit.small], b: [b[1], b[2], b[0]] };
};
/** A number of the detective, one notch up or down: steps of a tenth of its order of size, never under 0,01. */
export function nudge(v, d) {
  const step = 10 ** (Math.floor(Math.log10(Math.max(v, 0.01))) - 1);
  return Math.max(0.01, round(Math.round((v + d * step) / step) * step, 6));
}
/** The chain of the detective: « \dfrac{6}{4} = \dfrac{7{,}5}{5} = \dfrac{9}{6} = 1{,}5 », with ≠ where it breaks. */
export function detTex(D, f) {
  const fr = (p) => `\\dfrac{${lenTex(p.b * f)}}{${lenTex(p.a)}}`;
  return (
    D.pairs.reduce((t, p, n) => (n === 0 ? fr(p) : `${t} ${D.eq[n - 1] ? '=' : '\\neq'} ${fr(p)}`), '') +
    (D.prop ? ` = ${ratioTex(D.pairs[0].q)}` : '')
  );
}

// ───────────────────────── « Homologues »: the links he draws ─────────────────────────

/** A link from vertex i of ABC to vertex j of the other; a new link replaces any that used either vertex. */
export const addLink = (links, i, j) =>
  [...links.filter(([p, q]) => p !== i && q !== j), [i, j]].sort((x, y) => x[0] - y[0]);
/** The links by the angles ranked: the smallest angle with the smallest… */
export function rankLinks(P) {
  const o1 = [0, 1, 2].sort((p, q) => P.t1.ang[p] - P.t1.ang[q] || p - q);
  const o2 = [0, 1, 2].sort((p, q) => P.t2.ang[p] - P.t2.ang[q] || p - q);
  return o1.map((i, n) => [i, o2[n]]).sort((x, y) => x[0] - y[0]);
}
/** What each link reads: the two angles, equal or not; the sides they face; their quotient. */
export const rowOf = (P, [i, j]) => ({
  i,
  j,
  eqAngle: Math.abs(P.t1.ang[i] - P.t2.ang[j]) < 1e-6,
  s1: P.t1.sides[facing(i)],
  s2: P.t2.sides[facing(j)],
  q: (P.t2.s[facing(j)] * P.f) / P.t1.s[facing(i)],
});
/** The links as the walk reads them: « A:E|B:F ». */
export const linksKey = (P, links) => links.map(([i, j]) => `${P.t1.names[i]}:${P.t2.names[j]}`).join('|');
/** The links he draws at first: the largest angles of both. */
export const firstLinks = (P) => {
  const r = rankLinks(P);
  const i = [0, 1, 2].sort((p, q) => P.t1.ang[q] - P.t1.ang[p] || p - q)[0];
  return r.filter(([p]) => p === i);
};

// ───────────────────────── the words of each view ─────────────────────────

export function coverWords(P, pose, C) {
  const out = [`La copie ${P.t2.names} est réduite${NB}: ses longueurs sont divisées par $${numTex(pose.r)}$.`];
  out.push(
    P.prop
      ? `Ses trois quotients sont égaux${NB}: les trois barres bougent ensemble.`
      : `Ses trois quotients ne sont pas égaux${NB}: les barres ne bougent pas ensemble.`,
  );
  if (C.covers) out.push(`Posée sur ABC, elle le recouvre exactement${NB}: même forme, même taille.`);
  else if (!P.prop) out.push(`Aucune taille ne la fait coïncider avec ABC${NB}: ses angles ne sont pas ceux de ABC.`);
  else if (!C.sized)
    out.push(`Elle n’a pas encore la taille de ABC${NB}: regarde les barres et le trait «${NB}même longueur${NB}».`);
  else if (!C.upright) out.push(`Elle a la taille de ABC. Tourne-la, retourne-la si besoin, puis pose-la dessus.`);
  else out.push(`Elle a la taille de ABC et le bon sens${NB}: pose-la dessus.`);
  return out;
}
export function scaleWords(sit, k, T) {
  const P = triOf('ABC', sit.small);
  const per = P.s.reduce((t, v) => t + v, 0);
  const area = areaOf(P.s);
  return [
    `Chaque longueur est multipliée par $${numTex(k)}$${NB}: le périmètre passe de $${lenTex(per)}$ à $${lenTex(per * k)}$${NB}${sit.u1}.`,
    `Les angles ne changent pas${NB}: $${P.ang.map((a) => angTex(a)).join(' \\,;\\, ')}$.`,
    T.quarter
      ? `L’image est pavée par $${T.count}$ quarts de ABC${NB}: son aire est $${numTex(k)}^2 = ${numTex(T.area)}$ fois celle de ABC.`
      : `L’image est pavée par $${T.count}$ triangles comme ABC${NB}: son aire est $${numTex(k)}^2 = ${numTex(T.area)}$ fois celle de ABC.`,
    `Aire de ABC $${eqTex(area)}$${NB}${sit.u1}², aire de l’image $${eqTex(area * k * k)}$${NB}${sit.u1}².`,
  ];
}
export function pairWords(P, links) {
  if (!links.length) return [`Glisse d’un angle de ABC vers un angle de ${P.t2.names}, ou touche l’un puis l’autre.`];
  const rows = links.map((l) => rowOf(P, l));
  const out = rows.map((r) =>
    r.eqAngle
      ? `$${hat(P.t1.names[r.i])} = ${hat(P.t2.names[r.j])}$${NB}: les côtés en face, $${r.s1}$ et $${r.s2}$, sont homologues.`
      : `$${hat(P.t1.names[r.i])}$ et $${hat(P.t2.names[r.j])}$ ne sont pas égaux.`,
  );
  if (rows.length === 3) {
    const all = rows.every((r) => same(r.q, rows[0].q));
    out.push(
      all
        ? `Les trois quotients sont égaux à $${ratioTex(rows[0].q)}$${NB}: c’est le coefficient.`
        : `Les trois quotients ne sont pas tous égaux.`,
    );
  }
  return out;
}
export function twoWords(similar) {
  return [
    `Deux angles choisis, le troisième suit${NB}: la somme des trois vaut $180^\\circ$.`,
    similar
      ? `Les deux triangles ont les mêmes angles${NB}: posé sur ABC, DEF le recouvre et ses côtés sont proportionnels.`
      : `Les angles ne sont pas les mêmes${NB}: posé sur ABC, le troisième sommet de DEF tombe ailleurs.`,
    `La longueur de $DE$ change la taille, jamais les angles.`,
  ];
}
export function detWords(D, ranked) {
  const out = [];
  if (!D.triA || !D.triB)
    out.push(`Attention${NB}: ${!D.triA ? 'la première liste' : 'la deuxième liste'} ne forme pas un triangle.`);
  out.push(
    ranked
      ? `Rangés du plus petit au plus grand, chaque nombre va avec celui de même rang.`
      : `Dans l’ordre donné, les nombres ne vont pas forcément ensemble.`,
  );
  out.push(
    D.prop
      ? `Les trois quotients sont égaux${NB}: les longueurs sont proportionnelles.`
      : `Les trois quotients ne sont pas tous égaux${NB}: les longueurs ne sont pas proportionnelles.`,
  );
  return out;
}
