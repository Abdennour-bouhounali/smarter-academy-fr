/**
 * « Les coulisses de l’aquarium » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): sea-glass blues, sand, thin grey lines; the brand blue for what he handles, dark ink for the
 * numbers. One viewBox for every place: W × H (kit2d's scene box). Design: docs/reports/DESIGN_2D_NOTATION_SCIENTIFIQUE_EN_PROBLEME.md.
 *   les panneaux des bassins   a long panel of painted digit tiles and a brass COMMA CLIP slid between them, the line
 *                              a × 10ⁿ under it, the tank's GAUGE (its marks worth 10ⁿ litres) — the nursery's ruler;
 *   la cuisine des soigneurs   two-part magnet labels (a number | a power of ten) pulled off the jars into two trays,
 *                              Mme Delaunay's slate with ONE box before the comma, a tile split into « 2 » and « × 10 »;
 *   le tunnel et les pompes    two cards dropped into a fraction frame; the small thing laid along the big one by packs
 *                              of 10ᵏ on a strip; the spare pump run for HIS minutes, the tank's « filtered » level.
 * ALL THE ARITHMETIC IS EXACT: a number is { i, p } = i × 10ᵖ (an integer and a power of ten), never a float; a float is
 * made only to draw.
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const SP = ' ';

// ─────────────────────────────── exact decimals (PURE) ───────────────────────────────

/** { i, p } with no trailing zero in i (0 is { 0, 0 }): one writing per number. */
function norm({ i, p }) {
  if (i === 0) return { i: 0, p: 0 };
  let a = i;
  let b = p;
  while (a % 10 === 0) {
    a /= 10;
    b += 1;
  }
  return { i: a, p: b };
}
/** A decimal from its writing (« 2 400 000 », « 0,003 5 », « 2,4 », « −3 »). */
export function dec(text) {
  const t = String(text)
    .replace(/[\s  ]/g, '')
    .replace('−', '-')
    .replace(',', '.');
  const neg = t.startsWith('-');
  const [a, b = ''] = t.replace('-', '').split('.');
  return norm({ i: (neg ? -1 : 1) * Number(a + b), p: -b.length });
}
/** x × 10ⁿ. */
const shift = (x, n) => norm({ i: x.i, p: x.p + n });
export const mul = (x, y) => norm({ i: x.i * y.i, p: x.p + y.p });
/** x ÷ y when it is a decimal (it always is here: the divisors are 2, 3, 4, 5, 7, 8, 9 × powers of 10), else null. */
export function div(x, y) {
  for (let q = 0; q <= 15; q += 1) {
    const n = x.i * 10 ** q;
    if (Number.isSafeInteger(n) && n % y.i === 0) return norm({ i: n / y.i, p: x.p - y.p - q });
  }
  return null;
}
export const same = (x, y) => Boolean(x && y) && x.i === y.i && x.p === y.p;
/** How many digits an integer has. */
const ndig = (i) => String(Math.abs(i)).length;
/** The scientific writing of x > 0: { a (1 ⩽ a < 10), n }. */
export function sciOf(x) {
  const k = ndig(x.i);
  return { a: norm({ i: x.i, p: -(k - 1) }), n: x.p + k - 1 };
}
/** a × 10ⁿ as a decimal. */
export const valueOf = (a, n) => shift(a, n);
/** Is a a front of a scientific writing: 1 ⩽ a < 10? */
export const isFront = (a) => a.i > 0 && ndig(a.i) + a.p === 1;
/** How many digits a has before its comma (0 when a < 1). */
export const before = (a) => Math.max(0, ndig(a.i) + a.p);
/** Is x < 1 (x > 0)? */
export const underOne = (x) => ndig(x.i) + x.p <= 0;
/** The float of x — for a drawing only. */
export const num = ({ i, p }) => (p >= 0 ? i * 10 ** p : i / 10 ** -p);

/** The digits of x ⩾ 0: { int: '2400000', frac: '' } · { int: '0', frac: '0035' }. */
export function partsOf({ i, p }) {
  const s = String(Math.abs(i));
  if (p >= 0) return { int: s + '0'.repeat(p), frac: '' };
  const padded = s.padStart(-p + 1, '0');
  return { int: padded.slice(0, padded.length + p), frac: padded.slice(padded.length + p) };
}
const group = (int, frac, space, comma) =>
  `${int.replace(/\B(?=(\d{3})+(?!\d))/g, space)}${frac ? `${comma}${frac.replace(/(\d{3})(?=\d)/g, `$1${space}`)}` : ''}`;
/** x as a sentence writes it: « 2 400 000 », « 0,003 5 » (narrow spaces). */
export function txt(x) {
  const { int, frac } = partsOf(x);
  return `${x.i < 0 ? '−' : ''}${group(int, frac, SP, ',')}`;
}
/** x in KaTeX: `2\,400\,000`, `0{,}003\,5`, `-3`. */
export function tx(x) {
  const { int, frac } = partsOf(x);
  return `${x.i < 0 ? '-' : ''}${group(int, frac, '\\,', '{,}')}`;
}
/** a × 10ⁿ in KaTeX. */
export const sciTex = (a, n) => `${tx(a)} \\times 10^{${n}}`;
/** A whole number as a sentence writes it (« −4 »). */
const sg = (n) => (n < 0 ? `−${-n}` : String(n));

// ─────────────────────────────── the panel and its comma clip (PURE) ───────────────────────────────

/** A panel: the digits of x in a row (`D`, leading zeros of a small number included) and the comma's place `c0`. */
export function panelOf(x) {
  const { int, frac } = partsOf(x);
  const D = int + frac;
  const nz = [...D].map((d, j) => (d === '0' ? -1 : j)).filter((j) => j >= 0);
  return { x, D, c0: int.length, fnz: nz[0], lnz: nz.at(-1) };
}
/** The clip after `c` digits: the exponent n = c0 − c and the front a = x ÷ 10ⁿ (the same number: a × 10ⁿ = x). */
export const clipOf = (P, c) => ({ n: P.c0 - c, a: shift(P.x, -(P.c0 - c)) });
/** The clip's place of the scientific writing: just after the first non-zero digit. */
export const sciClip = (P) => P.fnz + 1;
/** The clip's place for an exponent n (any whole number). */
export const clipFor = (P, n) => P.c0 - n;

/** The panel's board on the glass: x 150–890, y 180–330; its tiles 64 × 88, 8 px apart, centred on x 520. */
export const PANEL = { x: 150, y: 180, w: 740, h: 150, cx: 520, ty: 222, tw: 64, th: 88, pitch: 72 };
/**
 * The tiles laid out for the clip's places `range` = [from, to]: `full` — every digit, and a « 0 » before them when the
 * clip may stand before the first digit; `grow` (the reverse: from a scientific writing back to the decimal) — the
 * digits the comma passes appear as it goes. → { L, R, x0 } (tiles j from L to R − 1; j = −1 is the virtual « 0 »).
 */
export function layoutOf(P, range, mode = 'full') {
  let L;
  let R;
  if (mode === 'full') {
    L = Math.min(0, range[0] - 1);
    R = P.D.length;
  } else {
    L = Infinity;
    R = -Infinity;
    for (let c = range[0]; c <= range[1]; c += 1) {
      L = Math.min(L, c - 1, P.fnz);
      R = Math.max(R, c, P.lnz + 1);
    }
  }
  return { L, R, x0: PANEL.cx - ((R - L) * PANEL.pitch - 8) / 2, mode };
}
/** Is tile j shown with the clip after c digits? */
function shown(P, lay, j, c) {
  if (lay.mode === 'full') return j >= 0 || c === 0;
  return j >= Math.min(c - 1, P.fnz) && j < Math.max(c, P.lnz + 1);
}
/** A zero before the comma that is not its units digit: drawn pale (it says nothing). */
const ghost = (P, j, c) => j >= 0 && P.D[j] === '0' && j < P.fnz && j < c - 1;
const tileX = (lay, j) => lay.x0 + (j - lay.L) * PANEL.pitch;
const clipX = (lay, c) => lay.x0 + (c - lay.L) * PANEL.pitch - 4;
/** The clip's place nearest to a pointer's x, within `range`. */
export const clipAt = (lay, px, [from, to]) =>
  Math.max(from, Math.min(to, Math.round((px + 4 - lay.x0) / PANEL.pitch) + lay.L));

/**
 * The panel: its name, the tiles (each `data-aq-tile`), the unit after the last one, the brass clip (`data-aq-handle="clip"`,
 * a wide grip), the ranks it moved written big above it, and « Afficher ▸ » just below it (`data-aq-act="show"`).
 */
export function panelSvg(
  P,
  { c, range, mode = 'full', title = '', unit = '', live = false, show = false, bubble = null, from = null },
) {
  const lay = layoutOf(P, range, mode);
  let out = `<rect class="aq-panel" x="${PANEL.x}" y="${PANEL.y}" width="${PANEL.w}" height="${PANEL.h}" rx="16"/>`;
  out += `<text class="aq-panel__title" x="${PANEL.x + 22}" y="${PANEL.y + 28}">${title}</text>`;
  for (let j = lay.L; j < lay.R; j += 1) {
    const x = tileX(lay, j);
    if (!shown(P, lay, j, c)) {
      out += `<rect class="aq-tile is-empty" x="${x}" y="${PANEL.ty}" width="${PANEL.tw}" height="${PANEL.th}" rx="9"/>`;
      continue;
    }
    const d = j < 0 ? '0' : P.D[j];
    out += `<g class="aq-tile${ghost(P, j, c) ? ' is-ghost' : ''}" data-aq-tile="${j}"><rect x="${x}" y="${PANEL.ty}" width="${PANEL.tw}" height="${PANEL.th}" rx="9"/><text x="${x + PANEL.tw / 2}" y="${PANEL.ty + 66}" text-anchor="middle">${d}</text></g>`;
  }
  if (unit) out += `<text class="aq-panel__unit" x="${tileX(lay, lay.R) + 26}" y="${PANEL.ty + 62}">${unit}</text>`;
  const cx = clipX(lay, c);
  const { n } = clipOf(P, c);
  const ranks = Math.abs((from ?? P.c0) - c);
  out += `<text class="aq-ranks" x="${cx}" y="${PANEL.y - 14}" text-anchor="middle" data-aq-ranks="${ranks}">${ranks} rang${ranks > 1 ? 's' : ''}</text>`;
  out += `<g class="aq-clip${live ? ' is-live' : ''}" data-aq-handle="clip" transform="translate(${cx} ${PANEL.ty + 44})"><rect class="aq-hit" x="-30" y="-62" width="60" height="124"/><rect class="aq-clip__body" x="-10" y="-26" width="20" height="52" rx="6"/><path class="aq-clip__comma" d="M-3 8 q5 0 5 6 q0 8 -7 12 q4 -6 1 -10 q-4 -1 -3 -5 q1 -3 4 -3z"/><path class="aq-clip__arrow" d="M-18 -6 l-8 6 l8 6z M18 -6 l8 6 l-8 6z"/></g>`;
  if (bubble)
    out += `<text class="aq-bubble" x="${cx + (cx > PANEL.x + PANEL.w - 120 ? -78 : 78)}" y="${PANEL.y - 14}" text-anchor="middle" data-aq-bubble="${bubble.k}">${bubble.text}</text>`;
  if (show)
    out += `<g class="aq-act" data-aq-act="show" transform="translate(${cx} ${PANEL.y + PANEL.h + 30})"><rect x="-66" y="-20" width="132" height="40" rx="12"/><text y="7" text-anchor="middle">Afficher ▸</text></g>`;
  return { svg: out, n, lay };
}

// ─────────────────────────────── the gauge (PURE) ───────────────────────────────

/** The tank's gauge at the glass's left edge: 30 marks of 18 px, from y 650 up to y 110. */
export const GAUGE = { x: 52, w: 46, top: 110, bottom: 650, marks: 30, step: 18 };
/** How many marks the water reaches for a front a: a itself; past 30 it spills (`over`); under 1, no mark (`under`). */
export function gaugeOf(a) {
  const v = num(a);
  return { v, over: v > GAUGE.marks, under: v < 1, h: Math.min(v, GAUGE.marks + 0.6) * GAUGE.step };
}
/** The gauge: a tank's water level (`kind` 'L') or the nursery's ruler, a bar (`kind` 'm'). */
export function gaugeSvg(a, { kind = 'L', k = 0 } = {}) {
  const g = gaugeOf(a);
  const { x, w, top, bottom, step, marks } = GAUGE;
  let out = `<g class="aq-gauge is-${kind}" data-aq-gauge="${fr(g.v, 6)}" data-aq-gauge-k="${k}">`;
  out += `<rect class="aq-gauge__tube" x="${x}" y="${top}" width="${w}" height="${bottom - top}" rx="${kind === 'L' ? 14 : 4}"/>`;
  if (kind === 'L')
    out += `<rect class="aq-gauge__water" x="${x + 3}" y="${bottom - g.h}" width="${w - 6}" height="${g.h}" rx="10"/>`;
  else
    out += `<rect class="aq-gauge__bar" x="${x + w / 2 - 9}" y="${bottom - g.h}" width="18" height="${g.h}" rx="4"/>`;
  for (let m = 1; m <= marks; m += 1) {
    const y = bottom - m * step;
    const big = m % 5 === 0;
    out += `<line class="aq-gauge__tick" x1="${x + w - (big ? 18 : 10)}" y1="${y}" x2="${x + w}" y2="${y}"/>`;
    if (big) out += `<text class="aq-gauge__num" x="${x - 6}" y="${y + 5}" text-anchor="end">${m}</text>`;
  }
  if (g.over)
    out += `<path class="aq-gauge__spill" d="M${x + 6} ${top} q-14 -18 -4 -30 M${x + w - 6} ${top} q14 -18 4 -30"/><text class="aq-gauge__say" x="${x + w + 10}" y="${top + 16}">plus de 30</text><text class="aq-gauge__say" x="${x + w + 10}" y="${top + 34}">graduations</text>`;
  if (g.under)
    out += `<text class="aq-gauge__say" x="${x + w + 10}" y="${bottom - 30}">moins d’une</text><text class="aq-gauge__say" x="${x + w + 10}" y="${bottom - 12}">graduation</text>`;
  return `${out}</g>`;
}

// ─────────────────────────────── the corridor and the nursery ───────────────────────────────

/** The public corridor along the big tank, from inside: the glass fills the screen, sand under it, fish shadows. */
export const corridorDecor =
  () => `<defs><linearGradient id="aq-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef7fa"/><stop offset="1" stop-color="#dcedf2"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="#eef7fa"/>
  <rect x="0" y="0" width="${W}" height="652" fill="url(#aq-glass)"/>
  <path d="M0 600 q120 -26 240 -6 t240 -4 t240 6 t240 -8 V652 H0z" fill="#efe6cf"/>
  <rect x="0" y="652" width="${W}" height="60" fill="#f3efe6"/>
  <line x1="0" y1="652" x2="${W}" y2="652" stroke="#d8dce4" stroke-width="3"/>
  ${[170, 470, 770].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="652" stroke="#e3eef2" stroke-width="5"/>`).join('')}
  <g fill="#cfe3ea" opacity="0.8"><path d="M760 470 q30 -16 60 0 q-30 16 -60 0z M820 470 l14 -10 v20z"/><path d="M220 120 q22 -12 44 0 q-22 12 -44 0z M264 120 l10 -8 v16z"/><path d="M640 92 q18 -9 36 0 q-18 9 -36 0z M676 92 l8 -6 v12z"/></g>
  <g fill="none" stroke="#cfe0e6" stroke-width="2"><circle cx="300" cy="540" r="5"/><circle cx="308" cy="512" r="3"/><circle cx="880" cy="420" r="4"/></g>
  <g fill="#d8e9dd"><path d="M110 652 q-6 -60 8 -110 q4 60 -2 110z"/><path d="M128 652 q8 -50 26 -80 q-10 44 -14 80z"/><path d="M900 652 q-4 -46 10 -84 q2 46 -2 84z"/></g>`;

/** The zebra shark of the big tank, gliding by (decor): 2,4 m long, its small sign. */
export const sharkSvg = (x, y, len, { sign = true, cls = 'aq-shark' } = {}) => {
  return `<g class="${cls}" transform="translate(${x} ${y})"><path d="M0 0 q${0.18 * len} ${-0.09 * len} ${0.5 * len} ${-0.05 * len} q${0.28 * len} ${0.02 * len} ${0.42 * len} ${0.03 * len} l${0.08 * len} ${-0.07 * len} l-${0.02 * len} ${0.1 * len} l${0.02 * len} ${0.09 * len} l-${0.08 * len} -${0.06 * len} q-${0.2 * len} ${0.06 * len} -${0.42 * len} ${0.04 * len} q-${0.36 * len} 0 -${0.5 * len} -${0.06 * len}z" class="aq-shark__body"/>
    <path d="M${0.42 * len} ${-0.05 * len} l${0.06 * len} -${0.07 * len} l${0.04 * len} ${0.07 * len}z" class="aq-shark__body"/>
    ${[0.2, 0.3, 0.4, 0.5, 0.6, 0.7].map((t) => `<line x1="${t * len}" y1="${-0.04 * len}" x2="${t * len - 0.025 * len}" y2="${0.04 * len}" class="aq-shark__stripe"/>`).join('')}
    <circle cx="${0.08 * len}" cy="${-0.012 * len}" r="${Math.max(2, 0.012 * len)}" fill="${INK}"/></g>${sign ? `<g transform="translate(${x + len / 2} ${y + 0.12 * len + 18})"><rect x="-74" y="-17" width="148" height="30" rx="8" class="aq-sign"/><text y="4" text-anchor="middle" class="aq-sign__text">requin-zèbre : 2,4 m</text></g>` : ''}`;
};

/** The animal under the loupe: 'larve', 'rotifere', 'phyto', 'ephyre', 'diatomee', 'grain', 'oeuf'. */
function animalSvg(kind, x, y) {
  const body = {
    larve: `<path d="M-40 0 q20 -18 54 -6 q14 4 26 -6 l-4 12 l4 12 q-12 -10 -26 -6 q-34 12 -54 0z" fill="#f6c89a" stroke="${INK}" stroke-width="2"/><circle cx="-26" cy="-3" r="4" fill="${INK}"/><path d="M-6 -10 v20 M6 -9 v18" stroke="#fff" stroke-width="5"/>`,
    rotifere: `<path d="M-10 30 q-10 -26 0 -48 q10 -12 20 0 q10 22 0 48z" fill="#e9f0c9" stroke="${INK}" stroke-width="2"/><path d="M-14 -20 q-6 -12 6 -14 M14 -20 q6 -12 -6 -14" stroke="${INK}" stroke-width="2" fill="none"/>`,
    phyto: `<circle r="20" fill="#cfe9c2" stroke="${INK}" stroke-width="2"/><circle r="8" fill="#9fd08a"/>`,
    ephyre: `<path d="M0 -24 ${Array.from({ length: 8 }, (_, i) => `L${(24 * Math.sin((i + 0.5) * (Math.PI / 4))).toFixed(1)} ${(-24 * Math.cos((i + 0.5) * (Math.PI / 4))).toFixed(1)} L${(12 * Math.sin((i + 1) * (Math.PI / 4))).toFixed(1)} ${(-12 * Math.cos((i + 1) * (Math.PI / 4))).toFixed(1)}`).join(' ')}z" fill="#f3d7ef" stroke="${INK}" stroke-width="2"/>`,
    diatomee: `<rect x="-30" y="-10" width="60" height="20" rx="10" fill="#efe2b8" stroke="${INK}" stroke-width="2"/><line x1="-20" y1="0" x2="20" y2="0" stroke="${INK}"/>`,
    grain: `<circle r="16" fill="#d9b27a" stroke="${INK}" stroke-width="2"/>`,
    oeuf: `<circle r="18" fill="#e8c9a0" stroke="${INK}" stroke-width="2"/><circle r="8" fill="#f4e2c7"/>`,
    loutre: `<path d="M-40 10 q20 -30 60 -14 q16 -14 24 0 q-6 12 -24 8 q-30 22 -60 6z" fill="#b88a64" stroke="${INK}" stroke-width="2"/><circle cx="34" cy="-8" r="2.5" fill="${INK}"/>`,
    tank: `<rect x="-36" y="-26" width="72" height="52" rx="6" fill="#dcedf2" stroke="${INK}" stroke-width="2"/><path d="M-30 -10 q30 -8 60 0" stroke="#9fc6d4" stroke-width="3" fill="none"/>`,
    people: `<circle cx="-14" cy="-14" r="8" fill="#e7b48f" stroke="${INK}" stroke-width="2"/><circle cx="14" cy="-14" r="8" fill="#c99672" stroke="${INK}" stroke-width="2"/><path d="M-26 20 q12 -26 24 0z M2 20 q12 -26 24 0z" fill="#c9d6f5" stroke="${INK}" stroke-width="2"/>`,
  }[kind];
  return body ? `<g transform="translate(${x} ${y})" data-aq-animal="${kind}">${body}</g>` : '';
}
/** The big wall loupe at (x, y), r 74, the animal inside. */
export const loupeSvg = (x, y, kind) =>
  `<g class="aq-loupe"><circle cx="${x}" cy="${y}" r="74" class="aq-loupe__glass"/>${animalSvg(kind, x, y)}<circle cx="${x}" cy="${y}" r="74" class="aq-loupe__rim"/><line x1="${x + 52}" y1="${y + 52}" x2="${x + 96}" y2="${y + 96}" class="aq-loupe__handle"/></g>`;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1: a little keeper's cap. */
export const zeroSvg = (x, y, s = 0.85) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-aq-zero><g class="aq-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M8 24 q22 -14 44 0 v-4 q-22 -12 -44 0z" fill="${BLUE}"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="22" y="68" width="16" height="12" rx="4" fill="${BLUE}"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 4 18" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. */
const personSvg = (
  x,
  y,
  { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', apron = '', s = 0.72 } = {},
) =>
  `<g transform="translate(${x} ${y})" data-aq-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${apron ? `<path d="M-16 -100h32v50h-32z" fill="${apron}" stroke="${INK}" stroke-width="2"/>` : ''}
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="aq-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Delaunay': { top: '#bfe0e8', hair: '#6d6f7a', apron: '#e9f3f6' },
  Nadia: { top: '#f3df9c', hair: '#2b2222', skin: '#c99672' },
  Romane: { top: '#f6c6d8', hair: '#8a5a2b' },
  Gabin: { top: '#c9d6f5', hair: '#3a2a1f' },
  Enzo: { top: '#f6c6a8', hair: '#1f1a1a', skin: '#b98563' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 2: the kitchen ───────────────────────────────

/** The keepers' kitchen: pale tiles, the long steel counter (y 470–610). */
export const kitchenDecor = () => `<rect width="${W}" height="${H}" fill="#f4f7f8"/>
  ${Array.from({ length: 8 }, (_, i) => `<line x1="0" y1="${i * 58 + 30}" x2="${W}" y2="${i * 58 + 30}" stroke="#e6ecef" stroke-width="2"/>`).join('')}
  ${Array.from({ length: 16 }, (_, i) => `<line x1="${i * 64}" y1="0" x2="${i * 64}" y2="470" stroke="#eef2f4" stroke-width="2"/>`).join('')}
  <rect x="0" y="462" width="${W}" height="14" rx="4" fill="#d9dfe5"/>
  <rect x="0" y="476" width="${W}" height="140" fill="#e9edf1"/>
  <rect x="0" y="616" width="${W}" height="96" fill="#eef0f3"/>
  <line x1="0" y1="616" x2="${W}" y2="616" stroke="#d3d9e1" stroke-width="3"/>`;

/** The slate: x 280–680, y 80–230, the result's slot □,□ × 10^□ (boxes 56 × 64). */
const SLATE = { x: 280, y: 80, w: 400, h: 150 };
const SLOT = { front: [356, 126], comma: [420, 172], after: [436, 126], exp: [598, 118] };
/**
 * The slate: `front` (the tile on its box: a decimal of one digit before the comma), `exp` (the exponent), `back` (Mme
 * Delaunay's check: a line « = … » under it), `bounce`: the tile refused, drawn half out of its box.
 */
export function slateSvg({ front = null, exp = null, back = '', ok = false } = {}) {
  const { x, y, w, h } = SLATE;
  const box = (bx, by, bw, bh, text, cls = '') =>
    `<rect class="aq-slot ${cls}" x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8"/>${text !== null && text !== '' ? `<text class="aq-slot__text" x="${bx + bw / 2}" y="${by + bh / 2 + 12}" text-anchor="middle">${text}</text>` : ''}`;
  const parts = front ? partsOf(front) : null;
  let out = `<rect class="aq-slate" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/><rect class="aq-slate__frame" x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="10"/>`;
  out += box(SLOT.front[0], SLOT.front[1] - 30, 56, 64, parts ? parts.int : null, front ? 'is-full' : '');
  out += `<text class="aq-slot__comma" x="${SLOT.comma[0]}" y="${SLOT.comma[1] - 8}" text-anchor="middle">,</text>`;
  out += box(SLOT.after[0], SLOT.after[1] - 30, 56, 64, parts?.frac || null, parts?.frac ? 'is-full' : '');
  out += `<text class="aq-slot__times" x="${542}" y="${SLOT.front[1] + 12}" text-anchor="middle">× 10</text>`;
  out += box(
    SLOT.exp[0],
    SLOT.exp[1] - 30,
    48,
    44,
    exp === null ? null : sg(exp),
    exp !== null ? 'is-full is-exp' : 'is-exp',
  );
  if (back)
    out += `<text class="aq-slate__back${ok ? ' is-ok' : ''}" x="${x + w / 2}" y="${y + h - 14}" text-anchor="middle">${back}</text>`;
  return out;
}

/** A magnet label of a jar: its number piece and its power piece, 70 × 56 each, 10 apart (`at` its top left). */
const LABEL = { w: 150, h: 56, piece: 70 };
export const pieceSvg = (id, kind, text, x, y, { live = false, cls = '' } = {}) =>
  `<g class="aq-piece is-${kind}${live ? ' is-live' : ''} ${cls}" ${live ? `data-aq-piece="${id}"` : ''} transform="translate(${x} ${y})"><rect width="${LABEL.piece}" height="${LABEL.h}" rx="10"/><text x="${LABEL.piece / 2}" y="${LABEL.h / 2 + 8}" text-anchor="middle">${text}</text></g>`;
/** A power of ten as an SVG text: « 10 » and its exponent raised. */
export const powText = (n) => `10<tspan dy="-12" font-size="17">${sg(n)}</tspan>`;
/** Where the labels sit on the counter's front: a product side by side, a quotient one over the other. */
export const LABELS = {
  prod: [
    [40, 500],
    [240, 500],
  ],
  quot: [
    [140, 486],
    [140, 556],
  ],
};
/** A jar of the plankton farm standing on the counter (decor). */
export const jarSvg = (x, kind = 'jar') =>
  kind === 'tank'
    ? `<g class="aq-jar"><rect x="${x}" y="384" width="150" height="80" rx="8"/><path d="M${x + 6} 404 q70 -10 138 0" class="aq-jar__water"/></g>`
    : `<g class="aq-jar"><rect x="${x}" y="394" width="70" height="70" rx="14"/><rect x="${x + 10}" y="384" width="50" height="14" rx="5" class="aq-jar__lid"/><path d="M${x + 6} 414 q29 -8 58 0" class="aq-jar__water"/></g>`;
/** The two trays (x 470–690 « les nombres », x 720–940 « les puissances de 10 »; y 300–430). */
export const TRAYS = {
  nums: { x: 470, y: 290, w: 220, h: 140, name: 'les nombres' },
  pows: { x: 720, y: 290, w: 220, h: 140, name: 'les puissances de 10' },
};
export const traySvg = (id, { live = false, frac = false } = {}) => {
  const t = TRAYS[id];
  return `<g class="aq-tray${live ? ' is-live' : ''}" data-aq-tray="${id}"><rect x="${t.x}" y="${t.y}" width="${t.w}" height="${t.h}" rx="16"/><text class="aq-caption" x="${t.x + t.w / 2}" y="${t.y - 10}" text-anchor="middle">${t.name}</text>${frac ? `<line class="aq-tray__bar" x1="${t.x + 30}" y1="${t.y + 70}" x2="${t.x + t.w - 30}" y2="${t.y + 70}"/>` : ''}</g>`;
};
/** Where the i-th piece rests in a tray: side by side (a product), one over the other (a quotient). */
export const traySeat = (id, i, frac = false) => {
  const t = TRAYS[id];
  return frac ? [t.x + 75, t.y + (i ? 77 : 7)] : [t.x + 8 + i * 72 + (i ? 4 : 0), t.y + 14];
};
/** The tile of a result on its tray (a decimal), split or not; `id` makes it tappable. */
export const tileSvg = (text, x, y, { id = '', cls = '' } = {}) =>
  `<g class="aq-rtile ${cls}" ${id ? `data-aq-split="${id}"` : ''} transform="translate(${x} ${y})"><rect width="${Math.max(70, 22 * text.length + 26)}" height="56" rx="10"/><text x="${Math.max(70, 22 * text.length + 26) / 2}" y="37" text-anchor="middle">${text}</text></g>`;

// ─────────────────────────────── place 3: the tunnel and the pump room ───────────────────────────────

/** The glass tunnel under the big tank: the arch of glass, the water above, the walkway. */
export const tunnelDecor = () => `<rect width="${W}" height="${H}" fill="#e9f4f7"/>
  <path d="M0 0 H${W} V250 q-480 -170 -${W} 0z" fill="#dcedf3"/>
  <path d="M0 250 q480 -170 ${W} 0" fill="none" stroke="#c6dde6" stroke-width="6"/>
  <rect x="0" y="640" width="${W}" height="72" fill="#efebe2"/>
  <line x1="0" y1="640" x2="${W}" y2="640" stroke="#d8d4c8" stroke-width="3"/>
  <g fill="#cfe3ea" opacity="0.8"><path d="M120 80 q22 -12 44 0 q-22 12 -44 0z M164 80 l10 -8 v16z"/><path d="M820 120 q18 -9 36 0 q-18 9 -36 0z"/></g>`;
/** The pump room: pale concrete, pipes. */
export const pumpDecor = () => `<rect width="${W}" height="${H}" fill="#f1f3f5"/>
  <rect x="0" y="640" width="${W}" height="72" fill="#e7e9ed"/>
  <line x1="0" y1="640" x2="${W}" y2="640" stroke="#d3d8df" stroke-width="3"/>
  <path d="M420 300 H470 M640 300 H660 V140 H420" fill="none" stroke="#d7dde5" stroke-width="16" stroke-linecap="round"/>`;

/** The strip under the shark: x 40–920, y 380–420; the BIG object is always 880 px long. */
export const STRIP = { x: 40, y: 380, w: 880, h: 40 };
/**
 * The small things laid along the big one, by packs of 10ᵏ (the largest power of ten not above his number): each pack a
 * bar labelled 10ᵏ, the last one cut when his number is not a whole number of packs. `count`: his number (a decimal),
 * `small`, `big`: the lengths (decimals). → { packs: [{ x, w, part }], k, len (in px), over }.
 */
export function packsOf(count, small, big) {
  const { n: k } = sciOf(count);
  const pack = shift({ i: 1, p: 0 }, k);
  const perPx = STRIP.w / num(big);
  const packLen = num(mul(pack, small)) * perPx;
  const whole = Math.floor(num(count) / num(pack) + 1e-9);
  const rest = num(count) / num(pack) - whole;
  const packs = [];
  for (let j = 0; j < whole && j < 40; j += 1) packs.push({ x: STRIP.x + j * packLen, w: packLen, part: false });
  if (rest > 1e-9) packs.push({ x: STRIP.x + whole * packLen, w: rest * packLen, part: true });
  const len = num(mul(count, small)) * perPx;
  return { packs, k, len, over: len > STRIP.w + 0.5 };
}
export function stripSvg({ count = null, small = null, big = null, label = '' } = {}) {
  let out = `<rect class="aq-strip" x="${STRIP.x}" y="${STRIP.y}" width="${STRIP.w}" height="${STRIP.h}" rx="6"/>`;
  for (let i = 0; i <= 10; i += 1)
    out += `<line class="aq-strip__tick" x1="${STRIP.x + (i * STRIP.w) / 10}" y1="${STRIP.y}" x2="${STRIP.x + (i * STRIP.w) / 10}" y2="${STRIP.y + 8}"/>`;
  if (count && small && big) {
    const P = packsOf(count, small, big);
    for (const [j, p] of P.packs.entries()) {
      const w = Math.max(2, Math.min(p.w, W - p.x - 4));
      out += `<g class="aq-pack${p.part ? ' is-part' : ''}" data-aq-pack="${j}"><rect x="${p.x + 1}" y="${STRIP.y + 6}" width="${Math.max(1, w - 2)}" height="${STRIP.h - 12}" rx="4"/>${w > 54 ? `<text x="${p.x + w / 2}" y="${STRIP.y + 26}" text-anchor="middle">${p.part ? (w > 110 ? 'une partie' : '…') : `${w > 170 ? 'paquet de ' : ''}${txt(shift({ i: 1, p: 0 }, P.k))}`}</text>` : ''}</g>`;
    }
    if (P.over)
      out += `<text class="aq-caption is-no" x="${STRIP.x + STRIP.w}" y="${STRIP.y - 10}" text-anchor="end">ça dépasse la queue</text>`;
  }
  if (label) out += `<text class="aq-caption" x="${STRIP.x}" y="${STRIP.y + STRIP.h + 22}">${label}</text>`;
  return out;
}

/** The fraction frame « combien de fois ? »: x 620–900, y 80–250, its two slots and the bar; `op` its sign. */
export const FRAME = { x: 620, y: 80, w: 280, h: 170, top: [650, 96], bottom: [650, 178], sw: 220, sh: 56 };
export function frameSvg({ top = '', bottom = '', live = false, op = '÷' } = {}) {
  const { x, y, w, h } = FRAME;
  const slot = (at, card, id) =>
    `<rect class="aq-fslot${card ? ' is-full' : ''}" x="${at[0]}" y="${at[1]}" width="${FRAME.sw}" height="${FRAME.sh}" rx="10" data-aq-fslot="${id}"/>${card ? `<text class="aq-card__text" x="${at[0] + FRAME.sw / 2}" y="${at[1] + 36}" text-anchor="middle">${card}</text>` : ''}`;
  let out = `<g class="aq-frame${live ? ' is-live' : ''}" data-aq-frame><rect class="aq-frame__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/><text class="aq-caption" x="${x + w / 2}" y="${y - 10}" text-anchor="middle">combien de fois ?</text>`;
  if (op === '×') {
    out += `${slot([x + 30, y + 16], top, 'top')}<text class="aq-frame__op" x="${x + w / 2}" y="${y + 100}" text-anchor="middle">×</text>${slot([x + 30, y + 106], bottom, 'bottom')}`;
  } else {
    out += `${slot(FRAME.top, top, 'top')}<line class="aq-frame__bar" x1="${x + 24}" y1="${y + 87}" x2="${x + w - 24}" y2="${y + 87}"/>${slot(FRAME.bottom, bottom, 'bottom')}`;
  }
  return `${out}</g>`;
}
/** A card lying on the floor (220 × 56), `id` makes it carryable. */
const CARD = { w: 220, h: 56 };
export const cardSvg = (id, text, x, y, { live = false, cls = '', name = '' } = {}) =>
  `<g class="aq-card${live ? ' is-live' : ''} ${cls}" ${live ? `data-aq-piece="${id}"` : ''} transform="translate(${x} ${y})">${name ? `<text x="${CARD.w / 2}" y="-10" text-anchor="middle" class="aq-caption">${name}</text>` : ''}<rect width="${CARD.w}" height="${CARD.h}" rx="10"/><text x="${CARD.w / 2}" y="36" text-anchor="middle" class="aq-card__text">${text}</text></g>`;
/** a × 10ⁿ as an SVG text (the exponent raised, the line back down after it); a alone when n = 0. */
const sciSvg = (a, n) =>
  n === 0 ? txt(a) : `${txt(a)} × 10<tspan dy="-9" font-size="14">${sg(n)}</tspan><tspan dy="9"> </tspan>`;
/** A card of the story { a, n, unit, name } → what is drawn (`text`), its value (`v`, a writing `dec` reads) and its KaTeX. */
export function cardOf({ a, n = 0, unit = '', name = '' }) {
  const x = valueOf(dec(a), n);
  return {
    name,
    unit,
    text: `${sciSvg(dec(a), n)}${unit ? ` ${unit}` : ''}`,
    v: txt(x),
    tex: n === 0 ? tx(dec(a)) : sciTex(dec(a), n),
  };
}

/** The tank cut-away: x 60–420, y 160–640; its « filtered » water (blue-grey) rises to `level` (0 to 1). */
const TANK = { x: 60, y: 160, w: 360, h: 480 };
export function tankSvg(level = 0, { name = '', times = null } = {}) {
  const { x, y, w, h } = TANK;
  const l = Math.max(0, Math.min(1, level));
  const top = y + 30;
  const full = h - 40;
  let out = `<rect class="aq-tank" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><rect class="aq-tank__water" x="${x + 6}" y="${top}" width="${w - 12}" height="${full}" rx="8"/>`;
  out += `<rect class="aq-tank__filtered" x="${x + 6}" y="${top + full * (1 - l)}" width="${w - 12}" height="${full * l}" rx="8" data-aq-level="${fr(l, 4)}"/>`;
  for (let i = 1; i < 10; i += 1)
    out += `<line class="aq-tank__tick" x1="${x + w - 26}" y1="${top + (full * i) / 10}" x2="${x + w - 6}" y2="${top + (full * i) / 10}"/>`;
  if (name) out += `<text class="aq-caption" x="${x + w / 2}" y="${y - 12}" text-anchor="middle">${name}</text>`;
  if (times !== null)
    out += `<g transform="translate(${x + w / 2} ${top + 60})"><rect x="-80" y="-26" width="160" height="40" rx="10" class="aq-sign"/><text y="2" text-anchor="middle" class="aq-times" data-aq-times="${times}">${times} fois</text></g>`;
  return out;
}
/** The spare pump and its plate « débit : … L/min » (x 460–640). */
export const pumpSvg = (plate, running = false) =>
  `<g class="aq-pump${running ? ' is-running' : ''}"><rect x="470" y="250" width="160" height="110" rx="18"/><circle cx="550" cy="305" r="34" class="aq-pump__fan"/><path d="M550 305 l0 -26 M550 305 l22 13 M550 305 l-22 13" class="aq-pump__blade"/><rect x="470" y="372" width="160" height="40" rx="8" class="aq-sign"/><text x="550" y="398" text-anchor="middle" class="aq-sign__text">${plate}</text></g>`;
/** The clock (hours): x 700–880, y 264–436; its hand turned by `minutes`, the hours written inside it. */
export function clockSvg(minutes = 0) {
  const cx = 790;
  const cy = 350;
  const ang = ((minutes % 720) / 720) * 2 * Math.PI;
  const hx = cx + 62 * Math.sin(ang);
  const hy = cy - 62 * Math.cos(ang);
  let out = `<circle class="aq-clock" cx="${cx}" cy="${cy}" r="86"/>`;
  for (let i = 0; i < 12; i += 1)
    out += `<line class="aq-clock__tick" x1="${cx + 74 * Math.sin((i * Math.PI) / 6)}" y1="${cy - 74 * Math.cos((i * Math.PI) / 6)}" x2="${cx + 84 * Math.sin((i * Math.PI) / 6)}" y2="${cy - 84 * Math.cos((i * Math.PI) / 6)}"/>`;
  out += `<line class="aq-clock__hand" x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="6" fill="${INK}"/>`;
  out += `<text class="aq-clock__text" x="${cx}" y="${cy + 50}" text-anchor="middle" data-aq-hours="${fr(minutes / 60, 2)}">${fr(minutes / 60, 1)} h</text>`;
  return out;
}

/** The big tank of the opening question, its volume and the spare pump. */
export const bigTankSvg =
  () => `<rect x="20" y="24" width="280" height="140" rx="12" fill="#e5f2f6" stroke="${BLUE}" stroke-width="3"/>
  <path d="M30 52 q130 -16 260 0" stroke="#9fc6d4" stroke-width="3" fill="none"/>
  ${sharkSvg(70, 110, 110, { sign: false })}
  <text x="160" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="${INK}">2 400 000 L</text>
  <path d="M300 120 H340" stroke="#b8c4d6" stroke-width="10"/>
  <rect x="340" y="88" width="110" height="64" rx="14" fill="#fff" stroke="${BLUE}" stroke-width="3"/>
  <circle cx="378" cy="120" r="18" fill="#eef3fe" stroke="${INK}" stroke-width="2"/>
  <text x="395" y="178" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">400 L par minute</text>`;
