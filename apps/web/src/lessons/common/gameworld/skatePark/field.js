/**
 * « L’ouverture du skatepark » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2); dark ink and the brand blue for Zéro, the people and what he handles. One viewBox for every
 * place: W × H (kit2d's scene box). Design: docs/reports/DESIGN_2D_EQUATION_X_CARRE_EGAL_A.md.
 *   le petit bowl          the bowl cut in half, its wall y = x² on an ORTHONORMAL lattice (190 px a metre), a laser
 *                          level riding a post, orange plots on the floor's axis, Inès rolling to a plot;
 *   l’atelier des modules  the workshop's floor from above: a plate of 8 m × 2 m sawn into a square deck (100 px a
 *                          metre), two plates of 1 m² cut along their diagonals into a square of 2 m² (200 px a metre),
 *                          the plan of the small bowl where the deck's side swings about O to √2 and −√2;
 *   la zone street         the street zone from above: k module frames, a strip of smooth concrete, a pallet of tiles
 *                          of 1 m², a skip — the strip taken out, the pallet dealt into the frames.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** A number kept to 9 decimals (0,1 + 0,2 is 0,3 here). */
export const round = (x, d = 9) => Math.round(x * 10 ** d) / 10 ** d;
/** x² kept exact to 9 decimals. */
export const sq = (x) => round(x * x);
/** The solutions of x² = a, smallest first: two opposite numbers, one (0) or none. */
export const solutionsOf = (a) => (a > 0 ? [round(-Math.sqrt(a)), round(Math.sqrt(a))] : a === 0 ? [0] : []);
/** A number as a sentence writes it (« 0,81 », « −1,3 »): a comma, up to `d` decimals. */
export const txtN = (x, d = 4) => fr(x, d);
/** A number in KaTeX (`0{,}81`, `-1{,}3`). */
export const texN = (x, d = 4) => fr(x, d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');
/** The steps of kx² + b = c brought back to x² = a: { kx2: c − b, a: (c − b) / k }. */
export const bringBack = (k, b, c) => ({ kx2: round(c - b), a: round((c - b) / k) });

// ─────────────────────────────── place 1: the small bowl ───────────────────────────────

/** The bowl's lattice: x from −1,6 to 1,6 m, y from −0,4 to 2,8 m, 190 px a metre (the same for both axes). */
export const BOWL = { k: 190, x0: -1.6, x1: 1.6, y0: -0.4, y1: 2.8, rim: 1.6 };
/** A point of the plan → the scene. */
export const bx = (x) => round(480 + BOWL.k * x, 6);
export const by = (y) => round(72 + BOWL.k * (BOWL.y1 - y), 6);
/** The scene → the plan. */
export const xOfPx = (px) => (px - 480) / BOWL.k;
export const yOfPx = (py) => BOWL.y1 - (py - 72) / BOWL.k;
export const FLOOR_Y = by(0);
export const GRID_Y = by(-0.3);
export const POST_X = 130;
/** The laser lives on the lattice: from −0,4 to 2,8 m. */
export const LASER = [BOWL.y0, BOWL.y1];
/** The laser's height for a pointer's y: every 0,01 m, a tenth within 0,02, a magnet within 0,04. */
export function laserAt(py, magnets = []) {
  const raw = Math.max(LASER[0], Math.min(LASER[1], yOfPx(py)));
  const near = magnets.find((m) => Math.abs(m - raw) <= 0.04);
  if (near !== undefined) return near;
  const tenth = Math.round(raw * 10) / 10;
  if (Math.abs(tenth - raw) <= 0.02) return round(tenth);
  return round(Math.round(raw * 100) / 100);
}
/** A plot's position for a pointer's x: every 0,1 m, on the floor (−1,6 to 1,6). */
export const plotAt = (px) => round(Math.max(BOWL.x0, Math.min(BOWL.x1, Math.round(xOfPx(px) * 10) / 10)));
/** The places a plot may stand: every 0,1 m of the floor's axis. */
export const PLOT_XS = Array.from({ length: 33 }, (_, i) => round(-1.6 + i / 10));
/**
 * The floor's axis as clickable strips, one a position (`data-sp-axis="<x>"`): a click names its x by its target, never
 * by the pointer — the resume tape replays a click on its node, without coordinates (kit2d/resume.js).
 */
export const axisHits = (xs, px, y, w, live) =>
  xs
    .map(
      (x) =>
        `<rect x="${round(px(x) - w / 2, 3)}" y="${y - 26}" width="${w}" height="52" fill="transparent" data-sp-axis="${x}" class="${live ? 'sp-axis-hit is-live' : 'sp-axis-hit'}"/>`,
    )
    .join('');
/** Where the wall stands at a height h: the bowl's two points, the quarter-pipe's one (x ⩾ 0), within the rim. */
export const touchesOf = (h, quarter = false) =>
  solutionsOf(h).filter((x) => Math.abs(x) <= BOWL.rim + 1e-9 && (!quarter || x >= 0));
/** The points of the wall y = x² (x from `from` to `to`), drawn. */
const curve = (from, to, f = bx, g = by, step = 0.02) => {
  const pts = [];
  for (let x = from; x <= to + 1e-9; x += step) pts.push(`${f(x).toFixed(1)},${g(x * x).toFixed(1)}`);
  return pts.join(' ');
};

/** The lattice of a plan: a line every `unit` metres, a stronger one every `strong`. */
function latticeSvg({ x0, x1, y0, y1 }, f, g, unit = 0.1, strong = 0.5) {
  let out = '';
  const n = (a, b) => Math.round((b - a) / unit);
  for (let i = 0; i <= n(x0, x1); i += 1) {
    const x = round(x0 + i * unit);
    const big = Math.abs(x / strong - Math.round(x / strong)) < 1e-9;
    out += `<line x1="${f(x)}" y1="${g(y0)}" x2="${f(x)}" y2="${g(y1)}" class="${big ? 'sp-grid sp-grid--big' : 'sp-grid'}"/>`;
  }
  for (let i = 0; i <= n(y0, y1); i += 1) {
    const y = round(y0 + i * unit);
    const big = Math.abs(y / strong - Math.round(y / strong)) < 1e-9;
    out += `<line x1="${f(x0)}" y1="${g(y)}" x2="${f(x1)}" y2="${g(y)}" class="${big ? 'sp-grid sp-grid--big' : 'sp-grid'}"/>`;
  }
  return out;
}

/** The small bowl's place: pale sky, the ground at the rim, the concrete under the wall; `quarter`: the ramp alone. */
export const bowlDecor = () => `<rect width="${W}" height="${H}" fill="#f2f5fb"/>
  <rect x="0" y="${by(BOWL.rim * BOWL.rim)}" width="${W}" height="${H}" fill="#eef0f4"/>
  <g opacity="0.55"><circle cx="70" cy="60" r="26" fill="#fde9b4"/></g>`;

/**
 * The bowl in its lattice: the wall (or the quarter-pipe's ramp), the floor's graduated axis, the drain's grid, the
 * post. `h`: the laser's height (null: not set), `plots`: [{ x, state: 'ok' | 'no' | 'flash' }], `ines`: x of Inès or
 * null, `lit`: the wall's points the beam touches are drawn.
 */
export function bowlSvg({ h = null, plots = [], ines = null, quarter = false, lit = true, guide = null } = {}) {
  const { x0, x1, y0, y1, rim } = BOWL;
  const lattice = latticeSvg({ x0, x1, y0, y1 }, bx, by);
  const wall = quarter
    ? `<polygon class="sp-concrete" points="${bx(0)},${FLOOR_Y} ${curve(0, rim)} ${bx(rim)},${by(y1)} ${bx(x1) + 30},${by(y1)} ${bx(x1) + 30},${FLOOR_Y + 18} ${bx(x0) - 30},${FLOOR_Y + 18} ${bx(x0) - 30},${FLOOR_Y}"/>
       <polyline class="sp-wall" points="${bx(x0)},${FLOOR_Y} ${bx(0)},${FLOOR_Y} ${curve(0, rim)}"/>`
    : `<polygon class="sp-concrete" points="${bx(-rim) - 30},${by(rim * rim)} ${curve(-rim, rim)} ${bx(rim) + 30},${by(rim * rim)} ${bx(rim) + 30},${FLOOR_Y + 18} ${bx(-rim) - 30},${FLOOR_Y + 18}"/>
       <polyline class="sp-wall" points="${curve(-rim, rim)}"/>`;
  // the floor's axis: a mark every 0,1 m, a longer one every 0,5, the metres written; 0 at the centre
  let axis = `<line class="sp-axis" x1="${bx(x0)}" y1="${FLOOR_Y}" x2="${bx(x1)}" y2="${FLOOR_Y}"/>`;
  for (let i = -16; i <= 16; i += 1) {
    const big = i % 5 === 0;
    axis += `<line class="sp-tick" x1="${bx(i / 10)}" y1="${FLOOR_Y - (big ? 9 : 5)}" x2="${bx(i / 10)}" y2="${FLOOR_Y + (big ? 9 : 5)}"/>`;
    if (i % 5 === 0)
      axis += `<text class="sp-num" x="${bx(i / 10)}" y="${FLOOR_Y + 44}" text-anchor="middle">${txtN(i / 10)}</text>`;
  }
  const grid = `<g class="sp-drain"><rect x="${bx(-0.25)}" y="${GRID_Y - 5}" width="${0.5 * BOWL.k}" height="10" rx="3"/>${[-0.2, -0.1, 0, 0.1, 0.2].map((x) => `<line x1="${bx(x)}" y1="${GRID_Y - 5}" x2="${bx(x)}" y2="${GRID_Y + 5}"/>`).join('')}</g>
    `;
  // written after the beam, with a halo: a laser at the grid's height must not cross the word
  const gridName = `<text class="sp-caption sp-caption--halo" x="${bx(0.3)}" y="${GRID_Y + 5}">la grille</text>`;
  // the post that carries the heights, a mark every 0,5 m
  let post = `<rect class="sp-post" x="${POST_X - 7}" y="${by(y1) - 6}" width="14" height="${by(y0) - by(y1) + 12}" rx="5"/>`;
  for (let k = -0.4; k <= y1 + 1e-9; k += 0.1) {
    const v = round(k);
    const big = Math.abs(v * 2 - Math.round(v * 2)) < 1e-9;
    post += `<line class="sp-tick" x1="${POST_X + 7}" y1="${by(v)}" x2="${POST_X + (big ? 22 : 14)}" y2="${by(v)}"/>`;
    if (big && Math.abs(v) > 1e-9)
      post += `<text class="sp-num sp-num--small" x="${POST_X - 14}" y="${by(v) + 5}" text-anchor="end">${txtN(v)}</text>`;
  }
  post += `<text class="sp-num sp-num--small" x="${POST_X - 14}" y="${by(0) + 5}" text-anchor="end">0</text>`;
  // the beam and the points it lights on the wall
  let beam = '';
  if (h !== null) {
    const touch = touchesOf(h, quarter);
    beam = `<line class="sp-beam" x1="${POST_X}" y1="${by(h)}" x2="${bx(x1)}" y2="${by(h)}"/>`;
    if (lit)
      beam += touch
        .map((x) => `<circle class="sp-glint" cx="${bx(x)}" cy="${by(h)}" r="11" data-sp-glint="${x}"/>`)
        .join('');
  }
  const guides = guide === null ? '' : guideSvg(guide);
  const cones = plots.map((p) => plotSvg(p.x, p.state)).join('');
  const rider = ines === null ? '' : inesSvg(ines, quarter);
  return `<g data-sp-bowl>${lattice}${wall}${grid}${axis}${post}${beam}${gridName}${guides}${cones}${rider}</g>`;
}
/** The vertical guide under a plot: from the floor up to the wall, its x and its x² read. */
export const guideSvg = (x) =>
  `<line class="sp-guide" x1="${bx(x)}" y1="${FLOOR_Y}" x2="${bx(x)}" y2="${by(sq(x))}"/><circle class="sp-dot" cx="${bx(x)}" cy="${by(sq(x))}" r="6"/>`;
/** An orange plot (a cone) standing on the floor's axis at x; `state`: 'ok' locked, 'no' grey, 'flash'. */
export const plotSvg = (x, state = 'ok', at = null) => {
  const [cx, cy] = at ?? [bx(x), FLOOR_Y];
  return `<g class="sp-plot is-${state}" transform="translate(${cx} ${cy})" data-sp-plot="${x}"><path d="M-14 0 L0 -32 L14 0 Z"/><rect x="-16" y="-3" width="32" height="6" rx="2"/></g>`;
};
/** The laser level riding the post: a 40 × 24 handle at height h (null: at rest, at the floor). */
export const laserSvg = (h, live = true) => {
  const y = by(h ?? 0);
  return `<g class="sp-laser ${live ? 'is-live' : ''}" data-sp-handle="laser" transform="translate(${POST_X} ${y})"><rect x="-26" y="-28" width="52" height="56" rx="12" class="sp-hit"/><rect x="-20" y="-12" width="40" height="24" rx="6"/><circle cx="12" cy="0" r="4.5" class="sp-laser__eye"/><path d="M-6 -20 L0 -27 L6 -20 Z M-6 20 L0 27 L6 20 Z" class="sp-laser__arrow"/></g>`;
};
/** The stock of plots beside the bowl, where a new one is taken. */
export const STOCK = [880, 640];
export const stockSvg = (live = true) =>
  `<g class="sp-stock ${live ? 'is-live' : ''}"><rect x="${STOCK[0] - 52}" y="${STOCK[1] - 50}" width="104" height="66" rx="12" class="sp-stock__tray"/>${[-26, 0, 26].map((d) => plotSvg(0, 'stock', [STOCK[0] + d, STOCK[1] + 4])).join('')}<g data-sp-piece="plot" class="sp-stock__hit"><rect x="${STOCK[0] - 52}" y="${STOCK[1] - 50}" width="104" height="66" rx="12" fill="transparent"/></g><text class="sp-caption" x="${STOCK[0]}" y="${STOCK[1] + 40}" text-anchor="middle">les plots</text></g>`;

/** Inès on her board, rolling ON the wall at x (her board along the wall's slope). */
const inesSvg = (x, quarter = false) => {
  const xx = quarter && x < 0 ? 0 : x;
  const deg = (Math.atan(2 * xx) * 180) / Math.PI;
  return `<g data-sp-ines transform="translate(${bx(xx)} ${by(sq(xx))}) rotate(${-deg})"><g class="sp-ines">
    <rect x="-24" y="-7" width="48" height="6" rx="3" class="sp-board"/><circle cx="-15" cy="0" r="3.5"/><circle cx="15" cy="0" r="3.5"/>
    <path d="M-6 -8 L-3 -28 M6 -8 L3 -28" class="sp-ines__legs"/><rect x="-9" y="-46" width="18" height="20" rx="7" class="sp-ines__top"/>
    <circle cx="0" cy="-54" r="8" class="sp-ines__head"/><path d="M-9 -56 q9 -12 18 0 z" class="sp-ines__helmet"/></g></g>`;
};

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1: his board under his arm. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-sp-zero><g class="sp-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="22" y="68" width="16" height="12" rx="4" fill="${BLUE}"/>
      <g transform="rotate(-70 62 80)"><rect x="34" y="74" width="58" height="9" rx="4.5" fill="${ORANGE}" stroke="${INK}" stroke-width="2"/><circle cx="44" cy="87" r="4" fill="${INK}"/><circle cx="82" cy="87" r="4" fill="${INK}"/></g>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', hat = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-sp-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${hat ? `<path d="M-24 -136q24 -34 48 0z" fill="${hat}" stroke="${INK}" stroke-width="2.5"/><rect x="-28" y="-138" width="56" height="6" rx="3" fill="${hat}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="sp-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Ferrand': { top: '#f3df9c', hair: '#7a7f8c', hat: '#ffd23f' },
  Inès: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Hugo: { top: '#c9d6f5', hair: '#8a5a2b' },
  Malik: { top: '#f6c6a8', hair: '#2b2222', skin: '#b98563' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 2: the workshop ───────────────────────────────

/** The workshop's floor: planks, pale. */
export const atelierDecor = () => `<rect width="${W}" height="${H}" fill="#f6f1e8"/>
  ${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="${i * 64 + 30}" x2="${W}" y2="${i * 64 + 30}" stroke="#ece3d3" stroke-width="2"/>`).join('')}`;

/** Goal 1: 100 px a metre; the plate 8 m × 2 m, the dashed outline 4 m × 4 m sharing its top-left corner. */
export const DECK = { k: 100, x: 80, y: 100, len: 8, wid: 2, side: 4 };
/** The saw's rest and the line it rides, above the plate. */
export const SAW = { y: 66, rest: 912 };
/** Where the saw cuts for a pointer's x: a whole metre (1 to 7) within 24 px, else null. */
export const cutAt = (px) => {
  const m = Math.round((px - DECK.x) / DECK.k);
  return m >= 1 && m <= DECK.len - 1 && Math.abs(px - (DECK.x + m * DECK.k)) <= 24 ? m : null;
};
/** The lattice of a floor seen from above: a line every `step` px, in a box. */
const floorLattice = (x, y, w, h, step, strong) => {
  let out = '';
  for (let i = 0; i <= Math.round(w / step); i += 1)
    out += `<line x1="${x + i * step}" y1="${y}" x2="${x + i * step}" y2="${y + h}" class="${i % strong ? 'sp-grid' : 'sp-grid sp-grid--big'}"/>`;
  for (let j = 0; j <= Math.round(h / step); j += 1)
    out += `<line x1="${x}" y1="${y + j * step}" x2="${x + w}" y2="${y + j * step}" class="${j % strong ? 'sp-grid' : 'sp-grid sp-grid--big'}"/>`;
  return out;
};
/** A plate of plywood (x, y, w, h px); `piece`: it answers the hand. */
export const plateSvg = (x, y, w, h, { piece = '', cls = '', label = '' } = {}) =>
  `<g class="sp-plate ${cls}" ${piece ? `data-sp-piece="${piece}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>${label ? `<text class="sp-plate__label" x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle">${label}</text>` : ''}</g>`;
/**
 * The deck's floor (goal 1): the lattice, the dashed outline, the plate — whole, or cut at `cut` m with its right
 * piece where it lies (`at`: 'home' beside the left one, 'square' in the outline's bottom half, null: in his hand).
 */
export function deckSvg({ cut = null, at = 'home', saw = SAW.rest, live = false, tape = null } = {}) {
  const { k, x, y, len, wid, side } = DECK;
  let out = floorLattice(x, y, len * k, side * k, k / 2, 2);
  out += `<rect class="sp-outline" x="${x}" y="${y}" width="${side * k}" height="${side * k}"/>`;
  out += `<text class="sp-caption" x="${x + (side * k) / 2}" y="${y + side * k + 28}" text-anchor="middle">le contour du plateau carré</text>`;
  if (cut === null) out += plateSvg(x, y, len * k, wid * k, { label: '8 m sur 2 m' });
  else {
    out += plateSvg(x, y, cut * k, wid * k, { label: `${cut} m sur 2 m` });
    const w = (len - cut) * k;
    if (at === 'home')
      out += plateSvg(x + cut * k + 6, y, w, wid * k, { piece: 'right', label: `${len - cut} m sur 2 m` });
    if (at === 'square')
      out += plateSvg(x, y + wid * k, w, wid * k, { piece: 'right', label: `${len - cut} m sur 2 m` });
  }
  // the saw rides its line above the plate
  out += `<line class="sp-sawline" x1="${x}" y1="${SAW.y}" x2="${x + len * k}" y2="${SAW.y}"/>`;
  for (let m = 1; m < len; m += 1)
    out += `<line class="sp-tick" x1="${x + m * k}" y1="${SAW.y - 6}" x2="${x + m * k}" y2="${SAW.y + 6}"/>`;
  out += sawSvg(saw, SAW.y, live);
  if (tape !== null) out += tapeSvg(x, y - 22, x + tape * k, y - 22, tape);
  return out;
}
/** The saw: a handle he slides along its line (`data-sp-handle="saw"`). */
const sawSvg = (x, y, live = true) =>
  `<g class="sp-saw ${live ? 'is-live' : ''}" data-sp-handle="saw" transform="translate(${x} ${y})"><rect x="-34" y="-30" width="68" height="60" rx="14" class="sp-hit"/><path d="M-6 -24 h12 v40 l-6 8 l-6 -8 z" class="sp-saw__blade"/><rect x="-16" y="-30" width="32" height="14" rx="6" class="sp-saw__grip"/></g>`;
/** A tape measure pulled from (x1, y1) to (x2, y2): its case, its ribbon, its reading (`m` metres). */
/** `atEnd`: the reading written on the tape's own line after its end (under the formula line, never behind it). */
export const tapeSvg = (x1, y1, x2, y2, m, digits = 2, atEnd = false) => {
  const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const len = Math.hypot(x2 - x1, y2 - y1);
  return `<g class="sp-tape" data-sp-tape="${round(m, 4)}"><g transform="translate(${x1} ${y1}) rotate(${deg})"><rect x="0" y="-6" width="${len}" height="12" class="sp-tape__ribbon"/>${Array.from({ length: Math.floor(len / 20) + 1 }, (_, i) => `<line x1="${i * 20}" y1="-6" x2="${i * 20}" y2="${i % 5 ? -1 : 4}" class="sp-tape__tick"/>`).join('')}</g>
    <rect x="${x1 - 16}" y="${y1 - 16}" width="32" height="32" rx="8" class="sp-tape__case"/>
    <rect x="${x2 - 7}" y="${y2 - 9}" width="14" height="18" rx="3" class="sp-tape__end" data-sp-handle="tape"/>
    ${digits === null ? '' : `<text class="sp-tape__read" x="${x2 + (atEnd ? 14 : 12)}" y="${atEnd ? y2 + 6 : y2 - 14}" data-sp-read="${round(m, digits)}">${txtN(round(m, digits))} m</text>`}</g>`;
};

/** Goal 2: the view zoomed ×2 — 200 px a metre; two plates of 1 m²; the tilted outline of side √2 (a diamond). */
export const ZOOM = {
  k: 200,
  plates: [
    [100, 180],
    [100, 380],
  ],
  c: [620, 380],
};
/** The four seats of the diamond: the box of each triangle and the corner of its right angle (at the centre). */
export const SEATS = (() => {
  const [cx, cy] = ZOOM.c;
  const s = ZOOM.k;
  return [
    { id: 'ne', box: [cx, cy - s], corner: 'bl' },
    { id: 'nw', box: [cx - s, cy - s], corner: 'br' },
    { id: 'se', box: [cx, cy], corner: 'tl' },
    { id: 'sw', box: [cx - s, cy], corner: 'tr' },
  ];
})();
/** The diamond's four vertices (top, right, bottom, left). */
export const DIAMOND = (() => {
  const [cx, cy] = ZOOM.c;
  return [
    [cx, cy - ZOOM.k],
    [cx + ZOOM.k, cy],
    [cx, cy + ZOOM.k],
    [cx - ZOOM.k, cy],
  ];
})();
/** A turn of 90° clockwise moves the right angle from one corner to the next. */
export const turnCorner = (c) => ({ tl: 'tr', tr: 'br', br: 'bl', bl: 'tl' })[c];
/** The two triangles a diagonal cut gives: from the top-left to the bottom-right → bl and tr; the other → tl and br. */
export const halvesOf = (diag) => (diag === 'tlbr' ? ['bl', 'tr'] : ['tl', 'br']);
/** The three vertices of a right triangle of legs `s` in the box (x, y), its right angle at `corner`. */
export const triPoints = (x, y, corner, s = ZOOM.k) => {
  const c = { tl: [x, y], tr: [x + s, y], br: [x + s, y + s], bl: [x, y + s] };
  const opp = { tl: ['tr', 'bl'], tr: ['tl', 'br'], br: ['tr', 'bl'], bl: ['tl', 'br'] }[corner];
  return [c[corner], c[opp[0]], c[opp[1]]];
};
export const triSvg = (x, y, corner, { piece = '', cls = '', s = ZOOM.k } = {}) =>
  `<g class="sp-plate sp-tri ${cls}" ${piece ? `data-sp-piece="${piece}"` : ''}><polygon points="${triPoints(
    x,
    y,
    corner,
    s,
  )
    .map((p) => p.join(','))
    .join(' ')}"/></g>`;
/**
 * Which diagonal a stroke of the saw follows on a plate whose top-left is (x, y): from a corner to the opposite one,
 * within ±20° and over half the diagonal → 'tlbr' or 'trbl', else null.
 */
export function diagonalOf([ax, ay], [bx2, by2], [x, y], s = ZOOM.k) {
  const len = Math.hypot(bx2 - ax, by2 - ay);
  if (len < (s * Math.SQRT2) / 2) return null;
  const ang = (Math.atan2(by2 - ay, bx2 - ax) * 180) / Math.PI;
  const near = (a, b) => Math.abs(((a - b + 540) % 360) - 180) <= 20;
  const inside =
    [ax, bx2].every((v) => v > x - 40 && v < x + s + 40) && [ay, by2].every((v) => v > y - 40 && v < y + s + 40);
  if (!inside) return null;
  if (near(ang, 45) || near(ang, -135)) return 'tlbr';
  if (near(ang, 135) || near(ang, -45)) return 'trbl';
  return null;
}
/** The tilted outline of the 2 m² deck, its diagonals vertical and horizontal. */
export const diamondSvg = () =>
  `<polygon class="sp-outline" points="${DIAMOND.map((p) => p.join(',')).join(' ')}"/>
   <line class="sp-diag" x1="${DIAMOND[0][0]}" y1="${DIAMOND[0][1]}" x2="${DIAMOND[2][0]}" y2="${DIAMOND[2][1]}"/>
   <line class="sp-diag" x1="${DIAMOND[1][0]}" y1="${DIAMOND[1][1]}" x2="${DIAMOND[3][0]}" y2="${DIAMOND[3][1]}"/>`;
/** The zoomed floor's lattice (0,25 m) around the diamond and the plates. */
export const zoomLattice = () => floorLattice(60, 130, 800, 500, ZOOM.k / 4, 4);
/** The loupe on the tape's end: the graduations 1,40 to 1,43, the end between 1,41 and 1,42. */
export const loupeSvg = (x, y, value) => {
  const r = 70;
  const from = 1.4;
  const px = (v) => x - r + 16 + ((v - from) / 0.03) * (2 * r - 32);
  return `<g class="sp-loupe" data-sp-loupe><circle cx="${x}" cy="${y}" r="${r}"/>
    ${[1.4, 1.41, 1.42, 1.43].map((v) => `<line x1="${px(v)}" y1="${y - 18}" x2="${px(v)}" y2="${y + 4}" class="sp-tape__tick"/><text class="sp-num sp-num--small" x="${px(v)}" y="${y + 26}" text-anchor="middle">${txtN(v)}</text>`).join('')}
    <line x1="${px(value)}" y1="${y - 34}" x2="${px(value)}" y2="${y + 6}" class="sp-loupe__end"/></g>`;
};

/** Goal 3: the pinned plan of the small bowl, at 200 px a metre, O at (380, 620). */
export const PLAN = { k: 200, o: [380, 620] };
export const px2 = (x) => round(PLAN.o[0] + PLAN.k * x, 6);
export const py2 = (y) => round(PLAN.o[1] - PLAN.k * y, 6);
/** The stick's free end for an angle (degrees from the floor's axis, counter-clockwise). */
export const stickEnd = (deg, len = Math.SQRT2) => [
  round(px2(len * Math.cos((deg * Math.PI) / 180)), 6),
  round(py2(len * Math.sin((deg * Math.PI) / 180)), 6),
];
/** The stick's angle for a pointer: snapped to the floor's axis (0° or 180°) within ±20°. */
export const stickAngle = ([x, y]) => {
  const deg = (Math.atan2(PLAN.o[1] - y, x - PLAN.o[0]) * 180) / Math.PI;
  const a = Math.max(0, Math.min(180, deg < -90 ? 180 : deg < 0 ? 0 : deg));
  if (a <= 20) return 0;
  if (a >= 160) return 180;
  return round(a, 2);
};
/** The plan of the small bowl: its lattice (0,1 m), its wall, its floor axis, O, the line of 2 m. */
export function planSvg({ stick = 90, marks = [], line2 = false } = {}) {
  const f = px2;
  const g = py2;
  let out = `<rect x="${f(-1.6) - 14}" y="${g(2.8) - 14}" width="${3.2 * PLAN.k + 28}" height="${3.2 * PLAN.k + 28}" rx="10" class="sp-paper"/>`;
  out += latticeSvg({ x0: -1.6, x1: 1.6, y0: -0.4, y1: 2.8 }, f, g);
  out += `<polyline class="sp-wall" points="${curve(-1.6, 1.6, f, g)}"/>`;
  out += `<line class="sp-axis" x1="${f(-1.6)}" y1="${g(0)}" x2="${f(1.6)}" y2="${g(0)}"/>`;
  for (let i = -3; i <= 3; i += 1)
    out += `<text class="sp-num" x="${f(i / 2)}" y="${g(0) + 34}" text-anchor="middle">${txtN(i / 2)}</text>`;
  out += `<circle cx="${f(0)}" cy="${g(0)}" r="6" class="sp-dot"/><text class="sp-num" x="${f(0) - 12}" y="${g(0) - 12}" text-anchor="end">O</text>`;
  if (line2)
    out += `<line class="sp-beam" x1="${f(-1.6)}" y1="${g(2)}" x2="${f(1.6)}" y2="${g(2)}"/><text class="sp-num sp-num--small" x="${f(1.6) - 4}" y="${g(2) - 10}" text-anchor="end">2 m</text>`;
  for (const s of marks)
    out += `<line class="sp-guide" x1="${f(s)}" y1="${g(0)}" x2="${f(s)}" y2="${g(2)}"/><circle class="sp-glint" cx="${f(s)}" cy="${g(2)}" r="10"/><circle class="sp-dot" cx="${f(s)}" cy="${g(0)}" r="7"/>`;
  if (stick !== null) {
    const [ex, ey] = stickEnd(stick);
    out += `<line class="sp-stick" x1="${f(0)}" y1="${g(0)}" x2="${ex}" y2="${ey}"/><g class="sp-grip" data-sp-handle="stick" transform="translate(${ex} ${ey})"><circle r="26" class="sp-hit"/><circle r="11"/></g>`;
  }
  return out;
}

/** The lattice that counts an area: a square of side s m at `k` px a metre, whole squares, strips, the corner. */
export function countedSquareSvg(x, y, side, k, { label = true } = {}) {
  const whole = Math.floor(side + 1e-9);
  const rest = round(side - whole);
  let out = `<rect x="${x}" y="${y}" width="${side * k}" height="${side * k}" class="sp-plate__rect"/>`;
  for (let i = 0; i < whole; i += 1)
    for (let j = 0; j < whole; j += 1)
      out += `<rect x="${x + i * k + 2}" y="${y + j * k + 2}" width="${k - 4}" height="${k - 4}" rx="3" class="sp-unit"/>`;
  if (rest > 0) {
    for (let i = 0; i < whole; i += 1) {
      out += `<rect x="${x + whole * k + 2}" y="${y + i * k + 2}" width="${rest * k - 4}" height="${k - 4}" rx="3" class="sp-unit sp-unit--strip"/>`;
      out += `<rect x="${x + i * k + 2}" y="${y + whole * k + 2}" width="${k - 4}" height="${rest * k - 4}" rx="3" class="sp-unit sp-unit--strip"/>`;
    }
    out += `<rect x="${x + whole * k + 2}" y="${y + whole * k + 2}" width="${rest * k - 4}" height="${rest * k - 4}" rx="2" class="sp-unit sp-unit--corner"/>`;
  }
  if (label)
    out += `<text class="sp-caption" x="${x + (side * k) / 2}" y="${y - 12}" text-anchor="middle">côté ${txtN(side, 2)} m</text>`;
  return out;
}

// ─────────────────────────────── place 3: the street zone ───────────────────────────────

export const ZONE = { x: 40, y: 90, w: 600, h: 600 };
export const SKIP = { x: 690, y: 100, w: 190, h: 150 };
export const PALLET = { x: 690, y: 290, w: 190, h: 230 };
export const SIGN = { x: 690, y: 560, w: 190, h: 130 };
/** The grid of k frames: columns. */
const colsOf = (k) => (k <= 3 ? k : Math.ceil(k / 2));
/** The neutral cards of the frames while x² is unknown: k cards of 150 × 150, no lattice. → [[x, y]] top-lefts. */
export function neutralFrames(k) {
  const cols = colsOf(k);
  const rows = Math.ceil(k / cols);
  const size = Math.min(150, Math.floor((ZONE.w - 40 - (cols - 1) * 20) / cols));
  const x0 = ZONE.x + (ZONE.w - cols * size - (cols - 1) * 20) / 2;
  const y0 = ZONE.y + 30;
  return {
    size,
    at: Array.from({ length: k }, (_, i) => [x0 + (i % cols) * (size + 20), y0 + Math.floor(i / cols) * (size + 20)]),
    rows,
  };
}
/** The neutral strip under the cards. */
export const neutralStrip = (k) => {
  const f = neutralFrames(k);
  return { x: ZONE.x + 150, y: f.at.at(-1)[1] + f.size + 50, w: 300, h: 90 };
};
/**
 * The true scale of a floor: k frames of side √a, the strip w × h m under them; the largest px a metre (a multiple of
 * 10, at least 10) that fits the zone with a metre between. → { k: px a metre, side: px }.
 */
export function scaleOf(k, a, strip = [5, 2]) {
  const side = Math.sqrt(Math.max(a, 0));
  const cols = colsOf(k);
  const rows = Math.ceil(k / cols);
  const wm = Math.max(cols * side, strip[0]);
  const hm = rows * side + 1 + strip[1];
  const fit = Math.min(ZONE.w / wm, ZONE.h / hm);
  return { k: Math.max(10, Math.floor(fit / 10) * 10), side };
}
/** Tiles of 1 m² stacked as a counted pile in a box (x, y, w): the count written big. */
const pileSvg = (x, y, w, n, cls = '') =>
  `${Array.from({ length: Math.min(n, 8) }, (_, i) => `<rect x="${x + w / 2 - 30 + i * 2}" y="${y + 58 - i * 5}" width="56" height="34" rx="4" class="sp-tile ${cls}"/>`).join('')}${n ? `<text class="sp-count" x="${x + w / 2}" y="${y + 40}" text-anchor="middle" data-sp-count="${n}">${n}</text>` : ''}`;
/** A frame as a neutral card (« x ? ») holding a pile of `n` tiles. */
export const frameCardSvg = (x, y, size, n, i, { live = false, hatch = false } = {}) =>
  `<g class="sp-frame ${live ? 'is-live' : ''}" data-sp-frame="${i}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="10"/>
    <text class="sp-frame__x" x="${x + 14}" y="${y + 30}">x ?</text>
    ${hatch ? `<rect x="${x + 20}" y="${y + size - 46}" width="${size - 40}" height="26" rx="5" class="sp-strip sp-strip--bit"/>` : ''}
    ${pileSvg(x, y + size / 2 - 50, size, n)}</g>`;
/** The strip of smooth concrete (« la bande de roulage »), its area written. */
export const stripSvg = (x, y, w, h, area, { piece = '' } = {}) =>
  `<g class="sp-strip-g" ${piece ? `data-sp-piece="${piece}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="sp-strip"/><text class="sp-strip__text" x="${x + w / 2}" y="${y + h / 2 + 7}" text-anchor="middle">bande ${txtN(area)} m²</text></g>`;
/** The skip beside the zone, what it holds written. */
export const skipSvg = (held = '') =>
  `<g class="sp-skip"><path d="M${SKIP.x} ${SKIP.y + 20} L${SKIP.x + SKIP.w} ${SKIP.y + 20} L${SKIP.x + SKIP.w - 18} ${SKIP.y + SKIP.h} L${SKIP.x + 18} ${SKIP.y + SKIP.h} Z"/><text class="sp-caption" x="${SKIP.x + SKIP.w / 2}" y="${SKIP.y + 12}" text-anchor="middle">la benne</text>${held ? `<text class="sp-strip__text" x="${SKIP.x + SKIP.w / 2}" y="${SKIP.y + 90}" text-anchor="middle">${held}</text>` : ''}</g>`;
/** The pallet and its count (negative: the tiles that miss drawn as dashed holes). */
export const palletSvg = (n, { piece = '' } = {}) => {
  const P = PALLET;
  const holes =
    n < 0
      ? Array.from(
          { length: Math.min(-n, 8) },
          (_, i) =>
            `<rect x="${P.x + 20 + (i % 4) * 40}" y="${P.y + 150 + Math.floor(i / 4) * 34}" width="32" height="26" rx="4" class="sp-hole"/>`,
        ).join('')
      : '';
  return `<g class="sp-pallet" ${piece ? `data-sp-piece="${piece}"` : ''}><rect x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="10" class="sp-pallet__wood"/>
    <text class="sp-caption" x="${P.x + P.w / 2}" y="${P.y + 26}" text-anchor="middle">la palette</text>
    ${n > 0 ? pileSvg(P.x, P.y + 50, P.w, n) : `<text class="sp-count ${n < 0 ? 'is-no' : ''}" x="${P.x + P.w / 2}" y="${P.y + 110}" text-anchor="middle" data-sp-count="${n}">${txtN(n)}</text>${holes}`}
    <text class="sp-caption" x="${P.x + P.w / 2}" y="${P.y + P.h - 12}" text-anchor="middle">carreaux de 1 m²</text></g>`;
};
/** The architect's sign: the equation as it stands now (a KaTeX plate is laid over it by the place). */
export const signSvg = () =>
  `<g class="sp-sign"><rect x="${SIGN.x}" y="${SIGN.y}" width="${SIGN.w}" height="${SIGN.h}" rx="10"/><text class="sp-caption" x="${SIGN.x + SIGN.w / 2}" y="${SIGN.y + 24}" text-anchor="middle">le panneau</text></g>`;
/** The floor at its true scale: k frames of side √a (px `side`), each with its a tiles in a square (when `tiles`). */
export function trueFloorSvg(k, a, strip, { tiles = true, stripOut = true } = {}) {
  const sc = scaleOf(k, a, strip);
  const s = sc.side * sc.k;
  const cols = colsOf(k);
  const rows = Math.ceil(k / cols);
  const x0 = ZONE.x + (ZONE.w - Math.max(cols * s, strip[0] * sc.k)) / 2;
  const y0 = ZONE.y + 20;
  let out = floorLattice(ZONE.x, ZONE.y, Math.floor(ZONE.w / sc.k) * sc.k, Math.floor(ZONE.h / sc.k) * sc.k, sc.k, 5);
  for (let i = 0; i < k; i += 1) {
    const x = x0 + (i % cols) * s;
    const y = y0 + Math.floor(i / cols) * s;
    out += `<g class="sp-frame is-true" data-sp-frame="${i}"><rect x="${x}" y="${y}" width="${s}" height="${s}"/>`;
    const n = Math.round(Math.sqrt(a));
    if (tiles && n * n === a)
      for (let u = 0; u < n; u += 1)
        for (let v = 0; v < n; v += 1)
          out += `<rect x="${x + u * sc.k + 2}" y="${y + v * sc.k + 2}" width="${sc.k - 4}" height="${sc.k - 4}" rx="2" class="sp-tile"/>`;
    out += '</g>';
  }
  if (!stripOut) out += stripSvg(x0, y0 + rows * s + sc.k, strip[0] * sc.k, strip[1] * sc.k, strip[0] * strip[1]);
  out += `<text class="sp-caption" x="${ZONE.x + ZONE.w - 8}" y="${ZONE.y + ZONE.h - 10}" text-anchor="end">un carreau : 1 m</text>`;
  return out;
}

/** The plan of the park (the shifted bowl): the gate at 0, the bowl's centre at 5 m; x from 3 to 7, 150 px a metre. */
export const SHIFT = { k: 150, x0: 3, x1: 7, y0: -0.4, y1: 2.8, left: 180, top: 130, c: 5 };
export const sx = (x) => round(SHIFT.left + SHIFT.k * (x - SHIFT.x0), 6);
export const sy = (y) => round(SHIFT.top + SHIFT.k * (SHIFT.y1 - y), 6);
/** Where a plot can stand on the plan: every 0,1 m from 3 to 7. */
export const SHIFT_XS = Array.from({ length: 41 }, (_, i) => round(SHIFT.x0 + i / 10));
/** The x of the shifted wall at height h: c − √h and c + √h. */
export const shiftedOf = (h) => solutionsOf(h).map((d) => round(SHIFT.c + d));
export function shiftSvg({ h = null, plots = [] } = {}) {
  const { x0, x1, y0, y1, c } = SHIFT;
  let out = `<rect x="${sx(x0) - 12}" y="${sy(y1) - 12}" width="${(x1 - x0) * SHIFT.k + 24}" height="${(y1 - y0) * SHIFT.k + 24}" rx="10" class="sp-paper"/>`;
  out += latticeSvg({ x0, x1, y0, y1 }, sx, sy);
  const pts = [];
  for (let x = c - 1.67; x <= c + 1.67 + 1e-9; x += 0.02)
    pts.push(`${sx(x).toFixed(1)},${sy((x - c) ** 2).toFixed(1)}`);
  out += `<polyline class="sp-wall" points="${pts.join(' ')}"/>`;
  out += `<line class="sp-axis" x1="${sx(x0)}" y1="${sy(0)}" x2="${sx(x1)}" y2="${sy(0)}"/>`;
  for (let i = 30; i <= 70; i += 1)
    out += `<line class="sp-tick" x1="${sx(i / 10)}" y1="${sy(0) - (i % 5 ? 4 : 8)}" x2="${sx(i / 10)}" y2="${sy(0) + (i % 5 ? 4 : 8)}"/>`;
  for (let i = 3; i <= 7; i += 1)
    out += `<text class="sp-num" x="${sx(i)}" y="${sy(0) + 34}" text-anchor="middle">${i}</text>`;
  out += `<g class="sp-gate"><path d="M${sx(x0) - 20} ${sy(0) + 70} h-110 m0 0 l14 -9 m-14 9 l14 9"/><text class="sp-caption" x="${sx(x0) - 76}" y="${sy(0) + 96}" text-anchor="middle">l’entrée, à 0 m</text></g>`;
  out += `<text class="sp-caption" x="${sx(c)}" y="${sy(0) + 62}" text-anchor="middle">centre du bowl : 5 m</text>`;
  out += `<rect class="sp-post" x="${sx(x0) - 46}" y="${sy(y1)}" width="12" height="${sy(y0) - sy(y1)}" rx="4"/>`;
  if (h !== null) {
    out += `<line class="sp-beam" x1="${sx(x0) - 40}" y1="${sy(h)}" x2="${sx(x1)}" y2="${sy(h)}"/>`;
    out += shiftedOf(h)
      .filter((x) => x >= x0 && x <= x1)
      .map((x) => `<circle class="sp-glint" cx="${sx(x)}" cy="${sy(h)}" r="10"/>`)
      .join('');
  }
  out += `<g class="sp-laser is-live" data-sp-handle="laser" transform="translate(${sx(x0) - 40} ${sy(h ?? 0)})"><rect x="-24" y="-24" width="48" height="48" rx="12" class="sp-hit"/><rect x="-18" y="-10" width="36" height="20" rx="6"/><circle cx="10" cy="0" r="4" class="sp-laser__eye"/></g>`;
  out += plots.map((p) => plotSvg(p.x, p.state, [sx(p.x), sy(0)])).join('');
  return out;
}
/** The laser on the park's plan for a pointer's y (every 0,01 m, magnets). */
export const shiftLaserAt = (py, magnets = []) => laserAt(72 + BOWL.k * ((py - SHIFT.top) / SHIFT.k), magnets);

/** The big bowl of the opening question, drawn as a PROFILE (no axes): 7 m wide, 2,45 m deep. */
export const bigBowlSvg = () => {
  const k = 56;
  const pts = [];
  for (let x = -3.5; x <= 3.5001; x += 0.05)
    pts.push(`${(240 + k * x).toFixed(1)},${(160 - k * 0.2 * x * x).toFixed(1)}`);
  return `<polygon points="${(240 - 3.5 * k).toFixed(1)},${(160 - k * 2.45).toFixed(1)} ${pts.join(' ')} ${(240 + 3.5 * k).toFixed(1)},${(160 - k * 2.45).toFixed(1)} ${(240 + 3.5 * k + 20).toFixed(1)},${(160 - k * 2.45).toFixed(1)} ${(240 + 3.5 * k + 20).toFixed(1)},176 ${(240 - 3.5 * k - 20).toFixed(1)},176 ${(240 - 3.5 * k - 20).toFixed(1)},${(160 - k * 2.45).toFixed(1)}" fill="#dfe3ea"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="${BLUE}" stroke-width="4"/>
    <line x1="${240 - 3.5 * k}" y1="${160 - k * 1.8}" x2="${240 + 3.5 * k}" y2="${160 - k * 1.8}" stroke="${ORANGE}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <text x="${240 + 3.5 * k - 4}" y="${160 - k * 1.8 - 8}" text-anchor="end" font-size="15" font-weight="800" fill="${INK}">1,8 m</text>
    <circle cx="240" cy="160" r="4" fill="${INK}"/><text x="240" y="186" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">centre</text>`;
};
