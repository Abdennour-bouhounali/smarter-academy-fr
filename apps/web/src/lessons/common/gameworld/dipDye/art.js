/**
 * « Le totem au trempé » — the world's drawings outside its places (inline SVG strings, PALE decor, the brand blue for
 * shapes): Zéro's face on his card and the opening question's situation. The ride between the stages, the stage start
 * and the parcel run of the tests are kit2d's — Ligne Express's exactly (GAME_WORLD.md §0 A20): none of them is drawn
 * here. The places' drawings: `field.js`.
 */
import { BLUE, INK, PAINT, hookSvg } from './field';

/** Zéro's face on his card (viewBox 0 0 64 64), the art room's beret with a drop of paint. */
export const face = () => `<ellipse cx="34" cy="14" rx="22" ry="8" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="34" cy="6" r="3" fill="${INK}"/><circle cx="20" cy="15" r="3" fill="${PAINT.bac}"/>
  <rect x="5" y="20" width="54" height="38" rx="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <rect x="12" y="30" width="40" height="19" rx="9" fill="${INK}"/>
  <rect x="19" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/><rect x="37" y="33" width="8" height="11" rx="4" fill="#6ff0ff"/>`;
export const faceBox = '0 0 64 64';

/**
 * The opening question's situation (kit2d draws it in its card): the totem's top piece, a pyramid point down over the
 * tray, its base and height written — the numbers of the question, nothing of the answer.
 */
export const hookBox = '0 0 480 200';
export const hook = () => hookSvg();

/** Zéro's pose in a place: he is drawn INSIDE each place's own scene, on foot. */
export const placeMode = () => '';
