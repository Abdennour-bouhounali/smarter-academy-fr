/**
 * THE DRAWINGS OF « TON PLAN » (founder, 2026-12-17: the port) — the quay where today's session waits as crates under a
 * crane, the lighthouse of the brevet, the buoys of his week from Monday to Sunday. Pure SVG strings coloured by the
 * variables of `port.css`, like `portArt.js`.
 */
import { zeroAt } from '../hub/portZero';
import { fitText } from '../hub/portArt';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const CARD = 'var(--card)';
const LIT = 'var(--s6)';
const HUE = ['var(--c1)', 'var(--c4)', 'var(--c3)', 'var(--c5)'];
const pale = (c, p) => `color-mix(in srgb,${c} ${p}%,${CARD})`;
const bx = (x, y, w, h, r, f, e = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const words = (lines, x, y, size, cls = 'pt-u', extra = '') =>
  `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="middle" ${extra}>${[]
    .concat(lines)
    .map((line, k) => `<tspan x="${x}" dy="${k ? size * 1.1 : 0}">${esc(line)}</tspan>`)
    .join('')}</text>`;
const tick = (x, y, r) =>
  `<g transform="translate(${x} ${y}) scale(${r / 20})">${ci(0, 0, 20, 'var(--k2)')}${pa('M-9 1-3 7 9-6', 'none', 'stroke="#fff" stroke-width="4.5"')}</g>`;

/* ---------- the quay and the sea ---------- */
/** The floor of the quay, and where it starts: the words stand left of it. */
const FLOOR = 404;
const QUAY_X = 568;
// both run far past the stage: a wider or a taller window shows more of them
export const planHarbour = () =>
  bx(-1200, FLOOR + 38, 3700, 1100, 0, 'var(--c4)') +
  [
    [40, 478],
    [36, 702],
    [1120, 524],
    [-190, 560],
    [-420, 640],
    [1330, 600],
    [1480, 500],
  ]
    .map(([x, y]) => pa(`M${x} ${y}q14-13 28 0t28 0`, 'none', 'stroke="#fff" stroke-width="5"'))
    .join('') +
  bx(QUAY_X, FLOOR, 2500, 44, 0, 'var(--c2)') +
  Array.from({ length: 16 }, (_, k) =>
    pa(`M${QUAY_X + 46 + k * 90} ${FLOOR + 4}V${FLOOR + 40}`, 'none', 'opacity=".25"'),
  ).join('');

/** The lighthouse of the brevet, at the end of the quay: its sign says how far it is. */
export const brevetLight = (name, line) =>
  pa(`M1132 ${FLOOR}L1143 190H1199L1210 ${FLOOR}Z`, CARD) +
  pa(`M1138 ${FLOOR - 106}H1204L1207 ${FLOOR - 52}H1135ZM1141 232H1201L1199 190H1143Z`, 'var(--c3)') +
  bx(1136, 156, 70, 34, 5, LIT) +
  pa('M1128 156 1171 118 1214 156Z', 'var(--k1)') +
  `<g class="pt-sign">${bx(1100, 244, 142, 62, 12, CARD)}</g>` +
  words(name, 1171, 270, 20) +
  words(line, 1171, 293, 16, 'pt-v');

/** The crane over the crates; `hookX`, `hookY`: the crate it holds (its top), or nothing under the hook. */
export const crane = (hookX, hookY) =>
  pa(`M1062 ${FLOOR}V128M1090 ${FLOOR}V128`, 'none') +
  bx(1060, 128, 32, FLOOR - 128, 3, 'var(--c5)') +
  pa(
    Array.from({ length: 5 }, (_, k) => `M1060 ${178 + k * 46}L1092 ${154 + k * 46}`).join(''),
    'none',
    'stroke-width="2.5"',
  ) +
  bx(590, 116, 516, 18, 4, 'var(--c5)') +
  bx(1088, 108, 32, 46, 4, 'var(--k1)') +
  `<g class="pt-hook" style="transform:translateX(${hookX}px)">${pa(`M0 134V${hookY - 22}`)}${bx(-12, 128, 24, 12, 4, 'var(--k1)')}${pa(`M0 ${hookY - 24}V${hookY - 12}q0 10-9 8`, 'none', 'stroke-width="5"')}</g>`;

/* ---------- a crate per step of the session ---------- */
/** One emblem per kind of step, the same on every page (a box of 64). */
// prettier-ignore
const EMBLEM = {
  lesson: bx(4, 14, 56, 36, 11, 'var(--c1)') + bx(17, 20, 30, 24, 5, CARD) + pa('M28 26V38L38 32Z', 'var(--k2)') + ci(10.5, 32, 2, CARD) + ci(53.5, 32, 2, CARD),
  practice: `<g transform="rotate(42 32 32)">${bx(25, 2, 14, 10, 3, 'var(--c3)')}${bx(25, 12, 14, 34, 0, LIT)}${pa('M25 46H39L32 60Z', CARD)}${pa('M32 12V46', 'none', 'stroke-width="2"')}</g>`,
  point: ci(32, 32, 25, CARD) + pa('M32 13 39 32H25Z', 'var(--c3)') + pa('M32 51 39 32H25Z', 'var(--c4)') + ci(32, 32, 2.5, 'var(--on)'),
  game: pa('M18 18H46Q60 18 61 40 60 52 51 48L44 41H20L13 48Q4 52 3 40 4 18 18 18Z', 'var(--c5)') + pa('M20 24V34M15 29H25', 'none', 'stroke-width="4"') + ci(43, 33, 3.2, LIT) + ci(50, 26, 3.2, 'var(--c3)'),
  revision: `<g transform="rotate(-12 26 34)">${bx(9, 12, 32, 42, 5, 'var(--c5)')}</g><g transform="rotate(8 38 34)">${bx(22, 11, 32, 42, 5, CARD)}${pa('M29 22H47M29 30H47M29 38H40', 'none', 'stroke-width="2.6"')}</g>`,
};
export const emblem = (kind, x, y, s) =>
  `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64" overflow="visible">${EMBLEM[kind] ?? EMBLEM.lesson}</svg>`;

const TALL = 158;
/** Where the `n` crates of a session stand on the quay: `{ x, w }`. */
export function crateLayout(n) {
  const gap = 12;
  const w = Math.min(138, (456 - (n - 1) * gap) / Math.max(1, n));
  const from = 586 + (456 - (n * w + (n - 1) * gap)) / 2;
  return Array.from({ length: n }, (_, k) => ({ x: from + k * (w + gap), w, y: FLOOR - TALL }));
}
/** A step's crate. `state`: '' (the session is not started), `past` (loaded), `current`, `next`. */
export function crate({ x, w, k, kind, name, minutes, state = '' }) {
  const y = FLOOR - TALL;
  const c = x + w / 2;
  const hue = HUE[k % HUE.length];
  const off = state === 'past' || state === 'next';
  const said = fitText(name, w - 10, 1, 18, 13);
  return (
    bx(x, y, w, TALL, 8, off ? pale(hue, 40) : hue) +
    pa(`M${x} ${y + 20}H${x + w}M${x + 14} ${y + 20}V${y + 80}M${x + w - 14} ${y + 20}V${y + 80}`, 'none', 'opacity=".35"') +
    emblem(kind, c - 27, y + 23, 54) +
    `<g class="pt-sign">${bx(x + 7, y + 84, w - 14, 66, 10, state === 'current' ? LIT : CARD)}</g>` +
    words(said.lines, c, y + 113, said.size) +
    words(minutes, c, y + 142, 15, 'pt-v') +
    (state === 'past' ? tick(x + w - 8, y + 6, 17) : '')
  );
}

/* ---------- on the water ---------- */
/** Zéro's boat at (x, y), and the crates already loaded in it. */
const LOAD = [
  [29, -35, 'var(--c1)'],
  [-53, -35, 'var(--c2)'],
  [29, -57, 'var(--c5)'],
  [-53, -57, 'var(--c6)'],
];
export const planBoat = (hat, x, y, scale, loaded = 0, pose = 'hello') =>
  `<g transform="translate(${x} ${y}) scale(${scale})"><g class="pt-bob">${LOAD.slice(0, loaded).map(([dx, dy, f]) => bx(dx, dy, 24, 22, 3, f, 'stroke-width="2.2"') + pa(`M${dx} ${dy + 6}h24`, 'none', 'stroke-width="1.6"')).join('')}${zeroAt(pose, hat, -42, -90, 84)}${pa('M-66-14H66L46 26H-46Z', 'var(--c3)')}${pa('M-58 2H58')}</g></g>`;

/** The seven days of his week on the water. */
export const dayX = (k) => 336 + k * 142;
const SEA = 628;
const RING = { done: 'var(--s5)', today: LIT, missed: 'var(--c3)', planned: CARD, later: pale('var(--c4)', 55) };
/**
 * A day of the week: a buoy when it holds a session, a small float when it is free. `lit`: a session is picked and may
 * come here. `test`: the flag of his test.
 */
export function dayBuoy({ k, name, tone, picked = false, lit = false, test = null }) {
  const x = dayX(k);
  const label = words(name, x, SEA + 62, tone === 'free' ? 17 : 19, tone === 'free' ? 'pt-v' : 'pt-u', 'style="fill:var(--on)"');
  const pole = tone === 'free' ? x : x + 36;
  const flag = test
    ? `<g data-plan-flag>${pa(`M${pole} ${SEA + 6}V${SEA - 88}`)}${pa(`M${pole} ${SEA - 88}H${pole + 84}L${pole + 73} ${SEA - 74}L${pole + 84} ${SEA - 60}H${pole}Z`, 'var(--c3)')}${words(test, pole + 37, SEA - 69, 16)}</g>`
    : '';
  if (tone === 'free')
    return `${flag}<g class="pt-buoy" style="--d:${-k * 0.4}s">${ci(x, SEA + 8, lit ? 19 : 12, lit ? LIT : CARD)}${lit ? pa(`M${x - 8} ${SEA + 8}H${x + 8}M${x} ${SEA}V${SEA + 16}`) : ''}</g>${label}`;
  return (
    flag +
    `<g class="pt-buoy" style="--d:${-k * 0.4}s">${pa(`M${x - 42} ${SEA + 20}Q${x} ${SEA + 40} ${x + 42} ${SEA + 20}L${x + 31} ${SEA - 8}H${x - 31}Z`, 'var(--c3)')}${pa(`M${x - 37} ${SEA + 6}H${x + 37}`)}${pa(`M${x} ${SEA - 8}V${SEA - 22}`)}` +
    (picked ? ci(x, SEA - 46, 35, LIT, 'stroke="none"') : '') +
    ci(x, SEA - 46, 27, RING[tone] ?? CARD, `class="pt-ringed"${tone === 'later' ? ' stroke-dasharray="7 7"' : ''}${picked ? ' stroke-width="5"' : ''}`) +
    (tone === 'done'
      ? pa(`M${x - 11} ${SEA - 46}l8 8 15-17`, 'none', 'stroke="#fff" stroke-width="5.5"')
      : tone === 'today'
        ? pa(`M${x - 7} ${SEA - 57}V${SEA - 35}L${x + 12} ${SEA - 46}Z`, 'var(--on)')
        : tone === 'missed'
          ? pa(`M${x + 10} ${SEA - 51}a11 11 0 1 0 1 10M${x + 12} ${SEA - 61}V${SEA - 50}H${x + 1}`, 'none', 'stroke-width="4"')
          : ci(x, SEA - 46, 6, 'var(--on)', 'stroke="none"')) +
    `</g>${label}`
  );
}

/* ---------- what stands on the quay when no crate does ---------- */
/** The session is done: its crates stacked, with the tick over them. */
export const doneStack = (x = 820) =>
  [
    [-104, -96, 'var(--c1)'],
    [4, -96, 'var(--c4)'],
    [-50, -192, 'var(--c3)'],
  ]
    .map(([dx, dy, f]) => bx(x + dx, FLOOR + dy, 100, 96, 8, f) + pa(`M${x + dx} ${FLOOR + dy + 22}h100M${x + dx} ${FLOOR + dy + 74}h100`, 'none', 'opacity=".35"'))
    .join('') + `<g class="pt-ringed">${tick(x, FLOOR - 196, 44)}</g>`;
/** A big compass on its foot: « Ma boussole » is what comes first. */
export const bigCompass = (x = 820) => {
  const y = FLOOR - 152;
  return (
    pa(`M${x - 44} ${FLOOR}L${x - 18} ${y + 92}H${x + 18}L${x + 44} ${FLOOR}Z`, 'var(--c5)') +
    ci(x, y, 108, 'var(--k1)') +
    ci(x, y, 90, CARD) +
    [0, 90, 180, 270].map((a) => pa(`M${x} ${y - 82}V${y - 68}`, 'none', `stroke-width="5" transform="rotate(${a} ${x} ${y})"`)).join('') +
    `<g class="pt-needle" style="transform-origin:${x}px ${y}px">${pa(`M${x} ${y - 62} ${x + 17} ${y}H${x - 17}Z`, 'var(--c3)')}${pa(`M${x} ${y + 62} ${x + 17} ${y}H${x - 17}Z`, 'var(--c4)')}</g>` +
    ci(x, y, 7, 'var(--on)')
  );
};
