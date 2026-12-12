/**
 * « La course de caisses à savon » — the world's drawings outside its places (inline SVG strings, PALE decor, the
 * brand blue for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages,
 * the stage start and the parcel run of the tests are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The
 * places' drawings: `field.js`.
 */
import { BLUE, INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the racer's blue helmet stripe over his visor. */
export const face =
  () => `<rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M6 24q26 -26 52 0" fill="none" stroke="${BLUE}" stroke-width="7" stroke-linecap="round"/>
  <rect x="12" y="32" width="40" height="18" rx="8" fill="${INK}"/>
  <rect x="19" y="35" width="8" height="10" rx="4" fill="#6ff0ff"/><rect x="37" y="35" width="8" height="10" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: La Comète on the commissaire's board, exact, its four lengths — nothing more. */
export const hookBox = '0 0 440 260';
export const hook = (X) => hookSvg(X.hook.cart);

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
