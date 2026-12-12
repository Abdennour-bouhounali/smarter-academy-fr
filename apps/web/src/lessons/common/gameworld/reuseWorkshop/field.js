/**
 * « La recyclerie du quartier » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the warehouse's concrete a light grey-lilac, its brick walls a pale peach; dark ink and the
 * brand blue for Zéro, the people and what he handles. One viewBox for every place: W × H (kit2d's scene box).
 *   la grande allée          two floor bands along the walls, pieces laid END TO END (40 px a metre, no graduation):
 *                            a row's writing is written as the pieces snap, the rayonnage's length is never written;
 *   l’étagère en parpaings   two supports (stacks of parpaings, lattes, cales), a shelf resting on their two tops that
 *                            tilts by the TRUE difference of heights (4 px a cm), its spirit level, a cordeau that splits
 *                            both stacks into equal piles;
 *   le mur à vélos           two wall racks that always have the same number of rows, filled two ways (n per row and
 *                            what is left on the floor; m per row and the hooks left empty).
 */
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const WOOD = '#ecd3a6';
const WOOD_EDGE = '#b98f55';
const CONCRETE = '#d9d8e3';
const CONCRETE_EDGE = '#a9a8bc';

// ─────────────────────────────── numbers in writing (PURE) ───────────────────────────────

/** n as a sentence writes it (« 3,5 », « 1 200 »). */
export const txtN = (n) => fr(n, 2);
/** n as KaTeX writes it: a comma for the decimal point (`3{,}5`). */
export const texN = (n) => fr(n, 2).replace(',', '{,}').replace(/ /g, '\\,');
/**
 * a·x + b written the way a pupil writes it (`3x + 2`, `x + 12`, `2x`, `5`, `4x - 10`); `v`: the letter. PURE.
 */
export function linTex(a, b, v = 'x') {
  const ax = a === 0 ? '' : a === 1 ? v : a === -1 ? `-${v}` : `${texN(a)}${v}`;
  if (!ax) return texN(b);
  if (b === 0) return ax;
  return b > 0 ? `${ax} + ${texN(b)}` : `${ax} - ${texN(-b)}`;
}
/** The solution of a·x + b = c·x + d (a ≠ c), else null. PURE. */
export const solve = (a, b, c, d) => (a === c ? null : (d - b) / (a - c));

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro on foot, feet on (x, y), 150 px at scale 1: a workshop apron, a blue spanner on its pocket. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-rw-zero><g class="rw-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 62h32v32q-16 8 -32 0z" fill="#c9d8fb" stroke="${INK}" stroke-width="2.5"/>
      <path d="M24 74l12 10M33 72a4 4 0 1 0 6 6" stroke="${BLUE}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head. `small`: a child. */
const personSvg = (x, y, { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 0.8 } = {}) =>
  `<g transform="translate(${x} ${y})" data-rw-person="${name}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#7d8bb0" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="rw-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same sweater in every place. */
const LOOK = {
  Yanis: { top: '#c9d6f5', hair: '#1f1a1a', skin: '#c99672' },
  Nora: { top: '#bfe3c8', hair: '#6b3b1f' },
  Sami: { top: '#f6c6a8', hair: '#1f1a1a', skin: '#b98563' },
  Enzo: { top: '#f3df9c', hair: '#8a5a2b' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

/** Lou, three years old, on her balance bike, feet on (x, y). */
export const louSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-rw-person="Lou">
    <circle cx="-22" cy="-14" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="-14" r="13" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <path d="M-22 -14l14 -22h26l6 22M-8 -36l-4 -10M16 -36l4 -14h8" fill="none" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/>
    <path d="M-2 -40v-22" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-14 -62q14 -10 26 0l-2 24h-22z" fill="#f6b8c8" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="0" cy="-76" r="13" fill="#e7b48f" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-14 -78q2 -18 14 -16q14 0 13 16q-4 -9 -14 -9q-9 0 -13 9z" fill="#4a2f22"/>
    <path d="M10 -56l14 6" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <text x="0" y="-100" text-anchor="middle" class="rw-name">Lou</text></g>`;

// ─────────────────────────────── the warehouse (pale decor) ───────────────────────────────

/** The warehouse: a brick wall with high windows, a concrete floor from `floorY` down. */
export const warehouseSvg = (floorY = 470) => `<rect width="${W}" height="${H}" fill="#f6efe9"/>
  ${Array.from({ length: Math.ceil(floorY / 24) }, (_, r) =>
    Array.from(
      { length: 21 },
      (_, c) =>
        `<rect x="${c * 48 - (r % 2) * 24}" y="${r * 24}" width="46" height="22" rx="2" fill="#f9e8dd" stroke="#f0dccd" stroke-width="1"/>`,
    ).join(''),
  ).join('')}
  ${[120, 360, 600, 840]
    .map(
      (x) =>
        `<rect x="${x - 70}" y="18" width="140" height="70" rx="6" fill="#eef0fb" stroke="#dcd6e6" stroke-width="4"/><path d="M${x} 18v70M${x - 70} 53h140" stroke="#dcd6e6" stroke-width="3"/>`,
    )
    .join('')}
  <rect y="${floorY}" width="${W}" height="${H - floorY}" fill="#eceaf2"/>
  <path d="M0 ${floorY}h${W}" stroke="#d8d4e2" stroke-width="3"/>`;

/** The aisle seen from above: the whole floor concrete, two walls drawn as their edges (the bands lie along them). */
export const aisleSvg = () => `<rect width="${W}" height="${H}" fill="#eeedf3"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 120} 70v${H - 70}" stroke="#e3e1ea" stroke-width="2"/>`).join('')}
  <rect x="0" y="150" width="${W}" height="22" fill="#f6e2d4" stroke="#ead0bd" stroke-width="2"/>
  <text x="30" y="166" class="rw-wall">mur nord</text>
  <rect x="0" y="440" width="${W}" height="22" fill="#f6e2d4" stroke="#ead0bd" stroke-width="2"/>
  <text x="30" y="456" class="rw-wall">mur sud</text>`;

// ─────────────────────────────── place 1: the aisle (PURE) ───────────────────────────────

/** 40 px a metre; the bands from x = 60 to x = 900 (21 m). */
export const M = 40;
export const BAND_X0 = 60;
export const BAND_X1 = 900;
export const BANDS = {
  n: { y: 200, h: 60, writeY: 286, name: 'mur nord' },
  s: { y: 330, h: 60, writeY: 416, name: 'mur sud' },
};
/** The rayonnage's TRUE length, in metres — drawn at scale, never written in the aisle. */
export const RAY_M = 5;
/** The pieces of the aisle: their length in metres (the rayonnage's is unknown to him: `x`). */
export const PIECES = {
  ray: { m: RAY_M, x: true, name: 'rayonnage' },
  eta: { m: 2, name: 'établi' },
  cai: { m: 1, name: 'caisse' },
  tab: { m: 3, name: 'table' },
  cpt: { m: 12, name: 'comptoir' },
  cpt11: { m: 11, name: 'comptoir' },
  pre: { m: RAY_M + 3, name: 'présentoir' },
};
/** A row's length in metres and in px. */
export const rowM = (row) => row.reduce((s, k) => s + PIECES[k].m, 0);
const rowPx = (row) => rowM(row) * M;
/** Does one more piece still fit on the band (21 m)? */
export const fits = (row, k) => rowPx([...row, k]) <= BAND_X1 - BAND_X0;
/** The writing of a row as the pieces snap, in the order laid: `x + x + x + 2`. */
export const rowTex = (row) => row.map((k) => (PIECES[k].x ? 'x' : texN(PIECES[k].m))).join(' + ');
/** The reduced writing of a row: [a, b] for a·x + b. */
export const rowAB = (row) => [
  row.filter((k) => PIECES[k].x).length,
  row.filter((k) => !PIECES[k].x).reduce((s, k) => s + PIECES[k].m, 0),
];
/** A row repeated: `times` × the motif. */
export const motif = (list, times) => Array.from({ length: times }, () => list).flat();
/** The x of each piece's left end in a row laid from the band's start. */
export const rowXs = (row) => row.reduce((xs, k, i) => [...xs, i ? xs[i - 1] + PIECES[row[i - 1]].m * M : BAND_X0], []);
/** The right end of a row (px). */
export const rowEnd = (row) => BAND_X0 + rowPx(row);

/** The pallet « réserve »: one dispenser per kind, drawn at scale: its left end and its row (y). */
export const PALLET = {
  ray: { x: 70, y: 540 },
  eta: { x: 300, y: 540 },
  cai: { x: 410, y: 540 },
  tab: { x: 480, y: 540 },
  cpt: { x: 70, y: 620 },
  cpt11: { x: 70, y: 620 },
  pre: { x: 70, y: 620 },
};
export const PIECE_H = 46;
/** The centre of a dispenser. */
export const palletAt = (k) => [PALLET[k].x + (PIECES[k].m * M) / 2, PALLET[k].y + PIECE_H / 2];
/** The tags and the sign at the pallet's right. */
export const TAG_AT = { x: [690, 562], y: [690, 642], eq: [770, 562] };

/** A piece seen from above at (x, y): a wrapped rayonnage, a wooden top… `tag`: what is written on it. */
export function pieceSvg(k, x, y, { tag = '', id = '', cls = '', h = PIECE_H } = {}) {
  const w = PIECES[k].m * M;
  const ray = k === 'ray';
  const fill = ray ? '#f3f6ff' : k === 'pre' ? '#f2ecff' : WOOD;
  const edge = ray ? BLUE : k === 'pre' ? '#7d5fd6' : WOOD_EDGE;
  const wrap = ray
    ? Array.from(
        { length: Math.floor(w / 24) },
        (_, i) => `<path d="M${x + 12 + i * 24} ${y + 4}l-8 ${h - 8}" stroke="#c9d6f7" stroke-width="2"/>`,
      ).join('')
    : '';
  const label = tag || (PIECES[k].x ? '' : `${txtN(PIECES[k].m)} m`);
  return `<g class="rw-piece rw-piece--${k} ${cls}" ${id ? `data-rw-piece="${id}"` : ''}>
    <rect x="${x + 1}" y="${y}" width="${w - 2}" height="${h}" rx="5" fill="${fill}" stroke="${edge}" stroke-width="2.5"/>${wrap}
    ${w >= 70 ? `<text x="${x + w / 2}" y="${y + h / 2 - (label ? 4 : -5)}" text-anchor="middle" class="rw-piece__name">${PIECES[k].name}</text>` : ''}
    ${label ? `<text x="${x + w / 2}" y="${y + h / 2 + (w >= 70 ? 15 : 6)}" text-anchor="middle" class="rw-piece__len">${label}</text>` : ''}
  </g>`;
}
/** A letter tag (« x », « y ») or the sign « = », centred on (x, y). */
export const tagSvg = (id, label, x, y, cls = '') =>
  `<g class="rw-tag ${cls}" data-rw-piece="${id}"><rect x="${x - 26}" y="${y - 22}" width="52" height="44" rx="10"/><text x="${x}" y="${y + 9}" text-anchor="middle">${label}</text></g>`;
/** A band along a wall, its row laid from x = 60. */
export const bandSvg = (b) =>
  `<rect class="rw-band" data-rw-band="${b}" x="${BAND_X0}" y="${BANDS[b].y}" width="${BAND_X1 - BAND_X0}" height="${BANDS[b].h}" rx="6"/>`;

// ─────────────────────────────── place 2: the shelf (PURE) ───────────────────────────────

/** 4 px a centimetre; the slab's top; the supports' centres and width; the shelf's ends. */
export const CM = 4;
export const SLAB = 660;
export const SUP = { l: 300, r: 660 };
export const SUP_W = 120;
const SHELF_X = [200, 760];
/** A latte 10 cm, a cale 5 cm; a parpaing, a brique: the unknown (given per case). A bundle: a parpaing and two lattes. */
const KNOWN_CM = { L: 10, C: 5 };
export const BLOCK_KINDS = ['P', 'B'];
/** A piece's height in cm, the block's being `x`. */
export const pieceCm = (p, x) => (p === 'K' ? x + 2 * KNOWN_CM.L : BLOCK_KINDS.includes(p) ? x : KNOWN_CM[p]);
/** A support's height in cm: its pieces, less the caniveau it stands in. */
export const supportCm = (stack, x, sink = 0) => stack.reduce((s, p) => s + pieceCm(p, x), 0) - sink;
/** A support written as a member: [a, b] for a·x + b (a bundle counts its parpaing and its lattes). */
export function supportAB(stack, sink = 0) {
  const a = stack.filter((p) => BLOCK_KINDS.includes(p) || p === 'K').length;
  const b = stack.reduce((s, p) => s + (KNOWN_CM[p] ?? (p === 'K' ? 2 * KNOWN_CM.L : 0)), 0) - sink;
  return [a, b];
}
/** The shelf's angle in degrees (positive: the right end lower), from the two tops — the true geometry. */
export const tiltDeg = (hl, hr) => (Math.atan2((hl - hr) * CM, SUP.r - SUP.l) * 180) / Math.PI;
/** The bubble's run in px (amplified, at most 64; 0 exactly when level). */
const bubbleRun = (hl, hr) => (hl === hr ? 0 : Math.max(-64, Math.min(64, (hr - hl) * 6)));
/** The y of a support's top. */
export const topY = (hcm) => SLAB - hcm * CM;

/** One piece of a support drawn from its foot y (px), width SUP_W centred on cx. */
function stackPieceSvg(p, cx, yFoot, x, { id = '', cls = '', frac = 1 } = {}) {
  const hp = pieceCm(p, x) * CM * frac;
  const y = yFoot - hp;
  const l = cx - SUP_W / 2;
  const attrs = id ? `data-rw-piece="${id}"` : '';
  if (p === 'K') {
    // a bundle: a parpaing on two lattes, a blue strap around
    const hP = x * CM;
    return `<g class="rw-bundle ${cls}" ${attrs}>${stackPieceSvg('L', cx, yFoot, x).replace(/data-rw-piece="[^"]*"/, '')}${stackPieceSvg('L', cx, yFoot - KNOWN_CM.L * CM, x)}${stackPieceSvg('P', cx, yFoot - 2 * KNOWN_CM.L * CM, x)}
      <rect class="rw-strap" data-rw-strap x="${cx - 10}" y="${y + 2}" width="20" height="${hp - 4}" rx="4"/>
      <rect x="${l - 2}" y="${y + hP / 2 - 6}" width="${SUP_W + 4}" height="12" rx="4" class="rw-strap"/></g>`;
  }
  if (BLOCK_KINDS.includes(p))
    return `<g class="rw-block rw-block--${p} ${cls}" ${attrs}><rect x="${l}" y="${y}" width="${SUP_W}" height="${hp}" rx="3"/>${
      p === 'P' && hp >= 40
        ? `<rect class="rw-block__hole" x="${l + 16}" y="${y + hp * 0.25}" width="${SUP_W / 2 - 24}" height="${hp * 0.5}" rx="3"/><rect class="rw-block__hole" x="${cx + 8}" y="${y + hp * 0.25}" width="${SUP_W / 2 - 24}" height="${hp * 0.5}" rx="3"/>`
        : ''
    }${hp >= 26 ? `<text x="${cx}" y="${y + hp / 2 + 7}" text-anchor="middle" class="rw-block__x">${frac === 1 ? 'x' : ''}</text>` : ''}</g>`;
  return `<g class="rw-latte rw-latte--${p} ${cls}" ${attrs}><rect x="${l - 6}" y="${y}" width="${SUP_W + 12}" height="${hp}" rx="3"/>${hp >= 18 ? `<text x="${cx + SUP_W / 2 + 14}" y="${y + hp / 2 + 5}" class="rw-latte__cm">${KNOWN_CM[p]}</text>` : ''}</g>`;
}
/**
 * A support: its stack from the slab (or the caniveau's bottom) up, each piece `data-rw-piece="<side>:<i>"` when `live`.
 * `frac`: the share kept on the support after a cut (1, ½…). → svg
 */
export function supportSvg(side, stack, x, { sink = 0, live = false, frac = 1, ghost = false } = {}) {
  const cx = SUP[side];
  let y = SLAB + sink * CM;
  return `<g class="rw-support${ghost ? ' is-ghost' : ''}" data-rw-support="${side}">${stack
    .map((p, i) => {
      const s = stackPieceSvg(p, cx, y, x, { id: live ? `${side}:${i}` : '', frac });
      y -= pieceCm(p, x) * CM * frac;
      return s;
    })
    .join('')}</g>`;
}
/** The slab, its caniveau under a support (`sink` cm deep), the stocks at the bottom corners. */
export function slabSvg(sink = { l: 0, r: 0 }) {
  const drain = (side) =>
    sink[side]
      ? `<rect x="${SUP[side] - SUP_W / 2 - 14}" y="${SLAB}" width="${SUP_W + 28}" height="${sink[side] * CM}" fill="#c9c7d6"/><text x="${SUP[side]}" y="${SLAB + sink[side] * CM + 22}" text-anchor="middle" class="rw-caption">caniveau, ${sink[side]} cm</text>`
      : '';
  return `<rect x="0" y="${SLAB}" width="${W}" height="${H - SLAB}" fill="${CONCRETE}" stroke="${CONCRETE_EDGE}" stroke-width="2"/>${drain('l')}${drain('r')}`;
}
/** The shelf on the two tops, pivoting about its middle, and its spirit level. */
export function shelfSvg(hl, hr, x0 = SHELF_X[0], x1 = SHELF_X[1]) {
  const yl = topY(hl);
  const yr = topY(hr);
  const k = (yr - yl) / (SUP.r - SUP.l);
  const yAt = (x) => yl + (x - SUP.l) * k;
  const mx = (SUP.l + SUP.r) / 2;
  const deg = tiltDeg(hl, hr);
  const run = bubbleRun(hl, hr);
  const level = hl === hr;
  return `<g class="rw-shelf${level ? ' is-level' : ''}" data-rw-shelf="${level ? 'level' : 'tilted'}">
    <path d="M${x0} ${yAt(x0) - 2}L${x1} ${yAt(x1) - 2}L${x1} ${yAt(x1) - 20}L${x0} ${yAt(x0) - 20}z" fill="${WOOD}" stroke="${WOOD_EDGE}" stroke-width="3" stroke-linejoin="round"/>
    <g transform="translate(${mx} ${yAt(mx) - 20}) rotate(${deg})">
      <rect x="-90" y="-30" width="180" height="30" rx="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
      <rect x="-80" y="-24" width="160" height="18" rx="9" fill="#e4f7d6" stroke="#8fbf6e" stroke-width="2"/>
      <path d="M-14 -27v24M14 -27v24" stroke="${INK}" stroke-width="2"/>
      <ellipse class="rw-bubble" cx="${run}" cy="-15" rx="12" ry="6" fill="#fff" stroke="#8fbf6e" stroke-width="2"/>
    </g></g>`;
}
/** A stock of pieces at the bottom (lattes left, blocks right): `data-rw-piece="stock:<p>"` when `live`. */
export function stockSvg(p, x, y, xv, { live = false, count = 3, label = '' } = {}) {
  // `x` is where the pile stands, `xv` the value of x (a parpaing's height follows it, like on the supports)
  const pieces = Array.from({ length: count }, (_, i) =>
    // only the top piece of the pile says its size: the ones under it would print it again, two pixels apart
    stackPieceSvg(p, x, y - i * 2, xv)
      .replace(/data-rw-piece="[^"]*"/, '')
      .replace(i < count - 1 ? /<text[^>]*>[^<]*<\/text>/g : /$^/, ''),
  ).join('');
  return `<g class="rw-stock" ${live ? `data-rw-piece="stock:${p}"` : ''}>${pieces}<text x="${x}" y="${y + 26}" text-anchor="middle" class="rw-caption">${label}</text></g>`;
}
/** The cordeau's handle (a chalk line) at (x, y), `data-rw-handle="cordeau"`; drawn across when `at` is set. */
export const cordeauSvg = (y, live) =>
  `<g class="rw-cordeau${live ? ' is-live' : ''}" data-rw-handle="cordeau"><path d="M40 ${y}H${W - 40}" class="rw-cordeau__line"/><circle cx="40" cy="${y}" r="16"/><text x="40" y="${y - 24}" text-anchor="middle" class="rw-caption">cordeau</text></g>`;

// ─────────────────────────────── place 3: the racks (PURE) ───────────────────────────────

export const RACKS = { l: { x0: 80, x1: 420 }, r: { x0: 540, x1: 880 } };
export const ROW0 = 140;
const ROW_DY = 60;
export const ROWS_MAX = 8;
const FLOOR_Y = 640;
export const HANDLE_X = 480;
/** The y of row i (0 = top): its rail. */
export const rowY = (i) => ROW0 + i * ROW_DY;
/** The handle's knob for n rows (the last row's level), and the n its y snaps to. */
export const knobY = (n) => rowY(n - 1);
export const rowsAt = (y) => Math.max(1, Math.min(ROWS_MAX, Math.round((y - ROW0) / ROW_DY) + 1));
/**
 * A rack filled one way: `n` rows of `hooks`, `per` hung on each row, then `rest` more (> 0: on the floor; < 0: the last
 * hooks left empty). → { hung: [count per row], floor, empty, total }. PURE.
 */
export function fillOf(n, hooks, per, rest) {
  const total = memberOf(per, rest, n);
  if (rest >= 0) return { hung: Array(n).fill(per), floor: rest, empty: n * hooks - per * n, total };
  const hung = Array(n).fill(per);
  let missing = -rest;
  for (let i = n - 1; i >= 0 && missing > 0; i -= 1) {
    const take = Math.min(missing, hung[i]);
    hung[i] -= take;
    missing -= take;
  }
  return {
    hung,
    floor: 0,
    empty: n * hooks - hung.reduce((s, v) => s + v, 0),
    total: Math.max(0, total),
    short: missing,
  };
}
/** A member of a rack's equation for n: per·n + rest. */
export const memberOf = (per, rest, n) => per * n + rest;

/** A bike hung by its front wheel under the hook at (x, y). */
const hungBike = (x, y) =>
  `<g class="rw-bike"><circle cx="${x}" cy="${y + 14}" r="8"/><circle cx="${x}" cy="${y + 40}" r="8"/><path d="M${x} ${y + 14}l-6 14l6 12M${x - 6} ${y + 28}h8" /></g>`;
/** A helmet on a patère. */
const helmet = (x, y) => `<path class="rw-helmet" d="M${x - 9} ${y + 24}a9 9 0 0 1 18 0z"/>`;
/** A bike lying on the floor, side view, centred on (x, y). */
const floorBike = (x, y) =>
  `<g class="rw-bike rw-bike--floor"><circle cx="${x - 10}" cy="${y}" r="8"/><circle cx="${x + 10}" cy="${y}" r="8"/><path d="M${x - 10} ${y}l7 -10h9l4 10M${x - 3} ${y - 10}l-2 -5" /></g>`;

/**
 * A rack of `n` rows of `hooks` hooks, filled by `fill` (fillOf) — or empty. `thing`: 'bike' | 'helmet'. The count of
 * what lies on the floor is written beside it; the empty hooks are ringed.
 */
export function rackSvg(side, n, hooks, fill, { title = '', thing = 'bike', count = '' } = {}) {
  const { x0, x1 } = RACKS[side];
  const step = (x1 - x0 - 20) / hooks;
  const hx = (i) => x0 + 10 + step * (i + 0.5);
  const rows = Array.from({ length: n }, (_, r) => {
    const y = rowY(r);
    const hung = fill?.hung[r] ?? 0;
    return `<g class="rw-row" data-rw-row="${side}:${r}"><rect x="${x0}" y="${y - 6}" width="${x1 - x0}" height="8" rx="4" class="rw-rail"/>
      ${Array.from({ length: hooks }, (_, i) => {
        const on = i < hung;
        const ring = fill && !on && fill.floor === 0;
        const hook = `<path class="rw-hook${ring ? ' is-empty' : ''}" d="M${hx(i)} ${y}v8a4 4 0 0 0 8 0"/>`;
        return `${hook}${on ? (thing === 'bike' ? hungBike(hx(i) + 4, y + 6) : helmet(hx(i) + 4, y)) : ''}${ring ? `<circle class="rw-empty" cx="${hx(i) + 4}" cy="${y + 8}" r="11"/>` : ''}`;
      }).join('')}</g>`;
  }).join('');
  const floor = fill?.floor ?? 0;
  const floorShown = Math.min(floor, 9);
  const floorArt = Array.from({ length: floorShown }, (_, i) =>
    thing === 'bike' ? floorBike(x0 + 34 + i * 34, FLOOR_Y + 30) : helmet(x0 + 30 + i * 30, FLOOR_Y + 6),
  ).join('');
  return `<g class="rw-rack" data-rw-rack="${side}">
    <rect x="${x0 - 8}" y="${ROW0 - 30}" width="${x1 - x0 + 16}" height="10" rx="4" class="rw-rackbar"/>
    ${title ? `<text x="${(x0 + x1) / 2}" y="${ROW0 - 42}" text-anchor="middle" class="rw-rack__title">${title}</text>` : ''}
    ${rows}
    ${floor ? `${floorArt}<text x="${x1}" y="${FLOOR_Y + 56}" text-anchor="end" class="rw-count" data-rw-floor="${side}">${floor} par terre</text>` : ''}
    ${fill && fill.empty && fill.floor === 0 ? `<text x="${x1}" y="${FLOOR_Y + 56}" text-anchor="end" class="rw-count is-empty" data-rw-emptycount="${side}">${fill.empty} ${thing === 'bike' ? 'crochets' : 'places'} vides</text>` : ''}
    ${count ? `<text x="${(x0 + x1) / 2}" y="${FLOOR_Y - 6}" text-anchor="middle" class="rw-total" data-rw-total="${side}">${count}</text>` : ''}
  </g>`;
}
/** The handle between the racks: its rail and its knob at n rows. */
export const rowHandleSvg = (n, live) =>
  `<g class="rw-rowhandle${live ? ' is-live' : ''}"><rect x="${HANDLE_X - 6}" y="${ROW0 - 26}" width="12" height="${rowY(ROWS_MAX - 1) - ROW0 + 40}" rx="6" class="rw-rowhandle__rail"/>
    ${Array.from({ length: ROWS_MAX }, (_, i) => `<path d="M${HANDLE_X - 14} ${rowY(i)}h28" class="rw-rowhandle__notch"/>`).join('')}
    <g data-rw-handle="rows" transform="translate(${HANDLE_X} ${knobY(n)})"><circle r="24" class="rw-rowhandle__hit"/><rect x="-26" y="-18" width="52" height="36" rx="12" class="rw-rowhandle__knob"/><text y="7" text-anchor="middle">${n}</text></g>
  </g>`;
