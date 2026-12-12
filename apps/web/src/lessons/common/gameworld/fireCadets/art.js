/**
 * « Les jeunes sapeurs-pompiers » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand
 * blue for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the
 * stage start and the parcel run of the tests are kit2d's — Ligne Express's, exactly (GAME_WORLD.md §0 A20). The
 * places' drawings: `field.js`.
 */
import { INK, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the cadet's red helmet over his visor. */
export const face =
  () => `<rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <path d="M4 28q0 -26 28 -26q28 0 28 26z" fill="#e0483e" stroke="${INK}" stroke-width="2.5"/>
  <rect x="2" y="25" width="60" height="7" rx="3.5" fill="#e0483e" stroke="${INK}" stroke-width="2"/>
  <rect x="12" y="34" width="40" height="17" rx="8" fill="${INK}"/>
  <rect x="19" y="37" width="8" height="10" rx="4" fill="#6ff0ff"/><rect x="37" y="37" width="8" height="10" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/** The opening question's situation: the truck's tank of 3 200 L, the lance, 1 200 L in 3 min — nothing of the answer. */
export const hookBox = '0 0 480 190';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
