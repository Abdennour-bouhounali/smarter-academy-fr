/**
 * « L’ouverture du skatepark » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand
 * blue for shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the
 * stage start and the parcel run of the tests are kit2d's — Ligne Express's city, road, cargo bike and parcels, exactly
 * (GAME_WORLD.md §0 A20): none of them is drawn here. The places' drawings: `field.js`.
 */
import { BLUE, INK, bigBowlSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), a skater's helmet. */
export const face = () => `<path d="M6 30q0 -26 26 -26q26 0 26 26z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the big bowl's profile, its centre, the height of
 * 1,8 m where Inès wants to stop — the numbers of the question, nothing of the answer (no point marked on the wall).
 */
export const hookBox = '0 0 480 190';
export const hook = () => `<rect width="480" height="190" rx="14" fill="#f4f6fc"/>${bigBowlSvg()}`;

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
