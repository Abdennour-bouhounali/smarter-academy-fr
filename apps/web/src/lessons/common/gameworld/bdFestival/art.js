/**
 * « Le festival de la BD » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK, RED } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), his festival badge's yellow on his cheek. */
export const face = () => `<circle cx="32" cy="7" r="6" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="27" width="40" height="20" rx="9" fill="${INK}"/>
  <rect x="19" y="30" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="30" width="8" height="12" rx="4" fill="#6ff0ff"/>
  <rect x="40" y="49" width="14" height="10" rx="2" fill="#ffe08a" stroke="${INK}" stroke-width="1.5"/>`;
export const faceBox = '0 0 64 64';

/** A small carton (x albums) of the hook's picture, centred on (x, y). */
const box = (x, y) =>
  `<rect x="${x - 11}" y="${y - 9}" width="22" height="18" rx="2" fill="#dbe6ff" stroke="#3b6cf6" stroke-width="1.6"/>
  <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="12" font-weight="900" fill="${INK}">x</text>`;
/** A small album of the hook's picture. */
const book = (x, y) =>
  `<rect x="${x - 4}" y="${y - 7}" width="8" height="14" rx="1.5" fill="#dbe6ff" stroke="#3b6cf6" stroke-width="1.2"/>`;

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the stand's stock — 12 cartons
 * and 30 loose albums — and, beside it, Saturday's sales, 4 cartons and 9 albums, in a bag. Nothing of the answer.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f4f6fc"/>
  <rect x="14" y="146" width="236" height="14" rx="4" fill="#e8dcc6"/>
  ${Array.from({ length: 12 }, (_, i) => box(42 + (i % 6) * 34, 70 + Math.floor(i / 6) * 26)).join('')}
  ${Array.from({ length: 30 }, (_, i) => book(30 + (i % 15) * 14, 124 + Math.floor(i / 15) * 16)).join('')}
  <text x="132" y="36" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">le stand : 12x + 30</text>
  <path d="M278 78q0 -14 12 -18h70q12 4 12 18v62q0 10 -10 10h-74q-10 0 -10 -10z" fill="#fde8ec" stroke="${RED}" stroke-width="2"/>
  ${Array.from({ length: 4 }, (_, i) => box(308 + (i % 2) * 34, 88 + Math.floor(i / 2) * 24)).join('')}
  ${Array.from({ length: 9 }, (_, i) => book(291 + i * 8.5, 138)).join('')}
  <text x="325" y="36" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">vendus : 4x + 9</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (by the stand). */
export const placeMode = () => '';
