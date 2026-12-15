/**
 * « Le club de tennis » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings:
 * `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the club's blue visor. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M9 24q2 -14 23 -14q21 0 23 14z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
  <path d="M6 24h52" stroke="${BLUE}" stroke-width="6" stroke-linecap="round"/>
  <rect x="12" y="29" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="32" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="32" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: Hélène's notice, the machine's programme and its basket of 58. */
export const hookBox = '0 0 440 280';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene. */
export const placeMode = () => '';
