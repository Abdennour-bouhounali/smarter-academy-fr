/**
 * « La pesée des cartables » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): a collège's hall, a library, an office; dark ink and the brand blue for Zéro, the people and
 * what he handles. One viewBox for every place: W × H (kit2d's scene box).
 * ONE BAG IS ONE CELL: a token of the scale, a square of the paper strip, a magnet of the office board. A cell is as
 * wide as 1 kg of the axis and as high as 1 bag, so every board is kit2d's orthonormal graph and a column of cells IS
 * a bar. A mass is written in TENTHS of a kilogram (63 is 6,3 kg); an axis is `{ start, step, count }`: `count`
 * classes [start + i·step ; start + (i + 1)·step[, the left bound in, the right one out.
 *   place A  each bag weighed gives a token he carries above its column (a mass on a bound opens a column);
 *   place B  a strip of masses in order is cut where the class changes and each piece stands up as a bar; a raw sheet
 *            is sorted class by class — every mass in one bar and one only;
 *   place C  a frame takes whole bars (a group's count), then 25 magnets copied four times fill 100 cells (its
 *            frequency).
 */
import { graph } from '../kit2d/graph';
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

export const sumOf = (list) => list.reduce((s, v) => s + v, 0);
/** The bounds of the classes: count + 1 numbers. */
export const boundsOf = (A) => Array.from({ length: A.count + 1 }, (_, i) => A.start + i * A.step);
/** The left bound of class i. */
export const loOf = (A, i) => A.start + i * A.step;
/** The class of a mass (tenths): the left bound belongs to it, the right one does not. */
export const classOf = (A, v) => Math.floor((v - 10 * A.start) / (10 * A.step));
/** The counts of a list of masses, class by class (a mass outside the axis is in no class). */
export function countsOf(A, values) {
  const counts = Array(A.count).fill(0);
  for (const v of values) {
    const k = classOf(A, v);
    if (k >= 0 && k < A.count) counts[k] += 1;
  }
  return counts;
}
/** The count of the classes lo … hi (indexes). */
export const groupOf = (counts, lo, hi) => sumOf(counts.slice(lo, hi + 1));
/** The count of the masses of [a ; b[ (bounds of the axis, in kg). */
export const countIn = (A, counts, a, b) => groupOf(counts, (a - A.start) / A.step, (b - A.start) / A.step - 1);
/** A group's share in percent (11 of 25 → 44). */
export const percentOf = (n, total) => (100 * n) / total;
/** A mass as it is SAID (60 → « 6 », 63 → « 6,3 ») and as a label PRINTS it (60 → « 6,0 »). */
export const kg = (t) => fr(t / 10, 1);
export const kg1 = (t) => (t / 10).toFixed(1).replace('.', ',');
/** Why a mass is not of class i — 'pile': it is the bound that closes it; 'low'; 'high' — or null when it is. */
export function misfit(A, v, i) {
  const k = classOf(A, v);
  if (k === i) return null;
  if (v === 10 * loOf(A, i + 1)) return 'pile';
  return k < i ? 'low' : 'high';
}
/** The first mass of a piece that is not of its first square's class, or null: a piece that holds two classes. */
export function strangerOf(A, piece) {
  const k = classOf(A, piece[0]);
  return piece.find((v) => classOf(A, v) !== k) ?? null;
}
/** The counts of someone who counts a mass ON a bound in BOTH classes it touches (Hugo's sheet). */
export function doubleCount(A, values) {
  const counts = countsOf(A, values);
  for (const v of values) {
    const k = classOf(A, v);
    if (v === 10 * loOf(A, k) && k > 0 && k < A.count) counts[k - 1] += 1;
  }
  return counts;
}
/**
 * His frame [a ; b[ against the group asked (bounds in kg): null when it IS the group; else the mass that tells them
 * apart — 'out': a bag of the group left outside his frame; 'inside': a bag his frame takes that is not of the group.
 */
export function frameVerdict(his, group) {
  if (his.a > group.a) return { kind: 'out', m: group.a };
  if (his.b < group.b) return { kind: 'out', m: Math.max(his.b, group.a) };
  if (his.a < group.a) return { kind: 'inside', m: his.a };
  if (his.b > group.b) return { kind: 'inside', m: group.b };
  return null;
}
/** What a division typed on the calculator says about a group of `n` among `total` — 'ok' or the name of its flaw. */
export function divisionOf(a, b, n, total) {
  if (a === null || b === null || b === 0) return 'empty';
  if (a === n && b === total) return 'ok';
  if (a > b) return 'over';
  if (b === 100) return 'hundred';
  return 'other';
}

// ─────────────────────────────── the boards ───────────────────────────────

/** THE BOARD: kit2d's orthonormal graph — 1 kg across is 1 bag up. → G (`G.px`, `G.py`, `G.unit`, `G.gx`, `G.gy`). */
export const boardOf = ({ gx, gy, unit, xMax = 9, yMax = 8, id = '' }) =>
  graph({ gx, gy, unit, xMax, yMax, step: 1, xLabel: 'masse (kg)', yLabel: 'cartables', id, prefix: 'k2' });
/** Where each place's board stands. */
export const BOARD = {
  pesee: { gx: 430, gy: 570, unit: 50, id: 'pe' },
  tilleuls: { gx: 520, gy: 650, unit: 40, xMax: 8, id: 'ti' },
  departement: { gx: 440, gy: 640, unit: 50, id: 'de' },
};
/** The centre of the j-th cell (from 0, bottom) of the column that opens at `lo` kg. */
export const cellAt = (G, lo, j) => [G.px(lo) + G.unit / 2, G.py(j) - G.unit / 2];
/**
 * A CELL — one bag: a square of side `u` centred on (cx, cy). `label`: its mass; `cls`: its look (`is-grey` a try,
 * `is-blue` a heavy bag, `is-paper` a square of the strip…); `piece`: it answers the hand under that id.
 */
export const cellSvg = (cx, cy, u, { label = '', cls = '', piece = '' } = {}) =>
  `<g class="sb-cell ${cls}"${piece ? ` data-sb-piece="${piece}"` : ''}><rect x="${cx - u / 2}" y="${cy - u / 2}" width="${u}" height="${u}" rx="${Math.round(u / 7)}"/>${
    label
      ? `<text x="${cx}" y="${cy + 5}" text-anchor="middle" style="font-size:${u >= 46 ? 16 : 14}px">${label}</text>`
      : ''
  }</g>`;
/** The bars of a board: `cols[i]` — the cells of class i from the bottom, a list of `{ label?, cls? }` or a count. */
export function barsSvg(G, A, cols, cls = '') {
  return cols
    .map((col, i) => {
      const list = typeof col === 'number' ? Array.from({ length: col }, () => ({})) : col;
      return list
        .map((c, j) => {
          const [cx, cy] = cellAt(G, loOf(A, i), j);
          return cellSvg(cx, cy, G.unit, { label: c.label ?? '', cls: `${cls} ${c.cls ?? ''}`.trim() });
        })
        .join('');
    })
    .join('');
}
/** The light on the columns of [lo ; hi[ (the class or the group a question is about). */
export const litSvg = (G, lo, hi = lo + 1) =>
  `<rect class="sb-lit" data-sb-lit="${lo}" x="${G.px(lo)}" y="${G.gy - G.h}" width="${G.px(hi) - G.px(lo)}" height="${G.h}"/>`;
/** The DASHED LID at height h over the column that opens at `lo`: the height he announces, drawn where he sets it. */
export const lidSvg = (G, lo, h, cls = '') =>
  `<g class="sb-lid ${cls}" data-sb-lid="${h}"><path d="M${G.px(lo) - 10} ${G.py(h)}H${G.px(lo + 1) + 10}"/><circle cx="${G.px(lo + 1) + 10}" cy="${G.py(h)}" r="10" data-sb-handle="lid"/></g>`;
/** The height a pointer at `y` gives the lid: a whole number of cells, from 0 to the board's top. */
export const lidAt = (G, y) => Math.max(0, Math.min(G.yMax, Math.round((G.gy - y) / G.unit)));
/** A hit zone over each column (a click drops the token there), from above the board to the axis. */
export const colsSvg = (G, A) =>
  boundsOf(A)
    .slice(0, -1)
    .map(
      (lo, i) =>
        `<rect class="sb-col" data-sb-col="${i}" x="${G.px(lo)}" y="${G.gy - G.h - 90}" width="${G.unit}" height="${G.h + 90}"/>`,
    )
    .join('');
/** Where a carried cell may be dropped: slots all the way up each column (`col`: its class). */
export const colSlots = (G, A) =>
  boundsOf(A)
    .slice(0, -1)
    .flatMap((lo, i) => [0.5, 2, 3.5, 5, 6.5, 8, 9.4].map((j) => ({ c: [G.px(lo) + G.unit / 2, G.py(j)], col: i })));
/** The column a point of the scene is over (its class), or null. */
export function colAt(G, A, [x, y]) {
  if (y > G.gy || y < G.gy - G.h - 90) return null;
  const i = Math.floor((x - G.px(A.start)) / (G.unit * A.step));
  return i >= 0 && i < A.count ? i : null;
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro on foot, feet on (x, y), 150 px at scale 1: a delegate's badge on his body, his schoolbag on his back. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-sb-zero><g class="sb-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="-8" y="58" width="22" height="42" rx="9" fill="#f4a259" stroke="${INK}" stroke-width="3"/>
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M12 62q6 14 2 34" fill="none" stroke="#f4a259" stroke-width="5" stroke-linecap="round"/>
      <rect x="27" y="68" width="18" height="13" rx="3" fill="#3b6cf6"/><path d="M31 75h10" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** A person of the story, feet on (x, y); the name ABOVE the head; `top`: the colour of the sweater. */
const personSvg = (
  x,
  y,
  { name = '', top = '#8fb4f2', hair = '#4a2f22', skin = '#e7b48f', s = 0.8, key = name } = {},
) =>
  `<g transform="translate(${x} ${y})" data-sb-person="${key}"><g transform="scale(${s})">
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
    ${name ? `<text x="0" y="${Math.round(-172 * s - 6)}" text-anchor="middle" class="sb-name">${name}</text>` : ''}
  </g>`;

/** The people's look, by name: the same person keeps the same sweater in every place. */
const LOOK = {
  Maëlle: { top: '#f6c6a8', hair: '#2f2420' },
  Aya: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672' },
  Nolan: { top: '#f3df9c', hair: '#8a5a2b' },
  'Mme Perrin': { top: '#c9d6f5', hair: '#6b6f7d' },
  Hugo: { top: '#f4a259', hair: '#6b4426' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.8) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── the decors (PALE) ───────────────────────────────

/** A schoolbag of the decor, pale, hanging from (x, y). */
const pegBag = (x, y, fill) =>
  `<path d="M${x - 9} ${y + 6}q9 -16 18 0" fill="none" stroke="#cfd6e8" stroke-width="4"/><rect x="${x - 17}" y="${y + 4}" width="34" height="40" rx="9" fill="${fill}"/><rect x="${x - 11}" y="${y + 22}" width="22" height="14" rx="4" fill="#ffffff"/>`;

/** The hall of the collège: a pale wall with a row of pegs and bags, a notice board, a pale tiled floor. */
export const hallSvg = () => `<rect width="${W}" height="${H}" fill="#f4f1ea"/>
  <rect width="${W}" height="560" fill="#eef2f8"/>
  <path d="M0 560h${W}" stroke="#e0dccf" stroke-width="3"/>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 190 - 40} ${H}l120 -152" stroke="#ece8dd" stroke-width="2"/>`).join('')}
  <rect x="30" y="52" width="330" height="10" rx="5" fill="#dfe5f0"/>
  ${[0, 1, 2, 3, 4].map((i) => pegBag(66 + i * 64, 58, ['#f6e3d2', '#dcebdd', '#e3ddf2', '#f5ecc6', '#d9e7f7'][i])).join('')}
  <rect x="36" y="150" width="320" height="110" rx="10" fill="#fbf7ea"/>
  <rect x="36" y="150" width="320" height="26" rx="10" fill="#e6ecf8"/>
  <rect x="56" y="192" width="120" height="8" rx="4" fill="#e3e8f3"/><rect x="56" y="212" width="170" height="8" rx="4" fill="#e3e8f3"/><rect x="56" y="232" width="90" height="8" rx="4" fill="#e3e8f3"/>`;

/** The library of the collège des Tilleuls: pale shelves of books, a pale carpet. */
export const cdiSvg = () => `<rect width="${W}" height="${H}" fill="#f1f3ee"/>
  <rect width="${W}" height="560" fill="#f2f0f7"/>
  <path d="M0 560h${W}" stroke="#dfe2d6" stroke-width="3"/>
  ${[0, 1, 2]
    .map(
      (r) =>
        `<rect x="20" y="${396 + r * 54}" width="450" height="8" rx="3" fill="#e3dccb"/>${Array.from(
          { length: 16 },
          (_, i) =>
            `<rect x="${30 + i * 27}" y="${356 + r * 54 + (i % 3) * 4}" width="19" height="${40 - (i % 3) * 4}" rx="3" fill="${['#e7ddf3', '#dcebdd', '#f5e7cf', '#d9e7f7'][(i + r) % 4]}"/>`,
        ).join('')}`,
    )
    .join('')}
  <rect x="20" y="348" width="8" height="212" fill="#e3dccb"/><rect x="462" y="348" width="8" height="212" fill="#e3dccb"/>
  <ellipse cx="250" cy="668" rx="250" ry="36" fill="#e9eef6"/>`;

/** Mme Perrin's office at the Département: a pale wall, a window, a filing cabinet, a plant, a pale floor. */
export const officeSvg = () => `<rect width="${W}" height="${H}" fill="#f3f1ec"/>
  <rect width="${W}" height="580" fill="#f1f4f9"/>
  <path d="M0 580h${W}" stroke="#e1ddd2" stroke-width="3"/>
  <rect x="40" y="50" width="200" height="110" rx="8" fill="#e2edfb"/><path d="M140 50v110M40 105h200" stroke="#f1f4f9" stroke-width="6"/>
  <rect x="300" y="360" width="96" height="220" rx="8" fill="#e6e9f1"/>
  ${[0, 1, 2].map((i) => `<rect x="310" y="${370 + i * 68}" width="76" height="58" rx="5" fill="#f1f4f9"/><rect x="334" y="${392 + i * 68}" width="28" height="7" rx="3" fill="#d9deea"/>`).join('')}
  <rect x="28" y="520" width="44" height="60" rx="8" fill="#ead9c8"/>
  <path d="M50 520q-34 -60 -8 -108q10 50 8 108zM50 520q30 -44 14 -92q-16 40 -14 92z" fill="#cfe6d2"/>`;

// ─────────────────────────────── place A: the scale ───────────────────────────────

/** Where the token of the bag being weighed waits (its centre). */
export const TOKEN_HOME = [250, 330];
/**
 * Maëlle's SLIDING-WEIGHT SCALE: its beam lies under the axis of masses, on the SAME scale — the brass weight stops
 * under the bag's mass (`at`, tenths; null: at rest on 0). `bag`: a bag hangs from the arm; `screen`: what the
 * scale's screen prints. A mass on a bound stops exactly under a line of the board.
 */
export function scaleSvg(G, { at = null, bag = false, screen = '' } = {}) {
  const y = G.gy + 72; // under the axis' numbers and its label, which the weight must not cover
  const arm = G.gx - 86;
  return `<g class="sb-scale" data-sb-scale="${at ?? ''}">
    <rect x="${arm}" y="${y}" width="${G.px(G.xMax) - arm + 12}" height="10" rx="5" class="sb-scale__beam"/>
    ${Array.from({ length: G.xMax + 1 }, (_, k) => `<path d="M${G.px(k)} ${y}v10" class="sb-scale__tick"/>`).join('')}
    <path d="M${G.gx - 30} ${y + 10}v46M${G.gx - 52} ${y + 56}h44" class="sb-scale__foot"/>
    <g class="sb-scale__weight" style="transform:translateX(${G.px((at ?? 0) / 10) - G.gx}px)"><path d="M${G.gx} ${y - 8}l-8 -10h16z"/><rect x="${G.gx - 13}" y="${y - 8}" width="26" height="26" rx="6"/></g>
    ${
      bag
        ? `<path d="M${arm + 8} ${y + 10}v8" class="sb-scale__string"/><g class="sb-bag"><path d="M${arm - 2} ${y + 22}q10 -16 20 0"/><rect x="${arm - 13}" y="${y + 18}" width="42" height="40" rx="10"/><rect x="${arm - 5}" y="${y + 36}" width="26" height="14" rx="4" class="sb-bag__pocket"/></g>`
        : ''
    }
    ${screen ? `<g class="sb-screen"><rect x="${TOKEN_HOME[0] - 62}" y="${TOKEN_HOME[1] + 58}" width="124" height="40" rx="10"/><text x="${TOKEN_HOME[0]}" y="${TOKEN_HOME[1] + 85}" text-anchor="middle">${screen}</text></g>` : ''}
    <rect x="${TOKEN_HOME[0] - 44}" y="${TOKEN_HOME[1] + 28}" width="88" height="10" rx="5" class="sb-tray"/>
  </g>`;
}
/** A dashed guide from the scale's weight up through the board: where a mass on a bound stands. */
export const guideSvg = (G, t) =>
  `<path class="sb-guide" data-sb-guide="${t}" d="M${G.px(t / 10)} ${G.gy + 56}V${G.gy - G.h - 30}"/>`;

// ─────────────────────────────── place B: the strip, the sheet, the bands ───────────────────────────────

/** The paper strip: its first square's left edge, its top, the side of a square. */
export const STRIP = { x: 120, y: 150, u: 40 };
/** The centre of the k-th square of the strip. */
export const stripAt = (k) => [STRIP.x + STRIP.u * (k + 0.5), STRIP.y + STRIP.u / 2];
/** The x of the gap before square k (where scissors cut). */
const gapX = (k) => STRIP.x + STRIP.u * k;
/**
 * The strip from square `from`: the squares before `cut` are the LOOSE piece (lifted; it answers the hand as `cut`);
 * `live`: the gaps between the other squares are marked — he cuts by a click between two squares.
 */
export function stripSvg(masses, from, cut = null, { live = false } = {}) {
  const sq = (k, loose) => {
    const [cx, cy] = stripAt(k);
    return cellSvg(cx, cy - (loose ? 16 : 0), STRIP.u, {
      label: kg1(masses[k]),
      cls: `is-paper${loose ? ' is-loose' : ''}`,
    });
  };
  const end = cut ?? from;
  let out = '';
  if (end > from) {
    out += `<g data-sb-piece="cut" class="sb-loose">`;
    for (let k = from; k < end; k++) out += sq(k, true);
    out += '</g>';
  }
  for (let k = end; k < masses.length; k++) out += sq(k, false);
  if (live)
    for (let k = end + 1; k < masses.length; k++)
      out += `<g class="sb-gap" data-sb-gap="${k}"><rect x="${gapX(k) - 10}" y="${STRIP.y - 20}" width="20" height="${STRIP.u + 40}"/><path d="M${gapX(k)} ${STRIP.y - 14}v${STRIP.u + 28}"/></g>`;
  return out;
}
/** A piece in the hand: its squares side by side, centred on (x, y). */
export const pieceSvg = (x, y, masses) =>
  `<g class="sb-loose">${masses
    .map((m, i) =>
      cellSvg(x + (i - (masses.length - 1) / 2) * STRIP.u, y, STRIP.u, { label: kg1(m), cls: 'is-paper is-loose' }),
    )
    .join('')}</g>`;
/** A raw sheet of labels in rows of `per`. `gone`: the labels peeled off; `ticked`: his own marks. */
const SHEET = { x: 120, y: 96, dx: 62, dy: 54 };
const labelAt = (i, per) => [SHEET.x + 40 + (i % per) * SHEET.dx, SHEET.y + 40 + Math.floor(i / per) * SHEET.dy];
export function sheetSvg(masses, { per = 6, gone = [], ticked = [], live = false, title = '' } = {}) {
  const rows = Math.ceil(masses.length / per);
  let out = `<g class="sb-sheet"><rect x="${SHEET.x}" y="${SHEET.y}" width="${per * SHEET.dx + 20}" height="${rows * SHEET.dy + 26}" rx="10"/>`;
  if (title) out += `<text x="${SHEET.x + 14}" y="${SHEET.y - 10}" class="sb-caption">${title}</text>`;
  masses.forEach((m, i) => {
    const [cx, cy] = labelAt(i, per);
    const off = gone.includes(i);
    const tick = ticked.includes(i);
    out += `<g class="sb-label${off ? ' is-gone' : ''}${tick ? ' is-ticked' : ''}"${live && !off ? ` data-sb-label="${i}"` : ''}><rect x="${cx - 26}" y="${cy - 19}" width="52" height="38" rx="8"/><text x="${cx}" y="${cy + 6}" text-anchor="middle">${kg1(m)}</text>${tick ? `<path d="M${cx + 6} ${cy - 22}l6 7l12 -14" class="sb-tick"/>` : ''}</g>`;
  });
  return `${out}</g>`;
}
/** Bars laid end to end as ONE band of cells: `parts` — the cells of each bar; an outline of `total` cells when given. */
const BAND = { x: 40, u: 32 };
export function bandSvg(y, parts, { total = null, name = '', mine = -1 } = {}) {
  let k = 0;
  let out = '';
  parts.forEach((n, p) => {
    for (let j = 0; j < n; j++, k++)
      out += `<rect x="${BAND.x + k * BAND.u}" y="${y}" width="${BAND.u}" height="${BAND.u}" rx="5" class="sb-band__cell is-${p === mine ? 'mine' : p % 2 ? 'odd' : 'even'}${total !== null && k >= total ? ' is-over' : ''}"/>`;
  });
  if (total !== null)
    out += `<rect x="${BAND.x - 4}" y="${y - 4}" width="${total * BAND.u + 8}" height="${BAND.u + 8}" rx="8" class="sb-band__outline"/>`;
  if (name)
    out += `<text x="${BAND.x + Math.max(k, total ?? 0) * BAND.u + 14}" y="${y + 21}" class="sb-caption">${name}</text>`;
  return `<g class="sb-band" data-sb-band="${k}">${out}</g>`;
}
/** The grip on the poster's right edge (he pulls it to open a class): its centre at rest, and once pulled. */
export const edgeAt = (G) => [G.px(G.xMax) + 26, G.gy - G.h / 2];
export const edgeSvg = (x, y) =>
  `<g class="sb-edge" data-sb-piece="edge"><rect x="${x - 12}" y="${y - 44}" width="24" height="88" rx="11"/><path d="M${x - 3} ${y - 10}l7 10l-7 10"/></g>`;
/** A bar torn off a poster: the column that opens at `lo`, ragged, a question mark. */
export const tornSvg = (G, lo) =>
  `<g class="sb-torn"><path d="M${G.px(lo)} ${G.gy}V${G.py(2)}l10 -12l8 14l9 -16l8 12l${G.unit - 35} -8V${G.gy}z"/><text x="${G.px(lo) + G.unit / 2}" y="${G.gy - 26}" text-anchor="middle">?</text></g>`;

// ─────────────────────────────── place C: the frame, the square, the plateau ───────────────────────────────

/** The rail the frame's two handles slide on. */
export const RAIL_Y = 190;
/** The bound (kg) a pointer at `x` gives a handle: a whole bound of the axis. */
export const boundAt = (G, A, x) =>
  Math.max(A.start, Math.min(A.start + A.count * A.step, Math.round((x - G.gx) / G.unit)));
/**
 * The FRAME over the bars of [a ; b[, its two handles on the rail (`live`: they answer the hand). `half`: the x where
 * the right handle is shown trying a bound inside a class (it springs back).
 */
export const frameSvg = (G, A, a, b, { live = false, half = null } = {}) => {
  const xb = half ?? G.px(b);
  return `<g class="sb-frame${live ? ' is-live' : ''}${half === null ? '' : ' is-half'}" data-sb-frame="${a}-${b}">
    <path d="M${G.px(A.start) - 16} ${RAIL_Y}H${G.px(A.start + A.count * A.step) + 16}" class="sb-rail"/>
    <rect x="${G.px(a)}" y="${RAIL_Y}" width="${xb - G.px(a)}" height="${G.gy - RAIL_Y}" rx="6" class="sb-frame__box"/>
    <circle cx="${G.px(a)}" cy="${RAIL_Y}" r="15" class="sb-frame__handle" data-sb-handle="a"/>
    <circle cx="${xb}" cy="${RAIL_Y}" r="15" class="sb-frame__handle" data-sb-handle="b"/>
    <text x="${G.px(a)}" y="${RAIL_Y - 24}" text-anchor="middle" class="sb-frame__num">${a}</text>
    <text x="${xb}" y="${RAIL_Y - 24}" text-anchor="middle" class="sb-frame__num">${half === null ? b : ''}</text>
  </g>`;
};
/** The square of magnets, the block of the other collège, the plateau of 100 cells: one cell is `M` px. */
export const M = 30;
export const BLOCK = { x: 130, y: 300 };
export const PLATEAU = { x: 520, y: 250 };
/** `n` magnets in rows of `per`, the first `blue` ones blue (the group), its top-left on (x, y). */
export function magnetsSvg(x, y, n, per, blue, { piece = '', cls = '' } = {}) {
  let out = '';
  for (let k = 0; k < n; k++)
    out += `<rect x="${x + (k % per) * M + 2}" y="${y + Math.floor(k / per) * M + 2}" width="${M - 4}" height="${M - 4}" rx="6" class="sb-magnet${k < blue ? ' is-blue' : ''}"/>`;
  return `<g class="sb-magnets ${cls}"${piece ? ` data-sb-piece="${piece}"` : ''}><rect x="${x - 5}" y="${y - 5}" width="${per * M + 10}" height="${Math.ceil(n / per) * M + 10}" rx="9" class="sb-magnets__back"/>${out}</g>`;
}
/** The centre of a block of `n` magnets in rows of `per` whose top-left is (x, y). */
export const blockCentre = (x, y, n, per) => [x + (per * M) / 2, y + (Math.ceil(n / per) * M) / 2];
/** Where the k-th copy lies on the plateau, in cells [col, row]: a 5 × 5 square in quadrants, a block of 10 stacked. */
export const copySpot = (k, n, per) => (per === 5 ? [5 * (k % 2), 5 * Math.floor(k / 2)] : [0, Math.ceil(n / per) * k]);
/**
 * The plateau of 10 × 10 cells with `copies` copies of the block laid on it (a copy may stick out below); `tint`: its
 * first cells already blue (a share given in percent, with no block yet).
 */
export function plateauSvg(copies, n, per, blue, tint = 0) {
  let out = `<g class="sb-plateau" data-sb-plateau="${copies}"><rect x="${PLATEAU.x - 6}" y="${PLATEAU.y - 6}" width="${10 * M + 12}" height="${10 * M + 12}" rx="10" class="sb-plateau__back"/>`;
  for (let k = 0; k < 100; k++)
    out += `<rect x="${PLATEAU.x + (k % 10) * M + 1}" y="${PLATEAU.y + Math.floor(k / 10) * M + 1}" width="${M - 2}" height="${M - 2}" rx="5" class="sb-plateau__cell${k < tint ? ' is-blue' : ''}"/>`;
  for (let c = 0; c < copies; c++) {
    const [col, row] = copySpot(c, n, per);
    out += magnetsSvg(PLATEAU.x + col * M, PLATEAU.y + row * M, n, per, blue, {
      cls: row + Math.ceil(n / per) > 10 ? 'is-over' : 'is-copy',
    });
  }
  return `${out}<text x="${PLATEAU.x + 5 * M}" y="${PLATEAU.y - 16}" text-anchor="middle" class="sb-caption">le plateau de 100 cases</text></g>`;
}
/** The gauge of a share by eye: a bar of 100, his mark (`his`, percent) and — once judged — the true share. */
export const gaugeSvg = (his, real = null) => {
  const [x, y, w] = [60, 236, 300];
  return `<g class="sb-gauge" data-sb-gauge="${his}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="13" class="sb-gauge__back"/>
    ${real === null ? '' : `<rect x="${x}" y="${y}" width="${(w * real) / 100}" height="26" rx="13" class="sb-gauge__real"/>`}
    <path d="M${x + (w * his) / 100} ${y - 10}v46" class="sb-gauge__his"/>
    <text x="${x}" y="${y + 52}" class="sb-caption">0 %</text><text x="${x + w}" y="${y + 52}" text-anchor="end" class="sb-caption">100 %</text></g>`;
};
