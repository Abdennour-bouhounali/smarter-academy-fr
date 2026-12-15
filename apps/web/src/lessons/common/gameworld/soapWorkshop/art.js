/**
 * « La savonnerie » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The places' drawings:
 * `field.js`.
 */
import { INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a little soap on his antenna. */
export const face =
  () => `<rect x="5" y="16" width="54" height="42" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="28" width="40" height="18" rx="8" fill="${INK}"/>
  <rect x="19" y="31" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="31" width="8" height="11" rx="4" fill="#6ff0ff"/>
  <rect x="24" y="4" width="16" height="11" rx="4" fill="#f6c9dd" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: the soap and its guest soap — nothing of the answer. */
export const hookBox = '0 0 480 190';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
