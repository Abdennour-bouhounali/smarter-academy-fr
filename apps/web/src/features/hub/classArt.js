/**
 * THE SCHOOL ON THE QUAY (« Ma classe »; founder, 2026-12-17) — one wide building: a wing whose wall carries a notice or
 * his teacher's advice, and the entrance under the clock. Pure SVG strings coloured by the variables of `port.css`, like
 * `portArt.js`; universal: nothing of a lesson.
 */
import { boat, cloud, harbour } from './portArt';

const CARD = 'var(--card)';
const WALL = 'var(--c5)';
const FLOOR = 574;
const bx = (x, y, w, h, r, f, e = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const pane = (x, y, w, h, lit) =>
  bx(x, y, w, h, 13, lit ? 'var(--s6)' : 'color-mix(in srgb,var(--c4) 45%,var(--card))') +
  pa(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.55}H${x + w}`);

/** The middle of the entrance, where its door, its sign and its lock stand. */
const DOOR_X = 958;
/** A door with a round top, `w` wide, its head at `top`. */
const door = (top, w, r) =>
  pa(
    `M${DOOR_X - w / 2} ${FLOOR}V${top + r}Q${DOOR_X - w / 2} ${top} ${DOOR_X - w / 2 + r} ${top}H${DOOR_X + w / 2 - r}Q${DOOR_X + w / 2} ${top} ${DOOR_X + w / 2} ${top + r}V${FLOOR}Z`,
    'var(--k1)',
  );

/** The great door of one who must still say yes: the code lock, or what the server asks, is laid over it. */
const shut = () => door(222, 456, 56);
/** The door of his class: two leaves, a window on each side. */
const own = () =>
  door(452, 132, 40) +
  pa(`M${DOOR_X} 454V${FLOOR}`) +
  ci(DOOR_X - 13, 520, 3.5, CARD) +
  ci(DOOR_X + 13, 520, 3.5, CARD) +
  [752, 820, 1048, 1116].map((x) => pane(x, 478, 48, 60, true)).join('');

/** @param {{ inClass: boolean, gate: boolean, hat: string }} p  `gate`: the great door, with what he must accept */
export const school = ({ inClass, gate, hat }) =>
  cloud(430, 62, 0.9) +
  cloud(660, 34, 0.6) +
  // its own waves: none under Zéro's words nor under the quiet links
  harbour(-600, 1225) +
  [
    [700, 690],
    [820, 660],
    [930, 694],
  ]
    .map(([x, y]) => pa(`M${x} ${y}q14-13 28 0t28 0`, 'none', 'stroke="#fff" stroke-width="5"'))
    .join('') +
  // the wing, its roof
  bx(44, 130, 690, FLOOR - 130, 6, WALL) +
  pa('M34 132L58 102H734V132Z', 'var(--c3)') +
  // the entrance: its gable, its clock, its flag
  pa('M1146 132V36L1190 54 1146 72', 'var(--acc)') +
  bx(716, 130, 484, FLOOR - 130, 6, WALL) +
  pa(`M704 132L${DOOR_X} 20L1212 132Z`, 'var(--c3)') +
  ci(DOOR_X, 88, 30, CARD) +
  pa(`M${DOOR_X} 88V70M${DOOR_X} 88L${DOOR_X + 13} 95`, 'none', 'stroke-width="4"') +
  // over the great door: its windows, or the sign of his class
  (gate && !inClass ? [780, 860, 1008, 1088].map((x) => pane(x, 148, 48, 58, false)).join('') : '') +
  (gate ? shut() : own()) +
  // the low windows of the wing, right of the glasses
  (inClass && !gate ? [560, 636].map((x) => pane(x, 492, 48, 60, true)).join('') : '') +
  `<g transform="translate(112 674)">${boat(hat)}</g>`;

/** The glasses: what his teacher sees (a box of 130 × 76). */
export const glasses = () =>
  pa('M10 26Q14 8 30 8M120 26Q116 8 100 8') +
  ci(34, 42, 25, 'var(--bg)') +
  ci(96, 42, 25, 'var(--bg)') +
  pa('M58 38Q65 30 72 38') +
  ci(38, 44, 9, 'var(--on)') +
  ci(100, 44, 9, 'var(--on)') +
  ci(41, 41, 2.5, '#fff', 'stroke="none"') +
  ci(103, 41, 2.5, '#fff', 'stroke="none"');
