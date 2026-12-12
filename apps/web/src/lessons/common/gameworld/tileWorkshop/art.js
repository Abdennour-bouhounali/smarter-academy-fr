/**
 * « Les carreaux de ciment » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride, the stage start and the parcel run
 * are kit2d's (GAME_WORLD.md §0 A20). The places' drawings: `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64): the tiler's cap, a square tile on it. */
export const face = () => `<path d="M8 28q0 -24 24 -24q24 0 24 24z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="27" y="9" width="10" height="10" fill="#ffcf33" stroke="${INK}" stroke-width="1.5" transform="rotate(45 32 14)"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: the plan of a flower of 9 petals, nothing of the answer. */
export const hookBox = '0 0 480 500';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
