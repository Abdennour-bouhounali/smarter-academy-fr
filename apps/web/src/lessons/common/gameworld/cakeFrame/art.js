/**
 * « Le cadre extensible » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue
 * for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage
 * start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { INK } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a baker's white cap on his antenna. */
export const face =
  () => `<path d="M20 14q-4 -12 8 -11q4 -6 8 0q12 -1 8 11z" fill="#fff" stroke="${INK}" stroke-width="2"/>
  <rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="27" width="40" height="20" rx="9" fill="${INK}"/>
  <rect x="19" y="30" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="30" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card, viewBox 0 0 400 180): Mme Petit's cake in its frame,
 * (x + 3) by (x + 2), whole — and Léo's note « x² + 6 ». Nothing of the answer: no cut, no strip named.
 */
export const hookBox = '0 0 400 180';
export const hook = () => `<rect width="400" height="180" rx="14" fill="#f4f6fc"/>
  <rect x="44" y="40" width="160" height="120" rx="10" fill="none" stroke="#9aa6c4" stroke-width="5"/>
  <rect x="51" y="47" width="146" height="106" rx="6" fill="#fbe3c4" stroke="#3b6cf6" stroke-width="2"/>
  <text x="124" y="30" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}">x + 3</text>
  <text x="24" y="100" text-anchor="middle" font-size="22" font-weight="900" fill="${INK}" transform="rotate(-90 24 100)">x + 2</text>
  <rect x="226" y="40" width="160" height="120" rx="12" fill="#fff" stroke="#c9d3ea" stroke-width="2"/>
  <text x="306" y="78" text-anchor="middle" font-size="22" font-weight="700" fill="${INK}">Léo :</text>
  <text x="306" y="124" text-anchor="middle" font-size="30" font-weight="900" fill="${INK}">x² + 6</text>`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (by the worktop). */
export const placeMode = () => '';
