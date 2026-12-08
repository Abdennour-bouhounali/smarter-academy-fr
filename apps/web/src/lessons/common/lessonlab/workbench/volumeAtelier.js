/**
 * « L’ATELIER DES VOLUMES » — the mathematics and the words of the workbench's tool `volume-atelier`
 * (`tools/VolumeAtelier.jsx`), the atelier of the lesson on the ball's volume. PURE: no React, no DOM.
 *
 * ONE object of a real situation, made of one, two or three known solids standing on each other (a ball, half a
 * ball, a cylinder, a cone, a box with a square base, a pyramid) — or carved out of the first one (`hole`). It is set
 * by ONE radius `r` and ONE height `h`: a round piece has the radius r, a box or a pyramid the side 2r, a cylinder, a
 * cone, a box, a pyramid the height `k × h` (`k`, 1 by default). Four views read the same object: its ball, its exact
 * value and its rounding, its parts taken apart, the sum or the difference of their volumes.
 */
export const NB = '\u00a0';
export const NN = '\u202f';
export const round = (v, digits = 1) => Math.round(v * 10 ** digits) / 10 ** digits;
/** A number in French text (comma) and in a formula; thousands set apart. */
const grouped = (s, gap) => s.replace(/\B(?=(\d{3})+(?!\d))/g, gap);
export const numText = (v, digits = 1) => {
  const [whole, frac] = String(round(v, digits)).split('.');
  return frac ? `${grouped(whole, NN)},${frac}` : grouped(whole, NN);
};
export const numTex = (v, digits = 1) => {
  const [whole, frac] = String(round(v, digits)).split('.');
  return frac ? `${grouped(whole, '\\,')}{,}${frac}` : grouped(whole, '\\,');
};

export const SHAPE_NAME = {
  ball: 'une boule',
  half: 'une demi-boule',
  cyl: 'un cylindre',
  cone: 'un cône',
  box: 'un pavé droit',
  pyr: 'une pyramide',
};
export const RADII = [1, 12];
export const HEIGHTS = [1, 20];

/** The pieces of an object for a radius and a height: [{ s, r, h, hole, flip }] — h is 0 for a ball, r for a half. */
export const piecesOf = (sit, r, h) =>
  sit.parts.map((p) => ({
    s: p.s,
    r,
    h: p.s === 'ball' ? 2 * r : p.s === 'half' ? r : (p.k ?? 1) * h,
    hole: Boolean(p.hole),
    flip: Boolean(p.flip),
  }));
/** Is a piece measured with π? */
/** The volume of a piece as `k` (× π for a round piece): k is exact — a whole number or a number of thirds. */
export function volOf(p) {
  if (p.s === 'ball') return { k: (4 * p.r ** 3) / 3, pi: true };
  if (p.s === 'half') return { k: (2 * p.r ** 3) / 3, pi: true };
  if (p.s === 'cyl') return { k: p.r * p.r * p.h, pi: true };
  if (p.s === 'cone') return { k: (p.r * p.r * p.h) / 3, pi: true };
  if (p.s === 'box') return { k: 4 * p.r * p.r * p.h, pi: false };
  return { k: (4 * p.r * p.r * p.h) / 3, pi: false };
}
export const valueOf = (p) => {
  const v = volOf(p);
  return v.pi ? v.k * Math.PI : v.k;
};
/** The volume of the whole object: full pieces added, a hole taken away. → { pi (the number in front of π), plain, value } */
export function totalOf(pieces) {
  let pi = 0;
  let plain = 0;
  for (const p of pieces) {
    const v = volOf(p);
    const sign = p.hole ? -1 : 1;
    if (v.pi) pi += sign * v.k;
    else plain += sign * v.k;
  }
  return { pi, plain, value: plain + pi * Math.PI };
}

/** An exact number that is whole or a number of thirds, in a formula: « 36 », « \dfrac{32}{3} ». */
export function exactTex(k) {
  if (Math.abs(k - Math.round(k)) < 1e-9) return numTex(Math.round(k), 0);
  const thirds = Math.round(k * 3);
  if (Math.abs(k * 3 - thirds) < 1e-9) return `\\dfrac{${numTex(thirds, 0)}}{3}`;
  return numTex(k, 2);
}
/** A volume { pi, plain } written exactly: « 36\pi », « 144 + 18\pi », « 512 - 72\pi ». */
export function exactVolumeTex({ pi, plain }) {
  const round0 = (v) => Math.abs(v) < 1e-9;
  if (round0(pi)) return exactTex(plain);
  const withPi = `${exactTex(Math.abs(pi))}\\pi`;
  if (round0(plain)) return pi < 0 ? `-${withPi}` : withPi;
  return `${exactTex(plain)} ${pi < 0 ? '-' : '+'} ${withPi}`;
}
/** The formula of a piece with its numbers: « \dfrac{4}{3} \times \pi \times 3^3 ». */
export function formulaTex(p) {
  const r = numTex(p.r);
  const h = numTex(p.h);
  if (p.s === 'ball') return `\\dfrac{4}{3} \\times \\pi \\times ${r}^3`;
  if (p.s === 'half') return `\\dfrac{1}{2} \\times \\dfrac{4}{3} \\times \\pi \\times ${r}^3`;
  if (p.s === 'cyl') return `\\pi \\times ${r}^2 \\times ${h}`;
  if (p.s === 'cone') return `\\dfrac{1}{3} \\times \\pi \\times ${r}^2 \\times ${h}`;
  const side = numTex(2 * p.r);
  if (p.s === 'box') return `${side} \\times ${side} \\times ${h}`;
  return `\\dfrac{1}{3} \\times ${side} \\times ${side} \\times ${h}`;
}
/** The general formula of a kind of solid. */
export const LAW = {
  ball: 'V = \\dfrac{4}{3} \\times \\pi \\times r^3',
  half: 'V = \\dfrac{1}{2} \\times \\dfrac{4}{3} \\times \\pi \\times r^3',
  cyl: 'V = \\pi \\times r^2 \\times h',
  cone: 'V = \\dfrac{1}{3} \\times \\pi \\times r^2 \\times h',
  box: 'V = c \\times c \\times h',
  pyr: 'V = \\dfrac{1}{3} \\times c \\times c \\times h',
};

/**
 * THE BALL of radius r, and what it is compared with: the cube of its radius (the quotient is always 4π/3) and the
 * cylinder that just holds it (radius r, height 2r: the ball fills two thirds of it). `times` multiplies the radius.
 */
export function ballFacts(r, times = 1) {
  const R = r * times;
  const ball = (4 / 3) * Math.PI * R ** 3;
  return {
    r: R,
    k: (4 * R ** 3) / 3,
    ball,
    cube: R ** 3,
    quotient: ball / R ** 3,
    cylinder: Math.PI * R * R * 2 * R,
    share: ball / (Math.PI * R * R * 2 * R),
    grown: times ** 3,
  };
}

export const DIGITS = [
  { id: 0, label: 'à l’unité', word: 'à l’unité' },
  { id: 1, label: 'au dixième', word: 'au dixième' },
  { id: 2, label: 'au centième', word: 'au centième' },
];
/**
 * A display rounded to `digits` decimals: the display cut there (`cut`), the digit that follows (`next`), whether it
 * rounds up, the rounded value, and the two graduations that frame the value.
 */
export function roundSteps(value, digits) {
  const p = 10 ** digits;
  const cut = Math.floor(value * p + 1e-9) / p;
  const next = Math.floor(value * p * 10 + 1e-9) % 10;
  const up = next >= 5;
  return { cut, next, up, rounded: round(up ? cut + 1 / p : cut, digits), lo: cut, hi: round(cut + 1 / p, digits) };
}
/** What a calculator shows: six decimals, cut. */
export const shownTex = (value) => `${numTex(Math.floor(value * 1e6) / 1e6, 6)}\\ldots`;

/**
 * THE WALL OF SITUATIONS. Each is a real object: its radius, its height, its unit and its parts, from the ground up
 * (`hole`: carved out of the first part; `flip`: a dome or a point that looks down). The first card is the free mode.
 */
export const SITUATIONS = [
  {
    id: 'free',
    icon: '✏️',
    name: 'À moi',
    line: 'Ton solide, tes mesures.',
    r: 3,
    h: 5,
    unit: 'cm',
    parts: [{ s: 'cyl' }, { s: 'half' }],
  },
  {
    id: 'ball',
    icon: '🏀',
    name: 'Le ballon',
    line: `Un ballon de 12${NB}cm de rayon.`,
    r: 12,
    h: 12,
    unit: 'cm',
    parts: [{ s: 'ball' }],
  },
  {
    id: 'bowl',
    icon: '🥣',
    name: 'Le bol',
    line: 'Un bol en demi-boule, plein à ras bord.',
    r: 7,
    h: 7,
    unit: 'cm',
    parts: [{ s: 'half', flip: true }],
  },
  {
    id: 'cone',
    icon: '🍦',
    name: 'Le cornet de glace',
    line: 'Un cornet plein, une demi-boule dessus.',
    r: 3,
    h: 11,
    unit: 'cm',
    parts: [{ s: 'cone', flip: true }, { s: 'half' }],
  },
  {
    id: 'silo',
    icon: '🌾',
    name: 'Le silo',
    line: 'Un cylindre sous un dôme.',
    r: 3,
    h: 8,
    unit: 'm',
    parts: [{ s: 'cyl' }, { s: 'half' }],
  },
  {
    id: 'tower',
    icon: '🏰',
    name: 'La tour',
    line: 'Un fût rond, un toit pointu.',
    r: 4,
    h: 9,
    unit: 'm',
    parts: [{ s: 'cyl' }, { s: 'cone', k: 2 / 3 }],
  },
  {
    id: 'house',
    icon: '🏠',
    name: 'La cabane',
    line: 'Des murs droits, un toit en pyramide.',
    r: 2,
    h: 3,
    unit: 'm',
    parts: [{ s: 'box' }, { s: 'pyr', k: 2 / 3 }],
  },
  {
    id: 'capsule',
    icon: '💊',
    name: 'Le réservoir',
    line: 'Un tube fermé par deux dômes.',
    r: 2,
    h: 9,
    unit: 'm',
    parts: [{ s: 'half', flip: true }, { s: 'cyl' }, { s: 'half' }],
  },
  {
    id: 'nut',
    icon: '🔩',
    name: 'La bague percée',
    line: 'Un cylindre creusé d’un cône.',
    r: 5,
    h: 6,
    unit: 'cm',
    parts: [{ s: 'cyl' }, { s: 'cone', hole: true }],
  },
  {
    id: 'basin',
    icon: '🪨',
    name: 'La vasque',
    line: 'Un bloc de pierre creusé en demi-boule.',
    r: 3,
    h: 4,
    unit: 'dm',
    parts: [{ s: 'box' }, { s: 'half', hole: true }],
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
/** Where a piece is in its object: « en bas », « au milieu », « en haut », « le creux ». */
export function placeOf(pieces, i) {
  if (pieces[i].hole) return 'le creux';
  const full = pieces.filter((p) => !p.hole);
  if (full.length === 1) return 'le solide';
  const rank = full.indexOf(pieces[i]);
  return rank === 0 ? 'en bas' : rank === full.length - 1 ? 'en haut' : 'au milieu';
}
/** « Dans la vraie vie »: the measures of the object and its volume, in words. */
export function lifeLines(sit, r, h) {
  const pieces = piecesOf(sit, r, h);
  const lines = [`Rayon${NB}: ${numText(r)}${NB}${sit.unit}`];
  if (pieces.some((p) => !['ball', 'half'].includes(p.s))) lines.push(`Hauteur${NB}: ${numText(h)}${NB}${sit.unit}`);
  lines.push(`Volume${NB}: environ ${numText(totalOf(pieces).value, 0)}${NB}${sit.unit}³`);
  return lines;
}

/** The object drawn in a box, from the side: one { p, i, x, y, w, t } per piece — y its foot (or its opening, for a hole), t its height. `gap` pulls the full pieces apart. */
export function placePieces(pieces, { w, h, pad = 34, gap = 0 }) {
  const full = pieces.filter((p) => !p.hole);
  const tall = full.reduce((s, p) => s + p.h, 0) || 1;
  const wide = Math.max(...pieces.map((p) => 2 * p.r), 1);
  const lift = gap * Math.max(full.length - 1, 0);
  const g = Math.min((w - 2 * pad) / wide, (h - 2 * pad - lift) / tall);
  let y = h - pad;
  const out = [];
  pieces.forEach((p, i) => {
    if (p.hole) {
      // a hole opens at the top of the first piece
      const first = out[0];
      out.push({ p, i, x: w / 2, y: first.y - first.t, w: 2 * p.r * g, t: p.h * g });
      return;
    }
    out.push({ p, i, x: w / 2, y, w: 2 * p.r * g, t: p.h * g });
    y -= p.h * g + gap;
  });
  return { spots: out, g };
}

/** French spaces of a sentence written with plain ones. */
export const french = (s) => s.replace(/ :/g, `${NB}:`).replace(/ ([;?!])/g, `${NN}$1`);
/** The sentence under each view. */
export const viewWords = {
  ball: (times) =>
    french(
      times === 1
        ? 'Change le rayon : le volume change, mais le volume divisé par le cube du rayon reste le même nombre.'
        : `Le rayon est multiplié par ${times} : le volume est multiplié par ${times ** 3}, le cube de ${times}.`,
    ),
  exact: (up) =>
    french(
      up
        ? 'La valeur exacte garde π. Pour arrondir, le chiffre suivant vaut 5 ou plus : on arrondit au-dessus.'
        : 'La valeur exacte garde π. Pour arrondir, le chiffre suivant est plus petit que 5 : on garde le chiffre.',
    ),
  parts: (n) =>
    french(
      n === 1
        ? 'Ce solide est fait d’une seule pièce : sa formule suffit.'
        : 'Écarte les pièces : chacune est un solide dont tu connais la formule.',
    ),
  total: (hole, n) =>
    french(
      n === 1
        ? 'Une seule pièce : rien à ajouter, rien à retrancher.'
        : hole
          ? 'Un creux est un vide : son volume se retranche de celui du solide plein.'
          : 'Des pièces pleines posées l’une sur l’autre : leurs volumes s’ajoutent.',
    ),
};

/** Can the second part of this object be turned into a hollow, or filled again? Only an object of two parts. */
export const canCarve = (sit) => sit.parts.length === 2;
/**
 * THE OBJECT he looks at: the situation's parts for his radius and height, its second part carved (`hollow` true),
 * filled (false) or as the situation gives it (null). A dome carved in a part cannot be deeper than that part is
 * high: the radius is then held back to the height.
 */
export function objectOf(sit, { r, h, hollow = null }) {
  const carve = canCarve(sit) && hollow !== null ? hollow : Boolean(sit.parts.at(-1).hole);
  const deep = carve && sit.parts.at(-1).s === 'half';
  const radius = deep ? Math.min(r, h) : r;
  const pieces = piecesOf(sit, radius, h).map((p, i, all) =>
    i === all.length - 1 && canCarve(sit) ? { ...p, hole: carve, flip: carve ? false : p.flip } : p,
  );
  return { r: radius, h, pieces, carved: carve };
}
