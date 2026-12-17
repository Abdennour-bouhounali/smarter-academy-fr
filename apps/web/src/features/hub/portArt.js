/**
 * THE DRAWINGS OF THE PORT (founder, 2026-12-17: « Today: A, Lessons: A, Chapter: A, Lesson home: D, Practice: A, Me: D,
 * Colours: Petit monde »; the version he chose: `docs/reports/mockups/espace-eleve-final.html`) — the six screens of the
 * student's space, drawn in code. They are UNIVERSAL (his words): nothing here is taken from a lesson; only a title, a
 * number and a progress change. Pure strings, coloured by the variables of `port.css`.
 */
import { zeroAt } from './portZero';

export const PORT_W = 1258;
export const PORT_H = 712;

const bx = (x, y, w, h, r, f, e = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const pale = (c, p = 30) => `color-mix(in srgb,${c} ${p}%,var(--card))`;
const CARD = 'var(--card)';
const LIT = 'var(--s6)';
const HUE = ['var(--c1)', 'var(--c4)', 'var(--c3)', 'var(--c5)', 'var(--c2)', 'var(--c6)'];
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ---------- words in a drawing ---------- */
/** `text` on lines of at most `chars` letters (a longer word keeps its own line); « ? » never starts a line. */
export function wrapText(text, chars) {
  const lines = [];
  for (const word of String(text ?? '')
    .replace(/ ([:?!;»])/g, '\u00a0$1')
    .split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && `${lines[last]} ${word}`.length <= chars) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}
/** The biggest size at which `text` holds in `width` px on at most `rows` lines. A letter is about 0.53 em wide. */
export function fitText(text, width, rows, max = 21, min = 13) {
  let size = max;
  let lines = [];
  for (; size >= min; size -= 1) {
    const chars = Math.floor(width / (size * 0.53));
    lines = wrapText(text, chars);
    if (lines.length <= rows && lines.every((line) => line.length <= chars)) break;
  }
  return { size: Math.max(size, min), lines };
}
const text = (lines, x, y, size, extra = '', anchor = 'middle') =>
  `<text class="pt-u" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${[]
    .concat(lines)
    .map((line, k) => `<tspan x="${x}" dy="${k ? size * 1.1 : 0}">${esc(line)}</tspan>`)
    .join('')}</text>`;
const small = (line, x, y, anchor = 'middle', size = 16) =>
  `<text class="pt-v" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${esc(line)}</text>`;

/* ---------- small pieces ---------- */
const tick = (x, y, r = 20) =>
  `<g transform="translate(${x} ${y}) scale(${r / 20})">${ci(0, 0, 20, 'var(--k2)')}${pa('M-9 1-3 7 9-6', 'none', 'stroke="#fff" stroke-width="4.5"')}</g>`;
const numberDisc = (n, x, y, r, f = CARD) => ci(x, y, r, f) + text(n, x, y + r * 0.42, r * 1.2);
const playDisc = (x, y, r) =>
  `<g class="pt-disc">${ci(x, y, r + 9, CARD)}${ci(x, y + r * 0.08, r, 'var(--ad)')}${ci(x, y - r * 0.03, r * 0.97, 'var(--acc)', 'stroke-width="0"')}${pa(`M${x - r * 0.28} ${y - r * 0.46}L${x + r * 0.5} ${y - r * 0.03}L${x - r * 0.28} ${y + r * 0.4}Z`, 'var(--aon)', `stroke="var(--aon)" stroke-width="${r * 0.12}"`)}</g>`;
export const cloud = (x, y, k) =>
  `<g fill="#fff" stroke="none" opacity=".8" transform="translate(${x} ${y}) scale(${k})"><circle r="26"/><circle cx="32" cy="-14" r="32"/><circle cx="70" cy="-2" r="25"/><rect x="-26" y="0" width="121" height="26" rx="13"/></g>`;
const gear = (x, y, r) =>
  `<g class="pt-gear">${Array.from({ length: 8 }, (_, k) => `<rect x="${x - r * 0.2}" y="${y - r * 1.32}" width="${r * 0.4}" height="${r * 0.5}" rx="2" fill="${LIT}" transform="rotate(${k * 45} ${x} ${y})"/>`).join('')}${ci(x, y, r, LIT)}${ci(x, y, r * 0.36, CARD)}</g>`;

/** One emblem per room of a lesson, the same everywhere (a box of 64). */
// prettier-ignore
const EMBLEM = {
  labo: pa('M25 8H41M28 8V25L13 50Q10 57 18 57H48Q56 57 53 50L38 25V8', CARD) + pa('M20 40H46L52 50Q55 56 48 56H18Q11 56 14 50Z', 'var(--c1)') + ci(28, 47, 2.5, CARD) + ci(38, 45, 3.5, CARD),
  brevet: pa('M21 34 15 59 32 50 49 59 43 34', 'var(--c3)') + ci(32, 24, 18, LIT) + pa('M24 24 30 30 41 18'),
};
const emblem = (id, x, y, s) =>
  `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${EMBLEM[id]}</svg>`;

/* ---------- the sea, the quay, the boat ---------- */
/** The quay's floor: the houses stand on it. */
const QUAY_Y = 574;
// the sea and the quay run far past the stage: a wider or a taller window shows more of them
/** `still`: no wave drawn left of that x (the buoys of « Aujourd'hui » float there). */
export const harbour = (from = -600, still = -1200) =>
  bx(-1200, QUAY_Y + 40, 3700, 900, 0, 'var(--c4)') +
  [[90, 660], [330, 690], [560, 655], [800, 692], [1010, 660], [1180, 690], [1360, 664], [-180, 676], [-380, 650], [1540, 690]]
    .filter(([x]) => x < 0 || x > still)
    .map(([x, y]) => pa(`M${x} ${y}q14-13 28 0t28 0`, 'none', 'stroke="#fff" stroke-width="5"'))
    .join('') +
  bx(from, QUAY_Y, 2600 - from, 46, 0, 'var(--c2)', from > -600 ? 'class="pt-quay"' : '') +
  Array.from({ length: Math.floor((1900 - from) / 90) }, (_, k) =>
    pa(`M${from + k * 90 + 44} ${QUAY_Y + 4}V${QUAY_Y + 42}`, 'none', 'opacity=".25"'),
  ).join('');
/** Zéro in his boat, his hull at (0, 0). */
export const boat = (hat) =>
  `${zeroAt('hello', hat, -42, -90, 84)}${pa('M-66-14H66L46 26H-46Z', 'var(--c3)')}${pa('M-58 2H58')}`;

/* ---------- a house per lesson ---------- */
const pane = (x, y, w, h, lit) =>
  bx(x, y, w, h, Math.min(14, w / 2), lit ? LIT : pale('var(--c4)', 45)) +
  pa(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.55}H${x + w}`);
// prettier-ignore
const ROOF = [
  (x, w, y) => pa(`M${x - 8} ${y}L${x + w / 2} ${y - 66}L${x + w + 8} ${y}Z`, 'var(--s5)'),
  (x, w, y) => pa(`M${x - 6} ${y}L${x + 16} ${y - 48}H${x + w - 16}L${x + w + 6} ${y}Z`, 'var(--c5)'),
  (x, w, y) => pa(`M${x} ${y}V${y - 22}H${x + w * 0.18}V${y - 44}H${x + w * 0.36}V${y - 66}H${x + w * 0.64}V${y - 44}H${x + w * 0.82}V${y - 22}H${x + w}V${y}Z`, 'var(--c2)'),
  (x, w, y) => pa(`M${x + 10} ${y}Q${x + w / 2} ${y - 108} ${x + w - 10} ${y}Z`, 'var(--c3)'),
  (x, w, y) => pa(`M${x - 6} ${y}L${x + w * 0.3} ${y - 60}H${x + w * 0.7}L${x + w + 6} ${y}Z`, 'var(--c4)'),
  (x, w, y) => pa(`M${x - 8} ${y}L${x + w / 2} ${y - 66}L${x + w + 8} ${y}Z`, 'var(--c1)'),
];
const TALL = { few: [320, 372, 336, 388], many: [392, 344, 376, 350, 384, 360] };
/** How many of a house's windows are lit: a light per part of the lesson done. */
const litOf = (kind, percent, of) => (kind === 'done' ? of : kind === 'now' ? Math.min(of - 1, Math.round((percent / 100) * of)) : 0);

/** Where the `n` houses of a chapter stand on the quay, left of the lighthouse: `{ x, w, h }`, `x` the left wall. */
export function quayLayout(n) {
  const gap = 12;
  const w = (1018 - n * gap) / Math.max(1, n);
  const wide = Math.min(w, 320);
  const tall = n > 4 ? TALL.many : TALL.few;
  return Array.from({ length: n }, (_, k) => ({ x: 44 + k * (w + gap) + (w - wide) / 2, w: wide, h: tall[k % tall.length] }));
}

/**
 * A lesson's house. `kind`: `done` (every window lit, a tick), `now` (a flag, its sign lit), `todo`, `soon` (its walls
 * pale, its door shut). `note`: a word on the door's lintel (« Bientôt »).
 */
export function house({ k, number, title, kind, percent = 0, x, w, h, note = '', flag = kind === 'now' }) {
  const c = x + w / 2;
  const off = kind === 'soon' || kind === 'todo';
  const { size, lines } = fitText(title, w - 34, 6, 21);
  const signH = lines.length * size * 1.1 + 22;
  const tall = Math.max(h, 100 + signH + 12 + 92);
  const y = QUAY_Y - tall;
  const win = Math.min(44, w * 0.2);
  const lit = litOf(kind, percent, 3);
  const fill = HUE[k % HUE.length];
  return (
    ROOF[k % ROOF.length](x, w, y) +
    bx(x, y, w, tall, 6, off ? pale(fill, kind === 'soon' ? 22 : 45) : fill) +
    numberDisc(number, c, y - 22, 24, flag ? LIT : CARD) +
    [0.2, 0.5, 0.8].map((f, i) => pane(x + w * f - win / 2, y + 26, win, 56, i < lit)).join('') +
    `<g class="pt-sign">${bx(x + 10, y + 100, w - 20, signH, 10, flag ? LIT : CARD)}${text(lines, c, y + 106 + size, size)}</g>` +
    pa(`M${c - 28} ${QUAY_Y}V${QUAY_Y - 62}Q${c - 28} ${QUAY_Y - 88} ${c} ${QUAY_Y - 88}T${c + 28} ${QUAY_Y - 62}V${QUAY_Y}Z`, off ? CARD : 'var(--k1)') +
    ci(c + 16, QUAY_Y - 38, 3, off ? 'var(--ink)' : CARD) +
    (w > 200 ? [0.17, 0.83].map((f) => pane(x + w * f - 23, QUAY_Y - 92, 46, 58, kind === 'done')).join('') : '') +
    (note ? `${bx(x + 8, QUAY_Y - 40, w - 16, 30, 10, CARD)}${small(note, c, QUAY_Y - 19, 'middle', fitText(note, w - 26, 1, 16, 12).size)}` : '') +
    (kind === 'done' ? tick(x + w - 6, y + 4, 19) : '') +
    (flag ? pa(`M${x + w - 22} ${y - 4}V${y - 76}L${x + w + 18} ${y - 60}L${x + w - 22} ${y - 44}`, 'var(--acc)') : '')
  );
}

/** The lighthouse at the end of the quay: the summary of the chapter (or a light that is not on yet). */
export const lighthouse = (words) =>
  pa(`M1092 ${QUAY_Y}L1108 250H1172L1188 ${QUAY_Y}Z`, CARD) +
  pa(`M1099 ${QUAY_Y - 110}H1181L1177 ${QUAY_Y - 180}H1103ZM1106 310H1174L1172 250H1108Z`, 'var(--c3)') +
  bx(1098, 210, 84, 40, 6, words ? LIT : pale('var(--c4)', 45)) +
  pa('M1090 210 1140 164 1190 210Z', 'var(--k1)') +
  (words ? `<g class="pt-sign">${bx(1068, 388, 144, 66, 12, CARD)}${text(words, 1140, 415, 21)}</g>` : '') +
  bx(1120, QUAY_Y - 52, 40, 52, 8, 'var(--k1)');
export const LIGHTHOUSE_X = 1140;

/* ---------- « Aujourd'hui »: the same port, one house, the boat that waits ---------- */
export const HOME_HOUSE = { x: 760, w: 360, h: 400 };
/** The lamps along the quay's edge: one per step of the lesson, lit when it is done. */
export function lamps(total, done) {
  const n = Math.min(total, 14);
  const gap = Math.min(54, 560 / Math.max(1, n));
  const from = HOME_HOUSE.x + HOME_HOUSE.w / 2 - ((n - 1) * gap) / 2;
  return Array.from({ length: n }, (_, k) => {
    const lit = k < done;
    return `${lit ? ci(from + k * gap, QUAY_Y + 23, 17, CARD, 'stroke="none" opacity=".8"') : ''}${ci(from + k * gap, QUAY_Y + 23, 10, lit ? 'var(--k2)' : CARD)}`;
  }).join('');
}
const BUOY = { done: 'var(--s5)', today: LIT, missed: 'var(--c3)', planned: CARD };
/** A session of his week, a buoy on the water: its day, its state. */
export const buoy = (x, y, day, tone) =>
  `<g class="pt-buoy" style="--d:${-x / 90}s">${pa(`M${x - 30} ${y + 16}Q${x} ${y + 30} ${x + 30} ${y + 16}L${x + 22} ${y - 4}H${x - 22}Z`, 'var(--c3)')}${pa(`M${x} ${y - 4}V${y - 16}`)}${ci(x, y - 34, 19, BUOY[tone] ?? CARD)}${tone === 'done' ? pa(`M${x - 8} ${y - 34}l6 6 11-12`, 'none', 'stroke="#fff" stroke-width="4.5"') : ''}</g>${small(day, x, y + 48, 'middle', 17)}`;

/* ---------- the islands of the year ---------- */
/** One plant per lesson: a tree when it is finished, a sprout when it is to come, a seed when it is not there yet. */
function plant(x, y, kind, r = 27) {
  const shade = `<ellipse cx="${x}" cy="${y + 1}" rx="${r * 0.75}" ry="${r * 0.2}" fill="var(--on)" stroke="none" opacity=".16"/>`;
  if (kind === 'done')
    return `${shade}<path d="M${x} ${y}V${y - r}" fill="none" stroke-width="6"/><circle cx="${x}" cy="${y - r * 1.7}" r="${r}" fill="var(--s5)"/>`;
  if (kind === 'soon') return `${shade}<ellipse cx="${x}" cy="${y - 5}" rx="10" ry="7" fill="var(--card)" stroke-width="2.5"/>`;
  return `${shade}<g class="pt-sprout" stroke-width="${kind === 'now' ? 3.5 : 2.5}"><path d="M${x} ${y}V${y - r * 0.6}" fill="none"/><path d="M${x} ${y - r * 0.5}c${-r * 0.65} 0 ${-r * 0.7} ${-r * 0.5} ${-r * 0.65} ${-r * 0.55}c${r * 0.55} 0 ${r * 0.65} ${r * 0.3} ${r * 0.65} ${r * 0.55}Zc${r * 0.65} 0 ${r * 0.7} ${-r * 0.5} ${r * 0.65} ${-r * 0.55}c${-r * 0.55} 0 ${-r * 0.65} ${r * 0.3} ${-r * 0.65} ${r * 0.55}Z" fill="var(--c1)"/></g>`;
}
const SPOTS = {
  1: [[0, 20]],
  2: [[-60, 14], [64, 34]],
  3: [[-112, 30], [0, 0], [112, 44]],
  4: [[-134, 16], [-44, 60], [40, 0], [132, 42]],
  5: [[-146, 14], [-74, 64], [0, -2], [74, 64], [146, 20]],
  6: [[-152, 12], [-92, 62], [-32, 4], [30, 66], [90, 4], [152, 44]],
};
const spotsOf = (n) =>
  SPOTS[n] ?? Array.from({ length: n }, (_, k) => [-156 + (312 * k) / (n - 1), k % 2 ? 62 : 6]);
const coast = (x, y, w, h, dy, f) =>
  `<path d="M${x - w} ${y + dy}C${x - w * 1.02} ${y - h * 0.8 + dy} ${x - w * 0.4} ${y - h * 1.15 + dy} ${x + w * 0.1} ${y - h + dy}S${x + w * 1.05} ${y - h * 0.5 + dy} ${x + w} ${y + h * 0.1 + dy} ${x + w * 0.3} ${y + h * 1.1 + dy} ${x - w * 0.2} ${y + h + dy} ${x - w * 0.98} ${y + h * 0.7 + dy} ${x - w} ${y + dy}Z" fill="${f}"/>`;
const GROUND = { full: 'var(--c1)', now: 'color-mix(in srgb,var(--c1) 55%,var(--sand))', off: 'var(--sand)' };

const GAP = 540;
/** Where the island `k` stands on the sea, and where the boat moors beside it. */
export const isleAt = (k) => [350 + k * GAP, 294 + Math.sin(k * 1.9 + 0.6) * 46];
export const mooring = (k) => [isleAt(k)[0] - 277, isleAt(k)[1] + 40];
/**
 * A chapter's island: its plants, its sign. `look`: `full` (every lesson finished), `now` (started, or the one he is in),
 * `off`; `kinds`: the state of each lesson; `line`: what the sign says under the title.
 */
export function isle({ k, number, title, look, kinds, line }) {
  const [x, y] = isleAt(k);
  const lines = wrapText(title, 25);
  const signY = y + 146;
  const spots = spotsOf(kinds.length);
  return (
    coast(x, y, 212, 106, 21, 'var(--c2)') +
    coast(x, y, 212, 106, 0, GROUND[look]) +
    kinds
      .map((kind, i) => [kind, spots[i]])
      .sort((a, b) => a[1][1] - b[1][1])
      .map(([kind, [dx, dy]]) => plant(x + dx, y + dy, kind))
      .join('') +
    `<g class="pt-sign">${bx(x - 158, signY, 316, lines.length * 27 + 48, 16, CARD)}</g>` +
    ci(x - 170, signY + 4, 23, look === 'full' ? 'var(--k2)' : CARD) +
    text(number, x - 170, signY + 12, 22, look === 'full' ? 'style="fill:#fff"' : '') +
    text(lines, x, signY + 32, 24) +
    small(line, x, signY + 27 * lines.length + 33, 'middle', 17)
  );
}
/** The sea of the year: its waves and the dotted way from island to island, blue as far as the island `upTo`. */
export function archipelago(n, upTo) {
  const way = (to) => {
    const d = [`M${mooring(0).join(' ')}`];
    for (let k = 0; k < to; k++) {
      const [x, y] = mooring(k);
      const [X, Y] = mooring(k + 1);
      d.push(`C${x + 160} ${y - 40} ${X - 160} ${Y + 40} ${X} ${Y}`);
    }
    return d.join('');
  };
  const span = n * GAP + 900;
  const waves = Array.from({ length: n * 6 }, (_, k) => {
    const x = ((k * 613) % span) - 400;
    const y = 120 + ((k * 197) % 700);
    return pa(`M${x} ${y}q12-11 24 0t24 0`, 'none', 'stroke="#fff" stroke-width="4" opacity=".7"');
  }).join('');
  const dots = (d, colour) => pa(d, 'none', `stroke="${colour}" stroke-width="6" stroke-dasharray="3 16"`);
  // the foam round each island belongs to the sea: the boat passes over it, then behind the island
  const foam = Array.from({ length: n }, (_, k) => {
    const [x, y] = isleAt(k);
    return `<ellipse cx="${x}" cy="${y + 29}" rx="231" ry="119" fill="#fff" stroke="none" opacity=".5"/>`;
  }).join('');
  return waves + foam + dots(way(n - 1), '#fff') + (upTo > 0 ? dots(way(upTo), 'var(--k1)') : '');
}
export const isleSpan = (n) => isleAt(n - 1)[0] + 270;

/* ---------- a lesson's home: the console on the desk ---------- */
export const desk = () => bx(-1200, 452, 3700, 1100, 0, 'var(--c2)') + pa('M-1200 474H2500', 'none', 'opacity=".3"');
const cartridge = (x, y, w, h, f) =>
  pa(`M${x} ${y + 18}Q${x} ${y} ${x + 18} ${y}H${x + w - 18}Q${x + w} ${y} ${x + w} ${y + 18}V${y + h}H${x}Z`, f) +
  pa(`M${x + w * 0.3} ${y + 14}H${x + w * 0.7}`, 'none', 'opacity=".5"');
/** The console: the lesson's number on its cartridge, a lamp per step, the big key on its screen. */
export const console8 = ({ k, number, steps, done, label, line }) =>
  cartridge(534, 102, 190, 100, HUE[k % HUE.length]) +
  numberDisc(number, 629, 136, 19) +
  pa('M300 196Q300 160 336 160H922Q958 160 958 196V400Q958 486 872 486H386Q300 486 300 400Z', 'var(--c1)') +
  pa('M300 400Q300 486 386 486H872Q958 486 958 400V418Q958 506 872 506H386Q300 506 300 418Z', 'var(--s5)') +
  bx(430, 184, 398, 272, 24, 'var(--k1)') +
  bx(448, 202, 362, 236, 14, pale('var(--c4)', 70)) +
  playDisc(629, 284, 64) +
  text(label, 629, line ? 396 : 412, 34) +
  (line ? small(line, 629, 423, 'middle', 18) : '') +
  pa('M352 290H372V270H394V290H414V312H394V332H372V312H352Z', CARD) +
  ci(878, 330, 19, 'var(--c3)') +
  ci(912, 282, 19, LIT) +
  Array.from({ length: Math.min(steps, 15) }, (_, i) =>
    ci(340 + (i % 5) * 18, 200 + Math.floor(i / 5) * 18, 7, i < done ? 'var(--k2)' : CARD, 'stroke-width="3"'),
  ).join('') +
  [0, 1, 2].map((i) => pa(`M${872 + i * 14} 400V420`, 'none', 'stroke-width="5"')).join('');

const plate = (name, line, x, y) =>
  `<g class="pt-sign">${bx(x, y, 226, 66, 16, CARD)}${text(name, x + 18, y + 30, 26, '', 'start')}${small(line, x + 18, y + 53, 'start', fitText(line, 200, 1, 16, 12).size)}</g>`;
/** The three rooms beside the game, each a thing on the desk with its plate. */
export const ROOM = {
  revision: (line) =>
    `<g transform="rotate(-14 110 620)">${bx(62, 546, 88, 122, 12, 'var(--c5)')}</g><g transform="rotate(-3 110 620)">${bx(66, 544, 88, 122, 12, 'var(--c3)')}</g><g class="pt-card1"><g transform="rotate(9 110 620)">${bx(70, 544, 88, 122, 12, CARD)}${text('?', 114, 626, 62)}</g></g>${plate('Révision', line, 184, 574)}`,
  labo: (line) =>
    `${gear(566, 566, 24)}${pa('M452 668H590', 'none', 'stroke-width="7"')}${emblem('labo', 452, 552, 116)}${plate('Mon labo', line, 600, 574)}`,
  entrainement: (line) =>
    `${pa('M872 540H946L976 570V676H872Z', CARD)}${pa('M946 540V570H976')}${pa('M888 574H930M888 594H960M888 614H944', 'none', 'opacity=".45"')}${emblem('brevet', 914, 606, 78)}${plate('Espace brevet', line, 1000, 574)}`,
};

/* ---------- « Je m'entraîne »: the wheel ---------- */
const INK = '#1d2036';
// prettier-ignore
const ACTIVITY = {
  games: '<path d="M18 20H46Q58 20 61 46 60 58 51 54L43 45H21L13 54Q4 58 3 46 6 20 18 20Z" fill="#c4b5fd"/><path d="M19 28V38M14 33H24"/><path d="M42 29v.1M49 35v.1" stroke-width="7"/>',
  atelier: '<path d="M28 4H36L38 12 45 15 52 11 57 17 53 24 56 31 63 33V39L55 42 52 48 55 55 49 60 42 56 36 59 34 63H28L26 58 19 55 12 59 7 53 11 46 8 40 1 38V31L9 29 12 22 8 15 14 10 21 14 26 11Z" fill="#a7f0cb"/><circle cx="32" cy="35" r="10" fill="#fff"/>',
  compass: '<circle cx="32" cy="34" r="28" fill="#fff"/><path d="M42 18 37 39 32 34Z" fill="#ff8fa8"/><path d="M42 18 27 29 32 34Z" fill="#ff8fa8"/><path d="M22 50 27 29 32 34Z" fill="#8be9f7"/><path d="M22 50 37 39 32 34Z" fill="#8be9f7"/><path d="M32 6V1"/>',
  riddles: '<path d="M34 24 62 6V56L34 42Z" fill="#ffd25e" stroke-dasharray="5 6"/><path d="M4 26H24V40H4Z" fill="#6d66f0"/><path d="M24 22H35V44H24Z" fill="#fff"/><path d="M10 26V21H16V26" fill="#ff8fa8"/>',
  testEve: '<path d="M22 16V9Q22 3 32 3T42 9V16"/><path d="M10 63V30Q10 14 26 14H38Q54 14 54 30V63Z" fill="#a5b4fc"/><path d="M17 40H47V63H17Z" fill="#fff"/><path d="M17 47H47M32 47V53"/>',
  brevet: '<path d="M17 6H47V24Q47 42 32 42T17 24Z" fill="#ffd25e"/><path d="M17 12H6Q6 28 18 29M47 12H58Q58 28 46 29M32 42V52"/><path d="M18 52H46V63H18Z" fill="#0b2a6f"/>',
  challenge: '<path d="M25 4H39M32 4V12" /><circle cx="32" cy="38" r="25" fill="#fff"/><path d="M32 38V22M32 38 43 45" stroke-width="4"/>',
};
const iconOf = (inner) =>
  `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${inner}</g>`;
/** An activity's picture (a box of 68, from −2). */
export const activityIcon = (id) => iconOf(ACTIVITY[id] ?? ACTIVITY.atelier);

const WHEEL_R = 316;
const SLICE = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)', 'var(--s6)'];
const polar = (deg, r) => [Math.cos((deg * Math.PI) / 180) * r, Math.sin((deg * Math.PI) / 180) * r];
/** The angle at the middle of the slice `k` of `n`, the wheel at rest. */
export const sliceAngle = (k, n) => (360 / n) * k;
/** A slice: its path, where its picture stands, its name. */
export function slice(k, n, id, name) {
  const half = 180 / n;
  const mid = sliceAngle(k, n);
  const [x1, y1] = polar(mid - half, WHEEL_R);
  const [x2, y2] = polar(mid + half, WHEEL_R);
  const [cx, cy] = polar(mid, WHEEL_R * 0.6);
  const lines = wrapText(name, 10);
  const ic = n > 6 ? 64 : 80;
  const edge = n > 2 ? 'L' : `A${WHEEL_R} ${WHEEL_R} 0 1 1 `;
  const d = n === 1 ? `M0 ${-WHEEL_R}a${WHEEL_R} ${WHEEL_R} 0 1 1-.1 0Z` : `M0 0L${x1.toFixed(1)} ${y1.toFixed(1)}${edge}${x2.toFixed(1)} ${y2.toFixed(1)}Z`;
  const path = pa(d, SLICE[k % SLICE.length], 'stroke="var(--on)" stroke-width="4" stroke-linejoin="round"');
  const up = `<svg x="${-ic / 2}" y="${lines.length > 1 ? -ic * 0.84 : -ic * 0.7}" width="${ic}" height="${ic}" viewBox="-2 -2 68 68">${activityIcon(id)}</svg>${text(lines, 0, lines.length > 1 ? 38 : 50, n > 6 ? 18 : 21)}`;
  return { path, up, cx, cy, out: polar(mid, 13) };
}
/** The wheel's hub with Zéro, and the pointer at its left. */
export const wheelHub = (hat) =>
  `<circle r="64" fill="var(--card)" stroke="var(--on)" stroke-width="4"/>${zeroAt('hello', hat, -46, -54, 92)}${pa('M-344-30-282 0-344 30Z', 'var(--acc)', 'stroke="var(--on)" stroke-width="4" stroke-linejoin="round"')}`;

/* ---------- « Moi »: the pages behind it ---------- */
// prettier-ignore
const PAGE = {
  cahier: '<path d="M12 6H50Q54 6 54 10V54Q54 58 50 58H12Z" fill="#8edbe8"/><path d="M12 6V58"/><path d="M6 16H16M6 32H16M6 48H16"/><path d="M24 18H44V30H24Z" fill="#fff"/><path d="M26 42H42"/>',
  classe: '<circle cx="20" cy="22" r="9" fill="#ffb59b"/><circle cx="45" cy="22" r="9" fill="#ffdf8f"/><path d="M4 54C4 40 12 35 20 35S34 40 34 54Z" fill="#a9df80"/><path d="M34 54C34 42 38 35 46 35S61 40 61 54Z" fill="#d0bff4"/>',
  compte: '<path d="M6 12H58V52H6Z" fill="#d0bff4"/><circle cx="21" cy="28" r="6.5" fill="#fff"/><path d="M11 45C12 38 16 37 21 37S30 38 31 45Z" fill="#fff"/><path d="M38 25H51M38 34H51M38 43H46"/>',
};
export const pageIcon = (id) => iconOf(PAGE[id] ?? PAGE.cahier);

/** The size of the big words of « Aujourd'hui »: a title of any length holds in its 620 px, on three lines at most. */
export const headSize = (title) => (title.length <= 42 ? 54 : title.length <= 60 ? 46 : 40);
