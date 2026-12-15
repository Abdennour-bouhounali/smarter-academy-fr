/**
 * « La game jam » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings:
 * `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a headset for the jam. */
export const face =
  () => `<rect x="9" y="18" width="46" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M8 34q0 -26 24 -26q24 0 24 26" fill="none" stroke="${BLUE}" stroke-width="5" stroke-linecap="round"/>
  <rect x="2" y="28" width="10" height="16" rx="5" fill="${BLUE}"/><rect x="52" y="28" width="10" height="16" rx="5" fill="${BLUE}"/>
  <rect x="15" y="29" width="34" height="19" rx="9" fill="${INK}"/>
  <rect x="21" y="32" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="35" y="32" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: the two scripts of the opening game, the keeper's and the ball's. */
export const hookBox = '0 0 440 280';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene. */
export const placeMode = () => '';
