/**
 * « La nouvelle sonnerie » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2); dark ink for text, the brand blue for the instruments and the tables; the seven notes keep seven
 * soft colours and ALWAYS their names (nothing rests on hearing alone). One viewBox for every place: W × H (kit2d's
 * scene box). Design: docs/reports/DESIGN_2D_PROBABILITE_DEUX_EPREUVES.md.
 *   le carillon         the music room: a rack of low wooden bars, a frame of small high bells, a cork board whose rows
 *                       are the bars (1re note) and whose columns are the bells (2e note), SQUARE cells of 56 px;
 *   le menuet aux dés   the « salle polyvalente »: the piano, the dice tray and its cup, eleven music stands numbered 2
 *                       to 12, the great score on an easel — 6 × 6 cells of 64 px, rows « dé rouge » 1 to 6 downwards,
 *                       columns « dé bleu » 1 to 6 rightwards (so equal sums lie on anti-diagonals);
 *   la loge             the bell's cabinet: one wheel of equal parts (low notes first), a pegboard n × n, two films and
 *                       a grey felt hung from the grid's top-left corner.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const RED = '#c2334f';

// ─────────────────────────────── the notes (PURE) ───────────────────────────────

/** The low notes, on the wooden bars (do3 to sol3), and the high ones, on the hand bells (ré5 to do6). */
export const BARS = ['do', 'ré', 'mi', 'fa', 'sol'];
export const BELLS = ['ré', 'mi', 'fa', 'sol', 'la', 'si', 'do aigu'];
/** A note's pitch in semitones from do3: a bar's in octave 3, a bell's in octave 5 (do aigu: do6). */
const STEP = { do: 0, ré: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11, 'do aigu': 12 };
export const pitchOf = (name, inst = 'bar') => STEP[name] + (inst === 'bell' ? 24 : 0);
/** The loge's machine: its low notes are bars, its high ones (la, si, do aigu) bells. */
const HIGH = ['la', 'si', 'do aigu'];
export const instOf = (name) => (HIGH.includes(name) ? 'bell' : 'bar');
/** A note's frequency (Hz), from its pitch. */
export const freqOf = (pitch) => Math.round(130.81 * 2 ** (pitch / 12) * 100) / 100;
/** What a chime does: ↗ up, ↘ down, → the same note again. PURE. */
export const arrowOf = (p1, p2) => (p2 > p1 ? '↗' : p2 < p1 ? '↘' : '→');
/** The note's own soft colour (do aigu wears do's). */
const NOTE_COLOR = {
  do: '#f7b9b9',
  ré: '#f9d3a5',
  mi: '#f6e79c',
  fa: '#bfe6b4',
  sol: '#ade0e6',
  la: '#b9c7f7',
  si: '#dcc0f2',
  'do aigu': '#f7b9b9',
};
export const colorOf = (name) => NOTE_COLOR[name] ?? '#e3e8f3';

// ─────────────────────────────── the maths (PURE) ───────────────────────────────

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** p/q written irreducible: [p', q']. */
export const simplest = (p, q) => [p / gcd(p, q), q / gcd(p, q)];
/** Two fractions are equal (p/q = r/s), by the cross product. */
export const sameFraction = (p, q, r, s) => q !== 0 && s !== 0 && p * s === r * q;
/** The number of outcomes of two épreuves: one row per outcome of the first, one column per outcome of the second. */
export const cellsOf = (rows, cols) => rows * cols;
/** The cells (r ; c) of a table of dice of `n` and `m` faces (1 to n down, 1 to m across) that pass `test`. */
export const cellsWhere = (n, m, test) => {
  const out = [];
  for (let r = 1; r <= n; r += 1) for (let c = 1; c <= m; c += 1) if (test(r, c)) out.push([r, c]);
  return out;
};
/** How many cells of two dice of `n` and `m` faces give the sum s. */
export const sumCount = (s, n = 6, m = n) => cellsWhere(n, m, (r, c) => r + c === s).length;
/** A wheel of `n` equal parts, its last `k` high, spun twice: the cells with NO high note, and with at least one. */
export const noneOf = (n, k) => (n - k) * (n - k);
export const leastOf = (n, k) => n * n - noneOf(n, k);
/** … with EXACTLY one high note (one of the two spins, not both). */
export const exactlyOf = (n, k) => 2 * k * (n - k);

// ─────────────────────────────── the geometry of a table (PURE) ───────────────────────────────

/** A table on the wall: its first cell's corner (gx, gy), its SQUARE cells (`cell` px, the same across and down). */
export const cellCentre = (T, r, c) => [T.gx + T.cell * (c + 0.5), T.gy + T.cell * (r + 0.5)];
/**
 * THE BRUSH'S HIT RULE: a cell is painted when the stroke passes within 0,35 of a cell of its CENTRE — never when it only
 * crosses its edge or a corner (a stroke along a diagonal passes through the corners shared with the neighbours). The
 * stroke is read every 4 px between its points. → the cells hit, [r, c] from 0, in the order the stroke met them.
 */
export function brushHits(T, points, n, m, reach = 0.35) {
  const R = reach * T.cell;
  const seen = new Map();
  const visit = ([x, y]) => {
    for (let r = 0; r < n; r += 1)
      for (let c = 0; c < m; c += 1) {
        const [cx, cy] = cellCentre(T, r, c);
        if (Math.hypot(x - cx, y - cy) <= R && !seen.has(`${r}-${c}`)) seen.set(`${r}-${c}`, [r, c]);
      }
  };
  points.forEach((p, i) => {
    if (!i) return visit(p);
    const q = points[i - 1];
    const len = Math.hypot(p[0] - q[0], p[1] - q[1]);
    const steps = Math.max(1, Math.ceil(len / 4));
    for (let s = 1; s <= steps; s += 1) visit([q[0] + ((p[0] - q[0]) * s) / steps, q[1] + ((p[1] - q[1]) * s) / steps]);
  });
  return [...seen.values()];
}
/** The felt's size for its free corner at a point: whole cells across and down (a half cell rounds), 0 to n. */
export const feltAt = (T, [x, y], n) => [
  Math.max(0, Math.min(n, Math.round((y - T.gy) / T.cell))),
  Math.max(0, Math.min(n, Math.round((x - T.gx) / T.cell))),
];

// ─────────────────────────────── small pieces ───────────────────────────────

const txt = (x, y, s, { cls = 'cr-t', anchor = 'middle', size = null } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}"${size ? ` font-size="${size}"` : ''}>${s}</text>`;
/** A note's coloured dot with its name. */
const noteDot = (x, y, name, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${colorOf(name)}" stroke="${INK}" stroke-width="1.5"/>`;

/** A chime written in a cell: its two names and its arrow (↗ ↘ →), in two lines; `played` the card's paper. */
export function chimeSvg(x, y, s, a, b, arrow, { cls = '' } = {}) {
  const k = s / 56;
  return `<g class="cr-chime ${cls}">
    <rect x="${x + 3}" y="${y + 3}" width="${s - 6}" height="${s - 6}" rx="${6 * k}" class="cr-chime__card"/>
    ${noteDot(x + 12 * k, y + 13 * k, a, 6 * k)}${noteDot(x + s - 12 * k, y + 13 * k, b, 6 * k)}
    ${txt(x + s / 2, y + 18 * k, arrow, { cls: 'cr-arrow' })}
    ${txt(x + s / 2, y + 34 * k, a, { cls: 'cr-cellname' })}${txt(x + s / 2, y + 49 * k, b, { cls: 'cr-cellname' })}
  </g>`;
}

/**
 * A TABLE ON THE WALL: the frame (`kind`: 'cork' | 'easel' | 'peg'), the edges' titles, the labels of its rows (left)
 * and of its columns (top), the cells (`cell(r, c, x, y, s)` → svg) each in its own target `data-cr-cell="r-c"` (a tap
 * names its cell by its node: the resume tape replays a click without coordinates). `rows` / `cols`: label strings
 * ('' for a blank label), or null for a free slot.
 */
export function tableSvg(
  T,
  { rows, cols, cell = () => '', rowTitle = '', colTitle = '', frame = null, kind = 'cork' },
) {
  const s = T.cell;
  let out = '';
  if (frame)
    out += `<rect x="${frame.x}" y="${frame.y}" width="${frame.w}" height="${frame.h}" rx="10" class="cr-frame cr-frame--${kind}"/>`;
  if (colTitle) out += txt(T.gx + (cols.length * s) / 2, T.gy - 30, colTitle, { cls: 'cr-edge' });
  if (rowTitle)
    out += `<text class="cr-edge cr-edge--side" text-anchor="middle" x="${T.gx - 58}" y="${T.gy + (rows.length * s) / 2}">${rowTitle}</text>`;
  rows.forEach((l, r) => {
    if (l === null) return;
    const [, cy] = cellCentre(T, r, 0);
    out += `<rect x="${T.gx - 44}" y="${cy - s / 2 + 4}" width="40" height="${s - 8}" rx="6" class="cr-label cr-label--row"/>`;
    if (l) out += `${noteDot(T.gx - 36, cy - 8, l, 5)}${txt(T.gx - 24, cy + 12, l, { cls: 'cr-labeltext' })}`;
  });
  cols.forEach((l, c) => {
    if (l === null) return;
    const [cx] = cellCentre(T, 0, c);
    out += `<rect x="${cx - s / 2 + 3}" y="${T.gy - 24}" width="${s - 6}" height="22" rx="6" class="cr-label cr-label--col"/>`;
    if (l) out += txt(cx, T.gy - 8, l, { cls: 'cr-labeltext' });
  });
  rows.forEach((l, r) =>
    cols.forEach((m, c) => {
      if (l === null || m === null) return;
      const x = T.gx + c * s;
      const y = T.gy + r * s;
      out += `<g data-cr-cell="${r}-${c}"><rect x="${x}" y="${y}" width="${s}" height="${s}" class="cr-cell"/>${cell(r, c, x, y, s)}</g>`;
    }),
  );
  return out;
}

// ─────────────────────────────── the people ───────────────────────────────

/** Zéro on foot, indoors, feet on (x, y), about 170 px tall at scale 1: a school satchel on his back. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-cr-zero><g class="cr-zero">
    <path d="M-10 -46v40M10 -46v40" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/><ellipse cx="12" cy="-4" rx="11" ry="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
    <rect x="24" y="-112" width="18" height="40" rx="6" fill="#f1c27d" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="0" cy="-80" rx="30" ry="36" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-9" y="-92" width="18" height="13" rx="4" fill="${BLUE}"/>
    <path d="M-29 -92q-16 14 -10 34M29 -92q14 12 6 30" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <rect x="-30" y="-168" width="60" height="44" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <rect x="-22" y="-156" width="44" height="23" rx="9" fill="${INK}"/>
    <rect x="-15" y="-152" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="7" y="-152" width="8" height="12" rx="4" fill="#6ff0ff"/>
    <path d="M0 -168v-8" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-179" r="5" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>
  </g></g>`;

/** A person of the story, feet on (x, y), about 172 px tall at scale 1; the name ABOVE the head. */
const personSvg = (
  x,
  y,
  { name = '', top = '#9fc0f2', hair = '#4a2f22', skin = '#e7b48f', long = false, s = 0.8 } = {},
) =>
  `<g transform="translate(${x} ${y})" data-cr-person="${name}"><g transform="scale(${s})">
    <path d="M-10 -56v50M10 -56v50" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-10 -56v50M10 -56v50" stroke="#6f7ea6" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-11" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/><ellipse cx="11" cy="-3" rx="11" ry="5" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M-26 -108q-14 24 -8 48M26 -108q14 24 8 48" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
    <path d="M-26 -108q-14 24 -8 48M26 -108q14 24 8 48" fill="none" stroke="${top}" stroke-width="8" stroke-linecap="round"/>
    <path d="M-26 -112q26 -12 52 0l-2 64h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    ${long ? `<path d="M-22 -134q-6 30 2 46M22 -134q6 30 -2 46" stroke="${hair}" stroke-width="10" stroke-linecap="round" fill="none"/>` : ''}
    <circle cx="0" cy="-132" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -134q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-131" r="2.5" fill="${INK}"/><circle cx="7" cy="-131" r="2.5" fill="${INK}"/>
    <path d="M-6 -120q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${name ? `<text x="0" y="${Math.round(-176 * s - 6)}" text-anchor="middle" class="cr-name">${name}</text>` : ''}
  </g>`;
/** The people's look, by name: the same person keeps the same clothes in every room. */
const LOOK = {
  'Mme Arnaud': { top: '#f3c7d9', hair: '#6b6f7c', long: true },
  Nora: { top: '#bfe3c8', hair: '#1f1a1a', skin: '#c99672', long: true },
  Yasmine: { top: '#f6dc9c', hair: '#3a2418', skin: '#d8a27c', long: true },
  'M. Lemoine': { top: '#c9d6f5', hair: '#8a8f9c' },
};
/** Someone of the story by name, in the look he keeps. */
export const who = (name, x, y, s = 0.72) => personSvg(x, y, { name, ...LOOK[name], s });

// ─────────────────────────────── place 1: « Le carillon » ───────────────────────────────

/** The cork board: frame, then the grid from (556, 110), 56 px cells (32 px past 7 columns, up to 12). */
export const BOARD = { x: 484, y: 62, w: 464, h: 588 };
export const boardGrid = (cols = 0) => ({ gx: 556, gy: 128, cell: cols > 7 ? 32 : 56 });
/** The racks on the table (its top at y 400): the bars, 30 px wide, pitch 36, from x 30; the bells Ø 22, pitch 24. */
const TABLE_Y = 400;
export const barX = (i) => 45 + 36 * i;
/** A bar's paper label, under it on the table's front: every other one lower, so that neighbours never overlap. */
export const barTagY = (i) => TABLE_Y + 30 + (i % 2) * 30;
export const bellX = (j) => 245 + 24 * j;
export const BELL_Y = 318;
const barLen = (name) => 150 - 10 * BARS.indexOf(name);
/** The decor of the music room: pale walls, the window, the table and its legs. */
export const roomDecor = () => `<rect width="${W}" height="${H}" fill="#f4f6fb"/>
  <rect x="0" y="560" width="${W}" height="${H - 560}" fill="#eef0f5"/>
  <rect x="20" y="70" width="170" height="120" rx="8" fill="#e6eefc" stroke="#d3dbec" stroke-width="3"/>
  <path d="M105 70v120M20 130h170" stroke="#d3dbec" stroke-width="3"/>
  <rect x="20" y="${TABLE_Y}" width="400" height="16" rx="4" fill="#e9dcc3" stroke="#cdbb98" stroke-width="2"/>
  <path d="M40 416v230M400 416v230" stroke="#cdbb98" stroke-width="10" stroke-linecap="round"/>`;
/**
 * The two racks: `bars` and `bells` (names), each with its paper label (`labels`: the ones still on the instrument),
 * `lit`: { bar: i, bell: j } struck now; `live`: they answer his mallet. A bar or a bell is its own target
 * (`data-cr-bar="i"`, `data-cr-bell="j"`); a label still on its instrument is a piece (`data-cr-piece="bar-i"`).
 */
export function racksSvg({ bars = [], bells = [], lit = {}, live = false, labels = null, wheels = true } = {}) {
  let out = `<rect x="22" y="${TABLE_Y - 8}" width="196" height="10" rx="4" fill="#c9b48f"/>`;
  bars.forEach((n, i) => {
    const h = barLen(n);
    const on = lit.bar === i;
    out += `<g data-cr-bar="${i}" class="cr-bar${live ? ' is-live' : ''}${on ? ' is-lit' : ''}"><rect x="${barX(i) - 15}" y="${TABLE_Y - 8 - h}" width="30" height="${h}" rx="5"/><circle cx="${barX(i)}" cy="${TABLE_Y - 18 - h + 22}" r="3" class="cr-pin"/></g>`;
  });
  out += `<rect x="228" y="250" width="176" height="10" rx="4" class="cr-bellframe"/><path d="M232 255v140M400 255v140" class="cr-bellframe-post"/>`;
  bells.forEach((n, j) => {
    const on = lit.bell === j;
    out += `<g data-cr-bell="${j}" class="cr-bell${live ? ' is-live' : ''}${on ? ' is-lit' : ''}"><path d="M${bellX(j)} 260v${BELL_Y - 271}"/><path d="M${bellX(j) - 11} ${BELL_Y + 9}q0 -20 11 -20q11 0 11 20z"/><circle cx="${bellX(j)}" cy="${BELL_Y + 12}" r="3.5" class="cr-pin"/></g>`;
  });
  if (wheels)
    out += `${wheelSvg(120, 176, 36, bars.length ? bars : ['do'], { names: false })}${wheelSvg(316, 176, 36, bells.length ? bells : ['ré'], { names: false })}`;
  out += `<path d="M150 ${TABLE_Y + 4}l46 -10M290 ${TABLE_Y + 4}l46 -10" stroke="#a0703d" stroke-width="4" stroke-linecap="round"/><circle cx="198" cy="${TABLE_Y - 7}" r="6" fill="#a0703d"/><circle cx="338" cy="${TABLE_Y - 7}" r="6" fill="#a0703d"/>`;
  // the paper labels, on the table's front under their instrument
  bars.forEach((n, i) => {
    if (labels && !labels.bar.includes(i)) return;
    out += labelTagSvg(barX(i), barTagY(i), n, `bar-${i}`, Boolean(labels), true);
  });
  bells.forEach((n, j) => {
    if (labels && !labels.bell.includes(j)) return;
    out += labelTagSvg(bellX(j), BELL_Y + 42 + (j % 2) * 30, n, `bell-${j}`, Boolean(labels), true);
  });
  return out;
}
/** A paper label with its note: a piece he carries (`data-cr-piece`) when `live`. */
export const labelTagSvg = (x, y, name, piece = '', live = false, small = false, cls = '') =>
  `<g ${live && piece ? `data-cr-piece="${piece}"` : ''} class="cr-tag${live ? ' is-live' : ''}${small ? ' cr-tag--small' : ''} ${cls}" transform="translate(${x} ${y})"><rect x="${small ? -22 : -26}" y="-13" width="${small ? 44 : 52}" height="26" rx="6"/>${noteDot(small ? -13 : -16, 0, name, 5)}<text x="${small ? 5 : 6}" y="5" text-anchor="middle" class="cr-tagtext">${name === 'do aigu' ? 'do⁺' : name}</text></g>`;

/** A WHEEL of equal parts (low parts first), centred at (cx, cy), radius r; `turn` its rotation in degrees, `mark` the
 * part under the pointer lit; `high` how many LAST parts are high (shaded). `names`: each part's note written. */
export function wheelSvg(
  cx,
  cy,
  r,
  parts,
  { turn = 0, high = 0, names = true, mark = null, live = false, plain = false, numbers = null } = {},
) {
  const n = parts.length;
  let out = `<g class="cr-wheel${live ? ' is-live' : ''}" ${live ? 'data-cr-wheel="1"' : ''}><circle cx="${cx}" cy="${cy}" r="${r + 6}" class="cr-wheel__rim"/><g transform="rotate(${turn} ${cx} ${cy})">`;
  for (let i = 0; i < n; i += 1) {
    const a0 = (-90 + (360 * i) / n) * (Math.PI / 180);
    const a1 = (-90 + (360 * (i + 1)) / n) * (Math.PI / 180);
    const big = 360 / n > 180 ? 1 : 0;
    const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
    const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    const fill = plain ? (i >= n - high ? '#b9c7f7' : '#f3efe4') : colorOf(parts[i]);
    out += `<path d="M${cx} ${cy}L${p0[0].toFixed(2)} ${p0[1].toFixed(2)}A${r} ${r} 0 ${big} 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}Z" fill="${fill}" stroke="${INK}" stroke-width="1.5" class="${mark === i ? 'is-mark' : ''}"/>`;
    const am = (a0 + a1) / 2;
    const label = numbers ? String(numbers[i]) : names ? (parts[i] === 'do aigu' ? 'do⁺' : parts[i]) : '';
    if (label)
      out += `<text x="${(cx + r * 0.66 * Math.cos(am)).toFixed(1)}" y="${(cy + r * 0.66 * Math.sin(am) + 5).toFixed(1)}" text-anchor="middle" class="cr-wheeltext">${label}</text>`;
  }
  out += `</g><circle cx="${cx}" cy="${cy}" r="${Math.max(5, r * 0.12)}" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M${cx} ${cy - r - 14}l-8 -12h16z" fill="${RED}" stroke="${INK}" stroke-width="1.5"/></g>`;
  return out;
}
/** The turn that brings part i under the pointer, after `laps` whole turns (its middle, plus a little). */
export const turnTo = (i, n, laps = 3) => laps * 360 + (360 - (360 * (i + 0.5)) / n);

// ─────────────────────────────── place 2: « Le menuet aux dés » ───────────────────────────────

/** The great score on its easel: 6 × 6 cells of 64 px from (556, 130). */
export const SCORE = { gx: 556, gy: 130, cell: 64 };
export const EASEL = { x: 500, y: 62, w: 448, h: 466 };
/** The stands of the sums 2 to 12: pitch 40 from x 30, each 34 px wide, their shelf at y 640. */
export const STAND = { x0: 30, pitch: 40, w: 34, shelf: 640, stack: 36 };
export const standX = (s, first = 2) => STAND.x0 + STAND.pitch * (s - first) + STAND.w / 2;
/** Where the k-th cell (from 0) of a stand's stack lands: its centre. */
export const stackAt = (s, k) => [standX(s), STAND.shelf - 4 - STAND.stack * (k + 0.5)];
/** The CUP on the dice tray. */
export const CUP = [430, 268];
const TRAY = { x: 280, y: 220, w: 180, h: 120 };
/** The room: pale walls and floor, the piano. */
export const salleDecor = () => `<rect width="${W}" height="${H}" fill="#f5f3fa"/>
  <rect x="0" y="560" width="${W}" height="${H - 560}" fill="#efedf5"/>
  <rect x="20" y="90" width="240" height="240" rx="10" fill="#efe6dc" stroke="#cdbb98" stroke-width="3"/>
  <rect x="34" y="214" width="212" height="44" rx="4" fill="#fff" stroke="#cdbb98" stroke-width="2"/>
  ${Array.from({ length: 13 }, (_, i) => `<line x1="${34 + 16.3 * (i + 1)}" y1="214" x2="${34 + 16.3 * (i + 1)}" y2="258" stroke="#cdbb98" stroke-width="1.5"/>`).join('')}
  ${[1, 2, 4, 5, 6, 8, 9, 11, 12].map((i) => `<rect x="${34 + 16.3 * i - 4}" y="214" width="9" height="26" fill="#8c8fa0"/>`).join('')}
  <rect x="44" y="110" width="190" height="80" rx="6" fill="#faf6ee" stroke="#cdbb98" stroke-width="2"/>
  <text x="139" y="156" text-anchor="middle" class="cr-caption">le piano</text>
  <path d="M40 330v220M240 330v220" stroke="#cdbb98" stroke-width="9" stroke-linecap="round"/>`;
/** A die's face (its pips), a square of side s at (x, y). */
export function dieSvg(x, y, s, v, color = '#fff', cls = '') {
  const P = {
    1: [[0.5, 0.5]],
    2: [
      [0.25, 0.25],
      [0.75, 0.75],
    ],
    3: [
      [0.25, 0.25],
      [0.5, 0.5],
      [0.75, 0.75],
    ],
    4: [
      [0.25, 0.25],
      [0.75, 0.25],
      [0.25, 0.75],
      [0.75, 0.75],
    ],
    5: [
      [0.25, 0.25],
      [0.75, 0.25],
      [0.5, 0.5],
      [0.25, 0.75],
      [0.75, 0.75],
    ],
    6: [
      [0.25, 0.22],
      [0.75, 0.22],
      [0.25, 0.5],
      [0.75, 0.5],
      [0.25, 0.78],
      [0.75, 0.78],
    ],
  }[v];
  if (!P)
    return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.18}" fill="${color}" stroke="${INK}" stroke-width="2"/><text x="${x + s / 2}" y="${y + s * 0.68}" text-anchor="middle" class="cr-dienum">${v}</text>`;
  return `<g class="${cls}"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.18}" fill="${color}" stroke="${INK}" stroke-width="2"/>${P.map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${Math.max(1.6, s * 0.08)}" fill="${INK}"/>`).join('')}</g>`;
}
export const RED_DIE = '#f6c3c3';
export const BLUE_DIE = '#c3d4f6';
/** The cup (a piece he throws) and the tray, with the last two dice. */
export function traySvg({ red = null, blue = null, live = false, cup = CUP } = {}) {
  let out = `<rect x="${TRAY.x}" y="${TRAY.y}" width="${TRAY.w}" height="${TRAY.h}" rx="14" class="cr-tray"/>`;
  if (red) out += dieSvg(300, 262, 40, red, RED_DIE);
  if (blue) out += dieSvg(350, 276, 40, blue, BLUE_DIE);
  if (cup) out += cupSvg(cup, live);
  return out;
}
/** The cup alone, at (x, y): a piece he throws when `live`. */
export const cupSvg = ([x, y], live = false) =>
  `<g ${live ? 'data-cr-piece="cup"' : ''} class="cr-cup${live ? ' is-live' : ''}" transform="translate(${x} ${y})"><path d="M-24 -30h48l-8 60h-32z"/><rect x="-28" y="-36" width="56" height="10" rx="4"/></g>`;
/** The stands of the sums: their shelf, their number, their counter « k cases » (`counts`), lit ones. */
export function standsSvg({ first = 2, last = 12, counts = {}, lit = null, live = false, picked = [] } = {}) {
  let out = '';
  for (let s = first; s <= last; s += 1) {
    const x = standX(s, first);
    const on = lit === s || picked.includes(s);
    out += `<g data-cr-stand="${s}" class="cr-stand${live ? ' is-live' : ''}${on ? ' is-lit' : ''}">
      <rect x="${x - 22}" y="404" width="44" height="300" fill="transparent"/>
      <rect x="${x - STAND.w / 2}" y="${STAND.shelf - 4}" width="${STAND.w}" height="8" rx="3" class="cr-stand__shelf"/>
      <path d="M${x} ${STAND.shelf + 4}v34M${x - 12} ${STAND.shelf + 40}h24" class="cr-stand__foot"/>
      <text x="${x}" y="${STAND.shelf + 62}" text-anchor="middle" class="cr-standnum">${s}</text>
      ${counts[s] !== undefined ? `<text x="${x}" y="${STAND.shelf + 24}" text-anchor="middle" class="cr-standcount" data-cr-count="${s}">${counts[s]}</text>` : ''}
    </g>`;
  }
  return out;
}

// ─────────────────────────────── place 3: « La loge » ───────────────────────────────

/** The pegboard: the grid from (540, 120), 64 px cells up to 6 × 6, 48 px for 7 × 7 and 8 × 8. */
export const pegGrid = (n) => ({ gx: 540, gy: 120, cell: n > 6 ? 48 : 64 });
export const PEG = { x: 470, y: 62, w: 476, h: 480 };
export const LOGE_WHEEL = [130, 300, 90];
/** The shelf with the two films, the hook with the felt. */
export const FILMS = { a: [330, 122], b: [330, 150] };
export const FELT_HOOK = [290, 225];
/** The loge: pale walls, the window on the yard, the cabinet, M. Lemoine's desk. */
export const logeDecor = () => `<rect width="${W}" height="${H}" fill="#f3f6f2"/>
  <rect x="0" y="560" width="${W}" height="${H - 560}" fill="#ecefe9"/>
  <rect x="20" y="70" width="210" height="110" rx="8" fill="#e4f1e2" stroke="#cbd8c6" stroke-width="3"/>
  <path d="M20 150q50 -20 105 0t105 0" fill="none" stroke="#bcd4b6" stroke-width="3"/>
  <text x="125" y="104" text-anchor="middle" class="cr-caption">la cour</text>
  <rect x="250" y="100" width="170" height="70" rx="6" fill="#f6f2ea" stroke="#d6ccb8" stroke-width="2"/>
  <rect x="20" y="520" width="200" height="22" rx="5" fill="#e9dcc3" stroke="#cdbb98" stroke-width="2"/>
  <path d="M36 542v150M204 542v150" stroke="#cdbb98" stroke-width="9" stroke-linecap="round"/>`;
/** The felt over the low block: `rows` × `cols` from the grid's top-left corner. */
export const feltSvg = (T, rows, cols) =>
  rows && cols
    ? `<rect x="${T.gx}" y="${T.gy}" width="${cols * T.cell}" height="${rows * T.cell}" class="cr-felt"/>`
    : '';
/** The felt's free bottom-right corner: the handle he drags (`data-cr-handle="felt"`). */
export function feltHandleSvg(T, rows, cols) {
  const x2 = T.gx + cols * T.cell;
  const y2 = T.gy + rows * T.cell;
  return `<g data-cr-handle="felt" class="cr-feltcorner is-live"><circle cx="${x2}" cy="${y2}" r="26" fill="transparent"/><circle cx="${x2}" cy="${y2}" r="12"/><path d="M${x2 - 6} ${y2 - 6}l12 12M${x2 + 6} ${y2 - 6}l-12 12" stroke="#fff" stroke-width="2.5"/></g>`;
}
/** A film laid on a row (`across`) or a column of the table, its name written along it. */
export function filmSvg(T, n, line, across, name, cls = '') {
  if (line === null) return '';
  const x = across ? T.gx : T.gx + line * T.cell;
  const y = across ? T.gy + line * T.cell : T.gy;
  const w = across ? n * T.cell : T.cell;
  const h = across ? T.cell : n * T.cell;
  return `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="6" class="cr-film ${cls}"/>`;
}
/** A film on its shelf (a piece he carries). */
export const filmPieceSvg = ([x, y], name, piece, live) =>
  `<g ${live ? `data-cr-piece="${piece}"` : ''} class="cr-filmpiece${live ? ' is-live' : ''}" transform="translate(${x} ${y})"><rect x="-74" y="-12" width="148" height="24" rx="6"/><text x="0" y="5" text-anchor="middle" class="cr-tagtext">${name}</text></g>`;

// ─────────────────────────────── the opening question ───────────────────────────────

/** The corridor's loudspeaker and the wheel of 7 notes: the numbers of the question, nothing of its answer. */
export const hookSvg = () => {
  const NOTES = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'];
  return `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>
  <g transform="translate(70 95)"><rect x="-34" y="-26" width="30" height="52" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M-4 -26l40 -32v116l-40 -32z" fill="${BLUE}" stroke="${INK}" stroke-width="3"/>
  <path d="M50 -30q20 30 0 60M64 -44q32 44 0 88" fill="none" stroke="${BLUE}" stroke-width="4" stroke-linecap="round"/></g>
  <text x="76" y="178" text-anchor="middle" class="cr-caption">le couloir</text>
  ${wheelSvg(320, 95, 72, NOTES)}
  <text x="430" y="40" text-anchor="middle" class="cr-caption">7 parts</text><text x="430" y="60" text-anchor="middle" class="cr-caption">égales</text>`;
};
