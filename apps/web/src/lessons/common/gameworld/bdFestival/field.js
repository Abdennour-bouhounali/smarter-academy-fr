/**
 * « Le festival de la BD » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the festival's tent, its bunting, the stand's table; dark ink and the brand blue for Zéro,
 * the people and the pieces he handles. One viewBox for every place: W × H (kit2d's scene box).
 * THE PIECES of the stand's stock: a CARTON holds x albums (every carton the same x — the printer has not said how
 * many), a loose ALBUM is 1. A piece is BLUE when it is on the stand (+) and RED, stamped « − », when it is to take
 * away (−): a carton to send back, an album owed. A blue piece and a red piece of the same kind cancel: they leave the
 * table together. A pile of pieces is an expression ax + b: a = the cartons' signs added, b = the albums'.
 * « Le bon de retour »: the NOTE he fills with copies from the TRAY. « La commande de l'école »: the school's BAG,
 * poured on the table, its pieces turned over by a tap. « Les trois stands »: the SLIP copied onto three baskets, then
 * the factor's CHIP carried onto each term of the board.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const RED = '#e0405e';
const BLUE = '#3b6cf6';

/** A number as it is written in French: a true minus sign. */
export const fr = (n) => String(n).replace('-', '−');

// ─────────────────────────────── the maths of a pile (PURE) ───────────────────────────────

/** A pile's expression: { a, b } for ax + b. */
export const exprOf = (pile) => ({
  a: pile.filter((p) => p.t === 'x').reduce((s, p) => s + p.s, 0),
  b: pile.filter((p) => p.t === '1').reduce((s, p) => s + p.s, 0),
});
/** The pieces of ax + b: |a| cartons, then |b| albums, each with its sign. */
export const piecesOf = (a, b, extra = {}) => [
  ...Array.from({ length: Math.abs(a) }, () => ({ t: 'x', s: Math.sign(a), ...extra })),
  ...Array.from({ length: Math.abs(b) }, () => ({ t: '1', s: Math.sign(b), ...extra })),
];
/** What stays on the table once each blue piece has left with a red piece of its kind. */
export const cancelled = (pile) => {
  const { a, b } = exprOf(pile);
  return piecesOf(a, b);
};
/** The opposite of ax + b. */
export const oppositeOf = ({ a, b }) => ({ a: -a, b: -b });
/** k(ax + b), developed. */
export const timesOf = (k, { a, b }) => ({ a: k * a, b: k * b });

/** ax + b written as on paper, in LaTeX: « -3x - 5 », « x + 2 », « 4 », « 0 ». */
export function exprTex({ a, b }) {
  const head = a === 0 ? '' : a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  if (!head) return String(b);
  if (b === 0) return head;
  return `${head} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
}
/** The same in plain text with a true minus (a console's choice, a copy's hole). */
export const exprText = (e) => exprTex(e).replace(/-/g, '−');

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, with his festival badge. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-bd-zero><g class="bd-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M30 54v12" stroke="${BLUE}" stroke-width="3"/><rect x="18" y="64" width="24" height="18" rx="3" fill="#ffe08a" stroke="${INK}" stroke-width="2"/>
      <path d="M30 68v12M23 70h5M23 74h5M32 70h5M32 74h5" stroke="${INK}" stroke-width="1.5"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
export const personSvg = (
  x,
  y,
  { name = '', shirt = '#19a3a8', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, key = name, glasses = false } = {},
) =>
  `<g transform="translate(${x} ${y})" data-bd-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="6" fill="${INK}"/><ellipse cx="12" cy="-4" rx="11" ry="6" fill="${INK}"/>
    <path d="M-28 -108q28 -12 56 0l-4 66h-48z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="${shirt}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${glasses ? `<circle cx="-8" cy="-127" r="6" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="8" cy="-127" r="6" fill="none" stroke="${INK}" stroke-width="2"/><path d="M-2 -127h4" stroke="${INK}" stroke-width="2"/>` : `<circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>`}
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="bd-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same clothes in every place. */
export const LOOK = {
  'Mme Garnier': { shirt: '#9b5de5', hair: '#8a8f99', glasses: true },
  Hugo: { shirt: '#5aa7d8', hair: '#6b4426' },
};

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

/** The festival's tent: its canvas, its bunting, other stands far behind, the floor. */
export const tentSvg = () => `<rect width="${W}" height="${H}" fill="#f4f6fc"/>
  <path d="M0 70l480 -56l480 56v60h-${W}z" fill="#eef0fb"/>
  <path d="M0 130q60 26 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0" fill="none" stroke="#dfe3f5" stroke-width="4"/>
  ${Array.from({ length: 16 }, (_, i) => `<path d="M${i * 60 + 10} ${134 + (i % 2) * 4}l20 30l20 -30z" fill="${['#fbe3e6', '#e3ebfd', '#fdf3d6'][i % 3]}"/>`).join('')}
  ${[0, 1, 2].map((i) => `<rect x="${130 + i * 280}" y="230" width="180" height="90" rx="8" fill="#eef1f8"/><rect x="${130 + i * 280}" y="216" width="180" height="20" rx="6" fill="#e6e9f6"/>`).join('')}
  <path d="M0 ${H - 120}h${W}v120h-${W}z" fill="#ece8e0"/>`;

// ─────────────────────────────── the stand's table and its pieces ───────────────────────────────

/** The table seen from a little above: its top from TABLE.top back to TABLE.y front; cartons in the back row, albums in front. */
export const TABLE = { x0: 150, x1: 660, y: 540, top: 462, cartons: 457, albums: 516 };
const CAR = { w: 48, h: 42, step: 52 };
const ALB = { w: 30, h: 38, step: 34 };

/** The table, its cloth and its sign « Librairie Garnier ». */
export const tableSvg = () => `<g class="bd-table">
    <path d="M${TABLE.x0 + 22} ${TABLE.top}H${TABLE.x1 - 22}L${TABLE.x1} ${TABLE.y}H${TABLE.x0}z" class="bd-table__surface"/>
    <rect x="${TABLE.x0}" y="${TABLE.y}" width="${TABLE.x1 - TABLE.x0}" height="22" rx="4" class="bd-table__top"/>
    <path d="M${TABLE.x0 + 6} ${TABLE.y + 22}h${TABLE.x1 - TABLE.x0 - 12}l-10 66h-${TABLE.x1 - TABLE.x0 - 32}z" class="bd-table__cloth"/>
    <text x="${(TABLE.x0 + TABLE.x1) / 2}" y="${TABLE.y + 64}" text-anchor="middle" class="bd-table__sign">Librairie Garnier</text></g>`;

/** A carton (x albums), centred on (x, y); `s`: +1 blue, −1 red; `k`: its scale. */
const cartonSvg = (x, y, s = 1, { k = 1, id = '', cls = '', bare = false } = {}) =>
  `<g class="bd-piece bd-carton ${s < 0 ? 'is-neg' : ''} ${cls}" ${id !== '' ? `data-bd-pc="${id}"` : ''} transform="translate(${x} ${y}) scale(${k})">
    <rect x="${-CAR.w / 2}" y="${-CAR.h / 2}" width="${CAR.w}" height="${CAR.h}" rx="4"/>
    <path d="M${-CAR.w / 2} ${-CAR.h / 2 + 10}h${CAR.w}" class="bd-carton__flap"/>
    ${bare ? '' : `<text x="0" y="13" text-anchor="middle">${s < 0 ? '−x' : 'x'}</text>`}</g>`;

/** An album (1), centred on (x, y). */
const albumSvg = (x, y, s = 1, { k = 1, id = '', cls = '', bare = false } = {}) =>
  `<g class="bd-piece bd-album ${s < 0 ? 'is-neg' : ''} ${cls}" ${id !== '' ? `data-bd-pc="${id}"` : ''} transform="translate(${x} ${y}) scale(${k})">
    <rect x="${-ALB.w / 2}" y="${-ALB.h / 2}" width="${ALB.w}" height="${ALB.h}" rx="3"/>
    <path d="M${-ALB.w / 2 + 4} ${-ALB.h / 2}v${ALB.h}" class="bd-album__spine"/>
    ${bare ? '' : `<text x="2" y="6" text-anchor="middle">${s < 0 ? '−1' : '1'}</text>`}</g>`;

/** A piece of any kind. */
export const pieceSvg = (p, x, y, o = {}) => (p.t === 'x' ? cartonSvg : albumSvg)(x, y, p.s, o);

/** Where each piece of a pile stands on the table: cartons in the back row, albums in the front, in their order. */
export function tableSpots(pile) {
  let c = 0;
  let a = 0;
  return pile.map((p) => {
    if (p.t === 'x') {
      c += 1;
      return [TABLE.x0 + 40 + (c - 1) * CAR.step, TABLE.cartons];
    }
    a += 1;
    return [TABLE.x0 + 28 + (a - 1) * ALB.step, TABLE.albums];
  });
}
/** The pile on the table; `ids`: each piece's handle is its index (data-bd-pc). */
export const pileSvg = (pile, { ids = false } = {}) => {
  const spots = tableSpots(pile);
  return pile
    .map((p, i) =>
      pieceSvg(p, spots[i][0], spots[i][1], {
        id: ids ? String(i) : '',
        cls: `${p.g ? `is-${p.g}` : ''} ${p.cls ?? ''}`,
      }),
    )
    .join('');
};

// ─────────────────────────────── « Le bon de retour »: the note and the tray ───────────────────────────────

export const NOTE = { x: 690, y: 190, w: 240, h: 230 };
/** The tray's sources: copies of each kind of piece (data-bd-piece="src-…"). */
export const SOURCES = {
  'src-xp': { t: 'x', s: 1, at: [750, 520] },
  'src-xn': { t: 'x', s: -1, at: [870, 520] },
  'src-1p': { t: '1', s: 1, at: [750, 596] },
  'src-1n': { t: '1', s: -1, at: [870, 596] },
};
/** Where piece j of the note stands (cartons on two rows, then albums on two rows). */
export function noteSpots(pile) {
  let c = 0;
  let a = 0;
  return pile.map((p) => {
    if (p.t === 'x') {
      c += 1;
      return [NOTE.x + 34 + ((c - 1) % 5) * 44, NOTE.y + 68 + Math.floor((c - 1) / 5) * 40];
    }
    a += 1;
    return [NOTE.x + 24 + ((a - 1) % 8) * 27, NOTE.y + 160 + Math.floor((a - 1) / 8) * 36];
  });
}
/** The return note and the pieces he laid on it (each a handle data-bd-pc="n<j>": a tap takes it off). */
export const noteSvg = (pile) => {
  const spots = noteSpots(pile);
  return `<g class="bd-note"><rect x="${NOTE.x}" y="${NOTE.y}" width="${NOTE.w}" height="${NOTE.h}" rx="10" class="bd-note__sheet"/>
    <text x="${NOTE.x + NOTE.w / 2}" y="${NOTE.y + 30}" text-anchor="middle" class="bd-note__title">Bon de retour</text>
    ${pile.map((p, i) => pieceSvg(p, spots[i][0], spots[i][1], { k: 0.8, id: `n${i}` })).join('')}</g>`;
};
/** The tray of labels he copies from. */
export const traySvg = () =>
  `<g class="bd-tray"><rect x="${NOTE.x}" y="466" width="${NOTE.w}" height="170" rx="12" class="bd-tray__box"/>
    <text x="${NOTE.x + NOTE.w / 2}" y="488" text-anchor="middle" class="bd-tray__name">les pièces à copier</text></g>`;
/** A source of the tray: a piece he copies. */
export const sourceSvg = (key, x = SOURCES[key].at[0], y = SOURCES[key].at[1]) =>
  `<g data-bd-piece="${key}" class="bd-src">${pieceSvg(SOURCES[key], x, y)}</g>`;

// ─────────────────────────────── « La commande de l'école »: the bag ───────────────────────────────

export const BAG_HOME = [820, 330];
/** The school's bag: « −( … ) » written on it, the pieces inside drawn small. */
export const bagSvg = (x, y, pile, label, id = '') =>
  `<g ${id ? `data-bd-piece="${id}"` : ''} class="bd-bag" transform="translate(${x} ${y})">
    <path d="M-70 -50q0 -24 18 -30h104q18 6 18 30v96q0 14 -14 14h-112q-14 0 -14 -14z" class="bd-bag__cloth"/>
    <path d="M-30 -80q30 -30 60 0" class="bd-bag__strap"/>
    ${pile.map((p, i) => pieceSvg(p, -46 + (i % 5) * 23, -12 + Math.floor(i / 5) * 26, { k: 0.5, bare: true })).join('')}
    <text x="0" y="50" text-anchor="middle" class="bd-bag__label">${label}</text></g>`;

// ─────────────────────────────── « Les trois stands »: the slip, the baskets, the board ───────────────────────────────

export const SLIP_HOME = [840, 300];
export const basketAt = (i) => [240 + i * 180, 300];
/** A slip of loan « 2x + 5 »: the pieces lent to one stand. */
export const slipSvg = (x, y, label, id = '') =>
  `<g ${id ? `data-bd-piece="${id}"` : ''} class="bd-slip" transform="translate(${x} ${y})">
    <rect x="-66" y="-30" width="132" height="60" rx="8"/><text x="0" y="9" text-anchor="middle">${label}</text></g>`;
/** A neighbour stand's basket; `full`: the slip's pieces are in it, red (they leave the stand). */
export const basketSvg = (i, { full = null, name = '' } = {}) => {
  const [x, y] = basketAt(i);
  return `<g class="bd-basket ${full ? 'is-full' : ''}" data-bd-basket="${i}">
    <path d="M${x - 74} ${y - 34}h148l-14 78h-120z" class="bd-basket__body"/>
    ${full ? full.map((p, j) => pieceSvg(p, x - 55 + (j % 6) * 22, y - 12 + Math.floor(j / 6) * 28, { k: 0.45, bare: true })).join('') : ''}
    <text x="${x}" y="${y + 70}" text-anchor="middle" class="bd-basket__name">${name}</text></g>`;
};
/** The board where the product is developed: « k ( ax + b ) » as boxes; the chip carried onto each term. */
export const BOARD = { x: 190, y: 160, w: 480, h: 96 };
export const termAt = (j) => [BOARD.x + 250 + j * 124, BOARD.y + 48];
const termText = (e, j) => {
  if (j === 0) return e.a === 1 ? 'x' : e.a === -1 ? '−x' : `${fr(e.a)}x`;
  return e.b < 0 ? `− ${-e.b}` : `+ ${e.b}`;
};
export const boardSvg = (k, e, done = []) =>
  `<g class="bd-board"><rect x="${BOARD.x}" y="${BOARD.y}" width="${BOARD.w}" height="${BOARD.h}" rx="12" class="bd-board__plate"/>
    <circle cx="${BOARD.x + 70}" cy="${BOARD.y + 48}" r="32" class="bd-board__home"/>
    <text x="${BOARD.x + 140}" y="${BOARD.y + 64}" text-anchor="middle" class="bd-board__paren">(</text>
    ${[0, 1].map((j) => `<g class="bd-term ${done.includes(j) ? 'is-done' : ''}" data-bd-term="${j}"><rect x="${termAt(j)[0] - 54}" y="${BOARD.y + 18}" width="108" height="60" rx="10"/><text x="${termAt(j)[0]}" y="${BOARD.y + 60}" text-anchor="middle">${termText(e, j)}</text></g>`).join('')}
    <text x="${BOARD.x + 460}" y="${BOARD.y + 64}" text-anchor="middle" class="bd-board__paren">)</text></g>`;
/** The factor's chip, a piece he carries onto each term. */
export const CHIP_HOME = [BOARD.x + 70, BOARD.y + 48];
export const chipSvg = (x, y, k, id = '') =>
  `<g ${id ? `data-bd-piece="${id}"` : ''} class="bd-chip" transform="translate(${x} ${y})"><circle r="30"/><text y="9" text-anchor="middle">${fr(k)}</text></g>`;
