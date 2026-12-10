/**
 * « Le tournoi de judo » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a judo headband knotted on the side. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M6 24h52" stroke="#f4a259" stroke-width="6"/><path d="M57 24l6 -7M57 25l7 3" stroke="#f4a259" stroke-width="4" stroke-linecap="round"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <circle cx="32" cy="9" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M32 14v4" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): the square tatami of side x,
 * and the plan of the rectangle that replaces it — 3 m longer, 3 m narrower. Nothing of the answer: no strip moved,
 * no square left over.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f4f6fc"/>
  <rect x="40" y="46" width="104" height="104" rx="6" fill="#fff3c9" stroke="#3b6cf6" stroke-width="2.5"/>
  <text x="92" y="36" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">x</text>
  <text x="24" y="104" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">x</text>
  <path d="M160 98h34m-10 -8l10 8l-10 8" fill="none" stroke="#5a6788" stroke-width="3" stroke-linecap="round"/>
  <rect x="216" y="64" width="150" height="68" rx="6" fill="#fff3c9" stroke="#3b6cf6" stroke-width="2.5"/>
  <text x="291" y="54" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">x + 3</text>
  <text x="291" y="160" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">x − 3 de large</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (by the tatami). */
export const placeMode = () => '';
