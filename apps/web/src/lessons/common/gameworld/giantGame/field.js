/**
 * « Le jeu géant » — the world's GEOMETRY and DRAWINGS (inline SVG strings, PURE: no DOM). Design:
 * docs/reports/DESIGN_2D_TRIANGLES_SEMBLABLES.md. A ludothèque builds the giant foam version of its game « Les Trois
 * Coins », whose tiles are all the triangle JRB of 6, 8 and 9 cm (corners painted jaune, rouge, bleu).
 *
 * EVERY FIGURE IS EXACT: a triangle is computed from its three sides or from a base and two angles, in centimetres,
 * y upwards; a PLANE (`plane(ox, oy, s)`) draws it at its own scale (s px per cm) with its own ruler, and an overlay is
 * always drawn in ONE plane. A triangle is `{ <name>: [x, y] }` with three named corners; a SIDE is named by the corner
 * it faces (the game tile's [RB] is its side `J`, 6 cm; [JB] is `R`, 8 cm; [JR] is `B`, 9 cm).
 *   la table de jeu   the ×2 tiling, foam tiles judged by laying the game tile enlarged by HIS number (`layOn`);
 *   la découpe        tiles cut from a base and two angles (`fromAngles`), corners torn onto a half-disc;
 *   la tuile cassée   the string compass: two circles from two pins meet at the third corner (`meet`).
 * One viewBox for every place: W × H (kit2d's scene box).
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
/** The kit's colour for HIS answers in this world: never red, yellow, blue, green, violet or orange (those are corners). */
export const HIS = '#0f8b8d';
/** The corners of the game (« Les Trois Coins ») and of its extension (« Vagues »). */
export const CORNER = { J: '#f2b705', R: '#e5484d', B: '#2f80ed', V: '#7cb342', P: '#8e44ad', O: '#f39c12' };
export const CORNER_NAME = {
  J: 'jaune',
  R: 'rouge',
  B: 'bleu',
  V: 'vert',
  P: 'violet',
  O: 'orange',
};

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

const EPS = 1e-6;
export const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const mul = (p, k) => [p[0] * k, p[1] * k];
const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
/** A number rounded to `d` decimals (0,1 + 0,2 is 0,3). */
export const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
/** Equal at a hundredth (what a length written with two decimals can tell apart). */
export const same = (x, y) => Math.abs(x - y) < 0.005;

/** Do three lengths close a triangle (strictly)? */
export const closes = (a, b, c) => a > 0 && b > 0 && c > 0 && a + b > c + EPS && a + c > b + EPS && b + c > a + EPS;
/** The third corner of a triangle on the base (0 ; 0)–(base ; 0), at `left` from the first and `right` from the
 *  second, above the base. null when the three lengths do not close. */
export function apex(base, left, right) {
  if (!closes(base, left, right)) return null;
  const x = (left * left - right * right + base * base) / (2 * base);
  return [x, Math.sqrt(Math.max(0, left * left - x * x))];
}
/** A triangle { a, b, c } from its base [a b] and its two other sides: |ac| = left, |bc| = right. */
export const fromSides = (base, left, right, [a, b, c] = ['a', 'b', 'c']) => {
  const top = apex(base, left, right);
  return top && { [a]: [0, 0], [b]: [base, 0], [c]: top };
};
/** A triangle from its base [a b] and the angles at a and b, in degrees: null when they never meet. */
export function fromAngles(base, alpha, beta, [a, b, c] = ['a', 'b', 'c']) {
  if (!(alpha > 0 && beta > 0 && alpha + beta < 180)) return null;
  const ac = (base * Math.sin(rad(beta))) / Math.sin(rad(alpha + beta));
  return { [a]: [0, 0], [b]: [base, 0], [c]: [ac * Math.cos(rad(alpha)), ac * Math.sin(rad(alpha))] };
}
/** The angle of a triangle at its corner `v`, in degrees. */
export function angleAt(tri, v) {
  const [p, q] = Object.keys(tri).filter((k) => k !== v);
  const u = sub(tri[p], tri[v]);
  const w = sub(tri[q], tri[v]);
  return deg(Math.acos(Math.max(-1, Math.min(1, dot(u, w) / (Math.hypot(...u) * Math.hypot(...w))))));
}
/** The side a corner faces (its two other corners), and its length. */
export const sideEnds = (tri, v) => Object.keys(tri).filter((k) => k !== v);
export const sideLen = (tri, v) => dist(...sideEnds(tri, v).map((k) => tri[k]));
/** The height of a triangle over the side a corner faces. */
export const heightOver = (tri, v) => {
  const [p, q] = sideEnds(tri, v).map((k) => tri[k]);
  return Math.abs(cross(sub(q, p), sub(tri[v], p))) / dist(p, q);
};
export const centroid = (tri) => {
  const ps = Object.values(tri);
  return [ps.reduce((s, p) => s + p[0], 0) / 3, ps.reduce((s, p) => s + p[1], 0) / 3];
};
/** Every corner moved by `fn`. */
export const mapTri = (tri, fn) => Object.fromEntries(Object.entries(tri).map(([k, p]) => [k, fn(p)]));
export const shift = (tri, d) => mapTri(tri, (p) => add(p, d));
/** A half turn about a point. */
export const halfTurn = (tri, o) => mapTri(tri, (p) => sub(mul(o, 2), p));

/**
 * The SIMILARITY that sends p1 to q1 and the direction p1 → p2 along q1 → (with the ratio |q1q2| / |p1p2| unless `k` is
 * given), turning (reflect = false) or turning over (reflect = true). → a function of a point.
 */
export function simMap(p1, p2, q1, q2, { reflect = false, k = null } = {}) {
  const u = sub(p2, p1);
  const v = sub(q2, q1);
  const ratio = k ?? Math.hypot(...v) / Math.hypot(...u);
  const turn = Math.atan2(v[1], v[0]) - (reflect ? -1 : 1) * Math.atan2(u[1], u[0]);
  const [c, s] = [Math.cos(turn) * ratio, Math.sin(turn) * ratio];
  return (p) => {
    const d = sub(p, p1);
    const e = reflect ? [d[0], -d[1]] : d;
    return [q1[0] + c * e[0] - s * e[1], q1[1] + s * e[0] + c * e[1]];
  };
}
/** Is r on the same side of the line (p, q) as s? */
export const sameSide = (p, q, r, s) => cross(sub(q, p), sub(r, p)) * cross(sub(q, p), sub(s, p)) > 0;

/**
 * THE WORLD JUDGES BY LAYING (design, « Rules shared »): `game` × k laid on `tile`, its corner `at` on the tile's corner
 * `onto`, its corner `along` in the direction of the tile's corner `toward`, its third corner on the tile's side of
 * that line (turned or turned over as the tile lies). → the laid triangle (corners named as `game`'s).
 */
export function layOn(game, k, { at, along }, tile, { onto, toward }) {
  const third = Object.keys(game).find((x) => x !== at && x !== along);
  const inner = Object.keys(tile).find((x) => x !== onto && x !== toward);
  const p1 = game[at];
  const p2 = game[along];
  const q1 = tile[onto];
  const dir = sub(tile[toward], q1);
  const q2 = add(q1, mul(dir, 1 / Math.hypot(...dir)));
  for (const reflect of [false, true]) {
    const f = simMap(p1, p2, q1, q2, { reflect, k });
    const laid = mapTri(game, f);
    if (sameSide(q1, tile[toward], laid[third], tile[inner])) return laid;
  }
  return mapTri(game, simMap(p1, p2, q1, q2, { k }));
}
/** Does a laid triangle cover a tile exactly (each corner on a corner, at `tol` cm)? */
export const covers = (laid, tile, tol = 0.02) =>
  Object.values(laid).every((p) => Object.values(tile).some((q) => dist(p, q) <= tol));

/**
 * THE STRING COMPASS: the point at `r1` from p1 and `r2` from p2, on the side of the line (p1, p2) where `side` is.
 * null when the two circles do not meet there (too short, or one inside the other).
 */
export function meet(p1, p2, r1, r2, side) {
  const d = dist(p1, p2);
  if (!(r1 > 0 && r2 > 0) || d > r1 + r2 - EPS || d < Math.abs(r1 - r2) + EPS) return null;
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const u = mul(sub(p2, p1), 1 / d);
  const n = [-u[1], u[0]];
  const foot = add(p1, mul(u, a));
  const s = cross(sub(p2, p1), sub(side, p1)) > 0 ? 1 : -1;
  return add(foot, mul(n, h * s));
}

// ─────────────────────────────── the game tile ───────────────────────────────

/** The sides of the game tile, by the corner each one faces: [RB] = 6, [JB] = 8, [JR] = 9. */
export const TILE = { J: 6, R: 8, B: 9 };
/** The game tile JRB: R(0 ; 0), B(6 ; 0), J above (its corners: J 40,8°, R 60,6°, B 78,6° — never written). */
export const GAME = { R: [0, 0], B: [6, 0], J: apex(6, 9, 8) };
/** The ranks of the game's sides: the shortest faces J, the middle one R, the longest B. */
export const RANK = ['J', 'R', 'B'];
export const RANK_NAME = ['le plus petit côté', 'le côté moyen', 'le plus grand côté'];

/** A triangle's sides sorted from the shortest: [{ v, len }] (v: the corner each one faces). */
export const ranked = (tri) =>
  Object.keys(tri)
    .map((v) => ({ v, len: sideLen(tri, v) }))
    .sort((x, y) => x.len - y.len);

/**
 * THE TILING ×2 (place 1, goal 1): the big outline 2 × JRB and its four tiles — three in its corners as the game's tile
 * lies, the middle one turned by a half turn. In the game tile's centimetres.
 */
export function tiling() {
  const big = mapTri(GAME, (p) => mul(p, 2));
  const tiles = [
    { id: 'R', tri: GAME, turned: false },
    { id: 'B', tri: shift(GAME, sub(big.B, GAME.B)), turned: false },
    { id: 'J', tri: shift(GAME, sub(big.J, GAME.J)), turned: false },
    // the middle tile: the half turn of the corner tile R about the middle of [JB]... of its own centre
    { id: 'M', tri: halfTurn(GAME, mul(add(GAME.B, GAME.J), 0.5)), turned: true },
  ];
  return { big, tiles };
}
/** The three corners met at the middle of each big side: [{ at, corners: [{ tile, v }] }]. */
export function midCorners() {
  const { big, tiles } = tiling();
  const mids = [mul(add(big.R, big.B), 0.5), mul(add(big.B, big.J), 0.5), mul(add(big.J, big.R), 0.5)];
  return mids.map((m) => ({
    at: m,
    corners: tiles.flatMap((t) =>
      Object.entries(t.tri)
        .filter(([, p]) => dist(p, m) < 1e-6)
        .map(([v]) => ({ tile: t.id, v })),
    ),
  }));
}

// ─────────────────────────────── planes ───────────────────────────────

/** A PLANE of the scene: centimetres (y up) → the scene's units; `s` px per cm; (ox, oy): where its 0 lies. */
export function plane(ox, oy, s) {
  const pt = ([x, y]) => [ox + x * s, oy - y * s];
  const back = ([X, Y]) => [(X - ox) / s, (oy - Y) / s];
  return { ox, oy, s, pt, back, tri: (t) => mapTri(t, pt) };
}
/**
 * A POSE: the similarity (s px per cm) that sets a triangle's corner `a` at (x, y) of the scene, its corner `b` straight
 * to the right (`dir`: or to the left, -1), its third corner above the line (or below, `below`) — turned over when it
 * must be. → { pt, back, tri, s, flipped }.
 */
export function planeOn(tri, a, b, x, y, s, { below = false, dir = 1 } = {}) {
  const third = Object.keys(tri).find((k) => k !== a && k !== b);
  const q2 = [x + dir * dist(tri[a], tri[b]) * s, y];
  for (const reflect of [false, true]) {
    const pt = simMap(tri[a], tri[b], [x, y], q2, { reflect });
    if (pt(tri[third])[1] < y !== below) {
      const back = simMap([x, y], q2, tri[a], tri[b], { reflect });
      return { s, pt, back, tri: (t) => mapTri(t, pt), flipped: reflect };
    }
  }
  return null;
}

// ─────────────────────────────── drawing (SVG strings) ───────────────────────────────

const n1 = (x) => Math.round(x * 10) / 10;
const pts = (list) => list.map((p) => `${n1(p[0])},${n1(p[1])}`).join(' ');
export const txt = (x, y, s, { size = 15, anchor = 'middle', cls = 'jg-t', weight = 800, fill = INK } = {}) =>
  `<text x="${n1(x)}" y="${n1(y)}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}" class="${cls}">${s}</text>`;

/** A corner's wedge: the angle filled between its two sides, radius r (px), in its colour. */
export function wedgeSvg(at, p, q, color, r = 16, cls = 'jg-wedge') {
  const u = sub(p, at);
  const v = sub(q, at);
  const a = add(at, mul(u, r / Math.hypot(...u)));
  const b = add(at, mul(v, r / Math.hypot(...v)));
  const sweep = cross(u, v) > 0 ? 1 : 0;
  return `<path class="${cls}" d="M${n1(at[0])} ${n1(at[1])}L${n1(a[0])} ${n1(a[1])}A${r} ${r} 0 0 ${sweep} ${n1(b[0])} ${n1(b[1])}Z" fill="${color}"/>`;
}
/** Arc marks of an angle (1, 2 or 3 arcs), as a figure of the brevet draws them. */
export function arcsSvg(at, p, q, count, r = 20) {
  const u = sub(p, at);
  const v = sub(q, at);
  const sweep = cross(u, v) > 0 ? 1 : 0;
  return Array.from({ length: count }, (_, i) => {
    const rr = r + i * 6;
    const a = add(at, mul(u, rr / Math.hypot(...u)));
    const b = add(at, mul(v, rr / Math.hypot(...v)));
    return `<path d="M${n1(a[0])} ${n1(a[1])}A${rr} ${rr} 0 0 ${sweep} ${n1(b[0])} ${n1(b[1])}" fill="none" stroke="${INK}" stroke-width="2"/>`;
  }).join('');
}

/**
 * A TILE drawn from its corners in the scene's units: `colors` { corner: colour } paints the wedges (none: unpainted);
 * `cls` its look (jg-card: the game's cardboard, jg-foam, jg-his: HIS answer, dashed), `attrs` extra attributes.
 */
export function tileSvg(t, { colors = null, cls = 'jg-card', r = 16, attrs = '', pulse = [] } = {}) {
  const names = Object.keys(t);
  const wedges = colors
    ? names
        .filter((v) => colors[v])
        .map((v) => {
          const [p, q] = names.filter((x) => x !== v).map((x) => t[x]);
          return wedgeSvg(t[v], p, q, colors[v], r, `jg-wedge${pulse.includes(v) ? ' is-pulse' : ''}`);
        })
        .join('')
    : '';
  return `<g class="jg-tile ${cls}" ${attrs}><polygon points="${pts(names.map((v) => t[v]))}"/>${wedges}</g>`;
}
/** The game's corner colours (the triangle JRB). */
export const PAINT = { J: CORNER.J, R: CORNER.R, B: CORNER.B };

/** A length written beside a side, outside the triangle (`off` px from its middle). */
export function sideLabel(t, v, label, { off = 18, size = 15, cls = 'jg-len' } = {}) {
  const [p, q] = sideEnds(t, v).map((k) => t[k]);
  const m = mul(add(p, q), 0.5);
  const d = sub(q, p);
  let nrm = [-d[1], d[0]];
  nrm = mul(nrm, 1 / Math.hypot(...nrm));
  if (dot(nrm, sub(t[v], m)) > 0) nrm = mul(nrm, -1);
  const at = add(m, mul(nrm, off));
  return txt(at[0], at[1] + size * 0.35, label, { size, cls });
}
/** The middle of the side a corner faces, and its outward normal. */
export function sideMid(t, v) {
  const [p, q] = sideEnds(t, v).map((k) => t[k]);
  const m = mul(add(p, q), 0.5);
  const d = sub(q, p);
  let nrm = mul([-d[1], d[0]], 1 / Math.hypot(...d));
  if (dot(nrm, sub(t[v], m)) > 0) nrm = mul(nrm, -1);
  return { m, n: nrm };
}

/** A framed plane with its ruler of `cm` centimetres (`label`): one plane, one scale, one ruler. */
export function frameSvg(x, y, w, h, { fill = '#fbf7ee', title = '', ruler = null } = {}) {
  const r = ruler ? rulerSvg(ruler.x, ruler.y, ruler.s, ruler.cm, ruler.label ?? `${ruler.cm} cm`) : '';
  return `<g class="jg-plane"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}"/>${title ? txt(x + 14, y + 22, title, { size: 15, anchor: 'start', cls: 'jg-plane__title' }) : ''}${r}</g>`;
}
/** A drawn ruler: `cm` centimetres at `s` px per cm, a tick per unit (or per 10 cm), its length written. */
export function rulerSvg(x, y, s, cm, label) {
  const w = cm * s;
  const step = cm >= 20 ? 10 : 1;
  const ticks = Array.from({ length: Math.floor(cm / step) + 1 }, (_, i) => {
    const tx = x + i * step * s;
    return `<path d="M${n1(tx)} ${y}v${i % 5 === 0 || step > 1 ? -9 : -5}"/>`;
  }).join('');
  return `<g class="jg-ruler"><path d="M${x} ${y}h${n1(w)}"/>${ticks}${txt(x + w / 2, y + 17, label, { size: 14, cls: 'jg-ruler__t' })}</g>`;
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -42v36" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px tall at scale 1: the ludothèque's lanyard and its badge. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-jg-zero><g class="jg-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -134)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="80" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M18 58l12 18l12 -18" fill="none" stroke="${BLUE}" stroke-width="3"/>
      <rect x="22" y="76" width="16" height="12" rx="3" fill="#fff6dc" stroke="${BLUE}" stroke-width="2"/>
      <path d="M26 86l4 -7l4 7z" fill="${CORNER.R}"/>
      <path d="M6 76q-12 10 -8 26M54 76q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

const LOOK = {
  'Mme Aubry': { top: '#9cc7a4', hair: '#7a5232', skin: '#f0c7a0', long: true },
  'M. Tessier': { top: '#9db4e8', hair: '#3a2a20', skin: '#c98e62', long: false },
  Capucine: { top: '#f3b3c2', hair: '#c2793a', skin: '#f3cfae', long: true },
  Ilyes: { top: '#f6c879', hair: '#21160f', skin: '#b97b54', long: false },
  Gaspard: { top: '#b7a6e3', hair: '#e0b95e', skin: '#f2c9a5', long: false },
};
/** A person of the story, feet on (x, y); the name above the head. */
export function who(name, x, y, s = 0.74) {
  const { top, hair, skin, long } = LOOK[name] ?? LOOK.Ilyes;
  return `<g transform="translate(${x} ${y})" data-jg-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -54v48M11 -54v48" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -54v48M11 -54v48" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -106q-13 24 -8 46M27 -106q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -106q-13 24 -8 46M27 -106q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -110q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${long ? `<path d="M-22 -128q22 -34 44 0v26h-44z" fill="${hair}"/>` : ''}
    <circle cx="0" cy="-130" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-20 -134q20 -24 40 0q-8 -10 -20 -8q-12 -2 -20 8z" fill="${hair}" stroke="${INK}" stroke-width="2"/>
    <circle cx="-7" cy="-130" r="2.4" fill="${INK}"/><circle cx="7" cy="-130" r="2.4" fill="${INK}"/>
    <path d="M-6 -121q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  </g>${txt(0, -134 * s - 30, name, { size: 15, cls: 'jg-name' })}</g>`;
}

// ─────────────────────────────── the places' decor (PALE) ───────────────────────────────

/** The ludothèque's games room: a cream floor, shelves of boxes on the far wall, the table seen from above. */
export function ludoSvg() {
  const boxes = [0, 1, 2, 3, 4, 5, 6, 7]
    .map(
      (i) =>
        `<rect x="${40 + i * 112}" y="4" width="${70 + (i % 3) * 12}" height="14" rx="3" fill="${['#f6e3c4', '#e3ecfb', '#f7dfe3', '#e4f3e1'][i % 4]}"/>`,
    )
    .join('');
  return `<rect width="${W}" height="${H}" fill="#f6f1e6"/><rect width="${W}" height="22" fill="#ece4d3"/>${boxes}
  <rect x="12" y="58" width="${W - 24}" height="600" rx="22" fill="#f3e4c9"/>
  <rect x="24" y="70" width="${W - 48}" height="576" rx="16" fill="#f7ebd5"/>`;
}
/** The fablab: a large pale foam plate on the hot-wire table, the wall at the top edge. */
export function fablabSvg() {
  return `<rect width="${W}" height="${H}" fill="#eef1f6"/><rect width="${W}" height="26" fill="#e1e6ef"/>
  <rect x="16" y="56" width="${W - 32}" height="610" rx="16" fill="#e7ebf2"/>
  <rect x="30" y="70" width="${W - 60}" height="582" rx="10" fill="#fbf6e6"/>`;
}
/** The park's covered hall: pale concrete, the giant game laid around in pale foam, corner colours up. */
export function hallSvg() {
  const tile = (x, y, flip) =>
    `<polygon points="${x},${y} ${x + 120},${y} ${x + (flip ? 32 : 88)},${y - 78}" fill="#fbf4e2" stroke="#e7dcc3" stroke-width="2"/>`;
  return `<rect width="${W}" height="${H}" fill="#eceae4"/><rect width="${W}" height="24" fill="#dedbd2"/>
  ${tile(500, 140, false)}${tile(640, 140, true)}${tile(780, 140, false)}
  <rect x="24" y="64" width="${W - 48}" height="600" rx="14" fill="#f1efe9"/>`;
}

/** A foam tile seen edge-on, leaning on the wall at the top edge (the tiles cut or judged before). */
export const leanSvg = (x, w, label = '') =>
  `<g class="jg-lean"><rect x="${x}" y="30" width="${w}" height="16" rx="5"/>${label ? txt(x + w / 2, 58, label, { size: 13 }) : ''}</g>`;

/** A round handle he takes (44 px at least), with its arrows. */
export const gripSvg = (attrs, x, y, r = 22, label = '') =>
  `<g class="jg-grip" ${attrs} transform="translate(${n1(x)} ${n1(y)})"><circle r="${r + 8}" class="jg-hit"/><circle r="${r}"/>${label ? txt(0, 5, label, { size: 15, cls: 'jg-grip__t' }) : ''}</g>`;

/** An elastic band between two points: stretched, a little curved. */
export function bandSvg(p, q, { cls = 'jg-band', label = '' } = {}) {
  const m = mul(add(p, q), 0.5);
  const d = sub(q, p);
  const c = add(m, mul([-d[1], d[0]], 0.08));
  return `<g class="${cls}"><path d="M${n1(p[0])} ${n1(p[1])}Q${n1(c[0])} ${n1(c[1])} ${n1(q[0])} ${n1(q[1])}"/>${label}<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="6"/><circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="6"/></g>`;
}

/**
 * THE GAUGES of the bands (place 1, the bench): one bar per side of the game tile, the shortest first; `q` its quotient
 * or null (no band yet). The largest quotient shown is `max` px high; a level line only when the three are equal.
 */
export function gaugesSvg(x, y, qs, { max = 120, gap = 92, w = 46 } = {}) {
  const shown = qs.filter((q) => q !== null);
  const top = Math.max(...shown, 1e-9);
  const level = shown.length === 3 && qs.every((q) => same(q, qs[0]));
  const bars = qs
    .map((q, i) => {
      const bx = x + i * gap;
      const h = q === null ? 0 : (q / top) * max;
      return `<rect class="jg-gauge" x="${bx}" y="${y - max}" width="${w}" height="${max}" rx="6"/>${
        h ? `<rect class="jg-gauge__fill" x="${bx}" y="${n1(y - h)}" width="${w}" height="${n1(h)}" rx="6"/>` : ''
      }`;
    })
    .join('');
  const line = level ? `<path class="jg-gauge__level" d="M${x - 10} ${y - max}h${gap * 2 + w + 20}"/>` : '';
  return `<g class="jg-gauges" data-jg-level="${level ? 1 : 0}">${bars}${line}</g>`;
}
/** Where a gauge's label stands (its division, a KaTeX plate under the bar). */
export const gaugeLabelAt = (x, y, i, gap = 92, w = 46) => [x + i * gap + w / 2, y + 26];

/** A stamp on a judged tile: « Même forme » or « Pas la même forme ». */
export const stampSvg = (x, y, text, ok) =>
  `<g class="jg-stamp ${ok ? 'is-ok' : 'is-no'}" transform="translate(${x} ${y}) rotate(-8)"><rect x="-92" y="-22" width="184" height="44" rx="10"/>${txt(0, 7, text, { size: 19, cls: 'jg-stamp__t' })}</g>`;

/** A protractor's reading at a corner: the angle's value beside its arc. */
export function readingSvg(at, p, q, value, r = 30) {
  const u = sub(p, at);
  const v = sub(q, at);
  const bis = add(mul(u, 1 / Math.hypot(...u)), mul(v, 1 / Math.hypot(...v)));
  const b = mul(bis, 1 / (Math.hypot(...bis) || 1));
  const lab = add(at, mul(b, r + 24));
  return `${arcsSvg(at, p, q, 1, r)}${txt(lab[0], lab[1] + 6, `${fr(value)}°`, { size: 16, cls: 'jg-deg' })}`;
}

/** The half-disc mark of the rail (place 2, the bench): its centre (x, y), radius r. */
export const halfDiscSvg = (x, y, r = 100) =>
  `<g class="jg-halfdisc"><path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z"/><circle cx="${x}" cy="${y}" r="4"/></g>`;
/**
 * A corner laid on the half-disc: its vertex on the centre, its first side at `from` degrees (counted from the right,
 * anticlockwise), opening `angle` degrees; `len` px along each side. → { svg, to }.
 */
export function cornerOnDisc(x, y, from, angle, color, len = 90, { cls = 'jg-piece' } = {}) {
  const a = [x + len * Math.cos(rad(from)), y - len * Math.sin(rad(from))];
  const b = [x + len * Math.cos(rad(from + angle)), y - len * Math.sin(rad(from + angle))];
  return {
    svg: `<g class="${cls}"><polygon points="${pts([[x, y], a, b])}"/>${wedgeSvg([x, y], a, b, color, Math.min(30, len * 0.4))}</g>`,
    to: from + angle,
  };
}

/** Write a number as a sentence writes it (« 16,5 »). */
export const cm = (x) => fr(round(x, 2));
/** A number in KaTeX, with its decimal comma (16,5 → `16{,}5`). */
export const texN = (x) => fr(round(x, 2)).replace(',', '{,}');
