/**
 * « La nouvelle sonnerie » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The places' drawings: `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64): his visor, a small note on his antenna. */
export const face =
  () => `<rect x="5" y="14" width="54" height="42" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="24" width="40" height="22" rx="9" fill="${INK}"/>
  <rect x="19" y="28" width="8" height="12" rx="4" fill="#6ff0ff"/><rect x="37" y="28" width="8" height="12" rx="4" fill="#6ff0ff"/>
  <path d="M32 14v-8" stroke="${INK}" stroke-width="3"/><circle cx="32" cy="5" r="4" fill="${BLUE}" stroke="${INK}" stroke-width="2"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: the corridor's loudspeaker and the wheel of 7 notes — nothing of the answer. */
export const hookBox = '0 0 480 190';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
