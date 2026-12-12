/**
 * « Le globe des correspondants » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand
 * blue for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the
 * stage start and the parcel run of the tests are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The
 * places' drawings: `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), his antenna and an envelope's corner. */
export const face =
  () => `<rect x="5" y="14" width="54" height="44" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <line x1="32" y1="14" x2="32" y2="4" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="4" r="4" fill="${BLUE}"/>
  <rect x="12" y="26" width="40" height="19" rx="8" fill="${INK}"/>
  <rect x="19" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="29" width="8" height="12" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: a small globe, three pins A, B, C, the letter — nothing of the answer. */
export const hookBox = '0 0 440 200';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
