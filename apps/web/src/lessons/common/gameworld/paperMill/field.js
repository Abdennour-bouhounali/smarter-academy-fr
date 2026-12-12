/**
 * « Le moulin à papier » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor (GAME_WORLD.md
 * §0 A2): cream walls, pale wood, the river's light blue; the paper white with brand-blue edges and fold lines; Zéro,
 * the people, the handles and the numbers saturated. One viewBox for every place: W × H (kit2d's scene box).
 * Design: docs/reports/DESIGN_2D_PUISSANCES_D_EXPOSANT_NEGATIF.md.
 *   la table de pliage    a sheet folded and unfolded on a table at 0,4 px a millimetre (an A0 is 336 × 476 px), the
 *                         dotted outline where it lay at the start, its factors as tiles on a rack (unfolds on top,
 *                         folds under the bar), Sami's fiche of icons;
 *   le coupe-bande        a strip of 1 m on its ruler (900 px a metre), a comb of blades set by its handle, the loupe
 *                         table where a piece fills the width again and the ruler changes its unit;
 *   la salle des formats  the A0 outline and its halvings, the piles of A4 / A5 / A6, a power card pulled open;
 *   l’expédition          a pack of 10 × 10 labels, the lid that closes a level, the pallet, the roll of 10 km.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const ORANGE = '#f08a24';
const RED = '#c2334f';

// ─────────────────────────────── numbers (PURE) ───────────────────────────────

/** A number kept to 12 decimals (0,1 × 0,1 is 0,01 here). */
export const round = (x, d = 12) => Math.round(x * 10 ** d) / 10 ** d;
/** a^e for a whole exponent, exact for the small numbers of the lesson (a^-n computed as 1 ÷ a^n). */
export const pow = (a, e) => (e >= 0 ? a ** e : round(1 / a ** -e, 12));
/** A number as a sentence writes it (« 0,125 », « −3 »), up to `d` decimals. */
export const txtN = (x, d = 6) => fr(x, d);
/** A number in KaTeX (`0{,}125`, `-3`, `1\,000`). */
export const texN = (x, d = 6) => fr(x, d).replace('−', '-').replace(',', '{,}').replace(/\s/g, '\\,');
/** n factors a written out: `2 \times 2 \times 2` (1 when n is 0). */
export const factorsTex = (a, n) => (n > 0 ? Array(n).fill(a).join(' \\times ') : '1');

/**
 * THE FOLDS (place 1): a list of moves — 'P' a fold (÷ a: a factor UNDER the bar), 'D' an unfold (× a: a factor ON
 * TOP). → { top, bottom, pairs, rest, side: 'haut' | 'bas' | null, e } (e: the exponent of what remains). PURE.
 */
export function foldsOf(moves) {
  const top = moves.filter((m) => m === 'D').length;
  const bottom = moves.filter((m) => m === 'P').length;
  const pairs = Math.min(top, bottom);
  const rest = Math.abs(top - bottom);
  return { top, bottom, pairs, rest, side: rest === 0 ? null : top > bottom ? 'haut' : 'bas', e: top - bottom };
}

// ─────────────────────────────── the A formats (places 1 and 3) ───────────────────────────────

/** The scale of the formats: 0,4 px a millimetre. */
const MM = 0.4;
/**
 * An A sheet in millimetres, in the chain where each format is the one before folded along its LONG side: A0 portrait
 * 841 × 1 189, A1 lying 841 × 594,5, A2 portrait 420,5 × 594,5… n may be negative (two A0 side by side…). → [w, h]. PURE.
 */
export function formatMm(n) {
  const k = Math.floor(n / 2);
  return n % 2 === 0 ? [841 / 2 ** k, 1189 / 2 ** k] : [841 / 2 ** k, 594.5 / 2 ** k];
}
/** The same in pixels of the scene. */
export const formatPx = (n) => formatMm(n).map((v) => round(v * MM, 6));

/** A rectangle cut in two along its long side: the first half (top or left), then the second. PURE. */
const halves = ([x, y, w, h]) =>
  h >= w - 1e-9
    ? [
        [x, y, w, h / 2],
        [x, y + h / 2, w, h / 2],
      ]
    : [
        [x, y, w / 2, h],
        [x + w / 2, y, w / 2, h],
      ];
/**
 * The cells of the format An in an A0 lying at (x, y): 2ⁿ rectangles [x, y, w, h], in the order that fills the first A1
 * before the second, the first A2 of it before the second… so 2^(n−k) cells in a row are always the k-th format's first
 * half. PURE.
 */
export function cellsOf(n, x, y) {
  const [w, h] = formatPx(0);
  let cells = [[x, y, w, h]];
  for (let i = 0; i < n; i += 1) cells = cells.flatMap(halves);
  return cells.map((c) => c.map((v) => round(v, 6)));
}
/** The region of the k-th part of the format Ak (i-th cell of `cellsOf(k)`). */
export const regionOf = (k, i, x, y) => cellsOf(k, x, y)[i];

// ─────────────────────────────── the strip and its loupe (place 2) ───────────────────────────────

/** The strip: 900 px for the piece in hand, from x 30. */
export const STRIP = { x: 30, w: 900 };
/** A length's unit on a ruler: the ruler of a piece of length L (m) is graduated every `tick` m, 4 to 10 marks. PURE. */
export function tickOf(L) {
  const t = 10 ** Math.floor(Math.log10(L / 4) + 1e-9);
  return round(t, 12);
}
/** The name of a graduation (m): « 1 cm », « 1 dixième de mm ». */
export function tickName(t) {
  const names = [
    [1, '1 m'],
    [0.1, '1 dm'],
    [0.01, '1 cm'],
    [0.001, '1 mm'],
    [0.0001, '1 dixième de mm'],
    [0.00001, '1 centième de mm'],
    [0.000001, '1 millième de mm'],
  ];
  return names.find(([v]) => Math.abs(v - t) < 1e-12)?.[1] ?? `${txtN(t, 8)} m`;
}
/** A length said with its best unit (« 10 cm », « 1 mm », « 0,1 mm », « 6,25 cm »). PURE. */
export function lengthName(L) {
  if (L >= 1 - 1e-12) return `${txtN(L)} m`;
  if (L >= 0.01 - 1e-12) return `${txtN(round(L * 100, 6))} cm`;
  return `${txtN(round(L * 1000, 6))} mm`;
}
/** The comb's count for its handle at x: its first blade stands at STRIP.x + 900 / n. Snapped 2 to 12. PURE. */
export const combAt = (x) => Math.max(2, Math.min(12, Math.round(STRIP.w / Math.max(1, x - STRIP.x))));
/** The handle's place for a count n. */
export const combX = (n) => round(STRIP.x + STRIP.w / n, 6);

// ─────────────────────────────── the packs (place 4) ───────────────────────────────

/** The packing table's block: 10 × 10 in 300 × 300 px. */
export const BLOCK = { x: 330, y: 250, s: 300 };

// ─────────────────────────────── the people and Zéro ───────────────────────────────

/** Zéro, on foot (a robot of the mill: a paper cap), feet on (x, y). `data-pm-zero`. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-pm-zero><g class="pm-zero">
    <path d="M-10 -40v34M10 -40v34" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
    <ellipse cx="0" cy="-66" rx="26" ry="27" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-9" y="-75" width="18" height="12" rx="4" fill="${BLUE}"/>
    <path d="M-25 -70q-14 12 -10 30M25 -70q14 12 10 30" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="-25" y="-126" width="50" height="36" rx="15" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-19" y="-117" width="38" height="20" rx="8" fill="${INK}"/>
    <rect x="-12" y="-114" width="7" height="11" rx="3.5" fill="#6ff0ff"/><rect x="5" y="-114" width="7" height="11" rx="3.5" fill="#6ff0ff"/>
    <path d="M-22 -126l22 -26l22 26z" fill="#fffdf6" stroke="${BLUE}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M-11 -139l11 13l11 -13" fill="none" stroke="${BLUE}" stroke-width="1.6"/>
  </g></g>`;

/** The people's look, by name: the same person keeps the same clothes in every room. */
const LOOK = {
  'Mme Garnier': { top: '#9db6e8', hair: '#b9b4ad', apron: '#fff' },
  Maëlle: { top: '#9fd6b8', hair: '#5a3420', tail: true },
  Sami: { top: '#f2c46b', hair: '#1e1a16' },
  Hugo: { top: '#f4a58a', hair: '#7a4b23', cap: '#3b6cf6' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. `data-pm-person`. */
export function who(name, x, y, s = 0.72) {
  const { top, hair, apron = '', tail = false, cap = '' } = LOOK[name] ?? LOOK.Sami;
  return `<g transform="translate(${x} ${y})" data-pm-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-16 -98h32l2 52h-36z" fill="${apron}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="#e7b48f" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${tail ? `<path d="M18 -138q16 6 12 30" fill="none" stroke="${hair}" stroke-width="7" stroke-linecap="round"/>` : ''}
    ${cap ? `<path d="M-22 -136q22 -30 44 0z" fill="${cap}" stroke="${INK}" stroke-width="2.5"/><rect x="-4" y="-140" width="34" height="6" rx="3" fill="${cap}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    <text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="pm-name">${name}</text>
  </g>`;
}

// ─────────────────────────────── the rooms (decors, pale) ───────────────────────────────

/** A room of the mill: a cream wall, a beam, the pale-wood floor or table from `table` down. */
const room = (wall, table, extra = '') => `<rect width="${W}" height="${H}" fill="${wall}"/>
  <rect x="0" y="${table}" width="${W}" height="${H - table}" fill="#f4ead8"/>
  ${Array.from({ length: Math.ceil((H - table) / 46) }, (_, i) => `<line x1="0" y1="${table + 23 + i * 46}" x2="${W}" y2="${table + 23 + i * 46}" stroke="#ecdfc7" stroke-width="2"/>`).join('')}
  <rect x="0" y="${table - 6}" width="${W}" height="6" fill="#e6d6b8"/>${extra}`;
/** The water wheel seen through a small window (heard through the wall). */
const wheelWindow = (x, y) => `<g transform="translate(${x} ${y})" opacity="0.8">
  <rect x="-46" y="-40" width="92" height="80" rx="8" fill="#e5f2fb" stroke="#d8c8a8" stroke-width="4"/>
  <circle cx="0" cy="14" r="30" fill="none" stroke="#b9d3ea" stroke-width="4"/>
  ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="14" x2="${round(30 * Math.cos((i * Math.PI) / 4), 3)}" y2="${round(14 + 30 * Math.sin((i * Math.PI) / 4), 3)}" stroke="#b9d3ea" stroke-width="3"/>`).join('')}
  <rect x="-44" y="30" width="88" height="8" fill="#cfe5f6"/></g>`;

export const pliageDecor = () => room('#f8f3ea', 140, wheelWindow(900, 64));
export const coupeDecor = () => room('#f6f4ee', 120, wheelWindow(900, 58));
export const formatsDecor = () =>
  room('#f7f3ec', 130, `<path d="M0 0l120 0l-60 40z" fill="#efe6d4"/><path d="M${W} 0l-120 0l60 40z" fill="#efe6d4"/>`);
export const expeditionDecor = () =>
  room(
    '#f3f5f7',
    150,
    `<rect x="40" y="18" width="200" height="110" rx="6" fill="#eef2f6" stroke="#dfe4ea" stroke-width="3"/>`,
  );

// ─────────────────────────────── place 1: the folding table ───────────────────────────────

/** Where the A0 lay at the start, at 0,4 px a millimetre: 336 × 476 px from (300, 150). */
export const SHEET0 = { x: 300, y: 150 };
/** The tiles' rack: unfolds on top, folds under the bar (5 a row). */
export const RACK = { x: 40, top: 196, bar: 262, bottom: 290, w: 40, h: 46, gap: 46 };
/** The tile i of a row: its top-left corner. */
export const tileAt = (row, i) => [RACK.x + i * RACK.gap, row === 'top' ? RACK.top : RACK.bottom];

/**
 * A folded sheet of the format An at (x, y) (its top-left corner kept): paper, its fold lines (the halvings it hides), a
 * light shadow. `cls`: 'pm-sheet--his' (HIS size, dashed red edge), 'pm-sheet--ghost'.
 */
export function sheetSvg(n, { x = SHEET0.x, y = SHEET0.y, cls = '', folds = 0 } = {}) {
  const [w, h] = formatPx(n);
  let lines = '';
  if (folds > 0 && n >= 0) {
    // the fold lines of the last fold, a hint of the layers under it
    const [pw, ph] = formatPx(n - 1);
    lines =
      pw > w + 1e-6
        ? `<line x1="${x + w}" y1="${y}" x2="${x + w}" y2="${y + h}" class="pm-foldline"/>`
        : ph > h + 1e-6
          ? `<line x1="${x}" y1="${y + h}" x2="${x + w}" y2="${y + h}" class="pm-foldline"/>`
          : '';
  }
  return `<g class="pm-sheet ${cls}"><rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" rx="3" class="pm-shadow"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="pm-paper"/>${lines}</g>`;
}
/** The dotted outline where a sheet lay (A0 by default). */
export const outlineSvg = (n = 0, x = SHEET0.x, y = SHEET0.y, label = '') => {
  const [w, h] = formatPx(n);
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pm-outline"/>${label ? `<text x="${x}" y="${y - 10}" class="pm-caption">${label}</text>` : ''}`;
};
/**
 * A leaflet folded in a (3, 5…): its rectangle from (w0, h0), the width divided at the 1st, 3rd… fold, the height at the
 * 2nd, 4th… (`f` net folds; negative: unfolded past the start). → [w, h]. PURE.
 */
export function leafletPx(a, f, w0, h0) {
  const g = Math.abs(f);
  const kw = a ** Math.ceil(g / 2);
  const kh = a ** Math.floor(g / 2);
  return f >= 0 ? [round(w0 / kw, 6), round(h0 / kh, 6)] : [round(w0 * kw, 6), round(h0 * kh, 6)];
}
export const leafletSvg = (w, h, { x = SHEET0.x, y = SHEET0.y, cls = '', panels = 3 } = {}) => {
  let lines = '';
  for (let i = 1; i < panels; i += 1)
    lines += `<line x1="${round(x + (w * i) / panels, 3)}" y1="${y}" x2="${round(x + (w * i) / panels, 3)}" y2="${y + h}" class="pm-foldline"/>`;
  return `<g class="pm-sheet ${cls}"><rect x="${x + 5}" y="${y + 6}" width="${w}" height="${h}" rx="3" class="pm-shadow"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="pm-paper"/>${lines}</g>`;
};
/**
 * The fold handles of a sheet An at (x, y): « plier » takes the edge of the LONG side's end and brings it over (an arrow
 * inside, toward the middle); « déplier » takes the other edge and opens it (an arrow outside). Each is a target of its
 * own (`data-pm-fold="P"` / `"D"`): a click does the gesture, a drag past the half does it too.
 */
export function foldHandles(n, { x = SHEET0.x, y = SHEET0.y, fold = true, unfold = true, hint = false } = {}) {
  const [w, h] = formatPx(n);
  const portrait = h >= w - 1e-6;
  let out = '';
  // the fold: a portrait sheet folds its bottom edge up, a lying one its right edge to the left
  if (fold) {
    const [hx, hy, dx, dy] = portrait ? [x + w / 2, y + h, 0, -1] : [x + w, y + h / 2, -1, 0];
    out += handle('P', hx, hy, dx, dy, 'plier');
    if (hint)
      out += `<path d="M${hx + dx * 14} ${hy + dy * 14} L ${hx + (dx * (portrait ? h : w)) / 2} ${hy + (dy * (portrait ? h : w)) / 2}" class="pm-hint" marker-end="url(#pm-arrow)"/>`;
  }
  // the unfold: the other edge
  if (unfold) {
    const [hx, hy, dx, dy] = portrait ? [x + w, y + h / 2, 1, 0] : [x + w / 2, y + h, 0, 1];
    out += handle('D', hx, hy, dx, dy, 'déplier');
  }
  return `<defs><marker id="pm-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${ORANGE}"/></marker></defs>${out}`;
}
/** One handle: a round grip on the edge, its arrow (dx, dy) and its word. */
const handle = (id, x, y, dx, dy, word) => {
  const tx = x + dx * 44;
  const ty = y + dy * 44 + (dy ? 6 : 6);
  return `<g class="pm-handle pm-handle--${id}" data-pm-fold="${id}"><circle cx="${x}" cy="${y}" r="30" class="pm-hit"/>
    <circle cx="${x}" cy="${y}" r="15" class="pm-grip"/>
    <path d="M${x + dx * 6 - dy * 7} ${y + dy * 6 - dx * 7} L ${x + dx * 20} ${y + dy * 20} L ${x + dx * 6 + dy * 7} ${y + dy * 6 + dx * 7} z" class="pm-grip__arrow"/>
    <text x="${dx ? tx + dx * 8 : tx}" y="${ty}" text-anchor="${dx > 0 ? 'start' : dx < 0 ? 'end' : 'middle'}" class="pm-handle__word">${word}</text></g>`;
};
/**
 * A tile of the rack: the factor `a` it stands for; `state`: '' (free), 'paired' (fused into a grey 1), 'his' (in his
 * hand: dimmed). Pieces carry `data-pm-piece="t:<row>:<i>"`.
 */
const tileSvg = (row, i, a, { state = '', live = false } = {}) => {
  const [x, y] = tileAt(row, i);
  const piece = live && !state ? `data-pm-piece="t:${row}:${i}"` : '';
  return `<g class="pm-tile ${state ? `is-${state}` : ''} ${live && !state ? 'is-live' : ''}" ${piece}><rect x="${x}" y="${y}" width="${RACK.w}" height="${RACK.h}" rx="8"/><text x="${x + RACK.w / 2}" y="${y + RACK.h / 2 + 9}" text-anchor="middle">${state === 'paired' ? '1' : a}</text></g>`;
};
/** A tile in the hand (dragged), at its centre (x, y). */
export const tileHeld = (a, x, y) =>
  `<g class="pm-tile is-held"><rect x="${x - RACK.w / 2}" y="${y - RACK.h / 2}" width="${RACK.w}" height="${RACK.h}" rx="8"/><text x="${x}" y="${y + 9}" text-anchor="middle">${a}</text></g>`;
/**
 * The rack: the bar, the words « dépliés » / « pliés », the tiles. `top`, `bottom`: the bases of the tiles (a list,
 * e.g. [2, 2] / [2, 2, 2]); `paired`: the indexes of the tiles fused (top and bottom); `live`: tiles answer the hand.
 */
export function rackSvg({ top = [], bottom = [], pairedTop = [], pairedBottom = [], live = false, hide = [] } = {}) {
  const w = Math.max(5, top.length, bottom.length) * RACK.gap - 6;
  let out = `<rect x="${RACK.x - 14}" y="${RACK.top - 36}" width="${w + 28}" height="${RACK.bottom + RACK.h - RACK.top + 72}" rx="12" class="pm-rack"/>`;
  out += `<text x="${RACK.x - 4}" y="${RACK.top - 12}" class="pm-caption">dépliés : en haut</text>`;
  out += `<line x1="${RACK.x - 4}" y1="${RACK.bar + 4}" x2="${RACK.x + w}" y2="${RACK.bar + 4}" class="pm-bar"/>`;
  out += `<text x="${RACK.x - 4}" y="${RACK.bottom + RACK.h + 22}" class="pm-caption">pliés : en bas</text>`;
  top.forEach((a, i) => {
    if (!hide.includes(`top:${i}`)) out += tileSvg('top', i, a, { state: pairedTop.includes(i) ? 'paired' : '', live });
  });
  bottom.forEach((a, i) => {
    if (!hide.includes(`bottom:${i}`))
      out += tileSvg('bottom', i, a, { state: pairedBottom.includes(i) ? 'paired' : '', live });
  });
  if (!top.length)
    out += `<text x="${RACK.x + 2}" y="${RACK.top + 30}" class="pm-caption pm-caption--soft">aucun</text>`;
  if (!bottom.length)
    out += `<text x="${RACK.x + 2}" y="${RACK.bottom + 30}" class="pm-caption pm-caption--soft">aucun</text>`;
  return out;
}
/** A fiche of moves (icons « plier » ↘ / « déplier » ↗), the current one lit, the done ones ticked; `blink`: the icon
 * that was not followed. */
export function ficheSvg(moves, { done = 0, blink = -1, title = 'Fiche de Sami', x = 652, y = 156 } = {}) {
  const n = moves.length;
  const s = 36;
  const wBox = Math.max(270, n * (s + 4) + 20);
  let out = `<g class="pm-fiche"><rect x="${x}" y="${y}" width="${wBox}" height="104" rx="8" class="pm-fiche__card"/><text x="${x + 12}" y="${y + 24}" class="pm-caption">${title}</text>`;
  moves.forEach((m, i) => {
    const ix = x + 12 + i * (s + 4);
    const iy = y + 38;
    const cls = i < done ? 'is-done' : i === done ? 'is-now' : '';
    out += `<g class="pm-icon ${cls} ${i === blink ? 'is-blink' : ''}"><rect x="${ix}" y="${iy}" width="${s}" height="${s}" rx="6"/>${
      m === 'P'
        ? `<path d="M${ix + 8} ${iy + 8}h20v20h-20z" class="pm-icon__paper"/><path d="M${ix + 8} ${iy + 28}L${ix + 28} ${iy + 8}" class="pm-icon__line"/><path d="M${ix + 28} ${iy + 28}l-8 0l8 -8z" class="pm-icon__flap"/>`
        : `<path d="M${ix + 6} ${iy + 10}h12v16h-12z" class="pm-icon__paper"/><path d="M${ix + 18} ${iy + 10}h12v16h-12z" class="pm-icon__paper pm-icon__paper--open"/><path d="M${ix + 18} ${iy + 8}v20" class="pm-icon__line"/>`
    }</g>`;
  });
  out += `<text x="${x + 12}" y="${y + 94}" class="pm-caption pm-caption--soft">plier ◢ · déplier ◫</text></g>`;
  return out;
}

// ─────────────────────────────── place 2: the strip cutter ───────────────────────────────

/** The bands of the cutting table: the strip (upper) and the loupe table (lower). */
export const BAND = { combY: 150, stripY: 232, stripH: 62, rulerY: 300, loupeY: 430, loupeH: 62, loupeRuler: 498 };

/**
 * A ruler under a strip of 900 px standing for L metres: a mark every `tickOf(L)`, a long one every 5 and 10, its unit
 * written big (« 1 graduation = 1 mm »); `his`: HIS length (m) marked in red — past the end, an arrow says it goes on.
 */
export function rulerSvg(y, L, { his = null, label = true } = {}) {
  const t = tickOf(L);
  const n = Math.round(L / t);
  const k = STRIP.w / (L / t);
  let out = `<rect x="${STRIP.x - 6}" y="${y}" width="${STRIP.w + 12}" height="34" rx="4" class="pm-ruler"/>`;
  for (let i = 0; i <= Math.floor(L / t + 1e-9); i += 1) {
    const x = round(STRIP.x + i * k, 3);
    const big = i % 10 === 0 ? 18 : i % 5 === 0 ? 13 : 8;
    out += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + big}" class="pm-tick"/>`;
  }
  out += `<text x="${STRIP.x}" y="${y + 30}" class="pm-num pm-num--small">0</text>`;
  if (n >= 1)
    out += `<text x="${STRIP.x + STRIP.w}" y="${y + 30}" text-anchor="end" class="pm-num pm-num--small">${lengthName(L)}</text>`;
  if (label)
    out += `<text x="${STRIP.x + STRIP.w / 2}" y="${y + 56}" text-anchor="middle" class="pm-unit" data-pm-unit="${tickName(t)}">1 graduation = ${tickName(t)}</text>`;
  if (his !== null) {
    if (his <= 0)
      out += `<g class="pm-his"><line x1="${STRIP.x}" y1="${y - 14}" x2="${STRIP.x}" y2="${y + 34}"/><text x="${STRIP.x + 8}" y="${y - 18}" class="pm-num is-no">${txtN(his)} m ?</text></g>`;
    else if (his > L * 1.0001)
      out += `<g class="pm-his"><path d="M${STRIP.x + STRIP.w - 60} ${y - 12} L ${STRIP.x + STRIP.w + 8} ${y - 12}" marker-end="url(#pm-arrow-red)"/><text x="${STRIP.x + STRIP.w - 66}" y="${y - 6}" text-anchor="end" class="pm-num is-no">${txtN(his)} m : plus loin</text></g>`;
    else {
      const x = round(STRIP.x + (his / L) * STRIP.w, 3);
      out += `<g class="pm-his"><line x1="${x}" y1="${y - 20}" x2="${x}" y2="${y + 34}"/><text x="${x}" y="${y - 24}" text-anchor="middle" class="pm-num is-no">${txtN(his)} m</text></g>`;
    }
  }
  return `<defs><marker id="pm-arrow-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>${out}`;
}
/**
 * A strip of 900 px (its real length L written on it), cut in `parts` equal pieces when `parts` > 1 — each piece a
 * target of its own (`data-pm-piece="cut:<i>"`) when `live`; `gone`: a piece already carried away.
 */
export function stripSvg(y, h, L, { parts = 1, live = false, gone = -1, name = '' } = {}) {
  if (parts <= 1)
    return `<g class="pm-strip"><rect x="${STRIP.x}" y="${y}" width="${STRIP.w}" height="${h}" rx="3"/><text x="${STRIP.x + STRIP.w / 2}" y="${y + h / 2 + 7}" text-anchor="middle" class="pm-strip__len">${name ? `${name} · ` : ''}${lengthName(L)}</text></g>`;
  const gap = 4;
  const pw = (STRIP.w - gap * (parts - 1)) / parts;
  let out = '';
  for (let i = 0; i < parts; i += 1) {
    if (i === gone) continue;
    const x = round(STRIP.x + i * (pw + gap), 3);
    out += `<g class="pm-strip pm-strip--piece ${live ? 'is-live' : ''}" ${live ? `data-pm-piece="cut:${i}"` : ''}><rect x="${x}" y="${y}" width="${round(pw, 3)}" height="${h}" rx="3"/></g>`;
  }
  const piece = round(L / parts, 12);
  out += `<text x="${STRIP.x + STRIP.w / 2}" y="${y - 8}" text-anchor="middle" class="pm-caption">${parts} parts égales de ${lengthName(piece)}</text>`;
  return out;
}
/** A piece in the hand (dragged), w px wide, centred at (x, y). */
export const pieceHeld = (w, x, y, h = BAND.stripH) =>
  `<g class="pm-strip pm-strip--held"><rect x="${round(x - w / 2, 3)}" y="${round(y - h / 2, 3)}" width="${round(w, 3)}" height="${h}" rx="3"/></g>`;
/**
 * The comb above a band at y: its blades at every 900 / n px, its count read big, its handle (`data-pm-comb`, dragged
 * sideways) at the first blade, its press (`data-pm-press`) at the left.
 */
export function combSvg(y, n, { live = false, pressed = false } = {}) {
  let blades = '';
  for (let i = 1; i < n; i += 1) {
    const x = round(STRIP.x + (STRIP.w * i) / n, 3);
    blades += `<path d="M${x} ${y + 26} L ${x} ${y + (pressed ? 84 : 58)}" class="pm-blade"/>`;
  }
  const hx = combX(n);
  return `<g class="pm-comb ${live ? 'is-live' : ''}"><rect x="${STRIP.x}" y="${y + 14}" width="${STRIP.w}" height="14" rx="5" class="pm-comb__bar"/>${blades}
    <g data-pm-comb="handle" class="pm-comb__handle"><rect x="${hx - 34}" y="${y - 20}" width="68" height="48" rx="12" class="pm-hit"/><rect x="${hx - 14}" y="${y - 8}" width="28" height="30" rx="8" class="pm-grip"/><path d="M${hx - 24} ${y + 7}l-8 0M${hx + 24} ${y + 7}l8 0" class="pm-grip__line"/></g>
    <g data-pm-press="cut" class="pm-press"><rect x="${STRIP.x - 26}" y="${y - 10}" width="56" height="44" rx="10" class="pm-press__btn"/><text x="${STRIP.x + 2}" y="${y + 19}" text-anchor="middle" class="pm-press__word">✂</text></g>
    <text x="${hx}" y="${y - 28}" text-anchor="middle" class="pm-count" data-pm-count="${n}">en ${n}</text></g>`;
}
/** The loupe: a round lens on its stand at (x, y), where a piece is carried. */
export const LENS = { x: 860, y: 640, r: 46 };
export const lensSvg = (live = false) =>
  `<g class="pm-lens ${live ? 'is-live' : ''}"><circle cx="${LENS.x}" cy="${LENS.y}" r="${LENS.r}" class="pm-lens__glass"/><circle cx="${LENS.x}" cy="${LENS.y}" r="${LENS.r}" class="pm-lens__rim"/><path d="M${LENS.x + 32} ${LENS.y + 32}l22 22" class="pm-lens__stick"/><text x="${LENS.x}" y="${LENS.y + 6}" text-anchor="middle" class="pm-caption">loupe</text></g>`;

// ─────────────────────────────── place 3: the formats ───────────────────────────────

/** The big table's A0 at 0,4 px a millimetre: 336 × 476 px from (40, 150). */
export const TABLE0 = { x: 40, y: 150 };
/** The shelf's piles (A4, A5, A6, A7), each a source of copies. */
export const SHELF = { x: 640, y: 200, w: 290, h: 400 };
export const PILES = { 4: [700, 290], 5: [850, 290], 6: [700, 470], 7: [850, 470] };
/** The A0 table: its outline and its halvings A1…A8 as faint lines; `lit`: a region [x, y, w, h] that lights. */
export function tableSvg({ lit = null, faint = 6, x = TABLE0.x, y = TABLE0.y } = {}) {
  const [w, h] = formatPx(0);
  let out = `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" rx="6" class="pm-bigtable"/>`;
  for (let k = 1; k <= faint; k += 1)
    for (const c of cellsOf(k, x, y))
      out += `<rect x="${c[0]}" y="${c[1]}" width="${c[2]}" height="${c[3]}" class="pm-half pm-half--${Math.min(k, 3)}"/>`;
  if (lit) out += `<rect x="${lit[0]}" y="${lit[1]}" width="${lit[2]}" height="${lit[3]}" class="pm-lit"/>`;
  out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="pm-outline pm-outline--a0"/>`;
  return out;
}
/** A sheet An laid in a cell [x, y, w, h], its name written when there is room. */
export const laidSvg = ([x, y, w, h], n, cls = '') =>
  `<g class="pm-laid ${cls}"><rect x="${x + 1}" y="${y + 1}" width="${round(w - 2, 3)}" height="${round(h - 2, 3)}" rx="2"/>${w > 40 && h > 30 ? `<text x="${round(x + w / 2, 3)}" y="${round(y + h / 2 + 6, 3)}" text-anchor="middle" class="pm-laid__name">A${n}</text>` : ''}</g>`;
/** A pile of An on the shelf: `data-pm-piece="pile:<n>"` when live. */
export function pileSvg(n, live = false) {
  const [cx, cy] = PILES[n];
  const [w0, h0] = formatPx(n);
  const k = Math.min(1, 110 / Math.max(w0, h0));
  const [w, h] = [w0 * k, h0 * k].map((v) => Math.max(v, 30));
  let out = `<g class="pm-pile ${live ? 'is-live' : ''}" ${live ? `data-pm-piece="pile:${n}"` : ''}>`;
  for (let i = 3; i >= 0; i -= 1)
    out += `<rect x="${round(cx - w / 2 + i * 3, 3)}" y="${round(cy - h / 2 - i * 3, 3)}" width="${round(w, 3)}" height="${round(h, 3)}" rx="2" class="pm-paper"/>`;
  out += `<text x="${cx}" y="${round(cy + 6, 3)}" text-anchor="middle" class="pm-pile__name">A${n}</text></g>`;
  return out;
}
/** A sheet An held in the hand, at its true size, centred at (x, y). */
export const sheetHeld = (n, x, y) => {
  const [w, h] = formatPx(n);
  return `<g class="pm-laid is-held"><rect x="${round(x - w / 2, 3)}" y="${round(y - h / 2, 3)}" width="${w}" height="${h}" rx="2"/></g>`;
};
/**
 * A POWER CARD « a^e » (SVG, an exponent as a raised tspan), `data-pm-piece="card:<i>"` when it can be pulled open;
 * `open`: its factors are shown instead.
 */
export const cardSvg = (i, a, e, x, y, { live = false, open = false } = {}) =>
  `<g class="pm-card ${live ? 'is-live' : ''} ${open ? 'is-open' : ''}" ${live ? `data-pm-piece="card:${i}"` : ''}><rect x="${x - 44}" y="${y - 30}" width="88" height="60" rx="10"/><text x="${x - 6}" y="${y + 12}" text-anchor="middle" class="pm-card__a">${a}<tspan dy="-16" class="pm-card__e">${e}</tspan></text>${live ? `<path d="M${x + 30} ${y + 34}l10 10m0 -10l0 10l-10 0" class="pm-card__pull"/>` : ''}</g>`;

// ─────────────────────────────── place 4: the shipping hall ───────────────────────────────

/** A 10 × 10 block of things in the table's square: labels, packs or boxes (`kind`), the lid's state. */
export function blockSvg(kind, { closed = false, live = false, x = BLOCK.x, y = BLOCK.y, s = BLOCK.s } = {}) {
  const c = s / 10;
  let out = `<rect x="${x - 8}" y="${y - 8}" width="${s + 16}" height="${s + 16}" rx="8" class="pm-blockbase"/>`;
  for (let i = 0; i < 10; i += 1)
    for (let j = 0; j < 10; j += 1) {
      const px = round(x + i * c + 2, 3);
      const py = round(y + j * c + 2, 3);
      out +=
        kind === 'label'
          ? `<rect x="${px}" y="${py}" width="${round(c - 4, 3)}" height="${round(c - 4, 3)}" rx="3" class="pm-label"/>`
          : kind === 'pack'
            ? `<rect x="${px}" y="${py}" width="${round(c - 4, 3)}" height="${round(c - 4, 3)}" rx="4" class="pm-pack"/><path d="M${px} ${round(py + (c - 4) / 2, 3)}h${round(c - 4, 3)}" class="pm-pack__band"/>`
            : `<rect x="${px}" y="${py}" width="${round(c - 4, 3)}" height="${round(c - 4, 3)}" rx="3" class="pm-box"/><path d="M${px} ${py}l${round(c - 4, 3)} ${round(c - 4, 3)}m0 ${-round(c - 4, 3)}l${-round(c - 4, 3)} ${round(c - 4, 3)}" class="pm-box__tape"/>`;
    }
  if (closed)
    out += `<rect x="${x - 10}" y="${y - 10}" width="${s + 20}" height="${s + 20}" rx="10" class="pm-lid is-closed"/>`;
  if (live) out += `<rect x="${x - 8}" y="${y - 8}" width="${s + 16}" height="${s + 16}" rx="8" class="pm-target"/>`;
  return out;
}
/** The lid on its stand (`data-pm-piece="lid"`), or held at (x, y). */
export const LID = { x: 480, y: 636 };
export const lidSvg = (live = false, at = null) => {
  const [x, y] = at ?? [LID.x, LID.y];
  return `<g class="pm-lidpiece ${live ? 'is-live' : ''}" ${live && !at ? 'data-pm-piece="lid"' : ''}><rect x="${x - 70}" y="${y - 34}" width="140" height="68" rx="10" class="pm-lid"/><text x="${x}" y="${y + 7}" text-anchor="middle" class="pm-lid__word">couvercle</text></g>`;
};
/** The levels made so far, as 28 px icons on the left of the table, with their count. */
export const levelsSvg = (n, names) => {
  let out = '';
  for (let i = 0; i < n; i += 1)
    out += `<g class="pm-level"><rect x="250" y="${260 + i * 44}" width="28" height="28" rx="5" class="pm-${names[i] === 'label' ? 'label' : names[i] === 'pack' ? 'pack' : 'box'}"/><text x="244" y="${282 + i * 44}" text-anchor="end" class="pm-caption">${['paquet', 'boîte', 'palette', 'niveau 4', 'niveau 5'][i]}</text></g>`;
  return out;
};
/** The pallet at the right, its label printed: `label` a KaTeX-free text (`10^6` drawn with a raised exponent). */
const PALLET = { x: 700, y: 300, w: 230, h: 230 };
export function palletSvg({ a = 10, e = null, cls = '', boxes = 0 } = {}) {
  const { x, y, w, h } = PALLET;
  let out = `<g class="pm-pallet ${cls}"><rect x="${x}" y="${y + h - 26}" width="${w}" height="26" rx="4" class="pm-pallet__wood"/>`;
  const n = Math.min(boxes, 9);
  for (let i = 0; i < n; i += 1)
    out += `<rect x="${x + 12 + (i % 3) * 70}" y="${y + h - 26 - (Math.floor(i / 3) + 1) * 62}" width="64" height="58" rx="5" class="pm-box"/>`;
  if (e !== null)
    out += `<g class="pm-tag ${cls}"><rect x="${x + 40}" y="${y - 6}" width="150" height="56" rx="8"/><text x="${x + 106}" y="${y + 34}" text-anchor="middle" class="pm-tag__t">${a}<tspan dy="-14" class="pm-tag__e">${e}</tspan></text><text x="${x + 172}" y="${y + 34}" text-anchor="end" class="pm-caption"> </text></g>`;
  return `${out}</g>`;
}
/** The roll of paper at the left: its radius shrinks as it is unrolled (`done` from 0 to 1); the paper's end runs to x. */
export const ROLL = { x: 120, y: 520, r: 74, end: 930, floor: 640 };
export function rollSvg(done = 0, { live = false } = {}) {
  const r = round(ROLL.r * (1 - 0.6 * done), 3);
  const endX = round(ROLL.x + 40 + (ROLL.end - ROLL.x - 40) * done, 3);
  return `<g class="pm-roll"><rect x="${ROLL.x - 8}" y="${ROLL.y}" width="16" height="${ROLL.floor - ROLL.y}" class="pm-roll__stand"/>
    <circle cx="${ROLL.x}" cy="${ROLL.y}" r="${r}" class="pm-paper"/><circle cx="${ROLL.x}" cy="${ROLL.y}" r="${round(r * 0.35, 3)}" class="pm-roll__core"/>
    <path d="M${ROLL.x} ${round(ROLL.y + r, 3)} L ${ROLL.x + 30} ${ROLL.floor} L ${endX} ${ROLL.floor}" class="pm-roll__paper"/>
    <g data-pm-roll="end" class="pm-roll__end ${live ? 'is-live' : ''}"><circle cx="${endX}" cy="${ROLL.floor}" r="30" class="pm-hit"/><circle cx="${endX}" cy="${ROLL.floor}" r="14" class="pm-grip"/><path d="M${endX + 18} ${ROLL.floor}l12 0" class="pm-grip__line"/></g>
    <text x="${ROLL.x}" y="${ROLL.y - r - 12}" text-anchor="middle" class="pm-caption">bobine de 10 km</text></g>`;
}
/** The roll's progress for a pointer at x (monotone: never back). PURE. */
export const rollAt = (x, was = 0) => Math.max(was, Math.min(1, (x - ROLL.x - 40) / (ROLL.end - ROLL.x - 40)));

// ─────────────────────────────── a product, a quotient unfolded (places 3 and 4) ───────────────────────────────

/**
 * The factors of `a^x × a^y` (op '×') or `a^x ÷ a^y` (op '÷') laid out: a positive exponent's factors on top, a negative
 * one's under the bar — a divisor's are turned over. → { top, bottom, pairs, e }. PURE.
 */
export function unfoldOf(x, y, op = '×') {
  const y2 = op === '÷' ? -y : y;
  const top = Math.max(0, x) + Math.max(0, y2);
  const bottom = Math.max(0, -x) + Math.max(0, -y2);
  return { top, bottom, pairs: Math.min(top, bottom), e: top - bottom };
}
/** That layout in KaTeX, the pairs crossed out (`cancel`: how many are crossed). */
export function unfoldTex(a, x, y, op = '×', cancel = 0) {
  const { top, bottom } = unfoldOf(x, y, op);
  const row = (n) =>
    n ? Array.from({ length: n }, (_, i) => (i < cancel ? `\\cancel{${a}}` : `${a}`)).join(' \\times ') : '1';
  return `\\dfrac{${row(top)}}{${row(bottom)}}`;
}

/** A case of the slate written: `10^{2} \times 10^{-3}`, `\dfrac{2^{-1}}{2^{-4}}`, `(10^{-2})^{3}`. PURE. */
export const caseTex = ({ a, x, y, op }) =>
  op === '÷'
    ? `\\dfrac{${a}^{${x}}}{${a}^{${y}}}`
    : op === '^'
      ? `(${a}^{${x}})^{${y}}`
      : `${a}^{${x}} \\times ${a}^{${y}}`;
/** Its exponent: x + y, x − y, x × y. PURE. */
export const caseExp = ({ x, y, op }) => (op === '÷' ? x - y : op === '^' ? x * y : x + y);
