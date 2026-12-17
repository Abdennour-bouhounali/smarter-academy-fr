/**
 * THE DRAWINGS OF « CONTRÔLE DEMAIN » (founder, 2026-12-17: the port) — his school bag on his desk, and what goes in it.
 * Pure SVG strings coloured by the variables of `port.css`.
 */
import { zeroAt } from '../hub/portZero';
import { emblem } from './planArt';

const CARD = 'var(--card)';
const bx = (x, y, w, h, r, f, e = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;

const DESK_Y = 548;
/** The desk, as wide and as deep as the window. */
export const desk = () =>
  bx(-1200, DESK_Y, 3700, 1100, 0, 'var(--c2)') + pa(`M-1200 ${DESK_Y + 22}H2500`, 'none', 'opacity=".3"');

/** Zéro on the desk, his feet at (x, y). */
export const zeroOnDesk = (pose, hat, x, y, w) => zeroAt(pose, hat, x - w / 2, y - w * 0.985, w);

/** What goes in the bag, one by one: where each thing sticks out (the bag's own units), its turn. */
const THINGS = [
  ['revision', 14, 2, 78, -6],
  ['practice', 78, -22, 84, 0],
  ['point', 148, 12, 70, 8],
];
const thing = ([kind, x, y, size, turn], k) =>
  `<g class="pt-pack" style="--k:${k}"><g transform="rotate(${turn} ${x + size / 2} ${y + size / 2})">${emblem(kind, x, y, size)}</g></g>`;
/** The name of a thing over it: it comes with the thing. */
const tag = (name, k) =>
  `<g class="pt-pack" style="--k:${k}"><text class="pt-u" x="${THINGS[k][1] + THINGS[k][3] / 2 + [-16, 0, 18][k]}" y="${[-14, -40, -14][k]}" font-size="14" text-anchor="middle">${name}</text></g>`;

/** The bag standing at (x, y), `scale` 1: 234 wide, 270 high. `names`: the things packed in it, or none yet. */
export const bag = (x, y, scale, names = null) =>
  `<g transform="translate(${x} ${y}) scale(${scale}) translate(-117 -280)">` +
  pa('M86 44Q86 16 117 16T148 44', 'none', 'stroke-width="7"') +
  pa('M22 110Q22 40 117 40T212 110V140H22Z', 'var(--k1)') +
  (names ? THINGS.map(thing).join('') + names.map(tag).join('') : '') +
  bx(-4, 150, 34, 104, 14, 'var(--c4)') +
  bx(204, 150, 34, 104, 14, 'var(--c4)') +
  bx(14, 84, 206, 196, 30, 'var(--c5)') +
  pa('M14 124V110Q14 84 44 84H190Q220 84 220 110V124Q170 150 117 150T14 124Z', 'color-mix(in srgb,var(--c5) 60%,var(--card))') +
  bx(44, 176, 146, 84, 16, 'var(--c1)') +
  pa('M44 200H190') +
  bx(104, 134, 26, 34, 7, 'var(--s6)') +
  bx(106, 192, 22, 18, 5, CARD) +
  '</g>';
