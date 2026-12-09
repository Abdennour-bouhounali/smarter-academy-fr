/**
 * « Le cadre extensible » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the bakery's lab, its worktop; dark ink and the brand blue for Zéro, the people and what he
 * handles. One viewBox for every place: W × H (kit2d's scene box).
 * THE FRAME: Mme Petit bakes sheet cakes in an EXTENSIBLE steel frame — one part slides (its side is x, the size the
 * client chooses), the other is fixed (3 cm, 2 cm…). A cake (x + p) by (x + q) is cut along the frame's JOINTS: one cut
 * gives two strips (x(x + q) + p(x + q)), two cuts four pieces (x², qx, px, pq). « Le cadre raccourci »: a strip of 1
 * cut off the top leaves (x + p)(x − 1) — the strip's pieces are red, they leave the cake. « Le contrôle »: the frame
 * set to a value of x, counted in cells of 1 cm.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

/** (x + p)(x + q) developed: { a2, a1, a0 } for a2·x² + a1·x + a0. */
export const productOf = (p, q) => ({ a2: 1, a1: p + q, a0: p * q });
/** a2·x² + a1·x + a0 at x = v. */
export const polyAt = ({ a2, a1, a0 }, v) => a2 * v * v + a1 * v + a0;
/** a2·x² + a1·x + a0 written as on paper, in LaTeX: « x^2 + 5x + 6 », « x^2 - x - 6 ». */
export function polyTex({ a2 = 0, a1 = 0, a0 = 0 }) {
  const terms = [];
  const push = (c, t) => {
    if (!c) return;
    const abs = Math.abs(c);
    const body = t ? `${abs === 1 ? '' : abs}${t}` : String(abs);
    terms.push(terms.length ? `${c < 0 ? '-' : '+'} ${body}` : `${c < 0 ? '-' : ''}${body}`);
  };
  push(a2, 'x^2');
  push(a1, 'x');
  push(a0, '');
  return terms.length ? terms.join(' ') : '0';
}
/** x + p written: « x + 3 », « x - 2 ». */
export const sumTex = (p) => (p < 0 ? `x - ${-p}` : `x + ${p}`);

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, in the bakery's apron. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ck-zero><g class="ck-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 66h32l-4 34h-24z" fill="#fff8ec" stroke="${INK}" stroke-width="2"/><path d="M18 66q12 -10 24 0" fill="none" stroke="${INK}" stroke-width="1.5"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
export const personSvg = (
  x,
  y,
  { name = '', shirt = '#19a3a8', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, key = name, glasses = false } = {},
) =>
  `<g transform="translate(${x} ${y})" data-ck-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="6" fill="${INK}"/><ellipse cx="12" cy="-4" rx="11" ry="6" fill="${INK}"/>
    <path d="M-28 -108q28 -12 56 0l-4 66h-48z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="${shirt}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${glasses ? `<circle cx="-8" cy="-127" r="6" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-127" r="6" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-2 -127h4" stroke="${INK}" stroke-width="2"/>` : `<circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>`}
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="ck-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same clothes in every place. */
export const LOOK = {
  'Mme Petit': { shirt: '#f4a259', hair: '#3b2a20', glasses: false },
  Léo: { shirt: '#2fb38a', hair: '#c98a3a' },
  Hugo: { shirt: '#5aa7d8', hair: '#6b4426' },
};

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** The bakery's lab: a pale tiled wall, shelves with jars, an oven, the worktop's line. */
export const bakerySvg = () => `<rect width="${W}" height="${H}" fill="#f7f4ee"/>
  ${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 80} 0v470" stroke="#efe9df" stroke-width="2"/>`).join('')}
  ${Array.from({ length: 6 }, (_, i) => `<path d="M0 ${i * 80}h${W}" stroke="#efe9df" stroke-width="2"/>`).join('')}
  <rect x="40" y="60" width="300" height="10" rx="3" fill="#e9dcc8"/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${58 + i * 56}" y="${28 + (i % 2) * 6}" width="34" height="${32 - (i % 2) * 6}" rx="6" fill="${['#fbe7d4', '#e6eefc', '#fdf1cf'][i % 3]}"/>`).join('')}
  <rect x="${W - 210}" y="40" width="170" height="150" rx="14" fill="#eceef3"/>
  <rect x="${W - 190}" y="62" width="130" height="90" rx="8" fill="#f8f9fb"/>
  <path d="M0 ${H - 120}h${W}v120h-${W}z" fill="#efe6d8"/>`;

/** The worktop under the frame: a pale marble slab. */
export const worktopSvg = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" class="ck-worktop"/>`;

// ─────────────────────────────── the frame and its cake (place A, B) ───────────────────────────────

/** The frame's corner on the worktop, the length a unit (1 cm of cake) is drawn, and the length x is drawn. */
export const CAKE = { x0: 150, y0: 170 };
export const U = 30;
export const XU = 240;

/** A side x + p as its parts' pixel lengths: [XU, p·U] (p may be 0). */
const partsOf = (p) => (p ? [XU, p * U] : [XU]);

/**
 * The cake of the frame (x + p) by (x + q) as `cut` leaves it: `{ v, h }` — cut along the vertical joint (two strips
 * side by side), the horizontal one (two strips one above the other), both (four pieces) or none (whole). Each part is
 * `data-ck-cake="<id>"`: TL, TR, BL, BR for a piece, L, R, T, B for a strip, ALL for the whole cake. `labels`: id → the
 * card's text laid on it. A gap of 8 px shows a cut.
 */
export function cakeParts(p, q, cut = {}, x0 = CAKE.x0, y0 = CAKE.y0) {
  const [cw, rh] = [partsOf(p), partsOf(q)];
  const cols =
    cut.v && cw.length > 1
      ? [
          ['L', [0]],
          ['R', [1]],
        ]
      : [['', cw.map((_, i) => i)]];
  const rows =
    cut.h && rh.length > 1
      ? [
          ['T', [0]],
          ['B', [1]],
        ]
      : [['', rh.map((_, i) => i)]];
  const gx = cut.v ? 8 : 0;
  const gy = cut.h ? 8 : 0;
  const out = [];
  for (const [rn, ri] of rows)
    for (const [cn, ci] of cols) {
      const x = x0 + (ci[0] ? cw[0] + gx : 0);
      const y = y0 + (ri[0] ? rh[0] + gy : 0);
      const w = ci.reduce((t, i) => t + cw[i], 0);
      const h = ri.reduce((t, i) => t + rh[i], 0);
      const id = rn && cn ? rn + cn : rn || cn ? rn || cn : 'ALL';
      out.push({ id, x, y, w, h, c: [x + w / 2, y + h / 2] });
    }
  return out;
}
export function cakeSvg(p, q, { cut = {}, labels = {}, x0 = CAKE.x0, y0 = CAKE.y0 } = {}) {
  return cakeParts(p, q, cut, x0, y0)
    .map(
      ({ id, x, y, w, h }) => `<g class="ck-piece ${labels[id] ? 'is-named' : ''}" data-ck-cake="${id}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>
      ${labels[id] ? `<text x="${x + w / 2}" y="${y + h / 2 + 9}" text-anchor="middle">${labels[id]}</text>` : ''}</g>`,
    )
    .join('');
}
/** What a piece of the four is worth, written as on its card: TL x², TR px, BL qx, BR pq. */
export const pieceText = (p, q, id) => ({ TL: 'x²', TR: `${p}x`, BL: `${q}x`, BR: String(p * q) })[id];
/** The steel frame around the cake, its two joints dashed (where the frame slides) and its rulers « x », « p ». */
export function frameSvg(p, q, { x0 = CAKE.x0, y0 = CAKE.y0, joints = true } = {}) {
  const w = XU + p * U;
  const h = XU + q * U;
  const ruler = (x1, y1, x2, y2, t, tx, ty) =>
    `<path d="M${x1} ${y1}L${x2} ${y2}" class="ck-ruler"/><text x="${tx}" y="${ty}" text-anchor="middle" class="ck-side">${t}</text>`;
  return `<g class="ck-frame">
    <rect x="${x0 - 10}" y="${y0 - 10}" width="${w + 20}" height="${h + 20}" rx="10" class="ck-frame__steel"/>
    ${joints && p ? `<path d="M${x0 + XU} ${y0 - 22}v${h + 44}" class="ck-joint"/>` : ''}
    ${joints && q ? `<path d="M${x0 - 22} ${y0 + XU}h${w + 44}" class="ck-joint"/>` : ''}
    ${ruler(x0, y0 - 34, x0 + XU, y0 - 34, 'x', x0 + XU / 2, y0 - 42)}
    ${p ? ruler(x0 + XU, y0 - 34, x0 + w, y0 - 34, String(p), x0 + XU + (p * U) / 2, y0 - 42) : ''}
    ${ruler(x0 - 34, y0, x0 - 34, y0 + XU, 'x', x0 - 50, y0 + XU / 2 + 6)}
    ${q ? ruler(x0 - 34, y0 + XU, x0 - 34, y0 + h, String(q), x0 - 50, y0 + XU + (q * U) / 2 + 6) : ''}</g>`;
}
/** Where the knife lies at rest, and where each joint is cut (the middle of its line). */
export const KNIFE_HOME = [800, 600];
export const jointAt = (p, q, which, x0 = CAKE.x0, y0 = CAKE.y0) =>
  which === 'v' ? [x0 + XU, y0 + (XU + q * U) / 2] : [x0 + (XU + p * U) / 2, y0 + XU];
/** The baker's knife, a piece he carries onto a joint. */
export const knifeSvg = (x, y, id = '') =>
  `<g ${id ? `data-ck-piece="${id}"` : ''} class="ck-knife" transform="translate(${x} ${y}) rotate(-35)">
    <path d="M-60 -7h70l28 7l-28 7h-70z" class="ck-knife__blade"/><rect x="-100" y="-9" width="44" height="18" rx="6" class="ck-knife__handle"/></g>`;
/** A label card « x² », « 3x »…, a piece he carries onto a piece of the cake. */
export const CARD_HOME = (i) => [800, 200 + i * 78];
export const cardSvg = (x, y, text, id = '') =>
  `<g ${id ? `data-ck-piece="${id}"` : ''} class="ck-card" transform="translate(${x} ${y})">
    <rect x="-52" y="-28" width="104" height="56" rx="10"/><text y="10" text-anchor="middle">${text}</text></g>`;

// ─────────────────────────────── place B: the strip cut off ───────────────────────────────

/**
 * The frame (x + p) by x and its cake: whole until the cut; once cut, the body (x + p) by (x − 1) stays and its top
 * strip of 1 is a piece of its own (`stripSvg`) whose two parts are RED — they leave the cake: −x and −p.
 */
export const STRIP_LINE = (p, x0 = CAKE.x0, y0 = CAKE.y0) => [x0 + (XU + p * U) / 2, y0 + U];
export function shortCakeSvg(p, { cut = false, x0 = CAKE.x0, y0 = CAKE.y0 } = {}) {
  const top = cut ? y0 + U : y0;
  const h = cut ? XU - U : XU;
  return `<g class="ck-piece"><rect x="${x0}" y="${top}" width="${XU}" height="${h}" rx="6"/>
      <rect x="${x0 + XU}" y="${top}" width="${p * U}" height="${h}" rx="6"/></g>`;
}
/** Where the strip lies once cut (lifted 16 px above the cake). */
export const STRIP_AT = (p, x0 = CAKE.x0, y0 = CAKE.y0) => [x0 + (XU + p * U) / 2, y0 - 16 + U / 2];
/** The strip of 1 cut off, centred on (x, y): −x and −p, red. */
export function stripSvg(x, y, p, id = '') {
  const w = XU + p * U;
  const l = x - w / 2;
  const t = y - U / 2;
  return `<g ${id ? `data-ck-piece="${id}"` : ''} class="ck-strip">
      <rect x="${l}" y="${t}" width="${XU}" height="${U}" rx="4" class="ck-piece__red"/>
      <rect x="${l + XU}" y="${t}" width="${p * U}" height="${U}" rx="4" class="ck-piece__red"/>
      <text x="${l + XU / 2}" y="${t + 22}" text-anchor="middle" class="ck-red-t">−x</text>
      <text x="${l + XU + (p * U) / 2}" y="${t + 22}" text-anchor="middle" class="ck-red-t">−${p}</text></g>`;
}
/** The scraps bin, where the strip cut off goes. */
export const BIN = [800, 470];
export const binSvg = () => `<g class="ck-bin"><path d="M${BIN[0] - 70} ${BIN[1] - 40}h140l-14 90h-112z"/>
  <text x="${BIN[0]}" y="${BIN[1] + 74}" text-anchor="middle" class="ck-side">les chutes</text></g>`;

// ─────────────────────────────── place C: the frame set to a value ───────────────────────────────

/** A cell of the measuring frame (1 cm), the frame's corner, the values x can take. */
const CELL = 20;
export const GRID = { x0: 150, y0: 160 };
export const X_VALUES = [4, 5, 6, 7, 8, 9, 10, 11, 12];
/** The handle of the frame: its bottom-right corner, for x = v and the frame (x + p) by (x + q). */
export const handleAt = (v, p, q) => [GRID.x0 + (v + p) * CELL, GRID.y0 + (v + q) * CELL];
/** The frame set to x = v: (v + p) by (v + q) cells, its two sides written with their values. */
export function gridSvg(v, p, q) {
  const [w, h] = [(v + p) * CELL, (v + q) * CELL];
  const sign = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
  let cells = '';
  for (let i = 1; i < v + p; i++) cells += `<path d="M${GRID.x0 + i * CELL} ${GRID.y0}v${h}" class="ck-grid"/>`;
  for (let j = 1; j < v + q; j++) cells += `<path d="M${GRID.x0} ${GRID.y0 + j * CELL}h${w}" class="ck-grid"/>`;
  return `<g class="ck-measure"><rect x="${GRID.x0}" y="${GRID.y0}" width="${w}" height="${h}" class="ck-measure__cake"/>${cells}
    <rect x="${GRID.x0 - 8}" y="${GRID.y0 - 8}" width="${w + 16}" height="${h + 16}" rx="8" class="ck-frame__steel"/>
    <text x="${GRID.x0 + w / 2}" y="${GRID.y0 - 20}" text-anchor="middle" class="ck-side">x ${sign(p)} = ${v + p}</text>
    <text x="${GRID.x0 - 18}" y="${GRID.y0 + h / 2}" text-anchor="end" class="ck-side">x ${sign(q)} = ${v + q}</text></g>`;
}
/** The handle he drags: the frame's corner. */
export const handleSvg = (x, y, id = '') =>
  `<g ${id ? `data-ck-piece="${id}"` : ''} class="ck-handle" transform="translate(${x} ${y})"><circle r="18"/><path d="M-7 -7l14 14M-7 7l14 -14" /></g>`;
