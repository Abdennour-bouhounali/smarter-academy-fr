/**
 * THE SCENE KIND `screen` — ITS PURE PART (tested by `screen.test.js`). THE SCREEN OF A FILM CLUB: the image on the
 * wall is as wide as the side curtains leave open and as high as the canvas is rolled down; what it shows is their
 * PRODUCT, its area. There is no image as soon as ONE of the two is zero. Later a remote drives both motors with ONE
 * number x: the width is a·x + b, the height c·x + d (a negative size turns the image over — it is still there); the
 * image goes out for the values of x that make ONE factor zero.
 *
 * A place of kind `screen` (`place.scene`):   { kind: 'screen', host?, goals: [GOAL, …] }
 * GOALS, played in order:
 *   { kind: 'try', need: 3 }        he sets the width (0 … 8 m) and the height (0 … 5 m) and projects: the area is
 *       counted; each projection is a row of his table. The same image twice counts once.
 *   { kind: 'dark' }                « make the image go out »: TWO different ways are asked (the curtains shut, the
 *       canvas rolled up); shutting both is not one of them.
 *   { kind: 'area', pool: [[w, h], …], need?, once? }   the projectionist sets the screen; he announces the area
 *       before the projection. A pool holds screens with an image and screens without.
 *   { kind: 'zero', pool: [[a, b, c, d], …], need? }    the motors read (ax + b) and (cx + d): he looks for the TWO
 *       values of x for which the image goes out. A launch that does not put it out is no miss: he is searching.
 *   { kind: 'solve', pool: [[a, b, c, d], …], need?, once? }   he ANNOUNCES the two values; the launch plays both.
 *       With `card: true` the pool is `[[type, k], …]`: the film's card gives the area unfactorised (`CARD.common`:
 *       x² − kx; `CARD.squares`: x² − k²) and the plates of the motors are hidden.
 *   { kind: 'plates', pool: [[type, k], …], need?, once? }     the card gives x² − kx or x² − k²: the motors' plate
 *       holders are EMPTY. He carries a plate SHAPE from the rack (`SHAPES`: x, x − ☐, x + ☐) onto each motor and
 *       TYPES the number of each ☐; the room multiplies HIS two plates, writes HIS product developed beside the card,
 *       and compares card and plates for three x. Either order of the motors is right. His plates: `his.m1`, `his.m2`
 *       (a shape or null), `his.k1`, `his.k2` (the number of a ☐, or null).
 * THE SQUARE SCREEN (`square: true` on a `zero` or `solve` goal, and the three goals below): the frame is 9 m by 9 m
 * and the remote sets the SIDE — both motors read « x », the image measures x × x. A place is square or is not.
 *   { kind: 'zero', square: true, pool: [[a], …] }    he looks for the TWO settings whose image measures a m²
 *   { kind: 'solve', square: true, pool: [[a], …] }   he announces both (a is a perfect square)
 *   { kind: 'count', pool: [[a], …] }     « how many settings give a m²? » — a negative, zero or a perfect square;
 *       the room tries every setting from −9 to 9 and counts.
 *   { kind: 'frame', pool: [[a], …] }     a is no perfect square: between which two whole settings in a row is the
 *       positive solution? The room plays his two settings.
 *   { kind: 'isolate', pool: [[k, b, c], …] }   THE WALL OF PHOTOS: k identical square photos (1 … 5) and a title
 *       strip of b m² cover c m², kx² + b = c. ONE unknown: what x² is worth — the area of ONE photo. He TYPES it on a
 *       photo of the wall (`his.a`, null until he types); the launch covers the wall with HIS photos, the room counts
 *       k × (his area) + b and compares with c. After a right area the room sets the remote by itself on the two
 *       settings whose square has that area (the consequence, not asked).
 * `once: true`: ONE launch; `evidence(nums)` then builds the claim of that first try.
 * `checkScreen(spec)` THROWS on data the scene cannot play.
 */
import { frTex } from '../../numberGallery/rules';

const NB = ' ';
const NN = ' ';

export const HANDLES = {
  try: ['w', 'h'],
  dark: ['w', 'h'],
  area: ['y'],
  zero: ['x'],
  solve: ['s1', 's2'],
  plates: ['k1', 'k2'],
  count: ['n'],
  frame: ['n'],
  isolate: ['a'],
};
/** What he can set: a width and a height (m), an area (m²), a value of x, the number of a plate. */
export const RANGE = {
  w: [0, 8],
  h: [0, 5],
  y: [0, 99],
  x: [-9, 9],
  s1: [-9, 9],
  s2: [-9, 9],
  k1: [0, 99],
  k2: [0, 99],
  n: [0, 9],
  a: [0, 99],
};
/** The frame of the screen (m). */
export const WIDE = RANGE.w[1];
export const HIGH = RANGE.h[1];
/** The side of the square frame (m). */
export const SQUARE = RANGE.x[1];
const SQUARE_KINDS = ['count', 'frame', 'isolate'];
/** The most photos a wall holds. */
const WALL = 5;
/** A goal played on the square screen: the remote sets the side. */
export const isSquare = (G) => Boolean(G?.square) || SQUARE_KINDS.includes(G?.kind);
const SIDE = [1, 0];
/** The area the image must measure: 0 on the wide screen (the image goes out), a on the square one. */
export function targetOf(G, nums) {
  if (G.kind === 'isolate') return (nums[2] - nums[1]) / nums[0];
  return isSquare(G) ? nums[0] : 0;
}
/** « 2x² + 6 = 56 », « x² − 4 = 12 », « 3x² = 48 ». */
export function eqTex([k, b, c]) {
  const kx = `${k === 1 ? '' : k}x^2`;
  return `${b === 0 ? kx : `${kx} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`} = ${c}`;
}
/** The film's cards: an area written unfactorised. */
export const CARD = { common: 1, squares: 2 };
/** The values of x a test of the plates plays. */
export const TESTS = [1, 2, 3];
/** The rack of plate shapes: x, x − ☐, x + ☐ (each taken as often as needed). */
export const SHAPES = ['x', 'minus', 'plus'];
/** The plate a shape and its number make: [a, b] for a·x + b — null while it is not whole. */
export function plateOf(shape, k) {
  if (shape === 'x') return [1, 0];
  if ((shape !== 'minus' && shape !== 'plus') || !Number.isInteger(k)) return null;
  return [1, shape === 'minus' ? -k : k];
}
/** His two plates, motor 1 then motor 2 (null where a motor is empty or a ☐ has no number). */
export const hisPlates = (his) => [plateOf(his.m1, his.k1), plateOf(his.m2, his.k2)];
export const platesReady = (his) => hisPlates(his).every(Boolean);
/** A plate as it is written on a motor: « x », « x - 7 », « x + \\square » (a ☐ not typed yet), « \\ldots » (empty). */
export function shapeTex(shape, k) {
  if (shape === 'x') return 'x';
  if (shape !== 'minus' && shape !== 'plus') return '\\ldots';
  return `x ${shape === 'minus' ? '-' : '+'} ${Number.isInteger(k) ? k : '\\square'}`;
}
/** His product as he has built it: « x(x - 49) », « (x + \\square)(x - 7) ». */
export function hisProdTex(his) {
  const one = (m, k) => (m === 'x' ? 'x' : `(${shapeTex(m, k)})`);
  return `${one(his.m1, his.k1)}${one(his.m2, his.k2)}`;
}
/** (x + b1)(x + b2), developed: [1, b1 + b2, b1·b2] — the coefficients of x², x, 1. */
export const developed = ([, b1], [, b2]) => [1, b1 + b2, b1 * b2];
/** « x^2 - 49x », « x^2 - 49 », « x^2 + 2x - 15 », « x^2 »: the terms that are not zero. */
export function polyTex([, b, c]) {
  let t = 'x^2';
  if (b) t += ` ${b > 0 ? '+' : '-'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`;
  if (c) t += ` ${c > 0 ? '+' : '-'} ${Math.abs(c)}`;
  return t;
}
/**
 * A plate counted as ONE whole number, for a claim (`numbersOf` takes whole numbers): x → 0, x − n → 100 + n,
 * x + n → 200 + n (x − 0 and x + 0 are x). His two plates are the two codes in increasing order.
 */
function plateCode([, b]) {
  if (b === 0) return 0;
  return b < 0 ? 100 - b : 200 + b;
}
export const platesCodes = (plates) => plates.map(plateCode).sort((p, q) => p - q);
/** The codes of the plates that factorise a card. */
export const cardCodes = (card) => platesCodes(platesOf(...card));

const m = (v) => `$${frTex(v)}$${NB}m`;
const m2 = (v) => `$${frTex(v)}$${NB}m²`;

/** a·x + b. */
export const lin = ([a, b], x) => a * x + b;
/** « x − 4 », « 2x + 6 », « x », « 8 − x ». */
export function linTex([a, b]) {
  const ax = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  if (b === 0) return ax;
  if (a < 0 && b > 0) return `${b} - ${a === -1 ? '' : -a}x`;
  return `${ax} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
}
/** A factor as it stands in a product: brackets, except x alone. */
export const facTex = (f) => (f[0] === 1 && f[1] === 0 ? 'x' : `(${linTex(f)})`);
export const prodTex = (f1, f2) => `${facTex(f1)}${facTex(f2)}`;
/** A number inside a product: a negative one in brackets. */
export const par = (v) => (v < 0 ? `(${v})` : `${v}`);
export const cardTex = ([type, k]) => (type === CARD.common ? `x^2 - ${k}x` : `x^2 - ${k * k}`);
export const cardAt = ([type, k], x) => (type === CARD.common ? x * x - k * x : x * x - k * k);
/** The two plates that factorise a card with the number k. */
export const platesOf = (type, k) =>
  type === CARD.common
    ? [
        [1, 0],
        [1, -k],
      ]
    : [
        [1, k],
        [1, -k],
      ];
/** The settings of the remote that answer the question in play. */
export const solutionsOf = (G, nums) => zerosOf(...factorsOf(G, nums), targetOf(G, nums));
/** The two factors in play: the motors' plates. */
export function factorsOf(G, nums) {
  if (isSquare(G)) return [SIDE, SIDE];
  if (G.kind === 'plates' || G.card) return platesOf(nums[0], nums[1]);
  return [
    [nums[0], nums[1]],
    [nums[2], nums[3]],
  ];
}
/** The whole values of x, on the remote, for which the product is `target` — found by trying each of them. */
export function zerosOf(f1, f2, target = 0) {
  const out = [];
  for (let x = RANGE.x[0]; x <= RANGE.x[1]; x += 1) if (lin(f1, x) * lin(f2, x) === target) out.push(x);
  return out;
}

export function startHis(G, nums) {
  if (G.kind === 'try') return { w: 3, h: 2 };
  if (G.kind === 'dark') return { w: 5, h: 3 };
  if (G.kind === 'area') return { y: 0 };
  if (G.kind === 'count' || G.kind === 'frame') return { n: 1 };
  if (G.kind === 'isolate') return { a: null };
  if (G.kind === 'zero') {
    const zeros = solutionsOf(G, nums);
    return { x: [1, 2, 3, -1, -2].find((x) => !zeros.includes(x)) ?? 1 };
  }
  if (G.kind === 'solve') return { s1: 1, s2: 1 };
  return { m1: null, k1: null, m2: null, k2: null };
}
export function setHandle(his, name, v) {
  const [lo, hi] = RANGE[name];
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}

/** What the screen shows for x: both sizes and their product. */
const at = (f1, f2, x) => ({ x, A: lin(f1, x), B: lin(f2, x), p: lin(f1, x) * lin(f2, x) });

/** What a launch plays. `found`: what he has already found in this question (ways of `dark`, zeros of `zero`). */
export function outcomeOf(G, nums, his, found = []) {
  if (G.kind === 'try') return { ok: true, w: his.w, h: his.h, area: his.w * his.h };
  if (G.kind === 'dark') {
    const area = his.w * his.h;
    const way = area !== 0 ? null : his.w === 0 && his.h === 0 ? 'both' : his.w === 0 ? 'w' : 'h';
    const again = way !== null && found.includes(way);
    return { ok: way !== null && way !== 'both' && !again, w: his.w, h: his.h, area, way, again };
  }
  if (G.kind === 'area') {
    const [w, h] = nums;
    return { ok: his.y === w * h, w, h, area: w * h };
  }
  const [f1, f2] = factorsOf(G, nums);
  const T = targetOf(G, nums);
  if (G.kind === 'zero') {
    const t = at(f1, f2, his.x);
    const again = t.p === T && found.includes(his.x);
    return { ...t, ok: t.p === T && !again, again, which: t.A === 0 ? 1 : 2 };
  }
  if (G.kind === 'count') {
    const sols = zerosOf(f1, f2, T);
    return { ok: his.n === sols.length, n: his.n, sols };
  }
  if (G.kind === 'frame') {
    const tests = [his.n, his.n + 1].map((x) => at(f1, f2, x));
    return { ok: tests[0].p < T && T < tests[1].p, n: his.n, tests };
  }
  if (G.kind === 'isolate') {
    // HIS photos cover the wall: k × (his area) + b; right, the remote is set on the two settings of that area
    const [k, b] = nums;
    if (!Number.isInteger(his.a)) return { ok: false, empty: true, tests: [] };
    const ok = his.a === T;
    return { ok, a: his.a, total: k * his.a + b, tests: ok ? zerosOf(f1, f2, T).map((x) => at(f1, f2, x)) : [] };
  }
  if (G.kind === 'solve') {
    const tests = [his.s1, his.s2].map((x) => at(f1, f2, x));
    const same = his.s1 === his.s2;
    const bad = tests.find((t) => t.p !== T) ?? null;
    return { ok: !same && !bad, same, bad, tests };
  }
  // `plates`: HIS two plates multiplied, developed, and compared with the card for three x
  const mine = hisPlates(his);
  if (!mine.every(Boolean)) return { ok: false, empty: true, rows: [] };
  const poly = developed(...mine);
  const rows = TESTS.map((x) => ({ x, card: cardAt(nums, x), mine: lin(mine[0], x) * lin(mine[1], x) }));
  const bad = rows.find((r) => r.card !== r.mine) ?? null;
  return { ok: !bad, bad, rows, plates: mine, poly, zeros: bad ? [] : zerosOf(...mine) };
}

const TRIES = [
  [4, 3],
  [6, 2],
  [8, 5],
  [2, 4],
  [5, 1],
];
/** « Démo ▸ »: the handles that win the goal (or its next step). */
export function winOf(G, nums, found = [], tried = []) {
  if (G.kind === 'try') {
    const [w, h] = TRIES.find(([p, q]) => !tried.includes(`${p}x${q}`)) ?? [7, 4];
    return { w, h };
  }
  if (G.kind === 'dark') return found.includes('w') ? { w: 5, h: 0 } : { w: 0, h: 3 };
  if (G.kind === 'area') return { y: nums[0] * nums[1] };
  const zeros = solutionsOf(G, nums);
  if (G.kind === 'zero') return { x: zeros.find((x) => !found.includes(x)) ?? zeros[0] };
  if (G.kind === 'solve') return { s1: zeros[0], s2: zeros[1] };
  if (G.kind === 'count') return { n: zeros.length };
  if (G.kind === 'frame') return { n: Math.floor(Math.sqrt(nums[0])) };
  if (G.kind === 'isolate') return { a: targetOf(G, nums) };
  return nums[0] === CARD.common
    ? { m1: 'x', k1: null, m2: 'minus', k2: nums[1] }
    : { m1: 'plus', k1: nums[1], m2: 'minus', k2: nums[1] };
}

/** The left side of the equation in play: the product of the plates, or the card. */
const leftTex = (G, nums) => (isSquare(G) ? 'x^2' : G.card ? cardTex(nums) : prodTex(...factorsOf(G, nums)));
const COUNT = ['\\text{aucune solution}', '\\text{une seule solution}', '\\text{deux solutions}'];
const countTex = (n) => COUNT[n] ?? `${n} \\text{ solutions}`;

/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  if (G.kind === 'try' || G.kind === 'dark') return `${his.w} \\times ${his.h} = \\;?`;
  if (G.kind === 'area') return `${nums[0]} \\times ${nums[1]} = ${his.y}\\;?`;
  const T = targetOf(G, nums);
  if (G.kind === 'zero') return `${leftTex(G, nums)} = ${T} \\quad \\text{pour } x = ${his.x}\\;?`;
  if (G.kind === 'solve') return `${leftTex(G, nums)} = ${T} \\;:\\quad x = ${his.s1} \\text{ ou } x = ${his.s2}\\;?`;
  if (G.kind === 'count') return `x^2 = ${T} \\;:\\quad ${countTex(his.n)}\\;?`;
  if (G.kind === 'frame') return `x^2 = ${T} \\;:\\quad ${his.n} < x < ${his.n + 1}\\;?`;
  if (G.kind === 'isolate') return `${eqTex(nums)} \\iff x^2 = ${his.a ?? '\\square'}\\;?`;
  return `${cardTex(nums)} = ${hisProdTex(his)}\\;?`;
}
/** The formula line once a launch has been played to its end (null: it stays as it was). */
export function holdTex(G, nums, o) {
  if (G.kind === 'try' || G.kind === 'dark' || G.kind === 'area') return `${o.w} \\times ${o.h} = ${o.area}`;
  if (G.kind === 'zero') return `${par(o.A)} \\times ${par(o.B)} = ${o.p} \\quad (x = ${o.x})`;
  // `plates`: HIS product, developed, against the card — on a miss too (it holds nothing but his plates)
  if (G.kind === 'plates') {
    if (!o.poly) return null;
    const left = `${prodTex(...o.plates)} = ${polyTex(o.poly)}`;
    return o.ok ? left : `${left} \\neq ${cardTex(nums)}`;
  }
  if (!o.ok) return null;
  const T = targetOf(G, nums);
  if (G.kind === 'count') return `x^2 = ${T} \\;:\\quad ${countTex(o.n)}`;
  if (G.kind === 'frame')
    return `${o.n}^2 < ${T} < ${o.n + 1}^2 \\quad \\text{donc} \\quad ${o.n} < \\sqrt{${T}} < ${o.n + 1}`;
  if (G.kind === 'solve' || G.kind === 'isolate') {
    const [u, v] = solutionsOf(G, nums);
    const left =
      G.kind === 'isolate' ? `${eqTex(nums)} \\iff x^2` : isSquare(G) ? 'x^2' : prodTex(...factorsOf(G, nums));
    return `${left} = ${T} \\iff x = ${u} \\text{ ou } x = ${v}`;
  }
  return null;
}

/** What Zéro says after a launch: HIS numbers and what the screen did, never the answer he missed. */
export function runWords(G, nums, o, his, left = 0) {
  if (G.kind === 'try')
    return o.area
      ? `Une image de ${m(o.w)} sur ${m(o.h)}${NB}: $${o.w} \\times ${o.h} = ${o.area}$${NB}m².`
      : `Avec ${o.w === 0 ? 'une largeur' : 'une hauteur'} de $0$${NB}m, il n’y a pas d’image${NB}: $${o.w} \\times ${o.h} = 0$.`;
  if (G.kind === 'dark') {
    if (o.area) return `L’image est toujours là${NB}: $${o.w} \\times ${o.h} = ${o.area}$${NB}m².`;
    if (o.way === 'both')
      return `Tout est fermé${NN}! Une seule fermeture suffisait${NB}: rouvre les rideaux ou redescends la toile.`;
    if (o.again)
      return `Tu as déjà ${o.way === 'w' ? 'fermé les rideaux' : 'remonté la toile'}. Trouve l’*autre* façon d’éteindre l’image.`;
    return o.way === 'w'
      ? `Largeur $0$${NB}m${NB}: $0 \\times ${o.h} = 0$. Plus d’image, même avec une toile de ${m(o.h)}${NN}!`
      : `Hauteur $0$${NB}m${NB}: $${o.w} \\times 0 = 0$. Plus d’image, même avec des rideaux ouverts de ${m(o.w)}${NN}!`;
  }
  if (G.kind === 'area')
    return o.ok
      ? `$${o.w} \\times ${o.h} = ${o.area}$${NB}: exactement ton annonce${NN}!`
      : `L’écran affiche ${m2(o.area)}${NN}; tu annonçais ${m2(his.y)}.`;
  const T = targetOf(G, nums);
  if (G.kind === 'count') {
    if (!o.ok) return `La salle a essayé tous les réglages, de $-9$ à $9$${NB}: le compte n’est pas ${o.n}.`;
    if (o.n === 2) return `Deux réglages opposés donnent ${m2(T)}${NB}: $x = ${o.sols[0]}$ et $x = ${o.sols[1]}$.`;
    return o.n === 1
      ? `Un seul réglage donne une aire de $0$${NB}: $x = 0$.`
      : `Aucun réglage ne donne $${T}$${NB}: une aire, un carré, n’est jamais négatif.`;
  }
  if (G.kind === 'frame') {
    const [lo, hi] = o.tests;
    return o.ok
      ? `$${lo.x}^2 = ${lo.p}$ et $${hi.x}^2 = ${hi.p}$${NB}: $${T}$ est entre les deux. La solution positive, $\\sqrt{${T}}$, est entre $${lo.x}$ et $${hi.x}$.`
      : `Pour $x = ${lo.x}$ l’image mesure ${m2(lo.p)}, pour $x = ${hi.x}$, ${m2(hi.p)}${NB}: ${m2(T)} n’est pas entre les deux.`;
  }
  if (G.kind === 'isolate') return wallWords(nums, o);
  if (isSquare(G) && G.kind === 'zero') {
    if (o.again) return `Tu as déjà trouvé $x = ${o.x}$. Cherche l’*autre* réglage.`;
    const sq = `$${par(o.x)} \\times ${par(o.x)} = ${o.p}$`;
    if (o.ok)
      return `Pour $x = ${o.x}$${NB}: ${sq}. L’image mesure bien ${m2(T)}${NN}!${left ? ' Il reste un autre réglage qui donne cette aire.' : ''}`;
    return o.p === 0
      ? `Pour $x = 0$${NB}: $0 \\times 0 = 0$. Il n’y a pas d’image.`
      : `Pour $x = ${o.x}$${NB}: ${sq}. L’image mesure ${m2(o.p)}, et non ${m2(T)}.`;
  }
  if (isSquare(G)) {
    if (o.bad)
      return `Pour $x = ${o.bad.x}$${NB}: $${par(o.bad.x)} \\times ${par(o.bad.x)} = ${o.bad.p}$. L’image ne mesure pas ${m2(T)}.`;
    if (o.same) return `Tu annonces deux fois $x = ${his.s1}$${NB}: il faut deux réglages différents.`;
    return `$x = ${his.s1}$, puis $x = ${his.s2}$${NB}: deux réglages opposés, la même aire de ${m2(T)}${NN}!`;
  }
  if (G.kind === 'zero') {
    if (o.again) return `Tu as déjà trouvé $x = ${o.x}$. Cherche l’*autre* réglage.`;
    if (o.ok)
      return `Pour $x = ${o.x}$, ${o.which === 1 ? 'la largeur' : 'la hauteur'} vaut $0$${NB}: $${par(o.A)} \\times ${par(o.B)} = 0$. L’image s’éteint${NN}!${left ? ' Il reste un autre réglage qui l’éteint.' : ''}`;
    return `Pour $x = ${o.x}$${NB}: $${par(o.A)} \\times ${par(o.B)} = ${o.p}$. Aucun facteur ne vaut $0$${NB}: l’image est là${o.p < 0 ? ', retournée' : ''}.`;
  }
  if (G.kind === 'solve') {
    if (o.bad)
      return `Pour $x = ${o.bad.x}$${NB}: $${par(o.bad.A)} \\times ${par(o.bad.B)} = ${o.bad.p}$. L’image ne s’éteint pas.`;
    if (o.same) return `Tu annonces deux fois $x = ${his.s1}$${NB}: il faut deux réglages différents.`;
    return `$x = ${his.s1}$, puis $x = ${his.s2}$${NB}: chaque réglage annule un facteur, l’image s’éteint les deux fois${NN}!`;
  }
  // `plates`: what HIS plates give, never the plates nor the number he missed
  if (o.empty) return `Pose une plaque sur chaque moteur et écris chacun de ses nombres.`;
  const [p, q] = o.plates;
  const said = `Tes plaques $${linTex(p)}$ et $${linTex(q)}$ donnent $${polyTex(o.poly)}$`;
  if (!o.ok) return `${said}, pas $${cardTex(nums)}$.`;
  const [u, v] = o.zeros;
  return `${said}${NB}: c’est la carte, factorisée${NN}! La télécommande éteint l’image pour $x = ${u}$ et pour $x = ${v}$.`;
}

/** « 3 \\times 20 + 5 = 65 », « 20 + 9 = 29 », « 2 \\times 20 = 40 »: what k photos of `a` m² and the strip cover. */
export function coverTex([k, b], a) {
  const sum = `${k === 1 ? '' : `${k} \\times `}${a}${b === 0 ? '' : ` + ${b}`}`;
  return `${sum} = ${k * a + b}`;
}
/** What Zéro says once the wall is covered: what HIS photos cover — never the area he missed. */
function wallWords(nums, o) {
  if (o.empty) return `Tape d’abord l’aire d’une photo sur une photo du mur.`;
  const [k, , c] = nums;
  const photos = k === 1 ? 'une photo' : 'des photos';
  const covers = `Avec ${photos} de ${m2(o.a)}, ton mur couvre $${coverTex(nums, o.a)}$${NB}m²`;
  if (!o.ok) return `${covers}, pas ${m2(c)}.`;
  const [u, v] = o.tests.map((t) => t.x);
  return `${covers}${NB}: tout le mur${NN}! La télécommande règle le côté sur $x = ${u}$, puis sur $x = ${v}$${NB}: deux réglages opposés donnent une photo de ${m2(o.a)}.`;
}

/** His rows, the last 7 (a row with the same `id` is replaced). */
export function addRow(rows, row) {
  const next = [...rows.filter((r) => r.id !== row.id), row];
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`screen: ${why}`);
};
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

/** THROWS on data the scene cannot play. Returns the spec with its defaults. */
export function checkScreen(spec) {
  if (!spec?.goals?.length) fail('a screen has goals');
  const S = { host: 'Le projectionniste', ...spec, square: spec.goals.some(isSquare) };
  if (S.square && !spec.goals.every(isSquare)) fail('a place is played on the square screen or is not');
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (G.kind === 'try' || G.kind === 'dark') {
      if (G.once || G.pool) fail(`goal ${g}: a « ${G.kind} » goal seals nothing and deals nothing`);
      return;
    }
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (G.once && G.kind === 'zero') fail(`goal ${g}: a search is not one launch`);
    if (G.card && G.kind !== 'solve') fail(`goal ${g}: only a « solve » goal hides the plates behind a card`);
    if (G.kind === 'plates' && G.once && new Set(G.pool.map(([type]) => type)).size < 2)
      fail(`goal ${g}: a one-launch pool of plates holds both cards, a common factor and two squares`);
    G.pool.forEach((n) => {
      if (isSquare(G)) {
        const root = Math.sqrt(targetOf(G, n));
        const perfect = Number.isInteger(root) && root >= 1 && root <= SQUARE;
        if (G.kind === 'isolate') {
          if (n.length !== 3 || !n.every(Number.isInteger) || n[0] < 1 || !perfect)
            fail(`goal ${g}: [k, b, c] with a perfect square for x² (${n})`);
          // the wall: 1 … 5 photos, a strip of 0 m² or more, something to isolate, an area he can type
          if (n[0] > WALL || n[1] < 0) fail(`goal ${g}: 1 … ${WALL} photos and a strip of 0 m² or more (${n})`);
          if (n[0] === 1 && n[1] === 0) fail(`goal ${g}: a wall with nothing to isolate, x² = c (${n})`);
          if (n[2] > RANGE.a[1]) fail(`goal ${g}: a wall of ${RANGE.a[1]} m² at most (${n})`);
        } else if (n.length !== 1 || !Number.isInteger(n[0])) fail(`goal ${g}: [a] (${n})`);
        else if (G.kind === 'frame') {
          if (perfect || n[0] < 2 || n[0] > 80) fail(`goal ${g}: a number that is no perfect square, 2 … 80 (${n})`);
        } else if (G.kind === 'count') {
          if (n[0] > 0 && !perfect) fail(`goal ${g}: a negative number, 0 or a perfect square (${n})`);
        } else if (!perfect) fail(`goal ${g}: a perfect square, 1 … 81 (${n})`);
        return;
      }
      if (G.kind === 'area') {
        if (n.length !== 2 || !whole(n[0], ...RANGE.w) || !whole(n[1], ...RANGE.h)) fail(`goal ${g}: [w, h] (${n})`);
        return;
      }
      if (G.kind === 'plates' || G.card) {
        if (n.length !== 2 || ![CARD.common, CARD.squares].includes(n[0]) || !whole(n[1], 2, 9))
          fail(`goal ${g}: [type, k] (${n})`);
        return;
      }
      if (n.length !== 4 || !n.every(Number.isInteger) || n[0] === 0 || n[2] === 0)
        fail(`goal ${g}: [a, b, c, d] (${n})`);
      const zeros = zerosOf(...factorsOf(G, n));
      if (zeros.length !== 2)
        fail(`goal ${g}: two whole values of x on the remote put the image out (${n} → ${zeros})`);
    });
    if (G.kind === 'count' && G.once) {
      const none = G.pool.filter(([a]) => a < 0).length;
      if (!none || none === G.pool.length) fail(`goal ${g}: a one-launch pool holds areas with and without a setting`);
    }
    if (G.kind === 'area' && G.once) {
      const dark = G.pool.filter(([w, h]) => w * h === 0).length;
      if (!dark || dark === G.pool.length) fail(`goal ${g}: a one-launch pool holds screens with and without an image`);
    }
  });
  return S;
}
