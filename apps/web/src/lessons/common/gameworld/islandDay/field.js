/**
 * « Une journée sur l’île » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): a port at dawn, a boat's car deck, an island's causeway; dark ink and the brand blue for Zéro,
 * the people and what he handles. One viewBox for every place: W × H (kit2d's scene box). Every fraction is EXACT
 * (`vault/math.js`: [n, d], reduced, never a decimal) and every length is TO SCALE:
 *   la planche à pain  a bread board, its ruler in baguettes (240 px a baguette), pieces of bread, four tools;
 *   le pont-garage     the car deck seen from above (840 × 420), cut in lanes by one reel and in rows by another;
 *   la chaussée        the tide gauge (150 px a metre, 0 at the causeway's road), the sea, the tide card's tiles.
 */
import { F, add, div, eq, legal, mul, sub } from '../vault/math';

export { F, add, div, eq, mul, sub };
export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';

// ─────────────────────────────── the fractions (PURE) ───────────────────────────────

/** The value of a fraction as a JS number: for drawing only, never to judge an answer. */
export const num = ([n, d]) => n / d;
/** A fraction in KaTeX: `\tfrac{n}{d}` (or `\dfrac`), its sign in front; a whole number alone. */
export const fx = ([n, d], big = false) =>
  d === 1 ? String(n) : `${n < 0 ? '-' : ''}\\${big ? 'dfrac' : 'tfrac'}{${Math.abs(n)}}{${d}}`;
/** The least common multiple of whole numbers. */
const lcm = (...xs) => {
  const g = (a, b) => (b ? g(b, a % b) : a);
  return xs.reduce((m, x) => (m * x) / g(m, x), 1);
};
/** What he typed in the two boxes → a fraction he means (null when it is not one): top signed, bottom > 0. */
export function fracOf(top, low) {
  if (top === null || !Number.isInteger(top)) return null;
  if (low === null) return [top, 1];
  if (!Number.isInteger(low) || low <= 0) return null;
  return [top, low];
}
/** The sign of an operation, and its writing in KaTeX. */
export const OPS = { '+': add, '−': sub, '×': mul, '÷': div };
const opTex = { '+': '+', '−': '-', '×': '\\times', '÷': '\\div' };

/**
 * A fraction drawn in SVG as a pupil writes it: the numerator over a bar over the denominator, centred on x; `y` is the
 * bar. A negative one has its minus before the bar; a whole number stands alone. `size`: the digits' height.
 */
export function fracSvg(x, y, f, { size = 20, cls = '', fill = INK } = {}) {
  const [n, d] = f;
  const t = (tx, ty, s, anchor = 'middle') =>
    `<text x="${tx}" y="${ty}" font-size="${size}" font-weight="800" text-anchor="${anchor}" fill="${fill}">${s}</text>`;
  if (d === 1) return `<g class="iy-frac ${cls}">${t(x, y + size * 0.36, n < 0 ? `−${-n}` : n)}</g>`;
  const wd = Math.max(String(Math.abs(n)).length, String(d).length) * size * 0.62 + 6;
  const minus = n < 0 ? t(x - wd / 2 - 4, y + size * 0.36, '−', 'end') : '';
  return `<g class="iy-frac ${cls}">${minus}${t(x, y - 4, Math.abs(n))}<path d="M${x - wd / 2} ${y}h${wd}" stroke="${fill}" stroke-width="2.2"/>${t(x, y + size * 0.84 + 2, d)}</g>`;
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1: a sailor's cap, a backpack strap for the day out. */
export const zeroSvg = (x, y, s = 1, cls = '') =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-iy-zero class="iy-zero ${cls}"><g>${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <path d="M8 14q22 -16 44 0v6h-44z" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M12 60l30 34" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'M. Kerbrat': { top: '#fff', hair: '#8a8f9c', hat: 'baker' },
  'Mme Morvan': { top: '#c9d6f5', hair: '#3a2418', hat: 'cap' },
  'Mme Le Bihan': { top: '#bfe3c8', hair: '#8a5a2b' },
  Malo: { top: '#f3df9c', hair: '#4a2f22' },
  Chloé: { top: '#f6c6a8', hair: '#1f1a1a', skin: '#c99672' },
  Théo: { top: '#d8c9f3', hair: '#2b2b2b' },
};
/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', hat = '', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-iy-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    ${hat === 'baker' ? `<path d="M-18 -142q-8 -26 8 -24q10 -14 20 0q16 -2 8 24z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` : ''}
    ${hat === 'cap' ? `<path d="M-20 -140q20 -16 40 0v4h-40zM20 -138h12" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` : ''}
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="iy-name">${name}</text>` : ''}
  </g>`;
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 1: la planche à pain ───────────────────────────────

/** The board, its ruler (0 at x0, `px` a baguette, up to 7/2), the rows of the pieces A, B and of the result. */
export const BOARD = {
  x: 96,
  y: 232,
  w: 856,
  h: 322,
  x0: 104,
  px: 240,
  max: [7, 2],
  rows: { a: 256, b: 312, r: 376 },
  rh: 44,
  ruler: 470,
};
/** The x of a length (a fraction of baguette) on the ruler. */
export const breadX = (f) => BOARD.x0 + num(f) * BOARD.px;
/** The four tools on the wall, in this order; each is a piece `tool-<id>`. */
export const TOOLS = [
  { id: 'pince', name: 'la pince', op: '+' },
  { id: 'couteau', name: 'le couteau', op: '−' },
  { id: 'peigne', name: 'le peigne à parts', op: '×' },
  { id: 'gabarit', name: 'le gabarit', op: '÷' },
];
export const TOOL = { y: 84, w: 170, h: 128, xs: [40, 228, 416, 604] };
export const toolAt = (id) => {
  const i = TOOLS.findIndex((t) => t.id === id);
  return [TOOL.xs[i] + TOOL.w / 2, TOOL.y + TOOL.h / 2];
};
/** Malo's order slip, pinned beside the board. */
const SLIP = { x: 800, y: 84, w: 148, h: 128 };

/**
 * What a TOOL does with the two pieces A and B (PURE): its value and what it is — a length of bread, or a count of
 * templates. 'pince' A + B, 'couteau' A − B, 'peigne' B × A (A cut in B's denominator, B's numerator kept), 'gabarit' A ÷ B.
 */
export function toolPlays(tool, a, b) {
  if (tool === 'pince') return { value: add(a, b), count: false, tex: `${fx(a)} + ${fx(b)}` };
  if (tool === 'couteau') return { value: sub(a, b), count: false, tex: `${fx(a)} - ${fx(b)}` };
  if (tool === 'peigne') return { value: mul(b, a), count: false, tex: `${fx(b)} \\times ${fx(a)}` };
  return { value: div(a, b), count: true, tex: `${fx(a)} \\div ${fx(b)}` };
}
/**
 * The ticks of the ruler for an order: the finest common denominator of what is on the board that keeps 20 px between
 * two ticks (a twelfth at most); a coarser one when the common one is finer. PURE.
 */
export function ticksOf(...fs) {
  const dens = fs.map(([, d]) => d);
  const ok = (d) => BOARD.px / d >= 20;
  for (const d of [lcm(...dens), lcm(...dens.slice(0, 2))]) if (ok(d)) return d;
  return Math.max(...dens.filter(ok), 1);
}

/** The port at dawn: a pale sky, the sea far behind, the bakery's wall of tools, the quay under the counter. */
export const portSvg =
  () => `<defs><linearGradient id="iy-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd9ff"/><stop offset="1" stop-color="#ffe3d3"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#iy-sky)"/>
  <path d="M0 70h${W}" stroke="#dfe8f6" stroke-width="2"/>
  <rect x="20" y="70" width="${W - 40}" height="150" rx="14" fill="#f6efe2" stroke="#e8dcc6" stroke-width="2"/>
  <rect y="560" width="${W}" height="${H - 560}" fill="#eef0f4"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${i * 130} 712l60 -150" stroke="#e1e4ec" stroke-width="2"/>`).join('')}`;

/** A tool's drawing in its box (x, y the top-left corner), its name under it; `piece`: it is grabbed. */
export function toolSvg(id, x, y, { piece = '', cls = '' } = {}) {
  const cx = x + TOOL.w / 2;
  const cy = y + 54;
  const body = {
    pince: `<path d="M${cx - 50} ${cy - 18}l90 14M${cx - 50} ${cy + 18}l90 -14" stroke="${BLUE}" stroke-width="9" stroke-linecap="round"/><circle cx="${cx - 52}" cy="${cy}" r="12" fill="#fff" stroke="${BLUE}" stroke-width="5"/>`,
    couteau: `<path d="M${cx - 58} ${cy - 10}h86l18 10l-18 10h-86z" fill="#eef2fb" stroke="${BLUE}" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${cx - 50 + k * 14} ${cy + 10}l7 6l7 -6" fill="none" stroke="${BLUE}" stroke-width="2"/>`).join('')}<rect x="${cx - 76}" y="${cy - 8}" width="22" height="16" rx="5" fill="${BLUE}"/>`,
    peigne: `<rect x="${cx - 60}" y="${cy - 22}" width="120" height="16" rx="5" fill="#fff" stroke="${BLUE}" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${cx - 54 + k * 21.6} ${cy - 6}v28" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
    gabarit: `<rect x="${cx - 44}" y="${cy - 16}" width="62" height="32" rx="6" fill="#f3dcae" stroke="${BLUE}" stroke-width="4"/><path d="M${cx + 24} ${cy}h28m-8 -7l8 7l-8 7" fill="none" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>`,
  }[id];
  const name = TOOLS.find((t) => t.id === id).name;
  return `<g class="iy-tool ${cls}" ${piece ? `data-iy-piece="${piece}"` : ''} data-iy-tool="${id}"><rect x="${x}" y="${y}" width="${TOOL.w}" height="${TOOL.h}" rx="16" class="iy-tool__box"/>${body}<text x="${cx}" y="${y + TOOL.h - 14}" text-anchor="middle" class="iy-tool__name">${name}</text></g>`;
}

/** Malo's slip: the order's words he can tap to hear them again. */
export const slipSvg = (lines = []) =>
  `<g class="iy-slip" data-iy-slip><rect x="${SLIP.x}" y="${SLIP.y}" width="${SLIP.w}" height="${SLIP.h}" rx="10" transform="rotate(-2 ${SLIP.x + 74} ${SLIP.y + 64})"/>
  <text x="${SLIP.x + 74}" y="${SLIP.y + 30}" text-anchor="middle" class="iy-slip__title">Commande</text>
  ${lines.map((l, i) => `<text x="${SLIP.x + 74}" y="${SLIP.y + 60 + i * 24}" text-anchor="middle" class="iy-slip__line">${l}</text>`).join('')}</g>`;

/** The bread board and its ruler: whole baguettes labelled, a tick every 1/`den` of baguette (≥ 20 px apart). */
export function boardSvg(den) {
  const { x, y, w, h, x0, px, ruler } = BOARD;
  const end = num(BOARD.max);
  let ticks = '';
  for (let k = 0; k <= end * den + 1e-9; k += 1) {
    const tx = x0 + (k / den) * px;
    const whole = k % den === 0;
    ticks += `<path d="M${tx} ${ruler + 6}v${whole ? 30 : 16}" class="${whole ? 'is-whole' : ''}"/>`;
    if (whole) ticks += `<text x="${tx}" y="${ruler + 58}" text-anchor="middle">${k / den}</text>`;
  }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" class="iy-board"/>
    ${[0, 1, 2, 3].map((k) => `<path d="M${x + 30} ${y + 40 + k * 60}h${w - 60}" class="iy-board__grain"/>`).join('')}
    <g class="iy-ruler" data-iy-ruler><rect x="${x0 - 6}" y="${ruler}" width="${px * end + 12}" height="66" rx="8"/>${ticks}
    <text x="${x0 + px * end + 4}" y="${ruler + 58}" text-anchor="end" class="iy-ruler__unit">baguettes</text></g>`;
}

/** A piece of bread of length `f` on its row, from x0 (or `from`); its length written on its crust. */
export function breadSvg(f, y, { piece = '', cls = '', from = BOARD.x0, label = true, parts = null } = {}) {
  const len = Math.max(0, num(f) * BOARD.px);
  const h = BOARD.rh;
  // a piece cut in parts by the peigne: `parts` { n: parts, keep } — the parts not kept stay pale
  const cuts = parts
    ? Array.from({ length: parts.n }, (_, k) => {
        const px = from + (k * len) / parts.n;
        return `<rect x="${px + 1.5}" y="${y}" width="${Math.max(2, len / parts.n - 3)}" height="${h}" rx="9" class="iy-bread ${k < parts.keep ? '' : 'is-left'}"/>`;
      }).join('')
    : `<rect x="${from}" y="${y}" width="${len}" height="${h}" rx="14" class="iy-bread"/>${[0.2, 0.45, 0.7].map((t) => (len > 60 ? `<path d="M${from + len * t} ${y + 10}q10 12 0 24" class="iy-bread__score"/>` : '')).join('')}`;
  const tag = label ? fracSvg(from + len + 30, y + h / 2 - 1, f, { size: 17 }) : '';
  return `<g class="iy-piece ${cls}" ${piece ? `data-iy-piece="${piece}"` : ''}>${cuts}${tag}</g>`;
}

/** The gabarit stepped along A: its whole steps, the part of the last one, the count written at the end. */
export function stepsSvg(a, b, y) {
  const lenA = num(a) * BOARD.px;
  const step = num(b) * BOARD.px;
  const k = Math.floor(num(a) / num(b) + 1e-9);
  let out = `<rect x="${BOARD.x0}" y="${y}" width="${lenA}" height="${BOARD.rh}" rx="14" class="iy-bread is-left"/>`;
  for (let i = 0; i < k; i += 1)
    out += `<rect x="${BOARD.x0 + i * step + 2}" y="${y + 4}" width="${step - 4}" height="${BOARD.rh - 8}" rx="8" class="iy-template"/>`;
  const restX = BOARD.x0 + k * step;
  if (lenA - k * step > 2)
    out += `<rect x="${restX + 2}" y="${y + 4}" width="${step - 4}" height="${BOARD.rh - 8}" rx="8" class="iy-template is-part"/>`;
  return out;
}

// ─────────────────────────────── place 2: le pont-garage ───────────────────────────────

/** The car deck seen from above, the two reels (lanes on its left edge, rows on its top edge), the ramp. */
export const DECKBOX = { x: 100, y: 150, w: 840, h: 420, laneReel: [64, 96], crossReel: [110, 146], max: 6 };
/** The y of the boundary between lane k and lane k + 1 (k = 0: the top edge) of `b` lanes. */
export const laneY = (k, b) => DECKBOX.y + (k * DECKBOX.h) / b;
/** The x of the cross line k of `d` rows (k = 0: the ramp's edge). */
export const rowX = (k, d) => DECKBOX.x + (k * DECKBOX.w) / d;
/** A number of parts from where the hand is on a reel (2 … max): one notch every (length / (max − 1)). PURE. */
export const reelCount = (along, from, length, max = DECKBOX.max) =>
  Math.max(2, Math.min(max, 2 + Math.round(((along - from) / length) * (max - 2))));

/**
 * What is on the deck (PURE): `b` lanes, the cars in the `carN` lanes from lane `car` (−1: none yet), `d` rows drawn
 * across the lanes [`from`, `to`] (lane indices, inclusive), the rows `rows` taken by the campers (`over`: on the cars'
 * lanes too, when the cross lines run over them — a clash). → the cells, each { lane, row, what }:
 * 'car', 'camper', 'clash' (a camper over a car), 'free'; and the counts.
 */
export function deckCells({ b, car = -1, carN = 1, d = 0, from = 0, to = -1, rows = [], cut = true, over = true }) {
  const cells = [];
  const lanesCut = d > 0 && cut ? [...Array(b).keys()].filter((k) => k >= from && k <= to) : [];
  for (let lane = 0; lane < b; lane += 1) {
    const split = lanesCut.includes(lane);
    const n = split ? d : 1;
    for (let row = 0; row < n; row += 1) {
      const isCar = car >= 0 && lane >= car && lane < car + carN;
      const camper = split && rows.includes(row) && (over || !isCar);
      cells.push({ lane, row, n, what: camper ? (isCar ? 'clash' : 'camper') : isCar ? 'car' : 'free' });
    }
  }
  const count = (w) => cells.filter((c) => c.what === w).length;
  return { cells, cars: count('car'), campers: count('camper'), clash: count('clash'), free: count('free') };
}

/** The share of the WHOLE deck each zone takes (PURE): cars a/b of the deck, campers c/d of what is left. */
export function deckShares(first, then) {
  const left = sub(F(1), first);
  const campers = mul(then, left);
  return { left, campers, used: add(first, campers), free: sub(left, campers) };
}

/** The sea around the boat and the quay under it: pale water, thin lines. */
export const harbourSvg = (moving = false) => `<rect width="${W}" height="${H}" fill="#dcecf7"/>
  <g class="iy-waves ${moving ? 'is-moving' : ''}">${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${-40 + k * 190} ${60 + (k % 2) * 26}q24 -10 48 0t48 0" class="iy-wave"/>`).join('')}</g>
  <rect x="${DECKBOX.x - 30}" y="${DECKBOX.y - 52}" width="${DECKBOX.w + 60}" height="${DECKBOX.h + 82}" rx="40" class="iy-hull"/>
  <rect y="586" width="${W}" height="${H - 586}" fill="#eef0f4"/>
  <rect x="0" y="300" width="56" height="120" rx="6" class="iy-ramp"/>
  ${[0, 1, 2, 3, 4].map((k) => `<path d="M4 ${314 + k * 22}h48" stroke="#cfd6e3" stroke-width="2"/>`).join('')}`;

/** A car seen from above, in a cell. */
const carSvg = (x, y, w, h) =>
  `<rect x="${x + w * 0.18}" y="${y + h * 0.22}" width="${w * 0.64}" height="${h * 0.56}" rx="${Math.min(14, h * 0.2)}" class="iy-car"/><rect x="${x + w * 0.42}" y="${y + h * 0.3}" width="${w * 0.16}" height="${h * 0.4}" rx="4" class="iy-car__glass"/>`;
/** A camper van seen from above, in a cell. */
const camperSvg = (x, y, w, h, clash = false) =>
  `<rect x="${x + w * 0.1}" y="${y + h * 0.16}" width="${w * 0.8}" height="${h * 0.68}" rx="10" class="iy-camper ${clash ? 'is-clash' : ''}"/><rect x="${x + w * 0.66}" y="${y + h * 0.26}" width="${w * 0.14}" height="${h * 0.48}" rx="4" class="iy-car__glass"/>`;

/**
 * The deck drawn (PURE): its lanes, its cells and what stands in them, the cross lines on [from, to] (with the grip
 * of their end on the cars' side when `grip`), the cells `lit` ringed, an outline of HIS share `mine` from the bow.
 */
export function deckSvg(st) {
  const { b, d = 0, from = 0, to = -1, lit = [], mine = null, regroup = false } = st;
  const { x, y, w, h } = DECKBOX;
  const { cells } = deckCells(st);
  let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" class="iy-deck" data-iy-deck/>`;
  // the cells, lane by lane (a lane not cut is one cell)
  for (const c of cells) {
    const cy = laneY(c.lane, b);
    const ch = h / b;
    const cw = w / c.n;
    const cx = x + c.row * cw;
    const ring = lit.some(([l, r]) => l === c.lane && r === c.row);
    out += `<g data-iy-cell="${c.lane}-${c.row}"><rect x="${cx + 2}" y="${cy + 2}" width="${cw - 4}" height="${ch - 4}" rx="5" class="iy-cell is-${c.what} ${ring ? 'is-lit' : ''}"/>`;
    if (c.what === 'car') {
      // the cars' lane: one car every 140 px
      const k = Math.max(1, Math.floor(cw / 140));
      for (let i = 0; i < k; i += 1) out += carSvg(cx + (i * cw) / k, cy, cw / k, ch);
    }
    if (c.what === 'camper' || c.what === 'clash') out += camperSvg(cx, cy, cw, ch, c.what === 'clash');
    out += '</g>';
  }
  if (regroup) out += regroup;
  // the lane lines, then the cross lines between their two ends
  for (let k = 1; k < b; k += 1) out += `<path d="M${x} ${laneY(k, b)}h${w}" class="iy-chalk"/>`;
  if (d > 1 && to >= from)
    for (let k = 1; k < d; k += 1)
      out += `<path d="M${rowX(k, d)} ${laneY(from, b)}V${laneY(to + 1, b)}" class="iy-chalk is-cross"/>`;
  if (mine) {
    const mw = Math.max(0, Math.min(1, num(mine))) * w;
    out += `<rect x="${x + w - mw}" y="${y - 6}" width="${mw}" height="${h + 12}" rx="6" class="iy-mine"/>`;
  }
  return out;
}

/** The lane reel on the deck's left edge (its handle at the count `b`) and the cross reel on its top edge. */
export function reelsSvg({ b, d, laneLive, crossLive }) {
  const [lx0, lx1] = DECKBOX.laneReel;
  const [cy0, cy1] = DECKBOX.crossReel;
  const ly = DECKBOX.y + ((b - 2) / (DECKBOX.max - 2)) * DECKBOX.h;
  const cx = DECKBOX.x + ((Math.max(2, d || 2) - 2) / (DECKBOX.max - 2)) * DECKBOX.w;
  return `<g class="iy-reel ${laneLive ? 'is-live' : ''}" data-iy-reel="lanes"><rect x="${lx0}" y="${DECKBOX.y}" width="${lx1 - lx0}" height="${DECKBOX.h}" rx="12" class="iy-reel__track"/>
    <g data-iy-handle="lanes" transform="translate(${(lx0 + lx1) / 2} ${ly})"><circle r="22" class="iy-reel__knob"/><text y="7" text-anchor="middle" class="iy-reel__n">${b}</text></g></g>
    <g class="iy-reel ${crossLive ? 'is-live' : ''}" data-iy-reel="rows"><rect x="${DECKBOX.x}" y="${cy0}" width="${DECKBOX.w}" height="${cy1 - cy0}" rx="12" class="iy-reel__track"/>
    <g data-iy-handle="rows" transform="translate(${cx} ${(cy0 + cy1) / 2})"><circle r="22" class="iy-reel__knob"/><text y="7" text-anchor="middle" class="iy-reel__n">${d || '·'}</text></g></g>`;
}
/** The grip at the end of the cross lines (the cars' side), where he takes it. */
export const endGripSvg = (gx, gy) =>
  `<g data-iy-handle="end" class="iy-end" transform="translate(${gx} ${gy})"><circle r="20" class="iy-reel__knob"/><path d="M0 -9v18M-6 -3l6 -6l6 6M-6 3l6 6l6 -6" stroke="#fff" stroke-width="3" fill="none"/></g>`;

// ─────────────────────────────── place 3: la chaussée ───────────────────────────────

/** The tide gauge: x, the y of 0 (the road), px a metre, its range; the sea from its right; the causeway; the islet. */
export const GAUGE = {
  x: 40,
  w: 70,
  zero: 390,
  px: 150,
  min: -2,
  max: 2,
  sea: 110,
  road: [110, 760],
  islet: [760, 950],
};
/** The y of a height of the sea (a fraction of metre). */
const levelY = (f) => GAUGE.zero - num(f) * GAUGE.px;
/** A y on the gauge → the nearest tick of 1/den metre, within the gauge. PURE. */
export function levelAt(y, den) {
  const m = (GAUGE.zero - y) / GAUGE.px;
  const k = Math.round(Math.max(GAUGE.min, Math.min(GAUGE.max, m)) * den);
  return F(k, den);
}

/** The causeway's world: the sky, the island's shore at the left, the road to the islet and its lighthouse. */
export const shoreSvg =
  () => `<defs><linearGradient id="iy-sky3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd9ff"/><stop offset="1" stop-color="#ffe3d3"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#iy-sky3)"/>
  <path d="M${GAUGE.islet[0]} ${GAUGE.zero + 10}q40 -60 100 -66q60 4 90 66v330h-190z" class="iy-islet"/>
  <rect x="852" y="200" width="34" height="126" rx="6" class="iy-lighthouse"/><path d="M846 200h46l-23 -30z" class="iy-lighthouse__top"/>
  ${[0, 1, 2].map((k) => `<rect x="852" y="${226 + k * 34}" width="34" height="12" fill="#f4b4b4"/>`).join('')}`;

/** The gauge: its post, a tick every 1/den metre (whole metres labelled), its 0 at the road. */
export function gaugeSvg(den, { coarse = false } = {}) {
  const { x, w, zero, px, min, max } = GAUGE;
  let ticks = '';
  for (let k = min * den; k <= max * den; k += 1) {
    const ty = zero - (k / den) * px;
    const whole = k % den === 0;
    const fine = coarse && den === 8 && k % 2 !== 0;
    ticks += `<path d="M${x + w - (whole ? 34 : 18)} ${ty}h${whole ? 34 : 18}" class="iy-tick ${whole ? 'is-whole' : ''} ${fine ? 'is-faded' : ''}"/>`;
    if (whole)
      ticks += `<text x="${x + 18}" y="${ty + 6}" text-anchor="middle" class="iy-gauge__n">${k / den < 0 ? `−${-k / den}` : k / den}</text>`;
  }
  return `<g class="iy-gauge" data-iy-gauge><rect x="${x}" y="${zero - max * px - 6}" width="${w}" height="${(max - min) * px + 12}" rx="8" class="iy-gauge__post"/>${ticks}</g>`;
}

/** The sea at height `f`, the causeway's road (under the water when the sea is over 0), the shore. */
export function seaSvg(f, { grip = false } = {}) {
  const y = levelY(f);
  const top = Math.max(-30, Math.min(H, y));
  const [r0, r1] = GAUGE.road;
  const over = num(f) > 0;
  return `<rect x="${r0}" y="${GAUGE.zero}" width="${r1 - r0}" height="16" rx="4" class="iy-road ${over ? 'is-under' : ''}"/>
    ${[0, 1, 2, 3, 4, 5].map((k) => `<rect x="${r0 + 40 + k * 100}" y="${GAUGE.zero + 16}" width="16" height="${H - GAUGE.zero}" class="iy-pillar"/>`).join('')}
    <rect x="${GAUGE.sea}" y="${top}" width="${W - GAUGE.sea}" height="${H - top}" class="iy-sea" data-iy-sea/>
    <path d="M${GAUGE.sea} ${top}h${W - GAUGE.sea}" class="iy-sea__line"/>
    ${grip ? `<g data-iy-handle="sea" class="iy-sea__grip" transform="translate(520 ${top})"><circle r="22" class="iy-reel__knob"/><path d="M0 -10v20M-6 -4l6 -6l6 6M-6 4l6 6l6 -6" stroke="#fff" stroke-width="3" fill="none"/></g>` : ''}`;
}

/** A mark of a level on the gauge (HIS levels stay): a short bar right of the gauge, its value written beside. */
export const markSvg = (f, cls = '') =>
  `<g class="iy-mark ${cls}"><path d="M${GAUGE.x + GAUGE.w} ${levelY(f)}h44" /><circle cx="${GAUGE.x + GAUGE.w + 44}" cy="${levelY(f)}" r="5"/>${fracSvg(GAUGE.x + GAUGE.w + 76, levelY(f), f, { size: 15 })}</g>`;
/** A rise arrow beside the gauge, from the height `at` up by `rise` (a fraction of metre); its length written. */
export function riseSvg(at, rise, { x = 160, cls = '', folds = 0 } = {}) {
  const y0 = levelY(at);
  const y1 = levelY(add(at, rise));
  const up = y1 < y0;
  const head = up ? `M${x - 9} ${y1 + 12}l9 -12l9 12` : `M${x - 9} ${y1 - 12}l9 12l9 -12`;
  const fold = folds
    ? Array.from(
        { length: folds - 1 },
        (_, k) => `<path d="M${x - 10} ${y0 + ((y1 - y0) * (k + 1)) / folds}h20" class="iy-rise__fold"/>`,
      ).join('')
    : '';
  return `<g class="iy-rise ${cls}" data-iy-rise><path d="M${x} ${y0}V${y1}" /><path d="${head}" fill="none"/>${fold}${fracSvg(x + 30, (y0 + y1) / 2, rise, { size: 15 })}</g>`;
}
/** The range bar on the gauge, from the low water to the high water (its length unknown until he fuses it). */
export const barSvg = (low, high, { known = null } = {}) =>
  `<g class="iy-bar" data-iy-bar><rect x="${GAUGE.x + GAUGE.w + 6}" y="${levelY(high)}" width="14" height="${levelY(low) - levelY(high)}" rx="5"/>${known ? fracSvg(GAUGE.x + GAUGE.w + 40, (levelY(low) + levelY(high)) / 2, known, { size: 15 }) : `<text x="${GAUGE.x + GAUGE.w + 32}" y="${(levelY(low) + levelY(high)) / 2 + 6}" class="iy-bar__q">?</text>`}</g>`;
/** The sailors' rule of twelfths: a strip of 12 equal slices of the range, the first `lit` lit. */
export const twelfthsSvg = (low, high, lit = 3) => {
  const y0 = levelY(low);
  const step = (levelY(low) - levelY(high)) / 12;
  return `<g class="iy-twelfths">${Array.from({ length: 12 }, (_, k) => `<rect x="${GAUGE.x + GAUGE.w + 26}" y="${y0 - (k + 1) * step + 1}" width="12" height="${step - 2}" rx="2" class="${k < lit ? 'is-lit' : ''}"/>`).join('')}</g>`;
};

// ─────────────────────────────── the tide card (PURE) ───────────────────────────────

const isNum = (t) => Array.isArray(t);
/** Is the token at i a sign whose two neighbours are numbers (a fusion the tiles let him make)? */
export const fusable = (tokens, i) =>
  typeof tokens[i] === 'string' && tokens[i] in OPS && isNum(tokens[i - 1]) && isNum(tokens[i + 1]);
/**
 * The card after he fused the sign at i with the value `v` he typed (the world plays HIS value): the two tiles and the
 * sign become one tile; a bracket left around one number goes.
 */
export function fuse(tokens, i, v) {
  const out = [...tokens.slice(0, i - 1), v, ...tokens.slice(i + 2)];
  const k = i - 1;
  if (out[k - 1] === '(' && out[k + 1] === ')') out.splice(k - 1, 3, v);
  return out;
}
/** The index of the sign the priorities do first (brackets, then × ÷, then + −, from the left): `vault/math.js › legal`. */
export const firstSign = (tokens) => tokens.findIndex((_, k) => legal(tokens, k));
/** The value of a whole card in the order of the priorities, and the steps on the way: [{ i, value, tokens }]. */
export function runCard(tokens) {
  let t = tokens;
  const steps = [];
  while (t.length > 1) {
    const i = firstSign(t);
    if (i < 0) throw new Error('a card that cannot be computed');
    const v = OPS[t[i]](t[i - 1], t[i + 1]);
    steps.push({ i, op: t[i], left: t[i - 1], right: t[i + 1], value: v });
    t = fuse(t, i, v);
  }
  return { value: t[0], steps };
}
/** A card in KaTeX (a negative inside the card in brackets, never the first). */
export const cardTex = (tokens) =>
  tokens
    .map((t, k) => {
      if (isNum(t)) return t[0] < 0 && k > 0 && tokens[k - 1] !== '(' ? `\\left(${fx(t)}\\right)` : fx(t);
      return { '(': '\\left(', ')': '\\right)', ...opTex }[t] ?? t;
    })
    .join(' ');
/** A card with a pair of brackets around the numbers [p, q] (indices among the NUMBERS, not the tokens). */
export function bracketed(tokens, p, q) {
  const at = tokens.map((t, k) => (isNum(t) ? k : -1)).filter((k) => k >= 0);
  const out = [...tokens];
  out.splice(at[q] + 1, 0, ')');
  out.splice(at[p], 0, '(');
  return out;
}

/** The tiles of a card on the formula line: each token's x and width (a number 74, a sign 40, a bracket 22). */
export function tilesOf(tokens, cx = W / 2, y = 12) {
  const width = (t) => (isNum(t) ? (t[1] === 1 ? 54 : 74) : t === '(' || t === ')' ? 24 : 40);
  const total = tokens.reduce((s, t) => s + width(t) + 6, -6);
  let x = cx - total / 2;
  return tokens.map((t, k) => {
    const wd = width(t);
    const tile = { k, t, x, w: wd, y, h: 56, c: [x + wd / 2, y + 28] };
    x += wd + 6;
    return tile;
  });
}
/** The tiles drawn: a number is a piece `tile-<k>`, a sign is pressed (`data-iy-op`), a bracket glows when it refuses. */
export function tilesSvg(tokens, { live = false, glow = false, lit = -1 } = {}) {
  return tilesOf(tokens)
    .map(({ k, t, x, w, y, h }) => {
      if (isNum(t))
        return `<g class="iy-tile ${k === lit ? 'is-new' : ''}" ${live ? `data-iy-piece="tile-${k}"` : ''}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${fracSvg(x + w / 2, y + 28, t, { size: 18 })}</g>`;
      if (t === '(' || t === ')')
        return `<g class="iy-tile is-bracket ${glow ? 'is-glow' : ''}"><text x="${x + w / 2}" y="${y + 40}" text-anchor="middle">${t}</text></g>`;
      return `<g class="iy-tile is-sign" ${live ? `data-iy-op="${k}"` : ''}><rect x="${x}" y="${y + 8}" width="${w}" height="${h - 16}" rx="10"/><text x="${x + w / 2}" y="${y + 37}" text-anchor="middle">${t === '−' ? '−' : t}</text></g>`;
    })
    .join('');
}
