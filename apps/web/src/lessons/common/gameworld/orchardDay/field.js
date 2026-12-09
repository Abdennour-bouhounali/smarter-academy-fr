/**
 * « La journée au verger » — the world's DRAWINGS and their maths (inline SVG strings, PURE: no DOM). PALE decor
 * (GAME_WORLD.md §0 A2): the orchard's rows of trees, the barn; dark ink and the brand blue for Zéro, the people and
 * the pieces he handles. One viewBox for every place: W × H (kit2d's scene box).
 * A series is a row of STACKS OF CRATES standing on the ground (y = GROUND), CH px a crate, beside a crate axis on the
 * same scale: a stack's top is its value. « La cueillette »: the RIBBON — a band between two levels — and its two
 * clips; the children's TABLE; tomorrow's stacks, one under a TARP. « Le partage »: the morning's heights as dashed
 * OUTLINES, the crates moved; the BENCH of the photo; a NUMBER LINE where each picker stands at his value. « Le
 * concours »: two teams side by side, their ribbons, the mean's line, the TROPHY.
 */

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const RED = '#e0405e';
const GREEN = '#1f9d6b';

export const GROUND = 600;
export const CH = 30; // one crate's height, px
const CW = 48; // one crate's width, px

const fmt = (n) => Number(n.toFixed(2));
/** A number as it is written in French (a decimal comma), at most two decimals. */
export const fr = (n) => String(fmt(n)).replace('.', ',').replace('-', '−');

// ─────────────────────────────── the maths of a series (PURE) ───────────────────────────────

export const sumOf = (s) => s.reduce((a, b) => a + b, 0);
export const meanOf = (s) => sumOf(s) / s.length;
export const rangeOf = (s) => Math.max(...s) - Math.min(...s);
export const sorted = (s) => [...s].sort((a, b) => a - b);
export function medianOf(s) {
  const t = sorted(s);
  const m = Math.floor(t.length / 2);
  return t.length % 2 ? t[m] : (t[m - 1] + t[m]) / 2;
}
/** The indices of the values of `s` that lie outside [lo, hi]: the stacks a ribbon leaves out. */
export const outside = (s, lo, hi) => s.map((v, i) => (v < lo || v > hi ? i : -1)).filter((i) => i >= 0);

/** The level y of k crates (the top of a stack of k). */
export const yOf = (k) => GROUND - k * CH;

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

/** Zéro, feet on (x, y), 150 px at scale 1, in his green cap and his picker's apron. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-ov-zero><g class="ov-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <circle cx="30" cy="6" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M6 30q0 -22 24 -22q24 0 24 22z" fill="${GREEN}" stroke="${INK}" stroke-width="2.5"/>
      <path d="M40 26h22" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <rect x="12" y="29" width="36" height="19" rx="8" fill="${INK}"/>
      <rect x="18" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="32" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <path d="M14 62h32v30q-16 8 -32 0z" fill="#cfe8c4" stroke="${INK}" stroke-width="2"/>
      <circle cx="30" cy="76" r="6" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>
      <path d="M6 74q-12 10 -8 26M54 74q12 10 8 26" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/**
 * A person of the story, feet on (x, y); the name ABOVE the head; `sign`: a board held in front with a number;
 * `hat`: a straw hat.
 */
export const personSvg = (
  x,
  y,
  {
    name = '',
    shirt = '#19a3a8',
    hair = '#4a2f22',
    skin = '#e7b48f',
    s = 0.8,
    key = name,
    sign = null,
    hat = false,
  } = {},
) =>
  `<g transform="translate(${x} ${y})" data-ov-person="${key}"><g transform="scale(${s})">
    <path d="M-12 -46v40M12 -46v40" stroke="#3a4a6b" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-4" rx="11" ry="6" fill="${INK}"/><ellipse cx="12" cy="-4" rx="11" ry="6" fill="${INK}"/>
    <path d="M-28 -108q28 -12 56 0l-4 66h-48z" fill="${shirt}" stroke="${INK}" stroke-width="3"/>
    <path d="M-28 -104q-14 24 -8 48M28 -104q14 24 8 48" fill="none" stroke="${shirt}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    ${
      hat
        ? `<ellipse cx="0" cy="-140" rx="32" ry="7" fill="#f5e3c4" stroke="${INK}" stroke-width="2.5"/><path d="M-16 -141q2 -20 16 -20q14 0 16 20z" fill="#f5e3c4" stroke="${INK}" stroke-width="2.5"/>`
        : `<path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>`
    }
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -118q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
    ${
      sign === null
        ? ''
        : `<rect x="-34" y="-100" width="68" height="50" rx="6" fill="#fffdf4" stroke="${INK}" stroke-width="3"/>
    <text x="0" y="-62" text-anchor="middle" class="ov-sign">${fr(sign)}</text>`
    }</g>
    ${name ? `<text x="0" y="${fmt(-172 * s - 6)}" text-anchor="middle" class="ov-name">${name}</text>` : ''}
  </g>`;

/** The pickers' look, by name (shirt, hair): the same person keeps the same clothes in every place. */
export const LOOK = {
  Lina: { shirt: '#e0405e', hair: '#2a2320' },
  Tom: { shirt: '#3b6cf6', hair: '#6b4426' },
  Inès: { shirt: '#f2b84b', hair: '#1d1a18' },
  Noé: { shirt: '#19a3a8', hair: '#b5651d' },
  Lou: { shirt: '#9b5de5', hair: '#4a2f22' },
  Hugo: { shirt: '#5aa7d8', hair: '#6b4426' },
  Paul: { shirt: '#f28c38', hair: '#3a2a20' },
  Jade: { shirt: '#2bb673', hair: '#1d1a18' },
  Sami: { shirt: '#c0392b', hair: '#2a2320' },
  Léa: { shirt: '#ff7aa8', hair: '#8a5a2b' },
};

// ─────────────────────────────── the decor (PALE) ───────────────────────────────

const tree = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-60" width="14" height="60" rx="5" fill="#d9c4ad"/>
    <ellipse cx="0" cy="-92" rx="50" ry="42" fill="#dcefd3"/><ellipse cx="-26" cy="-78" rx="30" ry="26" fill="#d3eac8"/>
    <ellipse cx="28" cy="-80" rx="30" ry="26" fill="#d6ecca"/>
    ${[
      [-24, -96],
      [14, -108],
      [30, -76],
      [-6, -74],
      [-34, -70],
    ]
      .map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6" fill="#f7c9c9"/>`)
      .join('')}</g>`;

/** The orchard (« La cueillette », « Le concours »): sky, hills, a row of apple trees, the grass. */
export const orchardSvg = () => `<rect width="${W}" height="${H}" fill="#f2f7fd"/>
  <path d="M0 300q200 -70 420 -20t540 -30v${H}h-${W}z" fill="#e8f3e1"/>
  ${[60, 210, 360, 510, 660, 810, 930].map((x, i) => tree(x, 330 + (i % 2) * 8, 0.8)).join('')}
  <path d="M0 ${GROUND}h${W}v${H - GROUND}h-${W}z" fill="#e9e1cf"/>
  <path d="M0 ${GROUND}h${W}" stroke="#d2c4a6" stroke-width="3"/>`;

/** The barn's yard (« Le partage »): the barn's wall, its open door, the grass. */
export const barnSvg = () => `<rect width="${W}" height="${H}" fill="#f2f7fd"/>
  <path d="M600 ${GROUND}v-300l150 -100l150 100v300z" fill="#f6dcd5"/>
  <path d="M680 ${GROUND}v-140h140v140z" fill="#efe6da"/>
  <path d="M680 ${GROUND - 140}l140 140M820 ${GROUND - 140}l-140 140" stroke="#e6c3b9" stroke-width="5"/>
  ${[90, 250, 420].map((x) => tree(x, 330, 0.75)).join('')}
  <path d="M0 ${GROUND}h${W}v${H - GROUND}h-${W}z" fill="#e9e1cf"/>
  <path d="M0 ${GROUND}h${W}" stroke="#d2c4a6" stroke-width="3"/>`;

// ─────────────────────────────── the crates and the stacks ───────────────────────────────

/** The crate axis on the stacks' scale: 0 … max, one tick a crate (§0 A19: a crate is CH px high everywhere). */
export const axisSvg = (x, max) =>
  `<g class="ov-axis"><path d="M${x} ${GROUND}V${yOf(max) - 12}" class="ov-axis__line"/>
    ${Array.from({ length: max + 1 }, (_, k) => `<path d="M${x - 6} ${yOf(k)}h12" class="ov-axis__line"/><text x="${x - 12}" y="${yOf(k) + 5}" text-anchor="end" class="ov-tick">${k}</text>`).join('')}
    <text x="${x}" y="${yOf(max) - 22}" text-anchor="middle" class="ov-axis__name">cagettes</text></g>`;

/** One crate, its bottom on y. */
const crate = (x, y, cls = '') =>
  `<g class="ov-crate ${cls}"><rect x="${x - CW / 2}" y="${y - CH}" width="${CW}" height="${CH}" rx="3"/>
    <path d="M${x - CW / 2 + 4} ${y - CH / 2}h${CW - 8}"/>
    <circle cx="${x - 10}" cy="${y - CH + 2}" r="6" class="ov-apple"/><circle cx="${x + 9}" cy="${y - CH + 3}" r="6" class="ov-apple"/></g>`;

/**
 * A stack of n crates on the ground at x; `id`: its handle (data-ov-stack); `out`: it sticks out of the ribbon (ringed
 * red); `pick`: it was touched (ringed blue); `label`: the value above it.
 */
export const stackSvg = (x, n, { id = '', out = false, pick = false, label = true, cls = '' } = {}) =>
  `<g class="ov-stack ${out ? 'is-out' : ''} ${pick ? 'is-pick' : ''} ${cls}" ${id !== '' ? `data-ov-stack="${id}"` : ''}>
    <rect x="${x - CW / 2 - 8}" y="${yOf(Math.max(n, 1)) - 34}" width="${CW + 16}" height="${GROUND - yOf(Math.max(n, 1)) + 34}" class="ov-stack__hit"/>
    ${Array.from({ length: n }, (_, k) => crate(x, yOf(k), k === n - 1 ? 'is-top' : '')).join('')}
    ${label ? `<text x="${x}" y="${yOf(n) - 10}" text-anchor="middle" class="ov-value">${n}</text>` : ''}</g>`;

/** A crate of a stack's top, as a piece he carries (centred on x, y). */
export const crateSvg = (x, y, id = '') =>
  `<g ${id ? `data-ov-piece="${id}"` : ''} class="ov-carry">${crate(x, y + CH / 2, 'is-top')}</g>`;

/** The dashed outline of a stack's first height (« Le partage »: the morning stays drawn). */
export const outlineSvg = (x, n) =>
  `<rect x="${x - CW / 2 - 3}" y="${yOf(n)}" width="${CW + 6}" height="${n * CH}" class="ov-outline"/>`;

/** The picker's plank under his stack: his name. */
export const nameSvg = (x, name) =>
  `<g class="ov-plank"><rect x="${x - 40}" y="${GROUND + 14}" width="80" height="30" rx="6"/>
    <text x="${x}" y="${GROUND + 35}" text-anchor="middle">${name}</text></g>`;

/** The RIBBON: a band from level lo to level hi across [x0, x1]; its length written at the right. */
export const ribbonSvg = (x0, x1, lo, hi, { cls = '', id = '' } = {}) => {
  const [a, b] = [Math.min(lo, hi), Math.max(lo, hi)];
  return `<g class="ov-ribbon ${cls}" ${id ? `data-ov-ribbon="${id}"` : ''}>
    <rect x="${x0}" y="${yOf(b)}" width="${x1 - x0}" height="${Math.max((b - a) * CH, 3)}" class="ov-ribbon__band"/>
    <path d="M${x0} ${yOf(b)}h${x1 - x0}M${x0} ${yOf(a)}h${x1 - x0}" class="ov-ribbon__edge"/>
    <path d="M${x1 + 12} ${yOf(b)}v${(b - a) * CH}" class="ov-ribbon__edge"/>
    <text x="${x1 + 18}" y="${(yOf(a) + yOf(b)) / 2 + 7}" class="ov-ribbon__len">${b - a}</text></g>`;
};

/** A ribbon's clip, a piece he hooks on a stack's top. */
export const clipSvg = (x, y, id = '') =>
  `<g ${id ? `data-ov-piece="${id}"` : ''} class="ov-clip" transform="translate(${x} ${y})">
    <rect x="-22" y="-12" width="44" height="24" rx="6"/><path d="M-13 0h26"/></g>`;

/** Where the clips wait before he hooks them. */
export const CLIP_HOME = [
  [840, 250],
  [840, 320],
];

/** The tarp over a hidden stack (« La cueillette », tomorrow's stacks). */
export const tarpSvg = (x) =>
  `<g class="ov-tarp"><path d="M${x - CW / 2 - 10} ${GROUND}v-${13 * CH}q${CW / 2 + 10} -24 ${CW + 20} 0v${13 * CH}z"/>
    <text x="${x}" y="${yOf(7)}" text-anchor="middle">?</text></g>`;

/**
 * A level line across [x0, x1] at k crates (the mean's line, his prediction's line). Its label sits after the line's end,
 * or above the line, centred on `labelX` when given (where a ribbon's length already stands after the line).
 */
export const levelSvg = (x0, x1, k, { cls = '', label = '', labelX = null } = {}) => {
  if (!label) return `<g class="ov-level ${cls}"><path d="M${x0} ${yOf(k)}H${x1}"/></g>`;
  const text =
    labelX === null
      ? `<text x="${x1 + 8}" y="${yOf(k) + 6}">${label}</text>`
      : `<text x="${labelX}" y="${yOf(k) - 8}" text-anchor="middle">${label}</text>`;
  return `<g class="ov-level ${cls}"><path d="M${x0} ${yOf(k)}H${x1}"/>${text}</g>`;
};

// ─────────────────────────────── « La cueillette »: the table ───────────────────────────────

/** The children's table: two rows, values then counts; each cell a handle (data-ov-cell="v2", "c0"…), marks ringed. */
const TABLE = { x: 150, y: 250, head: 230, cell: 110, row: 64 };
export const cellAt = (id) => {
  const { x, y, head, cell, row } = TABLE;
  const i = Number(id.slice(1));
  return [x + head + i * cell + cell / 2, y + (id[0] === 'v' ? 0 : row) + row / 2];
};
export const tableSvg = (T, marks = []) => {
  const { x, y, head, cell, row } = TABLE;
  const cells = (kind, list) =>
    list
      .map((v, i) => {
        const id = `${kind}${i}`;
        const [cx, cy] = cellAt(id);
        return `<g class="ov-cell ${marks.includes(id) ? 'is-mark' : ''}" data-ov-cell="${id}">
          <rect x="${cx - cell / 2}" y="${cy - row / 2}" width="${cell}" height="${row}"/>
          <text x="${cx}" y="${cy + 9}" text-anchor="middle">${v}</text></g>`;
      })
      .join('');
  return `<g class="ov-table"><rect x="${x - 14}" y="${y - 14}" width="${head + cell * T.values.length + 28}" height="${row * 2 + 28}" rx="12" class="ov-table__board"/>
    <rect x="${x}" y="${y}" width="${head}" height="${row}" class="ov-table__head"/><text x="${x + 14}" y="${y + row / 2 + 7}" class="ov-table__name">Paniers remplis</text>
    <rect x="${x}" y="${y + row}" width="${head}" height="${row}" class="ov-table__head"/><text x="${x + 14}" y="${y + row * 1.5 + 7}" class="ov-table__name">Nombre d’enfants</text>
    ${cells('v', T.values)}${cells('c', T.counts)}</g>`;
};

// ─────────────────────────────── « Le partage »: the bench, the number line ───────────────────────────────

/** The bench of the photo: five seats from the fewest crates (left) to the most (right). */
export const seatAt = (i) => [210 + i * 120, 560];
export const benchSvg = (n = 5) => `<g class="ov-bench">
    <rect x="130" y="${560 - 8}" width="${120 * (n - 1) + 160}" height="16" rx="6"/>
    ${Array.from({ length: n }, (_, i) => `<rect x="${seatAt(i)[0] - 44}" y="${560 + 8}" width="10" height="30"/><rect x="${seatAt(i)[0] + 34}" y="${560 + 8}" width="10" height="30"/><text x="${seatAt(i)[0]}" y="${560 + 32}" text-anchor="middle" class="ov-seat">${i + 1}</text>`).join('')}
    <text x="${130 + (120 * (n - 1) + 160) / 2}" y="${560 + 70}" text-anchor="middle" class="ov-bench__dir">du moins de cagettes au plus de cagettes →</text></g>`;
/** Where the pickers wait in the meadow before the photo. */
export const waitAt = (i) => [180 + i * 130, 330];

/** The number line where each picker stands at his value (« Le partage », the six of the photo): 0 … 12. */
export const LINE = { x0: 100, unit: 60, y: 560, max: 12 };
export const lineX = (v) => LINE.x0 + v * LINE.unit;
export const numberLineSvg = () =>
  `<g class="ov-line"><path d="M${LINE.x0} ${LINE.y}H${lineX(LINE.max) + 20}" class="ov-axis__line"/>
    ${Array.from({ length: LINE.max + 1 }, (_, k) => `<path d="M${lineX(k)} ${LINE.y - 6}v12" class="ov-axis__line"/><text x="${lineX(k)}" y="${LINE.y + 28}" text-anchor="middle" class="ov-tick">${k}</text>`).join('')}
    <text x="${lineX(LINE.max)}" y="${LINE.y + 52}" text-anchor="middle" class="ov-axis__name">cagettes</text></g>`;
/** His median's cut on the number line. */
export const cutSvg = (v, cls = '') =>
  `<g class="ov-cut ${cls}"><path d="M${lineX(v)} ${LINE.y + 10}V${LINE.y - 200}"/><text x="${lineX(v)}" y="${LINE.y - 208}" text-anchor="middle">${fr(v)}</text></g>`;

// ─────────────────────────────── « Le concours »: two teams, the trophy ───────────────────────────────

/** The x of a team's stack i (team 'a' on the left, 'b' on the right). */
export const teamX = (team, i) => (team === 'a' ? 190 : 550) + i * 60;
/** A team's span for its ribbon and its name. */
export const teamSpan = (team) => [teamX(team, 0) - 34, teamX(team, 4) + 34];
export const teamNameSvg = (team, name) => {
  const [a, b] = teamSpan(team);
  return `<g class="ov-plank"><rect x="${(a + b) / 2 - 70}" y="${GROUND + 14}" width="140" height="32" rx="6"/>
    <text x="${(a + b) / 2}" y="${GROUND + 36}" text-anchor="middle">${name}</text></g>`;
};
/** The trophy of regularity, a piece he carries. */
export const TROPHY_HOME = [905, 400];
export const trophySvg = (x, y, id = '') =>
  `<g ${id ? `data-ov-piece="${id}"` : ''} class="ov-trophy" transform="translate(${x} ${y})">
    <path d="M-24 -40h48v14q0 30 -24 34q-24 -4 -24 -34z"/><path d="M-24 -32q-16 0 -14 12q2 10 14 10M24 -32q16 0 14 12q-2 10 -14 10" fill="none"/>
    <rect x="-6" y="8" width="12" height="14"/><rect x="-20" y="22" width="40" height="10" rx="3"/></g>`;
