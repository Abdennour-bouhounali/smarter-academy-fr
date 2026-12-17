/**
 * THE WORKSHOP (« L’atelier »; founder, 2026-12-17) — the wall with its tools on their hooks, the easel, the bench and its
 * drawer. Pure SVG strings coloured by the variables of `port.css`, like `portArt.js`. Nothing is taken from a lesson.
 */
import { fitText } from './portArt';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bx = (x, y, w, h, r, f, e = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const words = (lines, x, y, size, cls = 'pt-u', extra = '', anchor = 'middle') =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${lines.map((line, k) => `<tspan x="${x}" dy="${k ? size * 1.14 : 0}">${esc(line)}</tspan>`).join('')}</text>`;
const CARD = 'var(--card)';
const pale = (c, p) => `color-mix(in srgb,${c} ${p}%,${CARD})`;

/* ---------- the tools, hung from (0, 0): 124 wide, 112 high ---------- */
const CORD = pa('M0 2-34 22M0 2 34 22');
const pip = (x, y) => ci(x, y, 3.6, 'var(--on)', 'stroke="none"');
// prettier-ignore
const TOOL = {
  // the curve plotter: its sheet, its pen on the curve
  functionGrapher: CORD + bx(-50, 22, 100, 82, 10, 'var(--c4)') + bx(-41, 31, 82, 64, 5, CARD) + pa('M-30 38V88M-36 80H34', 'none', 'stroke-width="2.5"') +
    pa('M-29 72C-14 30-4 94 18 50', 'none', 'stroke="var(--k1)" stroke-width="5"') + pa('M18 50 26 28 38 34 24 52Z', 'var(--c3)'),
  geometry3d: pa('M0 2V24') + pa('M0 22 40 42V84L0 106-40 84V42Z', 'var(--c5)') + pa('M0 22 40 42 0 62-40 42Z', pale('var(--c5)', 45)) + pa('M0 62V106L40 84V42Z', 'var(--c4)'),
  probabilityStats: pa('M0 2-20 34M0 2 30 22') +
    `<g transform="rotate(-9 -20 68)">${bx(-52, 36, 62, 62, 14, CARD)}${pip(-37, 51)}${pip(-5, 51)}${pip(-21, 67)}${pip(-37, 83)}${pip(-5, 83)}</g>` +
    `<g transform="rotate(12 34 42)">${bx(14, 22, 42, 42, 11, 'var(--c3)')}${pip(25, 33)}${pip(35, 43)}${pip(45, 53)}</g>`,
  algebra: pa('M0 2V104') + pa('M-26 106Q0 86 26 106Z', 'var(--c2)') + pa('M-48 34-60 70H-36ZM48 34 36 70H60Z') + pa('M-48 34Q0 20 48 34', 'none', 'stroke-width="7"') +
    bx(-57, 52, 18, 18, 3, 'var(--c5)') + ci(48, 61, 9, 'var(--c1)') + pa('M-64 70H-32Q-34 86-48 86T-64 70ZM32 70H64Q62 86 48 86T32 70Z', 'var(--c4)') + ci(0, 27, 7, 'var(--s6)'),
  // the set square and the compass
  trigonometry: pa('M0 2-40 22M0 2 30 16') + pa('M-46 18V104H36Z', 'var(--c2)') + pa('M-30 58V88H-2Z', 'var(--sand)') +
    pa('M30 30 12 100M34 30 52 100', 'none', 'stroke-width="7"') + pa('M30 30 12 100M34 30 52 100', 'none', 'stroke="var(--c4)" stroke-width="2.5"') + ci(32, 24, 9, 'var(--c3)') + pa('M20 70Q32 78 44 70'),
  transformations: pa('M0 2V14') + bx(-8, 76, 16, 34, 7, 'var(--c3)') + `<ellipse cx="0" cy="48" rx="36" ry="38" fill="var(--c3)"/><ellipse cx="0" cy="48" rx="26" ry="28" fill="${pale('var(--c4)', 55)}"/>` +
    pa('M-12 54 4 32M-2 62 14 40', 'none', 'stroke="#fff" stroke-width="5"'),
  numberLab: CORD + bx(-54, 22, 108, 84, 10, 'var(--c2)') + bx(-43, 33, 86, 62, 4, CARD) + pa('M-43 47H43M-43 64H43M-43 81H43', 'none', 'stroke-width="2.5"') +
    [[-32, 47, 1], [-18, 47, 1], [30, 47, 1], [-32, 64, 3], [16, 64, 3], [30, 64, 3], [-32, 81, 5], [-18, 81, 5], [-4, 81, 5]].map(([x, y, c]) => ci(x, y, 7, `var(--c${c})`)).join(''),
  // a lamp and its switch on a cord: it lights when he points at it
  logic: pa('M0 2V28') + `<g class="pt-lamp">${pa('M-30 72-58 106H58L30 72Z', 'var(--s6)', 'stroke="none"')}</g>` + ci(0, 72, 15, 'var(--s6)') + pa('M-18 28H18L46 70H-46Z', 'var(--c1)') + pa('M32 70V88') + ci(32, 94, 6, 'var(--c3)'),
  // the ruler and the scale
  measurement: pa('M0 2-30 18M0 2 28 16') + bx(-44, 14, 28, 94, 5, 'var(--c2)') + pa('M-44 28H-34M-44 41H-29M-44 54H-34M-44 67H-29M-44 80H-34M-44 93H-29', 'none', 'stroke-width="2.5"') +
    ci(28, 44, 26, 'var(--c4)') + ci(28, 44, 18, CARD) + pa('M28 44 36 32') + pa('M28 70V82Q42 84 38 96T22 98') ,
  whiteboard: pa('M-16 26-34 108M16 26 34 108M0 80V104') + bx(-48, 14, 96, 64, 6, CARD) + pa('M-34 62V34L-6 62Z', 'var(--c4)') + pa('M6 40q8-10 16 0t16 0M6 56H32', 'none', 'stroke="var(--k1)"') + bx(-54, 76, 108, 9, 4, 'var(--c2)'),
};
// a tool of the registry that has no drawing yet: a toolbox
const BOX = `${pa('M-18 44V26H18V44')}${pa('M0 2V26')}${bx(-48, 44, 96, 58, 10, 'var(--c3)')}${pa('M-48 66H48')}${bx(-10, 58, 20, 16, 4, CARD)}`;
/** A tool by its id, hung from (0, 0). */
export const toolArt = (id) => TOOL[id] ?? BOX;

const lock = (x, y) =>
  `<g transform="translate(${x} ${y})">${ci(0, 0, 17, CARD)}${pa('M-5-1V-5a5 5 0 0 1 10 0V-1', 'none', 'stroke-width="2.6"')}${bx(-8, -2, 16, 11, 3, 'var(--on)', 'stroke="none"')}</g>`;

/* ---------- the wall ---------- */
export const BOARD = { x: 400, y: 96, w: 818, h: 396 };
/** Where the `n` tools hang on the pegboard: `[{ x, y }]`, one row up to five, then two. */
export function pegLayout(n) {
  const rows = n > 5 ? 2 : 1;
  const per = Math.ceil(n / rows);
  const step = (BOARD.w - 14) / Math.max(per, 1);
  return Array.from({ length: n }, (_, k) => {
    const row = Math.floor(k / per);
    const inRow = row ? n - per : per;
    return {
      x: BOARD.x + BOARD.w / 2 + ((k % per) - (inRow - 1) / 2) * step,
      y: BOARD.y + (rows === 1 ? 110 : 24 + row * 188),
      w: Math.min(step - 14, 190),
    };
  });
}

/** The one size of every tag: the longest name decides. */
export const tagSize = (names, w) => Math.min(...names.map((name) => fitText(name, w - 18, 2, 18, 14).size));

/** A tool on its hook, its name on a tag. `locked`: pale, a lock on it. */
export function hungTool({ x, y, w, id, name, size = 18, locked = false }) {
  const { lines } = fitText(name, w - 18, 2, size, 14);
  const high = lines.length > 1 ? 48 : 32;
  return (
    // the whole place answers the pointer, not only the lines
    `<rect x="${x - w / 2}" y="${y - 8}" width="${w}" height="176" fill="transparent" stroke="none"/>` +
    `<g transform="translate(${x} ${y})"><g class="pt-swing"><g ${locked ? 'opacity=".42" style="filter:grayscale(1)"' : ''}>${toolArt(id)}</g>${locked ? lock(42, 88) : ''}</g>${pa('M-8 -8V0Q-8 8 0 8T8 0', 'none', 'stroke-width="4.5"')}</g>` +
    `<g class="pt-sign">${bx(x - w / 2, y + 118, w, high, 10, CARD)}</g>` +
    words(lines, x, y + (lines.length > 1 ? 138 : 140), size)
  );
}

const FLOOR_Y = 646;
const BENCH = { x: 384, y: 560, w: 850 };
const DRAWER = { x: 590, y: 600, w: 438, h: 92 };
/** The floor, the pegboard with its holes, the bench. The floor runs past the stage: a wider window shows more of it. */
export const workshop = () => {
  const holes = [];
  for (let y = BOARD.y + 20; y < BOARD.y + BOARD.h - 8; y += 32)
    for (let x = BOARD.x + 25; x < BOARD.x + BOARD.w - 12; x += 32) holes.push(`M${x} ${y}h.1`);
  return (
    bx(-1200, FLOOR_Y, 3700, 1000, 0, 'var(--c1)') +
    pa(`M-1200 ${FLOOR_Y + 20}H2500`, 'none', 'opacity=".3"') +
    bx(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 18, 'var(--sand)') +
    pa(holes.join(''), 'none', 'stroke="color-mix(in srgb,var(--on) 24%,var(--sand))" stroke-width="6"') +
    bx(BENCH.x + 26, BENCH.y + 20, 40, 190, 4, 'var(--c2)') +
    bx(BENCH.x + BENCH.w - 66, BENCH.y + 20, 40, 190, 4, 'var(--c2)') +
    bx(BENCH.x + 26, BENCH.y + 20, BENCH.w - 52, 92, 4, pale('var(--c2)', 62)) +
    bx(BENCH.x, BENCH.y, BENCH.w, 26, 8, 'var(--c2)')
  );
};

/** The easel of the whiteboard, its name on the sheet, its key on the tray. */
export function easel({ name, key, locked = false }) {
  const { size, lines } = fitText(key, 236, 1, 22, 16);
  return (
    pa('M196 330 158 640', 'none', 'stroke-width="11"') +
    pa('M132 330 92 676M280 330 320 676', 'none', 'stroke-width="17"') +
    pa('M132 330 92 676M280 330 320 676', 'none', 'stroke="var(--c2)" stroke-width="11"') +
    bx(184, 108, 44, 26, 6, 'var(--c2)') +
    `<g class="pt-sign">${bx(46, 126, 320, 210, 14, CARD)}</g>` +
    words([name], 206, 168, 27) +
    pa('M82 302V206L164 302Z', 'var(--c4)') +
    pa('M82 286H98V302') +
    pa('M194 240q16-36 34 0t34 0 34 0 30-12', 'none', 'stroke="var(--k1)" stroke-width="5"') +
    pa('M196 276H302M196 298H264', 'none', 'opacity=".4"') +
    bx(34, 330, 344, 18, 7, 'var(--c2)') +
    pa('M284 330V318H318V330', 'var(--c3)') +
    `<g class="pt-disc">${bx(74, 372, 264, 58, 17, locked ? CARD : 'var(--ad)')}${bx(74, 372, 264, 53, 17, locked ? 'var(--sand)' : 'var(--acc)', 'stroke-width="0"')}${bx(74, 372, 264, 58, 17, 'none')}${words(lines, locked ? 220 : 206, 399 + size * 0.36, size, 'pt-u', locked ? '' : 'style="fill:var(--aon)"')}</g>` +
    (locked ? lock(106, 399) : '')
  );
}

/** The bench's drawer, ajar: the sheets in it, what it holds on its front. */
export function drawer({ name, line, full }) {
  const { x, y, w, h } = DRAWER;
  const said = fitText(line, w - 190, 1, 17, 14);
  return (
    bx(x + 10, y - 2, w - 20, 34, 4, 'var(--on)') +
    `<g class="pt-papers">${full ? pa(`M${x + 34} ${y + 30}V${y + 8}H${x + 190}V${y + 30}`, CARD) + pa(`M${x + 150} ${y + 30}V${y + 3}H${x + 320}V${y + 30}`, 'var(--s6)') + pa(`M${x + 290} ${y + 30}V${y + 10}H${x + w - 34}V${y + 30}`, 'var(--c5)') : ''}</g>` +
    `<g class="pt-front"><g class="pt-sign">${bx(x, y + 20, w, h - 20, 12, 'var(--c2)')}</g>` +
    words([name], x + 24, y + 51, 26, 'pt-u', '', 'start') +
    words(said.lines.slice(0, 1), x + 24, y + 76, said.size, 'pt-v', 'style="fill:var(--ink)"', 'start') +
    `${bx(x + w - 138, y + 44, 108, 20, 10, CARD)}</g>`
  );
}
