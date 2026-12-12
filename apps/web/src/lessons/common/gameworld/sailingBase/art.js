/**
 * « La base nautique » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a sailor's cap. */
export const face = () => `<path d="M8 26q0 -22 24 -22q24 0 24 22z" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
  <rect x="6" y="22" width="52" height="7" rx="3" fill="${BLUE}"/>
  <rect x="5" y="22" width="54" height="36" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="31" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="34" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="34" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the visitors' gangway, its plate 6 m, the drop of
 * 2,5 m, the angle with the pontoon « ? » — the numbers of the question, nothing of the answer.
 */
export const hookBox = '0 0 480 190';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene (on foot, then at the tiller). */
export const placeMode = () => '';
