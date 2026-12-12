/**
 * « Le robot traceur » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings:
 * `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the club's blue cap. */
export const face =
  () => `<rect x="5" y="18" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M7 26q0 -22 25 -22q25 0 25 22z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="12" y="29" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="32" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="32" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: the boulodrome's border and Mme Ferrand's sketch of the crenel's motif. */
export const hookBox = '0 0 440 200';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene. */
export const placeMode = () => '';
