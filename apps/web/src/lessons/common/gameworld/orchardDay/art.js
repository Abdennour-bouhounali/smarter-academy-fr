/**
 * « La journée au verger » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK, RED } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), in his green picker's cap. */
export const face = () => `<circle cx="32" cy="7" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M5 32q0 -24 27 -24q27 0 27 24z" fill="#1f9d6b" stroke="${INK}" stroke-width="2.5"/>
  <path d="M44 28h18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <rect x="12" y="31" width="40" height="20" rx="9" fill="${INK}"/>
  <rect x="19" y="34" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="34" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** A small stack of n crates, its bottom at (x, y), 9 px a crate (12 crates stay under the labels). */
const mini = (x, y, n) =>
  `${Array.from({ length: n }, (_, k) => `<rect x="${x - 9}" y="${y - (k + 1) * 9}" width="18" height="8" rx="2" fill="#f2d9a8" stroke="#9a6a2c" stroke-width="1.5"/>`).join('')}
  <circle cx="${x}" cy="${y - n * 9 - 3}" r="3" fill="${RED}"/>`;

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the two teams' stacks, side by
 * side on the grass, the same mean written above. Nothing of the answer: no range, no ribbon.
 */
export const hookBox = '0 0 400 180';
export const hook = () => {
  const team = (x0, s, name) =>
    `${s.map((n, i) => mini(x0 + i * 26, 150, n)).join('')}
    <text x="${x0 + 52}" y="172" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">${name}</text>`;
  return `<rect width="400" height="180" rx="14" fill="#f2f7fd"/>
  <rect y="150" width="400" height="30" fill="#e9e1cf"/>
  ${team(40, [6, 7, 8, 7, 7], 'Pommes')}${team(256, [2, 12, 7, 11, 3], 'Poires')}
  <text x="92" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#4a5578">moyenne 7</text>
  <text x="308" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#4a5578">moyenne 7</text>`;
};

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (by the stacks, at the barn, at the contest). */
export const placeMode = () => '';
